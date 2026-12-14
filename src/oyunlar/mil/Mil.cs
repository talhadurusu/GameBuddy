namespace GameBuddy;

/// Militsioner (Demo). Unreal 5.7. Can ve hava dogrudan; para, saat ve devin algisi oyunun kendi islevleriyle.
public sealed class Mil : UePaket {
    public override string Id => "mil";
    public override string Title => "Militsioner";
    public override string[] Procs => ["TallProject-Win64-Shipping"];
    public override string Exe => "TallProject.exe";
    public override string[] Folders => ["Militsioner Demo", "Militsioner"];
    // 1-4 anahtarlar, 5 para, 6 kurtul, 7 konum kaydet, 8 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68];
    protected override string[] Tog => ["zgod", "zair", "zinv", "ztim"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["zmon"] = (1, 9999),
        ["zfre"] = (0, 0),
        ["zhou"] = (0, 23),
        ["zsave"] = (0, 0),
        ["zgo"] = (0, 0),
        ["zspeed"] = (50, 300),
        ["zgame"] = (50, 200)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "zspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "zgame" => a is 50 or 75 or 100 or 150 or 200,
            "zhou" => a is 6 or 9 or 12 or 18 or 23,
            _ => true
        };

    float hp, max, air, airMax;
    int hour = -1, min;
    ulong tod, korDev;
    DateTime devT;
    bool durdu, dusme;

    protected override bool Setup(Ue u) =>
        u.Class("TallCharacter") != 0 && u.Off("TallCharacter", "Health") >= 0 && u.Off("TallCharacter", "MaxHealth") >= 0;

    ulong Dev(Ue u) => u.Actors("Giant").FirstOrDefault();

    bool KorYap(Ue u, ulong d, bool v) {
        var ad = u.FName("Player");
        return ad != 0 && Call(d, "SetPerceptionDisabled", ("Reason", ad), ("bDisabled", v)) != null;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "TallCharacter")) {
            P = 0;
            return false;
        }
        if (p != P) {
            airMax = 0;
            dusme = false;
            tod = 0;
        }
        P = p;
        hp = m.Val<float>(u.At(p, "Health"));
        max = m.Val<float>(u.At(p, "MaxHealth"));
        air = m.Val<float>(u.At(p, "Air"));
        if (!float.IsFinite(hp) || max is <= 0 or > 1e6f)
            return false;
        if (float.IsFinite(air) && air is > 0 and < 1e5f && air > airMax)
            airMax = air;
        if (!u.Alive(tod))
            tod = u.Actors("TimeOfDayActor").FirstOrDefault();
        hour = -1;
        if (tod != 0) {
            var t = u.At(tod, "CurrentTimeDay");
            int h = m.Val<int>(t), n = m.Val<int>(t + 4);
            if (h is >= 0 and < 24 && n is >= 0 and < 60) {
                hour = h;
                min = n;
            }
        }
        return true;
    }

    protected override void HoldGame(Ue u, Bellek m) {
        if (on[0]) {
            var a = u.At(P, "Health");
            if (m.Val<float>(a) is > 0 and var h && h < max)
                m.Put(a, max);
            if (!dusme)
                dusme = Call(P, "SetIgnoreFallDamage", ("bValue", true)) != null;
        }
        if (on[1] && airMax > 0) {
            var a = u.At(P, "Air");
            if (m.Val<float>(a) is >= 0 and var v && v < airMax)
                m.Put(a, airMax);
        }
        if ((on[2] || on[3]) && DateTime.Now > devT) {
            devT = DateTime.Now.AddSeconds(1);
            if (on[2]) {
                var d = Dev(u);
                if (d != 0 && d != korDev && KorYap(u, d, true))
                    korDev = d;
            }
            if (on[3] && !durdu && u.Alive(tod))
                durdu = Call(tod, "StopTimeDay") != null;
        }
    }

    void Off(Ue u, int i) {
        if (i == 0 && dusme) {
            Call(P, "SetIgnoreFallDamage", ("bValue", false));
            dusme = false;
        }
        if (i == 2 && korDev != 0) {
            if (u.Alive(korDev))
                KorYap(u, korDev, false);
            korDev = 0;
        }
        if (i == 3 && durdu) {
            if (u.Alive(tod))
                Call(tod, "RunTimeDay");
            durdu = false;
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
                        Off(u, i);
                    }
                base.Release(m);
            }
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "zgo" => HasPos,
                "zinv" or "zmon" or "zfre" or "zsave" => U is { Vidx: >= 0 },
                "ztim" or "zhou" => U is { Vidx: >= 0 } && hour >= 0,
                _ => true
            };

    int Say(Ue u, ulong inv, ulong ad) {
        var fn = u.Func("InventoryComponent", "GetItemCount");
        var r = CallFn(inv, fn, ("InItemID", ad));
        return r == null ? -1 : BitConverter.ToInt32(r, u.Param(fn, "ReturnValue"));
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            devT = default;
            if (a == 0 && !f)
                Off(u!, t);
            return new(true, "done");
        }
        switch (op) {
            case "zspeed":
                return new(SetSpeed(m, a), "done");
            case "zgame":
                return new(SetGame(m, a), "done");
            case "zsave":
                return SavePos() ? new(true, "p_saved") : new(false, "p_failed");
            case "zgo":
                return !HasPos ? new(false, "p_nopos") : GoPos() ? new(true, "done") : new(false, "noreply");
            case "zhou":
                if (f) {
                    hour = a;
                    min = 0;
                    return new(true, "done");
                }
                return tod != 0 && Call(tod, "SetDayTime", ("Minutes", 0), ("Hours", a)) != null
                    ? new(true, "done")
                    : new(false, "noreply");
            case "zfre":
                if (f)
                    return new(true, "done");
                {
                    var d = Dev(u!);
                    return d == 0 ? new(false, "z_nogiant") : Call(d, "UncatchPlayer") != null ? new(true, "done") : new(false, "noreply");
                }
            default:
                if (f)
                    return new(true, "done");
                {
                    var inv = u!.Obj(P, "InventoryComponent");
                    var ad = u.FName("Money");
                    if (inv == 0 || ad == 0)
                        return new(false, "p_failed");
                    int b = Say(u, inv, ad);
                    if (b < 0)
                        return new(false, "noreply");
                    foreach (var k in new[] { "AddToInventory", "AddToInventoryByAssetID" }) {
                        if (Call(inv, k, ("InItemAssetName", ad), ("InCount", a), ("bIsLegally", true)) == null)
                            return new(false, "noreply");
                        int z = Say(u, inv, ad);
                        if (z > b)
                            return new(true, "changed", b, z);
                    }
                    return new(false, "z_full");
                }
        }
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Ceiling(Math.Max(0, hp));
        j["max"] = (int)Math.Max(1, max);
        j["air"] = airMax > 0 ? (int)Math.Round(Math.Clamp(air / airMax, 0, 1) * 100) : 0;
        j["time"] = hour < 0 ? "-" : $"{hour:00}:{min:00}";
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = HasPos;
    }

    protected override void StartFake() {
        hp = 82;
        max = 100;
        air = 1;
        airMax = 1;
        hour = 21;
        min = 40;
        base.StartFake();
    }
}
