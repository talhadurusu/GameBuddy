namespace GameBuddy;

/// Echoes of the End. Can, entropi ve drenaj degerleri dogrudan yazilir; yetenek puani oyunun AddSkillPoint isleviyle eklenir.
public sealed class Echo : UePaket {
    public override string Id => "echo";
    public override string Title => "Echoes of the End";
    public override string[] Procs => ["TheDarken-Win64-Shipping"];
    public override string Exe => "TheDarken.exe";
    public override string[] Folders => ["Echoes_of_the_End", "Echoes of the End"];
    // 1-5 anahtarlar, 6 konum kaydet, 7 yetenek puani, 8 iyiles, 9 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    protected override string[] Tog => ["egod", "eent", "edrn", "eone", "efrz"];

    protected override Dictionary<string, (int, int)> Adds { get; } = new() {
        ["eskill"] = (1, 50),
        ["eheal"] = (0, 0),
        ["esave"] = (0, 0),
        ["ego"] = (0, 0),
        ["espeed"] = (50, 300),
        ["egame"] = (50, 200)
    };

    protected override bool Ok(string op, int a) =>
        op switch {
            "espeed" => a is 50 or 100 or 125 or 150 or 200 or 300,
            "egame" => a is 50 or 75 or 100 or 150 or 200,
            _ => true
        };

    float hp, max, en, enMax, dr, drMax;
    int sp = -1, spAt;
    DateTime enemyT;
    readonly HashSet<ulong> frozen = [];
    readonly Dictionary<ulong, bool> boss = [];
    ulong bossWorld;

    protected override bool Setup(Ue u) {
        if (u.Class("RynCharacterBase") == 0 || u.Off("CharacterBase", "CurrentHealth") < 0 || u.Off("RynCharacterBase", "BaseStats") < 0)
            return false;
        spAt = 0; // "mov eax,[rcx+x]" : harcanmamis yetenek puani
        var c = u.Code(u.Func("TechTreeManager", "GetAvailableSkillPoints"));
        var b = new byte[48];
        if (c != 0 && M!.Read(c, b))
            for (int i = 0; i < 40; i++)
                if (b[i] == 0x8B && b[i + 1] == 0x81 && b[i + 6] == 0x41 && b[i + 7] == 0x89) {
                    int o = BitConverter.ToInt32(b, i + 2);
                    if (o > 0x28 && o < u.Size(u.Class("TechTreeManager")) + 0x40)
                        spAt = o;
                }
        return true;
    }

    float Stat(Ue u, Bellek m, string f) {
        float v = 0;
        foreach (var (k, s) in new[] { ("BaseStats", "PlayerBaseStats"), ("AdditionalStats", "PlayerAdditionalStats") }) {
            int o = u.Off(s, f);
            if (o >= 0)
                v += m.Val<float>(u.At(P, k) + (ulong)o);
        }
        return float.IsFinite(v) && v is > 0 and < 100000 ? v : 0;
    }

    protected override bool ReadGame(Ue u, Bellek m) {
        var p = u.Pawn;
        if (p == 0 || !u.IsA(p, "RynCharacterBase")) {
            P = 0;
            return false;
        }
        P = p;
        max = Stat(u, m, "MaxHealth");
        enMax = Stat(u, m, "MaxEntropy");
        drMax = Stat(u, m, "MaxDrain");
        hp = m.Val<float>(u.At(p, "CurrentHealth"));
        en = m.Val<float>(u.At(p, "CurrentEntropy"));
        dr = m.Val<float>(u.At(p, "CurrentDrain"));
        if (max <= 0 || !float.IsFinite(hp))
            return false;
        if (hp > max)
            hp = max;
        var t = spAt > 0 ? u.Instance("TechTreeManager") : 0;
        sp = t == 0 ? -1 : m.Val<int>(t + (ulong)spAt);
        if (sp is < 0 or > 100000)
            sp = -1;
        return true;
    }

    bool Boss(Ue u, ulong e) {
        if (u.World != bossWorld) {
            boss.Clear();
            bossWorld = u.World;
        }
        if (!boss.TryGetValue(e, out var b)) {
            var f = u.Func(u.ClassOf(e), "IsBoss");
            var r = CallFn(e, f);
            boss[e] = b = r == null || r[u.Param(f, "ReturnValue")] != 0;
        }
        return b;
    }

