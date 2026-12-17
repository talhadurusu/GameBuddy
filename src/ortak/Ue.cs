using System.IO;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Text;

namespace GameBuddy;

/// Unreal Engine 4.25+ / 5 yansima okuyucusu: siniflari, alanlari ve islevleri adlarindan bulur. Adres yazili degildir.
public sealed class Ue(Bellek m) {
    ulong names, objs;
    int nx, na, of, io, nAt = 0x14; /* io: ogede nesnenin yeri (UE 5.7'de 8), nAt: nesne sayisinin yeri */ public int Vidx { get; private set; } = -1;
    readonly Dictionary<uint, string> nc = [];
    readonly Dictionary<ulong, Dictionary<string, int>> po = [];
    readonly Dictionary<ulong, ulong> sup = [];
    readonly Dictionary<string, ulong> cls = [];
    readonly Dictionary<string, uint> idx = [];
    int seen;
    public string Why = "";
    public int Count => m.Val<int>(objs + (ulong)nAt);

    public bool Open() {
        Span<byte> x = stackalloc byte[24];
        foreach (var s in m.Sections().Where(s => s.Ad is ".data" or "_DATA" or ".sdata")) {
            var d = MemoryMarshal.Cast<byte, ulong>(s.D.AsSpan(0, s.D.Length & ~7));
            for (int j = 2; j + 1 < d.Length; j++) {
                ulong v = d[j];
                if (names == 0 && (v & 0xFFFF) == 0 && v is > 0x10000 and < 0x7FFFFFFFFFFF) {
                    if (m.Read(v, x) && x.Slice(2, 4).SequenceEqual("None"u8) && x.Slice(8, 12).SequenceEqual("ByteProperty"u8))
                        names = m.Base + s.Rva + (ulong)j * 8;
                }
                int M = (int)v, N = (int)(v >> 32), Mc = (int)d[j + 1], Nc = (int)(d[j + 1] >> 32);
                if (objs == 0 && M is >= 65536 and <= 1 << 25 && N > 1000 && N <= M && Mc is > 0 and <= 1024 && Nc == (N + 65535) / 65536
                    && Math.Abs(M / 65536 - Mc) <= 1) {
                    var t = m.Ptr(m.Ptr(d[j - 2]) + 24);
                    if (t != 0 && m.Val<int>(t + 12) == 1)
                        objs = m.Base + s.Rva + (ulong)j * 8 - 16;
                }
                if (objs == 0 && M is > 1000 and < 1 << 25 && N >= 65536 && Mc == (M + 65535) / 65536 && Nc is > 0 and <= 1024
                    && Math.Abs(N / 65536 - Nc) <= 1 && d[j - 1] is > 0x10000 and < 0x7FFFFFFFFFFF) {
                    var t = m.Ptr(m.Ptr(d[j - 1]) + 32);
                    if (t != 0 && m.Val<int>(t + 12) == 1 && m.Ptr(t + 16) != 0) {
                        objs = m.Base + s.Rva + (ulong)j * 8 - 8;
                        io = 8;
                        nAt = 8;
                    }
                }
            }
            if (names != 0 && objs != 0)
                break;
        }
        if (names == 0 || objs == 0) {
            Why = $"ad={names != 0} nesne={objs != 0}";
            return false;
        }
        Scan();
        if (!cls.TryGetValue("Vector", out var vec)) {
            Why = "Vector";
            return false;
        }
        ulong a = m.Ptr(vec + 0x50);
        foreach (var (n, q) in new[] { (0x20, 0x28), (0x18, 0x20) })
            if (Name(m.Val<uint>(a + (ulong)q)) == "X" && Name(m.Val<uint>(m.Ptr(a + (ulong)n) + (ulong)q)) == "Y") {
                nx = n;
                na = q;
            }
        if (nx == 0) {
            Why = "alan duzeni";
            return false;
        }
        ulong y = m.Ptr(a + (ulong)nx), z = m.Ptr(y + (ulong)nx);
        int e = m.Val<int>(vec + 0x58) / 3;
        for (int o = na + 8; o < 0x70 && of == 0; o += 4)
            if (m.Val<int>(y + (ulong)o) == e && m.Val<int>(z + (ulong)o) == 2 * e)
                of = o;
        if (of == 0) {
            Why = "alan yeri";
            return false;
        }
        FindPE(cls["Vector"]);
        return true;
    }

