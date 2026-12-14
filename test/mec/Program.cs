// Mec.cs'yi sahte oyun surecine karsi dener. Once test/sahte/sahte_mec.c'den uretilen MirrorsEdgeCatalyst.exe acilir.
using GameBuddy;
using System.Diagnostics;
var p = Process.GetProcessesByName("MirrorsEdgeCatalyst").Single();
if (!p.MainModule!.FileName.Contains("cikti")) {
    Console.WriteLine("Bu sahte oyun degil, dokunulmadi");
    return 1;
}
var m = new Mec();
m.Start(false);
m.Pid = p.Id;
for (int i = 0; i < 100 && !m.Json.Contains("\"mxp\":true"); i++)
    await Task.Delay(100);
Console.WriteLine(m.Json);
foreach (var (op, a) in new[] {
    ("mup", 0),
    ("mundo", 0),
    ("msave", 0),
    ("mup", 0),
    ("mgoto", 0),
    ("mxp", 500),
    ("mxp", 29000),
    ("mxp", 1),
    ("mhp", 1),
    ("mfocus", 1),
    ("mup", 7),
    ("yok", 0)
})
    Console.WriteLine($"{op} {a}: {await m.Exec(op, a)}");
await Task.Delay(1500);
Console.WriteLine(m.Json);
p.Kill();
await Task.Delay(1200);
Console.WriteLine(m.Json);
Console.WriteLine("kapaliyken " + await m.Exec("mhp", 1));
m.Stop();
return 0;
