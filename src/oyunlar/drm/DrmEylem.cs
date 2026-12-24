namespace GameBuddy;

/// Anlik eylemler: iyiles, onar, yakit, hiz secimleri, konum
public sealed partial class Drm {
    readonly double[]?[] slot = new double[]?[3];

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        bool f = u == null || m == null;
        int t = Array.IndexOf(Tog, op);
        if (t >= 0)
            return Anahtar(u, m, t, a);
        switch (op) {
            case "drspeed":
                walk = a;
                return Olcek(u, m);
            case "drboat":
                if (!f && ship == 0)
                    return new(false, "dm_noboat");
                boat = a;
                return Olcek(u, m);
            case "drjump":
                jump = a;
                return Olcek(u, m);
            case "drgame":
                return SetGame(m, a) ? new(true, "done") : new(false, "p_failed");
            case "drsave":
                return Kaydet(u, a);
            case "drgo":
                return Don(u, a);
        }
        if (f)
            return op switch {
                "drmoney" => new(true, "changed", money, money + a),
                "drmat" => new(true, "given", 0, a % 1000),
                "drimp" => new(true, "given", 0, a),
                _ => new(true, "done")
            };
        return op switch {
            "drheal" => Iyiles(u!, m!),
            "drrepair" => Tamir(u!, m!),
            "drrefuel" => ship == 0 ? new(false, "dm_noboat")
                : Doldur(u!, m!, u!.Obj(ship, "AttributeSetShip"), "Fuel", "FuelMax") ? new(true, "done") : new(false, "p_failed"),
            "drmoney" => ParaVer(u!, m!, a),
            "drmat" => EsyaVer(u!, m!, a),
            "drimp" => Gelistirme(u!, m!, a),
            _ => new(false, "bad")
        };
    }

    /// anahtar acildi ya da kapandi: tutulanlar HoldGame'de, burada yalnizca tek seferlik isler
    Result Anahtar(Ue? u, Bellek? m, int t, int a) {
        tGod = tSwim = tShip = tEngine = tRod = 0;
        if (u == null || m == null)
            return new(true, "done");
        if (t == God)
            Invuln(a == 1);
        if (t == God && a == 0 && invulnSet)
            return new(false, "noreply");
        if (t == Ten)
            Olcekle(u, m);
        return new(true, "done");
    }

    Result Olcek(Ue? u, Bellek? m) {
        if (u != null && m != null)
            Olcekle(u, m);
        return new(true, "done");
    }

    Result Iyiles(Ue u, Bellek m) {
        bool any = false;
        foreach (var c in new[] { player, diver }) {
            var can = u.Obj(c, "AttributeSetHealth");
            any |= Doldur(u, m, can, "Health", "MaxHealth", true);
            Yaz(u, m, can, "Radiation", 0);
        }
        Doldur(u, m, u.Obj(player, "AttributeSetPlayerChar"), "Stamina", "StaminaMax");
        Doldur(u, m, u.Obj(diver, "AttributeSetOxygen"), "Oxygen", "MaxOxygen");
        return any ? new(true, "done") : new(false, "p_failed");
    }

    Result Tamir(Ue u, Bellek m) {
        if (ship == 0)
            return new(false, "dm_noboat");
        Govdeler(u, m);
        Onar(u, m);
        return new(true, "done");
    }

    // --- konum: yalnizca yaya
    Result Kaydet(Ue? u, int i) {
        if (u == null) {
            slot[i] = [0, 0, 0];
            return new(true, "p_saved");
        }
        if (mode != Yaya)
            return new(false, "dm_foot");
        var fn = u.Func(u.ClassOf(P), "K2_GetActorLocation");
        var r = CallFn(P, fn);
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        if (r == null || o < 0)
            return new(false, "p_failed");
        var v = Enumerable.Range(0, 3).Select(k => BitConverter.ToDouble(r, o + k * 8)).ToArray();
        if (v.Any(x => !double.IsFinite(x) || Math.Abs(x) > 1e8) || v.All(x => x == 0))
            return new(false, "p_failed");
        slot[i] = v;
        return new(true, "p_saved");
    }

    Result Don(Ue? u, int i) {
        if (u == null)
            return new(true, "done");
        if (mode != Yaya)
            return new(false, "dm_foot");
        if (slot[i] is not { } v)
            return new(false, "p_nopos");
        var r = Call(P, "K2_SetActorLocation", ("NewLocation", new[] { v[0], v[1], v[2] + 10 }), ("bSweep", false), ("bTeleport", true));
        return r != null ? new(true, "done") : new(false, "noreply");
    }
}
