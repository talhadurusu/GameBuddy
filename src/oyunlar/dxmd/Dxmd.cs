using System.Text;

namespace GameBuddy;

/// Deus Ex: Mankind Divided. Oyunun icinde duran "Player-Cheats_*" ayarlarini acar; para, praxis, can ve enerji degerlerini dogrudan yazar.
public sealed class Dxmd : BellekPaket {
    public override string Id => "dxmd";
    public override string Title => "Deus Ex: Mankind Divided";
    public override string[] Procs => ["DXMD"];
    public override string Exe => @"retail\DXMD.exe";
    public override string[] Folders => ["Deus Ex Mankind Divided", "Deus Ex - Mankind Divided", "DeusExMankindDivided"];
    // sayi tuslari: 1-6 anahtarlar, 7 kredi, 8 iyiles, 9 praxis
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["dgod", "den", "dbul", "dghost", "dsta", "dgren", "dcred", "dpart"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["dmoney"] = (1, 1000000),
        ["dpraxis"] = (1, 100),
        ["dxp"] = (1, 100000),
        ["dheal"] = (0, 0)
    };

    // Tog ile ayni sira
    static readonly string[] Ayar = ["Invincibility", "InfiniteEnergy", "InfiniteBullets", "IgnoredByAI", "InfiniteStamina",
        "InfiniteGrenades", "InfiniteCredits", "InfiniteWeaponParts"];

    readonly ulong[] cv = new ulong[8];
    ulong mgr, vt, pl;
    float hp, max, en;
    int cr, px, xp, lv;

    protected override string? Find(Bellek m) {
        var S = m.Sections(".rdata", ".text");
        if (S.Count == 0)
            return "calibrating";
        ulong Fp(ulong rva) => rva == 0 ? 0 : Bellek.Find(S, BitConverter.GetBytes(m.Base + rva), 8);
        for (int i = 0; i < 8; i++) {
            var s = Bellek.Find(S, Encoding.ASCII.GetBytes("Player-Cheats_" + Ayar[i] + "\0"));
            var p = Fp(s);
            cv[i] = p == 0 ? 0 : m.Base + p + 0x38;
        } // ayar nesnesi: +8 ad, +0x40 deger
        vt = Vt(S, m, "ZPlayerCharacter");
        var mv = Vt(S, m, "ZCharacterManager");
        mgr = mv == 0 ? 0 : m.Base + Bellek.Find(S, BitConverter.GetBytes(mv), 8);
        if (cv.All(x => x == 0))
            return "calibrating";
        return vt == 0 || mv == 0 || mgr == m.Base ? "unknown" : null;
    }

    /// RTTI adindan sinifin ana vtable adresi
    static ulong Vt(List<Bellek.Bolum> S, Bellek m, string n) {
        var t = Bellek.Find(S, Encoding.ASCII.GetBytes(".?AV" + n + "@@\0"));
        if (t == 0)
            return 0;
        uint td = (uint)(t - 16);
        var k = BitConverter.GetBytes(td);
        foreach (var s in S)
            for (int i = 0; ;) {
                int j = s.D.AsSpan(i).IndexOf(k);
                if (j < 0)
                    break;
                int c = i + j - 12;
                i += j + 1;
                if (c < 0 || c % 4 != 0 || c + 24 > s.D.Length || BitConverter.ToInt32(s.D, c) != 1 || BitConverter.ToInt32(s.D, c + 4) != 0
                    || BitConverter.ToUInt32(s.D, c + 20) != (uint)(s.Rva + (ulong)c))
                    continue;
                var v = Bellek.Find(S, BitConverter.GetBytes(m.Base + s.Rva + (ulong)c), 8);
                if (v != 0)
                    return m.Base + v + 8;
            }
        return 0;
    }

    ulong Hp(Bellek m) => m.Ptr(pl + 0x1E8);
    ulong En(Bellek m) => m.Ptr(pl + 0x218);
    ulong Inv(Bellek m) => m.Ptr(pl + 0xB28);

    ulong Prog(Bellek m) {
        var t = m.Ptr(pl + 0x2F0);
        return t == 0 ? 0 : m.Ptr(t + 0x1158);
    }

    static float Max(Bellek m, ulong c, int off) {
        var v = m.Val<float>(c + (ulong)off + 8);
        return float.IsFinite(v) && v is > 0 and < 100000 ? v : 0;
    }

