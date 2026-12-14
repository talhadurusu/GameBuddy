using System.Diagnostics;
using System.IO;
using System.Text.RegularExpressions;
using Microsoft.Win32;

namespace GameBuddy;

/// Before/After yalnizca ekranda gosterim icin
public sealed record Result(bool Ok, string Code, double Before = 0, double After = 0);

/// Bir oyunun paketi. Yeni oyun eklemek: bundan tureyen bir sinif + sayfasi ve oyun.props, hepsi oyunlar/<id> klasorunde + Hub.Oyunlar listesine bir satir.
public abstract class Pack {
    public abstract string Id { get; }

    public abstract string Title { get; }

    /// uzantisiz surec adlari; baslatilacak exe; kurulum klasoru adlari
    public abstract string[] Procs { get; }

    public abstract string Exe { get; }

    public abstract string[] Folders { get; }

    /// yalnizca oyun ondeyken calisan kisayollar (sanal tus kodlari); sira web paketindeki hk listesiyle ayni
    public virtual uint[] Keys => [];
    public virtual string Items => "[]";
    public volatile int Pid;
    protected volatile bool stop;
    volatile string json = "{}";

    public string Json {
        get => json; protected set => json = value;
    }

    public volatile bool Live;
    public bool Fake;
    DateTime launchUntil;
    protected string Idle => DateTime.Now < launchUntil ? "launching" : "closed";

    public abstract Task<Result> Exec(string op, int a);
    protected abstract void Loop();

    protected virtual void StartFake() {
    }

    protected virtual void Closing() {
    }

    /// oyun acilirken verilecek secenekler ve acilmadan once yapilacak is
    protected virtual string Args => "";

    protected virtual void BeforeLaunch(string exe) {
    }

    public void Start(bool fake) {
        Fake = fake;
        if (fake) {
            Pid = 1;
            Live = true;
            StartFake();
            return;
        }
        new Thread(Loop) { IsBackground = true, Name = Id }.Start();
    }

    public void Stop() {
        stop = true;
        if (!Fake)
            try {
                Closing();
            } catch { }
    }

    // --- oyunun yeri: kayitli yol > masaustu kisayolu > Steam/EA/Xbox/Epic klasorleri
    string? path;
    public bool Found => path != null;

    public string? Locate() {
        if (path != null && File.Exists(path))
            return path;
        return path = Find();
    }

    string? Find() {
        var s = Store.Get("yol." + Id);
        if (s != null && File.Exists(s))
            return s;
        foreach (var dir in new[] { Environment.SpecialFolder.CommonDesktopDirectory, Environment.SpecialFolder.DesktopDirectory }.Select(
            Environment.GetFolderPath))
            foreach (var f in Folders) {
                var l = Path.Combine(dir, f + ".lnk");
                if (!File.Exists(l))
                    continue;
                try {
                    dynamic sh = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell")!)!;
                    string t = sh.CreateShortcut(l).TargetPath;
                    if (File.Exists(t) && t.EndsWith(".exe", StringComparison.OrdinalIgnoreCase))
                        return t;
                } catch { }
            }
        foreach (var f in Folders)
            foreach (var hk in new[] { @"HKEY_LOCAL_MACHINE\SOFTWARE\WOW6432Node\EA Games\", @"HKEY_LOCAL_MACHINE\SOFTWARE\EA Games\" })
                try {
                    if (Registry.GetValue(hk + f, "Install Dir", null) is string d) {
                        var p = Path.Combine(d, Exe);
                        if (File.Exists(p))
                            return p;
                    }
                } catch { }
        foreach (var root in Roots())
            foreach (var f in Folders)
                foreach (var sub in new[] { "", "Content" }) {
                    var p = Path.Combine(root, f, sub, Exe);
                    if (File.Exists(p))
                        return p;
                }
        return null;
    }

    static IEnumerable<string> Roots() {
        var r = new List<string>();
        try {
            if (Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam", "SteamPath", null) is string st) {
                r.Add(Path.Combine(st, @"steamapps\common"));
                var v = Path.Combine(st, @"steamapps\libraryfolders.vdf");
                if (File.Exists(v))
                    foreach (Match m in Regex.Matches(File.ReadAllText(v), "\"path\"\\s+\"([^\"]+)\""))
                        r.Add(Path.Combine(m.Groups[1].Value.Replace(@"\\", @"\"), @"steamapps\common"));
            }
        } catch { }
        try {
            foreach (var d in DriveInfo.GetDrives().Where(d => d.DriveType == DriveType.Fixed && d.IsReady))
                foreach (var s in new[] { "XboxGames", "Xbox", "Games", "EA Games", "Origin Games", "Epic Games",
                    "SteamLibrary\\steamapps\\common", @"Program Files\EA Games", @"Program Files (x86)\EA Games",
                    @"Program Files (x86)\Origin Games", @"Program Files\Epic Games" })
                    r.Add(Path.Combine(d.Name, s));
        } catch { }
        return r;
    }

    public void Choose(string p) {
        path = p;
        Store.Set("yol." + Id, p);
    }

    /// acik oyunun klasorunden yukari cikip baslatici exe'yi ogrenir
    public void Learn() {
        if (path != null || Fake)
            return;
        try {
            using var p = Process.GetProcessById(Pid);
            var d = Path.GetDirectoryName(p.MainModule!.FileName);
            for (int i = 0; i < 5 && d != null; i++, d = Path.GetDirectoryName(d)) {
                var e = Path.Combine(d, Exe);
                if (File.Exists(e)) {
                    Choose(e);
                    return;
                }
            }
        } catch { }
    }

    public bool Launch() {
        if (Pid != 0)
            return true;
        var p = Locate();
        if (p == null)
            return false;
        BeforeLaunch(p);
        Process.Start(new ProcessStartInfo(p) {
            Arguments = Args,
            UseShellExecute = true,
            WorkingDirectory = Path.GetDirectoryName(p)!
        })?.Dispose();
        launchUntil = DateTime.Now.AddSeconds(90);
        return true;
    }
}
