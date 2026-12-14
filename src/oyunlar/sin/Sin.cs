namespace GameBuddy;

/// Sin Spire. Can, dayaniklilik ve akil sagligi saglik bileseninden; para, mermi oyunun kendi islevleriyle.
public sealed class Sin : UePaket {
    public override string Id => "sin";
    public override string Title => "Sin Spire";
    public override string[] Procs => ["SinSpire-Win64-Shipping"];
    public override string Exe => "SinSpire.exe";
    public override string[] Folders => ["Sin Spire"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69]; // 1-6 anahtarlar, 7 para, 8 iyiles, 9 konuma don
    protected override string[] Tog => ["fgod", "fsta", "fsan", "fmag", "fdur", "fone"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["fmon"] = (1, 100000),
        ["fskl"] = (1, 50),
        ["fkey"] = (1, 20),
        ["fammo"] = (1, 500),
        ["fheal"] = (0, 0),
        ["fsave"] = (0, 0),
        ["fgo"] = (0, 0),
        ["fspeed"] = (50, 300),
        ["fgame"] = (50, 200)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "fspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "fgame" => a is 50 or 75 or 100 or 150 or 200,
            _ => true
        };

    double hp, max, sta, staMax, san, sanMax;
    int mon, skl = -1;
    ulong hc;
    int canEski = -1;
    DateTime enemyT;
    readonly Dictionary<ulong, ulong> komp = [];
    ulong kompW;
    readonly Dictionary<ulong, double> saglam = [];

    protected override bool Setup(Ue u) => u.Class("BasePlayerCharacter") != 0 && u.Off("BaseWeapon", "Damage") >= 0;

