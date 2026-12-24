namespace GameBuddy;

/// How to Fish (Unity Mono, cevrimdisi ve co-op). Yalnizca tek kiside ya da odanin sahibi sensen calisir; baskasinin odasinda her sey kapanir.
/// Oyuna dosya yazmaz, alan ve islevleri adiyla bulur. Yem ve balik bolumu HtfBalik.cs'de.
public sealed partial class Htf : BellekPaket {
    public override string Id => "htf";
    public override string Title => "How to Fish";
    public override string[] Procs => ["How to Fish"];
    public override string Exe => "How to Fish.exe";
    // oyun steamapps\common\How to Fish\How to Fish\How to Fish.exe: Pack.Find kok\klasor\Exe diye birlestirir, ic ice klasor tek giris olur
    public override string[] Folders => [@"How to Fish\How to Fish", "How to Fish"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69]; // 1-7 anahtarlar, 8 para, 9 iyiles
    protected override string[] Tog => ["fgod", "ffood", "fbite", "fkeep", "fshiny", "famm", "fone"];

    protected override Dictionary<string, (int, int)> Adds {
        get;
    } = new() {
        ["fcash"] = (1, 1000000),
        ["feuro"] = (1, 10000),
        ["fbait"] = (1, 20),
        ["fheal"] = (0, 0),
        ["frare"] = (0, 3),
        ["fspeed"] = (100, 300),
        ["fboat"] = (100, 300)
    };

    protected override int HoldMs => 100;

    protected override bool Ok(string op, int a) =>
        op switch {
            "fspeed" => a is 100 or 125 or 150 or 200 or 300,
            "fboat" => a is 100 or 150 or 200 or 300,
            _ => true
        };

    const string Fn = "FishNet.Runtime", Fiz = "UnityEngine.PhysicsModule", Ag = "FishNet.Object.NetworkBehaviour";
    const long ParaSiniri = 2_000_000_000; // AddMoney tasma korumasi yapmaz

    static string Bf(string s) => "<" + s + ">k__BackingField";

    /// oyunda bulunmasi gereken alanlar; Find hepsini dener, eksigi Yerler'de gorunur
    static readonly (string C, string F)[] Alanlar = [
        ("Player", "LocalPlayer"), ("Player", "_inventory"), ("Player", "_playerVitals"), ("Player", "_movement"),
        ("Player", "_playerDying"), ("PlayerDying", Bf("IsDead")),
        ("MoneyManager", "Instance"), ("MoneyManager", Bf("Money")), ("MoneyManager", Bf("Euro")),
        ("PlayerVitals", "_prevHealth"), ("PlayerVitals", "_prevFullness"), ("PlayerVitals", "_prevPoison"),
        ("PlayerVitals", "_prevFire"), ("PlayerVitals", "_syncedPoison"), ("PlayerVitals", "_syncedFire"),
        ("PlayerManager", Bf("InGodMode")), ("PlayerMovement", "_walkSpeed"), ("PlayerMovement", "_sprintSpeed"),
        ("PlayerInventory", Bf("SyncedCurItem")), ("PlayerInventory", "_wishboneUpgrades"),
        ("WishboneUpgrade", "_shinyCreatureChance"), ("Item", "_weapon"), ("Weapon", Bf("Ammo")), ("Weapon", "_attachments"),
        ("ServerSettings", "Instance"), ("BoatManager", Bf("Boat")), ("Boat", "_motors"), ("Boat", "_maxVelocity"),
        ("Boat", Bf("HiddenPhysicsRig")), ("BoatMotor", Bf("Force")),
        ("GameInfo", "_instance"), ("GameInfo", "_defaultBaits"), ("GameInfo", "_allBaits"), ("GameInfo", "_allCreatures"),
        ("BaitInfo", "_itemWeights"), ("BaitInfo", "_catchTimeMinMax"), ("BaitInfo", "_requireReelingToCatch"),
        ("BaitInfo", "_lostOnBaitChance"), ("ItemInfoWeight", "fishable"), ("ItemInfoWeight", "_weight"),
        ("Fishable", "_itemToSpawn"), ("Creature", "_bossType")
    ];

