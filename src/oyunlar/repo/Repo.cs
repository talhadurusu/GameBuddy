namespace GameBuddy;

/// R.E.P.O. Yalnizca tek kiside ya da odanin sahibi sensen calisir; baskasinin odasinda her sey kapanir. Oyuna dosya yazmaz, islevleri adiyla bulur.
public sealed class Repo : BellekPaket {
    public override string Id => "repo";
    public override string Title => "R.E.P.O.";
    public override string[] Procs => ["REPO"];
    public override string Exe => "REPO.exe";
    public override string[] Folders => ["REPO"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69]; // 1-7 anahtarlar, 8 para, 9 iyiles
    protected override string[] Tog => ["qgod", "qrun", "qsee", "qval", "qone", "qbat", "qgrab"];

    static readonly string[] Guc = ["UpgradePlayerHealth", "UpgradePlayerEnergy", "UpgradePlayerSprintSpeed", "UpgradePlayerExtraJump",
        "UpgradePlayerGrabStrength", "UpgradePlayerGrabRange", "UpgradePlayerThrowStrength", "UpgradePlayerTumbleLaunch",
        "UpgradePlayerTumbleClimb", "UpgradePlayerTumbleWings", "UpgradePlayerCrouchRest", "UpgradeMapPlayerCount"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["qcash"] = (1, 1000),
        ["qup"] = (0, 11),
        ["qall"] = (0, 0),
        ["qheal"] = (0, 0),
        ["qrev"] = (0, 0),
        ["qkill"] = (0, 0),
        ["qspeed"] = (100, 300)
    };

    protected override int HoldMs => 150;

    protected override bool Ok(string op, int a) => op != "qspeed" || a is 100 or 125 or 150 or 200 or 300;
    readonly Cagri K = new();
    Yon? Y;
    int pid, hp, max, cash, level, speed = 100;
    float en;
    bool sahip, bolum;
    ulong av, ph, pc;
    string bekle = "menu";
    protected override string Bekleyen => bekle;
    DateTime sonra;
    float? grab;

