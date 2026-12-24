namespace GameBuddy;

/// Quarantine Zone: The Last Check (Unreal 5.7). Oyun mantigi native C++: siniflar ve alanlar adlariyla bulunur,
/// degisiklikler oyunun kendi islevleriyle ya da yansitilan alanlara yazilarak yapilir.
public sealed partial class Qz : UePaket {
    public override string Id => "qz";
    public override string Title => "Quarantine Zone: The Last Check";
    public override string[] Procs => ["QZSim-Win64-Shipping"];
    public override string Exe => "QZSim.exe";
    public override string[] Folders => ["Quarantine Zone The Last Check"];
    // 1-7 ilk yedi anahtar, 8 para, 9 kaynaklari doldur
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["qgod", "qres", "qmark", "qauto", "qamm", "qbase", "qturn", "qshock", "qlas"];
    const int God = 0, Res = 1, Mark = 2, Auto = 3, Amm = 4, BaseHp = 5, Turn = 6, Shock = 7, Las = 8;
    protected override int HoldMs => 100;

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["qmoney"] = (1, 1000000),
        ["qsyr"] = (1, 50),
        ["qrp"] = (1, 500),
        ["qfill"] = (0, 0),
        ["qpow"] = (0, 0),
        ["qrep"] = (0, 0),
        ["qheal"] = (0, 0),
        ["qspeed"] = (100, 300),
        ["qgame"] = (50, 300)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "qspeed" => a is 100 or 125 or 150 or 200 or 300,
            "qgame" => a is 50 or 75 or 100 or 150 or 200 or 300,
            _ => true
        };

    // flow: gunduz akisi (QzGameFlow) ya da savunma akisi (QzGameFlowDefense)
    ulong world, flow, gameFlow, save, economy, npcManager, quarantine, baseManager;
    ulong energy, research;
    int money = -1, syringes = -1, points = -1, hp, hpMax, state, low;
    DateTime refreshT, hpT, lowT, listT, actorT, energyT, researchT;

    protected override bool Setup(Ue u) {
        Forget();
        return u.Class("QzGameplayStatics") != 0 && u.Class("QzGameFlow") != 0;
    }

    /// yeni surec ya da yeni dunya: onbellekler ve ilk degerler sifirlanir
    void Forget() {
        world = flow = gameFlow = save = economy = npcManager = quarantine = baseManager = P = 0;
        energy = research = 0;
        refreshT = hpT = lowT = listT = actorT = energyT = researchT = default;
        state = 0;
        ForgetPeople();
        ForgetObjects();
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var w = u.World;
        if (w == 0)
            return false;
        if (w != world) {
            Restore(u, m);
            Forget();
            world = w;
        }
        var now = DateTime.Now;
        if (now >= refreshT || !u.Alive(flow)) {
            refreshT = now.AddSeconds(1);
            Refresh(u);
        }
        if (!u.Alive(flow)) {
            state = 0;
            return false;
        }
        if (!u.Alive(P))
            P = 0;
        // hizlar anahtar acik olmasa da yeni bolumde yeniden uygulanir
        Dilate(m);
        ReadValues(u, m, now);
        return true;
    }

    /// kayit yuklu mu: oyun modu QzGameMode, akis gunduz/gece (ya da savunma akisi). Menude false.
    void Refresh(Ue u) {
        var mode = GameStatic(u, "GetGameMode");
        ulong day = 0, defense = 0;
        if (u.Alive(mode) && u.IsA(mode, "QzGameMode")) {
            day = GameStatic(u, "GetGameFlow");
            defense = day == 0 ? GameStatic(u, "GetGameFlowDefense") : 0;
        }
        save = day != 0 || defense != 0 ? GameStatic(u, "GetGameplaySaveObject") : 0;
        int s = day != 0 && save != 0 ? RetByte(day, "GetState") : -1;
        var next = s is 2 or 3 ? day : defense;
        if (next == 0) {
            Restore(u, M!);
            flow = gameFlow = P = 0;
            return;
        }
        flow = next;
        gameFlow = next == day ? day : 0;
        state = next == defense || s == 3 ? 2 : 1;
        economy = u.Obj(gameFlow, "EconomySystemComponent");
        npcManager = gameFlow == 0 ? 0 : GameStatic(u, "GetNPCManager");
        quarantine = gameFlow == 0 ? 0 : GameStatic(u, "GetQuarantineManager");
        P = GameStatic(u, "GetCharacter");
    }

    void ReadValues(Ue u, Bellek m, DateTime now) {
        money = ReadInt(u, m, save, "Money");
        syringes = ReadInt(u, m, save, "SyringeCount");
        points = ReadPoints(u, m);
        if (now >= hpT) {
            hpT = now.AddMilliseconds(500);
            var health = u.Obj(P, "HealthComponent");
            hp = P == 0 ? 0 : Math.Max(0, RetInt(P, "GetHealth"));
            hpMax = u.Alive(health) ? Math.Max(0, ReadInt(u, m, health, "MaxHealth")) : 0;
        }
        FindActors(u, now);
        FindSubsystems(u, now);
        FindShockData(u, now);
        if (now >= lowT) {
            lowT = now.AddSeconds(2);
            low = Supplies(u).Count(s => s.Limit > 0 && s.Count * 4L < s.Limit);
        }
        ReadPeople(u, m, now);
    }

    static int ReadInt(Ue u, Bellek m, ulong o, string field) {
        var a = u.At(o, field);
        return a == 0 ? -1 : m.Val<int>(a);
    }

    int ReadPoints(Ue u, Bellek m) {
        var a = u.At(save, "ResearchPointsSave");
        int off = u.Off("QzResearchPointsSave", "Points");
        return a == 0 || off < 0 ? -1 : m.Val<int>(a + (ulong)off);
    }

    // --- oyunun islevleri: cagri + donus degeri
    byte[]? Ret(ulong o, string f, out int off, params (string, object)[] args) {
        off = -1;
        var u = U;
        var fn = u == null || o == 0 ? 0 : u.Func(u.ClassOf(o), f);
        if (fn == 0)
            return null;
        off = u!.Param(fn, "ReturnValue");
        var r = CallFn(o, fn, args);
        return off < 0 ? null : r;
    }

    ulong RetObj(ulong o, string f, params (string, object)[] args) =>
        Ret(o, f, out var off, args) is { } r ? BitConverter.ToUInt64(r, off) : 0;

    int RetInt(ulong o, string f) => Ret(o, f, out var off) is { } r ? BitConverter.ToInt32(r, off) : -1;

    int RetByte(ulong o, string f) => Ret(o, f, out var off) is { } r ? r[off] : -1;

    /// QzGameplayStatics'in statik islevi: varsayilan nesne + dunya baglami
    ulong GameStatic(Ue u, string f) {
        var c = u.Class("QzGameplayStatics");
        return c == 0 ? 0 : RetObj(Cdo(c), f, ("WorldContextObject", u.World));
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = hp;
        j["max"] = Math.Max(1, hpMax);
        j["money"] = money;
        j["syr"] = syringes;
        j["rp"] = points;
        j["speed"] = speed;
        j["game"] = gspeed;
        j["state"] = state;
        j["who"] = who;
        j["wsym"] = symptomCount;
        j["wmark"] = markedCount;
        j["inf"] = infected;
        j["low"] = low;
    }

    protected override void StartFake() {
        hp = 74;
        hpMax = 100;
        money = 12450;
        syringes = 6;
        points = 85;
        state = 1;
        who = 3;
        symptomCount = 3;
        markedCount = 1;
        infected = 2;
        low = 1;
        base.StartFake();
    }
}
