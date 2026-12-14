using System.IO;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Text.Json;

namespace GameBuddy;

/// Nivalis Nights: niv.dll oyunun kendi islevlerini cagirir; burasi paylasimli bellekten durumu okur, komutlari gonderir.
public sealed class Niv : Pack {
    public override string Id => "niv";
    public override string Title => "Nivalis Nights";
    public override string[] Procs => ["Nivalis Nights"];
    public override string Exe => "Nivalis Nights.exe";
    public override string[] Folders => ["Nivalis Nights"];
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69]; // sayi tuslari: 1-6 anahtarlar, 7-9 eklemeler
    const nint Magic = 0x7A000000;
    const string Dll = "niv.dll", Wnd = "UnityWndClass";

    [StructLayout(LayoutKind.Sequential)]
    struct State {
        public uint Magic, Beat;
        public int Ver, Cal;
        public uint Can, Tog;
        public int Ready, Cents;
        public float En, EnMax;
        public int Day, Hour, Min, Insp, Rank, Speed;
        public float X0, X1, X2, X3, X4, X5;
        public int L0, L1, L2, L3, L4, L5;
    } // niv.c ile ayni sira

    static float[] Xp(in State s) => [s.X0, s.X1, s.X2, s.X3, s.X4, s.X5];
    static int[] Lv(in State s) => [s.L0, s.L1, s.L2, s.L3, s.L4, s.L5];
    /// niv.c komut no, sinirlar, "yapilabilir" biti; Sk: beceri sirasi
    record Op(int Cmd, int Min, int Max, int Bit, int Sk = -1);
    static readonly string[] Tog = ["nen", "nmon", "ntime", "ncurf", "nfuel", "ngrow"];
    static readonly Dictionary<string, Op> Ops = Build();

    static Dictionary<string, Op> Build() {
        var d = new Dictionary<string, Op> {
            ["nmoney"] = new(1, 1, 1000000, 6),
            ["ninsp"] = new(3, 1, 10000, 7),
            ["nff"] = new(4, 1, 12, 8),
            ["nspeed"] = new(9, 50, 300, 9),
            ["nrec"] = new(5, 0, 0, 10),
            ["nfish"] = new(6, 0, 0, 11),
            ["nfurn"] = new(7, 0, 0, 12)
        };
        for (int i = 0; i < Tog.Length; i++)
            d[Tog[i]] = new(20 + i, 0, 1, i);
        for (int i = 0; i < 6; i++)
            d["nx" + i] = new(2, 1, 1000000, 16 + i, i);
        return d;
    }

    readonly uint msg = W.RegisterWindowMessage("GameBuddy.Niv.Cmd");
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
                map = MemoryMappedFile.OpenExisting($"Local\\GameBuddy.Niv.{pid}", MemoryMappedFileRights.Read);
                view = map.CreateViewAccessor(0, 4096, MemoryMappedFileAccess.Read);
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
        static double f(float v) => float.IsFinite(v) ? v : -1;
        Json = JsonSerializer.Serialize(new {
            status,
            detail,
            on,
            money = s.Cents / 100,
            en = s.EnMax > 0 ? Math.Round(f(s.En) / s.EnMax * 100) : -1,
            day = s.Day,
            hour = s.Hour,
            min = s.Min,
            insp = s.Insp,
            rank = s.Rank,
            speed = s.Speed,
            xp = Xp(s).Select(x => (long)f(x)),
            lv = Lv(s),
            can = Ops.ToDictionary(k => k.Key, k => bit(s.Can, k.Value.Bit)),
            tog = Tog.Select((k, i) => (k, i)).ToDictionary(k => k.k, k => bit(s.Tog, k.i))
        });
    }

    int? Send(int c, int a) {
        var w = win;
        if (w == 0 || W.SendMessageTimeout(w, msg, c, a, 2, c is >= 5 and <= 7 ? 20000u : 3000u, out nint r) == 0 || r < Magic)
            return null;
        return (int)(r - Magic);
    }

    static double Metric(Op o, in State s) =>
        o.Cmd switch {
            1 => s.Cents / 100,
            2 => Math.Floor(Xp(s)[o.Sk]),
            3 => s.Insp,
            _ => double.NaN
        };

    public override async Task<Result> Exec(string op, int a) {
        if (!Ops.TryGetValue(op, out var o) || a < o.Min || a > o.Max || op == "nspeed" && a is not (100 or 125 or 150 or 200 or 300))
            return new(false, "bad");
        await one.WaitAsync();
        try {
            State s;
            lock (gate)
                s = st;
            if (!live || s.Ready != 1)
                return new(false, "notready");
            if ((s.Can >> o.Bit & 1) == 0)
                return new(false, "unsupported");
            double b = Metric(o, s);
            int l0 = o.Sk < 0 ? 0 : Lv(s)[o.Sk];
            int? r = Fake ? FakeRun(o, a) : await Task.Run(() => Send(o.Cmd, o.Sk < 0 ? a : o.Sk << 24 | a));
            if (r == null)
                return new(false, "noreply");
            if (r <= 0)
                return new(false, "n_failed");
            if (double.IsNaN(b))
                return new(true, "done");
            for (int i = 0; i < 15; i++) {
                State n;
                lock (gate)
                    n = st;
                double v = Metric(o, n);
                if (v != b)
                    return o.Sk >= 0 && Lv(n)[o.Sk] != l0 ? new(true, "n_lvl", l0, Lv(n)[o.Sk]) : new(true, "changed", b, v);
                await Task.Delay(100);
            }
            return new(false, o.Sk >= 0 ? "n_top" : "same", b, b);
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
            Can = 0x3F1FFF,
            Tog = 1,
            Cents = 1845000,
            En = .82f,
            EnMax = 1,
            Day = 34,
            Hour = 21,
            Min = 40,
            Insp = 12,
            Rank = 3,
            Speed = 100,
            X0 = 240,
            X1 = 90,
            X2 = 410,
            X3 = 780,
            X4 = 150,
            X5 = 320,
            L0 = 3,
            L1 = 1,
            L2 = 4,
            L3 = 6,
            L4 = 2,
            L5 = 4
        };
        Publish();
    }

    int? FakeRun(Op o, int a) {
        lock (gate) {
            switch (o.Cmd) {
                case 1:
                    st.Cents += a * 100;
                    break;
                case 3:
                    st.Insp += a;
                    break;
                case 4:
                    st.Hour = (st.Hour + a) % 24;
                    break;
                case 9:
                    st.Speed = a;
                    break;
                case 2:
                    switch (o.Sk) {
                        case 0:
                            st.X0 += a;
                            break;
                        case 1:
                            st.X1 += a;
                            break;
                        case 2:
                            st.X2 += a;
                            break;
                        case 3:
                            st.X3 += a;
                            break;
                        case 4:
                            st.X4 += a;
                            break;
                        default:
                            st.X5 += a;
                            break;
                    }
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
