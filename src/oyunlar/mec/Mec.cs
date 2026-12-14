using System.Runtime.InteropServices;
using System.Text.Json;

namespace GameBuddy;

/// Mirror's Edge Catalyst (exe 1.0.3.47248). Oyuna kod yuklemez; yalnizca bellek okur/yazar. hile.py'den tasindi.
public sealed class Mec : Pack {
    public override string Id => "mec";
    public override string Title => "Mirror's Edge Catalyst";
    public override string[] Procs => ["MirrorsEdgeCatalyst"];
    public override string Exe => "MirrorsEdgeCatalyst.exe";
    public override string[] Folders => ["Mirrors Edge Catalyst", "Mirror's Edge Catalyst", "Mirror's Edge™ Catalyst"];
    public override uint[] Keys => [0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7A]; // F5..F11
                                                                               // can bilesenleri: +0x10 veri, +0x20 can, +0x24 en fazla can. Sabit isaretci yollari; her sonuc vtable ile dogrulanir, cogunluk kazanir
    const ulong SrvVt = 0x1C40700, CliVt = 0x1C3D198, AnimVt = 0x1b06770, FloatType = 0x27B0CB8, FlagVt = 0x1C8E5C0, GroupVt = 0x1C8E5D0;
    const uint Gained = 0xFB042232, Used = 0xE5691AD5;
    public const int XpMax = 29000;
    static readonly (ulong rva, ulong[] o)[] SrvR = [(0x2577770, [0x70]), (0x2599728, [0x10, 0x70]), (0x23FFCE0, [0xA8, 0x70])];
    static readonly (ulong rva, ulong[] o)[] CliR = LoadRoutes();

    static (ulong, ulong[])[] LoadRoutes() {
        using var s = typeof(Mec).Assembly.GetManifestResourceStream("mec_yollar.json")!;
        return [
            (0x23EA198ul, new ulong[] { 0x130, 0x198 }),
            .. JsonDocument.Parse(s).RootElement
                .GetProperty("client")
                .EnumerateArray()
                .Select(e => (e[0].GetUInt64(), e[1].EnumerateArray().Select(x => x.GetUInt64()).ToArray()))
        ];
    }

    sealed unsafe class Mem(nint h, ulong b) : IDisposable {
        public readonly ulong Base = b;
        readonly Lock rl = new();
        readonly Dictionary<ulong, (ulong rva, ulong[] o, long at)> route = [];
        Dictionary<ulong, List<ulong>> scanned = new() { [SrvVt] = [], [CliVt] = [] };
        public long LastScan = -100000;
        public bool Alive => W.WaitForSingleObject(h, 0) == 0x102;

        public void Dispose() => W.CloseHandle(h);

        public bool Read(ulong a, Span<byte> d) {
            fixed (byte* p = d)
                return W.ReadProcessMemory(h, a, p, (nuint)d.Length, out var n) && n == (nuint)d.Length;
        }

        public bool Get<T>(ulong a, out T v) where T : unmanaged {
            v = default;
            fixed (T* p = &v)
                return a != 0 && W.ReadProcessMemory(h, a, (byte*)p, (nuint)sizeof(T), out var n) && n == (nuint)sizeof(T);
        }

        public bool Put<T>(ulong a, T v) where T : unmanaged =>
            W.WriteProcessMemory(h, a, (byte*)&v, (nuint)sizeof(T), out var n) && n == (nuint)sizeof(T);

        public ulong Ptr(ulong a) => Get(a, out ulong v) ? v : 0;

        ulong Resolve(ulong rva, ulong[] o) {
            ulong a = Base + rva;
            foreach (var x in o) {
                if (!Get(a, out ulong v))
                    return 0;
                a = v + x;
                if (a <= 0x10000 || a >= 0x7FFFFFFF0000)
                    return 0;
            }
            return a;
        }

        public (float hp, float max)? Info(ulong c, ulong vt) {
            Span<byte> b = stackalloc byte[0x28];
            if (c == 0 || !Read(c, b) || MemoryMarshal.Read<ulong>(b) != Base + vt)
                return null;
            var data = MemoryMarshal.Read<ulong>(b[0x10..]);
            float hp = MemoryMarshal.Read<float>(b[0x20..]), max = MemoryMarshal.Read<float>(b[0x24..]);
            return data != 0 && float.IsFinite(hp) && max > 0 && max <= 1000 && hp <= max ? (hp, max) : null;
        }

