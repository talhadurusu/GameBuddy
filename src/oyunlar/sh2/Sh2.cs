namespace GameBuddy;

/// Silent Hill 2 (2024). Sinirsiz mermi oyunun kendi anahtaridir; can ve esya sayilari dogrudan yazilir, esya oyunun CollectItem isleviyle eklenir.
public sealed class Sh2 : UePaket {
    public override string Id => "sh2";
    public override string Title => "Silent Hill 2";
    public override string[] Procs => ["SHProto-Win64-Shipping"];
    public override string Exe => "SHProto.exe";
    public override string[] Folders => ["SILENT HILL 2"];
    // 1-5 anahtarlar, 6 konum kaydet, 7 mermi, 8 iyiles, 9 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["hgod", "hammo", "hone", "hfrz", "hmed"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["hbul"] = (1, 200),
        ["hdrink"] = (1, 99),
        ["hsyr"] = (1, 99),
        ["hitem"] = (1, 99999),
        ["hheal"] = (0, 0),
        ["hsave"] = (0, 0),
        ["hgo"] = (0, 0),
        ["hspeed"] = (50, 300),
        ["hgame"] = (50, 200)
    };

    static readonly Esya E = new("sh2_esya.txt");
    public override string Items => E.Json;
    static readonly string[] Say = ["HandgunAmmo", "ShotgunAmmo", "RifleAmmo", "HealthDrink", "Syringe"];
    readonly int[] n = new int[5];
    readonly ulong[] fn = new ulong[5];
    int ammo;
    float hp;
    ulong H, I;
    DateTime enemyT;
    readonly HashSet<ulong> frozen = [];

    protected override bool Ok(string op, int a) =>
        op switch {
            "hitem" => E.Get(a, out _) != null,
            "hspeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "hgame" => a is 50 or 75 or 100 or 150 or 200,
            _ => true
        };

    protected override bool Setup(Ue u) {
        if (u.Class("SHCharacterPlay") == 0 || u.Off("SHCharacterPlayHealthComponent", "HealthValue") < 0)
            return false;
        ammo = 0; // "cmp byte [rcx+x],0 / sete" : oyunun sinirsiz mermi anahtarinin yeri
        var c = u.Code(u.Func("SHCharacterPlayItemsComponent", "SHDebug_Character_Items_UnlimitedAmmo"));
        var b = new byte[64];
        if (c != 0 && M!.Read(c, b))
            for (int i = 0; i < 50; i++)
                if (b[i] == 0x80 && b[i + 1] == 0xB9 && b[i + 6] == 0 && b[i + 7] == 0x0F && b[i + 8] == 0x94) {
                    int o = BitConverter.ToInt32(b, i + 2);
                    if (o > 0xA0 && o < u.Size(u.Class("SHCharacterPlayItemsComponent")))
                        ammo = o;
                }
        frozen.Clear();
        return true;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "SHCharacterPlay")) {
            P = 0;
            return false;
        }
        H = u.Obj(p, "Health");
        I = u.Obj(p, "Items");
        if (H == 0 || I == 0) {
            P = 0;
            return false;
        }
        P = p;
        hp = m.Val<float>(u.At(H, "HealthValue"));
        if (!float.IsFinite(hp))
            return false;
        if (hp > 100)
            hp = 100;
        for (int i = 0; i < 5; i++) {
            if (fn[i] == 0)
                fn[i] = u.FName(Say[i]);
            n[i] = 0;
        }
        Each(u, m, (a, id, q) => {
            int i = Array.IndexOf(fn, id);
            if (i >= 0)
                n[i] += q;
        });
        return true;
    }

    void Each(Ue u, Bellek m, Action<ulong, ulong, int> f) {
        var a = u.At(I, "CollectedItems");
        var d = m.Ptr(a);
        int c = m.Val<int>(a + 8);
        if (a == 0 || d == 0 || c is < 1 or > 600)
            return;
        for (int i = 0; i < c; i++) {
            var e = d + (ulong)i * 12;
            f(e, m.Val<ulong>(e), m.Val<int>(e + 8));
        }
    }

    protected override void HoldGame(Ue u, Bellek m) {
        if (on[0] && m.Val<float>(u.At(H, "HealthValue")) is > 0 and < 900000)
            m.Put(u.At(H, "HealthValue"), 1e6f); // oyun hasardan sonra 100'e indirir, tek vurus oldurmez
        if (on[1] && ammo > 0 && m.Val<byte>(I + (ulong)ammo) == 0)
            m.Put(I + (ulong)ammo, (byte)1);
        if (on[4])
            Each(u, m, (e, id, q) => {
                int i = Array.IndexOf(fn, id);
                if (i >= 3 && q is > 0 and < 3)
                    m.Put(e + 8, 3);
            });
        if ((on[2] || on[3]) && DateTime.Now > enemyT) {
            enemyT = DateTime.Now.AddMilliseconds(150);
            foreach (var e in u.Actors("SHAICharacter")) {
                if (on[2]) {
                    var h = u.Obj(e, "healthComponent");
                    var a = u.At(h, "_Health");
                    if (a != 0 && m.Val<float>(a) is > 1 and < 100000)
                        m.Put(a, 1f);
                }
                if (on[3])
                    Freeze(u, m, e);
            }
        }
    }

    void Freeze(Ue u, Bellek m, ulong e) {
        var a = u.At(e, "CustomTimeDilation");
        if (a != 0 && m.Val<float>(a) > .02f) {
            m.Put(a, .01f);
            frozen.Add(e);
        }
    }

    void Thaw(Ue u, Bellek m) {
        foreach (var e in frozen)
            if (u.Alive(e)) {
                var a = u.At(e, "CustomTimeDilation");
                if (a != 0 && m.Val<float>(a) < .02f)
                    m.Put(a, 1f);
            }
        frozen.Clear();
    }

    void Off(Ue u, Bellek m, int i) {
        if (i == 0 && m.Val<float>(u.At(H, "HealthValue")) > 100)
            m.Put(u.At(H, "HealthValue"), 100f);
        if (i == 1 && ammo > 0)
            m.Put(I + (ulong)ammo, (byte)0);
        if (i == 3)
            Thaw(u, m);
    }

    protected override void Release(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u)
            if (u.Alive(P)) {
                for (int i = 0; i < on.Length; i++)
                    if (on[i]) {
                        on[i] = false;
                        Off(u, m, i);
                    }
                base.Release(m);
            }
    }

    protected override bool Can(string op) =>
        Fake
            || op switch {
                "hammo" => ammo > 0,
                "hgo" => HasPos,
                "hbul" or "hdrink" or "hsyr" or "hitem" or "hsave" => U is { Vidx: >= 0 },
                _ => true
            };

    Result Give(Ue u, Bellek m, string kod, int q, string code = "changed") {
        var id = u.FName(kod);
        if (id == 0)
            return new(false, "p_failed");
        int Cnt() {
            int c = 0;
            Each(u, m, (_, x, k) => {
                if (x == id)
                    c += k;
            });
            return c;
        }
        int b = Cnt();
        if (Call(I, "CollectItem", ("ItemDataRowName", id), ("ItemQuantity", q), ("AddNewItemFlag", true)) == null)
            return new(false, "noreply");
        int z = Cnt();
        return z > b ? new(true, code, code == "changed" ? b : 0, code == "changed" ? z : q) : new(false, "p_failed");
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            if (a == 0 && !f)
                Off(u!, m!, t);
            return new(true, "done");
        }
        switch (op) {
            case "hspeed":
                return new(SetSpeed(m, a), "done");
            case "hgame":
                return new(SetGame(m, a), "done");
            case "hsave":
                return SavePos() ? new(true, "p_saved") : new(false, "p_failed");
            case "hgo":
                return !HasPos ? new(false, "p_nopos") : GoPos() ? new(true, "done") : new(false, "noreply");
            case "hheal":
                if (f)
                    hp = 100;
                else if (!on[0])
                    m!.Put(u!.At(H, "HealthValue"), 100f);
                return new(true, "done");
        }
        var it = op == "hitem" ? E.Get(a, out a) : null;
        string kod = it?.Kod ?? (op == "hdrink" ? "HealthDrink" : op == "hsyr" ? "Syringe" : "HandgunAmmo");
        if (f) {
            int i = Array.IndexOf(Say, kod);
            if (i < 0)
                return new(true, "given", 0, a);
            n[i] += a;
            return new(true, it != null ? "given" : "changed", n[i] - a, n[i]);
        }
        return Give(u!, m!, kod, a, it != null ? "given" : "changed");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = Math.Ceiling(hp);
        j["max"] = 100;
        for (int i = 0; i < 5; i++)
            j["n" + i] = n[i];
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = HasPos;
    }

    protected override void StartFake() {
        hp = 62;
        n[0] = 34;
        n[1] = 11;
        n[2] = 6;
        n[3] = 4;
        n[4] = 2;
        base.StartFake();
    }
}