    protected override void HoldGame(Ue u, Bellek m) {
        if (on[0] && max > 0 && m.Val<float>(u.At(P, "CurrentHealth")) is > 0 and < 900000)
            m.Put(u.At(P, "CurrentHealth"), 1e6f); // oyun hasardan sonra en yuksek cana indirir, tek vurus oldurmez
        if (on[1] && enMax > 0 && m.Val<float>(u.At(P, "CurrentEntropy")) < enMax)
            m.Put(u.At(P, "CurrentEntropy"), enMax);
        if (on[2] && drMax > 0 && m.Val<float>(u.At(P, "CurrentDrain")) < drMax)
            m.Put(u.At(P, "CurrentDrain"), drMax);
        if ((on[3] || on[4]) && DateTime.Now > enemyT) {
            enemyT = DateTime.Now.AddMilliseconds(150);
            foreach (var e in u.Actors("EnemyCharacterBase")) {
                var a = u.At(e, "CurrentHealth");
                if (on[3] && m.Val<float>(a) is > 1 and < 1000000 && !Boss(u, e))
                    m.Put(a, 1f);
                if (on[4]) {
                    var d = u.At(e, "CustomTimeDilation");
                    if (d != 0 && m.Val<float>(d) > .02f) {
                        m.Put(d, .01f);
                        frozen.Add(e);
                    }
                }
            }
        }
    }

    void Off(Ue u, Bellek m, int i) {
        if (i == 0 && m.Val<float>(u.At(P, "CurrentHealth")) > max && max > 0)
            m.Put(u.At(P, "CurrentHealth"), max);
        if (i == 4) {
            foreach (var e in frozen)
                if (u.Alive(e)) {
                    var a = u.At(e, "CustomTimeDilation");
                    if (a != 0 && m.Val<float>(a) < .02f)
                        m.Put(a, 1f);
                }
            frozen.Clear();
        }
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
                "eskill" => sp >= 0 && U is { Vidx: >= 0 },
                "ego" => HasPos,
                "esave" or "eone" => U is { Vidx: >= 0 },
                "eent" => enMax > 0,
                "edrn" => drMax > 0,
                _ => true
            };

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) {
        int t = Array.IndexOf(Tog, op);
        bool f = u == null || m == null;
        if (t >= 0) {
            if (a == 0 && !f)
                Off(u!, m!, t);
            return new(true, "done");
        }
        switch (op) {
            case "espeed":
                return new(SetSpeed(m, a), "done");
            case "egame":
                return new(SetGame(m, a), "done");
            case "esave":
                return SavePos() ? new(true, "p_saved") : new(false, "p_failed");
            case "ego":
                return !HasPos ? new(false, "p_nopos") : GoPos() ? new(true, "done") : new(false, "noreply");
            case "eheal":
                if (f) {
                    hp = max;
                    en = enMax;
                    dr = drMax;
                } else {
                    if (!on[0])
                        m!.Put(u!.At(P, "CurrentHealth"), max);
                    if (enMax > 0)
                        m!.Put(u!.At(P, "CurrentEntropy"), enMax);
                    if (drMax > 0)
                        m!.Put(u!.At(P, "CurrentDrain"), drMax);
                }
                return new(true, "done");
        }
        if (f) {
            sp += a;
            return new(true, "changed", sp - a, sp);
        }
        var tt = u!.Instance("TechTreeManager");
        int b = m!.Val<int>(tt + (ulong)spAt);
        if (tt == 0 || Call(tt, "AddSkillPoint", ("Amount", a)) == null)
            return new(false, "noreply");
        int z = m.Val<int>(tt + (ulong)spAt);
        return z > b ? new(true, "changed", b, z) : new(false, "p_failed");
    }

    protected override void Fill(Dictionary<string, object> j) {
        j["hp"] = Math.Ceiling(hp);
        j["max"] = Math.Round(max);
        j["en"] = Math.Round(en);
        j["dr"] = Math.Round(dr);
        j["sp"] = sp;
        j["speed"] = speed;
        j["gspeed"] = gspeed;
        j["pos"] = HasPos;
    }

    protected override void StartFake() {
        hp = 84;
        max = 120;
        en = 70;
        enMax = 100;
        dr = 45;
        drMax = 100;
        sp = 4;
        base.StartFake();
    }
}
