namespace GameBuddy;

/// Yem, balik ve sans bolumu: ilk degerler Yedek'te tutulur, kapatinca bit bit geri yazilir.
public sealed partial class Htf {
    const int GBite = 1, GKeep = 2, GRare = 3, GShiny = 4, GGod = 5, GHiz = 6, GTekne = 7;

    /// girdi: yemin agirlik listesindeki ItemInfoWeight nesneleri; balik: o girdi boss olmayan bir balik mi (ilk gorulunce belirlenir)
    sealed record Yem(ulong[] Girdi, bool[] Balik);

    readonly Dictionary<ulong, Yem> yemler = [];
    readonly Yedek yd = new();
    readonly HashSet<ulong> yaratik = [];
    ulong[] yaratikSinif = [];

    /// yem listeleri: GameInfo._allBaits ile ornekteki _defaultBaits dizisi, nesne adresine gore tekil
    List<ulong> YemListesi(Bellek m) {
        var s = new List<ulong>();
        var gorulen = new HashSet<ulong>();
        void Ekle(ulong b) {
            if (b != 0 && Y!.Sag(b) && gorulen.Add(b))
                s.Add(b);
        }
        foreach (var b in Y!.Liste(Y.Tekil("GameInfo", ad: "_allBaits")))
            Ekle(b);
        var gi = Y.Tekil("GameInfo", ad: "_instance");
        var dizi = Y.Sag(gi) ? m.Ptr(gi + O("GameInfo", "_defaultBaits")) : 0;
        int n = dizi == 0 ? 0 : m.Val<int>(dizi + 0x18);
        var ham = new byte[n is > 0 and <= 256 ? n * 8 : 0];
        if (ham.Length > 0 && m.Read(dizi + 0x20, ham))
            for (int i = 0; i < n; i++)
                Ekle(BitConverter.ToUInt64(ham, i * 8));
        return s;
    }

    /// yaratik (Creature ve soyundan gelenler) tanimi: _allCreatures'taki nesneler ya da sinifi Creature soyundan olanlar
    void YaratikHazirla(Bellek m) {
        yaratik.Clear();
        foreach (var c in Y!.Liste(Y.Tekil("GameInfo", ad: "_allCreatures")))
            yaratik.Add(c);
        yaratikSinif = [.. new[] { "Creature", "Fish", "Bird", "Crab", "Albatross", "AttackingFish", "BowheadWhale", "Manta", "Piranha",
            "Pufferfish", "RunningFish", "Spidercrab" }.Select(x => Y.Sinif(x)).Where(x => x != 0)];
    }

    bool BalikMi(Bellek m, ulong girdi) {
        var f = m.Ptr(girdi + O("ItemInfoWeight", "fishable"));
        var it = Y!.Sag(f) ? m.Ptr(f + O("Fishable", "_itemToSpawn")) : 0;
        if (!Y.Sag(it))
            return false;
        bool yar = yaratik.Contains(it) || yaratikSinif.Contains(m.Ptr(m.Ptr(it)));
        return yar && m.Val<int>(it + O("Creature", "_bossType")) == 0;
    }

    /// yemin girdilerini ilk gorulunce (ya da liste degisince) ogrenir
    Yem YemBilgi(Bellek m, ulong b, ref bool hazir) {
        var e = Y!.Liste(m.Ptr(b + O("BaitInfo", "_itemWeights")));
        if (yemler.TryGetValue(b, out var y) && y.Girdi.SequenceEqual(e))
            return y;
        if (!hazir) {
            YaratikHazirla(m);
            hazir = true;
        }
        return yemler[b] = new(e, [.. e.Select(x => BalikMi(m, x))]);
    }

    /// yakalama suresi, bekleme ve yem kaybi ayarlari ile nadir balik seviyesi; kapali olanlar geri alinir
    bool Balik(Bellek m) {
        bool bite = on[2], keep = on[3];
        if (!bite && !keep && rare == 0) {
            yd.Geri(m, Canli, GBite);
            yd.Geri(m, Canli, GKeep);
            yd.Geri(m, Canli, GRare);
            return true;
        }
        var liste = YemListesi(m);
        if (liste.Count == 0)
            return false;
        yd.Ele(Canli);
        bool hazir = false;
        foreach (var b in liste) {
            if (bite)
                Hizli(m, b);
            if (keep)
                yd.Ayarla(m, GKeep, b, b + O("BaitInfo", "_lostOnBaitChance"), 4, 0);
            if (rare > 0)
                Nadir(m, b, YemBilgi(m, b, ref hazir));
        }
        if (!bite)
            yd.Geri(m, Canli, GBite);
        if (!keep)
            yd.Geri(m, Canli, GKeep);
        if (rare == 0)
            yd.Geri(m, Canli, GRare);
        return true;
    }

