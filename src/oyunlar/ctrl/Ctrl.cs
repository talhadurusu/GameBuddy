using System.Buffers.Binary;
using System.Text;

namespace GameBuddy;

/// Heron ECS (CONTROL Resonant): varliklar arketiplerde durur; bilesen ve ortam verileri tam tur adinin FNV-1a ozetiyle bulunur. Yalnizca disaridan okur ve yazar.
public sealed class Heron(Bellek m) {
    const int Veri = 0x50, Sayi = 0x10448, Meta = 0x18440, OrtAd = 0x585B0, OrtN = 0x585B8, OrtV = 0x585C0, EnCok = 8192;
    ulong kok;
    public ulong D;
    readonly Dictionary<uint, ulong> ort = [];
    int[] say = new int[EnCok];
    readonly Dictionary<int, (ulong T, Dictionary<uint, uint> C)> ark = [];

    public static uint Ad(string s) {
        uint h = 0x811C9DC5;
        foreach (var c in s)
            h = (h ^ (byte)c) * 0x1000193;
        return h;
    }

    /// dunyayi tutan duragan adres: "mov rax,[rip+x]; mov r,[rax+8]; ... [r+585B8]" kalibinin en cok gosterdigi yer
    public bool Bul() {
        if (kok != 0)
            return true;
        var s = m.Sections(".text").FirstOrDefault();
        if (s == null)
            return false;
        var oy = new Dictionary<uint, int>();
        byte[] k = [0xB8, 0x85, 5, 0];
        for (int i = 0; ;) {
            int j = s.D.AsSpan(i).IndexOf(k);
            if (j < 0)
                break;
            int p = i + j;
            i = p + 1;
            for (int q = p - 3; q > p - 40 && q >= 0; q--)
                if (s.D[q] == 0x48 && s.D[q + 1] == 0x8B && s.D[q + 2] == 5) {
                    uint t = (uint)(s.Rva + (ulong)q + 7 + (ulong)(long)BitConverter.ToInt32(s.D, q + 3));
                    oy[t] = oy.GetValueOrDefault(t) + 1;
                    break;
                }
        }
        if (oy.Count == 0)
            return false;
        var b = oy.MaxBy(x => x.Value);
        if (b.Value < 5)
            return false;
        kok = m.Base + b.Key;
        return true;
    }

    /// her okumada cagrilir: dunya degistiyse ya da duzen beklendigi gibi degilse false
    public bool Yenile() {
        var o = m.Ptr(kok);
        var d = o == 0 ? 0 : m.Ptr(o + 8);
        if (d == 0) {
            D = 0;
            return false;
        }
        if (d != D || ort.Count == 0) {
            ort.Clear();
            ark.Clear();
            D = 0;
            int n = m.Val<int>(d + OrtN);
            if (n is < 50 or > 4000)
                return false;
            var a = new byte[n * 4];
            var v = new byte[n * 8];
            if (!m.Read(m.Ptr(d + OrtAd), a) || !m.Read(m.Ptr(d + OrtV), v))
                return false;
            uint e = 0;
            for (int i = 0; i < n; i++) {
                uint h = BitConverter.ToUInt32(a, i * 4);
                if (h < e)
                    return false;
                e = h;
                ort[h] = BitConverter.ToUInt64(v, i * 8);
            }
            D = d;
        }
        var b = new byte[EnCok * 4];
        if (!m.Read(D + Sayi, b)) {
            D = 0;
            return false;
        }
        Buffer.BlockCopy(b, 0, say, 0, b.Length);
        return true;
    }

    public ulong Ortam(string ad) => ort.GetValueOrDefault(Ad(ad));

    Dictionary<uint, uint> Turler(int a) {
        var t = D + Meta + (ulong)a * 32;
        var hp = m.Ptr(t + 16);
        if (ark.TryGetValue(a, out var v) && v.T == hp)
            return v.C;
        var r = new Dictionary<uint, uint>();
        int n = m.Val<int>(t + 36);
        if (n is > 0 and < 800) {
            var x = new byte[n * 4];
            var y = new byte[n * 4];
            if (m.Read(hp, x) && m.Read(m.Ptr(t + 24), y))
                for (int i = 0; i < n; i++)
                    r[BitConverter.ToUInt32(x, i * 4)] = BitConverter.ToUInt32(y, i * 4);
        }
        ark[a] = (hp, r);
        return r;
    }

    /// verilen bilesenlerin hepsini tasiyan arketipler: (numara, varlik sayisi)
    public IEnumerable<(int A, int N)> Ara(params uint[] var) {
        for (int a = 0; a < EnCok; a++) {
            int n = say[a];
            if (n is <= 0 or > 100000)
                continue;
            var c = Turler(a);
            if (var.All(c.ContainsKey))
                yield return (a, n);
        }
    }

    /// bilesenin ilk varliktaki adresi; digerleri boyut kadar ileride
    public ulong Yer(int a, uint c) {
        var b = m.Ptr(D + Veri + (ulong)a * 8);
        return b != 0 && Turler(a).TryGetValue(c, out var o) ? b + o : 0;
    }

