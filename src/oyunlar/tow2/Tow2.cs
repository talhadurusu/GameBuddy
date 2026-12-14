using System.Diagnostics;
using System.IO;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace GameBuddy;

/// Oyun baglantisi: paylasimli bellekten canli durumu okur, komutlari oyuna gonderir. Pencere ve telefon ayni kapidan (Exec) gecer.
public sealed class Tow2 : Pack {
    public override string Id => "tow2";
    public override string Title => "The Outer Worlds 2";
    public override string[] Procs => ["TheOuterWorlds2-Win64-Shipping", "TheOuterWorlds2-WinGDK-Shipping"];
    public override string Exe => "TheOuterWorlds2.exe";
    public override string[] Folders => ["The Outer Worlds 2", "TheOuterWorlds2"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68]; // Num1..Num8
    const nint Magic = 0x7A000000;
    public const int DllVer = 9;

    [StructLayout(LayoutKind.Sequential)]
    public struct State {
        public uint Magic, Beat;
        public int Cal;
        public uint Mask;
        public int Ready, Level, Skill, Perk, Xp;
        public float Hp, MaxHp, Dil;
        public int Money, God, Ammo, Enc, Paused, Objs, Sane, Ver, DJump, MatCount, MinHp, Ttd, Stam, Inv;
    } // tow2.c ile ayni sira

    /// Komut tanimi: tow2.c komut no, ust sinir, gereken fonksiyon biti (-1 yok), gereken dll surumu
    record Op(int Cmd, int Min, int Max, int Bit, int Ver = 1);

    static readonly Dictionary<string, Op> Ops = new() {
        ["money"] = new(1, 1, 10000000, 3),
        ["skill"] = new(2, 1, 900, -1),
        ["perk"] = new(3, 1, 500, 4),
        ["xp"] = new(4, 1, 1000000, 5),
        ["companion"] = new(8, 1, 50, 14),
        ["respec"] = new(6, 0, 0, 7),
        ["maxskills"] = new(5, 0, 0, 6),
        ["heal"] = new(7, 0, 0, 8),
        ["speed"] = new(9, 50, 300, 13),
        ["mats"] = new(13, 1, 99999, 24, 3),
        ["recipes"] = new(14, 0, 0, 25, 3),
        ["item"] = new(26, 0, 65535, 30, 8),
        ["key"] = new(28, 1, 50, 30, 9),
        ["god"] = new(20, 0, 1, 9),
        ["minhp"] = new(23, 0, 1, 26, 4),
        ["ammo"] = new(21, 0, 1, 11),
        ["enc"] = new(22, 0, 1, 12),
        ["dj"] = new(12, 0, 1, 15, 2),
        ["ttd"] = new(24, 0, 1, 28, 5),
        ["stam"] = new(25, 0, 1, 29, 5),
        ["inv"] = new(27, 0, 1, 31, 8)
    };

    public record Item(int Id, string Kind, string Type, string Name);
    readonly Item[] all;
    readonly string itemsJson;
    public override string Items => itemsJson;
    readonly uint msg = W.RegisterWindowMessage("TOW2Trainer.Cmd");
    readonly SemaphoreSlim one = new(1);
    readonly object gate = new();
    State st;
    bool live;
    string status = "closed", detail = "";
    nint win;
    DateTime injectAt, beatAt;
    uint lastBeat;
    MemoryMappedFile? map;
    MemoryMappedViewAccessor? view;
    int mapPid;
    bool risky;

    public Tow2() {
        using var r = new StreamReader(typeof(Tow2).Assembly.GetManifestResourceStream("esyalar.txt")!);
        all = r.ReadToEnd()
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select((l, i) => (x: l.Split('|'), i))
            .Select(p => new Item(p.i, p.x[0], p.x[1], p.x[2]))
            .ToArray();
        itemsJson = JsonSerializer.Serialize(all.Select(x => new object[] { x.Id, x.Kind, x.Type, x.Name, Count(x) }));
    }