    public string Name(uint i) {
        lock (nc) {
            if (nc.TryGetValue(i, out var s))
                return s;
            var e = m.Ptr(names + (i >> 16) * 8);
            if (e == 0)
                return "";
            e += (i & 0xFFFF) * 2;
            int h = m.Val<ushort>(e), l = h >> 6;
            if (l is 0 or > 1023)
                return "";
            var b = new byte[(h & 1) != 0 ? l * 2 : l];
            if (!m.Read(e + 2, b))
                return "";
            return nc[i] = ((h & 1) != 0 ? Encoding.Unicode : Encoding.Latin1).GetString(b);
        }
    }

    public string NameAt(ulong a) {
        var n = Name(m.Val<uint>(a));
        int k = m.Val<int>(a + 4);
        return k > 0 ? n + "_" + (k - 1) : n;
    }

    public string NameOf(ulong o) => o == 0 ? "" : NameAt(o + 0x18);
    public ulong ClassOf(ulong o) => m.Ptr(o + 0x10);

    public ulong Super(ulong c) {
        if (!sup.TryGetValue(c, out var s))
            sup[c] = s = m.Ptr(c + 0x40);
        return s;
    }

    /// yeni eklenen nesneleri tarar, siniflari kaydeder (oyun ilerledikce yeni siniflar yuklenir)
    public void Scan() {
        seen = Sweep(seen & ~4095, (o, c) => {
            var k = Kind(c);
            if (k.EndsWith("Class") || k == "ScriptStruct")
                cls.TryAdd(NameOf(o), o);
            if (k == "UserDefinedStruct")
                ustr.TryAdd(NameOf(o), o);
            if (Singles.Contains(k) && (m.Val<int>(o + 8) & 0x30) == 0)
                Single[k] = o;
        });
    }

    readonly Dictionary<string, ulong> ustr = [];

    /// sinif ya da blueprint yapisi (UserDefinedStruct); yoksa 0
    public ulong Struct(string n) => cls.TryGetValue(n, out var c) ? c : ustr.GetValueOrDefault(n);

    /// blueprint yapi uyeleri GUID soneklidir ("Ad_12_ABCD..."): "Ad" ile baslayan uyenin yeri; yoksa -1
    public int OffPre(ulong st, string pre) {
        for (; st != 0; st = Super(st))
            foreach (var (k, v) in Props(st))
                if (k.Length > pre.Length + 1 && k.StartsWith(pre, StringComparison.Ordinal) && k[pre.Length] == '_' && char.IsDigit(k[pre.Length + 1]))
                    return v;
        return -1;
    }

    /// sinifin (ya da alt siniflarinin) yuklu nesneleri: ad -> nesne; varsayilan nesneler haric
    public Dictionary<string, ulong> Named(string k) {
        var r = new Dictionary<string, ulong>();
        var hit = new Dictionary<ulong, bool>();
        Sweep(0, (o, c) => {
            if (!hit.TryGetValue(c, out var h)) {
                h = false;
                for (var s = c; s != 0 && !h; s = Super(s))
                    h = Kind(s) == k;
                hit[c] = h;
            }
            if (!h)
                return;
            var n = NameOf(o);
            if (n.Length > 0 && !n.StartsWith("Default__", StringComparison.Ordinal))
                r.TryAdd(n, o);
        });
        return r;
    }

    readonly Dictionary<ulong, string> kind = [];

    string Kind(ulong c) {
        if (!kind.TryGetValue(c, out var s))
            kind[c] = s = NameOf(c);
        return s;
    }

