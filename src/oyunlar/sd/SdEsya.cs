using System.Runtime.InteropServices;
using System.Text;

namespace GameBuddy;

/// Esya ekleme: veri varligi (DA) once yuklu nesneler arasinda aranir, yoksa oyunun LoadAsset_Blocking islevi yukler.
public sealed partial class Sd {
    const string DaYol = "/Game/Inventory/Items/DataAssets/", HavaYol = "/Game/UltraDynamicSky/Blueprints/Weather_Effects/Weather_Presets/";

    /// bir tikla verilen setler: (ad, adet); adet -k = k tam yigin. Silah-sarjor-mermi eslesmesi paket varliklarindan dogrulandi (sd_kit_kontrol.py)
    static readonly (string Ad, (string, int)[] Ogeler)[] Kits = [
        ("start", [("SmallSurvivalBackpack", 1), ("Knife", 1), ("WaterBottle", 2), ("CannedTuna", 2), ("Bandages", 3), ("Flashlight", 1), ("Battery", 2)]),
        ("army", [("HK416", 1), ("556Mag", 3), ("556Ammo", -2), ("SpecOpsPlateCarrier", 1), ("SpecOpsHelmet", 1), ("MilitaryBackpack", 1)]),
        ("sniper", [("M2010", 1), ("M2010Mag", 3), ("300WinchesterAmmo", -2), ("SVD", 1), ("SVDMag", 3), ("762Ammo", -2), ("GhillieBodyArmorGreen", 1)]),
        ("medic", [("SmallMedkit", 3), ("LargeMedkit", 2), ("Bandages", 10), ("Painkillers", 3), ("Splint", 2), ("InfectionCure", 2), ("RadiationPills", 3)]),
        ("food", [("MRE", 5), ("CannedTuna", 5), ("CannedSoup", 5), ("EnergyBar", 5), ("WaterBottle", 3), ("WaterJug", 2), ("EnergyBottle", 3)]),
        ("build", [("Nails", 40), ("WoodPlank", 40), ("WoodenLog", 20), ("ScrapMetal", 40), ("Rope", 10), ("Tape", 10), ("MetalRods", 20), ("BagOfConcrete", 10)]),
        ("ammo", [("556Ammo", -1), ("762Ammo", -1), ("9mmAmmo", -1), ("45ACPAmmo", -1), ("308Ammo", -1), ("300WinchesterAmmo", -1), ("12GaugeAmmo", -1), ("50CalAmmo", -1)]),
        ("repair", [("GasCan", 2), ("VehicleRepairKit", 3), ("CarBattery", 1), ("SparkPlug", 2), ("Oil", 2), ("WeaponCleaningKit", 2), ("ArmorRepairKit", 2)]),
        ("pistol", [("G18", 1), ("9mmClip", 3), ("9mmAmmo", -2)]),
        ("shotgun", [("BenelliM4", 1), ("PumpActionShotgun", 1), ("12GaugeAmmo", -2)]),
        ("night", [("MilitaryNVG", 1), ("Battery", 4), ("HighPoweredFlashlight", 1), ("MilitarySuppressor", 1)])
    ];

    Dictionary<string, ulong> das = [], presets = [];
    DateTime dasT, preT;

    /// bir esyayi bolup ekler: parca basina en cok maxStack, en cok 20 cagri
    internal static int[] Chunks(int n, int ms) {
        ms = Math.Max(1, ms);
        n = Math.Clamp(n, 0, ms * 20);
        var r = new List<int>();
        for (; n > 0; n -= ms)
            r.Add(Math.Min(n, ms));
        return [.. r];
    }

    /// TSoftObjectPtr<UObject> bayt dizisi: boyut 0x28 (yol +8'de) ya da 0x30 (yol +16'da); zayif kisim {-1,0}, alt yol bos
    internal static byte[]? SoftPtr(int size, ulong pkg, ulong asset) {
        if (size is not (0x28 or 0x30))
            return null;
        var b = new byte[size];
        BitConverter.GetBytes(-1).CopyTo(b, 0);
        int at = size == 0x28 ? 8 : 16;
        BitConverter.GetBytes(pkg).CopyTo(b, at);
        BitConverter.GetBytes(asset).CopyTo(b, at + 8);
        return b;
    }

    // --- oyun surecinde ayrilmis kucuk bellek: Conv_StringToName icin FString tamponu
    nint hp_;
    ulong buf;
    int bufPid;
    [DllImport("kernel32")] static extern bool VirtualFreeEx(nint h, nint a, nuint s, uint t);

    ulong Buf() {
        if (buf != 0 && bufPid == Pid)
            return buf;
        Birak();
        hp_ = W.OpenProcess(0x438, false, Pid);
        if (hp_ == 0)
            return 0;
        buf = (ulong)W.VirtualAllocEx(hp_, 0, 4096, 0x3000, 4);
        bufPid = Pid;
        return buf;
    }

    void Birak() {
        if (hp_ != 0) {
            if (buf != 0)
                VirtualFreeEx(hp_, (nint)buf, 0, 0x8000);
            W.CloseHandle(hp_);
        }
        hp_ = 0;
        buf = 0;
    }

    readonly Dictionary<string, (ulong, long)> fnc = [];

    /// metnin FName'i: once bilinen adlar, yoksa oyunun Conv_StringToName islevi
    ulong Name(Ue u, string s) {
        if (fnc.TryGetValue(s, out var c) && (c.Item1 != 0 || Environment.TickCount64 - c.Item2 < 60000))
            return c.Item1;
        var i = u.FName(s);
        if (i == 0)
            i = Conv(u, s);
        fnc[s] = (i, Environment.TickCount64);
        return i;
    }

