using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;

namespace GameBuddy;

/// The Witcher 3 (5.0 Remastered). Bellege dokunmaz, koda karismaz: oyunu kendi -net secenegiyle acar, oyunun kendi komutlarini 127.0.0.1:37001 uzerinden gonderir.
/// Degerleri okumak icin mods\modGameBuddy icine tek bir betik koyar (gamebuddy.ws).
public sealed class Wit3 : Pack {
    public override string Id => "wit3";
    public override string Title => "The Witcher 3";
    public override string[] Procs => ["witcher3"];
    public override string Exe => @"bin\x64_dx12\witcher3.exe";

    public override string[] Folders =>
        ["The Witcher 3", "The Witcher 3 Wild Hunt", "The Witcher 3 Wild Hunt GOTY", "The Witcher 3 Wild Hunt - Complete Edition"];

    protected override string Args => "-net";
    // sayi tuslari: 1-5 anahtarlar, 7-9 eklemeler (F5 oyunda hizli kayit)
    public override uint[] Keys => [0x61, 0x62, 0x63, 0x64, 0x65, 0x67, 0x68, 0x69];
    static readonly string[] Tog = ["whp", "wst", "wtx", "wmg", "wad"]; // bit sirasi gamebuddy.ws ile ayni

    static readonly Dictionary<string, (string cmd, int max, int ix)> Add = new() {
        ["wmoney"] = ("addmoney", 1000000, 6),
        ["wskill"] = ("addskillpoints", 500, 8),
        ["wxp"] = ("addexp", 1000000, 9),
        ["wlvl"] = ("levelup", 100, 7)
    };

    public static int Port = 37001;
    readonly object io = new();
    readonly SemaphoreSlim one = new(1);
    volatile int flags;
    volatile int[]? v;
    long gb, ok, bad, opened;
    NetworkStream? net;
    bool? hasNet;

    // --- oyun klasorundeki betik
    static string? Root(string? exe) => exe == null ? null : Path.GetFullPath(Path.Combine(Path.GetDirectoryName(exe)!, "..", ".."));
    static string ModDir(string root) => Path.Combine(root, "mods", "modGameBuddy");

    static byte[] Script() {
        using var s = typeof(Wit3).Assembly.GetManifestResourceStream("gamebuddy.ws")!;
        using var m = new MemoryStream();
        s.CopyTo(m);
        return m.ToArray();
    }

    protected override void BeforeLaunch(string exe) {
        try {
            if (FileVersionInfo.GetVersionInfo(exe).FileMajorPart < 5 || Root(exe) is not { } r
                || !Directory.Exists(Path.Combine(r, "content", "content0", "scripts")))
                return;
            var f = Path.Combine(ModDir(r), "content", "scripts", "local", "gamebuddy.ws");
            var b = Script();
            if (File.Exists(f) && File.ReadAllBytes(f).AsSpan().SequenceEqual(b))
                return;
            Directory.CreateDirectory(Path.GetDirectoryName(f)!);
            File.WriteAllBytes(f, b);
        } catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
    }

    /// yalnizca kendi koydugumuz dosyayi ve bos kalan klasorleri siler
    Result Clean() {
        if (Fake)
            return new(true, "w_clean");
        if (Root(Locate()) is not { } r)
            return new(false, "w_noclean");
        try {
            var d = Path.Combine(ModDir(r), "content", "scripts", "local");
            var f = Path.Combine(d, "gamebuddy.ws");
            if (File.Exists(f))
                File.Delete(f);
            for (int i = 0; i < 4; i++, d = Path.GetDirectoryName(d)!)
                if (Directory.Exists(d) && !Directory.EnumerateFileSystemEntries(d).Any())
                    Directory.Delete(d);
            return new(true, "w_clean");
        } catch (Exception e) when (e is IOException or UnauthorizedAccessException) {
            return new(false, "w_noclean");
        }
    }