        ulong Follow(ulong rva, ulong[] o, ulong vt) {
            var a = Resolve(rva, o);
            var c = a != 0 ? Ptr(a) : 0;
            return Info(c, vt) != null ? c : 0;
        }

        public ulong Comp(ulong vt) {
            lock (rl) {
                if (route.TryGetValue(vt, out var r) && Environment.TickCount64 - r.at < 1000) {
                    var c = Follow(r.rva, r.o, vt);
                    if (c != 0)
                        return c;
                }
                var hits = (vt == SrvVt ? SrvR : CliR).Select(x => (c: Follow(x.rva, x.o, vt), x)).Where(x => x.c != 0).ToList();
                if (hits.Count > 0) {
                    var best = hits.GroupBy(x => x.c).MaxBy(g => g.Count())!;
                    var x = best.First().x;
                    route[vt] = (x.rva, x.o, Environment.TickCount64);
                    return best.Key;
                }
                route.Remove(vt);
                var live = scanned[vt].Where(c => Info(c, vt) != null).ToList();
                return live.Count == 1 ? live[0] : 0;
            }
        }

        /// 8 bayt hizali degerleri oyunun yigin belleginde arar (yavas)
        public List<ulong>[] Search(Func<bool> quit, params ulong[] pats) {
            var found = pats.Select(_ => new List<ulong>()).ToArray();
            var buf = new byte[1 << 24];
            ulong a = 0x10000;
            while (a < 0x7FFFFFFF0000 && !quit() && W.VirtualQueryEx(h, a, out var m, (nuint)sizeof(W.MBI)) != 0) {
                if (m.State == 0x1000 && m.Type == 0x20000 && m.Protect == 4)
                    for (ulong off = 0; off < m.Size && !quit(); off += 1 << 24) {
                        var d = buf.AsSpan(0, (int)Math.Min(1 << 24, m.Size - off));
                        if (!Read(m.Base + off, d))
                            continue;
                        var q = MemoryMarshal.Cast<byte, ulong>(d);
                        for (int k = 0; k < pats.Length; k++)
                            for (int i = 0; ;) {
                                int j = q[i..].IndexOf(pats[k]);
                                if (j < 0)
                                    break;
                                found[k].Add(m.Base + off + (ulong)(i + j) * 8);
                                i += j + 1;
                            }
                    }
                a = m.Base + m.Size;
            }
            return found;
        }

        public void Scan(Func<bool> quit) {
            var f = Search(quit, Base + SrvVt, Base + CliVt);
            lock (rl)
                scanned = new() {
                    [SrvVt] = f[0].Where(x => Info(x, SrvVt) != null).ToList(),
                    [CliVt] = f[1].Where(x => Info(x, CliVt) != null).ToList()
                };
            LastScan = Environment.TickCount64;
        }

        ulong PosAddr() {
            var c = Comp(CliVt);
            var an = c != 0 ? Ptr(c + 0x80) : 0;
            if (an == 0 || Ptr(an) != Base + AnimVt)
                return 0;
            var b = Ptr(an + 0x7A0);
            return b != 0 ? b + 0x50 : 0;
        } // iki tampon arasinda gidip gelir

        public Vec? Pos(int tries = 3) {
            for (int i = 0; i < tries; i++) {
                if (i > 0)
                    Thread.Sleep(2);
                var a = PosAddr();
                if (a != 0 && Get(a, out Vec p) && Ok(p.X) && Ok(p.Y) && Ok(p.Z) && (p.X != 0 || p.Y != 0 || p.Z != 0))
                    return p;
            }
            return null;
            static bool Ok(float v) => float.IsFinite(v) && Math.Abs(v) < 20000;
        }

        public bool Teleport(Vec p) {
            for (long end = Environment.TickCount64 + 100; Environment.TickCount64 < end; Thread.Sleep(1)) {
                var a = PosAddr();
                if (a != 0)
                    Put(a, p);
            }
            Thread.Sleep(50);
            return Pos() is { } n && Math.Sqrt(Math.Pow(n.X - p.X, 2) + Math.Pow(n.Y - p.Y, 2) + Math.Pow(n.Z - p.Z, 2)) < 3;
        }

