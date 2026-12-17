namespace GameBuddy;

/// Savas: sinirsiz mermi, sarsintisiz silah, dayaniklilik, zombiler; hareket: ziplama, isinlanma
public sealed partial class Sd {
    ulong weap;
    readonly Dictionary<(ulong, ulong), int> mx = [];
    Dictionary<(ulong, ulong), byte[]> uids = [];
    readonly Dictionary<ulong, (ulong, double)> orRec = [], orJam = [];
    int oSlot = -1, oActor = -1, zRep, oItems = -1, zRC, oUid = -1, oInfo = -1, zCP, oDur = -1;
    readonly Dictionary<string, ulong> fn2 = [];

    static (ulong, ulong) Anahtar(byte[] g) => (BitConverter.ToUInt64(g, 0), BitConverter.ToUInt64(g, 8));

    // --- elde tutulan silah: yardimci bilesenin aktif slot etiketi ile RepActorsData satirlari eslestirilir (islev cagrisi yok)
    ulong Silah(Ue u, Bellek m) {
        if (oSlot < 0) {
            var st = u.Struct("S_RepActorData");
            if (st == 0)
                return 0;
            int a = u.OffPre(st, "Slot"), b = u.OffPre(st, "Actor"), z = u.Size(st);
            if (a < 0 || b < 0 || z < 16 || z > 512)
                return 0;
            (oSlot, oActor, zRep) = (a, b, z);
        }
        var ta = u.At(hlp, "ActiveWeapon");
        var ra = u.At(hlp, "RepActorsData");
        if (ta == 0 || ra == 0)
            return 0;
        ulong tag = m.Val<ulong>(ta), pt = m.Ptr(ra);
        int num = m.Val<int>(ra + 8);
        if (tag == 0 || pt == 0 || num is < 1 or > 64)
            return 0;
        var d = new byte[num * zRep];
        if (!m.Read(pt, d))
            return 0;
        for (int i = 0; i < num; i++)
            if (BitConverter.ToUInt64(d, i * zRep + oSlot) == tag) {
                var w = BitConverter.ToUInt64(d, i * zRep + oActor);
                if (Ptr(w) && u.Alive(w) && u.IsA(w, "BP_FirearmPickup_C"))
                    return weap = w;
            }
        return 0;
    }

    /// sarjor icindeki mermi yiginlari: en yuksek gorulen sayi hatirlanir, dusunce oyunun kendi islevleriyle geri yazilir
    void Mermi(Ue u, Bellek m) {
        var w = Silah(u, m);
        var mag = w == 0 ? 0 : u.Obj(w, "CurrentMag");
        var cont = u.Alive(mag) ? u.Obj(mag, "SlotContainer") : 0;
        var arr = u.Alive(cont) ? u.At(cont, "ArrayOfItems") : 0;
        if (arr == 0 || !u.Alive(jig))
            return;
        if (mx.Count > 300)
            mx.Clear();
        var g = new byte[16];
        foreach (var s in u.Array(arr, 64)) {
            var ca = u.At(s, "ItemCount");
            var ua = u.At(s, "ItemUniqueID");
            if (!u.Alive(s) || ca == 0 || ua == 0 || !m.Read(ua, g))
                continue;
            int c = m.Val<int>(ca);
            var k = Anahtar(g);
            if (c is <= 0 or > 100000 || k == (0, 0))
                continue;
            int hi = mx[k] = Math.Max(mx.GetValueOrDefault(k), c);
            var da = u.Obj(s, "JigDataAsset");
            int ms = da == 0 ? 0 : m.Val<int>(u.At(da, "MaxStack"));
            if (ms > 0)
                hi = Math.Min(hi, ms);
            if (c >= hi)
                continue;
            if (Call(s, "UpdateCount", ("NewCount", hi), ("CallOnStackChanged?", false), ("SkipIfCapContainer", true)) != null)
                Call(jig, "ServerUpdateCountByUID", ("ItemUID", (byte[])g.Clone()), ("NewCount", hi));
        }
    }

