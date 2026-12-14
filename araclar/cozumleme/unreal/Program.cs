// Calisan Unreal oyununa baglanma sinamasi (ana menude): dotnet <bu test>.dll <pid> [tablo <SinifAdi> <alan> <cikti.txt> [satir alanlari]]
using GameBuddy;
using System.Diagnostics;
using System.Text;
int pid = int.Parse(args[0]);
using var p = Process.GetProcessById(pid);
nint h = W.OpenProcess(0x100000 | 0x438, false, pid);
var m = new Bellek(h, (ulong)p.MainModule!.BaseAddress);
var w = Stopwatch.StartNew();
var u = new Ue(m);
Console.WriteLine($"ac={u.Open()} {u.Why} {w.ElapsedMilliseconds} ms nesne={u.Count} vidx={u.Vidx:x}");
string S(ulong o) => o == 0 ? "-" : $"{u.NameOf(o)}:{u.NameOf(u.ClassOf(o))}";
Console.WriteLine($"motor={S(u.Engine)} dunya={S(u.World)} oyun={S(u.Game)} denetleyici={S(u.Controller)} karakter={S(u.Pawn)} ayar={S(u.WorldSettings)} aktor={u.Actors().Count()}");
if (u.Pawn != 0)
    for (var c = u.ClassOf(u.Pawn); c != 0; c = u.Super(c))
        Console.Write(u.NameOf(c) + " < ");
