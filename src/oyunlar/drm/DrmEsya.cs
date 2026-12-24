namespace GameBuddy;

/// Para, esya ve gelistirme kaynagi. Esya yalnizca oyuncunun ya da teknenin AC_Inventory bilesenine eklenir;
/// sonuc GetItemCount ile once/sonra sayilarak dogrulanir.
public sealed partial class Drm {
    const string Para = "IDA_Money";
    readonly Dictionary<string, ulong> assets = [];
    readonly List<ulong> kaynaklar = [];
    long tAsset, tMoney;

    /// adiyla esya veri varligi: once oyunun esya listesi, sonra yuklu nesneler (en cok 20 sn'de bir yeniden)
    ulong Asset(Ue u, Bellek m, string ad) {
        if (assets.TryGetValue(ad, out var o) && u.Alive(o) && u.NameOf(o) == ad)
            return o;
        long n = Environment.TickCount64;
        if (n < tAsset)
            return 0;
        tAsset = n + 20000;
        var list = u.At(u.Instance("DrdConfigsSubsystem"), "ItemDataAssets");
        if (list != 0)
            foreach (var a in u.Array(list, 2000))
                assets[u.NameOf(a)] = a;
        if (!assets.ContainsKey(ad))
            foreach (var (k, v) in u.Named("DA_CoreItem"))
                assets[k] = v;
        return assets.TryGetValue(ad, out o) && u.Alive(o) ? o : 0;
    }

    /// envanterdeki adet; okunamazsa -1
    int Say(Ue u, ulong inv, ulong da) {
        if (inv == 0)
            return -1;
        var fn = u.Func(u.ClassOf(inv), "GetItemCount");
        var r = CallFn(inv, fn, ("ItemAsset", da));
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        return r == null || o < 0 ? -1 : BitConverter.ToInt32(r, o);
    }

    void ParaOku(Ue u, Bellek m) {
        long n = Environment.TickCount64;
        if (n < tMoney)
            return;
        tMoney = n + 2000;
        var da = Asset(u, m, Para);
        int a = da == 0 ? -1 : Say(u, playerInv, da), b = da == 0 ? -1 : Say(u, shipInv, da);
        money = a < 0 && b < 0 ? -1 : Math.Max(0, a) + Math.Max(0, b);
    }

    /// bilesen hala o aktorun mu
    static bool Sahibi(Ue u, Bellek m, ulong inv, ulong actor) =>
        actor != 0 && u.Alive(inv) && u.Alive(actor) && m.Ptr(inv + 0x20) == actor;

    /// hedef sirasi: oyuncu; esya yalnizca teknedeyse once tekne
    List<ulong> Hedefler(Ue u, Bellek m, ulong da) {
        var r = new List<ulong>();
        if (Sahibi(u, m, playerInv, player))
            r.Add(playerInv);
        if (Sahibi(u, m, shipInv, ship))
            r.Add(shipInv);
        if (r.Count == 2 && Say(u, playerInv, da) <= 0 && Say(u, shipInv, da) > 0)
            r.Reverse();
        return r;
    }

    /// en cok yigin boyunca parcalar halinde ekler; artan adedi dondurur (-1 = oyun cevap vermedi)
    int Ekle(Ue u, Bellek m, ulong inv, ulong da, int istenen) {
        var at = u.At(da, "MaxStack");
        int yigin = Math.Max(1, at == 0 ? 1 : m.Val<int>(at));
        int once = Say(u, inv, da), simdi = once;
        if (once < 0)
            return -1;
        for (int i = 0; i < 40 && simdi - once < istenen; i++) {
            if (!u.Alive(inv) || !u.Alive(da))
                break;
            var r = Call(inv, "TryAddNewItemByDataAsset", ("ItemAsset", da), ("Count", Math.Min(yigin, istenen - (simdi - once))),
                ("DestinationComponent", inv), ("CallItemAdded", true), ("SkipStacking", false), ("ContainerIndex", -1), ("TileIndex", -1));
            if (r == null)
                break;
            int yeni = Say(u, inv, da);
            if (yeni <= simdi)
                break;
            simdi = yeni;
        }
        return simdi - once;
    }