    /// nesne tablosunu gezer; sinif isaretcileri 64 KB'lik parcalarla okunur
    int Sweep(int from, Action<ulong, ulong> f) {
        int n = Count;
        ulong t = m.Ptr(objs);
        var b = new byte[24 * 4096];
        var pg = new Dictionary<ulong, byte[]?>();
        for (int i = from; i < n; i += 4096) {
            var c = m.Ptr(t + (ulong)(i >> 16) * 8);
            int z = Math.Min(4096, n - i);
            if (c == 0 || !m.Read(c + (ulong)(i & 0xFFFF) * 24, b.AsSpan(0, 24 * z)))
                continue;
            for (int j = 0; j < z; j++) {
                var o = BitConverter.ToUInt64(b, j * 24 + io);
                if (o is < 0x10000 or > 0x7FFFFFFF0000)
                    continue;
                var q = o + 0x10;
                var k = q >> 16;
                if (!pg.TryGetValue(k, out var d)) {
                    d = new byte[65536];
                    if (!m.Read(k << 16, d))
                        d = null;
                    pg[k] = d;
                }
                int w = (int)(q & 0xFFFF);
                ulong cl = d != null && w <= 65528 ? BitConverter.ToUInt64(d, w) : m.Ptr(q);
                if (cl is > 0x10000 and < 0x7FFFFFFF0000)
                    f(o, cl);
            }
        }
        return n;
    }

    readonly Dictionary<string, (ulong O, DateTime T)> inst = [];

    /// sinifin su anki dunyadaki nesnesi (alt sistemler icin); 3 saniyede bir yeniden arar
    public ulong Instance(string k) {
        var w = World;
        if (inst.TryGetValue(k, out var x) && (Alive(x.O) && m.Ptr(x.O + 0x20) == w || DateTime.Now - x.T < TimeSpan.FromSeconds(3)))
            return Alive(x.O) && m.Ptr(x.O + 0x20) == w ? x.O : 0;
        ulong r = 0;
        var hit = new Dictionary<ulong, bool>();
        Sweep(0, (o, c) => {
            if (r != 0)
                return;
            if (!hit.TryGetValue(c, out var h)) {
                h = false;
                for (var s = c; s != 0 && !h; s = Super(s))
                    h = Kind(s) == k;
                hit[c] = h;
            }
            if (h && m.Ptr(o + 0x20) == w)
                r = o;
        });
        inst[k] = (r, DateTime.Now);
        return r;
    }

    public readonly HashSet<string> Singles = ["GameEngine"];
    public readonly Dictionary<string, ulong> Single = [];

    public ulong Class(string n) {
        if (cls.TryGetValue(n, out var c))
            return c;
        return 0;
    }

    public bool IsA(ulong o, string n) {
        for (var c = ClassOf(o); c != 0; c = Super(c))
            if (NameOf(c) == n)
                return true;
        return false;
    }

    Dictionary<string, int> Props(ulong st) {
        lock (po) {
            if (po.TryGetValue(st, out var d))
                return d;
            d = [];
            for (ulong p = m.Ptr(st + 0x50); p != 0 && d.Count < 4000; p = m.Ptr(p + (ulong)nx))
                d.TryAdd(NameAt(p + (ulong)na), m.Val<int>(p + (ulong)of));
            return po[st] = d;
        }
    }

    /// sinifin (ya da atalarinin) alan yeri; yoksa -1
    public int Off(ulong st, string f) {
        for (; st != 0; st = Super(st))
            if (Props(st).TryGetValue(f, out var v))
                return v;
        return -1;
    }

    public int Off(string st, string f) => Off(Class(st), f);

    /// nesnenin alaninin adresi; yoksa 0
    public ulong At(ulong o, string f) {
        if (o == 0)
            return 0;
        int v = Off(ClassOf(o), f);
        return v < 0 ? 0 : o + (ulong)v;
    }

    public ulong Obj(ulong o, string f) {
        var a = At(o, f);
        return a == 0 ? 0 : m.Ptr(a);
    }

    public ulong Func(ulong st, string f) {
        for (; st != 0; st = Super(st))
            for (ulong p = m.Ptr(st + 0x48); p != 0; p = m.Ptr(p + 0x28))
                if (NameOf(p) == f)
                    return p;
        return 0;
    }