    protected override bool Read(Bellek m) {
        pl = 0;
        if (m.Val<int>(mgr + 0x38) is < 1 or > 100000)
            return false;
        var p = m.Ptr(m.Ptr(mgr + 0x30) + 8);
        if (p == 0 || m.Ptr(p) != vt)
            return false;
        pl = p;
        var h = Hp(m);
        if (h == 0)
            return false;
        hp = m.Val<float>(h + 0x44);
        max = Max(m, h, 0xF0);
        if (!float.IsFinite(hp) || hp is < 0 or > 100000)
            return false;
        var e = En(m);
        en = e == 0 ? -1 : m.Val<float>(e + 0x44);
        var i = Inv(m);
        cr = i == 0 ? -1 : m.Val<int>(i + 0x98);
        var g = Prog(m);
        px = g == 0 ? -1 : m.Val<int>(g + 0x1C);
        xp = g == 0 ? -1 : m.Val<int>(g + 0x30);
        lv = g == 0 ? -1 : m.Val<int>(g + 0x34);
        if (cr is < -1 or > 100000000)
            cr = -1;
        if (px is < 0 or > 100000)
            px = -1;
        return true;
    }

    // dokunulmazlik sayaci: can +0x64, hasar alan bilesen +0x64; maske +0x40 (oyunun kendi hile bitleri)
    void God(Bellek m, bool on) {
        foreach (var (o, bit) in new[] { (0x1E8ul, 0x1000u), (0x208ul, 0x1000u) }) {
            var c = m.Ptr(pl + o);
            if (c == 0)
                continue;
            uint f = m.Val<uint>(c + 0x40);
            int n = m.Val<int>(c + 0x64);
            if (on && (f & bit) == 0) {
                m.Put(c + 0x40, f | bit);
                if (n == 0)
                    m.Put(c + 0x64, 1);
            } else if (!on && (f & bit) != 0) {
                f &= ~bit;
                m.Put(c + 0x40, f);
                if (f == 0 && n == 1)
                    m.Put(c + 0x64, 0);
            }
        }
    }

    protected override int HoldMs => 100;

    protected override void Hold(Bellek m) {
        for (int i = 0; i < 8; i++)
            if (on[i] && cv[i] != 0 && m.Val<byte>(cv[i]) == 0)
                m.Put(cv[i], (byte)1);
        if (on[0] && pl != 0)
            God(m, true);
    }

    protected override void Release(Bellek m) {
        for (int i = 0; i < 8; i++)
            if (on[i] && cv[i] != 0)
                m.Put(cv[i], (byte)0);
        if (on[0] && pl != 0)
            God(m, false);
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "dmoney" => cr >= 0,
                "dpraxis" => px >= 0,
                "dxp" => xp >= 0,
                "dheal" => max > 0,
                _ => Array.IndexOf(Tog, op) is >= 0 and var i && cv[i] != 0
            };

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (t >= 0) {
            if (m != null) {
                m.Put(cv[t], (byte)a);
                if (t == 0)
                    God(m, a == 1);
            }
            return new(true, "done");
        }
        if (m == null) {
            if (op == "dmoney")
                cr += a;
            if (op == "dpraxis")
                px += a;
            if (op == "dheal") {
                hp = max;
                en = 100;
            }
            return new(true, op == "dheal" ? "done" : "changed", 0, a);
        }
        switch (op) {
            case "dmoney": {
                    var i = Inv(m);
                    int v = m.Val<int>(i + 0x98);
                    if (i == 0 || v is < 0 or > 100000000)
                        return new(false, "p_failed");
                    m.Put(i + 0x98, v + a);
                    return new(true, "changed", v, v + a);
                }
            case "dpraxis": {
                    var g = Prog(m);
                    int v = m.Val<int>(g + 0x1C);
                    if (g == 0 || v is < 0 or > 100000)
                        return new(false, "p_failed");
                    m.Put(g + 0x1C, v + a);
                    return new(true, "changed", v, v + a);
                }
            case "dxp": {
                    var g = Prog(m);
                    int v = m.Val<int>(g + 0x18), w = m.Val<int>(g + 0x30);
                    if (g == 0 || v < 0 || w < 0)
                        return new(false, "p_failed");
                    m.Put(g + 0x18, v + a);
                    m.Put(g + 0x30, w + a);
                    return new(true, "p_next", w, w + a);
                }
            default: {
                    var h = Hp(m);
                    if (h == 0 || max <= 0 || hp <= 0)
                        return new(false, "p_failed");
                    if (m.Val<float>(h + 0x44) < max)
                        m.Put(h + 0x44, max);
                    var e = En(m);
                    if (e != 0) {
                        float x = Max(m, e, 0xF8);
                        if (x > 0 && m.Val<float>(e + 0x44) < x)
                            m.Put(e + 0x44, x);
                    }
                    return new(true, "done");
                }
        }
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["money"] = cr;
        j["hp"] = Math.Ceiling(hp);
        j["max"] = Math.Round(max);
        j["en"] = Math.Round(en);
        j["px"] = px;
        j["xp"] = xp;
    }

    protected override void StartFake() {
        cr = 12840;
        hp = 78;
        max = 100;
        en = 64;
        px = 3;
        xp = 18400;
        base.StartFake();
    }
}
