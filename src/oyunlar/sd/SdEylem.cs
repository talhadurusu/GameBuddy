namespace GameBuddy;

/// Anlik eylemler: tecrube, seviye, beceri, esya, arac, dunya, konum
public sealed partial class Sd {
    bool Seviye(Ue u, Bellek m) {
        var l = u.At(lev, "CurrentLevel");
        var cap = u.At(lev, "LevelCap");
        var buf = u.At(lev, "BufferXP");
        var mxp = u.At(lev, "CurrentMaxXP");
        if (l == 0 || cap == 0 || buf == 0 || mxp == 0 || m.Val<int>(l) >= m.Val<int>(cap))
            return false;
        // dogal seviye atlamada tampon en az o seviyenin XP'sine esittir; LevelUp artan XP'yi buna gore hesaplar
        double x = m.Val<double>(mxp);
        if (!double.IsFinite(x) || x <= 0 || x > 1e7)
            return false;
        m.Put(buf, x);
        return Call(lev, "LevelUp") != null;
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            t1 = t2 = t3 = t4 = t5 = t6 = t7 = t8 = zT = 0;
            if (f)
                return new(true, "done");
            if (a == 0) {
                Off(u!, m!, t);
                return new(true, "done");
            }
            if (t == Gd)
                Cure(u!, m!);
            if (t == Fly && inCar)
                return new(false, "s_incar");
            if (t == Fly && Call(P, "Event_NoClip", ("NewValue", true)) == null)
                return new(false, "noreply");
            if (t == Tim) {
                var an = u!.At(sky, "Animate Time of Day");
                if (!u.Alive(sky) || an == 0)
                    return new(false, "noreply");
                if (animOrig < 0)
                    animOrig = m!.Val<byte>(an);
                m!.Put(an, (byte)0);
            }
            return new(true, "done");
        }
        switch (op) {
            case "sdspeed":
                return new(SetSpeed(m, a), "done");
            case "sdgame":
                return new(SetGame(m, a), "done");
            case "sdjump":
                jumpMul = a;
                if (!f)
                    Ziplama(u!, m!);
                return new(true, "done");
            case "sdsave":
                if (f) {
                    slot[a] = [0, 0, 0];
                    return new(true, "p_saved");
                }
                if (inCar)
                    return new(false, "s_incar");
                if (!Vec(u!, P, "K2_GetActorLocation", out var me))
                    return new(false, "p_failed");
                slot[a] = me;
                slotW = u!.World;
                return new(true, "p_saved");
            case "sdgo":
                if (f)
                    return new(true, "done");
                if (inCar)
                    return new(false, "s_incar");
                if (slot[a] == null || u!.World != slotW)
                    return new(false, "p_nopos");
                return Mov(u, P, [slot[a]![0], slot[a]![1], slot[a]![2] + 10]) ? new(true, "done") : new(false, "noreply");
            case "sdday":
                dayMul = a;
                if (!f && a == 100)
                    GunGeri(u!, m!);
                else if (!f)
                    tDay = 0;
                return new(true, "done");
            case "sdtp":
                return f ? new(true, "done") : a == 4 ? Isaret(u!) : Isinla(u!, a);
        }
        if (f)
            return op switch {
                "sditem" or "sdmon" => new(true, "given", 0, a % 1000),
                "sdkit" => new(true, "s_kit", 5, 1),
                "sdxp" or "sdskp" => new(true, "s_added", 0, a),
                "sdrepair" or "sdmags" or "sdkillz" or "sdskills" => new(true, op == "sdrepair" ? "s_fixed" : op == "sdmags" ? "s_filled" : op == "sdkillz" ? "s_killed" : "s_skills", 0, 3),
                _ => new(true, "done")
            };
        var uu = u!;
        var mm = m!;
        switch (op) {
            case "sdheal":
                Heal(uu, mm);
                return new(true, "done");
            case "sdcur":
                return Cure(uu, mm) ? new(true, "done") : new(true, "s_clean");
            case "sdxp":
                return lev != 0 && Call(lev, "AddXP", ("XP", (double)a), ("LevelUp?", false)) != null ? new(true, "s_added", 0, a) : new(false, "noreply");
            case "sdlvl":
            case "sdlvmax": {
                    int n = 0, w = op == "sdlvl" ? a : 80;
                    while (n < w && Seviye(uu, mm))
                        n++;
                    return n > 0 ? new(true, "s_added", 0, n) : new(false, "s_cap");
                }
            case "sdskp": {
                    int n = 0;
                    for (int i = 0; i < a && tech != 0 && Call(tech, "Add Skill Points") != null; i++)
                        n++;
                    return n > 0 ? new(true, "s_added", 0, n) : new(false, "noreply");
                }
            case "sdpas": {
                    int n = 0;
                    for (int i = 0; i < Pas.Length; i++)
                        if ((a >= Pas.Length || a == i) && pasc != 0 && Call(pasc, "AddXP_" + Pas[i], ("Float", 1000.0)) != null)
                            n++;
                    return n > 0 ? new(true, "done") : new(false, "noreply");
                }
            case "sditem":
            case "sdmon":
            case "sdkit":
                return Esya(uu, op, a);
            case "sdrepair": {
                    int n = Dayanim(uu, mm, Environment.TickCount64, true);
                    return new(true, "s_fixed", 0, n);
                }
            case "sdveh": {
                    if (car == 0)
                        return new(false, "s_nocar");
                    var vh = uu.Obj(car, "VehicleHealthComponent");
                    var fu = uu.Obj(car, "FuelComponent");
                    bool ok = Call(vh, "AddHealth", ("HealthPercent", D(uu, mm, vh, "MaxHealth"))) != null;
                    ok &= Call(fu, "AddFuel", ("FuelPercent", 1.0)) != null;
                    return ok ? new(true, "done") : new(false, "noreply");
                }
            case "sdflip":
                return Cevir(uu);
            case "sdup":
                return Dikey(uu, a);
            case "sdkillz":
                return new(true, "s_killed", 0, ZombiOldur(uu, mm));
            case "sdmags":
                return new(true, "s_filled", 0, Sarjor(uu, mm));
            case "sdskills": {
                    int n = tech == 0 ? 0 : Beceri(uu, mm);
                    return n > 0 ? new(true, "s_skills", 0, n) : new(false, "s_noitem");
                }
            case "sdair":
            case "sdmoon":
                return Olay(uu, op, a);
            case "sdhour": {
                    var ta = uu.At(sky, "Time of Day");
                    if (!uu.Alive(sky) || ta == 0)
                        return new(false, "noreply");
                    mm.Put(ta, a * 100.0);
                    var ra = uu.At(sky, "Replicated Time of Day");
                    if (ra != 0)
                        mm.Put(ra, a * 100.0);
                    return new(true, "done");
                }
            case "sdwea": {
                    var wa = uu.Actors("Ultra_Dynamic_Weather_C").FirstOrDefault();
                    if (wa == 0)
                        return new(false, "s_noweather");
                    var pr = Asset(uu, presets, ref preT, "UDS_Weather_Settings_C", HavaYol, Hava[a]);
                    if (pr == 0)
                        return new(false, "s_noitem");
                    return Call(wa, "Change Weather", ("New Weather Type", pr), ("Time To Transition To New Weather (Seconds)", 5.0)) != null
                        ? new(true, "done")
                        : new(false, "noreply");
                }
        }
        return new(false, "bad");
    }
}