    public ulong Func(string st, string f) => Func(Class(st), f);
    public ulong Code(ulong fn) => fn == 0 ? 0 : m.Ptr(fn + 0xD8);
    public int Size(ulong st) => m.Val<int>(st + 0x58);

    public uint Find(string n) {
        lock (idx) {
            if (idx.TryGetValue(n, out var i))
                return i;
            idx.Clear();
            for (uint b = 0; b < 8192; b++) {
                var e = m.Ptr(names + b * 8);
                if (e == 0)
                    break;
                var d = new byte[0x20000];
                for (int q = 0; q < d.Length; q += 0x10000)
                    if (!m.Read(e + (ulong)q, d.AsSpan(q, 0x10000)))
                        for (int p = 0; p < 0x10000; p += 4096)
                            if (!m.Read(e + (ulong)(q + p), d.AsSpan(q + p, 4096)))
                                break;
                for (int o = 0; o + 2 < d.Length;) {
                    int h = BitConverter.ToUInt16(d, o), l = h >> 6, w = (h & 1) != 0 ? l * 2 : l;
                    if (l == 0 || o + 2 + w > d.Length)
                        break;
                    if (w == l)
                        idx.TryAdd(Encoding.Latin1.GetString(d, o + 2, l), b << 16 | (uint)(o / 2));
                    o += (2 + w + 1) & ~1;
                }
            }
            return idx.GetValueOrDefault(n);
        }
    }

    /// metni FName'e cevirir ("Ad_3" sayili adlar dahil); bulunamazsa 0
    public ulong FName(string n) {
        var i = Find(n);
        if (i != 0)
            return i;
        int u = n.LastIndexOf('_');
        if (u > 0 && uint.TryParse(n[(u + 1)..], out var k) && (n[u + 1] != '0' || n.Length == u + 2)) {
            i = Find(n[..u]);
            if (i != 0)
                return i | (ulong)(k + 1) << 32;
        }
        return 0;
    }

    /// FText'in gorunen metni
    public string Text(ulong a) {
        var d = m.Ptr(a);
        foreach (ulong o in new ulong[] { 0x28, 0x20, 0x30, 0x38, 0x18, 0x10 }) {
            var s = Fstr(d + o);
            if (s.Length > 0)
                return s;
            var h = m.Ptr(d + o);
            if (h != 0) {
                s = Fstr(h);
                if (s.Length > 0)
                    return s;
            }
        }
        return "";
    }

    public string Fstr(ulong a) {
        var p = m.Ptr(a);
        int n = m.Val<int>(a + 8), x = m.Val<int>(a + 12);
        if (p == 0 || n is < 2 or > 4000 || x < n || x > n + 4096)
            return "";
        var b = new byte[n * 2];
        if (!m.Read(p, b) || b[^1] != 0 || b[^2] != 0)
            return "";
        var s = Encoding.Unicode.GetString(b, 0, n * 2 - 2);
        return s.Any(c => c < 9 || c is > '퟿' and < '豈') ? "" : s;
    }

    public List<ulong> Array(ulong a, int max = 20000) {
        var r = new List<ulong>();
        int n = m.Val<int>(a + 8);
        var p = m.Ptr(a);
        if (p == 0 || n <= 0 || n > max)
            return r;
        var b = new byte[n * 8];
        if (m.Read(p, b))
            for (int i = 0; i < n; i++) {
                var o = BitConverter.ToUInt64(b, i * 8);
                if (o != 0)
                    r.Add(o);
            }
        return r;
    }

    // --- oyuncu ve dunya: motor -> oyun -> yerel oyuncu -> denetleyici -> karakter
    public ulong Engine => Single.GetValueOrDefault("GameEngine");
    public ulong World => Obj(Obj(Engine, "GameViewport"), "World");
    public ulong Game => Obj(Engine, "GameInstance");

    public ulong Controller {
        get {
            var a = At(Game, "LocalPlayers");
            return a == 0 ? 0 : Obj(m.Ptr(m.Ptr(a)), "PlayerController");
        }
    }

    public ulong Pawn {
        get {
            var c = Controller;
            return c == 0 ? 0 : Obj(c, "Pawn");
        }
    }