    public int ArketipSayisi => say.Count(x => x is > 0 and < 100000);
    public int OrtamSayisi => ort.Count;
}

/// CONTROL Resonant. Oyuna kod yuklemez; oyuncuyu, dusmanlari ve paralari oyunun kendi tur adlarindan bulur.
public sealed class Ctrl : BellekPaket {
    public override string Id => "ctrl";
    public override string Title => "CONTROL Resonant";
    public override string[] Procs => ["CONTROLResonant"];
    public override string Exe => "CONTROLResonant.exe";
    public override string[] Folders => ["CONTROL Resonant"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66]; // 1-4 anahtarlar, 5 malzeme, 6 iyiles
    protected override string[] Tog => ["ygod", "yene", "yult", "yone"];
    protected override Dictionary<string, (int, int)> Adds { get; } = new() { ["ycur"] = (1, 100000), ["yheal"] = (0, 0) };

    static readonly uint Oyuncu = Heron.Ad("heron::faction_tag::component::Player"),
        Dusman = Heron.Ad("heron::faction_tag::component::NPCEnemy"), Can_ = Heron.Ad("heron::health::component::Health"),
        Bayrak = Heron.Ad("heron::health::component::HealthFlags"), Kaynak = Heron.Ad("heron::resourcing::component::ResourcingData"),
        Gelis = Heron.Ad("heron::player_progression::component::PlayerProgression");

