using System.Text;

namespace GameBuddy;

/// REDengine 4 tur sistemi: sinif ve islevleri adiyla bulur, cagir.dll uzerinden calistirir. Dort sabit adres oyunun yanindaki cyberpunk2077_addresses.json'dan okunur; surum degisince yine bulunur.
public sealed class Red(Bellek m, Cagri K) {
    ulong rtti, eng, scr, nat, vt, iscr;
    Dictionary<ulong, ulong> types = [], globals = [];
    readonly Dictionary<string, ulong> cache = [];
    public string Err = "";

    public static ulong Ad(string s) {
        ulong h = 0xcbf29ce484222325;
        foreach (char c in s)
            h = (h ^ (byte)c) * 0x100000001b3;
        return s == "" || s == "None" ? 0 : h;
    }

    static readonly uint[] crcT = Enumerable.Range(0, 256).Select(i => {
        uint c = (uint)i;
        for (int k = 0; k < 8; k++)
            c = (c & 1) != 0 ? 0xEDB88320 ^ (c >> 1) : c >> 1;
        return c;
    }).ToArray();

    public static ulong Tdb(string s) {
        uint c = 0xFFFFFFFF;
        foreach (char x in s)
            c = crcT[(byte)(c ^ x)] ^ (c >> 8);
        return (~c) | ((ulong)s.Length << 32);
    }

    // "hash": "123",...,"offset": "0001:002a1140"
    static Dictionary<uint, (int S, uint O)> Adresler(string f, params uint[] w) {
        var r = new Dictionary<uint, (int, uint)>();
        using var fs = System.IO.File.OpenRead(f);
        var b = new byte[(1 << 20) + 512];
        int dolu = 0, n;
        var ka = Encoding.ASCII.GetBytes("\"hash\": \"");
        var ko = Encoding.ASCII.GetBytes("\"offset\": \"");
        while ((n = fs.Read(b, dolu, b.Length - dolu)) > 0 || dolu > 0) {
            int L = dolu + n, i = 0;
            while (true) {
                int j = b.AsSpan(i, L - i).IndexOf(ka);
                if (j < 0) {
                    i = Math.Max(i, L - 16);
                    break;
                }
                j += i;
                int e = b.AsSpan(j, L - j).IndexOf((byte)'}');
                if (e < 0) {
                    i = j;
                    break;
                }
                var s = b.AsSpan(j, e);
                uint h = 0;
                for (int q = ka.Length; q < s.Length && s[q] is >= 48 and <= 57; q++)
                    h = h * 10 + (uint)(s[q] - 48);
                if (w.Contains(h)) {
                    int o = s.IndexOf(ko);
                    if (o > 0) {
                        var t = Encoding.ASCII.GetString(s.Slice(o + ko.Length, 13));
                        r[h] = (Convert.ToInt32(t[..4], 16), Convert.ToUInt32(t[5..], 16));
                    }
                    if (r.Count == w.Length)
                        return r;
                }
                i = j + e;
            }
            dolu = n == 0 ? 0 : L - i;
            if (dolu > 0)
                Buffer.BlockCopy(b, i, b, 0, dolu);
        }
        return r;
    }

    public Dictionary<ulong, ulong> Harita(ulong a, int deger = 8) {
        var r = new Dictionary<ulong, ulong>();
        var b = new byte[0x30];
        if (!m.Read(a, b))
            return r;
        uint ni = BitConverter.ToUInt32(b, 12), cap = BitConverter.ToUInt32(b, 24), st = BitConverter.ToUInt32(b, 28);
        ulong it = BitConverter.ToUInt64(b, 0), nd = BitConverter.ToUInt64(b, 16);
        if (ni == 0 || cap == 0 || ni > 1 << 20 || cap > 1 << 20 || st is < 24 or > 128)
            return r;
        var ix = new byte[ni * 4];
        var d = new byte[cap * st];
        if (!m.Read(it, ix) || !m.Read(nd, d))
            return r;
        for (int i = 0; i < ni; i++)
            for (uint x = BitConverter.ToUInt32(ix, i * 4), g = 0; x < cap && g < 10000; g++, x = BitConverter.ToUInt32(d, (int)(x * st)))
                r[BitConverter.ToUInt64(d, (int)(x * st + 8))] = BitConverter.ToUInt64(d, (int)(x * st + 16));
        return r;
    }

