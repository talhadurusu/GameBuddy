namespace GameBuddy;

/// Nesne bulma ve kayit durumu. Aktor taramasi en cok saniyede bir; bulunanlar canlilik denetimiyle saklanir.
public sealed partial class Drm {
    ulong player, diver, ship, playerInv, shipInv, tree, dunya, pds, levelDunya;
    readonly List<ulong> sectors = [], rods = [];
    bool menuTag;
    long tScan, tRod, tPds, tTag;

    void DunyaSifirla() {
        player = diver = ship = playerInv = shipInv = tree = dunya = 0;
        sectors.Clear();
        rods.Clear();
        tScan = tRod = 0;
        asil.Clear();
        Array.Clear(slot);
    }

    /// kayit yuklu mu: ana menu etiketi degil; alt sistem bulunamazsa yalnizca karakter sinifina bakilir
    bool KayitYuklu(Ue u, Bellek m) {
        long n = Environment.TickCount64;
        if (!u.Alive(pds)) {
            pds = 0;
            if (n >= tPds) {
                tPds = n + 3000;
                pds = u.Named("DrdPersistentDataSubsystem").Values.FirstOrDefault();
            }
        }
        if (pds == 0)
            return true;
        // etiket yalnizca dunya degisince sorulur (islev cagrisi)
        if (u.World != levelDunya && n >= tTag) {
            tTag = n + 1000;
            menuTag = false;
            var main = u.At(pds, "MainMenuLevelTag");
            var fn = u.Func(u.ClassOf(pds), "GetCurrentLevelTag");
            var r = CallFn(pds, fn);
            int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
            if (main != 0 && r != null && o >= 0) {
                ulong ana = m.Val<ulong>(main);
                menuTag = ana != 0 && BitConverter.ToUInt64(r, o) == ana;
                levelDunya = u.World;
            }
        }
        // yeni oyunda ilk kayda kadar veri bos olabilir: o zaman bolum etiketinin menu olmadigi kesinlesmeli
        var saved = u.At(pds, "CurrentSavedData");
        bool veri = saved == 0 || m.Ptr(saved) != 0;
        return !menuTag && (veri || u.World == levelDunya);
    }

    void Bul(Ue u, Bellek m, ulong p) {
        long n = Environment.TickCount64;
        if (!u.Alive(player))
            player = 0;
        if (!u.Alive(diver))
            diver = 0;
        if (!u.Alive(ship))
            ship = 0;
        if (mode == Yaya)
            player = p;
        if (mode == Dumen)
            ship = p;
        if (mode == Dalis)
            diver = p;
        if (n >= tScan) {
            tScan = n + 1000;
            Tara(u);
            Govde(u, m);
            playerInv = Envanter(u, m, player);
            shipInv = Envanter(u, m, ship);
            tree = u.Instance("DrdImprovementTreeSubsystem");
        }
        if (!u.Alive(playerInv))
            playerInv = 0;
        if (!u.Alive(shipInv))
            shipInv = 0;
        sectors.RemoveAll(s => !u.Alive(s));
        Oltalar(u, m, n);
    }

    /// eksik karakterleri tek aktor gecisinde bulur
    void Tara(Ue u) {
        if (player != 0 && diver != 0 && ship != 0)
            return;
        var tur = new Dictionary<ulong, int>();
        foreach (var a in u.Actors()) {
            var c = u.ClassOf(a);
            if (!tur.TryGetValue(c, out var t))
                tur[c] = t = Mod(u, a);
            if (t == Yaya && player == 0)
                player = a;
            else if (t == Dalis && diver == 0)
                diver = a;
            else if (t == Dumen && ship == 0)
                ship = a;
        }
    }

    /// TMap degerleri: eleman boyu ve degerin eleman icindeki yeri
    static IEnumerable<ulong> MapDegerleri(Bellek m, ulong map, int boy, int yer) {
        if (map == 0)
            yield break;
        var d = m.Ptr(map);
        int n = m.Val<int>(map + 8);
        if (d == 0 || n is <= 0 or > 256)
            yield break;
        for (int i = 0; i < n; i++)
            yield return m.Ptr(d + (ulong)(i * boy + yer));
    }

    /// teknenin govde bolumleri (Sectors haritasi: anahtar bayt, deger isaretci)
    void Govde(Ue u, Bellek m) {
        sectors.Clear();
        if (ship == 0)
            return;
        foreach (var s in MapDegerleri(m, u.At(ship, "Sectors"), 24, 8))
            if (u.Alive(s) && u.IsA(s, "DrdShipSector"))
                sectors.Add(s);
    }

    List<ulong> Moduller(Ue u, Bellek m) {
        var c = u.Obj(ship, "ModulesController");
        return MapDegerleri(m, u.At(c, "ActiveModules"), 24, 8).Where(x => u.Alive(x) && u.IsA(x, "DrdShipModuleBase")).ToList();
    }

    /// olta nitelik kumesi: oyuncunun yetenek bileseninde; yoksa (anahtar acikken) butun nesnelerde aranir
    void Oltalar(Ue u, Bellek m, long n) {
        rods.RemoveAll(r => !u.Alive(r));
        if (n < tRod)
            return;
        tRod = n + 1000;
        var a = u.At(u.Obj(player, "AbilitySystemComponent"), "SpawnedAttributes");
        if (a != 0)
            foreach (var s in u.Array(a, 200))
                if (!rods.Contains(s) && u.Alive(s) && u.IsA(s, "DrdAttributeSetFishingRod"))
                    rods.Add(s);
        if (rods.Count == 0 && on[Ten]) {
            tRod = n + 3000;
            rods.AddRange(u.Named("DrdAttributeSetFishingRod").Values);
        }
    }

    /// aktorun AC_Inventory bileseni; sahibi o aktor degilse kullanilmaz
    ulong Envanter(Ue u, Bellek m, ulong actor) {
        var cls = u.Class("AC_Inventory");
        if (actor == 0 || cls == 0)
            return 0;
        var eski = actor == player ? playerInv : shipInv;
        if (u.Alive(eski) && m.Ptr(eski + 0x20) == actor)
            return eski;
        var fn = u.Func(u.ClassOf(actor), "GetComponentByClass");
        var r = CallFn(actor, fn, ("ComponentClass", cls));
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        if (r == null || o < 0)
            return 0;
        var inv = BitConverter.ToUInt64(r, o);
        return u.Alive(inv) && u.IsA(inv, "AC_Inventory") && m.Ptr(inv + 0x20) == actor ? inv : 0;
    }
}
