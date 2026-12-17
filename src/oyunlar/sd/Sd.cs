namespace GameBuddy;

/// SurrounDead (Unreal 5.3, Blueprint). Alanlar adlariyla bulunur: can/dayaniklilik/ammo bellekten, gerisi oyunun kendi islevleriyle.
/// Blueprint siniflari ancak kayit yuklenince olusur; ana menude Setup basarisiz sayilmaz, hazir yalnizca oyuncu varken olur.
public sealed partial class Sd : UePaket {
    public override string Id => "sd";
    public override string Title => "SurrounDead";
    public override string[] Procs => ["SurrounDead-Win64-Shipping"];
    public override string Exe => "SurrounDead.exe";
    public override string[] Folders => ["SurrounDead"];
    // 1-7 anahtarlar, 8 dayaniklilik, 9 iyiles
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["sdgod", "sdsta", "sdhun", "sdamm", "sdrec", "sdone", "sdzom", "sddur", "sdrad", "sdfrz", "sdcar", "sdtime", "sdhone", "sdrel", "sdfly", "sdwei", "sdcraft", "sdtrd"];
    static readonly Esya E = new("sd_esya.txt");
    public override string Items => E.Json;
    const int Gd = 0, Sta = 1, Hun = 2, Amm = 3, Rec = 4, One = 5, Zom = 6, Dur = 7, Rad = 8, Frz = 9, Car = 10, Tim = 11;
    static readonly string[] Pas = ["Fitness", "Strength", "Toughness", "Sneaking", "FirstAid", "Marksmanship", "Reloading", "Thief", "Fishing", "Scavenging"];
    static readonly string[] Hava = ["Clear_Skies", "Partly_Cloudy", "Overcast", "Foggy", "Rain_Light", "Rain_Thunderstorm", "Snow_Blizzard"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["sdxp"] = (1, 100000),
        ["sdlvl"] = (1, 10),
        ["sdlvmax"] = (0, 0),
        ["sdskp"] = (1, 50),
        ["sdpas"] = (0, 10),
        ["sdheal"] = (0, 0),
        ["sdcur"] = (0, 0),
        ["sdmon"] = (1, 50000),
        ["sditem"] = (1, E.All.Length * 1000),
        ["sdkit"] = (0, Kits.Length - 1),
        ["sdrepair"] = (0, 0),
        ["sdveh"] = (0, 0),
        ["sdflip"] = (0, 0),
        ["sdhour"] = (0, 23),
        ["sdwea"] = (0, 6),
        ["sdspeed"] = (50, 300),
        ["sdgame"] = (50, 200),
        ["sdjump"] = (100, 300),
        ["sdsave"] = (0, 2),
        ["sdgo"] = (0, 2),
        ["sdtp"] = (0, 4),
        ["sdkillz"] = (0, 0),
        ["sdup"] = (0, 1),
        ["sdmags"] = (0, 0),
        ["sdskills"] = (0, 0),
        ["sdair"] = (0, 0),
        ["sdmoon"] = (0, 1),
        ["sdday"] = (50, 400)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "sdspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "sdgame" => a is 50 or 75 or 100 or 150 or 200,
            "sdjump" => a is 100 or 150 or 200 or 300,
            "sdhour" => a is 6 or 9 or 12 or 18 or 23,
            "sdday" => a is 50 or 100 or 200 or 400,
            "sditem" => E.Get(a, out _) != null,
            _ => true
        };

    protected override int HoldMs => 20;
    double hp, max, hun, thi, sta, rad;
    int lvl = -1, skp = -1;
    string time = "-";
    ulong med, stm, hut, rdc, swm, lev, tech, pasc, jig, hlp, sky, car;
    bool inCar;
    DateTime skyT;
    long t1, t2, t3, t4, t5, t6, t7, t8, tc, tt;

    protected override bool Setup(Ue u) => u.Class("Actor") != 0;

    static bool Ptr(ulong p) => p is > 0x10000 and < 0x7FFFFFFF0000;

    double D(Ue u, Bellek m, ulong o, string f) {
        var a = u.At(o, f);
        var v = a == 0 ? 0 : m.Val<double>(a);
        return double.IsFinite(v) && Math.Abs(v) < 1e9 ? v : 0;
    }