    public string? Ac(string exe) {
        var f = System.IO.Path.Combine(System.IO.Path.GetDirectoryName(exe)!, "cyberpunk2077_addresses.json");
        if (!System.IO.File.Exists(f)) {
            Err = "cyberpunk2077_addresses.json";
            return "unknown";
        }
        var A = Adresler(f, 0x4A610F64, 0x97F209D6, 0xE1F920D6, 0xE1321AEB, 0x349A0EE1);
        if (A.Count < 5) {
            Err = "adres " + A.Count;
            return "unknown";
        }
        var hd = new byte[4096];
        m.Read(m.Base, hd);
        int pe = BitConverter.ToInt32(hd, 60), so = pe + 24 + BitConverter.ToUInt16(hd, pe + 20);
        ulong V((int S, uint O) x) => m.Base + BitConverter.ToUInt32(hd, so + (x.S - 1) * 40 + 12) + x.O;
        ulong get = V(A[0x4A610F64]);
        engP = V(A[0x97F209D6]);
        scr = V(A[0xE1F920D6]);
        nat = V(A[0xE1321AEB]);
        vt = V(A[0x349A0EE1]);
        getF = get;
        return null;
    }

    ulong engP, getF;

    public bool Hazir() {
        eng = m.Ptr(engP);
        if (eng == 0 || Oyun == 0)
            return false;
        if (rtti == 0) {
            if (!K.Open(Pid)) {
                Err = K.Err;
                return false;
            }
            var z = K.Run([new(getF)]);
            if (z == null)
                return false;
            rtti = z[0].R;
        }
        if (types.Count == 0) {
            var t = Harita(rtti + 0x10);
            if (t.Count < 10000)
                return false;
            globals = Harita(rtti + 0xA0);
            types = t;
            iscr = Tur("IScriptable");
        }
        return true;
    }

    public int Pid;
    public ulong Oyun => m.Ptr(m.Ptr(eng + 0x348) + 0x10);
    public bool Ek => m.Val<byte>(eng + 0x2F4) == 1;

    public ulong Tur(string ad) => types.GetValueOrDefault(Ad(ad));

    ulong[] Dizi(ulong a) {
        ulong p = m.Ptr(a);
        uint n = m.Val<uint>(a + 12);
        if (p == 0 || n is 0 or > 5000)
            return [];
        var b = new byte[n * 8];
        if (!m.Read(p, b))
            return [];
        var r = new ulong[n];
        Buffer.BlockCopy(b, 0, r, 0, b.Length);
        return r;
    }

    /// "sinif.islev" ya da tam adiyla genel islev; 0 = yok
    public ulong Islev(string s) {
        if (cache.TryGetValue(s, out var v))
            return v;
        int i = s.IndexOf('.');
        if (i < 0)
            v = globals.GetValueOrDefault(Ad(s));
        else {
            ulong h = Ad(s[(i + 1)..]);
            for (ulong c = Tur(s[..i]); c != 0 && v == 0; c = m.Ptr(c + 0x10))
                foreach (var o in new ulong[] { 0x48, 0x58 })
                    foreach (var f in Dizi(c + o))
                        if (m.Val<ulong>(f + 8) == h || m.Val<ulong>(f + 16) == h) {
                            v = f;
                            break;
                        }
        }
        if (v != 0)
            cache[s] = v;
        return v;
    }

    Dictionary<ulong, ulong> sis = [];

    public ulong Sistem(string ad) {
        ulong t = Tur(ad);
        if (t == 0)
            return 0;
        if (!sis.TryGetValue(t, out var s) || s == 0) {
            sis = Harita(Oyun + 8);
            sis.TryGetValue(t, out s);
        }
        return s;
    }

    public void Unut() => sis = [];

    /// Tek seferde calisacak zincir. Her adim 448 baytlik bir alan kullanir: yigin, degiskenler (+0x60), sonuc tanimi (+0xE0), degerler (+0xF0), sonuc (+0x180)
    public sealed class Zincir(Red R) {
        readonly List<Cagri.Is> L = [];
        readonly List<(int, byte[])> D = [];
        int n;
        public bool Eksik;
        const int Boy = 448;
        public int Adim => n;
        public bool Bos => n == 0;

        ulong Yer(int at) => R.K.Veri + (ulong)at;