    int A(string s, string f) => Y!.Alan(s, f);
    ulong St(string s) => Y!.M.Ptr(Y.Statik(s, "instance"));

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (pid != Pid || Y == null) {
            K.Dispose();
            pid = Pid;
            Y = new(m, K, pid);
            speed = 100;
            grab = null;
            pil.Clear();
            esya.Clear();
        }
        if (!Y.Ac()) {
            detail = Y.Err;
            return "calibrating";
        }
        if (Y.Sinif("PlayerAvatar") == 0) {
            detail = Y.Err;
            return "calibrating";
        }
        foreach (var (s, f) in new[] {
            ("PlayerAvatar", "playerHealth"),
            ("PlayerAvatar", "steamID"),
            ("PlayerAvatar", "deadSet"),
            ("PlayerHealth", "health"),
            ("PlayerHealth", "maxHealth"),
            ("PlayerHealth", "godMode"),
            ("PlayerController", "EnergyCurrent"),
            ("PlayerController", "EnergyStart")
        })
            if (A(s, f) < 0) {
                detail = Y.Err;
                return "unknown";
            }
        if (Y.Metot("SemiFunc", "IsMasterClientOrSingleplayer", 0) == 0 || Y.Metot("SemiFunc", "StatGetRunCurrency", 0) == 0) {
            detail = Y.Err;
            return "unknown";
        }
        detail = "";
        return null;
    }

    protected override bool Read(Bellek m) {
        if (DateTime.Now < sonra)
            return ready;
        sonra = DateTime.Now.AddMilliseconds(300);
        av = St("PlayerAvatar");
        pc = St("PlayerController");
        if (Y!.Sag(av))
            ph = m.Ptr(av + (ulong)A("PlayerAvatar", "playerHealth"));
        else
            av = ph = 0;
        if (ph == 0 || !Y.Sag(pc)) {
            bekle = "menu";
            return false;
        }
        var r =
            Y.Calis(new Yon.Is(Y.Metot("SemiFunc", "IsMasterClientOrSingleplayer", 0), 0),
                new(Y.Metot("SemiFunc", "StatGetRunCurrency", 0), 0), new(Y.Metot("SemiFunc", "RunIsLevel", 0), 0),
                new(Y.Metot("SemiFunc", "MenuLevel", 0) is > 0 and var ml ? ml : Y.Metot("SemiFunc", "RunIsLobbyMenu", 0), 0));
        if (r == null)
            return false;
        sahip = (Y.Deger(r[0].R) & 255) != 0;
        bolum = (Y.Deger(r[2].R) & 255) != 0;
        if (r[1].Hata == 0)
            cash = Y.Deger(r[1].R);
        if ((Y.Deger(r[3].R) & 255) != 0) {
            bekle = "menu";
            return false;
        }
        hp = m.Val<int>(ph + (ulong)A("PlayerHealth", "health"));
        max = m.Val<int>(ph + (ulong)A("PlayerHealth", "maxHealth"));
        en = m.Val<float>(pc + (ulong)A("PlayerController", "EnergyCurrent"));
        var rm = St("RunManager");
        int lo = A("RunManager", "levelsCompleted");
        level = rm == 0 || lo < 0 ? 1 : m.Val<int>(rm + (ulong)lo) + 1;
        if (!sahip) {
            bekle = "guest";
            if (on.Any(x => x)) {
                Birak(m);
                Array.Clear(on);
            }
            return false;
        }
        return max > 0;
    }

    ulong[] Dusman(Bellek m) {
        var d = St("EnemyDirector");
        int l = A("EnemyDirector", "enemiesSpawned"), e = A("EnemyParent", "Enemy"), h = A("Enemy", "Health");
        if (d == 0 || l < 0 || e < 0 || h < 0)
            return [];
        return Y!.Liste(m.Ptr(d + (ulong)l))
            .Where(Y.Sag)
            .Select(x => m.Ptr(x + (ulong)e))
            .Where(Y.Sag)
            .Select(x => m.Ptr(x + (ulong)h))
            .Where(Y.Sag)
            .ToArray();
    }

    readonly HashSet<ulong> esya = [];

    void Saglam(Bellek m, bool v) {
        int o = A("PhysGrabObjectImpactDetector", "isIndestructible");
        if (o < 0)
            return;
        if (!v) {
            foreach (var x in esya)
                if (Y!.Sag(x))
                    m.Put(x + (ulong)o, (byte)0);
            esya.Clear();
            return;
        }
        var d = St("ValuableDirector");
        int l = A("ValuableDirector", "valuableList"), i = A("ValuableObject", "impactDetector");
        if (d == 0 || l < 0 || i < 0)
            return;
        foreach (var x in Y!.Liste(m.Ptr(d + (ulong)l))) {
            if (!Y.Sag(x))
                continue;
            var p = m.Ptr(x + (ulong)i);
            if (Y.Sag(p) && m.Val<byte>(p + (ulong)o) == 0) {
                m.Put(p + (ulong)o, (byte)1);
                esya.Add(p);
            }
        }
    }

    /// oyunun kendi sinama listesi: adi yazilan oyuncuyu dusman gormez
    bool Gor(Bellek m, bool gizli) {
        var d = St("EnemyDirector");
        int o = A("EnemyDirector", "debugNoVision");
        var l = d == 0 || o < 0 ? 0 : m.Ptr(d + (ulong)o);
        var id = av == 0 ? 0 : m.Ptr(av + (ulong)A("PlayerAvatar", "steamID"));
        if (l == 0 || id == 0)
            return false;
        var s = Y!.Oku(id);
        bool var1 = Y.Liste(l).Any(x => Y.Oku(x) == s);
        if (var1 == gizli)
            return true;
        return Y.Yap(new Yon.Is(Y.MetotN(l, gizli ? "Add" : "Remove", 1), l, id));
    }

    DateTime yavas;

    protected override void Hold(Bellek m) {
        if (!ready || ph == 0 || !sahip)
            return;
        if (on[0]) {
            m.Put(ph + (ulong)A("PlayerHealth", "godMode"), (byte)1);
        }
        if (on[1])
            m.Put(pc + (ulong)A("PlayerController", "EnergyCurrent"), m.Val<float>(pc + (ulong)A("PlayerController", "EnergyStart")));
        Hiz(m);
        if (on[4]) {
            int c = A("EnemyHealth", "healthCurrent");
            if (c >= 0)
                foreach (var h in Dusman(m))
                    if (m.Val<int>(h + (ulong)c) > 1)
                        m.Put(h + (ulong)c, 1);
        }
        if (DateTime.Now < yavas)
            return;
        yavas = DateTime.Now.AddSeconds(1);
        if (on[2])
            Gor(m, true);
        if (on[3])
            Saglam(m, true);
        if (on[5])
            Pil(m);
        if (on[6])
            Tut(m, true);
    }

    void Hiz(Bellek m) {
        if (speed == 100 || pc == 0)
            return;
        int a = A("PlayerController", "overrideSpeedTimer"), b = A("PlayerController", "overrideSpeedMultiplier");
        if (a < 0 || b < 0)
            return;
        m.Put(pc + (ulong)b, speed / 100f);
        m.Put(pc + (ulong)a, .6f);
    }

    readonly Dictionary<ulong, ulong> pil = [];
    const string U = "UnityEngine.CoreModule";

    ulong Parca(ulong x, string ad) {
        var r = Y!.Calis(new Yon.Is(Y.Metot("UnityEngine.Component", "get_gameObject", 0, U), x));
        if (r == null || r[0].R == 0)
            return 0;
        var z = Y.Calis(new Yon.Is(Y.Metot("UnityEngine.GameObject", "GetComponentByName", 1, U), r[0].R, ad));
        return z == null || z[0].Hata != 0 ? 0 : z[0].R;
    }

    void Pil(Bellek m) {
        var d = St("ItemManager");
        int l = A("ItemManager", "spawnedItems");
        int b = A("ItemBattery", "batteryLife");
        if (d == 0 || l < 0 || b < 0)
            return;
        foreach (var x in Y!.Liste(m.Ptr(d + (ulong)l))) {
            if (!Y.Sag(x))
                continue;
            if (!pil.TryGetValue(x, out var p)) {
                if (pil.Count > 500)
                    pil.Clear();
                pil[x] = p = Parca(x, "ItemBattery");
            }
            if (Y.Sag(p) && m.Val<float>(p + (ulong)b) < 95)
                Y.Yap(new Yon.Is(Y.Metot("ItemBattery", "SetBatteryLife", 1), p, Yon.B(100)));
        }
    }

    void Tut(Bellek m, bool v) {
        var g = St("PhysGrabber");
        int o = A("PhysGrabber", "grabStrength");
        if (g == 0 || o < 0)
            return;
        float f = m.Val<float>(g + (ulong)o);
        if (v) {
            if (f < 40) {
                grab = f;
                m.Put(g + (ulong)o, 50f);
            }
        } else if (grab is { } q && f >= 40)
            m.Put(g + (ulong)o, f - 50 + q);
    }

    void Birak(Bellek m) {
        if (Y == null)
            return;
        if (on[0] && ph != 0)
            m.Put(ph + (ulong)A("PlayerHealth", "godMode"), (byte)0);
        if (on[2])
            Gor(m, false);
        if (on[3])
            Saglam(m, false);
        if (on[6])
            Tut(m, false);
        speed = 100;
    }

    protected override void Release(Bellek m) => Birak(m);
    protected override bool Can(string op) => Fake || sahip && op switch { "qkill" => bolum, _ => true };

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (m == null) {
            if (op == "qcash")
                cash += a;
            if (op == "qheal")
                hp = max;
            if (op == "qspeed")
                speed = a;
            return new(true, op == "qcash" ? "changed" : "done", 0, a);
        }
        if (!sahip || ph == 0)
            return new(false, "notready");
        Result S(bool ok, string c = "done", double b = 0, double s = 0) => ok ? new(true, c, b, s) : new(false, "p_failed");
        if (t >= 0) {
            bool v = a == 1;
            switch (t) {
                case 0:
                    return S(m.Put(ph + (ulong)A("PlayerHealth", "godMode"), (byte)a));
                case 2:
                    return S(Gor(m, v) || !v);
                case 3:
                    Saglam(m, v);
                    break;
                case 5:
                    if (v)
                        Pil(m);
                    break;
                case 6:
                    Tut(m, v);
                    break;
            }
            return new(true, "done");
        }
        ulong Id() => m.Ptr(av + (ulong)A("PlayerAvatar", "steamID"));
        Yon.Is G(int i) => new(Y!.Metot("PunManager", Guc[i], 2), St("PunManager"), Id(), Yon.B(1));
        switch (op) {
            case "qcash":
                return S(Y!.Yap(new Yon.Is(Y.Metot("SemiFunc", "StatSetRunCurrency", 1), 0, Yon.B(cash + a))), "changed", cash, cash + a);
            case "qup":
                return S(St("PunManager") != 0 && Y!.Yap(G(a)));
            case "qall":
                return S(St("PunManager") != 0 && Y!.Yap([.. Enumerable.Range(0, Guc.Length).Select(G)]));
            case "qheal":
                return S(m.Val<byte>(av + (ulong)A("PlayerAvatar", "deadSet")) == 0
                    && Y!.Yap(new Yon.Is(Y.Metot("PlayerHealth", "Heal", 2), ph, Yon.B(Math.Max(1, max)), Yon.B(true))));
            case "qrev":
                return m.Val<byte>(av + (ulong)A("PlayerAvatar", "deadSet")) == 0
                    ? new(false, "q_alive")
                    : S(Y!.Yap(new Yon.Is(Y.Metot("PlayerAvatar", "Revive", 1), av, Yon.B(false))));
            case "qkill": {
                    var L = Dusman(m);
                    if (L.Length == 0)
                        return new(false, "q_none");
                    var f = Y!.Metot("EnemyHealth", "Hurt", 2);
                    bool ok = true;
                    foreach (var p in L.Chunk(20))
                        ok &= Y.Yap([.. p.Select(h => new Yon.Is(f, h, Yon.B(100000), Yon.V3(0, 1, 0)))]);
                    return S(ok);
                }
            case "qspeed":
                speed = a;
                if (a != 100)
                    Hiz(m);
                return new(true, "done");
        }
        return new(false, "bad");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = Math.Max(0, hp);
        j["max"] = Math.Max(1, max);
        j["cash"] = cash;
        j["en"] = (int)en;
        j["level"] = level;
        j["speed"] = speed;
    }

    protected override void StartFake() {
        hp = 72;
        max = 100;
        cash = 48;
        en = 35;
        level = 4;
        sahip = bolum = true;
        base.StartFake();
    }

    internal string Yerler {
        get {
            if (Y == null)
                return "yok";
            var b = new List<string>();
            foreach (var s in new[] { "PlayerController.overrideSpeedTimer", "PlayerController.overrideSpeedMultiplier",
                "EnemyDirector.enemiesSpawned", "EnemyParent.Enemy", "Enemy.Health", "EnemyHealth.healthCurrent",
                "EnemyDirector.debugNoVision", "ValuableDirector.valuableList", "ValuableObject.impactDetector",
                "PhysGrabObjectImpactDetector.isIndestructible", "ItemManager.spawnedItems", "ItemBattery.batteryLife",
                "PhysGrabber.grabStrength", "RunManager.levelsCompleted" }) {
                var p = s.Split('.');
                if (A(p[0], p[1]) < 0)
                    b.Add(s);
            }
            foreach (var (c, f, n) in Guc.Select(x => ("PunManager", x, 2)).Concat(
                [
                    ("SemiFunc", "StatSetRunCurrency", 1),
                    ("SemiFunc", "RunIsLevel", 0),
                    ("SemiFunc", "MenuLevel", 0),
                    ("SemiFunc", "RunIsLobbyMenu", 0),
                    ("PlayerHealth", "Heal", 2),
                    ("PlayerAvatar", "Revive", 1),
                    ("EnemyHealth", "Hurt", 2),
                    ("ItemBattery", "SetBatteryLife", 1)
                ]))
                if (Y.Metot(c, f, n) == 0)
                    b.Add(f);
            if (Y.Metot("UnityEngine.Component", "get_gameObject", 0, U) == 0)
                b.Add("get_gameObject");
            if (Y.Metot("UnityEngine.GameObject", "GetComponentByName", 1, U) == 0)
                b.Add("GetComponentByName");
            var tr = St("RunManager");
            if (tr != 0)
                b.Add("parca " + Parca(tr, "RunManager").ToString("X"));
            return "eksik: " + string.Join(" ", b)
                + $" | avatar {St("PlayerAvatar"):X} run {St("RunManager"):X} stats {St("StatsManager"):X} sahip {sahip} para {cash}";
        }
    }
}
