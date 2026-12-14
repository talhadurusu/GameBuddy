namespace GameBuddy;

/// Cyberpunk 2077. Oyunun kendi islevlerini (hile bayraklari, esya, gelisim, zaman) adiyla bulup kendi is parcaciginda calistirir. Kayda yazilmayan hileler oyuncu her yuklendiginde yeniden verilir.
public sealed class Cp77 : BellekPaket {
    public override string Id => "cp77";
    public override string Title => "Cyberpunk 2077";
    public override string[] Procs => ["Cyberpunk2077"];
    public override string Exe => @"bin\x64\Cyberpunk2077.exe";
    public override string[] Folders => ["Cyberpunk 2077"];
    protected override string Args => "--launcher-skip";
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69]; // 1-7 anahtarlar, 8 para, 9 iyiles
    protected override string[] Tog => ["vgod", "vammo", "vsta", "vram", "vinv", "vcop", "vone", "vcarry"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["vcash"] = (1, 1000000),
        ["vperk"] = (1, 50),
        ["vattr"] = (1, 50),
        ["vrel"] = (1, 20),
        ["vxp"] = (1, 50000),
        ["vcred"] = (1, 50000),
        ["vitem"] = (1, 9999999),
        ["vheal"] = (0, 0),
        ["vspeed"] = (50, 300),
        ["vgame"] = (25, 200),
        ["vtime"] = (0, 23)
    };

    static readonly Esya E = new("cp77_esya.txt");
    public override string Items => E.Json;
    protected override int HoldMs => 250;

    protected override bool Ok(string op, int a) =>
        op switch {
            "vitem" => E.Get(a, out _) != null,
            "vspeed" => a is 100 or 125 or 150 or 200 or 300,
            "vgame" => a is 25 or 50 or 100 or 150 or 200,
            "vtime" => a is 0 or 6 or 12 or 18,
            _ => true
        };

    const int Immune = 2, Sarjor = 16, Mermi = 32, Gorunmez = 128, Saglik = 17, Bellek_ = 22, Nefes = 35, Duzey = 14, Un = 17, Nitelik = 0,
        Yetenek = 2, Kalinti = 1, Hasar = 27, Tasima = 400, Hiz = 971, Topla = 0, Carp = 2;

    readonly Cagri K = new();
    Red? R;
    int pid;
    ulong ent, eid;
    int cash = -1, lv = -1, px = -1, attr = -1, cred = -1, speed = 100, game = 100;
    float hp;
    readonly Dictionary<int, byte[]> mod = [];
    string exe = "";

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (pid != Pid || R == null) {
            K.Dispose();
            pid = Pid;
            using var p = System.Diagnostics.Process.GetProcessById(pid);
            exe = p.MainModule!.FileName;
            R = new(m, K) {
                Pid = pid
            };
            mod.Clear();
            ent = 0;
            speed = game = 100;
            if (R.Ac(exe) is { } h) {
                detail = R.Err;
                R = null;
                return h;
            }
        }
        if (!R.Hazir()) {
            detail = R.Err;
            return "calibrating";
        }
        detail = "";
        return null;
    }

    static byte[] Obj(ulong id) {
        var b = new byte[16];
        BitConverter.TryWriteBytes(b, id);
        return b;
    }

    static byte[] C(string s) => Red.By(Red.Ad(s));
    static byte[] N(int v) => Red.By(v);
    const string PS = "cpPlayerSystem.GetLocalPlayerMainGameObject";
    ulong Ps => R!.Sistem("cpPlayerSystem");
    ulong Ts => R!.Sistem("gameTransactionSystem");
    ulong Sp => R!.Sistem("gameStatPoolsSystem");
    ulong Ss => R!.Sistem("gameStatsSystem");
    ulong Hs => R!.Sistem("gameDebugCheatsSystem");
    ulong Zs => R!.Sistem("gameTimeSystem");
    const string Gelis = "PlayerDevelopmentSystem::GetData;GameObject";
    DateTime sonra;
    bool acik;

    protected override bool Read(Bellek m) {
        if (R == null)
            return false;
        if (DateTime.Now < sonra)
            return acik;
        sonra = DateTime.Now.AddMilliseconds(450);
        if (R.Oyun == 0) {
            R.Unut();
            return acik = false;
        }
        acik = Oku(m);
        if (!acik)
            R.Unut();
        return acik;
    }

    bool Oku(Bellek m) {
        ulong ps = Ps;
        if (ps == 0)
            return false;
        var z = new Red.Zincir(R!);
        int p = z.Cagir(PS, ps, -1);
        z.Varsa(p);
        z.Kopya(p + 32, p);
        int ad = z.Cagir("PlayerPuppet.GetEntityID", 0, p);
        int para = z.Cagir("gameTransactionSystem.GetItemQuantity", Ts, -1, p, Red.Esya("Items.money"));
        int can = z.Cagir("gameStatPoolsSystem.GetStatPoolValue", Sp, -1, ad, N(Saglik), Red.By(true));
        int d = z.Cagir(Gelis, 0, -1, p);
        z.Birak(p);
        z.Varsa(d);
        const string L = "PlayerDevelopmentData.GetProficiencyLevel;gamedataProficiencyType",
            P = "PlayerDevelopmentData.GetDevPoints;gamedataDevelopmentPointType";
        int a = z.Cagir(L, 0, d, N(Duzey)), b = z.Cagir(L, 0, d, N(Un)), c = z.Cagir(P, 0, d, N(Yetenek)), f = z.Cagir(P, 0, d, N(Nitelik));
        z.Birak(d);
        if (!z.Kos()) {
            detail = z.Eksik ? R!.Err : K.Err;
            return false;
        }
        eid = z.U(ad);
        if (eid == 0)
            return false;
        detail = "";
        cash = z.I(para);
        hp = z.F(can);
        lv = z.I(a);
        cred = z.I(b);
        px = z.I(c);
        attr = z.I(f);
        if (lv < 1)
            return false;
        // yeni yukleme: eski degiskenler yeni oyuncuda yok
        ulong nesne = z.U(p + 32);
        if (ent != nesne) {
            ent = nesne;
            mod.Clear();
            if (speed != 100 && !Degis(Hiz, Carp, speed / 100f))
                speed = 100;
        }
        return true;
    }

    /// oyuncuyla baslayan zincir; is bitince oyuncu tutamaci birakilir
    bool Is(Action<Red.Zincir, int, int> f) {
        if (R == null || eid == 0 || Ps == 0)
            return false;
        var z = new Red.Zincir(R);
        int p = z.Cagir(PS, Ps, -1);
        z.Varsa(p);
        int id = z.Cagir("PlayerPuppet.GetEntityID", 0, p);
        f(z, p, id);
        z.Birak(p);
        bool ok = z.Kos() && z.U(id) == eid;
        if (!ok)
            detail = z.Eksik ? R.Err : "";
        return ok;
    }

    bool Bayrak(int b, bool v) => Is((z, p, _) => z.Cagir("gameDebugCheatsSystem.EnableCheat", Hs, -1, p, N(b), Red.By(v)));

    /// oyuncuya gecici deger degiskeni ekler; deger null ise kaldirir. Kayda yazilmaz
    bool Degis(int stat, int tur, float? v) {
        if (R == null)
            return false;
        if (mod.Remove(stat, out var h)) {
            int at = 0;
            Is((z, p, id) => at = z.Cagir("gameStatsSystem.RemoveModifier", Ss, -1, id, h));
        }
        if (v == null)
            return true;
        int hh = 0, ok = 0;
        Red.Zincir? q = null;
        byte[] t = new byte[16];
        bool r = Is((z, p, id) => {
            q = z;
            hh = z.Cagir("gameRPGManager::CreateStatModifier;gamedataStatTypegameStatModifierTypeFloat", 0, -1, N(stat), N(tur),
                Red.By(v.Value));
            z.Varsa(hh);
            ok = z.Cagir("gameStatsSystem.AddModifier", Ss, -1, id, hh);
        });
        if (!r || !q!.B(ok))
            return false;
        BitConverter.TryWriteBytes(t, q.U(hh));
        BitConverter.TryWriteBytes(t.AsSpan(8), q.U(hh + 8));
        mod[stat] = t;
        return true;
    }

    bool Doldur(params int[] havuz) => Is((z, p, id) => {
        foreach (int h in havuz)
            z.Cagir("gameStatPoolsSystem.RequestSettingStatPoolMaxValue", Sp, -1, id, N(h), p);
    });

    DateTime bay;

    protected override void Hold(Bellek m) {
        if (eid == 0 || !ready)
            return;
        if (on[0] || on[2] || on[3]) {
            var L = new List<int>();
            if (on[0])
                L.Add(Saglik);
            if (on[2])
                L.Add(Nefes);
            if (on[3])
                L.Add(Bellek_);
            Doldur([.. L]);
        }
        if (DateTime.Now < bay)
            return;
        bay = DateTime.Now.AddMilliseconds(1200);
        Bayraklar();
        if (on[5])
            Polis();
        if (on[6] && !mod.ContainsKey(Hasar))
            Degis(Hasar, Topla, 10000);
        if (on[7] && !mod.ContainsKey(Tasima))
            Degis(Tasima, Topla, 10000);
    }

    void Bayraklar() {
        var L = new List<int>();
        if (on[0])
            L.Add(Immune);
        if (on[1]) {
            L.Add(Mermi);
            L.Add(Sarjor);
        }
        if (on[4])
            L.Add(Gorunmez);
        if (L.Count == 0)
            return;
        var v = new int[L.Count];
        Red.Zincir? q = null;
        if (!Is((z, p, _) => {
            q = z;
            for (int i = 0; i < v.Length; i++)
                v[i] = z.Cagir("gameDebugCheatsSystem.HasCheat", Hs, -1, p, N(L[i]));
        }))
            return;
        for (int i = 0; i < v.Length; i++)
            if (!q!.B(v[i]))
                Bayrak(L[i], true);
    }

    /// aranma varsa sifirlar; sistemi kapatmaz, kayitta iz birakmaz
    bool Polis() {
        var k = R!.Sistem("gameScriptableSystemsContainer");
        if (k == 0)
            return false;
        var z = new Red.Zincir(R);
        int s = z.Cagir("gameScriptableSystemsContainer.Get", k, -1, C("PreventionSystem"));
        z.Varsa(s);
        int h = z.Cagir("PreventionSystem.GetHeatStageAsInt;", 0, s);
        z.Varsa(h);
        z.Cagir("PreventionSystem.ChangeHeatStage;EPreventionHeatStageString", 0, s, N(0), Red.Bos(32));
        z.Birak(s);
        return z.Kos();
    }

    bool Oyunhizi(int a) {
        ulong t = Zs;
        if (t == 0)
            return false;
        var z = new Red.Zincir(R!);
        z.Cagir("gameTimeSystem.UnsetTimeDilation", t, -1, C("GameBuddy"), C(""));
        if (a != 100)
            z.Cagir("gameTimeSystem.SetTimeDilation", t, -1, C("GameBuddy"), Red.By(a / 100f), Red.By(1000000f), C(""), C(""), Red.Bos(16));
        return z.Kos();
    }

    protected override void Release(Bellek m) {
        if (R == null || eid == 0 || !ready)
            return;
        for (int i = 0; i < Tog.Length; i++)
            if (on[i])
                Kapat(i);
        if (speed != 100)
            Degis(Hiz, Carp, null);
        if (game != 100)
            Oyunhizi(100);
    }

    void Kapat(int i) {
        switch (i) {
            case 0:
                Bayrak(Immune, false);
                break;
            case 1:
                Bayrak(Mermi, false);
                Bayrak(Sarjor, false);
                break;
            case 4:
                Bayrak(Gorunmez, false);
                break;
            case 6:
                Degis(Hasar, Topla, null);
                break;
            case 7:
                Degis(Tasima, Topla, null);
                break;
        }
    }

    protected override bool Can(string op) => Fake || op switch { "vrel" => R?.Ek == true, _ => true };

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (m == null) {
            switch (op) {
                case "vcash":
                    cash += a;
                    break;
                case "vperk":
                    px += a;
                    break;
                case "vattr":
                    attr += a;
                    break;
                case "vheal":
                    hp = 100;
                    break;
                case "vspeed":
                    speed = a;
                    break;
                case "vgame":
                    game = a;
                    break;
                case "vitem": {
                        var x = E.Get(a, out int n)!;
                        return new(true, "given|" + x.Ad, 0, n);
                    }
            }
            return new(true, t >= 0 || op is "vheal" or "vtime" ? "done" : "changed", 0, a);
        }
        bool Gelistir(string f, params byte[][] v) {
            var z = new Red.Zincir(R!);
            int p = z.Cagir(PS, Ps, -1);
            z.Varsa(p);
            int d = z.Cagir(Gelis, 0, -1, p);
            z.Birak(p);
            z.Varsa(d);
            z.Cagir("PlayerDevelopmentData." + f, 0, d, [.. v]);
            z.Birak(d);
            bool ok = z.Kos();
            if (z.Eksik)
                detail = R!.Err;
            return ok;
        }
        Result S(bool ok, string c = "done", double b = 0, double s = 0) => ok ? new(true, c, b, s) : new(false, "p_failed");
        if (t >= 0) {
            if (a == 0) {
                Kapat(t);
                return new(true, "done");
            }
            return S(t switch {
                0 => Bayrak(Immune, true) && Doldur(Saglik),
                1 => Bayrak(Mermi, true) && Bayrak(Sarjor, true),
                2 => Doldur(Nefes),
                3 => Doldur(Bellek_),
                4 => Bayrak(Gorunmez, true),
                5 => Polis() || true,
                6 => mod.ContainsKey(Hasar) || Degis(Hasar, Topla, 10000),
                _ => mod.ContainsKey(Tasima) || Degis(Tasima, Topla, 10000)
            });
        }
        const string Puan = "AddDevelopmentPoints;Int32gamedataDevelopmentPointType",
            Tec = "AddExperience;Int32gamedataProficiencyTypetelemetryLevelGainReasonBool";
        switch (op) {
            case "vcash":
                return S(Ver("Items.money", 0, a), "changed", cash, cash + a);
            case "vperk":
                return S(Gelistir(Puan, N(a), N(Yetenek)), "changed", px, px + a);
            case "vattr":
                return S(Gelistir(Puan, N(a), N(Nitelik)), "changed", attr, attr + a);
            case "vrel":
                return S(Gelistir(Puan, N(a), N(Kalinti)));
            case "vxp":
                return S(Gelistir(Tec, N(a), N(Duzey), N(1), Red.By(false)));
            case "vcred":
                return S(Gelistir(Tec, N(a), N(Un), N(1), Red.By(false)));
            case "vheal":
                return S(Doldur(Saglik));
            case "vspeed": {
                    bool ok = Degis(Hiz, Carp, a == 100 ? null : a / 100f);
                    speed = ok ? a : 100;
                    return S(ok);
                }
            case "vgame": {
                    bool ok = Oyunhizi(a);
                    if (ok)
                        game = a;
                    return S(ok);
                }
            case "vtime": {
                    if (Zs == 0)
                        return new(false, "p_failed");
                    var z = new Red.Zincir(R!);
                    z.Cagir("gameTimeSystem.SetGameTimeByHMS", Zs, -1, N(a), N(0), N(0), C("GameBuddy"));
                    return S(z.Kos());
                }
            default: {
                    var x = E.Get(a, out int n)!;
                    return Ver(null, ulong.Parse(x.Kod), n) ? new(true, "given|" + x.Ad, 0, n) : new(false, "p_failed");
                }
        }
    }

    bool Ver(string? ad, ulong id, int n) {
        int s = 0;
        Red.Zincir? q = null;
        return Is((z, p, _) => {
            q = z;
            s = z.Cagir("gameTransactionSystem.GiveItemByTDBID", Ts, -1, p, Red.By(ad != null ? Red.Tdb(ad) : id), N(n));
        }) && q!.B(s);
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Round(hp);
        j["max"] = 100;
        j["cash"] = cash;
        j["lv"] = lv;
        j["cred"] = cred;
        j["px"] = px;
        j["attr"] = attr;
        j["speed"] = speed;
        j["gspeed"] = game;
    }

    protected override void StartFake() {
        hp = 82;
        cash = 48250;
        lv = 27;
        cred = 34;
        px = 4;
        attr = 2;
        base.StartFake();
    }

    // sinama: ana menude hicbir seyi degistirmeyen sorular
    internal string Yerler => $"oyun {R?.Oyun:X} ps {Ps:X} ts {Ts:X} sp {Sp:X} ss {Ss:X} hs {Hs:X} zs {Zs:X} ep1 {R?.Ek} ";

    internal string Dene() {
        if (R == null)
            return "R yok";
        var z = new Red.Zincir(R);
        int a = z.Cagir("gameTimeSystem.GetActiveTimeDilation", Zs, -1, C("GameBuddy"), Red.By(true)),
            b = z.Cagir("gameTimeSystem.GetGameTimeStamp", Zs, -1),
            r = z.Cagir("gameTweakDBInterface.GetItemRecord", 0, -1, Red.By(Red.Tdb("Items.money")));
        z.Varsa(r);
        int n = z.Cagir("gamedataItem_Record.DisplayName", 0, r), s = z.Cagir("GetLocalizedTextByKey", 0, -1, n);
        var ok = z.Kos();
        var t = $"{ok} eksik {z.Eksik} {R.Err} hiz {z.F(a)} zaman {z.F(b)} kayit {z.U(r):X} ad {z.U(n):X} '{z.S(s)}'";
        var y = new Red.Zincir(R);
        int p = y.Cagir(PS, Ps, -1);
        t += $" | oyuncu {y.Kos()} {y.U(p):X}";
        y = new(R);
        int h = y.Cagir("gameRPGManager::CreateStatModifier;gamedataStatTypegameStatModifierTypeFloat", 0, -1, N(Hasar), N(0), Red.By(5f));
        t += $" | degisken {y.Kos()} {y.Eksik} {y.U(h):X} {y.U(h + 8):X}";
        y = new(R);
        int g = y.Cagir("gameScriptableSystemsContainer.Get", R.Sistem("gameScriptableSystemsContainer"), -1, C("PreventionSystem"));
        y.Birak(0);
        t += $" | onlem {y.Eksik} {R.Err}";
        foreach (var f in new[] {
            "gameDebugCheatsSystem.EnableCheat",
            "gameDebugCheatsSystem.HasCheat",
            "gameStatsSystem.AddModifier",
            "gameStatsSystem.RemoveModifier",
            "gameTransactionSystem.GiveItemByTDBID",
            "gameTransactionSystem.GetItemQuantity",
            "PreventionSystem.ChangeHeatStage;EPreventionHeatStageString",
            "PreventionSystem.GetHeatStageAsInt;",
            Gelis,
            "PlayerDevelopmentData.AddDevelopmentPoints;Int32gamedataDevelopmentPointType",
            "PlayerDevelopmentData.AddExperience;Int32gamedataProficiencyTypetelemetryLevelGainReasonBool",
            "gameTimeSystem.SetTimeDilation",
            "gameTimeSystem.UnsetTimeDilation",
            "gameTimeSystem.SetGameTimeByHMS",
            "gameStatPoolsSystem.RequestSettingStatPoolMaxValue"
        })
            if (R.Islev(f) == 0)
                t += " YOK:" + f;
        return t;
    }
}
