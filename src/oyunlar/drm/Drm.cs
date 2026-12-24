namespace GameBuddy;

/// DREADMOOR (Unreal 5.6.1). Can, dayaniklilik, yakit gibi degerler GAS niteliklerinden; geri kalani oyunun kendi islevleriyle.
/// Karakter yurume, dumen, dalis ve balik tutmada degisir: oyuncu, dalgic ve tekne ayri ayri bulunur.
public sealed partial class Drm : UePaket {
    public override string Id => "drm";
    public override string Title => "DREADMOOR";
    public override string[] Procs => ["Dreadmoor-Win64-Shipping"];
    public override string Exe => "Dreadmoor.exe";
    public override string[] Folders => ["DREADMOOR"];
    // 1-7 anahtarlar, 8 para, 9 iyiles
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["drgod", "drsta", "droxy", "drrad", "drhull", "drfuel", "drten"];
    const int God = 0, Sta = 1, Oxy = 2, Rad = 3, Hull = 4, Fuel = 5, Ten = 6;
    const int Yaya = 0, Dumen = 1, Dalis = 2, Balik = 3;

    static readonly Esya E = new("drm_esya.txt");
    public override string Items => E.Json;

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["drmoney"] = (1, 100000),
        ["drheal"] = (0, 0),
        ["drrepair"] = (0, 0),
        ["drrefuel"] = (0, 0),
        ["drmat"] = (1, E.All.Length * 1000),
        ["drimp"] = (1, 50),
        ["drspeed"] = (100, 300),
        ["drboat"] = (100, 200),
        ["drjump"] = (100, 300),
        ["drgame"] = (50, 200),
        ["drsave"] = (0, 2),
        ["drgo"] = (0, 2)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "drspeed" => a is 100 or 125 or 150 or 200 or 300,
            "drboat" => a is 100 or 125 or 150 or 200,
            "drjump" => a is 100 or 150 or 200 or 300,
            "drgame" => a is 50 or 75 or 100 or 150 or 200,
            "drmat" => E.Get(a, out _) != null,
            _ => true
        };

    protected override int HoldMs => 100;

    int mode, walk = 100, boat = 100, jump = 100;
    int money = -1;
    double hp, max, sta = -1, oxy = -1, rad = -1, fuel = -1, hull = -1;

    protected override bool Setup(Ue u) {
        Sifirla();
        return u.Class("DrdPlayerCharacter") != 0;
    }

    /// yeni surec: eski nesnelere ait her sey unutulur
    void Sifirla() {
        asil.Clear();
        DunyaSifirla();
        levelDunya = 0;
        menuTag = false;
        tTag = tPds = tAsset = tMoney = 0;
        assets.Clear();
        kaynaklar.Clear();
        pds = 0;
        invulnSet = false;
        money = -1;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        int md = p == 0 ? -1 : Mod(u, p);
        if (md < 0 || !KayitYuklu(u, m)) {
            P = 0;
            Menude(u);
            return false;
        }
        if (u.World != dunya) {
            DunyaSifirla();
            dunya = u.World;
        }
        P = p;
        mode = md;
        Bul(u, m, p);
        Oku(u, m);
        Olcekle(u, m);
        Dilate(m);
        return true;
    }

    static int Mod(Ue u, ulong p) =>
        u.IsA(p, "DrdPlayerCharacter") ? Yaya
        : u.IsA(p, "DrdShipBase") ? Dumen
        : u.IsA(p, "DrdDiverCharacter") ? Dalis
        : u.IsA(p, "DrdFishingControllerBase") ? Balik
        : -1;

    /// ekranda gosterilecek degerler
    void Oku(Ue u, Bellek m) {
        var c = mode == Dalis && diver != 0 ? diver : player;
        var can = u.Obj(c, "AttributeSetHealth");
        hp = Deger(u, m, can, "Health");
        max = Deger(u, m, can, "MaxHealth");
        var r = Nitelik(u, can, "Radiation");
        // bulasma ust siniri statik bilinmiyor: 0-100 arasi kabul edilir
        rad = r == 0 ? -1 : Math.Clamp(Deger(u, m, can, "Radiation"), 0, 100);
        var oyuncu = u.Obj(player, "AttributeSetPlayerChar");
        sta = Yuzde(u, m, oyuncu, "Stamina", "StaminaMax");
        oxy = mode == Dalis ? Yuzde(u, m, u.Obj(diver, "AttributeSetOxygen"), "Oxygen", "MaxOxygen") : -1;
        fuel = Yuzde(u, m, u.Obj(ship, "AttributeSetShip"), "Fuel", "FuelMax");
        hull = GovdeYuzde(u, m);
        ParaOku(u, m);
    }

    double GovdeYuzde(Ue u, Bellek m) {
        double c = 0, x = 0;
        foreach (var s in sectors) {
            var a = u.Obj(s, "AttributeSetHealth");
            c += Math.Max(0, Deger(u, m, a, "Health"));
            x += Math.Max(0, Deger(u, m, a, "MaxHealth"));
        }
        return x > 0 ? Math.Clamp(c / x * 100, 0, 100) : -1;
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "drhull" => On(op) || ship != 0,
                "drfuel" => On(op) || ship != 0,
                "drrepair" or "drrefuel" or "drboat" => ship != 0,
                "drspeed" or "drjump" => player != 0,
                "drmoney" or "drmat" => U is { Vidx: >= 0 } && (player != 0 && playerInv != 0 || ship != 0 && shipInv != 0),
                "drimp" => U is { Vidx: >= 0 } && tree != 0,
                "drsave" => U is { Vidx: >= 0 },
                "drgo" => U is { Vidx: >= 0 } && slot.Any(s => s != null),
                _ => true
            };

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Ceiling(Math.Max(0, hp));
        j["max"] = (int)Math.Max(1, max);
        j["sta"] = (int)Math.Round(sta);
        j["oxy"] = (int)Math.Round(oxy);
        j["rad"] = (int)Math.Round(rad);
        j["fuel"] = (int)Math.Round(fuel);
        j["hull"] = (int)Math.Round(hull);
        j["money"] = money;
        j["mode"] = mode;
        j["speed"] = walk;
        j["boat"] = boat;
        j["jump"] = jump;
        j["game"] = gspeed;
        j["pos"] = slot.Any(s => s != null);
    }

    protected override void StartFake() {
        hp = 76;
        max = 100;
        sta = 84;
        oxy = -1;
        rad = 12;
        fuel = 58;
        hull = 71;
        money = 1240;
        mode = Yaya;
        slot[0] = [0, 0, 0];
        base.StartFake();
    }

    /// canli sinama icin: cozulemeyen adlar
    internal string Yerler {
        get {
            var u = U;
            if (u == null)
                return "yok";
            var r = new List<string>();
            foreach (var (c, f) in new[] {
                ("DrdBaseCharacter", "AttributeSetHealth"), ("DrdBaseCharacter", "AbilitySystemComponent"), ("DrdPlayerCharacter", "AttributeSetPlayerChar"),
                ("DrdDiverCharacter", "AttributeSetOxygen"), ("Character", "CharacterMovement"), ("CharacterMovementComponent", "JumpZVelocity"),
                ("CharacterMovementComponent", "MovementMode"), ("DrdAttributeSetHealth", "Health"), ("DrdAttributeSetHealth", "MaxHealth"),
                ("DrdAttributeSetHealth", "Radiation"), ("DrdAttributeSetPlayerCharacter", "Stamina"), ("DrdAttributeSetPlayerCharacter", "StaminaMax"),
                ("DrdAttributeSetPlayerCharacter", "WalkSpeed"), ("DrdAttributeSetPlayerCharacter", "RunSpeed"), ("DrdAttributeSetOxygen", "Oxygen"),
                ("DrdAttributeSetOxygen", "MaxOxygen"), ("DrdShipBase", "AttributeSetShip"), ("DrdShipBase", "Sectors"), ("DrdShipBase", "ModulesController"),
                ("DrdShipBase", "CosmeticHullElements"), ("DrdShipSector", "AttributeSetHealth"), ("DrdShipUpgradeModulesController", "ActiveModules"),
                ("DrdAttributeSetShip", "Fuel"), ("DrdAttributeSetShip", "FuelMax"), ("DrdAttributeSetShip", "MaxSpeed"), ("DrdAttributeSetShip", "MaxBackwardSpeed"),
                ("DrdAttributeSetShip", "AccelerationAtMinSpeed"), ("DrdAttributeSetShip", "AccelerationAtMaxSpeed"), ("DrdAttributeSetFishingRod", "TensionPerSecMult"),
                ("AbilitySystemComponent", "SpawnedAttributes"), ("DrdPersistentDataSubsystem", "MainMenuLevelTag"), ("DrdPersistentDataSubsystem", "CurrentSavedData"),
                ("DrdConfigsSubsystem", "ItemDataAssets"), ("DA_CoreItem", "MaxStack"), ("DrdImprovementNode", "RequiredResources") })
                if (u.Off(c, f) < 0)
                    r.Add($"{c}.{f}");
            foreach (var (c, f) in new[] {
                ("DrdBlueprintFunctionsDebug", "SetCheatInvulnerable"), ("DrdPlayerCharacter", "StopSwimmingTimer"), ("DrdPlayerCharacter", "GetSwimmingTimeRemaining"),
                ("DrdShipBase", "ForceSetIsEngineBroken"), ("DrdShipBase", "HealAllCosmeticHullElements"), ("DrdShipModuleBase", "GetHealth"),
                ("DrdShipModuleBase", "GetMaxHealth"), ("DrdShipModuleBase", "SetHealth"), ("Actor", "GetComponentByClass"), ("Actor", "K2_GetActorLocation"),
                ("Actor", "K2_SetActorLocation"), ("AC_Inventory", "GetItemCount"), ("AC_Inventory", "TryAddNewItemByDataAsset"),
                ("DrdImprovementTreeSubsystem", "GetImprovementNodes"), ("DrdImprovementTreeSubsystem", "GetImprovementNode"),
                ("DrdImprovementTreeSubsystem", "AddImprovementResources"), ("DrdImprovementTreeSubsystem", "GetImprovementResourceValue"),
                ("DrdPersistentDataSubsystem", "GetCurrentLevelTag") })
                if (u.Func(c, f) == 0)
                    r.Add($"fn {c}.{f}");
            return r.Count == 0 ? "eksik yok" : "eksik: " + string.Join(", ", r);
        }
    }
}
