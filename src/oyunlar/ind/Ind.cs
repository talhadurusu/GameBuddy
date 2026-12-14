namespace GameBuddy;

/// INDUSTRIA 2 (Playtest). Nora'nin can, enerji, mermi ve malzeme alanlari dogrudan yazilir; can 1.0 = tam.
public sealed class Ind : UePaket {
    public override string Id => "ind";
    public override string Title => "INDUSTRIA 2";
    public override string[] Procs => ["Industria_2-Win64-Shipping"];
    public override string Exe => "Industria_2.exe";
    public override string[] Folders => ["INDUSTRIA 2 Playtest", "INDUSTRIA 2"];
    // 1-6 anahtarlar, 7 mermi, 8 iyiles, 9 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["jgod", "jene", "jfue", "jmag", "jinv", "jone"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["jammo"] = (1, 999),
        ["jpet"] = (1, 100000),
        ["jbat"] = (1, 99),
        ["jvia"] = (1, 20),
        ["jmat"] = (0, 0),
        ["jheal"] = (0, 0),
        ["jsave"] = (0, 0),
        ["jgo"] = (0, 0),
        ["jspeed"] = (50, 300),
        ["jgame"] = (50, 200)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "jspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "jgame" => a is 50 or 75 or 100 or 150 or 200,
            _ => true
        };

    const string Dus = "00_I2_Master_AI_Chr_C";
    static readonly string[] Mermi = ["PistolAmmo", "RifleAmmo", "StenAmmo", "ShotgunAmmo", "RevolverAmmo"];
    double hp, en;
    int pet, bat, via;
    readonly Dictionary<ulong, int> sarjor = [];
    readonly HashSet<ulong> kor = [];
    DateTime enemyT;

    protected override bool Setup(Ue u) => u.Class("i2_Character_Base") != 0;

    double D(Ue u, Bellek m, string f) {
        var a = u.At(P, f);
        var v = a == 0 ? 0 : m.Val<double>(a);
        return double.IsFinite(v) && Math.Abs(v) < 1e6 ? v : 0;
    }

    int I(Ue u, Bellek m, string f) {
        var a = u.At(P, f);
        int v = a == 0 ? 0 : m.Val<int>(a);
        return v is < 0 or > 100000000 ? 0 : v;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "Nora_Character_C")) {
            P = 0;
            return false;
        }
        if (p != P)
            sarjor.Clear();
        P = p;
        hp = Math.Min(1, D(u, m, "HP"));
        en = Math.Min(1, D(u, m, "Energy"));
        pet = I(u, m, "Currency_Petrichor");
        bat = I(u, m, "Currency_Batteries");
        via = I(u, m, "HealthVials");
        return true;
    }

    protected override void HoldGame(Ue u, Bellek m) {
        bool olu = m.Val<byte>(u.At(P, "IsDead")) != 0;
        if (on[0] && !olu) {
            var a = u.At(P, "HP");
            if (a != 0 && m.Val<double>(a) is > 0 and < 100)
                m.Put(a, 100.0);
        } // tek vurus da oldurmesin diye normalin ustunde; kapaninca 1'e iner
        if (on[1]) {
            var a = u.At(P, "Energy");
            if (a != 0 && m.Val<double>(a) is >= 0 and < 1)
                m.Put(a, 1.0);
        }
        if (on[2]) {
            var a = u.At(P, "Fuel");
            if (a != 0 && m.Val<double>(a) is >= 0 and < .99)
                m.Put(a, 1.0);
        }
        if (on[3]) {
            var l = u.At(P, "Weapons_Active");
            if (l != 0)
                foreach (var w in u.Array(l, 16)) {
                    var a = u.At(w, "CurrentAmmo_InMag");
                    if (a == 0)
                        continue;
                    int v = m.Val<int>(a);
                    if (v is < 0 or > 1000)
                        continue;
                    int z = sarjor[w] = Math.Max(v, sarjor.GetValueOrDefault(w));
                    if (v < z)
                        m.Put(a, z);
                }
        }
        if ((on[4] || on[5]) && DateTime.Now > enemyT) {
            enemyT = DateTime.Now.AddMilliseconds(150);
            foreach (var e in u.Actors(Dus)) {
                if (on[4]) {
                    var a = u.At(e, "IgnorePlayer");
                    if (a != 0 && m.Val<byte>(a) == 0) {
                        m.Put(a, (byte)1);
                        kor.Add(e);
                    }
                }
                if (on[5]) {
                    var a = u.At(e, "HP");
                    if (a != 0 && m.Val<float>(a) is > .02f and < 100000)
                        m.Put(a, .01f);
                }
            }
        }
    }

    void Off(Ue u, Bellek m, int i) {
        if (i == 0) {
            var a = u.At(P, "HP");
            if (a != 0 && m.Val<double>(a) > 1)
                m.Put(a, 1.0);
        }
        if (i == 4) {
            foreach (var e in kor)
                if (u.Alive(e)) {
                    var a = u.At(e, "IgnorePlayer");
                    if (a != 0)
                        m.Put(a, (byte)0);
                }
            kor.Clear();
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

    protected override bool Can(string op) => Fake || op switch { "jgo" => HasPos, "jsave" => U is { Vidx: >= 0 }, _ => true };

    Result Ekle(Ue u, Bellek m, string f, int a) {
        var y = u.At(P, f);
        int b = y == 0 ? -1 : m.Val<int>(y);
        return b is >= 0 and < 100000000 && m.Put(y, b + a) ? new(true, "changed", b, b + a) : new(false, "p_failed");
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            if (a == 0 && !f)
                Off(u!, m!, t);
            return new(true, "done");
        }
        switch (op) {
            case "jspeed":
                return new(SetSpeed(m, a), "done");
            case "jgame":
                return new(SetGame(m, a), "done");
            case "jsave":
                return SavePos() ? new(true, "p_saved") : new(false, "p_failed");
            case "jgo":
                return !HasPos ? new(false, "p_nopos") : GoPos() ? new(true, "done") : new(false, "noreply");
            case "jheal":
                if (f) {
                    hp = 1;
                    en = 1;
                } else {
                    var h = u!.At(P, "HP");
                    if (m!.Val<double>(h) is > 0 and < 1)
                        m.Put(h, 1.0);
                    m.Put(u.At(P, "Energy"), 1.0);
                }
                return new(true, "done");
            case "jpet":
                if (f) {
                    pet += a;
                    return new(true, "changed", pet - a, pet);
                }
                return Ekle(u!, m!, "Currency_Petrichor", a);
            case "jbat":
                if (f) {
                    bat += a;
                    return new(true, "changed", bat - a, bat);
                }
                return Ekle(u!, m!, "Currency_Batteries", a);
            case "jvia":
                if (f) {
                    via += a;
                    return new(true, "changed", via - a, via);
                }
                return Ekle(u!, m!, "HealthVials", a);
            case "jmat":
                if (f)
                    return new(true, "done");
                {
                    var y = u!.At(P, "CraftingComponents");
                    int x = m!.Val<int>(u.At(P, "ComponentMax_MetalScrap"));
                    if (y == 0 || x is < 1 or > 10000)
                        return new(false, "p_failed");
                    var v = Enumerable.Range(0, 5).Select(i => m.Val<int>(y + (ulong)i * 4)).ToArray();
                    if (v.Any(q => q is < 0 or > 10000))
                        return new(false, "p_failed");
                    for (int i = 0; i < 5; i++)
                        if (v[i] < x)
                            m.Put(y + (ulong)i * 4, x);
                    return new(true, "done");
                }
            default:
                if (f)
                    return new(true, "j_ammo", 0, a);
                {
                    int n = 0;
                    foreach (var k in Mermi)
                        if (Ekle(u!, m!, k, a).Ok)
                            n++;
                    return n > 0 ? new(true, "j_ammo", 0, a) : new(false, "p_failed");
                }
        }
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Ceiling(hp * 100);
        j["max"] = 100;
        j["en"] = (int)Math.Round(en * 100);
        j["pet"] = pet;
        j["bat"] = bat;
        j["via"] = via;
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = HasPos;
    }

    protected override void StartFake() {
        hp = .72;
        en = .9;
        pet = 750;
        bat = 5;
        via = 2;
        base.StartFake();
    }
}
