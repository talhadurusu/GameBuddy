// Canli oyuna baglanma sinamasi (hile calistirmaz): dotnet <bu test>.dll <paket> <pid> [saniye] ; pakette "Yerler" ve "Dene" varsa onlari da yazar
using GameBuddy;
using System.Diagnostics;
using System.Reflection;
var T =
    typeof(Pack).Assembly.GetTypes().First(x => x.IsSubclassOf(typeof(Pack)) && !x.IsAbstract
        && x.Name.Equals(args[0], StringComparison.OrdinalIgnoreCase));
var n = (Pack)Activator.CreateInstance(T)!;
const BindingFlags F = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;
n.Start(false);
n.Pid = int.Parse(args[1]);
var w = Stopwatch.StartNew();
string son = "";
int sn = args.Length > 2 ? int.Parse(args[2]) : 8;
while (w.Elapsed.TotalSeconds < sn) {
    if (n.Json != son) {
        son = n.Json;
        Console.WriteLine($"{w.ElapsedMilliseconds} ms {son}");
    }
    await Task.Delay(50);
}
if (T.GetProperty("Yerler", F) is { } y)
    Console.WriteLine(y.GetValue(n));
if (T.GetMethod("Dene", F) is { } d) {
    Console.WriteLine("dene: " + d.Invoke(n, null));
    await Task.Delay(600);
}
n.Stop();
await Task.Delay(500);
