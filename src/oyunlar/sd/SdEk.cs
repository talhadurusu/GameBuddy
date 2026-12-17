namespace GameBuddy;

/// Ek hileler: ucus, tasima siniri, hizli sarjor, insan dusmanlar, zombi temizligi, beceri agaci, uretim, tuccar, olaylar, gun uzunlugu
public sealed partial class Sd {
    const int Hone = 12, Rel = 13, Fly = 14, Wei = 15, Cft = 16, Trd = 17;
    static readonly string[] Insan = ["BP_MasterBandit_C", "BP_MasterScavenger_C", "BP_MasterCoyoteSoldier_C"];
    static readonly string[] Beceriler = ["CombatRoll", "CriticalHitter", "Deathbringer", "DemolitionExpert", "Distraction", "HarvestMaster", "HealthRegen", "Huntsman", "Lockpick", "NightCreature", "Parkour"];
    const string BeceriYol = "/Game/Blueprints/SkillTree/Skills/";

    readonly Dictionary<ulong, (ulong, int)> orHum = [];
    readonly Dictionary<ulong, (ulong, double)> orRel = [], orW = [], orTr = [];
    readonly Dictionary<string, ulong> skills = [];
    DateTime skillT;
    long tH, tW, tCf, tTr, tDay, tThr;
    List<ulong> istasyon = [], tuccar = [];
    long listT;
    int dayMul = 100;
    double dayO, nightO;
    ulong dayOwner;

    /// aktorun dunya konumu: RootComponent.RelativeLocation (islev cagrisi yok)
    bool Pos(Ue u, Bellek m, ulong a, out double[] v) {
        v = [];
        var r = u.Obj(a, "RootComponent");
        var l = r == 0 ? 0 : u.At(r, "RelativeLocation");
        bool d = u.Size(u.Class("Vector")) == 24;
        var b = new byte[d ? 24 : 12];
        if (l == 0 || !m.Read(l, b))
            return false;
        v = Enumerable.Range(0, 3).Select(i => d ? BitConverter.ToDouble(b, i * 8) : BitConverter.ToSingle(b, i * 4)).ToArray();
        return v.All(x => double.IsFinite(x) && Math.Abs(x) < 1e8);
    }

    void Ek(Ue u, Bellek m, long n) {
        if (on[Hone] && n >= tH) {
            tH = n + 600;
            foreach (var cls in Insan)
                foreach (var h in u.Actors(cls).Take(200)) {
                    var c = u.Alive(h) ? u.Obj(h, "BP_AIComponent") : 0;
                    var a = c == 0 ? 0 : u.At(c, "Health");
                    int v = a == 0 ? 0 : m.Val<int>(a);
                    if (v > 1 && v < 1000000) {
                        orHum.TryAdd(a, (c, v));
                        m.Put(a, 1);
                    }
                }
        }
        if (on[Wei] && n >= tW) {
            tW = n + 6000;
            foreach (var d in u.Named("JigsawItem_DataAsset_C").Values.Concat(u.Named("JSIContainer_C").Values))
                if (u.Alive(d)) {
                    var a = u.At(d, "MaxWeight");
                    double v = a == 0 ? 0 : m.Val<double>(a);
                    if (double.IsFinite(v) && v > 0 && v < 1e9) {
                        orW.TryAdd(a, (d, v));
                        m.Put(a, 0.0);
                    }
                }
        }
        if ((on[Cft] || on[Trd]) && n >= listT) {
            listT = n + 4000;
            istasyon = u.Actors("BP_CraftingStation_C").Concat(u.Actors("BP_CookingStation_C")).Where(u.Alive).Take(100).ToList();
            tuccar = u.Actors("BP_TraderMaster_C").Where(u.Alive).Take(50).ToList();
        }
        if (on[Cft] && n >= tCf) {
            tCf = n + 500;
            foreach (var s in istasyon) {
                var arr = u.At(u.Obj(s, "BP_JigMultiplayer"), "PendingCraftingTimers");
                ulong pt = arr == 0 ? 0 : m.Ptr(arr);
                int num = arr == 0 ? 0 : m.Val<int>(arr + 8);
                for (int i = 0; pt != 0 && i < num && i < 64; i++) {
                    var a = pt + (ulong)i * 8;
                    if (m.Val<double>(a) is > 1 and < 1e7)
                        m.Put(a, 0.5);
                }
            }
        }
        if (on[Trd] && n >= tTr) {
            tTr = n + 1000;
            foreach (var t in tuccar) {
                var c = u.Obj(t, "BP_JigMultiplayer");
                var a = c == 0 ? 0 : u.At(c, "VendorCurrentCurrencyAmount");
                double v = a == 0 ? 0 : m.Val<double>(a);
                if (double.IsFinite(v) && v >= 0 && v < 90000) {
                    orTr.TryAdd(a, (c, v));
                    m.Put(a, 99999.0);
                }
            }
        }
        if (dayMul != 100 && n >= tDay)
            Gun(u, m, n);
    }

