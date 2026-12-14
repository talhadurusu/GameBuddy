using System.IO;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;

namespace GameBuddy;

/// S.T.A.L.K.E.R. 2: st2.dll oyunun kendi komutlarini cagirir; burasi paylasimli bellekten durumu okur, komutlari gonderir.
public sealed class St2 : Pack {
    public override string Id => "st2";
    public override string Title => "S.T.A.L.K.E.R. 2";
    public override string[] Procs => ["Stalker2-Win64-Shipping", "Stalker2-WinGDK-Shipping"];
    public override string Exe => "Stalker2.exe";
    public override string[] Folders => ["S.T.A.L.K.E.R. 2 Heart of Chornobyl"];
    // sayi tuslari: 1-6 anahtarlar, 7 para, 8 iyiles, 9 konuma don
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69];
    const nint Magic = 0x7A000000;
    const string Dll = "st2.dll", Wnd = "UnrealWindow";
    const int SidAt = 2048;

    [StructLayout(LayoutKind.Sequential)]
    struct State {
        public uint Magic, Beat;
        public int Ver, Cal;
        public uint Can, Tog;
        public int Ready, Money, Speed, Pos;
        public float Hp, HpMax, Kg, Rad, Hun, Bleed;
    } // st2.c ile ayni sira

    /// st2.c komut no, sinirlar, "yapilabilir" biti
    record Op(int Cmd, int Min, int Max, int Bit);
    static readonly string[] Tog = ["sgod", "sstam", "sammo", "smag", "sgun", "skg", "sneed", "srad"];
    static readonly Dictionary<string, Op> Ops = Build();

    static Dictionary<string, Op> Build() {
        var d = new Dictionary<string, Op> {
            ["smoney"] = new(1, 1, 10000000, 8),
            ["sitem"] = new(2, 1, 999999, 9),
            ["sskip"] = new(3, 1, 24, 10),
            ["swea"] = new(4, 0, 6, 11),
            ["sstop"] = new(5, 0, 0, 12),
            ["sheal"] = new(6, 0, 0, 13),
            ["ssave"] = new(7, 0, 0, 14),
            ["sgo"] = new(8, 0, 0, 15),
            ["sspeed"] = new(9, 50, 300, 16)
        };
        for (int i = 0; i < Tog.Length; i++)
            d[Tog[i]] = new(20 + i, 0, 1, i);
        return d;
    }

    // esya listesi: tur|alt tur|ad|kod
    record Item(string Kind, string Type, string Name, string Sid);
    readonly Item[] all;
    readonly string itemsJson;
    public override string Items => itemsJson;

    static int Max(Item x) => x.Kind switch { "mermi" => 999, "sarf" => 50, "artefakt" => 10, _ => 5 };

    public St2() {
        using var r = new StreamReader(typeof(St2).Assembly.GetManifestResourceStream("st2_esya.txt")!);
        all = r.ReadToEnd()
            .Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(l => l.Trim().Split('|'))
            .Select(p => new Item(p[0], p[1], p[2], p[3]))
            .ToArray();
        itemsJson = JsonSerializer.Serialize(all.Select((x, i) => new object[] { i, x.Kind, x.Type, x.Name, Max(x) }));
    }

    readonly uint msg = W.RegisterWindowMessage("GameBuddy.St2.Cmd");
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
        win = pid == 0 ? 0 : W.Find(pid, Wnd);
        detail = "";
        if (pid == 0) {
            Unmap();
            status = Idle;
            return;
        }
        if (mapPid != pid)
            Unmap();
        if (map == null) {
            try {
                map = MemoryMappedFile.OpenExisting($"Local\\GameBuddy.St2.{pid}", MemoryMappedFileRights.ReadWrite);
                view = map.CreateViewAccessor(0, 4096, MemoryMappedFileAccess.ReadWrite);
                mapPid = pid;
                beatAt = DateTime.Now;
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
                Injector.Inject(pid, Dll);
                return;
            }
        }
        view!.Read(0, out State s);
        if (s.Beat != lastBeat) {
            lastBeat = s.Beat;
            beatAt = DateTime.Now;
        }
        bool l = DateTime.Now - beatAt < TimeSpan.FromSeconds(2) && s.Cal == 1;
        lock (gate) {
            st = s;
            live = l;
        }
        status = s.Cal == 2
            ? "unknown"
            : DateTime.Now - beatAt >= TimeSpan.FromSeconds(2) ? "busy" : s.Cal != 1 ? "calibrating" : s.Ready == 0 ? "menu" : "ready";
    }

    void Publish() {
        State s;
        bool l;
        lock (gate) {
            s = st;
            l = live;
        }
        Live = l;
        bool on = l && s.Ready == 1;
        bool bit(uint m, int i) => on && (m >> i & 1) != 0;
        static double f(float v) => float.IsFinite(v) ? Math.Round(v, 1) : -1;
        Json = JsonSerializer.Serialize(new {
            status,
            detail,
            on,
            money = s.Money,
            hp = Math.Ceiling(f(s.Hp)),
            max = Math.Round(f(s.HpMax)),
            kg = f(s.Kg),
            rad = f(s.Rad),
            hun = f(s.Hun),
            bleed = f(s.Bleed),
            speed = s.Speed,
            pos = s.Pos == 1,
            can = Ops.ToDictionary(k => k.Key, k => bit(s.Can, k.Value.Bit)),
            tog = Tog.Select((k, i) => (k, i)).ToDictionary(k => k.k, k => bit(s.Tog, k.i))
        });
    }

    int? Send(int c, int a) {
        var w = win;
        if (w == 0 || W.SendMessageTimeout(w, msg, c, a, 2, c is 2 or 3 or 8 ? 15000u : 3000u, out nint r) == 0 || r < Magic)
            return null;
        return (int)(r - Magic);
    }

    int? Give(Item x, int n) {
        var v = view;
        if (v == null)
            return null;
        var b = new byte[64];
        Encoding.ASCII.GetBytes(x.Sid, 0, x.Sid.Length, b, 0);
        v.WriteArray(SidAt, b, 0, 64);
        return Send(2, n);
    }

    public override async Task<Result> Exec(string op, int a) {
        if (!Ops.TryGetValue(op, out var o) || a < o.Min || a > o.Max || op == "sspeed" && a is not (100 or 125 or 150 or 200 or 300))
            return new(false, "bad");
        Item? it = null;
        if (op == "sitem") {
            int n = a % 1000;
            if (a / 1000 >= all.Length || n < 1 || n > Max(it = all[a / 1000]))
                return new(false, "bad");
            a = n;
        } // esya no * 1000 + adet
        await one.WaitAsync();
        try {
            State s;
            lock (gate)
                s = st;
            if (!live || s.Ready != 1)
                return new(false, "notready");
            if ((s.Can >> o.Bit & 1) == 0)
                return new(false, op == "sgo" && s.Pos == 0 ? "s_nopos" : "unsupported");
            int? r = Fake ? FakeRun(o, a) : await Task.Run(() => it != null ? Give(it, a) : Send(o.Cmd, a));
            if (r == null)
                return new(false, "noreply");
            if (r <= 0)
                return new(false, "s_failed");
            if (r == 2)
                return new(false, "s_unsure");
            if (o.Cmd != 1)
                return new(true, it != null ? "s_given" : o.Cmd == 7 ? "s_saved" : "done", 0, a);
            for (int i = 0; i < 15; i++) {
                State n;
                lock (gate)
                    n = st;
                if (n.Money != s.Money)
                    return new(true, "changed", s.Money, n.Money);
                await Task.Delay(100);
            }
            return new(false, "same", s.Money, s.Money);
        } finally {
            one.Release();
        }
    }

    protected override void StartFake() {
        live = true;
        status = "ready";
        st = new() {
            Cal = 1,
            Ready = 1,
            Can = 0x17FFF,
            Tog = 1,
            Money = 24650,
            Hp = 86,
            HpMax = 100,
            Kg = 47.3f,
            Rad = 12,
            Hun = 20,
            Speed = 100
        };
        Publish();
    }

    int? FakeRun(Op o, int a) {
        lock (gate) {
            switch (o.Cmd) {
                case 1:
                    st.Money += a;
                    break;
                case 2:
                    st.Kg += .4f * a;
                    break;
                case 6:
                    st.Hp = st.HpMax;
                    st.Rad = st.Hun = 0;
                    break;
                case 7:
                    st.Pos = 1;
                    st.Can |= 1 << 15;
                    break;
                case 9:
                    st.Speed = a;
                    break;
                case >= 20:
                    st.Tog = st.Tog & ~(1u << o.Cmd - 20) | (uint)a << o.Cmd - 20;
                    break;
            }
        }
        Publish();
        return 1;
    }
}
