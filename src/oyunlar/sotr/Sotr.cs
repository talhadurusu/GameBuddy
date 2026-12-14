using System.Text;

namespace GameBuddy;

/// Shadow of the Tomb Raider. Oyuna kod yuklemez: varlik tablosundan Lara'yi bulur; can, canta sayilari, yetenek puani ve tecrubeyi dogrudan yazar.
/// Tablolarin yeri oyunun kendi islev adlarindan (RPC kayitlari) bulunur.
public sealed class Sotr : BellekPaket {
    public override string Id => "sotr";
    public override string Title => "Shadow of the Tomb Raider";
    public override string[] Procs => ["SOTTR"];
    public override string Exe => "SOTTR.exe";

    public override string[] Folders =>
        ["Shadow of the Tomb Raider", "ShadowOfTheTombRaider", "Shadow of the Tomb Raider Definitive Edition"];

    // 1-4 anahtarlar, 5 tecrube, 6 malzeme, 7 yetenek, 8 iyiles
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68];
    protected override string[] Tog => ["lgod", "lammo", "lmat", "lone"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["lskill"] = (1, 50),
        ["lxp"] = (1, 20000),
        ["lres"] = (1, 500),
        ["litem"] = (1, 99999),
        ["lheal"] = (0, 0)
    };

    static readonly Esya E = new("sotr_esya.txt");
    public override string Items => E.Json;

    protected override bool Ok(string op, int a) => op != "litem" || E.Get(a, out _) != null;
    protected override int HoldMs => 50;
    // uretilmis otlar, ozel oklar ve mermiler de azalmasin; gorev esyalarina dokunulmaz
    static readonly HashSet<uint> Mal = E.All.Where(x => x.Tur != "mermi").Select(x => uint.Parse(x.Kod)).ToHashSet();

    static readonly HashSet<uint> Sarf =
        E.All.Where(x => x.Tur == "mermi")
            .Select(x => uint.Parse(x.Kod))
            .Concat(new uint[] { 3001827038, 1917052034, 3728224433, 431560434, 2855972510, 4241582837, 2521649319, 1563807238, 1764654631,
                1014797730, 2631568530, 54359098, 2525523498, 2363594663, 2862006737, 4021324121 })
            .ToHashSet();

    static readonly uint[] Temel = E.All.Where(x => x.Tur == "temel").Select(x => uint.Parse(x.Kod)).ToArray();
    const int Adet = 20000, Boy = 288;
    ulong tab, hI, pI, iI, ht, hn;
    int anah, pOff;
    ulong sl, ent, H, I, P;
    int hp, max, sp, xp, ok, gold;
    Dictionary<uint, (ulong A, ushort N)> bank = [];
    readonly Dictionary<uint, ushort> iz = [];

    static ulong Rip(byte[] b, int i, int len, ulong at) => (ulong)((long)at + i + len + BitConverter.ToInt32(b, i + len - 4));

    protected override string? Find(Bellek m) {
        var S = m.Sections(".rdata", ".text");
        var T = S.Where(x => x.Ad == ".text").MaxBy(x => x.D.Length);
        if (T == null)
            return "calibrating";
        var d = T.D;
        ulong B = m.Base;
        int Lea(string s) {
            var a = Bellek.Find(S, Encoding.ASCII.GetBytes("\0" + s + "\0"));
            if (a == 0)
                return -1;
            a++;
            for (int i = 0; i + 7 < d.Length; i++)
                if ((d[i] == 0x4C || d[i] == 0x48) && d[i + 1] == 0x8D && d[i + 2] == 5 && Rip(d, i, 7, T.Rva) == a)
                    return i;
            return -1;
        }
        byte[] Kod(ulong rva, int n = 0x100) {
            var b = new byte[n];
            m.Read(B + rva, b);
            return b;
        }
        // RPC kaydinda "lea r9,[islev]" hemen adin onunde durur
        ulong Rpc(string s) {
            int i = Lea(s);
            return i < 7 || d[i - 7] != 0x4C || d[i - 6] != 0x8D || d[i - 5] != 0x0D ? 0 : Rip(d, i - 7, 7, T.Rva);
        }
        (ulong T, ulong I) Bil(ulong f) {
            var b = Kod(f, 0x70);
            ulong t = 0, x = 0;
            for (int i = 0; i < 0x60; i++) {
                if (t == 0 && b[i] == 0x48 && b[i + 1] == 0x8D && (b[i + 2] == 0x15 || b[i + 2] == 0x0D))
                    t = Rip(b, i, 7, f);
                if (t != 0 && b[i] == 0x8B && b[i + 1] == 0x0D) {
                    x = Rip(b, i, 6, f);
                    break;
                }
            }
            return (t, x);
        }
        ulong r1 = Rpc("HealthComponent::RPC_SetInvincible"), r2 = Rpc("InventoryComponent::RPC_GiveAmmo");
        int g = Lea("NsPlayerBase::GiveXP");
        if (r1 == 0 || r2 == 0 || g < 0)
            return Bellek.Find(S, Encoding.ASCII.GetBytes("HealthComponent::RPC_SetInvincible")) == 0 ? "calibrating" : Hata("Adlar");
        tab = hI = iI = pI = 0;
        var c = Kod(r1);
        for (int i = 0; i < 0xE0; i++)
            if (c[i] == 0xE8 && c[i + 5] == 0x48 && c[i + 6] == 0x85 && c[i + 7] == 0xC0 && c[i + 10] == 0x48 && c[i + 11] == 0x8B
                && c[i + 13] == 0xB0 && c[i + 14] == 2) {
                (tab, hI) = Bil(Rip(c, i, 5, r1));
                break;
            }
        c = Kod(r2);
        for (int i = 0; i < 0xE0; i++)
            if (c[i] == 0xE8 && c[i + 5] == 0x48 && c[i + 6] == 0x8B && c[i + 7] == 0xF8 && c[i + 8] == 0x48 && c[i + 9] == 0x85
                && c[i + 10] == 0xC0) {
                ulong t2;
                (t2, iI) = Bil(Rip(c, i, 5, r2));
                if (t2 != tab)
                    return Hata("Canta");
                break;
            }
        ulong g0 = T.Rva + (ulong)g - 0x48;
        c = Kod(g0, 0x60);
        ulong al = 0;
        for (int i = 0; i < 0x50; i++) {
            if (pI == 0 && c[i] == 0x8B && c[i + 1] == 0x0D)
                pI = Rip(c, i, 6, g0);
            else if (pI != 0 && c[i] == 0xE8) {
                al = Rip(c, i, 5, g0);
                break;
            }
        }
        if (al == 0)
            return Hata("Oyuncu");
        c = Kod(al, 0x30);
        ulong al2 = 0;
        pOff = 0;
        for (int i = 0; i < 0x20; i++) {
            if (al2 == 0 && c[i] == 0xE8)
                al2 = Rip(c, i, 5, al);
            else if (al2 != 0 && c[i] == 0x48 && c[i + 1] == 0x8B && c[i + 2] == 0x80) {
                pOff = BitConverter.ToInt32(c, i + 3);
                break;
            }
        }
        ht = hn = 0;
        anah = 0;
        c = Kod(al2, 0x60);
        for (int i = 0; i < 0x58; i++) {
            if (anah == 0 && c[i] == 0x48 && c[i + 1] == 0x8B && c[i + 2] == 0x88 && c[i + 5] == 0 && c[i + 6] == 0)
                anah = BitConverter.ToInt32(c, i + 3);
            if (c[i] == 0x48 && c[i + 1] == 0xF7 && c[i + 2] == 0x35)
                hn = Rip(c, i, 7, al2);
            if (hn != 0 && ht == 0 && c[i] == 0x48 && c[i + 1] == 0x8B && c[i + 2] == 5)
                ht = Rip(c, i, 7, al2);
        }
        if (tab == 0 || hI == 0 || iI == 0 || pI == 0 || pOff == 0 || anah == 0 || ht == 0 || hn == 0)
            return Hata("Tablo");
        sl = 0;
        return null;
        string Hata(string s) {
            detail = s;
            return "unknown";
        }
    }

    internal string Yerler => $"tablo {tab:X} can {hI:X} canta {iI:X} oyuncu {pI:X}+{pOff:X} anahtar {anah:X} ozet {ht:X}/{hn:X}";

    // --- varlik tablosu
    ulong Yuva(Bellek m, int i) => m.Base + tab + (ulong)(i * Boy);

    static ulong Parca(Bellek m, ReadOnlySpan<byte> e, uint idx) {
        if (BitConverter.ToUInt32(e[0xD0..]) <= idx)
            return 0;
        var p = BitConverter.ToUInt64(e[0xD8..]);
        return p < 0x10000 ? 0 : m.Ptr(p + idx * 8);
    }

    static bool Dolu(ReadOnlySpan<byte> e, int i) {
        var h = BitConverter.ToUInt64(e[0x110..]);
        return h >> 32 != 0 && (uint)h == (uint)i;
    }

    readonly byte[] tb = new byte[Adet * Boy];

    ReadOnlySpan<byte> Sira(int i) => tb.AsSpan(i * Boy, Boy);

    bool Tara(Bellek m) {
        for (int q = 0; q < tb.Length; q += 1 << 20)
            if (!m.Read(m.Base + tab + (ulong)q, tb.AsSpan(q, Math.Min(1 << 20, tb.Length - q))))
                return false;
        return true;
    }

    ulong Ilerleme(Bellek m, ulong pc) {
        var k = m.Val<ulong>(pc + (ulong)anah);
        var n = m.Val<ulong>(m.Base + hn);
        if (k == 0 || n is 0 or > 100000)
            return 0;
        var x = m.Ptr(m.Ptr(m.Base + ht) + k % n * 8);
        for (int i = 0; x != 0 && i < 64; i++, x = m.Ptr(x))
            if (m.Val<ulong>(x + 8) == k) {
                var o = m.Ptr(x + 16);
                return o == 0 ? 0 : m.Ptr(o + (ulong)pOff);
            }
        return 0;
    }

    DateTime arama;

    bool Lara(Bellek m) {
        uint pi = m.Val<uint>(m.Base + pI), hi = m.Val<uint>(m.Base + hI), ii = m.Val<uint>(m.Base + iI);
        if (pi is 0 or > 4096 || hi > 4096 || ii > 4096)
            return false;
        Span<byte> e = stackalloc byte[Boy];
        if (sl != 0 && m.Read(Yuva(m, (int)(sl - 1)), e) && Dolu(e, (int)(sl - 1)) && Al(e))
            return true;
        sl = 0;
        if (DateTime.Now < arama)
            return false;
        arama = DateTime.Now.AddMilliseconds(700);
        if (!Tara(m))
            return false;
        for (int i = 0; i < Adet; i++) {
            var s = Sira(i);
            if (Dolu(s, i) && Al(s)) {
                sl = (ulong)i + 1;
                return true;
            }
        }
        return false;
        bool Al(ReadOnlySpan<byte> s) {
            var pc = Parca(m, s, pi);
            if (pc == 0)
                return false;
            var h = Parca(m, s, hi);
            var v = Parca(m, s, ii);
            if (h == 0 || v == 0)
                return false;
            var g = Ilerleme(m, pc);
            if (g == 0)
                return false;
            H = h;
            I = v;
            P = g;
            ent = BitConverter.ToUInt64(s[0x110..]);
            return true;
        }
    }

    Dictionary<uint, (ulong, ushort)> Canta(Bellek m) {
        var r = new Dictionary<uint, (ulong, ushort)>();
        var b = m.Ptr(I + 0x3A8);
        ulong t = m.Ptr(b + 0x28), n = m.Val<ulong>(b + 0x40), c = m.Val<ulong>(b + 0x38);
        if (b == 0 || t == 0 || n is 0 or > 4096 || c is 0 or > 4096)
            return r;
        for (ulong i = 0; i < n; i++)
            for (var x = m.Ptr(t + i * 8); x != 0 && r.Count <= (int)c; x = m.Ptr(x))
                if (!r.TryAdd(m.Val<uint>(x + 8), (x + 12, m.Val<ushort>(x + 12))))
                    break;
        return r;
    }

    static readonly uint[] Oklar = [2288237209];

    protected override bool Read(Bellek m) {
        if (!Lara(m)) {
            H = I = P = 0;
            return false;
        }
        var c = m.Ptr(H + 0x2A8);
        if (c == 0)
            return false;
        hp = m.Val<int>(c + 0x28);
        max = m.Val<int>(H + 0x2BC);
        if (max is <= 0 or > 10000000 || hp > 10000000)
            return false;
        sp = m.Val<int>(P + 0x4C);
        xp = m.Val<int>(P + 0x40);
        if (sp is < 0 or > 100000)
            sp = -1;
        if (xp < 0)
            xp = -1;
        bank = Canta(m);
        ok = bank.TryGetValue(Oklar[0], out var o) ? o.N : 0;
        gold = bank.TryGetValue(3546776335, out var g) ? g.N : 0;
        return true;
    }

    void God(Bellek m, bool v) {
        var d = m.Ptr(H + 0x2B0);
        if (d == 0)
            return;
        if (v) {
            if (m.Val<long>(d + 0x28) != -1) {
                m.Put(d + 0x30, -1);
                m.Put(d + 0x28, -1L);
            }
        } else if (m.Val<long>(d + 0x28) == -1) {
            m.Put(d + 0x30, 0);
            m.Put(d + 0x28, 0L);
        }
    }

    void Canli(Bellek m) {
        var c = m.Ptr(H + 0x2A8);
        if (c != 0 && max > 0) {
            int v = m.Val<int>(c + 0x28);
            if (v > 0 && v < max) {
                m.Put(c + 0x2C, (float)max);
                m.Put(c + 0x28, max);
            }
        }
    }

    DateTime dusman;

    protected override void Hold(Bellek m) {
        if (H == 0)
            return;
        if (on[0]) {
            God(m, true);
            Canli(m);
        }
        if (on[1] || on[2]) {
            foreach (var (k, v) in Canta(m)) {
                if (!(Mal.Contains(k) ? on[2] : on[1] && Sarf.Contains(k))) {
                    iz.Remove(k);
                    continue;
                }
                if (iz.TryGetValue(k, out var e) && v.Item2 < e)
                    m.Put(v.Item1, e);
                else
                    iz[k] = v.Item2;
            }
        } else
            iz.Clear();
        if (on[3] && DateTime.Now > dusman) {
            dusman = DateTime.Now.AddMilliseconds(350);
            uint hi = m.Val<uint>(m.Base + hI);
            if (hi is 0 or > 4096 || !Tara(m))
                return;
            for (int i = 0; i < Adet; i++) {
                var s = Sira(i);
                if (!Dolu(s, i) || BitConverter.ToUInt64(s[0x110..]) == ent)
                    continue;
                var h = Parca(m, s, hi);
                if (h == 0 || h == H)
                    continue;
                var c = m.Ptr(h + 0x2A8);
                var d = m.Ptr(h + 0x2B0);
                if (c == 0 || d == 0 || m.Val<long>(d + 0x28) < 0)
                    continue;
                int v = m.Val<int>(c + 0x28), x = m.Val<int>(h + 0x2BC);
                if (v > 1 && x > 1 && v <= x) {
                    m.Put(c + 0x2C, 1f);
                    m.Put(c + 0x28, 1);
                }
            }
        }
    }

    protected override void Release(Bellek m) {
        if (on[0] && H != 0)
            God(m, false);
    }

    protected override bool Can(string op) =>
        Fake || op switch {
            "lskill" => sp >= 0,
            "lxp" => xp >= 0,
            "lammo" or "lmat" or "lres" or "litem" => bank.Count > 0,
            _ => true
        };

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (t >= 0) {
            if (m != null && t == 0)
                God(m, a == 1);
            if (t is 1 or 2)
                iz.Clear();
            return new(true, "done");
        }
        if (m == null) {
            switch (op) {
                case "lskill":
                    sp += a;
                    break;
                case "lxp":
                    xp += a;
                    break;
                case "lheal":
                    hp = max;
                    break;
                case "litem": {
                        var x = E.Get(a, out int n)!;
                        return new(true, "given|" + x.Ad, 0, n);
                    }
            }
            return new(true, op is "lheal" or "lres" ? "done" : "changed", 0, a);
        }
        if (H == 0)
            return new(false, "notready");
        int Ekle(Dictionary<uint, (ulong A, ushort N)> b, uint k, int n) {
            if (!b.TryGetValue(k, out var e))
                return 0;
            int v = Math.Min(9999, e.N + n);
            if (v <= e.N)
                return 0;
            return m.Val<uint>(e.A - 4) == k && m.Put(e.A, (ushort)v) ? v - e.N : 0;
        }
        switch (op) {
            case "lskill": {
                    int b = m.Val<int>(P + 0x4C);
                    if (b is < 0 or > 100000)
                        return new(false, "p_failed");
                    return new(m.Put(P + 0x4C, b + a), "changed", b, b + a);
                }
            case "lxp": {
                    int b = m.Val<int>(P + 0x40);
                    if (b < 0)
                        return new(false, "p_failed");
                    return new(m.Put(P + 0x40, b + a), "p_next", b, b + a);
                }
            case "lheal": {
                    var c = m.Ptr(H + 0x2A8);
                    if (c == 0 || m.Val<int>(c + 0x28) <= 0)
                        return new(false, "p_failed");
                    Canli(m);
                    return new(true, "done");
                }
            case "lres": {
                    var b = Canta(m);
                    int n = Temel.Count(k => Ekle(b, k, a) > 0);
                    return n > 0 ? new(true, "done") : new(false, "l_first");
                }
            default: {
                    var x = E.Get(a, out int n)!;
                    int v = Ekle(Canta(m), uint.Parse(x.Kod), n);
                    return v > 0 ? new(true, "given|" + x.Ad, 0, v) : new(false, "l_first");
                }
        }
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = max > 0 ? (int)Math.Ceiling(100.0 * Math.Max(hp, 0) / max) : 0;
        j["max"] = 100;
        j["sp"] = sp;
        j["xp"] = xp;
        j["ok"] = ok;
        j["gold"] = gold;
    }

    protected override void StartFake() {
        hp = 74;
        max = 100;
        sp = 3;
        xp = 2140;
        ok = 18;
        gold = 420;
        base.StartFake();
    }
}
