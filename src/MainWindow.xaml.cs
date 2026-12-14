using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using Microsoft.Web.WebView2.Core;

namespace GameBuddy;

public partial class MainWindow : Window {
    const string Home = "https://gamebuddy.local/";
    readonly Hub hub;
    int fgPid;
    readonly Remote remote;
    readonly DispatcherTimer timer = new() { Interval = TimeSpan.FromMilliseconds(150) };
    nint self;
    Pack? hot;
    bool ready;
    Splash? splash;
    string last = "";

    static string Res(string n) {
        using var r = new StreamReader(typeof(MainWindow).Assembly.GetManifestResourceStream(n)!);
        return r.ReadToEnd();
    }

    static readonly Lazy<byte[]> page = new(() => {
        var all = typeof(MainWindow).Assembly.GetManifestResourceNames();
        // web/ dosyalari ada gore siralanip tek sayfada birlesir
        string Join(string ext) =>
            string.Join("\n", all.Where(n => n.StartsWith("web/") && n.EndsWith(ext)).Order(StringComparer.Ordinal).Select(Res));
        return System.Text.Encoding.UTF8.GetBytes(Res("web/index.html").Replace("/*CSS*/", Join(".css"))
            .Replace("/*JS*/", Join(".js"))
            .Replace("{{AD}}", System.Net.WebUtility.HtmlEncode(Hub.AppName)));
    });

    public static byte[] Page() => page.Value;

    public MainWindow(bool fake) {
        InitializeComponent();
        Title = Hub.AppName;
        hub = new(fake);
        remote = new(hub, Page());
        Width = Math.Min(Width, SystemParameters.WorkArea.Width - 20);
        Height = Math.Min(Height, SystemParameters.WorkArea.Height - 20);
        SourceInitialized += (_, _) => {
            self = new WindowInteropHelper(this).Handle;
            int round = 2;
            W.DwmSetWindowAttribute(self, 33, ref round, 4);
            HwndSource.FromHwnd(self).AddHook(Hook);
        };
        Loaded += async (_, _) => {
            splash = new Splash(this);
            splash.Show();
            await Init();
        };
        timer.Tick += (_, _) => Tick();
        Closing += (_, _) => {
            timer.Stop();
            remote.Stop();
            hub.Stop();
        };
    }