    public ulong WorldSettings => Obj(Obj(World, "PersistentLevel"), "WorldSettings");
    int actorsAt;

    public IEnumerable<ulong> Actors() {
        var w = World;
        if (w == 0)
            yield break;
        var ls = At(w, "Levels") is > 0 and var la ? Array(la, 4000) : [];
        if (ls.Count == 0)
            ls = [Obj(w, "PersistentLevel")];
        if (actorsAt == 0)
            foreach (var l in ls.Take(3))
                for (int o = 0x88; o <= 0xB8 && actorsAt == 0; o += 8) {
                    var a = Array(l + (ulong)o, 200000);
                    if (a.Count > 0 && a.Take(5).All(x => IsA(x, "Actor")))
                        actorsAt = o;
                }
        if (actorsAt == 0)
            yield break;
        foreach (var l in ls)
            foreach (var a in Array(l + (ulong)actorsAt, 200000))
                yield return a;
    }

    readonly Dictionary<(ulong, string), bool> isa = [];

    public IEnumerable<ulong> Actors(string k) => Actors().Where(a => {
        var c = ClassOf(a);
        if (!isa.TryGetValue((c, k), out var b))
            isa[(c, k)] = b = IsA(a, k);
        return b;
    });

    void FindPE(ulong o) {
        var v = m.Ptr(o);
        var b = new byte[0xF00];
        for (int i = 0x40; i <= 0x60; i++) {
            var f = m.Ptr(v + (ulong)i * 8);
            if (f == 0)
                continue;
            for (int k = 0; k < 3 && m.Val<byte>(f) == 0xE9; k++)
                f += 5 + (ulong)(long)m.Val<int>(f + 1);
            if (!m.Read(f, b))
                continue;
            if (Has(b, 0x400, 0x400) && Has(b, 0xF00, 0x400000)) {
                Vidx = i;
                return;
            }
        }
    }

    static bool Has(byte[] b, int n, uint bit) {
        for (int i = 0; i + 10 <= n && i + 10 <= b.Length; i++)
            if (b[i] == 0xF7 && b[i + 2] == 0xB0 && b[i + 3] == 0 && b[i + 4] == 0 && b[i + 5] == 0
                && BitConverter.ToUInt32(b, i + 6) == bit)
                return true;
        return false;
    }

    // --- islev cagirma
    public ulong Item(ulong o) {
        int i = m.Val<int>(o + 12);
        var c = m.Ptr(m.Ptr(objs) + (ulong)(i >> 16) * 8);
        return c == 0 ? 0 : c + (ulong)(i & 0xFFFF) * 24;
    }

    public bool Alive(ulong o) =>
        o != 0 && Item(o) is > 0 and var t && m.Val<ulong>(t + (ulong)io) == o && (m.Val<uint>(t + (io == 0 ? 8ul : 4ul)) & 0x30000000) == 0;

    public static byte[] B(object v) =>
        v switch {
            bool x => [(byte)(x ? 1 : 0)],
            byte x => [x],
            int x => BitConverter.GetBytes(x),
            uint x => BitConverter.GetBytes(x),
            long x => BitConverter.GetBytes(x),
            float x => BitConverter.GetBytes(x),
            double x => BitConverter.GetBytes(x),
            ulong x => BitConverter.GetBytes(x),
            byte[] x => x,
            double[] x => x.SelectMany(BitConverter.GetBytes).ToArray(),
            _ => throw new ArgumentException()
        };

    /// degerleri adlarina gore yerlestirir; bilinmeyen ad varsa null
    public byte[]? Pack(ulong fn, (string, object)[] args) {
        var p = Props(fn);
        var b = new byte[Math.Max(8, Size(fn))];
        if (b.Length > 1920)
            return null;
        foreach (var (n, v) in args) {
            var x = B(v);
            if (!p.TryGetValue(n, out var o) || o + x.Length > b.Length)
                return null;
            x.CopyTo(b, o);
        }
        return b;
    }

    public int Param(ulong fn, string n) => Props(fn).GetValueOrDefault(n, -1);
}

