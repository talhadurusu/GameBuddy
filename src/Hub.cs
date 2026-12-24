using System.Diagnostics;
using System.Reflection;
using System.Text.Json;

namespace GameBuddy;

/// Paketleri tutar, acilan oyunu fark eder, pencere ile telefona ayni durumu verir.
public sealed class Hub {
    /// Kutuphanedeki sira. Yeni oyun buraya bir satir.
    static readonly (string Id, Func<Pack> Yap)[] Oyunlar = [
      ("tow2",()=>new Tow2()),
    ("mec",()=>new Mec()),
    ("wit3",()=>new Wit3()),
    ("niv",()=>new Niv()),
    ("st2",()=>new St2()),
    ("dxmd",()=>new Dxmd()),
    ("sh2",()=>new Sh2()),
    ("echo",()=>new Echo()),
    ("sky",()=>new Sky()),
    ("sotr",()=>new Sotr()),
    ("cp77",()=>new Cp77()),
    ("mil",()=>new Mil()),
    ("ind",()=>new Ind()),
    ("sin",()=>new Sin()),
    ("ctrl",()=>new Ctrl()),
    ("repo",()=>new Repo()),
    ("sch1",()=>new Sch1()),
    ("tbg",()=>new Tbg()),
    ("htf",()=>new Htf()),
    ("sd",()=>new Sd()),
    ("drm",()=>new Drm()),
    ("qz",()=>new Qz()),
  ];

    /// Tek oyunluk surumde o oyunun kimligi (GameBuddy.csproj yazar), yoksa null
    static readonly string? Tek =
        typeof(Hub).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().FirstOrDefault(a => a.Key == "Tek")?.Value;

    static Pack[] All() => Oyunlar.Where(o => Tek == null || o.Id == Tek).Select(o => o.Yap()).ToArray();
    public readonly Pack[] Packs = All();
    readonly object gate = new();
    Pack? active;
    int n;
    volatile bool stop;
    public readonly bool Fake;

    public Pack? Active {
        get {
            lock (gate)
                return active;
        }
    }

    public bool Single => Packs.Length == 1;
    public static string AppName => Tek == null ? "GameBuddy" : All()[0].Title + " Trainer";

    public Hub(bool fake) {
        Fake = fake;
        if (Single)
            active = Packs[0];
        foreach (var p in Packs)
            p.Start(fake);
        if (!fake)
            new Thread(Watch) { IsBackground = true, Name = "izle" }.Start();
        Task.Run(() => {
            foreach (var p in Packs)
                p.Locate();
        });
    }

    void Watch() {
        while (!stop) {
            try {
                var seen = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
                foreach (var p in Process.GetProcesses()) {
                    seen[p.ProcessName] = p.Id;
                    p.Dispose();
                }
                foreach (var k in Packs) {
                    int pid = k.Procs.Select(x => seen.GetValueOrDefault(x)).FirstOrDefault(x => x != 0);
                    bool opened = pid != 0 && k.Pid == 0;
                    k.Pid = pid;
                    if (opened) {
                        Open(k);
                        k.Learn();
                    }
                }
            } catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception) { }
            Thread.Sleep(600);
        }
    }

    public void Open(Pack? p) {
        lock (gate) {
            if (Single || active == p)
                return;
            active = p;
            n++;
        }
    }

    public bool Open(int i) {
        if (i < -1 || i >= Packs.Length)
            return false;
        Open(i < 0 ? null : Packs[i]);
        return true;
    }

    public Pack? Get(string id) => Packs.FirstOrDefault(p => p.Id == id);

    public string Json {
        get {
            var a = Active;
            return $"{{\"active\":\"{a?.Id}\",\"single\":{(Single ? "true" : "false")},\"lib\":{JsonSerializer.Serialize(Packs.Select(p => new { id = p.Id, title = p.Title, run = p.Pid != 0 && !Fake, found = p.Found }))},\"game\":{a?.Json ?? "null"}}}";
        }
    }

    public async Task<Result> Exec(string g, string op, int a) {
        if (op == "open")
            return new(Open(a), "done");
        var p = Get(g);
        return p == null ? new(false, "bad") : await p.Exec(op, a);
    }

    public void Stop() {
        stop = true;
        foreach (var p in Packs)
            p.Stop();
    }
}