Console.WriteLine();
foreach (var k in new[] { "TechTreeManager" }) {
    w.Restart();
    Console.WriteLine($"{k}={S(u.Instance(k))} {w.ElapsedMilliseconds} ms");
}
if (args.Length > 1 && args[1] == "dok") { /* dok <cikti.txt>: butun siniflar, alanlar (tur@yer) ve islevler */
    object G(string f) =>
        typeof(Ue).GetField(f, System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!.GetValue(u)!;
    u.Scan();
    int nx = (int)G("nx"), na = (int)G("na"), of = (int)G("of");
    var pk = new Dictionary<ulong, string>();
    string Pak(ulong o) {
        for (int i = 0; i < 8 && m.Ptr(o + 0x20) != 0; i++)
            o = m.Ptr(o + 0x20);
        return u.NameOf(o);
    }
    string Al(ulong st) {
        var b = new StringBuilder();
        int k = 0;
        for (ulong q = m.Ptr(st + 0x50); q != 0 && k++ < 1500; q = m.Ptr(q + (ulong)nx))
            b.Append(' ')
                .Append(u.NameAt(q + (ulong)na))
                .Append(':')
                .Append(u.Name(m.Val<uint>(m.Ptr(q + 8))).Replace("Property", ""))
                .Append('@')
                .Append(m.Val<int>(q + (ulong)of).ToString("x"));
        return b.ToString();
    }
    using var f = File.CreateText(args[2]);
    foreach (var (ad, c) in (Dictionary<string, ulong>)G("cls")) {
        f.WriteLine($"## {ad} < {u.NameOf(u.Super(c))} [{Pak(c)}] {u.Size(c):x}{Al(c)}");
        for (ulong q = m.Ptr(c + 0x48); q != 0; q = m.Ptr(q + 0x28))
            if (u.NameOf(u.ClassOf(q)).EndsWith("Function"))
                f.WriteLine($"   {ad}.{u.NameOf(q)}({Al(q).Trim()})");
    }
    return;
}
if (args.Length > 1 && args[1] == "varsay") { /* varsay <sinif,..> : varsayilan nesnenin sayi alanlari */
    var d = new Dene(u, m, pid);
    u.Scan();
    foreach (var k in args[2].Split(',')) {
        var c = u.Class(k);
        var o = d.Varsay(c);
        Console.WriteLine($"## {k} {S(o)}");
        if (o == 0)
            continue;
        var po =
            (Dictionary<string, int>)typeof(Ue).GetMethod("Props",
                System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!.Invoke(u,
                [c])!;
        foreach (var (a, y) in po.OrderBy(x => x.Value)) {
            var q = m.Val<ulong>(o + (ulong)y);
            var f = m.Val<float>(o + (ulong)y);
            var db = m.Val<double>(o + (ulong)y);
            var i = m.Val<int>(o + (ulong)y);
            if (q == 0)
                continue;
            Console.Write($"{a}={(Math.Abs(db) is > 1e-3 and < 1e7 && (i == 0 || Math.Abs(db - Math.Round(db, 2)) < 1e-9) ? "d" + db.ToString("0.###") : Math.Abs(f) is > 1e-4f and < 1e7f ? "f" + f.ToString("0.###") : i is > -100 and < 100000 ? "i" + i : "?")} ");
        }
        Console.WriteLine();
    }
    return;
}
if (args.Length > 1 && args[1] == "nesne") { /* nesne <sinif adi parcasi> [nesne adi parcasi] */
    int nn = 0;
    typeof(Ue).GetMethod("Sweep", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!.Invoke(u, [0,(Action<ulong,ulong>)((o,c)=>{
if(nn<400&&u.NameOf(c).Contains(args[2],StringComparison.OrdinalIgnoreCase)
    &&(args.Length<4||u.NameOf(o).Contains(args[3],StringComparison.OrdinalIgnoreCase))){
nn++;
Console.Write($"{u.NameOf(o)}:{u.NameOf(c)} "); } })]);
    Console.WriteLine();
    return;
}
if (args.Length > 1 && args[1] == "ad") { /* ad <parca,..>: ad havuzunda ara */
    u.Find("?yok?");
    var ix =
        (Dictionary<string, uint>)typeof(Ue).GetField("idx",
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)!.GetValue(
            u)!;
    foreach (var k in args[2].Split(','))
        Console.WriteLine(k + ": " + string.Join(' ', ix.Keys.Where(x => x.Contains(k, StringComparison.OrdinalIgnoreCase)).Take(150)));
    return;
}
if (args.Length > 1 && args[1] == "ham") { /* ham <sinif> : ilk alanin ham baytlari */
    u.Scan();
    var c = u.Class(args[2]);
    var q = m.Ptr(c + 0x50);
    var b = new byte[0x90];
    m.Read(q, b);
    Console.WriteLine(Convert.ToHexString(b));
    var fc = m.Ptr(q + 8);
    m.Read(fc, b);
    Console.WriteLine(Convert.ToHexString(b));
    m.Read(m.Ptr(q), b);
    Console.WriteLine(Convert.ToHexString(b));
    return;
}
if (args.Length > 1 && args[1] == "aktor") {
    foreach (var g in u.Actors().GroupBy(a => u.NameOf(u.ClassOf(a))).OrderBy(g => g.Key))
        Console.WriteLine($"  {g.Key} x{g.Count()}");
    return;
}
if (args.Length > 1 && args[1] == "tablo") {
    var d = new Dene(u, m, pid);
    var f = File.CreateText(args[4]);
    foreach (var al in args[3].Split(',')) {
        ulong t;
        if (args[2] == "yol") {
            t = d.Yol(al);
        } else
            t = d.Yukle(args[2], al);
        Console.WriteLine($"{al} = {S(t)} {d.Err}");
        if (t == 0)
            continue;
        var rs = m.Ptr(t + 0x28);
        f.WriteLine($"## {al} {S(t)} satir yapisi {u.NameOf(rs)}");
        var e = m.Ptr(t + 0x30);
        int n = m.Val<int>(t + 0x38);
        for (int i = 0; i < n && i < 20000; i++) {
            var a = e + (ulong)i * 24;
            var r = m.Ptr(a + 8);
            if (r == 0)
                continue;
            f.Write(u.NameAt(a));
            foreach (var k in args[5..]) {
                var q = k.Split(':');
                int o = u.Off(rs, q[0]);
                f.Write("|" + (o < 0 ? "?" : q[1] switch {
                    "t" => u.Text(r + (ulong)o),
                    "b" => m.Val<byte>(r + (ulong)o).ToString(),
                    "i" => m.Val<int>(r + (ulong)o).ToString(),
                    "f" => m.Val<float>(r + (ulong)o).ToString(),
                    "n" => u.NameAt(r + (ulong)o),
                    "s" => u.Fstr(r + (ulong)o),
                    _ => ""
                }));
            }
            f.WriteLine();
        }
    }
    f.Close();
}
sealed class Dene : UePaket {
    public override string Id => "x";
    public override string Title => "x";
    public override string[] Procs => [];
    public override string Exe => "";
    public override string[] Folders => [];
    protected override string[] Tog => [];
    protected override Dictionary<string, (int, int)> Adds => [];

    public ulong Varsay(ulong c) => c == 0 ? 0 : Cdo(c);

    public Dene(Ue u, Bellek m, int pid) {
        U = u;
        M = m;
        Pid = pid;
    }

    protected override bool Setup(Ue u) => true;
    protected override bool ReadGame(Ue u, Bellek m) => false;

    protected override void HoldGame(Ue u, Bellek m) {
    }

    protected override Result DoGame(Ue? u, Bellek? m, string op, int a) => new(false, "");
    protected override bool Can(string o) => false;

    protected override void Fill(Dictionary<string, object> j) {
    }

    ulong Ret(byte[]? r, string c, string f) {
        if (r == null)
            return 0;
        return BitConverter.ToUInt64(r, U!.Param(U.Func(c, f), "ReturnValue"));
    }

    ulong Cdo2(string c) {
        for (ulong q = 0x100, k = U!.Class(c); q < 0x1A0; q += 8) {
            var o = M!.Ptr(k + q);
            if (o != 0 && U.ClassOf(o) == k)
                return o;
        }
        return 0;
    }

    public ulong Yukle(string c, string al) {
        var b = new byte[U!.Param(U.Func("KismetSystemLibrary", "LoadAsset_Blocking"), "ReturnValue")];
        M!.Read(U.At(Cdo2(c), al), b);
        return Ret(Static("KismetSystemLibrary", "LoadAsset_Blocking", ("Asset", b)), "KismetSystemLibrary", "LoadAsset_Blocking");
    }

    public ulong Yol(string y) {
        var s = Encoding.Unicode.GetBytes(y + "\0");
        return 0;
    }
}