/// Unreal oyun paketlerinin temeli: okuma/yazma disaridan (Bellek), islev cagrilari kucuk ue.dll ile.
public abstract class UePaket : BellekPaket {
    protected Ue? U;
    protected Bellek? M;
    MemoryMappedFile? map;
    MemoryMappedViewAccessor? view;
    int mapPid;
    readonly uint msg = W.RegisterWindowMessage("GameBuddy.Ue.Cmd");
    int scanN;
    DateTime scanT;
    protected virtual bool NeedsCall => true;
    protected ulong P;

    protected abstract bool Setup(Ue u);
    protected abstract bool ReadGame(Ue u, Bellek m);
    protected abstract void HoldGame(Ue u, Bellek m);
    protected abstract Result DoGame(Ue? u, Bellek? m, string op, int a);

    protected override void Hold(Bellek m) {
        var u = U;
        if (u == null || P == 0)
            return;
        lock (u)
            if (u.Alive(P)) {
                Dilate(m);
                HoldGame(u, m);
            }
    }

    protected override Result Do(Bellek? m, string op, int a) {
        var u = U;
        if (u == null)
            return DoGame(null, null, op, a);
        lock (u)
            return u.Alive(P) ? DoGame(u, m, op, a) : new(false, "notready");
    }

    protected override string? Find(Bellek m) {
        M = m;
        P = 0;
        var u = new Ue(m);
        if (!u.Open()) {
            Err = u.Why;
            return W.Find(Pid) == 0 ? "calibrating" : tries++ < 20 ? "calibrating" : "unknown";
        }
        tries = 0;
        if (u.Engine == 0)
            return "calibrating";
        U = u;
        if (!Setup(u)) {
            Err = "Setup";
            return "unknown";
        }
        return null;
    }

    int tries;
    string err = "";

    public string Err {
        get => err; set {
            err = value;
            detail = value;
        }
    }

    protected override bool Read(Bellek m) {
        var u = U!;
        lock (u) {
            if (u.Count != scanN && DateTime.Now - scanT > TimeSpan.FromSeconds(2)) {
                u.Scan();
                scanN = u.Count;
                scanT = DateTime.Now;
            }
            return ReadGame(u, m);
        }
    }

    bool Connect() {
        int pid = Pid;
        if (pid == 0)
            return false;
        if (mapPid == pid && view != null && view.ReadInt32(8) == 1)
            return true;
        view?.Dispose();
        map?.Dispose();
        view = null;
        map = null;
        bool inj = false;
        for (int i = 0; i < 60; i++) {
            try {
                map = MemoryMappedFile.OpenExisting($"Local\\GameBuddy.Ue.{pid}", MemoryMappedFileRights.ReadWrite);
                view = map.CreateViewAccessor(0, 4096, MemoryMappedFileAccess.ReadWrite);
                for (int j = 0; j < 30 && view.ReadInt32(8) != 1; j++)
                    Thread.Sleep(100);
                if (view.ReadInt32(8) != 1)
                    return false;
                mapPid = pid;
                return true;
            } catch (FileNotFoundException) {
                if (!inj) {
                    inj = true;
                    try {
                        Injector.Inject(pid, "ue.dll");
                    } catch (Exception e) {
                        Err = e.Message;
                        return false;
                    }
                }
                Thread.Sleep(100);
            }
        }
        return false;
    }

    /// oyunun islevini cagirir; null = olmadi, degilse parametre alani (donus degeri icinde)
    protected byte[]? Call(ulong o, string f, params (string, object)[] a) {
        var u = U;
        var fn = u == null || o == 0 ? 0 : u.Func(u.ClassOf(o), f);
        return CallFn(o, fn, a);
    }