    // --- silah bileseni: sarsinti/dagilma ve tutukluk (her silahin ilk degeri saklanir, kapaninca geri yazilir)
    void Sifirla(Bellek m, ulong comp, IEnumerable<ulong> adr, Dictionary<ulong, (ulong, double)> or) {
        foreach (var a in adr) {
            if (a == 0)
                continue;
            double v = m.Val<double>(a);
            if (!double.IsFinite(v) || Math.Abs(v) > 1e6)
                continue;
            or.TryAdd(a, (comp, v));
            if (v != 0)
                m.Put(a, 0.0);
        }
    }

    void Geri(Ue u, Bellek m, Dictionary<ulong, (ulong, double)> or) {
        foreach (var (a, (o, v)) in or)
            if (u.Alive(o))
                m.Put(a, v);
        or.Clear();
    }

    void Silahlar(Ue u, Bellek m) {
        var w = Silah(u, m);
        var comp = w == 0 ? 0 : u.Obj(w, "BP_WeaponsPickupComponent");
        if (!u.Alive(comp))
            return;
        if (on[Rec]) {
            var st = u.Struct("Recoil_Struct");
            var rd = u.At(comp, "RecoilData");
            var l = new List<ulong> { u.At(comp, "ShootingSpread"), u.At(comp, "HipfireSpread") };
            if (st != 0 && rd != 0)
                foreach (var f in new[] { "RecoilHorizontal", "RecoilVertical", "HorizontalRandomDeviation", "VerticalRandomDeviation" }) {
                    int o = u.OffPre(st, f);
                    l.Add(o < 0 ? 0 : rd + (ulong)o);
                }
            Sifirla(m, comp, l, orRec);
        }
        if (on[Dur])
            Sifirla(m, comp, [u.At(comp, "FirearmMalfunctionChance")], orJam);
        if (on[Rel]) {
            Carp(m, comp, u.At(comp, "ReloadBaseSpeed"), orRel, 3);
            Carp(m, comp, u.At(comp, "ChamberBaseSpeed"), orRel, 3);
        }
    }

    // --- esya dayanikliligi: kusanilan esyalarin UID'leri oyunun GetEquipmentUID islevinden, sayilar bellekten, onarim ServerFunc_UpdateDurabilityByUID ile
    static readonly string[] Yuva = ["PrimaryWeapon", "SecondaryWeapon", "SidearmWeapon", "MeleeWeapon", "BodyArmor", "Headwear", "HeadWear", "Facewear", "Flashlight"];

    ulong Fn(Ue u, string s) {
        if (!fn2.TryGetValue(s, out var v))
            fn2[s] = v = u.FName(s);
        return v;
    }

    void Ekip(Ue u, Bellek m) {
        var fn = u.Func(u.ClassOf(hlp), "GetEquipmentUID");
        int ps = fn == 0 ? -1 : u.Param(fn, "Slot"), pv = fn == 0 ? -1 : u.Param(fn, "Value");
        if (ps < 0 || pv - ps is < 8 or > 16)
            return;
        var yeni = new Dictionary<(ulong, ulong), byte[]>();
        foreach (var y in Yuva) {
            var nm = Fn(u, "Jig.PlayerSlot." + y);
            if (nm == 0)
                continue;
            var tag = new byte[pv - ps];
            BitConverter.GetBytes(nm).CopyTo(tag, 0);
            var r = CallFn(hlp, fn, ("Slot", tag));
            if (r == null || pv + 16 > r.Length)
                continue;
            var g = r[pv..(pv + 16)];
            if (Anahtar(g) != (0, 0))
                yeni[Anahtar(g)] = g;
        }
        uids = yeni;
    }