    protected override void StartFake() {
        live = true;
        status = "ready";
        st = new() {
            Ready = 1,
            Cal = 1,
            Mask = uint.MaxValue,
            Level = 12,
            Skill = 10,
            Perk = 5,
            Xp = 3579,
            Money = 48250,
            Hp = 182,
            MaxHp = 240,
            Dil = 1,
            God = 0,
            Sane = 1,
            Ver = DllVer,
            DJump = 1,
            MatCount = 1,
            MinHp = 10
        };
        Publish();
    }

    static int Count(Item x) => x.Kind != "Sarf" ? 1 : x.Type == "Mermi" ? 200 : 10;

    protected override void Loop() {
        while (!stop) {
            try {
                Step();
            } catch (Exception e) {
                status = "error";
                detail = e.Message;
            }
            Publish();
            Thread.Sleep(Pid == 0 ? 300 : 150);
        }
    }

    protected override void Closing() {
        if (live)
            Send(40, 0);
    }

    void Unmap() {
        view?.Dispose();
        map?.Dispose();
        view = null;
        map = null;
        mapPid = 0;
        lock (gate) {
            live = false;
            st = default;
        }
    }

    void Step() {
        int pid = Pid;
        win = pid == 0 ? 0 : W.Find(pid);
        detail = "";
        if (pid == 0) {
            Unmap();
            risky = false;
            status = Idle;
            return;
        }
        if (mapPid != pid)
            Unmap();
        if (map == null) {
            try {
                map = MemoryMappedFile.OpenExisting($"Local\\TOW2Trainer.{pid}", MemoryMappedFileRights.Read);
                view = map.CreateViewAccessor(0, 4096, MemoryMappedFileAccess.Read);
                mapPid = pid;
                beatAt = DateTime.Now;
                risky = RiskyScreen();
            } catch (FileNotFoundException) {
                if (win == 0) {
                    status = "opening";
                    return;
                }
                if (DateTime.Now < injectAt)
                    return;
                injectAt = DateTime.Now.AddSeconds(15);
                status = "connecting";
                Publish();
                Injector.Inject(pid);
                return;
            }
        }
        view!.Read(0, out State s);
        if (s.Beat != lastBeat) {
            lastBeat = s.Beat;
            beatAt = DateTime.Now;
        }
        bool l = DateTime.Now - beatAt < TimeSpan.FromSeconds(2) && s.Cal != 2;
        lock (gate) {
            st = s;
            live = l;
        }
        status = s.Cal == 2
            ? "unknown"
            : !l ? "busy" : s.Cal != 1 ? "calibrating" : s.Ready == 0 ? "menu" : s.Paused == 1 ? "paused" : "ready";
    }

    static bool Can(in State s, Op o) => (o.Bit < 0 || (s.Mask >> o.Bit & 1) != 0) && s.Ver >= o.Ver;

    void Publish() {
        State s;
        bool l;
        lock (gate) {
            s = st;
            l = live;
        }
        Live = l;
        bool on = l && s.Ready == 1;
        var can =
            Ops.ToDictionary(k => k.Key, k => on && Can(s, k.Value) && (k.Key != "skill" || s.Sane == 1) && (k.Key != "dj" || s.DJump >= 0));
        Json = JsonSerializer.Serialize(new {
            status,
            detail,
            on,
            old = on && s.Ver < DllVer,
            risky,
            can,
            sane = s.Sane == 1,
            level = s.Level,
            skill = s.Skill,
            perk = s.Perk,
            xp = s.Xp,
            money = s.Money,
            hp = Math.Round(F(s.Hp)),
            max = Math.Round(F(s.MaxHp)),
            speed = (int)Math.Round(F(s.Dil) * 100),
            mat = s.MatCount,
            tog = new {
                god = s.God == 1,
                minhp = s.MinHp > 0,
                ammo = s.Ammo == 1,
                enc = s.Enc == 1,
                dj = s.DJump == 1,
                ttd = s.Ttd == 1,
                stam = s.Stam == 1,
                inv = s.Inv == 1
            }
        });
    }

    static double F(float v) => float.IsFinite(v) ? v : 0;