    /// (eklenen, eklemeden onceki adet)
    (int Eklenen, int Once) Ver(Ue u, Bellek m, ulong da, int n) {
        foreach (var inv in Hedefler(u, m, da)) {
            int once = Say(u, inv, da);
            int k = Ekle(u, m, inv, da, n);
            if (k > 0)
                return (k, once);
            if (k < 0)
                break;
        }
        return (0, 0);
    }

    Result ParaVer(Ue u, Bellek m, int a) {
        var da = Asset(u, m, Para);
        if (da == 0)
            return new(false, "p_failed");
        var (k, once) = Ver(u, m, da, a);
        tMoney = 0;
        return k > 0 ? new(true, "changed", once, once + k) : new(false, "p_failed");
    }

    Result EsyaVer(Ue u, Bellek m, int a) {
        var e = E.Get(a, out int n);
        if (e == null)
            return new(false, "bad");
        var da = Asset(u, m, e.Kod);
        if (da == 0)
            return new(false, "p_failed");
        var (k, _) = Ver(u, m, da, n);
        return k > 0 ? new(true, "given", 0, k) : new(false, "p_failed");
    }

    // --- gelistirme kaynaklari: turler dugumlerin istedigi etiketlerden okunur
    void KaynakBul(Ue u, Bellek m) {
        if (kaynaklar.Count > 0)
            return;
        var liste = u.Func(u.ClassOf(tree), "GetImprovementNodes");
        var dugum = u.Func(u.ClassOf(tree), "GetImprovementNode");
        int harita = u.Off("DrdImprovementNode", "RequiredResources");
        var r = CallFn(tree, liste);
        int o = liste == 0 ? -1 : u.Param(liste, "ReturnValue");
        int d = dugum == 0 ? -1 : u.Param(dugum, "ReturnValue");
        if (r == null || o < 0 || d < 0 || harita < 0)
            return;
        ulong data = BitConverter.ToUInt64(r, o);
        int n = BitConverter.ToInt32(r, o + 8);
        if (data == 0 || n is <= 0 or > 500)
            return;
        for (int i = 0; i < n && i < 200; i++) {
            var x = CallFn(tree, dugum, ("NodeId", m.Val<ulong>(data + (ulong)(i * 8))));
            if (x == null)
                break;
            int at = d + harita;
            if (at + 12 > x.Length)
                break;
            Etiketler(u, m, BitConverter.ToUInt64(x, at), BitConverter.ToInt32(x, at + 8));
        }
    }

    /// TMap<GameplayTag, float> anahtarlari (eleman 20 bayt)
    void Etiketler(Ue u, Bellek m, ulong data, int n) {
        if (data == 0 || n is <= 0 or > 32)
            return;
        for (int i = 0; i < n; i++) {
            ulong tag = m.Val<ulong>(data + (ulong)(i * 20));
            var ad = u.Name((uint)tag);
            if (tag != 0 && ad.Length > 0 && ad != "None" && !kaynaklar.Contains(tag))
                kaynaklar.Add(tag);
        }
    }

    int Kaynak(Ue u, ulong tag) {
        var fn = u.Func(u.ClassOf(tree), "GetImprovementResourceValue");
        var r = CallFn(tree, fn, ("InType", tag));
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        return r == null || o < 0 ? -1 : BitConverter.ToInt32(r, o);
    }

    Result Gelistirme(Ue u, Bellek m, int a) {
        if (!u.Alive(tree))
            return new(false, "dm_noimp");
        KaynakBul(u, m);
        if (kaynaklar.Count == 0)
            return new(false, "dm_noimp");
        int ok = 0;
        foreach (var tag in kaynaklar) {
            int once = Kaynak(u, tag);
            if (Call(tree, "AddImprovementResources", ("InType", tag), ("InValue", a)) != null && Kaynak(u, tag) > once)
                ok++;
        }
        return ok > 0 ? new(true, "given", 0, a) : new(false, "p_failed");
    }
}
