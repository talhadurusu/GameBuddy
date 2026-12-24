namespace GameBuddy;

/// Anahtarlar: acik kaldikca uygulananlar ve kapaninca geri yazilanlar
public sealed partial class Qz {
    const int NoTurnDays = 999;

    // ilk degerler nesne basina bir kez saklanir
    readonly Dictionary<ulong, bool> autoOrig = [];
    readonly Dictionary<ulong, int> daysOrig = [];
    readonly Dictionary<ulong, float> coolOrig = [];
    readonly Dictionary<ulong, int> abilityMost = [];
    long godT, resT, markT, autoT, ammT, baseT, dataT;

    protected override void Hold(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u) {
            if (!u.Alive(flow) || u.World != world)
                return;
            if (!u.Alive(P))
                P = 0;
            Dilate(m);
            HoldGame(u, m);
        }
    }

    static bool Due(ref long t, int ms) {
        long n = Environment.TickCount64;
        if (n < t)
            return false;
        t = n + ms;
        return true;
    }

    protected override void HoldGame(Ue u, Bellek m) {
        if (on[God] && Due(ref godT, 250))
            Heal();
        if (on[Res] && Due(ref resT, 2000))
            FillSupplies(u);
        if (on[Mark] && Due(ref markT, 1000))
            MarkAll(u);
        if (on[Auto] && Due(ref autoT, 1000))
            HoldAuto(u, m);
        if (on[Amm] && Due(ref ammT, 200))
            HoldAmmo(u, m);
        if (on[BaseHp] && Due(ref baseT, 300))
            HoldBase(u, m);
        if (Due(ref dataT, 1000)) {
            if (on[Turn])
                HoldTurn(u, m);
            if (on[Shock])
                HoldShock(u, m);
        }
        if (on[Las])
            HoldLaser(u, m);
    }

    /// can tam degilse oyunun AddHealth'i ile tamamlar; olu karaktere dokunmaz.
    /// SetMaxHealth kullanilmaz: en yuksek cani kalici degistirir. Tek vurusluk olumu engellemez.
    bool Heal() {
        var u = U!;
        var health = u.Obj(P, "HealthComponent");
        if (!u.Alive(health) || RetByte(P, "IsDead") != 0)
            return false;
        int cur = RetInt(P, "GetHealth"), max = ReadInt(u, M!, health, "MaxHealth");
        if (cur <= 0 || max is <= 0 or > 1000000)
            return false;
        return cur >= max || Call(health, "AddHealth", ("InHealth", max - cur)) != null;
    }

    void HoldAuto(Ue u, Bellek m) {
        var a = u.At(gameFlow, "bAutoInspection");
        if (a == 0)
            return;
        bool cur = m.Val<byte>(a) != 0;
        autoOrig.TryAdd(gameFlow, cur);
        if (!cur)
            Call(gameFlow, "SetAutoInspection", ("bInAutoInspection", true));
    }

    void HoldAmmo(Ue u, Bellek m) {
        foreach (var pawn in defensePawns.Where(u.Alive)) {
            var weapons = u.At(pawn, "Weapons");
            foreach (var w in weapons == 0 ? [] : u.Array(weapons, 32)) {
                var data = u.Obj(w, "WeaponData");
                var ammo = u.At(w, "CurrentAmmo");
                if (!u.Alive(w) || !u.Alive(data) || ammo == 0)
                    continue;
                int cap = ReadInt(u, m, data, "MagazineCapacity"), cur = m.Val<int>(ammo);
                if (cap is > 0 and < 100000 && cur >= 0 && cur < cap)
                    m.Put(ammo, cap);
            }
            var abilities = u.At(pawn, "Abilities");
            foreach (var b in abilities == 0 ? [] : u.Array(abilities, 32)) {
                var left = u.At(b, "Remainder");
                if (!u.Alive(b) || left == 0)
                    continue;
                int cur = m.Val<int>(left);
                if (cur is < 0 or > 10000)
                    continue;
                int most = abilityMost[b] = Math.Max(cur, abilityMost.GetValueOrDefault(b));
                if (cur < most)
                    m.Put(left, most);
            }
        }
    }

    /// yikilmis (HP 0) parcaya dokunulmaz
    void HoldBase(Ue u, Bellek m) {
        foreach (var o in protections.Where(u.Alive)) {
            var hpA = u.At(o, "HP");
            var maxA = u.At(o, "MaxHP");
            if (hpA == 0 || maxA == 0)
                continue;
            float cur = m.Val<float>(hpA), max = m.Val<float>(maxA);
            if (cur > 0 && max is > 0 and < 1e7f && cur < max)
                m.Put(hpA, max);
        }
    }

    ulong QuarantineData(Ue u) {
        var d = u.Obj(quarantine, "QuarantineDataAsset");
        return u.Alive(d) ? d : 0;
    }

    void HoldTurn(Ue u, Bellek m) {
        var d = QuarantineData(u);
        var a = u.At(d, "DaysToBecomeZombie");
        if (a == 0)
            return;
        int cur = m.Val<int>(a);
        if (cur == NoTurnDays || cur is < 0 or > 100000)
            return;
        daysOrig.TryAdd(d, cur);
        m.Put(a, NoTurnDays);
    }

    void HoldShock(Ue u, Bellek m) {
        foreach (var d in shockData.Where(u.Alive)) {
            var a = u.At(d, "Cooldown");
            if (a == 0)
                continue;
            float cur = m.Val<float>(a);
            if (!(cur > 0 && cur < 10000))
                continue;
            coolOrig.TryAdd(d, cur);
            m.Put(a, 0f);
        }
    }

    bool LaserPawn(Ue u) => u.Pawn is var p && p != 0 && u.IsA(p, "QzPawnLaser");

    void HoldLaser(Ue u, Bellek m) {
        if (!LaserPawn(u))
            return;
        var p = u.Pawn;
        var cur = u.At(p, "Stamina");
        var max = u.At(p, "StaminaMax");
        if (cur == 0 || max == 0)
            return;
        float c = m.Val<float>(cur), x = m.Val<float>(max);
        if (x is > 0 and < 1e6f && c < x)
            m.Put(cur, x);
    }

    void RestoreAuto(Ue u) {
        foreach (var (o, v) in autoOrig)
            if (u.Alive(o))
                Call(o, "SetAutoInspection", ("bInAutoInspection", v));
        autoOrig.Clear();
    }

    void RestoreTurn(Ue u, Bellek m) {
        foreach (var (o, v) in daysOrig)
            if (u.Alive(o) && u.At(o, "DaysToBecomeZombie") is > 0 and var a)
                m.Put(a, v);
        daysOrig.Clear();
    }

    void RestoreShock(Ue u, Bellek m) {
        foreach (var (o, v) in coolOrig)
            if (u.Alive(o) && u.At(o, "Cooldown") is > 0 and var a)
                m.Put(a, v);
        coolOrig.Clear();
    }

    /// kayittan cikinca ve kapanirken: degistirdigimiz her seyi geri yazar
    void Restore(Ue u, Bellek m) {
        RestoreAuto(u);
        RestoreTurn(u, m);
        RestoreShock(u, m);
        abilityMost.Clear();
    }

    protected override void Release(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u) {
            Restore(u, m);
            if (u.Alive(flow)) {
                if (!u.Alive(P))
                    P = 0;
                base.Release(m);
            }
        }
    }
}
