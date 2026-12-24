namespace GameBuddy;

/// Anlik eylemler, dugmelerin acik/kapali olmasi ve cozulemeyen adlar
public sealed partial class Qz {
    const byte CheatSource = 4; // EQzResearchPointsSource.MainQuest
    const int MoneyMax = 2000000000;

    /// UePaket oyuncuyu sart kosar; savunmada ofis karakteri olmayabilir, akis yeterli
    protected override Result Do(Bellek? m, string op, int a) {
        var u = U;
        if (u == null)
            return DoGame(null, null, op, a);
        lock (u)
            return u.Alive(flow) ? DoGame(u, m, op, a) : new(false, "notready");
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool fake = u == null || m == null;
        if (t >= 0) {
            godT = resT = markT = autoT = ammT = baseT = dataT = 0;
            if (!fake && a == 0)
                Off(u!, m!, t);
            return new(true, "done");
        }
        if (op == "qspeed")
            return new(SetSpeed(m, a), "done");
        if (op == "qgame")
            return new(SetGame(m, a), "done");
        if (fake)
            return FakeDo(op, a);
        return op switch {
            "qmoney" => AddMoney(u!, m!, a),
            "qsyr" => AddSyringes(u!, m!, a),
            "qrp" => AddPoints(u!, m!, a),
            "qfill" => new(true, "done", 0, FillSupplies(u!)),
            "qpow" => Done(Call(energy, "EnableEnergy") != null),
            "qrep" => Repair(u!),
            "qheal" => Done(Heal()),
            _ => new(false, "bad")
        };
    }

    Result FakeDo(string op, int a) =>
        op switch {
            "qmoney" => new(true, "changed", money, money = (int)Math.Min(MoneyMax, (long)money + a)),
            "qsyr" => new(true, "changed", syringes, syringes += a),
            "qrp" => new(true, "changed", points, points += a),
            _ => new(true, "done")
        };

    static Result Done(bool ok) => new(ok, ok ? "done" : "noreply");

    void Off(Ue u, Bellek m, int t) {
        if (t == Auto)
            RestoreAuto(u);
        else if (t == Turn)
            RestoreTurn(u, m);
        else if (t == Shock)
            RestoreShock(u, m);
        else if (t == Amm)
            abilityMost.Clear();
    }

    Result AddMoney(Ue u, Bellek m, int n) {
        if (u.At(save, "Money") == 0)
            return new(false, "noreply");
        int before = ReadInt(u, m, save, "Money"); // borc varsa eksi olabilir
        int sum = (int)Math.Min((long)before + n, MoneyMax);
        if (Call(economy, "SetMoney", ("Money", sum)) == null)
            return new(false, "noreply");
        return new(true, "changed", before, money = ReadInt(u, m, save, "Money"));
    }

    Result AddSyringes(Ue u, Bellek m, int n) {
        int before = ReadInt(u, m, save, "SyringeCount");
        if (Call(gameFlow, "AddSyringe", ("Count", n)) == null)
            return new(false, "noreply");
        return new(true, "changed", before, syringes = ReadInt(u, m, save, "SyringeCount"));
    }

    Result AddPoints(Ue u, Bellek m, int n) {
        int before = ReadPoints(u, m);
        if (Call(research, "AddPoints", ("Source", CheatSource), ("Points", n)) == null)
            return new(false, "noreply");
        return new(true, "changed", before, points = ReadPoints(u, m));
    }

    /// kirik bolgelerin hepsini oyunun Repair islevine verir
    Result Repair(Ue u) {
        int n = 0;
        bool broken = false;
        foreach (var z in zones.Where(u.Alive)) {
            var type = u.At(z, "Type");
            if (type == 0 || RetByte(z, "IsBroken") != 1)
                continue;
            broken = true;
            if (Call(baseManager, "Repair", ("ZoneTag", M!.Val<ulong>(type))) != null)
                n++;
        }
        return !broken ? new(false, "q_whole") : n > 0 ? new(true, "done", 0, n) : new(false, "noreply");
    }

    bool Has(ulong o, string f) => U!.Alive(o) && U.At(o, f) != 0;

    bool Callable => U is { Vidx: >= 0 };

    bool PeopleKnown => U!.Class("QzNPCData") != 0 && U.Class("QzNPCSymptom") != 0 && U.Class("QzNPCDynamicData") != 0;