    int? Send(int c, int a) {
        var w = win;
        if (w == 0 || W.SendMessageTimeout(w, msg, c, a, 2, c is 26 or 27 or 28 ? 15000u : 2500u, out nint r) == 0 || r < Magic)
            return null;
        return (int)(r - Magic);
    }

    static long Metric(string op, in State s) =>
        op switch {
            "money" => s.Money,
            "skill" => s.Skill,
            "perk" => s.Perk,
            "xp" => (long)s.Level * 10000000 + s.Xp,
            "heal" => (long)Math.Round(F(s.Hp)),
            _ => -1
        };

    public override async Task<Result> Exec(string op, int a) {
        if (!Ops.TryGetValue(op, out var o) || a < o.Min || a > o.Max || (op == "item" && a >= all.Length)
            || (op == "speed" && a is not (50 or 100 or 150 or 200 or 300)))
            return new(false, "bad");
        await one.WaitAsync();
        try {
            State s;
            lock (gate)
                s = st;
            if (!live || s.Ready != 1)
                return new(false, "notready");
            if (!Can(s, o))
                return new(false, s.Ver < o.Ver ? "restart" : "unsupported");
            if (op == "heal" && s.Hp >= s.MaxHp - .5f)
                return new(true, "full");
            int arg = op == "item" ? a | Count(all[a]) << 16 : op == "minhp" ? a * 10 : a;
            long before = Metric(op, s);
            int? r = Fake ? FakeRun(op, a) : await Task.Run(() => Send(o.Cmd, arg));
            if (r == null)
                return new(false, op is "item" or "key" ? "noreplyitem" : "noreply");
            if (r <= 0)
                return new(false, "failed");
            if (op is "item" or "key")
                return r == 2 ? new(true, "given") : new(false, "notseen");
            if (before >= 0) {
                long now = before;
                for (int i = 0; i < 12; i++) {
                    lock (gate)
                        now = Metric(op, st);
                    if (now != before)
                        break;
                    await Task.Delay(100);
                }
                if (op == "xp") {
                    State x;
                    lock (gate)
                        x = st;
                    return now != before ? new(true, "xp", s.Level, x.Level) : new(false, "same", s.Xp, x.Xp);
                }
                return now != before ? new(true, "changed", before, now) : new(false, "same", before, now);
            }
            return new(true, "done");
        } finally {
            one.Release();
        }
    }

    int? FakeRun(string op, int a) {
        lock (gate) {
            switch (op) {
                case "money":
                    st.Money += a;
                    break;
                case "skill":
                    st.Skill += a;
                    break;
                case "perk":
                    st.Perk += a;
                    break;
                case "xp":
                    st.Level++;
                    break;
                case "heal":
                    st.Hp = st.MaxHp;
                    break;
                case "speed":
                    st.Dil = a / 100f;
                    break;
                case "god":
                    st.God = a;
                    break;
                case "minhp":
                    st.MinHp = a * 10;
                    break;
                case "ammo":
                    st.Ammo = a;
                    break;
                case "enc":
                    st.Enc = a;
                    break;
                case "dj":
                    st.DJump = a;
                    break;
                case "ttd":
                    st.Ttd = a;
                    break;
                case "stam":
                    st.Stam = a;
                    break;
                case "inv":
                    st.Inv = a;
                    break;
                case "item":
                case "key":
                    return 2;
            }
        }
        Publish();
        return 1;
    }

    // tam ekran (exclusive) + DLSS kare uretimi: pencere degistirince oyun "DLSSG present failed" ile dusebiliyor
    static bool RiskyScreen() {
        try {
            var t =
                File.ReadAllText(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    @"Arkansas\Saved\Config\Windows\GameUserSettings.ini"));
            bool L(string p) => Regex.IsMatch(t, "(?m)^" + p + "\\r?$");
            return L("FullscreenMode=0") && L("FrameGenerationMethod=(?!None|Off).+") && !L("DLSSFrameGenerationMode=Off");
        } catch {
            return false;
        }
    }
}