    double D(Ue u, Bellek m, ulong o, string f) {
        var a = u.At(o, f);
        var v = a == 0 ? 0 : m.Val<double>(a);
        return double.IsFinite(v) && Math.Abs(v) < 1e8 ? v : 0;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "BP_PlayerCharacter_C")) {
            P = 0;
            canEski = -1;
            return false;
        }
        if (p != P) {
            canEski = -1;
            saglam.Clear();
        }
        P = p;
        hc = u.Obj(p, "BPC_HealthComponent");
        if (hc == 0 || u.Off(u.ClassOf(hc), "CurrentHealth") < 0)
            return false;
        hp = D(u, m, hc, "CurrentHealth");
        max = D(u, m, hc, "MaxHealth");
        sta = D(u, m, hc, "Stamina");
        staMax = D(u, m, hc, "MaxStamina");
        san = D(u, m, p, "Sanity");
        sanMax = D(u, m, p, "MaxSanity");
        mon = m.Val<int>(u.At(p, "CurrentMoney"));
        var s = u.Obj(p, "BP_SkillComponent");
        skl = s == 0 ? -1 : m.Val<int>(u.At(s, "SkillPoints"));
        if (skl is < 0 or > 100000)
            skl = -1;
        return max > 0;
    }

    /// karakterin saglik bileseni: once adiyla, yoksa olusturulan bilesenler arasinda
    ulong Saglik(Ue u, ulong e) {
        if (u.World != kompW) {
            komp.Clear();
            kompW = u.World;
        }
        if (komp.TryGetValue(e, out var h))
            return h;
        h = u.Obj(e, "BPC_HealthComponent");
        if (h == 0) {
            var a = u.At(e, "BlueprintCreatedComponents");
            if (a != 0)
                h = u.Array(a, 400).FirstOrDefault(c => u.IsA(c, "BPC_HealthComponent_C"));
        }
        return komp[e] = h;
    }

    static void Doldur(Bellek m, ulong a, double x) {
        if (a != 0 && x > 0 && m.Val<double>(a) is >= 0 and var v && v < x)
            m.Put(a, x);
    }

    protected override void HoldGame(Ue u, Bellek m) {
        if (!u.Alive(hc))
            return;
        if (on[0]) {
            var a = u.At(hc, "CurrentHealth");
            if (m.Val<double>(a) > 0)
                Doldur(m, a, max);
            var c = u.At(hc, "CanDamage");
            if (c != 0) {
                byte v = m.Val<byte>(c);
                if (v is 0 or 1) {
                    if (canEski < 0)
                        canEski = v;
                    if (v != 0)
                        m.Put(c, (byte)0);
                }
            }
        }
        if (on[1])
            Doldur(m, u.At(hc, "Stamina"), staMax);
        if (on[2])
            Doldur(m, u.At(P, "Sanity"), sanMax);
        if (on[3] || on[4]) {
            var w = u.Obj(u.Obj(P, "BP_WeaponInventory"), "CurrentlySelectedWeapon");
            if (w != 0 && u.IsA(w, "BP_BaseWeapon_C")) {
                if (on[3]) {
                    int x = m.Val<int>(u.At(w, "MaxMagazine"));
                    var a = u.At(w, "CurrentMagazine");
                    if (x is > 0 and < 1000 && m.Val<int>(a) >= 0 && m.Val<int>(a) < x)
                        m.Put(a, x);
                }
                if (on[4]) {
                    var a = u.At(w, "Durability");
                    double v = m.Val<double>(a);
                    if (double.IsFinite(v) && v > 0) {
                        double z = saglam[w] = Math.Max(v, saglam.GetValueOrDefault(w));
                        if (v < z)
                            m.Put(a, z);
                    }
                }
            }
        }
        if (on[5] && DateTime.Now > enemyT) {
            enemyT = DateTime.Now.AddMilliseconds(150);
            byte t = m.Val<byte>(u.At(hc, "Team"));
            foreach (var e in u.Actors("BaseNPC")) {
                var h = Saglik(u, e);
                if (h == 0 || h == hc || m.Val<byte>(u.At(h, "Team")) == t)
                    continue;
                var a = u.At(h, "CurrentHealth");
                if (m.Val<double>(a) is > 1 and < 1e7)
                    m.Put(a, 1.0);
            }
        }
    }

    void Off(Ue u, Bellek m, int i) {
        if (i == 0 && canEski > 0 && u.Alive(hc)) {
            var c = u.At(hc, "CanDamage");
            if (c != 0)
                m.Put(c, (byte)1);
            canEski = -1;
        }
    }

    protected override void Release(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u)
            if (u.Alive(P)) {
                for (int i = 0; i < on.Length; i++)
                    if (on[i]) {
                        on[i] = false;
                        Off(u, m, i);
                    }
                base.Release(m);
            }
    }

    protected override bool Can(string op) =>
        Fake || op switch {
            "fskl" => skl >= 0,
            "fgo" => HasPos,
            "fsave" or "fmon" or "fammo" => U is { Vidx: >= 0 },
            _ => true
        };

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            if (a == 0 && !f)
                Off(u!, m!, t);
            return new(true, "done");
        }
        switch (op) {
            case "fspeed":
                return new(SetSpeed(m, a), "done");
            case "fgame":
                return new(SetGame(m, a), "done");
            case "fsave":
                return SavePos() ? new(true, "p_saved") : new(false, "p_failed");
            case "fgo":
                return !HasPos ? new(false, "p_nopos") : GoPos() ? new(true, "done") : new(false, "noreply");
            case "fheal":
                if (f) {
                    hp = max;
                    sta = staMax;
                    san = sanMax;
                } else {
                    Doldur(m!, u!.At(hc, "CurrentHealth"), max);
                    Doldur(m!, u.At(hc, "Stamina"), staMax);
                    Doldur(m!, u.At(P, "Sanity"), sanMax);
                }
                return new(true, "done");
            case "fmon":
                if (f) {
                    mon += a;
                    return new(true, "changed", mon - a, mon);
                } {
                    var y = u!.At(P, "CurrentMoney");
                    int b = m!.Val<int>(y);
                    if (b > 2000000000 - a)
                        return new(false, "p_failed");
                    if (Call(P, "AddMoney", ("Amount", a)) == null)
                        return new(false, "noreply");
                    int z = m.Val<int>(y);
                    return z > b ? new(true, "changed", b, z) : new(false, "p_failed");
                }
            case "fskl":
                if (f) {
                    skl += a;
                    return new(true, "changed", skl - a, skl);
                } {
                    var y = u!.At(u.Obj(P, "BP_SkillComponent"), "SkillPoints");
                    int b = m!.Val<int>(y);
                    return y != 0 && b is >= 0 and < 100000 && m.Put(y, b + a) ? new(true, "changed", b, b + a) : new(false, "p_failed");
                }
            case "fkey":
                if (f)
                    return new(true, "done");
                {
                    int n = 0;
                    foreach (var k in new[] { "SilverKeys", "GoldKeys" }) {
                        var y = u!.At(P, k);
                        if (y != 0 && m!.Val<int>(y) is >= 0 and < 1000 and var b && m.Put(y, b + a))
                            n++;
                    }
                    return n > 0 ? new(true, "done") : new(false, "p_failed");
                }
            default:
                if (f)
                    return new(true, "f_ammo", 0, 3);
                {
                    var inv = u!.Obj(P, "BP_WeaponInventory");
                    var y = u.At(inv, "AmmoTypes");
                    var d = y == 0 ? 0 : m!.Ptr(y);
                    int c = y == 0 ? 0 : m!.Val<int>(y + 8), n = 0;
                    for (int i = 0; i < c && i < 64 && d != 0; i++) {
                        var e = d + (ulong)i * 20;
                        int v = m!.Val<int>(e + 8);
                        if (u.NameAt(e).Length < 2 || v is < 0 or > 1000000)
                            continue;
                        if (Call(inv, "AddAmmo", ("AmmoType", m.Val<ulong>(e)), ("Ammo", a)) != null && m.Val<int>(e + 8) > v)
                            n++;
                    }
                    return n > 0 ? new(true, "f_ammo", 0, n) : new(false, "f_noammo");
                }
        }
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Ceiling(hp);
        j["max"] = (int)Math.Max(1, max);
        j["sta"] = staMax > 0 ? (int)Math.Round(sta / staMax * 100) : 0;
        j["san"] = sanMax > 0 ? (int)Math.Round(san / sanMax * 100) : 0;
        j["mon"] = mon;
        j["skl"] = skl;
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = HasPos;
    }

    protected override void StartFake() {
        hp = 76;
        max = 100;
        sta = 80;
        staMax = 100;
        san = 64;
        sanMax = 100;
        mon = 1240;
        skl = 3;
        base.StartFake();
    }
}