    /// gun/gece uzunlugu sky aktorunun kendi alanlarinda; ilk degerler saklanir
    void Gun(Ue u, Bellek m, long n) {
        tDay = n + 2000;
        if (!u.Alive(sky))
            return;
        var d = u.At(sky, "Day Length");
        var g = u.At(sky, "Night Length");
        if (d == 0 || g == 0)
            return;
        if (dayOwner != sky) {
            dayOwner = sky;
            dayO = m.Val<double>(d);
            nightO = m.Val<double>(g);
        }
        if (!(dayO > 0 && nightO > 0 && dayO < 1e6 && nightO < 1e6))
            return;
        double a = dayO * 100 / dayMul, b = nightO * 100 / dayMul;
        if (Math.Abs(m.Val<double>(d) - a) > 1e-6)
            m.Put(d, a);
        if (Math.Abs(m.Val<double>(g) - b) > 1e-6)
            m.Put(g, b);
    }

    void GunGeri(Ue u, Bellek m) {
        if (u.Alive(sky) && dayOwner == sky && dayO > 0) {
            m.Put(u.At(sky, "Day Length"), dayO);
            m.Put(u.At(sky, "Night Length"), nightO);
        }
        dayOwner = 0;
    }

    void EkGeri(Ue u, Bellek m, int i) {
        switch (i) {
            case Hone:
                foreach (var (a, (o, v)) in orHum)
                    if (u.Alive(o) && m.Val<int>(a) == 1)
                        m.Put(a, v);
                orHum.Clear();
                break;
            case Rel:
                Geri(u, m, orRel);
                break;
            case Fly:
                if (u.Alive(P))
                    Call(P, "Event_NoClip", ("NewValue", false));
                break;
            case Wei:
                Geri(u, m, orW);
                break;
            case Trd:
                Geri(u, m, orTr);
                break;
        }
    }