    // --- oyunun komut kanali: DE AD + boy + icerik + BE EF
    static byte[] S8(string t) {
        var b = Encoding.UTF8.GetBytes(t);
        return [0xAC, 0x08, 0x81, 0x16, (byte)(b.Length >> 8), (byte)b.Length, .. b];
    }

    static byte[] I32(uint x) => [0x81, 0x32, (byte)(x >> 24), (byte)(x >> 16), (byte)(x >> 8), (byte)x];

    static byte[] Packet(params byte[][] parts) {
        var p = parts.SelectMany(x => x).ToArray();
        int n = p.Length + 6;
        return [0xDE, 0xAD, (byte)(n >> 8), (byte)n, .. p, 0xBE, 0xEF];
    }

    bool Send(string cmd) {
        lock (io)
            try {
                if (net == null)
                    return false;
                net.Write(Packet(S8("Remote"), I32(0x12345678), I32(0x81160008), S8(cmd)));
                return true;
            } catch (Exception e) when (e is IOException or ObjectDisposedException) {
                return false;
            }
    }

    void Reader(NetworkStream s) {
        var h = new byte[4];
        try {
            while (!stop) {
                s.ReadExactly(h);
                if (h[0] != 0xDE || h[1] != 0xAD)
                    return;
                int n = (h[2] << 8 | h[3]) - 4;
                if (n < 2)
                    return;
                var b = new byte[n];
                s.ReadExactly(b);
                Parse(b);
            }
        } catch (Exception e) when (e is IOException or ObjectDisposedException) { }
    }

    void Parse(byte[] b) {
        long now = Environment.TickCount64;
        foreach (var t in new[] { Encoding.Latin1.GetString(b), Encoding.Latin1.GetString(b.Where(x => x != 0).ToArray()) }) {
            if (t.Contains("Failed to process command"))
                bad = now;
            else if (t.Contains("executed without errors"))
                ok = now;
            int i = t.LastIndexOf("GB|", StringComparison.Ordinal);
            if (i < 0)
                continue;
            var p = t[i..].Split('|');
            if (p[1] == "menu") {
                v = null;
                gb = now;
                return;
            }
            if (p[1] != "play" || p.Length < 14)
                continue;
            var r = new int[11];
            bool good = true;
            for (int k = 0; k < 11; k++)
                good &= int.TryParse(p[k + 2], out r[k]);
            if (good) {
                v = r;
                gb = now;
                return;
            }
        }
    }

    // --- oyun -net ile mi acilmis: komut satirini Windows'tan sorar (yalnizca bilgi izni, bellek okumaz)
    [DllImport("kernel32")] static extern nint OpenProcess(uint access, bool inherit, int pid);
    [DllImport("kernel32")] static extern bool CloseHandle(nint h);
    [DllImport("ntdll")] static extern int NtQueryInformationProcess(nint h, int cls, byte[] buf, int len, out int need);

    public static bool? HasNet(int pid) {
        var h = OpenProcess(0x1000, false, pid);
        if (h == 0)
            return null;
        try {
            var b = new byte[66000];
            if (NtQueryInformationProcess(h, 60, b, b.Length, out _) != 0)
                return null;
            int n = BitConverter.ToUInt16(b, 0);
            if (n == 0 || 16 + n > b.Length)
                return null;
            return Encoding.Unicode.GetString(b, 16, n).Split(' ').Any(x => x.Trim('"').Equals("-net", StringComparison.OrdinalIgnoreCase));
        } finally {
            CloseHandle(h);
        }
    }