    protected byte[]? CallFn(ulong o, ulong fn, params (string, object)[] a) {
        var u = U;
        if (u == null || fn == 0 || u.Vidx < 0 || !u.Alive(o))
            return null;
        var b = u.Pack(fn, a);
        if (b == null)
            return null;
        var w = W.Find(Pid);
        if (w == 0 || !Connect())
            return null;
        var v = view!;
        uint no = v.ReadUInt32(48) + 1;
        v.WriteArray(128, b, 0, b.Length);
        v.Write(16, o);
        v.Write(24, fn);
        v.Write(32, u.Item(o));
        v.Write(40, u.Vidx);
        v.Write(44, b.Length);
        v.Write(48, no);
        if (W.SendMessageTimeout(w, msg, 1, 0, 2, 8000, out nint r) == 0 || r != 0x7A000001)
            return null;
        v.ReadArray(128, b, 0, b.Length);
        return b;
    }

    /// sinifin varsayilan nesnesi (statik islevler icin)
    protected byte[]? Static(string cls, string f, params (string, object)[] a) {
        var u = U;
        var c = u?.Class(cls) ?? 0;
        return c == 0 ? null : CallFn(Cdo(c), u!.Func(c, f), a);
    }

    readonly Dictionary<ulong, ulong> cdo = [];

    protected ulong Cdo(ulong c) {
        if (cdo.TryGetValue(c, out var o))
            return o;
        var u = U!;
        var n = "Default__" + u.NameOf(c);
        for (int q = 0x100; q < 0x1A0; q += 8) {
            o = M!.Ptr(c + (ulong)q);
            if (o != 0 && u.ClassOf(o) == c && u.NameOf(o) == n)
                return cdo[c] = o;
        }
        return 0;
    }

    // --- cogu oyunda ayni olan hileler
    protected int speed = 100, gspeed = 100;
    double[]? pos;
    ulong posWorld;
    protected bool HasPos => Fake || pos != null && U != null && U.World == posWorld;

    protected void Dilate(Bellek m) {
        var a = U!.At(P, "CustomTimeDilation");
        if (a != 0 && speed != 100 && Math.Abs(m.Val<float>(a) - speed / 100f) > .001f)
            m.Put(a, speed / 100f);
        var w = U.At(U.WorldSettings, "TimeDilation");
        if (w != 0 && gspeed != 100 && Math.Abs(m.Val<float>(w) - gspeed / 100f) > .001f && m.Val<float>(w) > .09f)
            m.Put(w, gspeed / 100f);
    }

    protected bool SetSpeed(Bellek? m, int a) {
        speed = a;
        var x = m == null ? 1 : U!.At(P, "CustomTimeDilation");
        return x != 0 && (m == null || m.Put(x, a / 100f));
    }

    protected bool SetGame(Bellek? m, int a) {
        gspeed = a;
        var x = m == null ? 1 : U!.At(U.WorldSettings, "TimeDilation");
        return x != 0 && (m == null || m.Put(x, a / 100f));
    }

    protected bool SavePos() {
        if (Fake) {
            pos = [0, 0, 0];
            return true;
        }
        var fn = U!.Func(U.ClassOf(P), "K2_GetActorLocation");
        var r = CallFn(P, fn);
        if (r == null)
            return false;
        int o = U.Param(fn, "ReturnValue");
        bool d = U.Size(U.Class("Vector")) == 24;
        var v = Enumerable.Range(0, 3).Select(i => d ? BitConverter.ToDouble(r, o + i * 8) : BitConverter.ToSingle(r, o + i * 4)).ToArray();
        if (v.Any(x => !double.IsFinite(x) || Math.Abs(x) > 1e8) || v.All(x => x == 0))
            return false;
        pos = v;
        posWorld = U.World;
        return true;
    }

    protected bool GoPos() {
        if (Fake)
            return true;
        if (!HasPos)
            return false;
        bool d = U!.Size(U.Class("Vector")) == 24;
        object v =
            d
                ? new[] { pos![0], pos[1], pos[2] + 10 }
                : pos!.SelectMany((x, i) => BitConverter.GetBytes((float)(i == 2 ? x + 10 : x))).ToArray();
        var r = Call(P, "K2_SetActorLocation", ("NewLocation", v), ("bSweep", false), ("bTeleport", true));
        return r != null;
    }

    protected override void Release(Bellek m) {
        if (speed != 100)
            SetSpeed(m, 100);
        if (gspeed != 100)
            SetGame(m, 100);
    }
}
