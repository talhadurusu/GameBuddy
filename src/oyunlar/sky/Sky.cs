using System.Globalization;
using System.Text;

namespace GameBuddy;

/// Skyrim Special / Anniversary Edition. Oyunun kendi konsol komutlarini konsolu acmadan calistirir; can, buyu, dayaniklilik oyunun deger islevleriyle okunur.
/// Adresler komut tablosundan ve islev adlarindan bulunur, surume bagli sabit adres yoktur.
public sealed class Sky : BellekPaket {
    public override string Id => "sky";
    public override string Title => "Skyrim Special Edition";
    public override string[] Procs => ["SkyrimSE"];
    public override string Exe => "SkyrimSE.exe";

    public override string[] Folders =>
        ["Skyrim Special Edition", "Skyrim Anniversary Edition", "The Elder Scrolls V Skyrim Special Edition"];

    // 1-6 anahtarlar, 7 altin, 8 iyiles, 9 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["kgod", "kmag", "ksta", "kone", "kshout", "kghost", "kcai", "kclip"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["kgold"] = (1, 100000),
        ["kperk"] = (1, 50),
        ["ksoul"] = (1, 50),
        ["kcarry"] = (1, 5000),
        ["kitem"] = (1, 999999),
        ["kheal"] = (0, 0),
        ["kfine"] = (0, 0),
        ["kmap"] = (0, 0),
        ["ktime"] = (0, 23),
        ["ksave"] = (0, 0),
        ["kgo"] = (0, 0),
        ["kspeed"] = (50, 300),
        ["kgame"] = (50, 200)
    };

    static readonly Esya E = new("sky_esya.txt");
    public override string Items => E.Json;
    protected override int HoldMs => 120;
    // dokuz bolgenin suc kayitlari
    static readonly string[] Ceza = ["267E3", "267EA", "28170", "29DB0", "2816B", "2816C", "2816D", "2816E", "2816F"];
    const int Saglik = 24, Buyu = 25, Guc = 26, Hiz = 30, Tasima = 32, Nara = 86, Ruh = 133, Hasar = 154;
    const float Iz1 = .0137f, Iz50 = 50.0137f; // trainer'in biraktigi degeri taniyan izler
    ulong cmd, god, ai, clip, det, plg, pkoff, goldFn, lvFn, pl;
    readonly Cagri K = new();
    int pid;
    float hp, max, mag, sta, car, soul, hasar, nara, hiz;
    int px, gold, lv, gspeed = 100;
    (ulong Yer, float X, float Y, float Z)? pos;
    bool temiz;

    protected override bool Ok(string op, int a) =>
        op switch {
            "kitem" => E.Get(a, out _) != null,
            "kspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "kgame" => a is 50 or 75 or 100 or 150 or 200,
            "ktime" => a is 0 or 6 or 12 or 18,
            _ => true
        };

    // --- yerlerin bulunmasi
    static ulong Rip(byte[] b, int i, int len, ulong at) => (ulong)((long)at + i + len + BitConverter.ToInt32(b, i + len - 4));

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        var S = m.Sections(".rdata", ".data", ".text");
        var T = S.Where(x => x.Ad == ".text").MaxBy(x => x.D.Length);
        if (T == null)
            return "calibrating";
        ulong B = m.Base;
        ulong Str(string s) => Bellek.Find(S, Encoding.ASCII.GetBytes("\0" + s + "\0")) is > 0 and var r ? r + 1 : 0;
        int Lea(string s, byte reg) {
            var a = Str(s);
            if (a == 0)
                return -1;
            var d = T.D;
            for (int i = 0; i + 7 < d.Length; i++)
                if (d[i] == 0x48 && d[i + 1] == 0x8D && d[i + 2] == reg && Rip(d, i, 7, T.Rva) == a)
                    return i;
            return -1;
        }
        byte[] Kod(ulong va, int n = 0x90) {
            var b = new byte[n];
            m.Read(va, b);
            return b;
        }
        // "ExecuteCommand" adinin hemen ardindaki "lea r8": konsolun calistir islevi
        int e = Lea("ExecuteCommand", 0x15);
        if (e < 0) {
            if (Str("ExecuteCommand") != 0) {
                detail = "Konsol";
                return "unknown";
            }
            return "calibrating";
        }
        cmd = 0;
        for (int i = e + 7; i < e + 48; i++)
            if (T.D[i] == 0x4C && T.D[i + 1] == 0x8D && T.D[i + 2] == 5) {
                cmd = B + Rip(T.D, i, 7, T.Rva);
                break;
            }
        ulong Tablo(string ad) {
            var s = Str(ad);
            return s == 0 ? 0 : Bellek.Find(S, BitConverter.GetBytes(B + s), 8) is > 0 and var r ? B + r : 0;
        }
        ulong Bayrak(string ad) {
            var t = Tablo(ad);
            var h = t == 0 ? 0 : m.Ptr(t + 0x30);
            if (h == 0)
                return 0;
            var b = Kod(h);
            for (int i = 0; i < b.Length - 8; i++) {
                if (b[i] == 0x80 && b[i + 1] == 0x3D && b[i + 6] == 0)
                    return (ulong)((long)h + i + 7 + BitConverter.ToInt32(b, i + 2));
                if (b[i] == 0xE8 && ad == "ToggleGodMode") {
                    var c = Rip(b, i, 5, h);
                    var q = Kod(c, 16);
                    if (q[0] == 0x0F && q[1] == 0xB6 && q[2] == 5)
                        return Rip(q, 0, 7, c);
                }
            }
            return 0;
        }
        god = Bayrak("ToggleGodMode");
        ai = Bayrak("ToggleCombatAI");
        clip = Bayrak("ToggleCollision");
        det = 0;
        {
            var t = Tablo("ToggleDetection");
            var h = t == 0 ? 0 : m.Ptr(t + 0x30);
            if (h != 0) {
                var b = Kod(h);
                for (int i = 0; i < b.Length - 12; i++)
                    if (b[i] == 0x48 && b[i + 1] == 0x8B && b[i + 2] == 0x0D && b[i + 7] == 0x80 && b[i + 8] == 0x79 && b[i + 9] == 1) {
                        det = Rip(b, i, 7, h);
                        break;
                    }
            }
        }
        goldFn = Tablo("GetGold") is > 0 and var g1 ? m.Ptr(g1 + 0x40) : 0;
        lvFn = Tablo("GetLevel") is > 0 and var g2 ? m.Ptr(g2 + 0x40) : 0;
        // "AddPerkPoints": oyuncu nesnesi ve yetenek puani yeri
        plg = pkoff = 0;
        int k = Lea("AddPerkPoints", 0x15);
        if (k >= 0)
            for (int i = k + 7; i < k + 40 && plg == 0; i++)
                if (T.D[i] == 0x48 && T.D[i + 1] == 0x8D && T.D[i + 2] == 5) {
                    var f = B + Rip(T.D, i, 7, T.Rva);
                    var b = Kod(f, 48);
                    for (int j = 0; j < 40; j++) {
                        if (plg == 0 && b[j] == 0x48 && b[j + 1] == 0x8B && b[j + 2] == 0x15)
                            plg = Rip(b, j, 7, f);
                        else if (plg != 0 && b[j] == 0x0F && b[j + 1] == 0xB6 && b[j + 2] == 0x82) {
                            pkoff = BitConverter.ToUInt32(b, j + 3);
                            break;
                        }
                    }
                }
        if (cmd == 0 || plg == 0) {
            detail = cmd == 0 ? "Komut" : "Oyuncu";
            return "unknown";
        }
        if (pid != Pid) {
            K.Dispose();
            pid = Pid;
        }
        pos = null;
        temiz = false;
        gspeed = 100;
        return null;
    }

    // --- oyunun islevleri
    ulong Av(Bellek m) {
        foreach (var o in new[] { 0xB8ul, 0xB0ul }) {
            var v = m.Ptr(pl + o);
            var c = v == 0 ? 0 : m.Ptr(v - 8);
            if (c != 0 && m.Val<uint>(c + 4) == (uint)o)
                return pl + o;
        }
        return 0;
    }

    Cagri.Is Al(Bellek m, ulong av, int slot, int id) => new(m.Ptr(m.Ptr(av) + (ulong)slot * 8), av, (ulong)id);

    void Koy(Bellek m, ulong av, int id, float v) {
        var f = m.Ptr(m.Ptr(av) + 4 * 8);
        if (f != 0)
            K.Run([new(f, av, (ulong)id, Cagri.F32(v))]);
    }

    void Kat(Bellek m, ulong av, int id, float v) {
        var f = m.Ptr(m.Ptr(av) + 5 * 8);
        if (f != 0)
            K.Run([new(f, av, (ulong)id, Cagri.F32(v))]);
    }

    static float X(ulong x) => BitConverter.UInt32BitsToSingle((uint)x);

    /// konsol komutu; sahte konsol penceresi nesnesi veri alaninda kurulur (+0x28 -> metin degeri)
    bool Komut(params string[] L) {
        if (!K.Open(pid)) {
            detail = K.Err;
            return false;
        }
        foreach (var s in L) {
            var d = new byte[512];
            var t = Encoding.ASCII.GetBytes(s);
            if (t.Length > 200)
                return false;
            BitConverter.GetBytes(K.Veri + 64).CopyTo(d, 0x28);
            BitConverter.GetBytes(4u).CopyTo(d, 64 + 8);
            BitConverter.GetBytes(K.Veri + 256).CopyTo(d, 64 + 16);
            t.CopyTo(d, 256);
            if (K.Run([new(cmd, K.Veri)], (0, d)) == null)
                return false;
        }
        return true;
    }

    static string S(float f) => f.ToString("0.##", CultureInfo.InvariantCulture);

    // sinama: oyunun icinde hicbir seyi degistirmeyen soru komutu
    internal string Dene() {
        bool k = Komut("GetGS fJumpHeightMin");
        var m = new Bellek(W.OpenProcess(0x100000 | 0x438, false, pid), 0);
        pl = m.Ptr(plg);
        var av = Av(m);
        if (av == 0)
            return k + " oyuncu yok";
        var r =
            K.Run([
                Al(m, av, 1, Saglik),
                Al(m, av, 2, Saglik),
                Al(m, av, 1, Buyu),
                Al(m, av, 1, Guc),
                Al(m, av, 1, Tasima),
                Al(m, av, 3, Hiz),
                Al(m, av, 3, Hasar),
                Al(m, av, 3, Nara),
                new(goldFn, pl, 0, 0, K.Veri + 2048),
                new(lvFn, pl, 0, 0, K.Veri + 2056)
            ]);
        return k + " " + (r == null ? "okunamadi" : string.Join(" ", r.Take(8).Select(x => X(x.X))))
            + $" altin {K.Dbl(2048)} seviye {K.Dbl(2056)} puan {m.Val<byte>(pl + pkoff)}";
    }

    internal string Yerler =>
        $"cmd {cmd:X} god {god:X} ai {ai:X} clip {clip:X} det {det:X} pl {plg:X}+{pkoff:X} gold {goldFn:X} lv {lvFn:X}";

    protected override bool Read(Bellek m) {
        pl = m.Ptr(plg);
        if (pl == 0 || m.Ptr(pl + 0x60) == 0 || m.Ptr(m.Ptr(pl + 0x60)) == 0)
            return false;
        var av = Av(m);
        if (av == 0)
            return false;
        if (!K.Open(pid)) {
            detail = K.Err;
            return false;
        }
        detail = "";
        var L = new List<Cagri.Is> {
            Al(m, av, 1, Saglik),
            Al(m, av, 2, Saglik),
            Al(m, av, 1, Buyu),
            Al(m, av, 1, Guc),
            Al(m, av, 1, Tasima),
            Al(m, av, 1, Ruh),
            Al(m, av, 3, Hasar),
            Al(m, av, 3, Nara),
            Al(m, av, 3, Hiz)
        };
        if (goldFn != 0)
            L.Add(new(goldFn, pl, 0, 0, K.Veri + 2048));
        if (lvFn != 0)
            L.Add(new(lvFn, pl, 0, 0, K.Veri + 2056));
        if (L.Any(x => x.Fn == 0))
            return false;
        var r = K.Run(L);
        if (r == null)
            return false;
        float V(int i) => float.IsFinite(X(r[i].X)) ? X(r[i].X) : 0;
        hp = V(0);
        max = V(1);
        mag = V(2);
        sta = V(3);
        car = V(4);
        soul = V(5);
        hasar = V(6);
        nara = V(7);
        hiz = V(8);
        gold = goldFn != 0 ? (int)K.Dbl(2048) : -1;
        lv = lvFn != 0 ? (int)K.Dbl(2056) : -1;
        px = pkoff == 0 ? -1 : m.Val<byte>(pl + pkoff);
        if (max <= 0)
            return false;
        // onceki oturumdan kayda gecmis hile degeri kalmissa eski haline getir
        if (!temiz) {
            temiz = true;
            if (!on[3] && Math.Abs(hasar - Iz50) < .01f)
                Koy(m, av, Hasar, 1);
            if (!on[4] && Math.Abs(nara - Iz1) < .001f)
                Koy(m, av, Nara, 1);
        }
        return true;
    }

    bool Acik(Bellek m, int i) =>
        i switch {
            5 => m.Ptr(det) is > 0 and var d && m.Val<byte>(d + 1) == 0,
            6 => m.Val<byte>(ai) == 0,
            7 => m.Val<byte>(clip) != 0,
            _ => false
        };

    void Cevir(Bellek m, int i, bool v) {
        if (Acik(m, i) != v)
            Komut(i == 5 ? "tdetect" : i == 6 ? "tcai" : "tcl");
    }

    DateTime sonra;

    protected override void Hold(Bellek m) {
        if (pl == 0 || m.Ptr(plg) != pl)
            return;
        if (on[0] && god != 0 && m.Val<byte>(god) == 0)
            m.Put(god, (byte)1);
        var av = Av(m);
        if (av == 0)
            return;
        var f = m.Ptr(m.Ptr(av) + 6 * 8);
        var L = new List<Cagri.Is>();
        if (on[1])
            L.Add(new(f, av, 2, Buyu, Cagri.F32(100000)));
        if (on[2])
            L.Add(new(f, av, 2, Guc, Cagri.F32(100000)));
        if (f != 0 && L.Count > 0)
            K.Run(L);
        if (DateTime.Now < sonra)
            return;
        sonra = DateTime.Now.AddSeconds(1);
        if (on[3] && Math.Abs(hasar - Iz50) > .01f)
            Koy(m, av, Hasar, Iz50);
        if (on[4] && Math.Abs(nara - Iz1) > .001f)
            Koy(m, av, Nara, Iz1);
        for (int i = 5; i < 7; i++)
            if (on[i])
                Cevir(m, i, true);
    }

    protected override void Release(Bellek m) {
        if (on[0] && god != 0)
            m.Put(god, (byte)0);
        var av = pl == 0 ? 0 : Av(m);
        if (av != 0) {
            if (on[3])
                Koy(m, av, Hasar, 1);
            if (on[4])
                Koy(m, av, Nara, 1);
        }
        for (int i = 5; i < 8; i++)
            if (on[i])
                Cevir(m, i, false);
        if (gspeed != 100)
            Komut("sgtm 1");
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "kgod" => god != 0,
                "kghost" => det != 0,
                "kcai" => ai != 0,
                "kclip" => clip != 0,
                "kperk" => px >= 0,
                "kgo" => pos != null,
                _ => true
            };

    static ulong Yer(Bellek m, ulong pl) {
        var c = m.Ptr(pl + 0x60);
        return c;
    }

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool v = a == 1;
        if (m == null) {
            switch (op) {
                case "kgold":
                    gold += a;
                    break;
                case "kperk":
                    px += a;
                    break;
                case "ksoul":
                    soul += a;
                    break;
                case "kcarry":
                    car += a;
                    break;
                case "kheal":
                    hp = max;
                    mag = 220;
                    sta = 180;
                    break;
                case "kspeed":
                    hiz = a;
                    break;
                case "kgame":
                    gspeed = a;
                    break;
                case "ksave":
                    pos = (1, 0, 0, 0);
                    break;
                case "kitem": {
                        var x = E.Get(a, out int c)!;
                        return new(true, "given|" + x.Ad, 0, c);
                    }
            }
            return new(true,
                t >= 0 || op is "kheal" or "kspeed" or "kgame" or "kgo" or "kfine" or "kmap" or "ktime"
                    ? "done"
                    : op == "ksave" ? "p_saved" : "changed",
                0, a);
        }
        var av = Av(m);
        if (av == 0)
            return new(false, "p_failed");
        Result R(bool ok, string c = "done", double x = 0, double y = 0) => ok ? new(true, c, x, y) : new(false, "p_failed");
        switch (op) {
            case "kgod":
                m.Put(god, (byte)a);
                return R(true);
            case "kmag":
            case "ksta":
                return R(true);
            case "kone":
                Koy(m, av, Hasar, v ? Iz50 : 1);
                return R(true);
            case "kshout":
                Koy(m, av, Nara, v ? Iz1 : 1);
                return R(true);
            case "kghost":
            case "kcai":
            case "kclip":
                Cevir(m, t, v);
                for (int i = 0; i < 20 && Acik(m, t) != v; i++)
                    Thread.Sleep(50);
                return R(Acik(m, t) == v);
            case "kgold": {
                    int b = gold;
                    return R(Komut($"player.additem f {a}"), "changed", b, b + a);
                }
            case "kperk": {
                    int b = m.Val<byte>(pl + pkoff), n = Math.Min(255, b + a);
                    return R(m.Put(pl + pkoff, (byte)n), "changed", b, n);
                }
            case "ksoul": {
                    float b = soul;
                    Kat(m, av, Ruh, a);
                    return R(true, "changed", b, b + a);
                }
            case "kcarry": {
                    float b = car;
                    Kat(m, av, Tasima, a);
                    return R(true, "changed", b, b + a);
                }
            case "kheal": {
                    var f = m.Ptr(m.Ptr(av) + 6 * 8);
                    return R(f != 0
                        && K.Run([
                            new(f, av, 2, Saglik, Cagri.F32(100000)),
                            new(f, av, 2, Buyu, Cagri.F32(100000)),
                            new(f, av, 2, Guc, Cagri.F32(100000))
                        ]) != null);
                }
            case "kfine":
                return R(Komut(Ceza.Select(c => $"player.setcrimegold 0 {c}").ToArray()));
            case "kmap":
                return R(Komut("tmm 1"));
            case "ktime":
                return R(Komut($"set gamehour to {a}"));
            case "kspeed":
                Koy(m, av, Hiz, a);
                Kat(m, av, Tasima, 1);
                Kat(m, av, Tasima, -1);
                return R(true);
            case "kgame":
                gspeed = a;
                return R(Komut("sgtm " + S(a / 100f)));
            case "ksave":
                pos = (Yer(m, pl), m.Val<float>(pl + 0x54), m.Val<float>(pl + 0x58), m.Val<float>(pl + 0x5C));
                return R(true, "p_saved");
            case "kgo": {
                    if (pos is not { } p)
                        return new(false, "p_nopos");
                    if (Dis(m, p.Yer) != Dis(m, Yer(m, pl)))
                        return new(false, "p_nopos");
                    return R(Komut("player.setpos x " + S(p.X), "player.setpos y " + S(p.Y), "player.setpos z " + S(p.Z + 8)));
                }
            case "kitem": {
                    var x = E.Get(a, out int n)!;
                    if (x.Tur == "yetenek") {
                        if (!Komut(Enumerable.Repeat("incpcs " + x.Kod, n).ToArray()))
                            return R(false);
                    } else if (!Komut($"player.additem {x.Kod} {n}"))
                        return R(false);
                    return R(true, "given|" + x.Ad, 0, n);
                }
        }
        return R(false);
    }

    // ic mekanda hucre, disarida dunya: ayni yerdeyse konuma donulebilir
    static ulong Dis(Bellek m, ulong c) {
        if (c == 0)
            return 0;
        if ((m.Val<ushort>(c + 0x40) & 1) != 0)
            return c;
        for (ulong o = 0x120; o <= 0x140; o += 8) {
            var w = m.Ptr(c + o);
            if (w != 0 && m.Val<byte>(w + 0x1A) == 0x47)
                return w;
        }
        return c;
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = Math.Ceiling(hp);
        j["max"] = Math.Round(max);
        j["mag"] = Math.Round(mag);
        j["sta"] = Math.Round(sta);
        j["car"] = Math.Round(car);
        j["soul"] = Math.Round(soul);
        j["px"] = px;
        j["gold"] = gold;
        j["lv"] = lv;
        j["speed"] = Math.Round(hiz);
        j["gspeed"] = gspeed;
        j["pos"] = pos != null;
    }

    protected override void StartFake() {
        hp = 180;
        max = 240;
        mag = 150;
        sta = 120;
        car = 300;
        soul = 4;
        px = 2;
        gold = 1860;
        lv = 17;
        hiz = 100;
        base.StartFake();
    }
}