        public ulong FocusAddr(ulong srv) {
            var l = srv != 0 ? Ptr(srv + 0x138) : 0;
            if (l == 0 || Ptr(l + 8) != Base + FloatType)
                return 0;
            var a = Ptr(l);
            return Get(a, out float v) && v is >= -100.01f and <= 100.01f ? a : 0;
        } // sert inis kisa sure -100 yapar

        // ilerleme kaydi: +0 ad ozeti, +8 grup, +0x10 bayrak, +0x18 deger
        public bool Node(ulong n, uint key) {
            if (!Get(n, out uint k) || k != key)
                return false;
            var fl = Ptr(n + 0x10);
            return Ptr(Ptr(n + 8)) == Base + GroupVt && Ptr(fl) == Base + FlagVt && Get(fl + 0x10, out uint k2) && k2 == key;
        }
    }

    [StructLayout(LayoutKind.Sequential)] public record struct Vec(float X, float Y, float Z);

    Mem? mem;
    readonly SemaphoreSlim one = new(1);
    volatile bool hpOn, foOn, wanted;
    ulong nG, nU;
    Vec? saved = LoadPos(), back;
    Vec? pos;
    (float hp, float max)? hp;
    float? focus;
    (int g, int u)? xp;
    string detail = "";

    static Vec? LoadPos() {
        try {
            var v = JsonSerializer.Deserialize<float[]>(Store.Get("mec.konum") ?? "null");
            return v is { Length: 3 } ? new(v[0], v[1], v[2]) : null;
        } catch (JsonException) {
            return null;
        }
    }

    bool Quit => stop || mem is not { Alive: true };