    protected override void Loop() {
        while (!stop) {
            int pid = Pid;
            if (pid == 0) {
                opened = 0;
                hasNet = null;
                Publish(Idle);
                Thread.Sleep(300);
                continue;
            }
            if (opened == 0) {
                opened = Environment.TickCount64;
                hasNet = HasNet(pid);
            }
            TcpClient? c = null;
            try {
                c = new TcpClient();
                if (!c.ConnectAsync("127.0.0.1", Port).Wait(1000))
                    throw new TimeoutException();
                c.NoDelay = true;
                c.SendTimeout = 2000;
            } catch (Exception e) when (e is SocketException or AggregateException or TimeoutException) {
                c?.Dispose();
                Publish(hasNet == false || Environment.TickCount64 - opened > 45000 ? "w_nonet" : "opening");
                Thread.Sleep(700);
                continue;
            }
            using (c) {
                var s = c.GetStream();
                flags = 0;
                v = null;
                gb = ok = bad = 0;
                long t0 = Environment.TickCount64;
                lock (io)
                    net = s;
                var rd = new Thread(() => Reader(s)) { IsBackground = true };
                rd.Start();
                try {
                    lock (io) {
                        s.Write(Packet(S8("BIND"), S8("scripts")));
                        s.Write(Packet(S8("BIND"), S8("Remote")));
                    }
                } catch (IOException) { }
                while (!stop && Pid == pid && rd.IsAlive && Send($"gbtick({flags})")) {
                    long now = Environment.TickCount64;
                    bool f = gb != 0 && now - gb < 4000;
                    Live = f && v != null;
                    Publish(f
                        ? v != null ? "ready" : "menu"
                        : now - t0 < 6000
                            ? "connecting"
                            : bad != 0 && now - bad < 4000 ? "w_nomod" : gb != 0 ? "busy" : ok != 0 ? "w_blind" : "connecting");
                    Thread.Sleep(200);
                }
                Live = false;
                lock (io)
                    net = null;
                v = null;
            }
        }
    }

    protected override void Closing() {
        flags = 0;
        Send("gbtick(0)");
    }

    static int Bit(string k) => Array.IndexOf(Tog, k);

    void Publish(string st) {
        var r = Live ? v : null;
        bool on = r != null;
        int at(int i) => r == null ? -1 : r[i];
        Json = JsonSerializer.Serialize(new {
            status = st,
            detail = "",
            on,
            hp = at(0),
            max = at(1),
            st = at(2),
            stmax = at(3),
            tox = at(4),
            toxmax = at(5),
            money = at(6),
            level = at(7),
            sp = at(8),
            xp = at(9),
            ach = at(10),
            can = Tog.Concat(Add.Keys).ToDictionary(k => k, _ => on),
            tog = Tog.ToDictionary(k => k, k => on && (flags >> Bit(k) & 1) != 0)
        });
    }

    public override async Task<Result> Exec(string op, int a) {
        if (op == "wclean")
            return a == 0 ? await Task.Run(Clean) : new(false, "bad");
        int t = Bit(op);
        if (t >= 0 ? a is not (0 or 1) : !Add.ContainsKey(op) || a < 1 || a > Add[op].max)
            return new(false, "bad");
        await one.WaitAsync();
        try {
            var b = v;
            if (!Live || b == null)
                return new(false, "notready");
            if (t >= 0) {
                flags = a == 1 ? flags | 1 << t : flags & ~(1 << t);
                if (Fake)
                    Publish("ready");
                return new(true, "done");
            }
            var q = Add[op];
            if (Fake) {
                var n = (int[])b.Clone();
                n[q.ix] += a;
                v = n;
                Publish("ready");
                return new(true, "w_add", b[q.ix], n[q.ix]);
            }
            if (!Send($"{q.cmd}({a})"))
                return new(false, "notready");
            for (int i = 0; i < 20; i++) {
                await Task.Delay(100);
                if (v is { } n && n[q.ix] != b[q.ix])
                    return new(true, "w_add", b[q.ix], n[q.ix]);
            }
            return new(false, op is "wlvl" or "wxp" ? "w_top" : "w_none");
        } finally {
            one.Release();
        }
    }

    protected override void StartFake() {
        v = [3150, 4200, 78, 100, 22, 100, 12480, 24, 3, 21600, 1];
        Publish("ready");
    }
}
