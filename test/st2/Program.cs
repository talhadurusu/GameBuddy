// St2.cs uctan uca: dotnet <bu test>.dll <sahte_st2.exe> <Stalker2-Win64-Shipping.exe>  (oyun calistirilmaz, dosyasi yalnizca okunur)
using GameBuddy;
using System.Diagnostics;
using System.Text.Json;
int bad = 0;
void OK(bool v, string t) {
    Console.WriteLine((v ? "gecti  " : "KALDI ") + t);
    if (!v)
        bad++;
}
var n = new St2();
n.Start(false);
JsonElement J() => JsonDocument.Parse(n.Json).RootElement;
string St() => J().GetProperty("status").GetString()!;
var items = JsonDocument.Parse(n.Items).RootElement;
OK(items.GetArrayLength() == 200, "200 esya");
int ak = -1;
foreach (var x in items.EnumerateArray())
    if (ak < 0 && x[1].GetString() == "silah")
        ak = x[0].GetInt32();
await Task.Delay(500);
OK(St() == "closed", "oyun kapali");
OK((await n.Exec("smoney", 5)).Code == "notready", "oyun yokken komut yok");
var p =
    Process.Start(new ProcessStartInfo(args[0], $"\"{args[1]}\" 40") {
        UseShellExecute = false,
        WorkingDirectory = Path.GetDirectoryName(args[0])!
    })!;
try {
    await Task.Delay(3000);
    n.Pid = p.Id;
    var seen = new List<string>();
    for (int i = 0; i < 150 && St() != "ready"; i++) {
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
    await T("smoney", 5000, true, "changed");
    await T("sitem", ak * 1000 + 2, true, "s_given");
    await T("sitem", ak * 1000 + 6, false, "bad");
    await T("sitem", 999999, false, "bad");
    await T("sitem", 0, false, "bad");
    await T("sskip", 6, true, "done");
    await T("sskip", 30, false, "bad");
    await T("swea", 2, true, "done");
    await T("swea", 7, false, "bad");
    await T("sstop", 0, true, "done");
    await T("sgo", 0, false, "s_nopos");
    await T("ssave", 0, true, "s_saved");
    await Task.Delay(400);
    await T("sgo", 0, true, "done");
    await T("sspeed", 200, true, "done");
    await T("sspeed", 170, false, "bad");
    await T("sheal", 0, true, "done");
    await T("srep", 0, false, "bad");
    foreach (var k in new[] { "sgod", "sstam", "sammo", "smag", "sgun", "skg", "sneed", "srad" })
        await T(k, 1, true, "done");
    await Task.Delay(500);
    var t = J().GetProperty("tog");
    OK(t.EnumerateObject().All(x => x.Value.GetBoolean()) && J().GetProperty("speed").GetInt32() == 200
        && J().GetProperty("kg").GetDouble() == 0 && J().GetProperty("hp").GetDouble() == 100,
        "durum ekrana yansir");
    Console.WriteLine(n.Json);
    n.Stop();
    await Task.Delay(300);
} finally {
    if (!p.HasExited)
        p.Kill();
}
Console.WriteLine(bad == 0 ? "TAMAM" : "SORUN");
return bad;