    bool Duyap(Ue u) {
        if (oItems >= 0)
            return true;
        ulong rc = u.Struct("S_ReplicatedContainerInfo"), cp = u.Struct("ContainerPickupsInfo"), ri = u.Struct("RepItemInfo");
        if (rc == 0 || cp == 0 || ri == 0)
            return false;
        int a = u.OffPre(rc, "ContainerItems"), b = u.OffPre(cp, "UniqueServerID"), c = u.OffPre(cp, "ItemInfo"), d = u.OffPre(ri, "Durability");
        int z1 = u.Size(rc), z2 = u.Size(cp);
        if (a < 0 || b < 0 || c < 0 || d < 0 || z1 is < 16 or > 1024 || z2 is < 32 or > 2048)
            return false;
        (oItems, oUid, oInfo, oDur, zRC, zCP) = (a, b, c, d, z1, z2);
        oCnt = u.OffPre(ri, "Count");
        return true;
    }

    /// kusanilan (ya da hepsi) esyalarin dayanikliligi dusmusse tam dolu yazar; onarilan sayisi
    int Dayanim(Ue u, Bellek m, long n, bool hepsi) {
        if (!u.Alive(jig) || !Duyap(u))
            return 0;
        if (!hepsi && (uids.Count == 0 || n >= ekipT)) {
            ekipT = n + 4000;
            Ekip(u, m);
        }
        if (!hepsi && uids.Count == 0)
            return 0;
        var fn = u.Func(u.ClassOf(jig), "ServerFunc_UpdateDurabilityByUID");
        var ar = u.At(jig, "MainJigContainers");
        ulong pt = ar == 0 ? 0 : m.Ptr(ar);
        int num = ar == 0 ? 0 : m.Val<int>(ar + 8);
        if (fn == 0 || pt == 0 || num is < 1 or > 64)
            return 0;
        var cb = new byte[num * zRC];
        if (!m.Read(pt, cb))
            return 0;
        var fix = new List<(byte[], double)>();
        for (int i = 0; i < num; i++) {
            ulong ip = BitConverter.ToUInt64(cb, i * zRC + oItems);
            int ic = BitConverter.ToInt32(cb, i * zRC + oItems + 8);
            if (!Ptr(ip) || ic is < 1 or > 2000)
                continue;
            var ib = new byte[ic * zCP];
            if (!m.Read(ip, ib))
                continue;
            for (int j = 0; j < ic && fix.Count < 60; j++) {
                int b = j * zCP;
                var g = ib[(b + oUid)..(b + oUid + 16)];
                if (!hepsi && !uids.ContainsKey(Anahtar(g)))
                    continue;
                double x = BitConverter.ToDouble(ib, b + oInfo + oDur), y = BitConverter.ToDouble(ib, b + oInfo + oDur + 8);
                if (double.IsFinite(x) && double.IsFinite(y) && y > 0 && y < 1e6 && x >= 0 && x < y - 0.01 && Anahtar(g) != (0, 0))
                    fix.Add((g, y));
            }
        }
        int ok = 0;
        foreach (var (g, y) in fix)
            if (CallFn(jig, fn, ("UID", g), ("NewDurability", new[] { y, y })) != null)
                ok++;
        return ok;
    }

    long ekipT;

    // --- zombiler: ZombieCanAttack etiketi, tek vurus (can 0.01), dondurma (CustomTimeDilation)
    ulong zomP, zomName;
    int zomIdx = -1;

    void ZomGizle(Ue u, Bellek m) {
        var ta = u.At(P, "Tags");
        if (ta == 0)
            return;
        if (zomName == 0)
            zomName = u.FName("ZombieCanAttack");
        ulong d = m.Ptr(ta);
        int num = m.Val<int>(ta + 8);
        if (zomName == 0 || d == 0 || num is <= 0 or > 128)
            return;
        var b = new byte[num * 8];
        if (!m.Read(d, b))
            return;
        for (int i = 0; i < num; i++)
            if (BitConverter.ToUInt64(b, i * 8) == zomName) {
                m.Put(d + (ulong)i * 8, BitConverter.ToUInt64(b, (num - 1) * 8));
                m.Put(ta + 8, num - 1);
                zomP = P;
                zomIdx = i;
                return;
            }
    }