    protected override bool Can(string op) {
        if (Fake)
            return true;
        var u = U;
        if (u == null)
            return false;
        // acik anahtar, nesnesi kaybolsa da kapatilabilsin
        if (On(op))
            return true;
        return op switch {
            "qgod" or "qheal" => Callable && Has(P, "HealthComponent"),
            "qres" or "qfill" => Callable && Has(baseManager, "StorageComponent"),
            "qmark" => Callable && u.Alive(npcManager) && PeopleKnown,
            "qauto" => Callable && Has(gameFlow, "bAutoInspection"),
            "qamm" => defensePawns.Any(u.Alive),
            "qbase" => protections.Any(u.Alive),
            "qturn" => Has(quarantine, "QuarantineDataAsset"),
            "qshock" => shockData.Any(u.Alive),
            "qlas" => LaserPawn(u),
            "qmoney" => Callable && u.Alive(save) && u.Alive(economy),
            "qsyr" => Callable && u.Alive(save) && u.Alive(gameFlow),
            "qrp" => Callable && u.Alive(research),
            "qpow" => Callable && u.Alive(energy),
            "qrep" => Callable && u.Alive(baseManager) && zones.Count > 0,
            "qspeed" => u.Alive(P),
            "qgame" => u.WorldSettings != 0,
            _ => false
        };
    }

    /// canli sinama icin: cozulemeyen adlar
    internal string Yerler {
        get {
            var u = U;
            if (u == null)
                return "yok";
            var r = new List<string>();
            foreach (var (c, f) in new[] {
                ("QzGameplaySaveObject", "Money"), ("QzGameplaySaveObject", "SyringeCount"), ("QzGameplaySaveObject", "Registry"),
                ("QzGameplaySaveObject", "ResearchPointsSave"), ("QzResearchPointsSave", "Points"),
                ("QzGameFlow", "EconomySystemComponent"), ("QzGameFlow", "bAutoInspection"),
                ("QzCharacter", "HealthComponent"), ("QzPlayerHealthComponent", "MaxHealth"),
                ("QzBaseManager", "StorageComponent"), ("QzBaseManager", "AllResourceTypes"), ("QzStorageComponent", "Resources"),
                ("QzBaseResource", "Count"), ("QzBaseResource", "Limit"), ("QzBaseZone", "Type"),
                ("QzNPCData", "ID"), ("QzNPCData", "Profile"), ("QzNPCData", "DynamicData"), ("QzStaticProfile", "Role"),
                ("QzNPCDynamicData", "NewRole"), ("QzNPCDynamicData", "Symptoms"), ("QzNPCSymptom", "Symptom"),
                ("QzQuarantineManager", "NPCInInspection"), ("QzQuarantineManager", "QuarantineDataAsset"),
                ("QzQuarantineDataAsset", "DaysToBecomeZombie"), ("QzElectroshockDataAsset", "Cooldown"),
                ("QzDefensePawn", "Weapons"), ("QzDefensePawn", "Abilities"), ("QzDefenseWeapon", "WeaponData"),
                ("QzDefenseWeapon", "CurrentAmmo"), ("QzDefenseWeaponData", "MagazineCapacity"),
                ("QzDefenceAbilityWeapon", "Remainder"), ("QzDefenseProtectionBase", "HP"), ("QzDefenseProtectionBase", "MaxHP"),
                ("QzPawnLaser", "Stamina"), ("QzPawnLaser", "StaminaMax") })
                if (u.Off(c, f) < 0)
                    r.Add($"{c}.{f}");
            foreach (var (c, f) in new[] {
                ("QzGameplayStatics", "GetGameMode"), ("QzGameplayStatics", "GetGameFlow"), ("QzGameplayStatics", "GetGameFlowDefense"),
                ("QzGameplayStatics", "GetGameplaySaveObject"), ("QzGameplayStatics", "GetNPCManager"),
                ("QzGameplayStatics", "GetQuarantineManager"), ("QzGameplayStatics", "GetCharacter"),
                ("QzGameFlow", "GetState"), ("QzGameFlow", "AddSyringe"), ("QzGameFlow", "SetAutoInspection"),
                ("QzEconomySystemComponent", "SetMoney"), ("QzResearchPointsSubsystem", "AddPoints"), ("QzEnergySubsystem", "EnableEnergy"),
                ("QzBaseManager", "GetResourceData"), ("QzBaseManager", "SetResourceCount"), ("QzBaseManager", "Repair"),
                ("QzBaseZone", "IsBroken"), ("QzCharacter", "GetHealth"), ("QzCharacter", "IsDead"), ("QzPlayerHealthComponent", "AddHealth"),
                ("QzNPCManager", "GetNPCFromID"), ("QzNPCManager", "GetNPCFromState"), ("QzNPCCharacter", "IsAlive"),
                ("QzNPCCharacter", "GetMarkSymptoms"), ("QzNPCCharacter", "MarkSymptom") })
                if (u.Func(c, f) == 0)
                    r.Add($"fn {c}.{f}");
            return r.Count == 0 ? "eksik yok" : "eksik: " + string.Join(", ", r);
        }
    }
}