    const string Para = "heron::currency_database::env::CurrencyDatabase", Olgu = "heron::world_state::env::Database";
    Heron? H;
    Bellek? hm;
    ulong can, bay, kay, gel;
    float hp, en, enMax, ul, ulMax;
    int max, lv, cur;
    DateTime sonra, yavas;
    (ulong A, int N)[] dus = [];

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (hm != m) {
            hm = m;
            H = new(m);
        }
        if (!H!.Bul()) {
            detail = "dunya";
            return "unknown";
        }
        if (!H.Yenile())
            return "calibrating";
        if (H.Ortam(Para) == 0 || H.Ortam(Olgu) == 0) {
            detail = "ortam";
            return "unknown";
        }
        detail = "";
        return null;
    }

    protected override bool Read(Bellek m) {
        if (!H!.Yenile()) {
            can = 0;
            return false;
        }
        bool tara = DateTime.Now >= sonra;
        if (tara || can == 0) {
            sonra = DateTime.Now.AddMilliseconds(250);
            ulong c = 0, b = 0, k = 0, g = 0;
            foreach (var (a, _) in H.Ara(Oyuncu, Can_, Bayrak)) {
                c = H.Yer(a, Can_);
                b = H.Yer(a, Bayrak);
                k = H.Yer(a, Kaynak);
                g = H.Yer(a, Gelis);
                break;
            }
            can = c;
            bay = b;
            kay = k;
            gel = g;
            dus = on[3] ? [.. H.Ara(Dusman, Can_).Select(x => (H.Yer(x.A, Can_), x.N)).Where(x => x.Item1 != 0)] : [];
        }
        if (can == 0 || bay == 0)
            return false;
        hp = m.Val<float>(can);
        max = m.Val<int>(can + 4);
        if (max is <= 0 or > 1000000 || !float.IsFinite(hp))
            return false;
        if (kay != 0) {
            enMax = m.Val<float>(kay + 8);
            en = m.Val<float>(kay + 12);
            ulMax = m.Val<float>(kay + 0x218);
            ul = m.Val<float>(kay + 0x21C);
        }
        if (gel != 0)
            lv = m.Val<int>(gel);
        if (DateTime.Now >= yavas) {
            yavas = DateTime.Now.AddSeconds(1);
            cur = Paralar(m).Count(x => x.V > 0);
        }
        return true;
    }

    static bool Iyi(float x) => float.IsFinite(x) && x is > 0 and < 1e7f;

    protected override void Hold(Bellek m) {
        var c = can;
        var b = bay;
        var k = kay;
        if (!ready || c == 0 || b == 0)
            return;
        if (on[0]) {
            var f = m.Val<ushort>(b + 2);
            if ((f & 2) == 0)
                m.Put(b + 2, (ushort)(f | 2));
            float h = m.Val<float>(c);
            int x = m.Val<int>(c + 4);
            if (h > 0 && h < x && x < 1000000)
                m.Put(c, (float)x);
        }
        if (k != 0) {
            if (on[1]) {
                float x = m.Val<float>(k + 8);
                if (Iyi(x) && m.Val<float>(k + 12) < x)
                    m.Put(k + 12, x);
            }
            if (on[2]) {
                float x = m.Val<float>(k + 0x218);
                if (Iyi(x) && m.Val<float>(k + 0x21C) < x)
                    m.Put(k + 0x21C, x);
            }
        }
        if (on[3])
            foreach (var (a, n) in dus)
                for (int i = 0; i < Math.Min(n, 300); i++) {
                    var y = a + (ulong)i * 64;
                    if (y == c)
                        continue;
                    float h = m.Val<float>(y);
                    int x = m.Val<int>(y + 4);
                    if (h > 1 && x > 0 && h <= x * 1.01f)
                        m.Put(y, 1f);
                }
    }

    void Birak(Bellek m) {
        if (on[0] && bay != 0 && H != null && H.Yenile()) {
            var f = m.Val<ushort>(bay + 2);
            m.Put(bay + 2, (ushort)(f & ~2));
        }
    }

    protected override void Release(Bellek m) => Birak(m);

    /// oyunun duz karma tablosu (denetim baytlari, yuvalar, kapasite)
    static IEnumerable<ulong> Yuva(Bellek m, ulong t, int boy) {
        var c = m.Ptr(t);
        var s = m.Ptr(t + 8);
        long n = m.Val<long>(t + 0x18);
        if (c == 0 || s == 0 || n is <= 0 or > 65535)
            yield break;
        var b = new byte[n];
        if (!m.Read(c, b))
            yield break;
        for (int i = 0; i < n; i++)
            if (b[i] < 0x80)
                yield return s + (ulong)(i * boy);
    }

    static ulong OlguYeri(Bellek m, ulong t, ulong a, ulong b) {
        var c = m.Ptr(t);
        var s = m.Ptr(t + 8);
        ulong n = m.Val<ulong>(t + 0x18);
        if (c == 0 || s == 0 || n is 0 or > 0xFFFFFFF)
            return 0;
        ulong hi = Math.BigMul(a ^ b, 0xDE5FB9D2630458E9, out ulong lo), h = hi + lo, g = (h >> 7) & n;
        byte p = (byte)(h & 127);
        var k = new byte[16];
        for (ulong ad = 0; ad < 4096;) {
            if (!m.Read(c + g, k))
                return 0;
            for (int i = 0; i < 16; i++)
                if (k[i] == p) {
                    var y = s + ((g + (ulong)i) & n) * 0x50;
                    if (m.Val<ulong>(y) == a && m.Val<ulong>(y + 8) == b)
                        return y;
                }
            if (k.Any(x => x >= 0x80))
                return 0;
            ad += 16;
            g = (g + ad) & n;
        }
        return 0;
    }

    /// (deger adresi, deger, ust sinir)
    List<(ulong Y, double V, int Max)> Paralar(Bellek m) {
        var r = new List<(ulong, double, int)>();
        var p = H!.Ortam(Para);
        var o = H.Ortam(Olgu);
        if (p == 0 || o == 0)
            return r;
        foreach (var s in Yuva(m, p, 0x118)) {
            ulong a = m.Val<ulong>(s + 8), b = m.Val<ulong>(s + 16);
            var f = OlguYeri(m, o + 0x18, a, b);
            if (f == 0 || m.Val<byte>(f + 0x30) != 1)
                continue;
            double v = m.Val<double>(f + 0x28);
            if (double.IsFinite(v) && v is >= 0 and < 1e9)
                r.Add((f + 0x28, v, m.Val<int>(s + 0x1C)));
        }
        return r;
    }

    protected override bool Can(string op) => op != "ycur" || Fake || cur > 0;

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (m == null) {
            if (op == "yheal")
                hp = max;
            return new(true, op == "ycur" ? "y_cur" : "done", 0, op == "ycur" ? cur : 0);
        }
        if (can == 0)
            return new(false, "notready");
        if (t >= 0) {
            if (t == 0 && a == 0) {
                var f = m.Val<ushort>(bay + 2);
                m.Put(bay + 2, (ushort)(f & ~2));
            }
            sonra = default;
            return new(true, "done");
        }
        if (op == "yheal")
            return hp > 0 && m.Put(can, (float)max) ? new(true, "done") : new(false, "p_failed");
        int n = 0, dolu = 0;
        foreach (var (y, v, x) in Paralar(m)) {
            if (v <= 0)
                continue;
            double z = x > 0 ? Math.Min(v + a, x) : v + a;
            if (z <= v) {
                dolu++;
                continue;
            }
            if (m.Put(y, z))
                n++;
        }
        return n > 0 ? new(true, "y_cur", 0, n) : new(false, dolu > 0 ? "y_full" : "p_failed");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Max(0, hp);
        j["max"] = Math.Max(1, max);
        j["lv"] = lv;
        j["en"] = enMax > 0 ? (int)Math.Round(Math.Clamp(en / enMax, 0, 1) * 100) : 0;
        j["ul"] = ulMax > 0 ? (int)Math.Round(Math.Clamp(ul / ulMax, 0, 1) * 100) : 0;
        j["cur"] = cur;
    }

    protected override void StartFake() {
        hp = 310;
        max = 420;
        lv = 14;
        en = 62;
        enMax = 100;
        ul = 45;
        ulMax = 100;
        cur = 7;
        base.StartFake();
    }

    internal string Yerler =>
        H == null
            ? "yok"
            : $"dunya {H.D:X} ortam {H.OrtamSayisi} arketip {H.ArketipSayisi} oyuncu {can:X} para {H.Ortam(Para):X} olgu {H.Ortam(Olgu):X}";
}