        /// sonucun veri alanindaki yeri. ctx: 0 = yok, baska = nesne; ctxAt>=0 ise nesne o yerdeki tutamactan alinir. deger: byte[] ya da int (onceki sonucun yeri)
        public int Cagir(string islev, ulong ctx, int ctxAt, params object[] a) {
            ulong f = R.Islev(islev);
            if (f == 0 || (n + 1) * Boy > 12288 || L.Count > 29) {
                Eksik = true;
                R.Err = islev;
                return 0;
            }
            int o = n++ * Boy;
            var b = new byte[Boy];
            void Q(int at, ulong v) => BitConverter.TryWriteBytes(b.AsSpan(at), v);
            var pr = R.Dizi(f + 0x28);
            if (a.Length != pr.Length || pr.Length > 8) {
                Eksik = true;
                R.Err = islev + " " + pr.Length;
                return 0;
            }
            ulong rt = R.m_Ptr(f + 0x18);
            Q(0, R.vt);
            Q(0x18, ctx);
            Q(0x20, ctx);
            Q(0x28, R.iscr);
            Q(0x30, Yer(o + 0x60));
            BitConverter.TryWriteBytes(b.AsSpan(0x38), (uint)a.Length);
            if (rt != 0) {
                Q(0x40, Yer(o + 0xE0));
                Q(0xE0, R.m_Ptr(rt));
                Q(0xE8, Yer(o + 0x180));
            }
            int d = 0xF0;
            for (int i = 0; i < a.Length; i++) {
                Q(0x60 + i * 16, R.m_Ptr(pr[i]));
                if (a[i] is int y)
                    Q(0x68 + i * 16, Yer(y));
                else {
                    var v = (byte[])a[i];
                    if (d + v.Length > 0x180) {
                        Eksik = true;
                        return 0;
                    }
                    v.CopyTo(b, d);
                    Q(0x68 + i * 16, Yer(o + d));
                    d += (v.Length + 15) & ~15;
                }
            }
            D.Add((o, b));
            bool yerli = (R.m.Val<uint>(f + 0xA8) & 1) != 0;
            if (ctxAt >= 0) {
                L.Add(new(R.K.Kopya, Yer(o + 0x18), Yer(ctxAt)));
                if (!yerli)
                    L.Add(new(R.K.Kopya, Yer(o + 0x20), Yer(ctxAt)));
            }
            L.Add(yerli ? new(R.nat, f, Yer(o)) : new(R.scr, f, Yer(o), 0));
            return o + 0x180;
        }

        public void Varsa(int at) => L.Add(new(R.K.Varsa, Yer(at)));
        public void Kopya(int hedef, int kaynak) => L.Add(new(R.K.Kopya, Yer(hedef), Yer(kaynak)));
        public void Birak(int at) => L.Add(new(R.K.Birak, Yer(at)));

        public bool Kos() {
            if (Eksik || L.Count == 0 || L.Count > 32)
                return false;
            return R.K.Run(L, [.. D]) != null;
        }

        public int I(int at) => (int)(uint)R.K.U64(at);
        public ulong U(int at) => R.K.U64(at);
        public float F(int at) => BitConverter.UInt32BitsToSingle((uint)R.K.U64(at));
        public bool B(int at) => (R.K.U64(at) & 255) != 0;

        public string S(int at) {
            var b = new byte[32];
            R.K.Oku(at, b);
            uint n = BitConverter.ToUInt32(b, 20) & 0x3FFFFFFF;
            if (BitConverter.ToUInt32(b, 20) < 0x40000000)
                return Encoding.UTF8.GetString(b, 0, (int)Math.Min(n, 20));
            var d = new byte[Math.Min(n, 2000)];
            return R.m.Read(BitConverter.ToUInt64(b, 0), d) ? Encoding.UTF8.GetString(d) : "";
        }
    }

    ulong m_Ptr(ulong a) => m.Ptr(a);
    readonly Bellek m = m;
    readonly Cagri K = K;

    public static byte[] By(int v) => BitConverter.GetBytes(v);
    public static byte[] By(float v) => BitConverter.GetBytes(v);
    public static byte[] By(ulong v) => BitConverter.GetBytes(v);
    public static byte[] By(bool v) => [(byte)(v ? 1 : 0)];
    public static byte[] Bos(int n) => new byte[n];

    public static byte[] Esya(string ad) {
        var b = new byte[16];
        BitConverter.TryWriteBytes(b, Tdb(ad));
        return b;
    }
}
