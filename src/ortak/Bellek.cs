using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;

namespace GameBuddy;

/// Oyunun bellegini okur ve yazar; oyuna kod yuklemez. Deus Ex gibi paketlerin ortak temeli.
public sealed unsafe class Bellek(nint h, ulong b) : IDisposable {
    public readonly ulong Base = b;
    public bool Alive => W.WaitForSingleObject(h, 0) == 0x102;

    public void Dispose() => W.CloseHandle(h);

    public bool Read(ulong a, Span<byte> d) {
        fixed (byte* p = d)
            return a > 0x10000 && W.ReadProcessMemory(h, a, p, (nuint)d.Length, out var n) && n == (nuint)d.Length;
    }

    public bool Get<T>(ulong a, out T v) where T : unmanaged {
        v = default;
        fixed (T* p = &v)
            return a > 0x10000 && W.ReadProcessMemory(h, a, (byte*)p, (nuint)sizeof(T), out var n) && n == (nuint)sizeof(T);
    }

    public T Val<T>(ulong a) where T : unmanaged => Get(a, out T v) ? v : default;

    public bool Put<T>(ulong a, T v) where T : unmanaged =>
        a > 0x10000 && W.WriteProcessMemory(h, a, (byte*)&v, (nuint)sizeof(T), out var n) && n == (nuint)sizeof(T);

    public ulong Ptr(ulong a) => Get(a, out ulong v) && v is > 0x10000 and < 0x7FFFFFFF0000 ? v : 0;

    public string Str(ulong a, int n = 64) {
        Span<byte> d = stackalloc byte[n];
        if (!Read(a, d))
            return "";
        int e = d.IndexOf((byte)0);
        return Encoding.ASCII.GetString(d[..(e < 0 ? n : e)]);
    }

    public record Bolum(string Ad, ulong Rva, byte[] D);

    /// exe'nin bellekteki bolumleri; okunamayan sayfalar sifir kalir
    public List<Bolum> Sections(params string[] only) {
        var hd = new byte[4096];
        if (!Read(Base, hd))
            return [];
        int pe = BitConverter.ToInt32(hd, 60), n = BitConverter.ToUInt16(hd, pe + 6), o = pe + 24 + BitConverter.ToUInt16(hd, pe + 20);
        var r = new List<Bolum>();
        for (int i = 0; i < n && o + 40 <= 4096; i++, o += 40) {
            int z = 8;
            while (z > 0 && hd[o + z - 1] == 0)
                z--;
            var ad = Encoding.ASCII.GetString(hd, o, z).TrimEnd('\0');
            int e = ad.IndexOf('\0');
            if (e >= 0)
                ad = ad[..e];
            if (only.Length > 0 && !only.Contains(ad))
                continue;
            uint size = BitConverter.ToUInt32(hd, o + 8), va = BitConverter.ToUInt32(hd, o + 12);
            var d = new byte[size];
            for (int q = 0; q < d.Length; q += 1 << 20) {
                var s = d.AsSpan(q, Math.Min(1 << 20, d.Length - q));
                if (!Read(Base + va + (ulong)q, s))
                    for (int p = 0; p < s.Length; p += 4096)
                        Read(Base + va + (ulong)(q + p), s.Slice(p, Math.Min(4096, s.Length - p)));
            }
            r.Add(new(ad, va, d));
        }
        return r;
    }

    public static ulong Find(List<Bolum> S, byte[] k, int al = 1) {
        foreach (var s in S)
            for (int i = 0; ;) {
                int j = s.D.AsSpan(i).IndexOf(k);
                if (j < 0)
                    break;
                if ((s.Rva + (ulong)(i + j)) % (ulong)al == 0)
                    return s.Rva + (ulong)(i + j);
                i += j + 1;
            }
        return 0;
    }

    /// kod kalibi ("48 8B ?? 05"); tam bir yerde bulunursa RVA, yoksa 0
    public static ulong Pattern(List<Bolum> S, string p) {
        var t = p.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var v = t.Select(x => x == "??" ? -1 : Convert.ToInt32(x, 16)).ToArray();
        int a = 0, n = 0;
        for (int i = 0; i < v.Length;) {
            int j = i;
            while (j < v.Length && v[j] >= 0)
                j++;
            if (j - i > n) {
                n = j - i;
                a = i;
            }
            i = j + 1;
        }
        var k = v.Skip(a).Take(n).Select(x => (byte)x).ToArray();
        ulong r = 0;
        foreach (var s in S)
            for (int i = 0; ;) {
                int j = s.D.AsSpan(i).IndexOf(k);
                if (j < 0)
                    break;
                int o = i + j - a;
                i += j + 1;
                if (o < 0 || o + v.Length > s.D.Length)
                    continue;
                bool ok = true;
                for (int q = 0; q < v.Length && ok; q++)
                    ok = v[q] < 0 || s.D[o + q] == v[q];
                if (!ok)
                    continue;
                if (r != 0)
                    return 0;
                r = s.Rva + (ulong)o;
            }
        return r;
    }
}

/// Bellek okuyan paketlerin ortak dongusu: baglan, yerleri bul, 10 ms'de bir koru, 150 ms'de bir ekrana yaz.
public abstract class BellekPaket : Pack {
    protected abstract string[] Tog { get; }

    protected abstract Dictionary<string, (int Min, int Max)> Adds { get; }

    /// yerleri bulur; null = tamam, degilse hata durumu ("unknown", "calibrating")
    protected abstract string? Find(Bellek m);
    protected abstract bool Read(Bellek m);
    protected abstract void Hold(Bellek m);
    protected abstract Result Do(Bellek? m, string op, int a);
    protected abstract bool Can(string op);
    protected abstract void Fill(Dictionary<string, object> j);