    async Task Init() {
        try {
            var opt = new CoreWebView2EnvironmentOptions("--disable-background-timer-throttling --disable-renderer-backgrounding --disable-features=CalculateNativeWinOcclusion --autoplay-policy=no-user-gesture-required");
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(Store.Dir, "web"), opt);
            await Web.EnsureCoreWebView2Async(env);
            var c = Web.CoreWebView2;
            var s = c.Settings;
            s.AreDevToolsEnabled = false;
            s.AreDefaultContextMenusEnabled = false;
            s.IsStatusBarEnabled = false;
            s.IsZoomControlEnabled = false;
            s.AreBrowserAcceleratorKeysEnabled = false;
            s.IsPasswordAutosaveEnabled = false;
            s.IsGeneralAutofillEnabled = false;
            s.IsNonClientRegionSupportEnabled = true;
            c.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All); // yalnizca gomulu sayfa, internet yok
            c.WebResourceRequested += (_, e) => {
                if (e.Request.Uri.StartsWith("data:"))
                    return;
                bool ok = e.Request.Uri == Home;
                e.Response = env.CreateWebResourceResponse(new MemoryStream(ok ? Page() : []), ok ? 200 : 404, ok ? "OK" : "Yok",
                    "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
            };
            c.NavigationStarting += (_, e) => {
                if (e.Uri != Home)
                    e.Cancel = true;
            };
            c.NewWindowRequested += (_, e) => e.Handled = true;
            c.PermissionRequested += (_, e) => e.State = CoreWebView2PermissionState.Deny;
            c.WebMessageReceived += OnMsg;
            c.Navigate(Home);
        } catch (Exception e) {
            splash?.Close();
            MessageBox.Show("Microsoft Edge WebView2 açılamadı. Yüklü değilse Microsoft'un sitesinden \"WebView2 Runtime\" kur.\nWebView2 could not start. If it is missing, install the \"WebView2 Runtime\" from Microsoft.\n\n"
                + e.Message,
                Hub.AppName);
            Close();
        }
    }

    void Post(object o) {
        if (ready)
            Web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(o));
    }

    void Tick() {
        Hot();
        var fg = W.GetForegroundWindow() == self;
        var j =
            $"{{\"hub\":{hub.Json},\"remote\":{JsonSerializer.Serialize(remote.Info)},\"focus\":{(fg ? "true" : "false")},\"pin\":{(Topmost ? "true" : "false")}}}";
        if (j == last || !ready)
            return;
        last = j;
        Web.CoreWebView2.PostWebMessageAsJson(j);
    }

    async void OnMsg(object? _, CoreWebView2WebMessageReceivedEventArgs e) {
        if (e.Source != Home)
            return;
        int id = 0;
        object? res = null;
        try {
            var r = JsonDocument.Parse(e.WebMessageAsJson).RootElement;
            id = r.GetProperty("id").GetInt32();
            var op = r.GetProperty("op").GetString()!;
            var g = r.TryGetProperty("g", out var gv) ? gv.GetString() ?? "" : "";
            int a = r.TryGetProperty("a", out var v) && v.TryGetInt32(out int n) ? n : 0;
            switch (op) {
                case "hello":
                    ready = true;
                    last = "";
                    timer.Start();
                    break;
                case "items":
                    res = JsonDocument.Parse(hub.Get(g)?.Items ?? "[]").RootElement;
                    break;
                case "shown":
                    await Task.Delay(120);
                    splash?.Close();
                    splash = null;
                    break;
                case "min":
                    WindowState = WindowState.Minimized;
                    break;
                case "close":
                    Close();
                    return;
                case "pin":
                    Topmost = !Topmost;
                    break;
                case "bg":
                    Background = new System.Windows.Media.SolidColorBrush(
                        System.Windows.Media.Color.FromRgb((byte)(a >> 16), (byte)(a >> 8), (byte)a));
                    break;
                case "remoteon":
                    remote.Start();
                    break;
                case "remoteoff":
                    remote.Stop();
                    break;
                case "newcode":
                    remote.NewCode();
                    break;
                case "allow":
                    remote.Answer(a, true);
                    break;
                case "deny":
                    remote.Answer(a, false);
                    break;
                case "kick":
                    remote.Kick(a);
                    break;
                case "pick":
                    res = new {
                        ok = hub.Get(g) is { } k && Pick(k)
                    };
                    break;
                case "start":
                    res = new {
                        ok = hub.Get(g) is { } q && (q.Launch() || Pick(q) && q.Launch())
                    };
                    break;
                default:
                    res = await hub.Exec(g, op, a);
                    break;
            }
        } catch (Exception x) {
            res = new {
                ok = false,
                code = "error",
                detail = x.Message
            };
        }
        Post(new {
            id,
            res
        });
    }

    bool Pick(Pack p) {
        var d = new Microsoft.Win32.OpenFileDialog { Title = p.Title, Filter = $"{p.Exe}|{p.Exe}|Exe|*.exe" };
        if (d.ShowDialog(this) != true)
            return false;
        p.Choose(d.FileName);
        return true;
    }

    // kisayollar yalnizca oyun ondeyken; sayfa, ekranda yazan miktarla uygular
    nint Hook(nint h, int m, nint w, nint l, ref bool handled) {
        if (m == 0x312) {
            if (hot != null)
                Post(new {
                    hotkey = (int)w,
                    g = hot.Id
                });
            handled = true;
        }
        return 0;
    }

    void Hot() {
        if (self == 0 || hub.Fake)
            return;
        int pid = W.FgPid();
        var front = hub.Packs.FirstOrDefault(p => p.Pid != 0 && p.Pid == pid);
        if (pid != fgPid) {
            fgPid = pid;
            if (front != null)
                hub.Open(front);
        }
        var want = front is { Live: true } ? front : null;
        if (want == hot)
            return;
        if (hot != null)
            for (int i = 1; i <= hot.Keys.Length; i++)
                W.UnregisterHotKey(self, i);
        hot = want;
        if (hot != null)
            for (int i = 1; i <= hot.Keys.Length; i++)
                W.RegisterHotKey(self, i, 0x4000, hot.Keys[i - 1]);
    }
}
