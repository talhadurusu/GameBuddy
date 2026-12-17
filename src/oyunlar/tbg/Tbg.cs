namespace GameBuddy;

/// The Boss Gangster: Criminal Empire (Unity Mono, tek kisilik). Oyunun yonetici nesnelerini adiyla bulur, kendi islevlerini cagirir. Hile konsoluna ve hile kipine dokunmaz (basarimlari kilitler).
public sealed class Tbg : BellekPaket {
    public override string Id => "tbg";
    public override string Title => "The Boss Gangster";
    public override string[] Procs => ["TheBossGangsters"];
    public override string Exe => "TheBossGangsters.exe";
    public override string[] Folders => ["The Boss Gangster - Criminal Empire", "The Boss Gangster Criminal Empire", "The Boss Gangster"];
    // 1-7 anahtarlar, 8 para, 9 herkesi iyilestir
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["bgod", "bteam", "bsta", "bamm", "bdur", "bpol", "bdmg"];
    static readonly Esya E = new("tbg_esya.txt");
    public override string Items => E.Json;

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["bmon"] = (1, 1000000),
        ["bpre"] = (1, 9999),
        ["bres"] = (1, 9999),
        ["brel"] = (1, 100),
        ["bheal"] = (0, 0),
        ["barm"] = (0, 0),
        ["bskl"] = (0, 7),
        ["bskt"] = (0, 7),
        ["ball"] = (0, 0),
        ["bday"] = (0, 0),
        ["bhour"] = (0, 23),
        ["btimes"] = (50, 300),
        ["bspeed"] = (100, 300),
        ["bsave"] = (0, 0),
        ["bgo"] = (0, 0),
        ["bcar"] = (0, 0),
        ["bitem"] = (0, 999999)
    };

    protected override int HoldMs => 100;

    protected override bool Ok(string op, int a) =>
        op switch {
            "bhour" => a is 6 or 12 or 18 or 23,
            "btimes" => a is 50 or 100 or 150 or 200 or 300,
            "bspeed" => a is 100 or 125 or 150 or 200 or 300,
            "bitem" => E.Get(a, out _) != null,
            _ => true
        };

    const string U = "UnityEngine.CoreModule", Ai = "UnityEngine.AIModule", Fh = "FighterHandler", Hl = "Health", Boot = "BootstrapManager",
        Clb = "Tycoon.ClubPlayer", Fgt = "FightManager", Mon = "Tycoon.MoneyManager", Zm = "Tycoon.TimeHandler",
        Prs = "TheBoss.Territory.PlayerPrestigeManager", Src = "SearchTreeManager", Pol = "PoliceManager",
        Wnt = "TheBoss.PolicePatrol.PoliceCrimeCoordinator", Bm = "BotManager", Pcm = "PlayerCarManager", Idb = "ItemDatabase", Wp = "Weapon",
        Wd = "WeaponData", Bb = "Tycoon.BotBase", Cc = "CustomCarController", Lst = "Tycoon._Project._Scripts.Club.BillSystem.ListenInt",
        Inv = "Project.Inventory.InventoryContainer", Ads = "Ash_ADS.ArcadeDamageSystem", Fd = "FighterData";

    static string Bf(string s) => "<" + s + ">k__BackingField";
    readonly Cagri K = new();
    readonly object st = new();
    Yon? Y;
    int pid, speed = 100, gspeed = 100, money, prest, res, day, rel = 50;
    float hp, max;
    bool inCar, hasPos;
    float px, py, pz;
    ulong ply;
    ulong[] team = [];
    DateTime sonra, tAm, tDur, tPol, tDmg, tStam;
    float smax;
    readonly Dictionary<string, DateTime> tk = [];
    readonly HashSet<ulong> godP = [], godT = [], imm = [];
    readonly Dictionary<ulong, float> dmo = [];
    ulong tPtr, bmPtr, wbPtr;
    float[] tO = [];
    float bmW, bmR, wbW, wbR;

    int A(string s, string f) => Y!.Alan(s, f);

    protected override string? Find(Bellek m) {
        if (W.Find2(Pid) == 0)
            return "calibrating";
        if (pid != Pid || Y == null) {
            K.Dispose();
            pid = Pid;
            Y = new(m, K, pid);
            lock (st) {
                Sifirla();
                speed = gspeed = 100;
                tPtr = bmPtr = wbPtr = 0;
                tk.Clear();
            }
        }
        if (!Y.Ac() || Y.Sinif(Fh) == 0) {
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

    static readonly (string C, string F)[] Alanlar = [
        (Boot, Bf("IsInitialLoadComplete")), (Clb, "playerFighterHandler"), (Clb, "activeCar"), (Fgt, "OurFighterGroupList"),
        (Fh, "Health"), (Fh, "fighterData"), (Fh, "inventoryContainer"), (Fh, "botBase"), (Fh, "stamina"), (Fh, "armorHealth"),
        (Fh, "armorMaxHealth"), (Fh, "equippedArmor"), (Fh, "pistolWeapon"), (Fh, "rifleWeapon"), (Fh, "drawnWeapon"),
        (Fh, "CurrentWeapon"), (Fh, "damageMultiplier"), (Fh, Bf("IsPoliceArrestImmune")), (Hl, "health"), (Hl, "maxHealth"),
        (Fd, "health"), (Wp, "_bulletCount"), (Wp, "_isInitialized"), (Wp, "itemData"), (Wd, "maxBulletCount"), (Wd, "isGun"),
        (Mon, "money"), (Prs, "currentPrestigePoints"), (Src, "SearchPoint"), (Lst, "_value"), (Pol, "relationship"),
        (Zm, "times"), (Zm, "canTimeFlow"), (Zm, Bf("CurrentDay")), (Zm, Bf("HasStarted")), (Bm, "botWalkSpeed"), (Bm, "botRunSpeed"),
        (Bb, "walkSpeed"), (Bb, "runSpeed"), (Bb, "NavMeshAgent"), (Bb, "actionBase"), (Pcm, "currentDrivingCustomCarController"),
        (Cc, "isExploded"), (Cc, "arcadeDamageSystem")
    ];

    static readonly (string C, string F, int N, string L)[] Islevler = [
        (Fh, "HealMax", 0, ""), (Fh, "RepairEquippedArmor", 0, ""), (Fh, "RestoreAllItemDurability", 0, ""),
        (Fh, "SetPoliceArrestImmune", 1, ""), (Fh, "SetDamageMultiplier", 1, ""), (Fh, "SetSkillLevel", 2, ""),
        (Fh, "get_MaxStamina", 0, ""), (Mon, "AddMoneyForEditor", 1, ""), (Prs, "Add", 1, ""), (Src, "AddSearchPoint", 1, ""),
        (Pol, "AddRelationship", 1, ""), (Wnt, "IsWanted", 1, ""), (Wnt, "RemoveWanted", 1, ""), (Zm, "AdvanceToNextDay", 0, ""),
        (Zm, "SetDayHour", 1, ""), (Zm, "ResetTimeScale", 0, ""), ("UnityEngine.Time", "get_timeScale", 0, U),
        ("UnityEngine.Component", "get_transform", 0, U), ("UnityEngine.Transform", "get_position", 0, U),
        ("UnityEngine.AI.NavMeshAgent", "Warp", 1, Ai), (Idb, "GetItemByID", 1, ""), (Inv, "TryAddItem", 2, ""),
        (Cc, "LoadCurrentHealth", 1, ""), (Ads, "ResetDeformation", 0, "")
    ];

    List<string> Eksik() {
        var b = new List<string>();
        foreach (var (c, f) in Alanlar)
            if (A(c, f) < 0)
                b.Add(c + "." + f);
        foreach (var (c, f, n, l) in Islevler)
            if ((l == "" ? Y!.Metot(c, f, n) : Y!.Metot(c, f, n, l)) == 0)
                b.Add(f);
        if (Y!.Sinif("TPSFightAction") == 0)
            b.Add("TPSFightAction");
        return b;
    }

    /// yonetici nesne: yoksa ya da olduyse en cok 2 sn'de bir get_Instance ile aranir
    ulong Tk(string s) {
        var p = Y!.Tekil(s);
        if (Y.Sag(p))
            return p;
        if (tk.TryGetValue(s, out var t) && DateTime.Now < t)
            return 0;
        tk[s] = DateTime.Now.AddSeconds(2);
        var r = Y.Calis(new Yon.Is(Y.Metot(s, "get_Instance", 0), 0));
        return r != null && r[0].Hata == 0 && Y.Sag(r[0].R) ? r[0].R : 0;
    }

    float Can_(Bellek m, ulong f) {
        var h = m.Ptr(f + (ulong)A(Fh, "Health"));
        return h == 0 ? 0 : m.Val<float>(h + (ulong)A(Hl, "health"));
    }

    void Sifirla() {
        godP.Clear();
        godT.Clear();
        imm.Clear();
        dmo.Clear();
        hasPos = false;
        smax = 0;
        team = [];
    }

    protected override bool Read(Bellek m) {
        if (DateTime.Now < sonra)
            return ready;
        sonra = DateTime.Now.AddMilliseconds(300);
        lock (st) {
            var b = Tk(Boot);
            bool ok = b != 0 && m.Val<byte>(b + (ulong)A(Boot, Bf("IsInitialLoadComplete"))) != 0;
            var cp = ok ? Tk(Clb) : 0;
            var p = cp == 0 ? 0 : m.Ptr(cp + (ulong)A(Clb, "playerFighterHandler"));
            if (!Y!.Sag(p))
                p = 0;
            if (p == 0) {
                ply = 0;
                return false;
            }
            if (p != ply) {
                Sifirla();
                ply = p;
            }
            var fm = Tk(Fgt);
            team = fm == 0 ? [] : [.. Y.Liste(m.Ptr(fm + (ulong)A(Fgt, "OurFighterGroupList"))).Where(x => x != ply && Y.Sag(x)).Take(48)];
            var h = m.Ptr(p + (ulong)A(Fh, "Health"));
            if (h == 0)
                return false;
            hp = m.Val<float>(h + (ulong)A(Hl, "health"));
            max = m.Val<float>(h + (ulong)A(Hl, "maxHealth"));
            var car = m.Ptr(cp + (ulong)A(Clb, "activeCar"));
            inCar = Y.Sag(car);
            var mm = Tk(Mon);
            money = mm == 0 ? 0 : m.Val<int>(mm + (ulong)A(Mon, "money"));
            var pr = Tk(Prs);
            prest = pr == 0 ? 0 : m.Val<int>(pr + (ulong)A(Prs, "currentPrestigePoints"));
            var sr = Tk(Src);
            var sp = sr == 0 ? 0 : m.Ptr(sr + (ulong)A(Src, "SearchPoint"));
            res = sp == 0 ? 0 : m.Val<int>(sp + (ulong)A(Lst, "_value"));
            var th = Tk(Zm);
            day = th == 0 ? 0 : m.Val<int>(th + (ulong)A(Zm, Bf("CurrentDay")));
            foreach (var f in godT.ToArray())
                if (!team.Contains(f))
                    Geri(m, f, godT);
            Zaman(m, false);
            Yurume(m);
            return max > 0;
        }
    }

    // ---- can: yalnizca bellege yazilir; can en fazla + 1.000.000 tutulur, kayita ve ekrana en fazla "max" gider
    void Ol(Bellek m, ulong f, HashSet<ulong> set) {
        var h = m.Ptr(f + (ulong)A(Fh, "Health"));
        if (h == 0 || !Y!.Sag(f))
            return;
        float c = m.Val<float>(h + (ulong)A(Hl, "health")), mx = m.Val<float>(h + (ulong)A(Hl, "maxHealth"));
        if (c <= 0 || mx <= 0 || c >= mx + 500000f)
            return;
        m.Put(h + (ulong)A(Hl, "health"), mx + 1000000f);
        set.Add(f);
        Kayit(m, f, mx);
    }

    void Kayit(Bellek m, ulong f, float mx) {
        var d = m.Ptr(f + (ulong)A(Fh, "fighterData"));
        if (d != 0)
            m.Put(d + (ulong)A(Fd, "health"), (int)Math.Round(mx));
    }

    void Geri(Bellek m, ulong f, HashSet<ulong> set) {
        set.Remove(f);
        var h = Y!.Sag(f) ? m.Ptr(f + (ulong)A(Fh, "Health")) : 0;
        if (h == 0)
            return;
        float c = m.Val<float>(h + (ulong)A(Hl, "health")), mx = m.Val<float>(h + (ulong)A(Hl, "maxHealth"));
        if (c > mx && mx > 0) {
            m.Put(h + (ulong)A(Hl, "health"), mx);
            Kayit(m, f, mx);
        }
    }

    void GeriHepsi(Bellek m, HashSet<ulong> set) {
        foreach (var f in set.ToArray())
            Geri(m, f, set);
    }

    // ---- toplu cagri: her oyun nesnesi icin ayni islev
    int Toplu(IEnumerable<ulong> L, string c, string f, int n, params byte[][] p) {
        var mt = Y!.Metot(c, f, n);
        int k = 0;
        foreach (var g in L.Chunk(24)) {
            var r = Y.Calis([.. g.Select(x => new Yon.Is(mt, x, [.. p]))]);
            if (r != null)
                k += r.Count(x => x.Hata == 0);
        }
        return k;
    }

    IEnumerable<ulong> Hepsi() => new[] { ply }.Concat(team).Where(Y!.Sag);

    // ---- polis: yakalanmaz bayragi (yalnizca biz actigimizi geri kapatiriz) ve arama temizligi
    bool Polis(Bellek m) {
        int o = A(Fh, Bf("IsPoliceArrestImmune"));
        imm.RemoveWhere(x => !Y!.Sag(x));
        var yeni = Hepsi().Where(x => m.Val<byte>(x + (ulong)o) == 0).ToArray();
        foreach (var x in yeni)
            imm.Add(x);
        return yeni.Length == 0 || Toplu(yeni, Fh, "SetPoliceArrestImmune", 1, Yon.B(true)) > 0;
    }

    void ArananiSil() {
        var w = Tk(Wnt);
        if (w == 0)
            return;
        var l = Hepsi().ToArray();
        var r = Y!.Calis([.. l.Select(x => new Yon.Is(Y.Metot(Wnt, "IsWanted", 1), w, x))]);
        if (r == null)
            return;
        var a = l.Where((_, i) => r[i].Hata == 0 && (Y.Deger(r[i].R) & 255) != 0).ToArray();
        if (a.Length > 0)
            Y.Yap([.. a.Select(x => new Yon.Is(Y.Metot(Wnt, "RemoveWanted", 1), w, x))]);
    }

    void PolisBirak() {
        var l = imm.Where(Y!.Sag).ToArray();
        imm.Clear();
        if (l.Length > 0)
            Toplu(l, Fh, "SetPoliceArrestImmune", 1, Yon.B(false));
    }

    // ---- mermi: dolu sarjor
    void Mermi(Bellek m, ulong f) {
        var s = new HashSet<ulong>();
        foreach (var n in new[] { "pistolWeapon", "rifleWeapon", "drawnWeapon", "CurrentWeapon" }) {
            var w = m.Ptr(f + (ulong)A(Fh, n));
            if (w == 0 || !s.Add(w) || !Y!.Sag(w))
                continue;
            var d = m.Ptr(w + (ulong)A(Wp, "itemData"));
            if (d == 0 || m.Val<byte>(d + (ulong)A(Wd, "isGun")) == 0 || m.Val<byte>(w + (ulong)A(Wp, "_isInitialized")) == 0)
                continue;
            int mx = m.Val<int>(d + (ulong)A(Wd, "maxBulletCount"));
            if (mx is > 0 and < 10000 && m.Val<int>(w + (ulong)A(Wp, "_bulletCount")) < mx)
                m.Put(w + (ulong)A(Wp, "_bulletCount"), mx);
        }
    }

    // ---- agir vurus: oyuncunun hasar carpani
    void Agir(Bellek m, bool ac) {
        var o = ply + (ulong)A(Fh, "damageMultiplier");
        float v = m.Val<float>(o);
        if (ac) {
            if (!dmo.ContainsKey(ply))
                dmo[ply] = v == 10f ? 1f : v;
            if (v != 10f)
                m.Put(o, 10f);
        } else if (dmo.TryGetValue(ply, out var e)) {
            dmo.Remove(ply);
            if (v == 10f)
                Y!.Yap(new Yon.Is(Y.Metot(Fh, "SetDamageMultiplier", 1), ply, Yon.B(e)));
        }
    }

    protected override void Hold(Bellek m) {
        lock (st) {
            if (!ready || ply == 0 || Y == null)
                return;
            var n = DateTime.Now;
            if (on[0])
                Ol(m, ply, godP);
            if (on[1])
                foreach (var f in team)
                    Ol(m, f, godT);
            if (on[2]) {
                if (n >= tStam) {
                    tStam = n.AddSeconds(3);
                    var r = Y.Calis(new Yon.Is(Y.Metot(Fh, "get_MaxStamina", 0), ply));
                    if (r != null && r[0].Hata == 0)
                        smax = m.Val<float>(r[0].R + 16);
                }
                var p = ply + (ulong)A(Fh, "stamina");
                if (smax > 0 && m.Val<float>(p) < smax - 0.01f)
                    m.Put(p, smax);
            }
            if (on[3] && n >= tAm) {
                tAm = n.AddMilliseconds(200);
                Mermi(m, ply);
                foreach (var f in team)
                    Mermi(m, f);
            }
            if (on[4] && n >= tDur) {
                tDur = n.AddSeconds(5);
                Toplu(Hepsi(), Fh, "RestoreAllItemDurability", 0);
            }
            if (on[5] && n >= tPol) {
                tPol = n.AddMilliseconds(1500);
                Polis(m);
            }
            if (on[6] && n >= tDmg) {
                tDmg = n.AddSeconds(1);
                Agir(m, true);
            }
        }
    }

    // ---- oyun hizi: TimeHandler.times degerlerini carpar, ozgunler saklanir
    void Zaman(Bellek m, bool zorla) {
        var th = Tk(Zm);
        if (th == 0)
            return;
        var l = m.Ptr(th + (ulong)A(Zm, "times"));
        var arr = l == 0 ? 0 : m.Ptr(l + 0x10);
        int n = l == 0 ? 0 : m.Val<int>(l + 0x18);
        if (arr == 0 || n is <= 0 or > 16)
            return;
        if (tPtr != th) {
            tPtr = th;
            tO = new float[n];
            for (int i = 0; i < n; i++)
                tO[i] = m.Val<float>(arr + 0x20 + (ulong)i * 4);
        }
        if (tO.Length != n)
            return;
        bool ch = false;
        for (int i = 0; i < n; i++) {
            float w = tO[i] > 0 ? tO[i] * gspeed / 100f : tO[i];
            var a = arr + 0x20 + (ulong)i * 4;
            if (Math.Abs(m.Val<float>(a) - w) > 1e-4f) {
                m.Put(a, w);
                ch = true;
            }
        }
        if (!ch && !zorla)
            return;
        // yalnizca oyun duraklamadiysa gecerli hiza gec
        var r = Y!.Calis(new Yon.Is(Y.Metot("UnityEngine.Time", "get_timeScale", 0, U), 0));
        if (r != null && r[0].Hata == 0 && m.Val<float>(r[0].R + 16) != 0)
            Y.Yap(new Yon.Is(Y.Metot(Zm, "ResetTimeScale", 0), th));
    }

    // ---- yurume hizi: oyuncunun kendi botu her zaman; BotManager (herkesle ortak) yalnizca ucuncu kisi kipinde
    void Yurume(Bellek m) {
        if (ply == 0)
            return;
        var bb = m.Ptr(ply + (ulong)A(Fh, "botBase"));
        if (!Y!.Sag(bb))
            return;
        ulong ow = bb + (ulong)A(Bb, "walkSpeed"), or_ = bb + (ulong)A(Bb, "runSpeed");
        if (wbPtr != bb) {
            wbPtr = bb;
            wbW = m.Val<float>(ow);
            wbR = m.Val<float>(or_);
        }
        Yaz(m, ow, wbW * speed / 100f);
        Yaz(m, or_, wbR * speed / 100f);
        var bm = Tk(Bm);
        if (bm == 0)
            return;
        ulong bw = bm + (ulong)A(Bm, "botWalkSpeed"), br = bm + (ulong)A(Bm, "botRunSpeed");
        if (bmPtr != bm) {
            bmPtr = bm;
            bmW = m.Val<float>(bw);
            bmR = m.Val<float>(br);
        }
        var ac = m.Ptr(bb + (ulong)A(Bb, "actionBase"));
        bool tps = ac != 0 && m.Ptr(m.Ptr(ac)) == Y.Sinif("TPSFightAction");
        int s = tps ? speed : 100;
        Yaz(m, bw, bmW * s / 100f);
        Yaz(m, br, bmR * s / 100f);
    }

    static void Yaz(Bellek m, ulong a, float v) {
        if (Math.Abs(m.Val<float>(a) - v) > 1e-4f)
            m.Put(a, v);
    }

    void Birak(Bellek m) {
        if (Y == null)
            return;
        lock (st) {
            speed = gspeed = 100;
            if (ply != 0 && Y.Sag(ply)) {
                GeriHepsi(m, godP);
                GeriHepsi(m, godT);
                PolisBirak();
                Agir(m, false);
                Yurume(m);
                Zaman(m, true);
            }
        }
    }

    protected override void Release(Bellek m) => Birak(m);
    protected override bool Can(string op) => true;

    // ---- konum
    bool Konum(Bellek m) {
        var t = Y!.Calis(new Yon.Is(Y.Metot("UnityEngine.Component", "get_transform", 0, U), ply));
        if (t == null || t[0].Hata != 0 || t[0].R == 0)
            return false;
        var v = Y.Calis(new Yon.Is(Y.Metot("UnityEngine.Transform", "get_position", 0, U), t[0].R));
        if (v == null || v[0].Hata != 0 || v[0].R == 0)
            return false;
        px = m.Val<float>(v[0].R + 16);
        py = m.Val<float>(v[0].R + 20);
        pz = m.Val<float>(v[0].R + 24);
        return true;
    }

    protected override Result Do(Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        if (m == null) {
            double b = op switch { "bmon" => money, "bpre" => prest, "bres" => res, "brel" => rel, "bday" => day, _ => 0 };
            switch (op) {
                case "bmon":
                    money += a;
                    break;
                case "bpre":
                    prest = Math.Min(9999, prest + a);
                    break;
                case "bres":
                    res = Math.Min(9999, res + a);
                    break;
                case "brel":
                    rel = Math.Min(100, rel + a);
                    break;
                case "bheal":
                    hp = max;
                    break;
                case "bspeed":
                    speed = a;
                    break;
                case "btimes":
                    gspeed = a;
                    break;
                case "bday":
                    day++;
                    break;
                case "bsave":
                    hasPos = true;
                    return new(true, "p_saved");
                case "bgo":
                    return hasPos ? new(true, "done") : new(false, "p_nopos");
            }
            double z = op switch { "bmon" => money, "bpre" => prest, "bres" => res, "brel" => rel, "bday" => day, _ => 0 };
            return new(true, op == "bitem" ? "given" : z != b ? "changed" : "done", op == "bitem" ? 0 : b, op == "bitem" ? a % 1000 : z);
        }
        lock (st) {
            if (ply == 0 || Y == null)
                return new(false, "notready");
            Result S(bool ok, string c = "done", double b = 0, double s = 0) => ok ? new(true, c, b, s) : new(false, "p_failed");
            if (t >= 0) {
                bool v = a == 1;
                switch (t) {
                    case 0:
                        if (v)
                            Ol(m, ply, godP);
                        else
                            GeriHepsi(m, godP);
                        break;
                    case 1:
                        if (v)
                            foreach (var f in team)
                                Ol(m, f, godT);
                        else
                            GeriHepsi(m, godT);
                        break;
                    case 2:
                        tStam = DateTime.MinValue;
                        break;
                    case 4:
                        tDur = DateTime.MinValue;
                        break;
                    case 5:
                        if (v) {
                            bool ok = Polis(m);
                            ArananiSil();
                            return S(ok);
                        }
                        PolisBirak();
                        break;
                    case 6:
                        Agir(m, v);
                        break;
                }
                return new(true, "done");
            }
            switch (op) {
                case "bmon": {
                        var mm = Tk(Mon);
                        if (mm == 0)
                            return S(false);
                        ulong o = mm + (ulong)A(Mon, "money");
                        int b = m.Val<int>(o);
                        long d = Math.Min(a, 2000000000L - b);
                        if (d <= 0)
                            return new(false, "b_max");
                        return S(Y.Yap(new Yon.Is(Y.Metot(Mon, "AddMoneyForEditor", 1), mm, Yon.B((int)d))), "changed", b, m.Val<int>(o));
                    }
                case "bpre": {
                        var p = Tk(Prs);
                        if (p == 0)
                            return S(false);
                        ulong o = p + (ulong)A(Prs, "currentPrestigePoints");
                        int b = m.Val<int>(o);
                        if (b >= 9999)
                            return new(false, "b_max");
                        return S(Y.Yap(new Yon.Is(Y.Metot(Prs, "Add", 1), p, Yon.B(a))), "changed", b, m.Val<int>(o));
                    }
                case "bres": {
                        var s = Tk(Src);
                        var sp = s == 0 ? 0 : m.Ptr(s + (ulong)A(Src, "SearchPoint"));
                        if (sp == 0)
                            return S(false);
                        ulong o = sp + (ulong)A(Lst, "_value");
                        int b = m.Val<int>(o);
                        if (b >= 9999)
                            return new(false, "b_max");
                        return S(Y.Yap(new Yon.Is(Y.Metot(Src, "AddSearchPoint", 1), s, Yon.B(a))), "changed", b, m.Val<int>(o));
                    }
                case "brel": {
                        var p = Tk(Pol);
                        var l = p == 0 ? 0 : m.Ptr(p + (ulong)A(Pol, "relationship"));
                        var g = Y.MetotN(l, "get_Value", 0);
                        double Oku() => Y.Calis(new Yon.Is(g, l)) is { } r && r[0].Hata == 0 ? m.Val<float>(r[0].R + 16) : -1;
                        if (g == 0)
                            return S(false);
                        double b = Oku();
                        if (b >= 100)
                            return new(false, "b_max");
                        return S(Y.Yap(new Yon.Is(Y.Metot(Pol, "AddRelationship", 1), p, Yon.B(a))), "changed", Math.Round(b), Math.Round(Oku()));
                    }
                case "bheal": {
                        int n = Toplu(Hepsi().Where(x => Can_(m, x) > 0), Fh, "HealMax", 0);
                        return n > 0 ? new(true, "b_healed", 0, n) : new(false, "b_none");
                    }
                case "barm": {
                        int e = A(Fh, "equippedArmor"), h = A(Fh, "armorHealth"), x = A(Fh, "armorMaxHealth");
                        var l = Hepsi().Where(f => m.Ptr(f + (ulong)e) != 0 && m.Val<float>(f + (ulong)h) < m.Val<float>(f + (ulong)x)).ToArray();
                        int n = Toplu(l, Fh, "RepairEquippedArmor", 0);
                        return n > 0 ? new(true, "b_armed", 0, n) : new(false, "b_none");
                    }
                case "bskl":
                    return S(Y.Yap(new Yon.Is(Y.Metot(Fh, "SetSkillLevel", 2), ply, Yon.B(a), Yon.B(10))));
                case "bskt":
                    return S(Toplu(Hepsi(), Fh, "SetSkillLevel", 2, Yon.B(a), Yon.B(10)) > 0);
                case "ball":
                    return S(Y.Yap([.. Enumerable.Range(0, 8).Select(i => new Yon.Is(Y.Metot(Fh, "SetSkillLevel", 2), ply, Yon.B(i), Yon.B(10)))]));
                case "bday": {
                        var th = Tk(Zm);
                        if (th == 0)
                            return S(false);
                        if (m.Val<byte>(th + (ulong)A(Zm, Bf("HasStarted"))) == 0 || m.Val<byte>(th + (ulong)A(Zm, "canTimeFlow")) == 0)
                            return new(false, "b_stop");
                        ulong o = th + (ulong)A(Zm, Bf("CurrentDay"));
                        int b = m.Val<int>(o);
                        return S(Y.Yap(new Yon.Is(Y.Metot(Zm, "AdvanceToNextDay", 0), th)), "changed", b, m.Val<int>(o));
                    }
                case "bhour": {
                        var th = Tk(Zm);
                        return S(th != 0 && Y.Yap(new Yon.Is(Y.Metot(Zm, "SetDayHour", 1), th, Yon.B(a / 24f))));
                    }
                case "btimes":
                    gspeed = a;
                    Zaman(m, true);
                    return new(true, "done");
                case "bspeed":
                    speed = a;
                    Yurume(m);
                    return new(true, "done");
                case "bsave":
                    if (inCar)
                        return new(false, "b_car");
                    hasPos = Konum(m);
                    return hasPos ? new(true, "p_saved") : new(false, "p_failed");
                case "bgo": {
                        if (inCar)
                            return new(false, "b_car");
                        if (!hasPos)
                            return new(false, "p_nopos");
                        var bb = m.Ptr(ply + (ulong)A(Fh, "botBase"));
                        var ag = Y.Sag(bb) ? m.Ptr(bb + (ulong)A(Bb, "NavMeshAgent")) : 0;
                        if (!Y.Sag(ag))
                            return S(false);
                        var r = Y.Calis(new Yon.Is(Y.Metot("UnityEngine.AI.NavMeshAgent", "Warp", 1, Ai), ag, Yon.V3(px, py, pz)));
                        return S(r != null && r[0].Hata == 0 && (Y.Deger(r[0].R) & 255) != 0);
                    }
                case "bcar": {
                        var cp = Tk(Clb);
                        var car = cp == 0 ? 0 : m.Ptr(cp + (ulong)A(Clb, "activeCar"));
                        if (!Y.Sag(car)) {
                            var pc = Tk(Pcm);
                            car = pc == 0 ? 0 : m.Ptr(pc + (ulong)A(Pcm, "currentDrivingCustomCarController"));
                        }
                        if (!Y.Sag(car) || m.Val<byte>(car + (ulong)A(Cc, "isExploded")) != 0)
                            return new(false, "b_nocar");
                        bool ok = Y.Yap(new Yon.Is(Y.Metot(Cc, "LoadCurrentHealth", 1), car, Yon.B(-1)));
                        var ad = m.Ptr(car + (ulong)A(Cc, "arcadeDamageSystem"));
                        if (Y.Sag(ad))
                            Y.Yap(new Yon.Is(Y.Metot(Ads, "ResetDeformation", 0), ad));
                        return S(ok);
                    }
                case "bitem": {
                        var e = E.Get(a, out int n);
                        if (e == null)
                            return new(false, "bad");
                        var db = Tk(Idb);
                        var inv = m.Ptr(ply + (ulong)A(Fh, "inventoryContainer"));
                        if (db == 0 || inv == 0)
                            return S(false);
                        var r = Y.Calis(new Yon.Is(Y.Metot(Idb, "GetItemByID", 1), db, e.Kod));
                        if (r == null || r[0].Hata != 0)
                            return S(false);
                        if (r[0].R == 0)
                            return new(false, "b_noitem");
                        var z = Y.Calis(new Yon.Is(Y.Metot(Inv, "TryAddItem", 2), inv, r[0].R, Yon.B(n)));
                        if (z == null || z[0].Hata != 0)
                            return S(false);
                        return (Y.Deger(z[0].R) & 255) != 0 ? new(true, "given", 0, n) : new(false, "b_full");
                    }
            }
        }
        return new(false, "bad");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = (int)Math.Clamp(hp, 0, Math.Max(1, max));
        j["max"] = (int)Math.Max(1, max);
        j["money"] = money;
        j["prest"] = prest;
        j["res"] = res;
        j["day"] = day;
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = hasPos;
    }

    protected override void StartFake() {
        hp = 164;
        max = 220;
        money = 48250;
        prest = 120;
        res = 12;
        day = 14;
        rel = 50;
        base.StartFake();
    }

    /// eksik alan, islev ve esya adlari (test/canli yazar)
    internal string Yerler {
        get {
            if (Y == null)
                return "yok";
            var b = Eksik();
            var db = Tk(Idb);
            var yok = new List<string>();
            if (db != 0)
                foreach (var g in E.All.Chunk(24)) {
                    var mt = Y.Metot(Idb, "GetItemByID", 1);
                    var r = Y.Calis([.. g.Select(x => new Yon.Is(mt, db, x.Kod))]);
                    for (int i = 0; r != null && i < g.Length; i++)
                        if (r[i].Hata != 0 || r[i].R == 0)
                            yok.Add(g[i].Kod);
                }
            return "eksik: " + string.Join(" ", b) + " | esya yok: " + string.Join(", ", yok) + $" | oyuncu {ply:X} takim {team.Length} para {money} gun {day}";
        }
    }
}
