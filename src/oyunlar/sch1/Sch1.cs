namespace GameBuddy;

/// Schedule I. Oyunun kendi komut satirini (Console.SubmitCommand) kullanir; oyun bu komutlari yalnizca tek kiside ya da odanin sahibine acar. Ek olarak can, enerji, hiz ve ziplama alanlarini disaridan yazar.
public sealed class Sch1 : BellekPaket {
    public override string Id => "sch1";
    public override string Title => "Schedule I";
    public override string[] Procs => ["Schedule I"];
    public override string Exe => "Schedule I.exe";
    public override string[] Folders => ["Schedule I"];
    // 1-4 anahtarlar, 5 nakit, 6 bitkiler, 7 aranmayi sil, 8 iyiles
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68];
    protected override string[] Tog => ["ugod", "usta", "upol", "ugrow"];
    static readonly Esya E = new("sch1_esya.txt");
    public override string Items => E.Json;

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["ucash"] = (1, 1000000),
        ["ubank"] = (1, 1000000),
        ["uxp"] = (1, 50000),
        ["uheal"] = (0, 0),
        ["uwant"] = (0, 0),
        ["uplant"] = (0, 0),
        ["utrash"] = (0, 0),
        ["uqual"] = (0, 4),
        ["uqty"] = (1, 100),
        ["uregion"] = (1, 5),
        ["utime"] = (0, 2359),
        ["uspeed"] = (100, 300),
        ["ujump"] = (100, 300),
        ["uitem"] = (0, 999999)
    };

    protected override int HoldMs => 100;

    protected override bool Ok(string op, int a) =>
        op switch {
            "uspeed" or "ujump" => a is 100 or 125 or 150 or 200 or 300,
            "utime" => a is 700 or 1200 or 1800 or 2200,
            "uitem" => E.Get(a, out _) != null,
            _ => true
        };

    static readonly string[] Bolge = ["northtown", "westville", "downtown", "docks", "suburbia", "uptown"],
        Kalite = ["trash", "poor", "standard", "premium", "heavenly"];

    const string P = "ScheduleOne.PlayerScripts.", Ply = P + "Player", Can_ = P + "Health.PlayerHealth", Har = P + "PlayerMovement",
        Env = P + "PlayerInventory", Kom = "ScheduleOne.Console", Par = "ScheduleOne.Money.MoneyManager",
        Svy = "ScheduleOne.Levelling.LevelManager";

    static string Bf(string s) => "<" + s + ">k__BackingField";
    readonly Cagri K = new();
    Yon? Y;
    int pid, rank, tier, speed = 100, jump = 100;
    float hp, cash, bank;
    bool sahip;
    ulong ply, hl;
    string bekle = "menu";
    protected override string Bekleyen => bekle;
    DateTime sonra, buyu;

    int A(string s, string f) => Y!.Alan(s, f);

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (pid != Pid || Y == null) {
            K.Dispose();
            pid = Pid;
            Y = new(m, K, pid);
            speed = jump = 100;
        }
        if (!Y.Ac() || Y.Sinif(Ply) == 0) {
            detail = Y.Err;
            return "calibrating";
        }
        foreach (var (s, f) in new[] {
            (Ply, "Health"),
            (Can_, Bf("CurrentHealth")),
            (Env, Bf("cashInstance")),
            ("ScheduleOne.ItemFramework.CashInstance", Bf("Balance")),
            (Par, "onlineBalance"),
            (Svy, Bf("Rank")),
            (Svy, Bf("Tier")),
            (Har, Bf("CurrentStaminaReserve"))
        })
            if (A(s, f) < 0) {
                detail = Y.Err;
                return "unknown";
            }
        if (Sahip == 0 || Komut == 0 || Y.Statik(Ply, "Local") == 0 || Y.Statik(Par, "instance") == 0 || Y.Statik(Svy, "instance") == 0
            || Y.Statik(Env, "instance") == 0 || Y.Statik(Har, "instance") == 0 || Y.Statik(Har, "StaticMoveSpeedMultiplier") == 0
            || Y.Statik(Har, "JumpMultiplier") == 0) {
            detail = Y.Err;
            return "unknown";
        }
        detail = "";
        return null;
    }

    ulong Sahip => Y!.Metot("FishNet.InstanceFinder", "get_IsHost", 0, "FishNet.Runtime");
    ulong Komut => Y!.MetotT(Kom, "SubmitCommand", 1, "System.String");

    protected override bool Read(Bellek m) {
        if (DateTime.Now < sonra)
            return ready;
        sonra = DateTime.Now.AddMilliseconds(300);
        bekle = "menu";
        var p = m.Ptr(Y!.Statik(Ply, "Local"));
        ply = Y.Sag(p) ? p : 0;
        if (ply == 0) {
            hl = 0;
            return false;
        }
        hl = m.Ptr(ply + (ulong)A(Ply, "Health"));
        if (!Y.Sag(hl) || Y.Tekil(Kom, ad: "commands") == 0)
            return false;
        var r = Y.Calis(new Yon.Is(Sahip, 0));
        if (r == null || r[0].Hata != 0)
            return ready;
        sahip = (Y.Deger(r[0].R) & 255) != 0;
        hp = m.Val<float>(hl + (ulong)A(Can_, Bf("CurrentHealth")));
        var iv = Y.Tekil(Env);
        var ci = iv == 0 ? 0 : m.Ptr(iv + (ulong)A(Env, Bf("cashInstance")));
        cash = ci == 0 ? 0 : m.Val<float>(ci + (ulong)A("ScheduleOne.ItemFramework.CashInstance", Bf("Balance")));
        var mm = Y.Tekil(Par);
        bank = mm == 0 ? 0 : m.Val<float>(mm + (ulong)A(Par, "onlineBalance"));
        var lv = Y.Tekil(Svy);
        if (lv != 0) {
            rank = m.Val<int>(lv + (ulong)A(Svy, Bf("Rank")));
            tier = m.Val<int>(lv + (ulong)A(Svy, Bf("Tier")));
        }
        if (!sahip) {
            bekle = "guest";
            if (on.Any(x => x) || speed != 100 || jump != 100) {
                Birak(m);
                Array.Clear(on);
            }
            return false;
        }
        return true;
    }

    bool Soyle(params string[] s) => Y!.Yap([.. s.Select(x => new Yon.Is(Komut, 0, x))]);

    void Carp(Bellek m, string f, int v) {
        var a = Y!.Statik(Har, f);
        if (a != 0 && m.Val<float>(a) != v / 100f)
            m.Put(a, v / 100f);
    }

    protected override void Hold(Bellek m) {
        if (!ready || hl == 0 || !sahip)
            return;
        if (on[0]) {
            var a = hl + (ulong)A(Can_, Bf("CurrentHealth"));
            float h = m.Val<float>(a);
            if (h > 0 && h < 100)
                m.Put(a, 100f);
        }
        if (on[1]) {
            var h = Y!.Tekil(Har);
            if (h != 0)
                m.Put(h + (ulong)A(Har, Bf("CurrentStaminaReserve")), 100f);
        }
        if (on[3] && DateTime.Now >= buyu) {
            buyu = DateTime.Now.AddSeconds(3);
            Soyle("growplants");
        }
    }

    void Birak(Bellek m) {
        if (Y == null || ply == 0)
            return;
        if (on[2] && sahip)
            Soyle("setpoliceignoreplayers false");
        speed = jump = 100;
        Carp(m, "StaticMoveSpeedMultiplier", 100);
        Carp(m, "JumpMultiplier", 100);
    }

    protected override void Release(Bellek m) => Birak(m);
    protected override bool Can(string op) => Fake || sahip;

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (m == null) {
            if (op == "ucash")
                cash += a;
            if (op == "ubank")
                bank += a;
            if (op == "uheal")
                hp = 100;
            if (op == "uspeed")
                speed = a;
            if (op == "ujump")
                jump = a;
            return new(true, op is "ucash" or "ubank" ? "changed" : op == "uitem" ? "given" : "done",
                op == "uitem" ? 0 : (op == "ubank" ? bank : cash) - a, op == "uitem" ? a % 1000 : op == "ubank" ? bank : cash);
        }
        if (!sahip || ply == 0)
            return new(false, "notready");
        Result S(bool ok, string c = "done", double b = 0, double s = 0) => ok ? new(true, c, b, s) : new(false, "p_failed");
        if (t >= 0)
            return t switch {
                2 => S(a == 1 ? Soyle("setpoliceignoreplayers true", "clearwanted") : Soyle("setpoliceignoreplayers false")),
                _ => new(true, "done")
            };
        switch (op) {
            case "ucash":
                return S(Soyle("changecash " + a), "changed", cash, cash + a);
            case "ubank":
                return S(Soyle("changebalance " + a), "changed", bank, bank + a);
            case "uxp":
                return S(Soyle("addxp " + a));
            case "uheal":
                return S(Soyle("sethealth 100"));
            case "uwant":
                return S(Soyle("clearwanted"));
            case "uplant":
                return S(Soyle("growplants"));
            case "utrash":
                return S(Soyle("cleartrash"));
            case "uqual":
                return S(Soyle("setquality " + Kalite[a]));
            case "uqty":
                return S(Soyle("setquantity " + a));
            case "uregion":
                return S(Soyle("setregionunlocked " + Bolge[a]));
            case "utime":
                return S(Soyle("settime " + a.ToString("0000")));
            case "uspeed":
                speed = a;
                Carp(m, "StaticMoveSpeedMultiplier", a);
                return new(true, "done");
            case "ujump":
                jump = a;
                Carp(m, "JumpMultiplier", a);
                return new(true, "done");
            case "uitem": {
                    var e = E.Get(a, out int n);
                    return e == null ? new(false, "bad") : S(Soyle($"give {e.Kod} {n}"), "given", 0, n);
                }
        }
        return new(false, "bad");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Clamp(hp, 0, 100);
        j["max"] = 100;
        j["cash"] = (int)cash;
        j["bank"] = (int)bank;
        j["rank"] = rank + 1;
        j["tier"] = tier;
        j["speed"] = speed;
        j["jump"] = jump;
    }

    protected override void StartFake() {
        hp = 84;
        cash = 1860;
        bank = 12400;
        rank = 2;
        tier = 3;
        sahip = true;
        base.StartFake();
    }

    internal string Yerler =>
        Y == null
            ? "yok"
            : $"komut {Komut:X} sahip {Sahip:X} hiz {Y.M.Val<float>(Y.Statik(Har, "StaticMoveSpeedMultiplier"))} zipla {Y.M.Val<float>(Y.Statik(Har, "JumpMultiplier"))} konsol {Y.Statik(Kom, "commands"):X}";
}