    /// bellekte dusen yigini (el bombasi, ok) en yuksek gorulen sayiya geri getirir
    void Atar(Ue u, Bellek m) {
        if (!u.Alive(jig) || !Duyap(u) || oCnt < 0)
            return;
        var nm = Fn(u, "Jig.PlayerSlot.Throwable");
        var fn = nm == 0 ? 0 : u.Func(u.ClassOf(hlp), "GetEquipmentUID");
        int ps = fn == 0 ? -1 : u.Param(fn, "Slot"), pv = fn == 0 ? -1 : u.Param(fn, "Value");
        if (ps < 0 || pv - ps is < 8 or > 16)
            return;
        var tag = new byte[pv - ps];
        BitConverter.GetBytes(nm).CopyTo(tag, 0);
        var r = CallFn(hlp, fn, ("Slot", tag));
        if (r == null || pv + 16 > r.Length)
            return;
        var g = r[pv..(pv + 16)];
        var k = Anahtar(g);
        if (k == (0, 0))
            return;
        var ar = u.At(jig, "MainJigContainers");
        ulong pt = ar == 0 ? 0 : m.Ptr(ar);
        int num = ar == 0 ? 0 : m.Val<int>(ar + 8);
        if (pt == 0 || num is < 1 or > 64)
            return;
        var cb = new byte[num * zRC];
        if (!m.Read(pt, cb))
            return;
        for (int i = 0; i < num; i++) {
            ulong ip = BitConverter.ToUInt64(cb, i * zRC + oItems);
            int ic = BitConverter.ToInt32(cb, i * zRC + oItems + 8);
            var ib = Ptr(ip) && ic is >= 1 and <= 2000 ? new byte[ic * zCP] : null;
            if (ib == null || !m.Read(ip, ib))
                continue;
            for (int j = 0; j < ic; j++) {
                int b = j * zCP;
                if (Anahtar(ib[(b + oUid)..(b + oUid + 16)]) != k)
                    continue;
                int c = BitConverter.ToInt32(ib, b + oInfo + oCnt);
                int hi = mx[k] = Math.Max(mx.GetValueOrDefault(k), c);
                if (c > 0 && c < hi && Call(jig, "ServerUpdateCountByUID", ("ItemUID", g), ("NewCount", hi)) != null)
                    Call(jig, "ClientUpdateCount", ("ItemUID", g), ("NewCount", hi), ("RemoveIf0", false));
                return;
            }
        }
    }

    int oCnt = -1;

    static void Carp(Bellek m, ulong comp, ulong a, Dictionary<ulong, (ulong, double)> or, double f) {
        if (a == 0)
            return;
        double v = m.Val<double>(a);
        if (double.IsFinite(v) && v > 0 && v < 100 && or.TryAdd(a, (comp, v)))
            m.Put(a, v * f);
    }

    /// cantadaki sarjorler: icindeki mermi yigini kapasiteden azsa kalani ekler (sunucu verisi + UI bildirimi)
    int Sarjor(Ue u, Bellek m) {
        if (!u.Alive(jig) || !Duyap(u))
            return 0;
        ulong rc = u.Struct("ContainerPickupsInfo"), ri = u.Struct("RepItemInfo");
        int oMom = rc == 0 ? -1 : u.OffPre(rc, "ContainerMotherID"), oId = ri == 0 ? -1 : u.OffPre(ri, "ItemID"), oC = ri == 0 ? -1 : u.OffPre(ri, "Count");
        ulong tAm = Fn(u, "Jig.ItemType.Ammunition"), tAt = Fn(u, "Jig.ItemType.WeaponAttachment");
        if (oMom < 0 || oId < 0 || oC < 0 || tAm == 0 || tAt == 0)
            return 0;
        var ar = u.At(jig, "MainJigContainers");
        ulong pt = ar == 0 ? 0 : m.Ptr(ar);
        int num = ar == 0 ? 0 : m.Val<int>(ar + 8);
        if (pt == 0 || num is < 1 or > 64)
            return 0;
        var cb = new byte[num * zRC];
        if (!m.Read(pt, cb))
            return 0;
        var items = new List<(byte[] Uid, byte[] Mom, ulong Da, int Cnt)>();
        for (int i = 0; i < num; i++) {
            ulong ip = BitConverter.ToUInt64(cb, i * zRC + oItems);
            int ic = BitConverter.ToInt32(cb, i * zRC + oItems + 8);
            var ib = Ptr(ip) && ic is >= 1 and <= 2000 ? new byte[ic * zCP] : null;
            if (ib == null || !m.Read(ip, ib))
                continue;
            for (int j = 0; j < ic; j++) {
                int b = j * zCP;
                items.Add((ib[(b + oUid)..(b + oUid + 16)], ib[(b + oMom)..(b + oMom + 16)], BitConverter.ToUInt64(ib, b + oInfo + oId), BitConverter.ToInt32(ib, b + oInfo + oC)));
            }
        }
        int dolan = 0;
        foreach (var g in items.Where(x => Ptr(x.Da) && u.Alive(x.Da) && m.Val<ulong>(u.At(x.Da, "ItemType")) == tAm).GroupBy(x => Anahtar(x.Mom))) {
            var mag = items.FirstOrDefault(x => Anahtar(x.Uid) == g.Key);
            if (mag.Uid == null || !u.Alive(mag.Da) || m.Val<ulong>(u.At(mag.Da, "ItemType")) != tAt)
                continue;
            int cap = m.Val<int>(u.At(mag.Da, "ContainerCapacity")), top = g.Sum(x => x.Cnt);
            var en = g.OrderByDescending(x => x.Cnt).First();
            int ms = Math.Max(1, m_(u, en.Da)), yeni = Math.Min(ms, en.Cnt + cap - top);
            if (cap is <= 0 or > 1000 || top >= cap || yeni <= en.Cnt)
                continue;
            if (Call(jig, "ServerUpdateCountByUID", ("ItemUID", en.Uid), ("NewCount", yeni)) != null) {
                Call(jig, "ClientUpdateCount", ("ItemUID", en.Uid), ("NewCount", yeni), ("RemoveIf0", false));
                dolan++;
            }
        }
        return dolan;
    }