    void ZomGeri(Ue u, Bellek m) {
        var pw = zomP != 0 ? zomP : P;
        var ta = u.Alive(pw) ? u.At(pw, "Tags") : 0;
        if (ta == 0 || zomName == 0 || zomP == 0)
            return;
        ulong d = m.Ptr(ta);
        int num = m.Val<int>(ta + 8), cap = m.Val<int>(ta + 12);
        zomP = 0;
        if (d == 0 || num < 0 || num >= cap || num > 128)
            return;
        var b = new byte[Math.Max(8, num * 8)];
        if (num > 0 && !m.Read(d, b))
            return;
        for (int i = 0; i < num; i++)
            if (BitConverter.ToUInt64(b, i * 8) == zomName)
                return;
        // swap-remove'un tersi: o siradaki ogeyi sona tasi, etiketi eski yerine koy
        if (zomIdx >= 0 && zomIdx < num) {
            m.Put(d + (ulong)num * 8, BitConverter.ToUInt64(b, zomIdx * 8));
            m.Put(d + (ulong)zomIdx * 8, zomName);
        } else
            m.Put(d + (ulong)num * 8, zomName);
        m.Put(ta + 8, num + 1);
        zomIdx = -1;
    }

    readonly Dictionary<ulong, (ulong, double)> orH = [], orT = [];
    long zT;

    void Zombiler(Ue u, Bellek m, long n) {
        if (n < zT)
            return;
        zT = n + 600;
        foreach (var z in u.Actors("BP_MasterZombie_C").Take(600)) {
            if (!u.Alive(z))
                continue;
            var dead = u.At(z, "IsDead?");
            if (dead != 0 && m.Val<byte>(dead) != 0)
                continue;
            if (on[One]) {
                var dc = u.Obj(z, "DamageComponent");
                var a = u.At(dc, "CurrentHealth");
                double v = a == 0 ? 0 : m.Val<double>(a);
                if (v > 0.02 && v < 1e7) {
                    orH.TryAdd(a, (dc, v));
                    m.Put(a, 0.01);
                }
            }
            if (on[Frz]) {
                var a = u.At(z, "CustomTimeDilation");
                float v = a == 0 ? 0 : m.Val<float>(a);
                if (v > 0.1f && v < 100) {
                    orT.TryAdd(a, (z, v));
                    m.Put(a, 0.02f);
                }
            }
        }
    }

    void ZombiGeri(Ue u, Bellek m, int i) {
        if (i == One) {
            foreach (var (a, (o, v)) in orH)
                if (u.Alive(o) && m.Val<double>(a) is > 0 and < 0.05)
                    m.Put(a, v);
            orH.Clear();
        } else {
            foreach (var (a, (o, v)) in orT)
                if (u.Alive(o) && m.Val<float>(a) < 0.1f)
                    m.Put(a, (float)v);
            orT.Clear();
        }
    }

    // --- ziplama: oyun kirik kemikte JumpZVelocity'yi kendisi yazar; ilk degeri izleyip carpariz
    int jumpMul = 100;
    double jbase, jlastv;

    void Ziplama(Ue u, Bellek m) {
        var a = u.At(u.Obj(P, "CharacterMovement"), "JumpZVelocity");
        if (a == 0)
            return;
        float cur = m.Val<float>(a);
        if (!float.IsFinite(cur) || cur <= 0 || cur > 1e5)
            return;
        if (jlastv == 0 || Math.Abs(cur - jlastv) > 0.5)
            jbase = cur;
        double tg = jbase * jumpMul / 100.0;
        if (Math.Abs(cur - tg) > 0.5)
            m.Put(a, (float)tg);
        jlastv = jumpMul == 100 ? 0 : tg;
    }

    // --- konum: uc kayit, oyuncu ve diger aktorler icin K2_GetActorLocation / K2_SetActorLocation
    readonly double[]?[] slot = new double[]?[3];
    ulong slotW;

