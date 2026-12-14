using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using GameBuddy;
if (args[0] == "pid") {
    foreach (var a in args.Skip(1))
        Console.WriteLine(a + " " + (Wit3.HasNet(int.Parse(a))?.ToString() ?? "null"));
    var qq =
        System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(
            "powershell", "-noprofile -command \"Start-Sleep 4\" -net") {
            CreateNoWindow = true
        })!;
    Console.WriteLine("-net ile " + Wit3.HasNet(qq.Id));
    return;
}
// sahte oyun: gelen paketleri cozer, komutlari uygular, gunlugu utf8 ya da utf16 olarak doner
int money = 100, sp = 2, lvl = 5, xp = 900, flags = -1;
string mode = "menu";
bool wide = false;
var l = new TcpListener(IPAddress.Loopback, 0);
l.Start();
Wit3.Port = ((IPEndPoint)l.LocalEndpoint).Port;
new Thread(() => {
    while (true) {
        var c = l.AcceptTcpClient();
        var s = c.GetStream();
        try {
            while (true) {
                var h = new byte[4];
                s.ReadExactly(h);
                if (h[0] != 0xDE || h[1] != 0xAD)
                    throw new Exception("bas");
                var b = new byte[(h[2] << 8 | h[3]) - 4];
                s.ReadExactly(b);
                if (b[^2] != 0xBE || b[^1] != 0xEF)
                    throw new Exception("son");
                var strs = new List<string>();
                int i = 0;
                while (i < b.Length - 2) {
                    int tag = b[i] << 8 | b[i + 1];
                    if (tag == 0xAC08) {
                        int n = b[i + 4] << 8 | b[i + 5];
                        strs.Add(Encoding.UTF8.GetString(b, i + 6, n));
                        i += 6 + n;
                    } else if (tag == 0x8132)
                        i += 6;
                    else
                        throw new Exception("etiket");
                }
                if (strs[0] != "Remote")
                    continue;
                var m = System.Text.RegularExpressions.Regex.Match(strs[1], @"^(\w+)\((\d+)\)$");
                int a = int.Parse(m.Groups[2].Value);
                string o = "Spam: Command executed without errors";
                switch (m.Groups[1].Value) {
                    case "addmoney":
                        money += a;
                        break;
                    case "addskillpoints":
                        sp += a;
                        break;
                    case "levelup":
                        if (lvl < 100)
                            lvl += a;
                        break;
                    case "addexp":
                        xp += a;
                        break;
                    case "gbtick":
                        flags = a;
                        o = mode == "nomod"
                            ? "Warn: Failed to process command"
                            : mode == "menu" ? "[GB] GB|menu|" : $"[GB] GB|play|900|1000|50|100|0|100|{money}|{lvl}|{sp}|{xp}|1|";
                        break;
                }
                byte[] t =
                    wide
                        ? [0x9C, 0x16, 0x81, 0x16, (byte)(o.Length >> 8), (byte)o.Length, .. Encoding.BigEndianUnicode.GetBytes(o)]
                        : [0xAC, 0x08, 0x81, 0x16, (byte)(o.Length >> 8), (byte)o.Length, .. Encoding.UTF8.GetBytes(o)];
                int z = t.Length + 18;
                s.Write([
                    0xDE,
                    0xAD,
                    (byte)(z >> 8),
                    (byte)z,
                    0x81,
                    0x32,
                    0x12,
                    0x34,
                    0x56,
                    0x78,
                    0x81,
                    0x32,
                    0x81,
                    0x16,
                    0,
                    8,
                    .. t,
                    0xBE,
                    0xEF
                ]);
            }
        } catch (Exception e) {
            if (e is not IOException)
                Console.WriteLine("SUNUCU " + e.Message);
        }
        c.Close();
    }
}) {
    IsBackground = true
}.Start();
var w = new Wit3();
w.Start(false);
string st() => JsonDocument.Parse(w.Json).RootElement.GetProperty("status").GetString()!;
void ok(string n, bool b) => Console.WriteLine((b ? "GECTI " : "KALDI ") + n + "  " + st());
Thread.Sleep(500);
ok("kapali", st() == "closed");
w.Pid = 77;
Thread.Sleep(1000);
ok("menu", st() == "menu");
ok("menude komut reddi", !(await w.Exec("wmoney", 5)).Ok);
mode = "play";
Thread.Sleep(600);
ok("oyunda", st() == "ready" && w.Live);
var r = await w.Exec("wmoney", 500);
ok("para " + r, r is { Ok: true, Before: 100, After: 600 });
r = await w.Exec("wskill", 5);
ok("puan " + r, r is { Ok: true, After: 7 });
r = await w.Exec("wxp", 50);
ok("xp " + r, r.Ok);
r = await w.Exec("wlvl", 95);
ok("seviye " + r, r.Ok);
r = await w.Exec("wlvl", 1);
ok("ust sinir " + r, r.Code == "w_top");
foreach (var (o, b) in new[] { ("whp", 1), ("wst", 2), ("wtx", 4), ("wmg", 8), ("wad", 16) }) {
    await w.Exec(o, 1);
    Thread.Sleep(450);
    ok(o + " " + flags, (flags & b) != 0);
}
await w.Exec("whp", 0);
Thread.Sleep(450);
ok("can kapandi", flags == 30);
foreach (var (o, a) in new[] {
    ("wmoney", 0),
    ("wmoney", -5),
    ("wmoney", 2000000),
    ("wskill", 501),
    ("whp", 2),
    ("x);quit(", 1),
    ("wclean", 1)
})
    ok("red " + o + a, (await w.Exec(o, a)).Code == "bad");
wide = true;
Thread.Sleep(500);
money = 777;
Thread.Sleep(500);
ok("utf16", w.Json.Contains("777"));
mode = "menu";
Thread.Sleep(500);
ok("menuye donus", !w.Live);
mode = "nomod";
Thread.Sleep(7500);
ok("betik yok", st() == "w_nomod");
mode = "play";
Thread.Sleep(500);
ok("geri geldi", w.Live);
w.Stop();
Thread.Sleep(300);
ok("kapanista sifir", flags == 0);
// betik koyma/silme: sahte oyun klasoru
var g = Path.Combine(AppContext.BaseDirectory, "oyun");
if (Directory.Exists(g))
    Directory.Delete(g, true);
Directory.CreateDirectory(g + "/bin/x64_dx12");
Directory.CreateDirectory(g + "/content/content0/scripts");
Directory.CreateDirectory(g + "/mods/modBaska");
var x = Path.Combine(g, @"bin\x64_dx12\witcher3.exe");
File.Copy(args[0], x);
var q = new Wit3();
q.Choose(x);
typeof(Wit3).GetMethod("BeforeLaunch", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!.Invoke(q, [x]);
ok("betik kondu", File.Exists(g + "/mods/modGameBuddy/content/scripts/local/gamebuddy.ws"));
ok("betik silindi", (await q.Exec("wclean", 0)).Ok && !Directory.Exists(g + "/mods/modGameBuddy") && Directory.Exists(g + "/mods/modBaska"));
