namespace GameBuddy;

/// Sahnedeki ve bellekteki nesneler: us, savunma, alt sistemler, veri dosyalari, kaynak listesi
public sealed partial class Qz {
    record Supply(ulong Tag, int Count, int Limit);

    // Exec is parcaciginden de okunur: listeler yerinde degistirilmez, yenisiyle degistirilir
    List<ulong> defensePawns = [], protections = [], zones = [], shockData = [];
    DateTime shockT;

    void ForgetObjects() {
        defensePawns = [];
        protections = [];
        zones = [];
        shockData = [];
        shockT = default;
        low = 0;
    }

    /// aktor listesi iki saniyede bir tek geciste taranir
    void FindActors(Ue u, DateTime now) {
        if (now < actorT)
            return;
        actorT = now.AddSeconds(2);
        List<ulong> pawns = [], walls = [], areas = [];
        ulong manager = 0;
        var kinds = new Dictionary<ulong, int>();
        foreach (var a in u.Actors()) {
            var c = u.ClassOf(a);
            if (!kinds.TryGetValue(c, out var k))
                kinds[c] = k = u.IsA(a, "QzBaseManager") ? 1
                    : u.IsA(a, "QzDefensePawn") ? 2
                    : u.IsA(a, "QzDefenseProtectionBase") ? 3
                    : u.IsA(a, "QzBaseZone") ? 4
                    : 0;
            if (k == 1)
                manager = a;
            else if (k == 2)
                pawns.Add(a);
            else if (k == 3)
                walls.Add(a);
            else if (k == 4)
                areas.Add(a);
        }
        (defensePawns, protections, zones, baseManager) = (pawns, walls, areas, manager);
    }

    /// alt sistem: oyun ornegine ya da dunyaya bagli olabilir, ikisine de bakilir
    ulong Subsystem(Ue u, string cls) =>
        u.Named(cls).Values.FirstOrDefault(o => u.Alive(o) && M!.Ptr(o + 0x20) is var outer && (outer == u.World || outer == u.Game));

    void FindSubsystems(Ue u, DateTime now) {
        if (!u.Alive(energy) && now >= energyT) {
            energyT = now.AddSeconds(5);
            energy = Subsystem(u, "QzEnergySubsystem");
        }
        if (!u.Alive(research) && now >= researchT) {
            researchT = now.AddSeconds(5);
            research = Subsystem(u, "QzResearchPointsSubsystem");
        }
    }

    void FindShockData(Ue u, DateTime now) {
        if (shockData.Any(u.Alive) || now < shockT)
            return;
        shockT = now.AddSeconds(10);
        shockData = [.. u.Named("QzElectroshockDataAsset").Values];
    }

    /// kaynak etiketleri: QzBaseManager.AllResourceTypes; bossa StorageComponent.Resources anahtarlari
    List<ulong> SupplyTags(Ue u, Bellek m) {
        var tags = new List<ulong>();
        var a = u.At(baseManager, "AllResourceTypes");
        if (a != 0) {
            var data = m.Ptr(a);
            int n = m.Val<int>(a + 8);
            for (int i = 0; data != 0 && i < n && n <= 64; i++)
                tags.Add(m.Val<ulong>(data + (ulong)i * 8));
        }
        return tags.Count > 0 ? tags : MapKeys(u, m, u.At(u.Obj(baseManager, "StorageComponent"), "Resources"));
    }

    /// TMap'in dolu ogelerinin anahtarlari: oge = {etiket, QzBaseResource, iki int}; dolu olanlar bit dizisinde
    static List<ulong> MapKeys(Ue u, Bellek m, ulong map) {
        var keys = new List<ulong>();
        var st = u.Class("QzBaseResource");
        if (map == 0 || st == 0)
            return keys;
        var data = m.Ptr(map);
        int n = m.Val<int>(map + 8), stride = ((8 + u.Size(st) + 3) & ~3) + 8;
        var bits = m.Ptr(map + 0x20);
        if (bits == 0)
            bits = map + 0x10;
        for (int i = 0; data != 0 && i < n && n <= 64; i++)
            if ((m.Val<uint>(bits + (ulong)(i / 32 * 4)) >> (i % 32) & 1) != 0)
                keys.Add(m.Val<ulong>(data + (ulong)(i * stride)));
        return keys;
    }

    /// her kaynagin sayisi ve siniri (QzBaseManager.GetResourceData)
    List<Supply> Supplies(Ue u) {
        var r = new List<Supply>();
        var st = u.Class("QzBaseResource");
        int count = u.Off(st, "Count"), limit = u.Off(st, "Limit");
        if (!u.Alive(baseManager) || count < 0 || limit < 0)
            return r;
        foreach (var tag in SupplyTags(u, M!))
            if (tag != 0 && Ret(baseManager, "GetResourceData", out var off, ("ResourceTag", tag)) is { } b)
                r.Add(new(tag, BitConverter.ToInt32(b, off + count), BitConverter.ToInt32(b, off + limit)));
        return r;
    }

    /// siniri altindaki kaynaklari sinira tamamlar; kac kaynak dolduruldu
    int FillSupplies(Ue u) {
        int n = 0;
        foreach (var s in Supplies(u))
            if (s.Limit is > 0 and < 1000000 && s.Count < s.Limit
                && Call(baseManager, "SetResourceCount", ("ResourceTag", s.Tag), ("Count", s.Limit)) != null)
                n++;
        return n;
    }
}
