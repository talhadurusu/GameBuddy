// Bellek okuyan paketlerin uctan uca sinamasi: dotnet <bu test>.dll <paket> <sahte.exe> <dokum.bin> "op:a:beklenen ..."
using GameBuddy;
using System.Diagnostics;
using System.Text.Json;
int bad = 0;
void OK(bool v, string t) {
    Console.WriteLine((v ? "gecti  " : "KALDI ") + t);
    if (!v)
        bad++;
}
var n =
    (Pack)Activator.CreateInstance(typeof(Pack).Assembly.GetTypes().First(
        x => x.IsSubclassOf(typeof(Pack)) && !x.IsAbstract && x.Name.Equals(args[0], StringComparison.OrdinalIgnoreCase)))!;
typeof(BellekPaket).GetField("TestBase", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!.SetValue(null,
    0x140000000ul);
n.Start(false);
string St() => JsonDocument.Parse(n.Json).RootElement.GetProperty("status").GetString()!;
await Task.Delay(400);
OK(St() == "closed", "kapali");
var p = Process.Start(new ProcessStartInfo(args[1], $"\"{args[2]}\" 14") { UseShellExecute = false })!;
await Task.Delay(1500);
var w = Stopwatch.StartNew();
n.Pid = p.Id;
while (St() != "ready" && w.ElapsedMilliseconds < 9000)
    await Task.Delay(50);
OK(St() == "ready", $"baglandi {w.ElapsedMilliseconds} ms");
Console.WriteLine(n.Json);
foreach (var x in args[3].Split(' ')) {
    var q = x.Split(':');
    var r = await n.Exec(q[0], int.Parse(q[1]));
    OK(r.Code == q[2], $"{x} -> {r.Code} {r.Before} {r.After}");
}
await Task.Delay(1300);
Console.WriteLine(n.Json);
n.Stop();
await Task.Delay(1300);
if (!p.HasExited)
    p.Kill();
Console.WriteLine(bad == 0 ? "TAMAM" : "SORUN");
return bad;