    /// yakindaki zombileri oyunun kendi hasar olayiyla oldurur (DamageComponent.DamageTaken; oyuncu oldurmesiyle ayni yol)
    int ZombiOldur(Ue u, Bellek m) {
        if (!Pos(u, m, P, out var me))
            return 0;
        var yak = new List<(double, ulong)>();
        foreach (var z in u.Actors("BP_MasterZombie_C").Take(800)) {
            var dead = u.Alive(z) ? u.At(z, "IsDead?") : 0;
            if (dead == 0 || m.Val<byte>(dead) != 0 || !Pos(u, m, z, out var v))
                continue;
            double d = Math.Sqrt(Math.Pow(v[0] - me[0], 2) + Math.Pow(v[1] - me[1], 2) + Math.Pow(v[2] - me[2], 2));
            if (d <= 5000)
                yak.Add((d, z));
        }
        int k = 0;
        foreach (var (_, z) in yak.OrderBy(x => x.Item1).Take(40)) {
            var dc = u.Obj(z, "DamageComponent");
            if (dc != 0 && Call(dc, "DamageTaken", ("DmgAmount", 1e6), ("DmgType", 0UL), ("DmgCauser", P)) != null)
                k++;
        }
        return k;
    }

    /// beceri agacindaki 11 becerinin hepsi: once puan ver, sonra oyunun TryToUnlockTechnology islevi (2 tur: on kosul sirasi bilinmiyor)
    int Beceri(Ue u, Bellek m) {
        var l = new List<ulong>();
        foreach (var b in Beceriler) {
            var a = Asset(u, skills, ref skillT, "BP_SkillTreeAsset_C", BeceriYol, "Skill_" + b);
            if (a != 0)
                l.Add(a);
        }
        int cost = l.Sum(a => Math.Max(0, m.Val<int>(u.At(a, "Cost"))));
        var sp = u.At(tech, "SkillPoints");
        for (int i = sp == 0 ? cost : Math.Max(0, cost - m.Val<int>(sp)); i > 0 && i < 100; i--)
            Call(tech, "Add Skill Points");
        for (int t = 0; t < 2; t++)
            foreach (var a in l)
                Call(tech, "TryToUnlockTechnology", ("Technology", a));
        return l.Count;
    }

    Result Olay(Ue u, string op, int a) {
        var ev = u.Actors("BP_EventManager_C").FirstOrDefault();
        if (ev == 0)
            return new(false, "s_noevent");
        return (op == "sdair" ? Call(ev, "AirdropSpawn") : Call(ev, "SetBloodMoon", ("BloodMoon?", a == 0))) != null ? new(true, "done") : new(false, "noreply");
    }

    Result Dikey(Ue u, int a) {
        if (inCar)
            return new(false, "s_incar");
        if (!Vec(u, P, "K2_GetActorLocation", out var me))
            return new(false, "p_failed");
        return Mov(u, P, [me[0], me[1], me[2] + (a == 0 ? 500 : -500)]) ? new(true, "done") : new(false, "noreply");
    }
}
