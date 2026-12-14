// Niv.cs + niv.dll uctan uca: dotnet <bu test>.dll <sahte_niv.exe>  (niv.dll bu programin yaninda olmali)
using GameBuddy;
using System.Diagnostics;
using System.Text.Json;
int bad = 0;
void OK(bool v, string t) {
    Console.WriteLine((v ? "gecti  " : "KALDI ") + t);
    if (!v)
        bad++;
}
var n = new Niv();
n.Start(false);
JsonElement J() => JsonDocument.Parse(n.Json).RootElement;
string St() => J().GetProperty("status").GetString()!;
await Task.Delay(500);
OK(St() == "closed", "oyun kapali");
var p =
    Process.Start(new ProcessStartInfo(args[0], "x 25") { UseShellExecute = false, WorkingDirectory = Path.GetDirectoryName(args[0])! })!;
await Task.Delay(800);
n.Pid = p.Id;
var seen = new List<string>();
for (int i = 0; i < 120 && St() != "ready"; i++) {
    if (!seen.Contains(St()))
        seen.Add(St());
    await Task.Delay(100);
}
Console.WriteLine(string.Join(" > ", seen) + " > " + St() + " " + J().GetProperty("detail").GetString());
OK(St() == "ready", "baglandi");
Console.WriteLine(n.Json);
async Task T(string op, int a, bool ok, string code) {
    var r = await n.Exec(op, a);
    OK(r.Ok == ok && r.Code == code, $"{op} {a} -> {r.Code} {r.Before} {r.After}");
}
await T("nmoney", 5000, true, "changed");
await T("ninsp", 10, true, "changed");
await T("nx5", 50, true, "changed");
await T("nx5", 500, true, "n_lvl");
await T("nff", 3, true, "done");
await T("nrec", 0, true, "done");
await T("nspeed", 200, true, "done");
await T("nspeed", 170, false, "bad");
await T("nmoney", 0, false, "bad");
await T("yok", 1, false, "bad");
foreach (var k in new[] { "nen", "nmon", "ntime", "ncurf", "nfuel", "ngrow" })
    await T(k, 1, true, "done");
await Task.Delay(500);
var t = J().GetProperty("tog");
OK(t.EnumerateObject().All(x => x.Value.GetBoolean()) && J().GetProperty("speed").GetInt32() == 200
    && J().GetProperty("en").GetDouble() == 100,
    "durum ekrana yansir");
n.Stop();
await Task.Delay(300);
p.Kill();
Console.WriteLine(bad == 0 ? "TAMAM" : "SORUN");
return bad;