    protected override void Loop() {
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
                    b = (ulong)p.MainModule!.BaseAddress;
                } catch (Exception e) when (e is System.ComponentModel.Win32Exception or ArgumentException or InvalidOperationException or NullReferenceException) { }
            if (b == 0) {
                if (h != 0)
                    W.CloseHandle(h);
                detail = h == 0 ? $"OpenProcess {err}" : "MainModule";
                Publish(Pid == 0 ? Idle : "error");
                Thread.Sleep(2000);
                continue;
            }
            var m = mem = new Mem(h, b);
            detail = "";
            var k = new Thread(() => Keep(m)) { IsBackground = true, Priority = ThreadPriority.AboveNormal };
            var f = new Thread(() => Finder(m)) { IsBackground = true };
            k.Start();
            f.Start();
            Live = true;
            while (!Quit) {
                Refresh(m);
                Publish(hp != null ? "ready" : "menu");
                Thread.Sleep(150);
            }
            Live = false;
            one.Wait();
            try {
                mem = null;
                hpOn = foOn = wanted = false;
                nG = nU = 0;
                pos = back = null;
                hp = null;
                focus = null;
                xp = null;
            } finally {
                one.Release();
            }
            k.Join();
            f.Join();
            m.Dispose();
            while (!stop && Pid == pid) {
                Publish(Idle);
                Thread.Sleep(100);
            }
        }
    }

    /// can ve Focus'u acikken dolu tutar
    void Keep(Mem m) {
        bool fast = false;
        while (!stop && m.Alive) {
            bool on = hpOn || foOn;
            if (on != fast) {
                fast = on;
                if (on)
                    W.timeBeginPeriod(1);
                else
                    W.timeEndPeriod(1);
            }
            if (on) {
                var s = m.Comp(SrvVt);
                if (foOn) {
                    var a = m.FocusAddr(s);
                    if (a != 0)
                        m.Put(a, 100f);
                }
                if (hpOn)
                    foreach (var vt in new[] { SrvVt, CliVt }) {
                        var c = vt == SrvVt ? s : m.Comp(vt);
                        if (m.Info(c, vt) is { } i && i.hp > 0 && i.hp < i.max)
                            m.Put(c + 0x20, i.max);
                    }
            } // olmus oyuncuya dokunma
            Thread.Sleep(on ? 5 : 50);
        }
        if (fast)
            W.timeEndPeriod(1);
    }

    void Finder(Mem m) {
        long next = 0;
        bool q() => stop || !m.Alive;
        while (!q()) {
            bool lost = m.Comp(SrvVt) == 0 || m.Comp(CliVt) == 0;
            if (lost && wanted && Environment.TickCount64 - m.LastScan > 15000)
                m.Scan(q);
            else if (!lost && Environment.TickCount64 > next && !(m.Node(nG, Gained) && m.Node(nU, Used))) {
                var f = m.Search(q, Gained, Used);
                var g = f[0].Where(a => m.Node(a, Gained)).ToList();
                var u = f[1].Where(a => m.Node(a, Used)).ToList();
                if (g.Count == 1 && u.Count == 1) {
                    nG = g[0];
                    nU = u[0];
                }
                next = Environment.TickCount64 + 10000;
            }
            Thread.Sleep(500);
        }
    }

    (int, int)? Xp(Mem m) =>
        m.Node(nG, Gained) && m.Node(nU, Used) && m.Get(nG + 0x18, out int g) && m.Get(nU + 0x18, out int u) ? (g, u) : null;

    void Refresh(Mem m) {
        var s = m.Comp(SrvVt);
        hp = m.Info(s, SrvVt);
        focus = hp != null && m.Get(s + 0xF4, out float f) && float.IsFinite(f) ? f : null;
        pos = m.Pos(1);
        xp = Xp(m);
    }

    static double[]? A(Vec? v) => v is { } p ? [Math.Round(p.X, 1), Math.Round(p.Y, 1), Math.Round(p.Z, 1)] : null;

    void Publish(string st) {
        bool on = Live;
        Json = JsonSerializer.Serialize(new {
            status = st,
            detail,
            on,
            hp = Math.Round(hp?.hp ?? 0),
            max = Math.Round(hp?.max ?? 0),
            focus = focus is { } f ? Math.Round(Math.Clamp(f, 0, 100)) : -1,
            xp = xp?.g ?? -1,
            used = xp?.u ?? -1,
            pos = A(pos),
            saved = A(saved),
            can = new {
                mhp = on,
                mfocus = on,
                mxp = on && xp is { g: < XpMax },
                msave = on && pos != null,
                mup = on && pos != null,
                mgoto = on && pos != null && saved != null,
                mundo = on && pos != null && back != null
            },
            tog = new {
                mhp = hpOn,
                mfocus = foOn
            }
        });
    }

    public override async Task<Result> Exec(string op, int a) {
        if (op switch {
            "mhp" or "mfocus" => a is not (0 or 1),
            "mxp" => a is < 1 or > XpMax,
            "msave" or "mgoto" or "mup" or "mundo" => a != 0,
            _ => true
        })
            return new(false, "bad");
        await one.WaitAsync();
        try {
            var m = mem;
            if (!Fake && (m == null || !Live))
                return new(false, "notready");
            wanted = true;
            return await Task.Run(() => Do(m, op, a));
        } finally {
            one.Release();
        }
    }

    Result Do(Mem? m, string op, int a) {
        if (op == "mhp") {
            hpOn = a == 1;
            if (Fake)
                Publish("ready");
            return new(true, "done");
        }
        if (op == "mfocus") {
            foOn = a == 1;
            if (Fake)
                Publish("ready");
            return new(true, "done");
        }
        if (op == "mxp") {
            var v = Fake ? xp : Xp(m!);
            if (v is not { } x || x.Item1 < 0)
                return new(false, "m_noxp");
            if (x.Item1 >= XpMax)
                return new(false, "m_xpmax");
            int t = Math.Min(XpMax, x.Item1 + a);
            if (Fake) {
                xp = (t, x.Item2);
                Publish("ready");
            } else if (!m!.Put(nG + 0x18, t))
                return new(false, "m_noxp");
            return new(true, "m_xp", x.Item1, t);
        }
        var p = Fake ? pos : m!.Pos();
        if (p is not { } now)
            return new(false, "m_nopos");
        if (op == "msave") {
            saved = now;
            if (!Fake)
                Store.Set("mec.konum", JsonSerializer.Serialize(new[] { now.X, now.Y, now.Z }));
            else
                Publish("ready");
            return new(true, "m_saved");
        }
        Vec? to = op switch {
            "mgoto" => saved,
            "mundo" => back,
            _ => now with { Y = now.Y + 5 }
        };
        if (to is not { } go)
            return new(false, op == "mgoto" ? "m_nosave" : "m_noback");
        back = now;
        if (Fake) {
            pos = go;
            Publish("ready");
            return new(true, "m_moved");
        }
        return m!.Teleport(go) ? new(true, "m_moved") : new(false, "m_notook");
    }

    protected override void StartFake() {
        hp = (72, 100);
        focus = 64;
        xp = (3400, 2100);
        pos = new(412.6f, 86.2f, -1290.4f);
        saved = new(398.1f, 74, -1266.9f);
        Publish("ready");
    }
}