    static double Pct(double c, double x) => x > 0 ? Math.Clamp(c / x * 100, 0, 100) : 0;

    /// alan en az x'in altindaysa x'e yazar
    static bool Top(Ue u, Bellek m, ulong o, string cur, string mx) {
        var c = u.At(o, cur);
        var x = u.At(o, mx);
        if (c == 0 || x == 0)
            return false;
        double vc = m.Val<double>(c), vx = m.Val<double>(x);
        return double.IsFinite(vc) && double.IsFinite(vx) && vx > 0 && vx < 1e9 && vc >= 0 && vc < vx - 0.01 && m.Put(c, vx);
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "BP_PlayerCharacter_C")) {
            Yeni(u, m, 0);
            return false;
        }
        if (p != P)
            Yeni(u, m, p);
        med = u.Obj(p, "MedicalComponent");
        var dead = u.At(p, "PlayerDead?");
        if (!u.Alive(med) || dead == 0 || m.Val<byte>(dead) != 0)
            return false;
        stm = u.Obj(p, "StaminaComponent");
        hut = u.Obj(p, "Hunger&ThirstComponent");
        rdc = u.Obj(p, "RadiationComponent");
        swm = u.Obj(p, "SwimmingComponent");
        jig = u.Obj(p, "BP_JigMultiplayer");
        hlp = u.Obj(p, "BP_JigHelperComp");
        var c = u.Controller;
        lev = u.Obj(c, "LevellingComponent");
        tech = u.Obj(c, "TechTreeComponent");
        pasc = u.Obj(c, "PassiveSkillsComponent");
        hp = D(u, m, med, "Health");
        max = D(u, m, med, "MaxHealth");
        hun = Pct(D(u, m, hut, "CurrentHunger"), D(u, m, hut, "MaxHunger"));
        thi = Pct(D(u, m, hut, "CurrentThirst"), D(u, m, hut, "MaxThirst"));
        sta = Pct(D(u, m, stm, "CurrentStamina"), D(u, m, stm, "MaxStamina"));
        rad = Pct(D(u, m, rdc, "CurrentRadiation"), D(u, m, rdc, "MaxRadiation"));
        int l = lev == 0 ? -1 : m.Val<int>(u.At(lev, "CurrentLevel"));
        lvl = l is > 0 and < 1000 ? l : -1;
        int s = tech == 0 ? -1 : m.Val<int>(u.At(tech, "SkillPoints"));
        skp = s is >= 0 and < 100000 ? s : -1;
        var v = u.Obj(u.Obj(p, "VehicleDrivingComponent"), "Vehicle");
        car = u.Alive(v) ? v : 0;
        var iv = u.At(p, "InVehicle?");
        inCar = car != 0 && (iv == 0 || m.Val<byte>(iv) == 1);
        if (!u.Alive(sky) && DateTime.Now > skyT) {
            skyT = DateTime.Now.AddSeconds(3);
            sky = u.Actors("Ultra_Dynamic_Sky_C").FirstOrDefault();
        }
        time = "-";
        if (u.Alive(sky)) {
            double t = m.Val<double>(u.At(sky, "Time of Day"));
            if (double.IsFinite(t) && t is >= 0 and <= 2400) {
                int h = (int)(t / 100) % 24;
                time = $"{h:00}:{(int)((t / 100 - Math.Floor(t / 100)) * 60):00}";
            }
        }
        return max > 0 && max < 1e6;
    }

    /// oyuncu degisti ya da kayboldu: eski oyuncuda yaptiklarimizi geri al, onbellekleri sifirla
    void Yeni(Ue u, Bellek m, ulong np) {
        if (zomP != 0 && zomP != np) {
            if (u.Alive(zomP))
                ZomGeri(u, m);
            zomP = 0;
        }
        weap = 0;
        mx.Clear();
        uids.Clear();
        Geri(u, m, orRec);
        Geri(u, m, orJam);
        Geri(u, m, orRel);
        // ucus yeni karaktere gecmez; anahtar acik gorunup calismiyor olmasin
        if (on.Length > Fly)
            on[Fly] = false;
        jlastv = 0;
        P = np;
    }

    protected override void HoldGame(Ue u, Bellek m) {
        long n = Environment.TickCount64;
        if (!u.Alive(med))
            return;
        if (on[Gd]) {
            var c = u.At(med, "CanTakeDamage?");
            if (c != 0 && m.Val<byte>(c) == 1)
                m.Put(c, (byte)0);
            if (n >= t1) {
                t1 = n + 1000;
                Cure(u, m);
            }
        }
        if (on[Sta] && n >= t2) {
            t2 = n + 200;
            Top(u, m, stm, "CurrentStamina", "MaxStamina");
            Top(u, m, swm, "CurrentOxygen", "MaxOxygen");
        }
        if (on[Hun] && n >= t3) {
            t3 = n + 250;
            Top(u, m, hut, "CurrentHunger", "MaxHunger");
            Top(u, m, hut, "CurrentThirst", "MaxThirst");
        }
        if (on[Rad] && n >= t4) {
            t4 = n + 250;
            Top(u, m, rdc, "CurrentRadiation", "MaxRadiation");
        }
        if (on[Amm] && n >= t5) {
            t5 = n + (u.Obj(P, "CurrentFiringWeapon") != 0 ? 80 : 300);
            Mermi(u, m);
        }
        if (on[Amm] && n >= tThr) {
            tThr = n + 600;
            Atar(u, m);
        }
        Ek(u, m, n);
        if ((on[Rec] || on[Dur] || on[Rel]) && n >= t6) {
            t6 = n + 400;
            Silahlar(u, m);
        }
        if (on[Dur] && n >= t7) {
            t7 = n + 500;
            Dayanim(u, m, n, false);
        }
        if (on[Zom] && n >= t8) {
            t8 = n + 300;
            ZomGizle(u, m);
        }
        if (on[One] || on[Frz])
            Zombiler(u, m, n);
        if (on[Car] && car != 0 && n >= tc) {
            tc = n + 250;
            Arac(u, m);
        }
        if (on[Tim] && n >= tt && u.Alive(sky)) {
            tt = n + 500;
            var an = u.At(sky, "Animate Time of Day");
            if (an != 0 && m.Val<byte>(an) != 0)
                m.Put(an, (byte)0);
        }
        if (jumpMul != 100)
            Ziplama(u, m);
    }

    void Arac(Ue u, Bellek m) {
        Top(u, m, u.Obj(car, "FuelComponent"), "CurrentFuel", "MaxFuel");
        Top(u, m, u.Obj(car, "VehicleHealthComponent"), "CurrentHealth", "MaxHealth");
    }

    /// kanama, kirik kemik, radyasyon hastaligi ve enfeksiyonu oyunun kendi islevleriyle temizler (CLIENT_RemoveMedicalEffect'in yaptigi is)
    bool Cure(Ue u, Bellek m) {
        bool any = false;
        foreach (var (f, rep) in new[] { ("Bleed?", "OnRep_Bleed?"), ("HeavyBleed?", "OnRep_HeavyBleed?"), ("BrokenBone?", "OnRep_BrokenBone?"), ("RadiationSickness?", "OnRep_RadiationSickness?") }) {
            var a = u.At(med, f);
            if (a != 0 && m.Val<byte>(a) == 1 && m.Put(a, (byte)0)) {
                Call(med, rep);
                any = true;
            }
        }
        var i = u.At(med, "Infection?");
        if (i != 0 && m.Val<byte>(i) == 1) {
            Call(med, "InfectionState", ("Cure?", true));
            any = true;
        }
        return any;
    }

    void Heal(Ue u, Bellek m) {
        Top(u, m, med, "Health", "MaxHealth");
        Top(u, m, stm, "CurrentStamina", "MaxStamina");
        Top(u, m, hut, "CurrentHunger", "MaxHunger");
        Top(u, m, hut, "CurrentThirst", "MaxThirst");
        Top(u, m, rdc, "CurrentRadiation", "MaxRadiation");
        Top(u, m, swm, "CurrentOxygen", "MaxOxygen");
        Cure(u, m);
        // HUD'u oyunun kendi bildirimiyle yenile (IncreaseHealth cagrilmaz: basarim acar)
        foreach (var (fn, pn, o, f) in new[] {
            ("SendHealthToClient", "NewHealth", med, "Health"), ("SendStaminaToClient", "NewStamina", stm, "CurrentStamina"),
            ("SendHungerToClient", "NewHunger", hut, "CurrentHunger"), ("SendThirstToClient", "NewThirst", hut, "CurrentThirst"),
            ("SendRadiationToClient", "NewRadiation", rdc, "CurrentRadiation"), ("SendOxygenToClient", "NewOxygen", swm, "CurrentOxygen") })
            Call(P, fn, (pn, D(u, m, o, f)));
    }

    void Off(Ue u, Bellek m, int i) {
        t1 = t2 = t3 = t4 = t5 = t6 = t7 = t8 = 0;
        switch (i) {
            case Gd:
                var c = u.At(med, "CanTakeDamage?");
                if (c != 0)
                    m.Put(c, (byte)1);
                break;
            case Amm:
                mx.Clear();
                break;
            case Rec:
                Geri(u, m, orRec);
                break;
            case Dur:
                Geri(u, m, orJam);
                uids.Clear();
                break;
            case Zom:
                ZomGeri(u, m);
                break;
            case One:
            case Frz:
                ZombiGeri(u, m, i);
                break;
            case >= Hone:
                EkGeri(u, m, i);
                break;
            case Tim:
                if (u.Alive(sky) && animOrig >= 0) {
                    var a = u.At(sky, "Animate Time of Day");
                    if (a != 0)
                        m.Put(a, (byte)animOrig);
                }
                animOrig = -1;
                break;
        }
    }

    int animOrig = -1;

    protected override void Release(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u) {
            try {
                if (u.Alive(P)) {
                    for (int i = 0; i < on.Length; i++)
                        if (on[i]) {
                            on[i] = false;
                            Off(u, m, i);
                        }
                    if (dayMul != 100) {
                        dayMul = 100;
                        GunGeri(u, m);
                    }
                    if (jumpMul != 100) {
                        jumpMul = 100;
                        Ziplama(u, m);
                    }
                    base.Release(m);
                }
            } finally {
                Birak();
            }
        }
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "sdgo" => slot.Any(s => s != null),
                "sdsave" or "sdtp" => U is { Vidx: >= 0 } && !inCar,
                "sdveh" => U is { Vidx: >= 0 } && car != 0,
                "sdhour" or "sdtime" => time != "-" && (op == "sdtime" || U is { Vidx: >= 0 }),
                "sdxp" or "sdlvl" or "sdlvmax" => lev != 0 && U is { Vidx: >= 0 },
                "sdskp" => tech != 0 && U is { Vidx: >= 0 },
                "sdpas" => pasc != 0 && U is { Vidx: >= 0 },
                "sdgod" or "sdsta" or "sdhun" or "sdrad" or "sdzom" or "sdcar" or "sdone" or "sdfrz" or "sdjump" or "sdspeed" or "sdgame" or "sdhone" or "sdrel" or "sdfly" or "sdwei" or "sdcraft" or "sdtrd" => true,
                "sdskills" => tech != 0 && U is { Vidx: >= 0 },
                "sdday" => time != "-",
                "sdup" => U is { Vidx: >= 0 } && !inCar,
                _ => U is { Vidx: >= 0 }
            };

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Ceiling(Math.Max(0, hp));
        j["max"] = (int)Math.Max(1, max);
        j["hun"] = (int)Math.Round(hun);
        j["thi"] = (int)Math.Round(thi);
        j["sta"] = (int)Math.Round(sta);
        j["rad"] = (int)Math.Round(rad);
        j["lvl"] = lvl;
        j["skp"] = skp;
        j["time"] = time;
        j["car"] = Fake ? false : inCar;
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["jump"] = jumpMul;
        j["day"] = dayMul;
        j["pos"] = slot.Any(s => s != null);
    }

    protected override void StartFake() {
        hp = 72;
        max = 100;
        hun = 64;
        thi = 48;
        sta = 90;
        rad = 100;
        lvl = 12;
        skp = 3;
        time = "18:20";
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
                ("BP_PlayerCharacter_C", "MedicalComponent"), ("BP_PlayerCharacter_C", "PlayerDead?"), ("BP_PlayerCharacter_C", "Hunger&ThirstComponent"),
                ("BP_PlayerCharacter_C", "BP_JigMultiplayer"), ("BP_PlayerCharacter_C", "BP_JigHelperComp"), ("BP_PlayerCharacter_C", "Tags"),
                ("MedicalComponent_C", "CanTakeDamage?"), ("MedicalComponent_C", "Health"), ("StaminaComponent_C", "CurrentStamina"),
                ("HungerThirstComponent_C", "CurrentHunger"), ("RadiationComponent_C", "CurrentRadiation"), ("SwimmingComponent_C", "CurrentOxygen"),
                ("BP_PlayerController_C", "LevellingComponent"), ("BP_PlayerController_C", "TechTreeComponent"), ("BP_PlayerController_C", "PassiveSkillsComponent"),
                ("BP_JigComponent_C", "MainJigContainers"), ("BP_JigHelperComp_C", "ActiveWeapon"), ("BP_JigHelperComp_C", "RepActorsData"),
                ("BP_FirearmPickup_C", "CurrentMag"), ("BP_FirearmPickup_C", "BP_WeaponsPickupComponent"), ("JSI_Slot_C", "ItemCount"), ("JSI_Slot_C", "ItemUniqueID"),
                ("JSIContainer_C", "ArrayOfItems"), ("BP_WeaponsPickupComponent_C", "RecoilData"), ("BP_WeaponsPickupComponent_C", "FirearmMalfunctionChance"),
                ("VehicleDrivingComponent_C", "Vehicle"), ("BP_VehicleMaster_C", "FuelComponent"), ("BP_SmartAIComponent_C", "Health"), ("BP_MasterBandit_C", "BP_AIComponent"), ("BP_MasterZombie_C", "IsDead?"), ("BP_MasterZombie_C", "DamageComponent"), ("BP_WeaponsPickupComponent_C", "ReloadBaseSpeed"), ("JSIContainer_C", "MaxWeight"), ("JigsawItem_DataAsset_C", "ContainerCapacity"), ("BP_JigComponent_C", "PendingCraftingTimers"), ("BP_JigComponent_C", "VendorCurrentCurrencyAmount"), ("BP_TraderMaster_C", "BP_JigMultiplayer"), ("Ultra_Dynamic_Sky_C", "Day Length"), ("BP_SkillTreeAsset_C", "Cost"), ("DamageComponent_C", "CurrentHealth"),
                ("Ultra_Dynamic_Sky_C", "Time of Day"), ("Ultra_Dynamic_Sky_C", "Animate Time of Day"), ("JigsawItem_DataAsset_C", "MaxStack") })
                if (u.Off(c, f) < 0)
                    r.Add($"{c}.{f}");
            foreach (var (s, f) in new[] { ("S_RepActorData", "Slot"), ("S_RepActorData", "Actor"), ("S_ReplicatedContainerInfo", "ContainerItems"), ("ContainerPickupsInfo", "UniqueServerID"),
                ("ContainerPickupsInfo", "ItemInfo"), ("ContainerPickupsInfo", "ContainerMotherID"), ("RepItemInfo", "Durability"), ("RepItemInfo", "Count"), ("RepItemInfo", "ItemID"), ("Recoil_Struct", "RecoilVertical") })
                if (u.Struct(s) == 0 || u.OffPre(u.Struct(s), f) < 0)
                    r.Add($"struct {s}.{f}");
            foreach (var (c, f) in new[] { ("KismetSystemLibrary", "LoadAsset_Blocking"), ("KismetStringLibrary", "Conv_StringToName"), ("MedicalComponent_C", "InfectionState"),
                ("BP_JigComponent_C", "JigTryAddItemSomewhere"), ("BP_JigComponent_C", "ServerFunc_UpdateDurabilityByUID"), ("BP_JigComponent_C", "ServerUpdateCountByUID"),
                ("JSI_Slot_C", "UpdateCount"), ("LevellingComponent_C", "LevelUp"), ("TechTreeComponent_C", "Add Skill Points"), ("Ultra_Dynamic_Weather_C", "Change Weather"), ("BP_PlayerCharacter_C", "Event_NoClip"), ("BP_EventManager_C", "AirdropSpawn"), ("BP_EventManager_C", "SetBloodMoon"), ("TechTreeComponent_C", "TryToUnlockTechnology"), ("DamageComponent_C", "DamageTaken"), ("BP_JigComponent_C", "ClientUpdateCount") })
                if (u.Func(c, f) == 0)
                    r.Add($"fn {c}.{f}");
            return r.Count == 0 ? "eksik yok" : "eksik: " + string.Join(", ", r);
        }
    }
}