    static readonly (string C, string F, int N, string L)[] Islevler = [
        (Ag, "get_IsServerInitialized", 0, Fn), ("PlayerVitals", "Heal", 1, ""), ("PlayerVitals", "RestoreFullness", 1, ""),
        ("MoneyManager", "AddMoney", 3, ""), ("PlayerInventory", "get_CurBait", 0, ""), ("PlayerInventory", "ServerBoughtBait", 1, ""),
        ("ServerSettings", "get_OneShotEnabled", 0, ""), ("ServerSettings", "ToggleOneShot", 0, ""),
        ("Attachments", "get_AmmoPerMag", 0, ""), ("UnityEngine.Rigidbody", "set_maxLinearVelocity", 1, Fiz)
    ];

    readonly Cagri K = new();
    readonly object st = new(); // Read, Hold, Do ve Birak ayni durumu kullanir
    Yon? Y;
    int pid, hp, food, cash, euro, bait;
    int speed = 100, boat = 100, rare;
    bool sahip, olu;
    ulong lp, mm, inv, vit, mov, dyn; // yerel oyuncunun parcalari
    string bekle = "menu";
    protected override string Bekleyen => bekle;
    DateTime sonra, yavas;

    int A(string c, string f) => Y!.Alan(c, f);
    ulong O(string c, string f) => (ulong)A(c, f);
    ulong Stat(string c, string f) => Y!.Statik(c, f);
    bool Canli(ulong o) => o == 0 || Y!.Sag(o);

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (pid != Pid || Y == null) {
            K.Dispose();
            pid = Pid;
            Y = new(m, K, pid);
            lock (st)
                Sifirla();
        }
        if (!Y.Ac() || Y.Sinif("Player") == 0) {
            detail = Y.Err;
            return "calibrating";
        }
        if (Eksik().Count > 0) {
            detail = Y.Err;
            return "unknown";
        }
        detail = "";
        return null;
    }

    /// yeni surec: onceki surecin nesneleri ve ilk degerleri artik gecersiz
    void Sifirla() {
        speed = boat = 100;
        rare = 0;
        lp = mm = inv = vit = mov = dyn = 0;
        yd.Temizle();
        yemler.Clear();
        yaratik.Clear();
        yaratikSinif = [];
        rig = 0;
        oneIlk = null;
        sarjorW = 0;
    }

    List<string> Eksik() {
        var b = new List<string>();
        foreach (var (c, f) in Alanlar)
            if (A(c, f) < 0)
                b.Add(c + "." + f);
        foreach (var (c, f, n, l) in Islevler)
            if (Y!.Metot(c, f, n, l == "" ? "Assembly-CSharp" : l) == 0)
                b.Add(f);
        return b;
    }

    protected override bool Read(Bellek m) {
        if (DateTime.Now < sonra)
            return ready;
        sonra = DateTime.Now.AddMilliseconds(300);
        lock (st)
            return Oku(m);
    }

    bool Oku(Bellek m) {
        lp = Y!.Tekil("Player", ad: "LocalPlayer");
        mm = Y.Tekil("MoneyManager", ad: "Instance");
        if (!Y.Sag(lp) || !Y.Sag(mm)) {
            bekle = "menu";
            return false;
        }
        inv = m.Ptr(lp + O("Player", "_inventory"));
        vit = m.Ptr(lp + O("Player", "_playerVitals"));
        mov = m.Ptr(lp + O("Player", "_movement"));
        dyn = m.Ptr(lp + O("Player", "_playerDying"));
        if (!Y.Sag(inv) || !Y.Sag(vit) || !Y.Sag(mov)) {
            bekle = "menu";
            return false;
        }
        var r = Y.Calis(new Yon.Is(Y.Metot(Ag, "get_IsServerInitialized", 0, Fn), mm),
            new(Y.Metot("PlayerInventory", "get_CurBait", 0), inv));
        if (r == null)
            return false;
        sahip = r[0].Hata == 0 && (Y.Deger(r[0].R) & 255) != 0;
        bait = r[1].Hata == 0 ? Y.Deger(r[1].R) & 255 : 0;
        cash = m.Val<int>(Stat("MoneyManager", Bf("Money")));
        euro = m.Val<int>(Stat("MoneyManager", Bf("Euro")));
        hp = m.Val<int>(vit + O("PlayerVitals", "_prevHealth"));
        food = m.Val<int>(vit + O("PlayerVitals", "_prevFullness"));
        olu = Olu(m);
        if (!sahip) {
            bekle = "guest";
            if (Acik) {
                Birak(m);
                Array.Clear(on);
            }
            return false;
        }
        Yavas(m);
        return true;
    }

    /// acik bir hile ya da geri alinmamis bir deger var mi
    bool Acik => on.Any(x => x) || rare > 0 || speed != 100 || boat != 100 || !yd.Bos || oneIlk != null || rig != 0;

    bool Olu(Bellek m) => m.Val<int>(vit + O("PlayerVitals", "_prevHealth")) <= 0
        || dyn != 0 && m.Val<byte>(dyn + O("PlayerDying", Bf("IsDead"))) != 0;

    /// saniyede bir: yeni dogan nesnelere (yeni oyuncu, yeni tekne, sonradan yuklenen yem) ayarlari yeniden uygular
    void Yavas(Bellek m) {
        if (DateTime.Now < yavas)
            return;
        yavas = DateTime.Now.AddSeconds(1);
        if (Acik)
            Uygula(m);
    }

    void Uygula(Bellek m) {
        yd.Ele(Canli);
        God(m, on[0]);
        Hiz(m);
        Balik(m);
        Sansli(m, on[4]);
        Tekne(m);
        Tek(m, on[6]);
    }

    protected override void Hold(Bellek m) {
        if (!ready || !sahip)
            return;
        lock (st) {
            if (!Y!.Sag(lp) || !Y.Sag(vit))
                return;
            if (on[1])
                Tok(m);
            if (on[5])
                Mermi(m);
        }
    }

    /// aclik dolu kalir, zehir ve yanma temizlenir
    void Tok(Bellek m) {
        var l = new List<Yon.Is>();
        if (m.Val<int>(vit + O("PlayerVitals", "_prevFullness")) < 100)
            l.Add(new(Y!.Metot("PlayerVitals", "RestoreFullness", 1), vit, Yon.B(100)));
        if (m.Val<int>(vit + O("PlayerVitals", "_prevPoison")) > 0)
            l.Add(SyncSifir(m, "_syncedPoison"));
        if (m.Val<int>(vit + O("PlayerVitals", "_prevFire")) > 0)
            l.Add(SyncSifir(m, "_syncedFire"));
        if (l.Count > 0)
            Y!.Yap([.. l]);
    }

    /// SyncVar<int> alanini 0 yapar (genel sinifin kendi set_Value islevi)
    Yon.Is SyncSifir(Bellek m, string alan) {
        var sv = m.Ptr(vit + O("PlayerVitals", alan));
        return new(Y!.MetotN(sv, "set_Value", 1), sv, Yon.B(0));
    }

    ulong sarjorW;
    int sarjor;
    DateTime sarjorT;

    /// eldeki silahin (yay dahil) mermisi sarjor boyunda kalir; 0 mermi atesi engeller
    void Mermi(Bellek m) {
        var item = m.Ptr(inv + O("PlayerInventory", Bf("SyncedCurItem")));
        var w = Y!.Sag(item) ? m.Ptr(item + O("Item", "_weapon")) : 0;
        if (!Y.Sag(w))
            return;
        int boy = SarjorBoyu(m, w);
        var a = w + O("Weapon", Bf("Ammo"));
        if (boy > 0 && m.Val<int>(a) < boy)
            m.Put(a, boy);
    }

    /// sarjor boyu bir SyncVar'a bagli; islev cagrisi pahali oldugundan silah basina saniyede bir
    int SarjorBoyu(Bellek m, ulong w) {
        if (w == sarjorW && DateTime.Now < sarjorT)
            return sarjor;
        var at = m.Ptr(w + O("Weapon", "_attachments"));
        var r = Y!.Sag(at) ? Y.Calis(new Yon.Is(Y.Metot("Attachments", "get_AmmoPerMag", 0), at)) : null;
        sarjor = r == null || r[0].Hata != 0 ? 0 : Y.Deger(r[0].R);
        sarjorW = w;
        sarjorT = DateTime.Now.AddSeconds(1);
        return sarjor;
    }

    /// odadaki herkes icin gecerli: kimse hasar almaz
    bool God(Bellek m, bool ac) {
        var a = Stat("PlayerManager", Bf("InGodMode"));
        if (a == 0)
            return false;
        if (!ac) {
            yd.Geri(m, Canli, GGod);
            return true;
        }
        return yd.Ayarla(m, GGod, 0, a, 1, 1);
    }

    /// yurume ve kosma hizi, ilk degerin yuzdesi olarak
    bool Hiz(Bellek m) {
        if (speed == 100) {
            yd.Geri(m, Canli, GHiz);
            return true;
        }
        bool ok = true;
        foreach (var f in new[] { "_walkSpeed", "_sprintSpeed" }) {
            var a = mov + O("PlayerMovement", f);
            float ilk = BitConverter.UInt32BitsToSingle(yd.Ilk(m, GHiz, mov, a, 4));
            ok &= yd.Ayarla(m, GHiz, mov, a, 4, BitConverter.SingleToUInt32Bits(ilk * (speed / 100f)));
        }
        return ok;
    }

    ulong rig;
    uint rigIlk;
    int rigYuzde;

    /// motor gucu ve (Awake'te bir kez uygulanan) en yuksek hiz, ilk degerin yuzdesi olarak
    bool Tekne(Bellek m) {
        var b = Y!.Tekil("BoatManager", ad: Bf("Boat"));
        if (!Y.Sag(b) || boat == 100) {
            TekneGeri(m);
            return true;
        }
        foreach (var x in Y.Liste(m.Ptr(b + O("Boat", "_motors"))).Where(Y.Sag)) {
            var a = x + O("BoatMotor", Bf("Force"));
            float ilk = BitConverter.UInt32BitsToSingle(yd.Ilk(m, GTekne, x, a, 4));
            yd.Ayarla(m, GTekne, x, a, 4, BitConverter.SingleToUInt32Bits(ilk * (boat / 100f)));
        }
        var r = m.Ptr(b + O("Boat", Bf("HiddenPhysicsRig")));
        if (!Y.Sag(r) || r == rig && rigYuzde == boat)
            return true;
        uint ilkHiz = r == rig ? rigIlk : m.Val<uint>(b + O("Boat", "_maxVelocity"));
        if (!HizSiniri(r, ilkHiz, boat))
            return false;
        rig = r;
        rigIlk = ilkHiz;
        rigYuzde = boat;
        return true;
    }

    void TekneGeri(Bellek m) {
        yd.Geri(m, Canli, GTekne);
        if (rig != 0 && Y!.Sag(rig))
            HizSiniri(rig, rigIlk, 100);
        rig = 0;
        rigYuzde = 0;
    }

    bool HizSiniri(ulong r, uint ilk, int yuzde) {
        float v = BitConverter.UInt32BitsToSingle(ilk);
        float yeni = yuzde == 100 ? v : v * (yuzde / 100f);
        return Y!.Yap(new Yon.Is(Y.Metot("UnityEngine.Rigidbody", "set_maxLinearVelocity", 1, Fiz), r, Yon.B(yeni)));
    }

    ulong ServerAyar => Y!.Tekil("ServerSettings", ad: "Instance");
    bool? oneIlk; // tek vurus oyunda zaten aciksa kapatinca acik birakilir

    /// tek vurus: oyunun kendi ayari (host'ta degisir, herkese yayilir); bosslar ve dost ates acikken oyuncular da etkilenir
    bool Tek(Bellek m, bool ac) {
        if (!ac && oneIlk == null)
            return true;
        var ss = ServerAyar;
        var r = Y!.Sag(ss) ? Y.Calis(new Yon.Is(Y.Metot("ServerSettings", "get_OneShotEnabled", 0), 0)) : null;
        if (r == null || r[0].Hata != 0)
            return !ac;
        bool simdi = (Y.Deger(r[0].R) & 255) != 0, hedef = true;
        if (ac)
            oneIlk ??= simdi;
        else {
            hedef = oneIlk!.Value;
            oneIlk = null;
        }
        return simdi == hedef || Y.Yap(new Yon.Is(Y.Metot("ServerSettings", "ToggleOneShot", 0), ss));
    }

    protected override void Release(Bellek m) => Birak(m);

    void Birak(Bellek m) {
        lock (st) {
            if (Y == null)
                return;
            Tek(m, false);
            TekneGeri(m);
            yd.Geri(m, Canli);
            yemler.Clear();
            speed = boat = 100;
            rare = 0;
        }
    }

    protected override bool Can(string op) => Fake || sahip;

    protected override Result Do(Bellek? m, string op, int a) {
        if (m == null)
            return Sahte(op, a);
        lock (st) {
            if (!sahip || !Y!.Sag(lp))
                return new(false, "notready");
            int t = Array.IndexOf(Tog, op);
            return t >= 0 ? Anahtar(m, t, a == 1) : Islem(m, op, a);
        }
    }

    Result Anahtar(Bellek m, int t, bool v) {
        bool ok = t switch {
            0 => God(m, v),
            2 or 3 => Balik(m),
            4 => Sansli(m, v),
            6 => Tek(m, v),
            _ => true
        };
        return ok ? new(true, "done") : new(false, "p_failed");
    }

    Result Islem(Bellek m, string op, int a) {
        switch (op) {
            case "fcash":
                return Para(m, a, 0);
            case "feuro":
                return Para(m, a, 1);
            case "fbait":
                return YemAl(m, a);
            case "fheal":
                return Iyiles(m);
            case "frare": {
                    int eski = rare;
                    rare = a;
                    if (Balik(m))
                        return new(true, "done");
                    rare = eski;
                    return new(false, "p_failed");
                }
            case "fspeed":
                speed = a;
                return Hiz(m) ? new(true, "done") : new(false, "p_failed");
            case "fboat":
                if (a != 100 && !Y!.Sag(Y.Tekil("BoatManager", ad: Bf("Boat"))))
                    return new(false, "f_noboat");
                boat = a;
                return Tekne(m) ? new(true, "done") : new(false, "p_failed");
        }
        return new(false, "bad");
    }

    /// kur 0 = dolar, 1 = euro; toplam 2 milyari gecmez
    Result Para(Bellek m, int a, int kur) {
        int simdi = m.Val<int>(Stat("MoneyManager", Bf(kur == 0 ? "Money" : "Euro")));
        int ekle = (int)Math.Min(a, Math.Max(0, ParaSiniri - simdi));
        if (ekle <= 0)
            return new(false, "p_failed");
        bool ok = Y!.Yap(new Yon.Is(Y.Metot("MoneyManager", "AddMoney", 3), 0, Yon.B(ekle), lp, Yon.B(kur)));
        return ok ? new(true, "changed", simdi, simdi + ekle) : new(false, "p_failed");
    }

    /// elindeki yemden a tane (yem sayisi yemin 1 tabanli sirasina bagli)
    Result YemAl(Bellek m, int a) {
        var r = Y!.Calis(new Yon.Is(Y.Metot("PlayerInventory", "get_CurBait", 0), inv));
        int yem = r == null || r[0].Hata != 0 ? 0 : Y.Deger(r[0].R) & 255;
        if (yem == 0)
            return new(false, "f_nobait");
        var f = Y.Metot("PlayerInventory", "ServerBoughtBait", 1);
        bool ok = Y.Yap([.. Enumerable.Range(0, a).Select(_ => new Yon.Is(f, inv, new byte[] { (byte)yem }))]);
        return ok ? new(true, "done", 0, a) : new(false, "p_failed");
    }

    Result Iyiles(Bellek m) {
        if (Olu(m))
            return new(false, "f_dead");
        bool ok = Y!.Yap(new Yon.Is(Y.Metot("PlayerVitals", "Heal", 1), vit, Yon.B(100)),
            new(Y.Metot("PlayerVitals", "RestoreFullness", 1), vit, Yon.B(100)), SyncSifir(m, "_syncedPoison"), SyncSifir(m, "_syncedFire"));
        return ok ? new(true, "done", hp, 100) : new(false, "p_failed");
    }

    Result Sahte(string op, int a) {
        int once = cash;
        switch (op) {
            case "fcash":
                cash += a;
                return new(true, "changed", once, cash);
            case "feuro":
                once = euro;
                euro += a;
                return new(true, "changed", once, euro);
            case "fheal":
                hp = 100;
                food = 100;
                break;
            case "frare":
                rare = a;
                break;
            case "fspeed":
                speed = a;
                break;
            case "fboat":
                boat = a;
                break;
        }
        return new(true, "done", 0, a);
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = Math.Max(0, hp);
        j["max"] = 100;
        j["food"] = Math.Clamp(food, 0, 100);
        j["cash"] = cash;
        j["euro"] = euro;
        j["rare"] = rare;
        j["speed"] = speed;
        j["boat"] = boat;
        j["bait"] = bait;
    }

    protected override void StartFake() {
        hp = 72;
        food = 64;
        cash = 1250;
        euro = 40;
        bait = 2;
        sahip = true;
        base.StartFake();
    }

    internal string Yerler {
        get {
            if (Y == null)
                return "yok";
            var b = Eksik();
            var sv = vit == 0 ? 0 : Y.M.Ptr(vit + O("PlayerVitals", "_syncedPoison"));
            if (sv != 0 && Y.MetotN(sv, "set_Value", 1) == 0)
                b.Add("SyncVar.set_Value");
            return "eksik: " + string.Join(" ", b) + $" | oyuncu {lp:X} para {cash} euro {euro} sahip {sahip} yem {yemler.Count}";
        }
    }
}