    bool Vec(Ue u, ulong a, string f, out double[] v) {
        v = [];
        var fn = u.Func(u.ClassOf(a), f);
        var r = CallFn(a, fn);
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        bool d = u.Size(u.Class("Vector")) == 24;
        if (r == null || o < 0 || o + (d ? 24 : 12) > r.Length)
            return false;
        v = Enumerable.Range(0, 3).Select(i => d ? BitConverter.ToDouble(r, o + i * 8) : BitConverter.ToSingle(r, o + i * 4)).ToArray();
        return v.All(x => double.IsFinite(x) && Math.Abs(x) < 1e8) && v.Any(x => x != 0);
    }

    bool Mov(Ue u, ulong a, double[] v) {
        bool d = u.Size(u.Class("Vector")) == 24;
        object p = d ? (object)v : v.SelectMany(x => BitConverter.GetBytes((float)x)).ToArray();
        return Call(a, "K2_SetActorLocation", ("NewLocation", p), ("bSweep", false), ("bTeleport", true)) != null;
    }

    ulong Yakin(Ue u, string cls, double[] me) {
        ulong best = 0;
        double bd = double.MaxValue;
        foreach (var a in u.Actors(cls).Where(u.Alive).Take(40))
            if (Vec(u, a, "K2_GetActorLocation", out var v)) {
                double d = Math.Pow(v[0] - me[0], 2) + Math.Pow(v[1] - me[1], 2) + Math.Pow(v[2] - me[2], 2);
                if (d < bd) {
                    bd = d;
                    best = a;
                }
            }
        return best;
    }

    Result Isinla(Ue u, int a) {
        if (inCar)
            return new(false, "s_incar");
        if (!Vec(u, P, "K2_GetActorLocation", out var me))
            return new(false, "p_failed");
        if (a == 3) {
            var v = Yakin(u, "BP_VehicleMaster_C", me);
            return v == 0 ? new(false, "s_nocar") : Mov(u, v, [me[0] + 400, me[1], me[2] + 120]) ? new(true, "done") : new(false, "noreply");
        }
        var t = Yakin(u, a switch { 0 => "BP_EnterSafeZone_C", 1 => "BP_TraderMaster_C", _ => "BP_VehicleMaster_C" }, me);
        if (t == 0)
            return new(false, a == 2 ? "s_nocar" : "s_nothere");
        if (!Vec(u, t, "K2_GetActorLocation", out var l))
            return new(false, "p_failed");
        return Mov(u, P, [l[0], l[1], l[2] + (a == 2 ? 300 : 150)]) ? new(true, "done") : new(false, "noreply");
    }

    Result Cevir(Ue u) {
        var v = car != 0 ? car : Vec(u, P, "K2_GetActorLocation", out var me) ? Yakin(u, "BP_VehicleMaster_C", me) : 0;
        var fn = v == 0 ? 0 : u.Func(u.ClassOf(v), "K2_GetActorRotation");
        var r = v == 0 ? null : CallFn(v, fn);
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        bool d = u.Size(u.Class("Rotator")) == 24;
        if (v == 0)
            return new(false, "s_nocar");
        if (r == null || o < 0)
            return new(false, "noreply");
        double yaw = d ? BitConverter.ToDouble(r, o + 8) : BitConverter.ToSingle(r, o + 4);
        object rot = d ? (object)new[] { 0.0, yaw, 0.0 } : new[] { 0f, (float)yaw, 0f }.SelectMany(BitConverter.GetBytes).ToArray();
        return Call(v, "K2_SetActorRotation", ("NewRotation", rot), ("bTeleportPhysics", true)) != null ? new(true, "done") : new(false, "noreply");
    }

    Result Isaret(Ue u) {
        if (inCar)
            return new(false, "s_incar");
        var t = u.Actors("BP_PlayerMarker_C").FirstOrDefault(u.Alive);
        if (t == 0)
            return new(false, "s_nomark");
        if (!Vec(u, t, "K2_GetActorLocation", out var l))
            return new(false, "p_failed");
        return Mov(u, P, [l[0], l[1], l[2] + 200]) ? new(true, "done") : new(false, "noreply");
    }
}