    ulong Conv(Ue u, string s) {
        var fn = u.Func("KismetStringLibrary", "Conv_StringToName");
        ulong b = fn == 0 || s.Length > 500 ? 0 : Buf();
        if (b == 0)
            return 0;
        var t = Encoding.Unicode.GetBytes(s + "\0");
        if (!W.WriteProcessMemory(hp_, (nint)(b + 64), t, (nuint)t.Length, out _))
            return 0;
        var fs = new byte[16];
        BitConverter.GetBytes(b + 64).CopyTo(fs, 0);
        BitConverter.GetBytes(s.Length + 1).CopyTo(fs, 8);
        BitConverter.GetBytes(s.Length + 1).CopyTo(fs, 12);
        var r = Static("KismetStringLibrary", "Conv_StringToName", ("InString", fs));
        int o = u.Param(fn, "ReturnValue");
        return r == null || o < 0 || o + 8 > r.Length ? 0 : BitConverter.ToUInt64(r, o);
    }

    /// KismetSystemLibrary.LoadAsset_Blocking ile yukler; donen nesnenin sinifi dogrulanir
    ulong Load(Ue u, string pkg, string nm, string cls) {
        var fn = u.Func("KismetSystemLibrary", "LoadAsset_Blocking");
        if (fn == 0)
            return 0;
        int pa = u.Param(fn, "Asset"), pr = u.Param(fn, "ReturnValue");
        if (pa < 0 || pr <= pa)
            return 0;
        ulong p = Name(u, pkg), a = Name(u, nm);
        var sp = p == 0 || a == 0 ? null : SoftPtr(pr - pa, p, a);
        if (sp == null) {
            Err = "soft " + (pr - pa);
            return 0;
        }
        var r = Static("KismetSystemLibrary", "LoadAsset_Blocking", ("Asset", sp));
        var o = r == null || pr + 8 > r.Length ? 0 : BitConverter.ToUInt64(r, pr);
        return Ptr(o) && u.Alive(o) && u.IsA(o, cls) ? o : 0;
    }

    ulong Asset(Ue u, Dictionary<string, ulong> cache, ref DateTime t, string cls, string yol, string rel) {
        var nm = rel[(rel.LastIndexOf('/') + 1)..];
        if (cache.TryGetValue(nm, out var o) && u.Alive(o) && u.IsA(o, cls))
            return o;
        if (DateTime.Now - t > TimeSpan.FromSeconds(20)) {
            t = DateTime.Now;
            foreach (var (k, v) in u.Named(cls))
                cache[k] = v;
            if (cache.TryGetValue(nm, out o) && u.Alive(o) && u.IsA(o, cls))
                return o;
        }
        o = Load(u, yol + rel, nm, cls);
        if (o != 0)
            cache[nm] = o;
        return o;
    }

    /// esyayi cantaya ekler; (eklenen, yere dusen, hata kodu)
    (int Ok, int Drop, string Err) Ver(Ue u, string rel, int n) {
        var da = Asset(u, das, ref dasT, "JigsawItem_DataAsset_C", DaYol, rel);
        if (da == 0)
            return (0, 0, "s_noitem");
        var fn = u.Func(u.ClassOf(jig), "JigTryAddItemSomewhere");
        int pa = fn == 0 ? -1 : u.Param(fn, "Added?");
        if (pa < 0)
            return (0, 0, "p_failed");
        int ms = Math.Max(1, m_(u, da));
        if (n < 0)
            n = ms * -n; // eksi: o kadar tam yigin
        int ok = 0, drop = 0;
        foreach (var c in Chunks(n, ms)) {
            if (!u.Alive(da) || !u.Alive(jig))
                return (ok, drop, "noreply");
            var r = CallFn(jig, fn, ("LocalComp", jig), ("ItemID", da), ("Count", c));
            if (r == null)
                return (ok, drop, "noreply");
            if (r[pa] != 0)
                ok += c;
            else
                drop += c;
        }
        return (ok, drop, "");
    }

    int m_(Ue u, ulong da) {
        var a = u.At(da, "MaxStack");
        return a == 0 || M == null ? 1 : M.Val<int>(a);
    }

    Result Esya(Ue u, string op, int a) {
        if (jig == 0 || !u.Alive(jig))
            return new(false, "p_failed");
        if (op == "sdmon") {
            var z = Ver(u, "Currency/DA_Money", a);
            return Sonuc(z.Ok, z.Drop, z.Err);
        }
        if (op == "sditem") {
            var e = E.Get(a, out int n);
            if (e == null)
                return new(false, "bad");
            var z = Ver(u, e.Kod, n);
            return Sonuc(z.Ok, z.Drop, z.Err);
        }
        int ver = 0, dus = 0, yok = 0;
        string son = "";
        foreach (var (nm, adet) in Kits[a].Ogeler) {
            var e = E.All.FirstOrDefault(x => x.Kod.EndsWith("/DA_" + nm));
            if (e == null) {
                yok++;
                continue;
            }
            var z = Ver(u, e.Kod, adet);
            ver += z.Ok + z.Drop;
            dus += z.Drop;
            if (z.Err != "")
                son = z.Err;
            if (z.Err == "noreply")
                break;
        }
        return ver > 0 ? new(true, "s_kit", ver, dus) : new(false, son != "" ? son : "s_noitem");
    }

    static Result Sonuc(int ok, int drop, string err) =>
        ok + drop == 0 ? new(false, err == "" ? "p_failed" : err)
        : err != "" ? new(false, err, ok, 0)
        : drop > 0 ? new(true, "s_drop", ok, drop)
        : new(true, "given", 0, ok);
}