    protected virtual void Release(Bellek m) {
    }

    internal static ulong TestBase = 0; // yalnizca sinama
    protected bool[] on = [];
    protected bool ready;
    Bellek? mem;
    readonly SemaphoreSlim one = new(1);
    protected string detail = "";

    protected virtual bool Ok(string op, int a) => true;
    protected virtual int HoldMs => 10;
    protected virtual string Bekleyen => "menu"; // oyuncu yokken gosterilen durum; "guest" = baskasinin odasi

    public bool On(string op) {
        int i = Array.IndexOf(Tog, op);
        return i >= 0 && on[i];
    }

    protected override void Loop() {
        on = new bool[Tog.Length];
        while (!stop) {
            int pid = Pid;
            if (pid == 0) {
                Publish(Idle);
                Thread.Sleep(300);
                continue;
            }
            nint h = W.OpenProcess(0x100000 | 0x438, false, pid);
            int err = Marshal.GetLastWin32Error();
            ulong b = 0;
            if (h != 0)
                try {
                    using var p = System.Diagnostics.Process.GetProcessById(pid);
                    b = TestBase != 0 ? TestBase : (ulong)p.MainModule!.BaseAddress;
                } catch (Exception e) when (e is System.ComponentModel.Win32Exception or ArgumentException or InvalidOperationException or NullReferenceException) { }
            if (b == 0) {
                if (h != 0)
                    W.CloseHandle(h);
                detail = h == 0 ? $"OpenProcess {err}" : "MainModule";
                Publish(Pid == 0 ? Idle : "error");
                Thread.Sleep(2000);
                continue;
            }
            using var m = new Bellek(h, b);
            detail = "";
            string? bad = null;
            Publish("calibrating");
            while (!stop && m.Alive && Pid == pid) {
                try {
                    bad = Find(m);
                } catch (Exception e) when (e is IndexOutOfRangeException or ArgumentException or OutOfMemoryException) {
                    bad = "unknown";
                    detail = e.Message;
                }
                Publish(bad ?? "menu");
                if (bad == null)
                    break;
                Thread.Sleep(bad == "unknown" ? 5000 : 1500);
            }
            if (bad == null && m.Alive) {
                mem = m;
                var k = new Thread(() => {
                    while (!stop && m.Alive && mem == m) {
                        bool any = ready && on.Any(x => x);
                        if (any)
                            Hold(m);
                        Thread.Sleep(any ? HoldMs : 50);
                    }
                }) {
                    IsBackground = true
                };
                k.Start();
                while (!stop && m.Alive) {
                    ready = Read(m);
                    Live = true;
                    Publish(ready ? "ready" : Bekleyen);
                    Thread.Sleep(150);
                }
                one.Wait();
                try {
                    mem = null;
                    ready = false;
                    Live = false;
                    Array.Clear(on);
                } finally {
                    one.Release();
                }
                k.Join();
            }
            while (!stop && Pid == pid) {
                Publish(Idle);
                Thread.Sleep(100);
            }
        }
    }

    protected override void Closing() {
        var m = mem;
        if (m is { Alive: true })
            Release(m);
    }

    protected void Publish(string st) {
        bool o = Live && ready;
        var j = new Dictionary<string, object> {
            ["status"] = st,
            ["detail"] = detail,
            ["on"] = o,
            ["can"] = Tog.Concat(Adds.Keys).ToDictionary(k => k, k => o && Can(k)),
            ["tog"] = Tog.Select((k, i) => (k, i)).ToDictionary(x => x.k, x => on.Length > x.i && on[x.i])
        };
        Fill(j);
        Json = JsonSerializer.Serialize(j);
    }

    public override async Task<Result> Exec(string op, int a) {
        int i = Array.IndexOf(Tog, op);
        if (i >= 0 ? a is not (0 or 1) : !Adds.TryGetValue(op, out var r) || a < r.Min || a > r.Max || !Ok(op, a))
            return new(false, "bad");
        await one.WaitAsync();
        try {
            var m = mem;
            if (!Fake && (m == null || !ready))
                return new(false, "notready");
            if (!Can(op))
                return new(false, "unsupported");
            return await Task.Run(() => {
                if (i >= 0)
                    on[i] = a == 1;
                var z = Do(m, op, a);
                if (i >= 0 && !z.Ok)
                    on[i] = false;
                if (Fake)
                    Publish("ready");
                return z;
            });
        } finally {
            one.Release();
        }
    }

    protected override void StartFake() {
        on = new bool[Tog.Length];
        on[0] = true;
        ready = Live = true;
        Publish("ready");
    }
}

/// Esya listesi dosyasi: tur|alt tur|ad|kod|en cok . Komut: sira * 1000 + adet
public sealed class Esya {
    public record Oge(string Tur, string Alt, string Ad, string Kod, int Max);
    public readonly Oge[] All;
    public readonly string Json;

    public Esya(string dosya) {
        using var r = new System.IO.StreamReader(typeof(Esya).Assembly.GetManifestResourceStream(dosya)!);
        All = r.ReadToEnd()
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(l => l.Trim().Split('|'))
            .Select(p => new Oge(p[0], p[1], p[2], p[3], int.Parse(p[4])))
            .ToArray();
        Json = JsonSerializer.Serialize(All.Select((x, i) => new object[] { i, x.Tur, x.Alt, x.Ad, x.Max }));
    }

    public Oge? Get(int a, out int n) {
        n = a % 1000;
        return a > 0 && a / 1000 < All.Length && n > 0 && n <= All[a / 1000].Max ? All[a / 1000] : null;
    }
}