    /// balik hemen vurur: 0.3-0.6 sn, makara cevirmek gerekmez
    void Hizli(Bellek m, ulong b) {
        var t = b + O("BaitInfo", "_catchTimeMinMax");
        yd.Ayarla(m, GBite, b, t, 4, BitConverter.SingleToUInt32Bits(0.3f));
        yd.Ayarla(m, GBite, b, t + 4, 4, BitConverter.SingleToUInt32Bits(0.6f));
        yd.Ayarla(m, GBite, b, b + O("BaitInfo", "_requireReelingToCatch"), 1, 0);
    }

    /// agirliklar her seferinde saklanan ilk degerlerden hesaplanir, yazilan degerlerden degil
    void Nadir(Bellek m, ulong b, Yem y) {
        var adres = y.Girdi.Select(x => x + O("ItemInfoWeight", "_weight")).ToArray();
        var ilk = adres.Select(a => BitConverter.UInt32BitsToSingle(yd.Ilk(m, GRare, b, a, 4))).ToArray();
        var yeni = BalikHesap.Seviye(ilk, y.Balik, rare);
        for (int i = 0; i < adres.Length; i++)
            yd.Ayarla(m, GRare, b, adres[i], 4, BitConverter.SingleToUInt32Bits(yeni[i]));
    }

    /// yerel oyuncunun her sans yukseltmesinde yuzdesi 100; oyun 10 + bu sayi kadar yuzdeyle parlak yaratik yapar
    bool Sansli(Bellek m, bool ac) {
        if (!ac) {
            yd.Geri(m, Canli, GShiny);
            return true;
        }
        var dizi = m.Ptr(inv + O("PlayerInventory", "_wishboneUpgrades"));
        int n = dizi == 0 ? 0 : m.Val<int>(dizi + 0x18);
        if (n is <= 0 or > 64)
            return false;
        for (int i = 0; i < n; i++) {
            var u = m.Ptr(dizi + 0x20 + (ulong)(i * 8));
            if (u != 0)
                yd.Ayarla(m, GShiny, inv, u + O("WishboneUpgrade", "_shinyCreatureChance"), 4, 100);
        }
        return true;
    }
}

/// Degistirdigimiz alanlarin ilk degerini ve en son yazdigimizi tutar. Ilk deger yalnizca alani ilk gorunce ya da baskasi degistirmisse alinir;
/// uygularken yazdigimiz deger ilk deger sayilmaz. Geri alirken ilk deger bit bit yazilir.
sealed class Yedek {
    readonly record struct Kayit(int Grup, ulong Sahip, int W, uint Ilk, uint Yazilan);

    readonly Dictionary<ulong, Kayit> d = [];

    public bool Bos => d.Count == 0;

    static uint Oku(Bellek m, ulong a, int w) => w == 1 ? m.Val<byte>(a) : m.Val<uint>(a);

    static bool Yaz(Bellek m, ulong a, int w, uint v) => w == 1 ? m.Put(a, (byte)v) : m.Put(a, v);

    /// alanin bizden onceki degeri (w: 1 ya da 4 bayt); sahip = alani tasiyan nesne (0 = duragan)
    public uint Ilk(Bellek m, int grup, ulong sahip, ulong adr, int w) {
        uint simdi = Oku(m, adr, w);
        if (!d.TryGetValue(adr, out var k) || simdi != k.Ilk && simdi != k.Yazilan)
            d[adr] = k = new(grup, sahip, w, simdi, simdi);
        return k.Ilk;
    }

    public bool Ayarla(Bellek m, int grup, ulong sahip, ulong adr, int w, uint hedef) {
        Ilk(m, grup, sahip, adr, w);
        if (Oku(m, adr, w) != hedef && !Yaz(m, adr, w, hedef))
            return false;
        d[adr] = d[adr] with {
            Yazilan = hedef
        };
        return true;
    }

    /// grup (-1 = hepsi) ilk degerlerine doner; deger baskasi tarafindan degistirilmisse ya da nesne olduyse dokunulmaz
    public void Geri(Bellek m, Func<ulong, bool> canli, int grup = -1) {
        foreach (var (a, k) in d.ToArray()) {
            if (grup >= 0 && k.Grup != grup)
                continue;
            if (canli(k.Sahip) && Oku(m, a, k.W) == k.Yazilan)
                Yaz(m, a, k.W, k.Ilk);
            d.Remove(a);
        }
    }

    /// sahibi olmus (yok edilmis) nesnelerin kayitlarini atar
    public void Ele(Func<ulong, bool> canli) {
        foreach (var (a, k) in d.ToArray())
            if (!canli(k.Sahip))
                d.Remove(a);
    }

    public void Temizle() => d.Clear();
}
