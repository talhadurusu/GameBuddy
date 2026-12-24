namespace GameBuddy;

/// Nitelik okuma/yazma, surekli tutulan hileler ve geri alma.
public sealed partial class Drm {
    /// degistirdigimiz sayilarin ilk hali: adres -> (sahibi, asil)
    readonly Dictionary<ulong, (ulong Sahip, float Asil)> asil = [];
    bool invulnSet;
    long tGod, tSwim, tShip, tEngine;

    static ulong Nitelik(Ue u, ulong set, string ad) => u.At(set, ad);

    /// GameplayAttributeData'nin gecerli degeri; okunamazsa -1
    static double Deger(Ue u, Bellek m, ulong set, string ad) {
        var a = Nitelik(u, set, ad);
        if (a == 0)
            return -1;
        float v = m.Val<float>(a + 0xC);
        return float.IsFinite(v) && Math.Abs(v) < 1e8f ? v : -1;
    }

    static double Yuzde(Ue u, Bellek m, ulong set, string cur, string mx) {
        double c = Deger(u, m, set, cur), x = Deger(u, m, set, mx);
        return c >= 0 && x > 0 ? Math.Clamp(c / x * 100, 0, 100) : -1;
    }

    static void Koy(Bellek m, ulong a, float v) {
        if (m.Val<float>(a) != v)
            m.Put(a, v);
    }

    /// Base ve Current birlikte, yalnizca farkliysa
    static bool Yaz(Ue u, Bellek m, ulong set, string ad, float v) {
        var a = Nitelik(u, set, ad);
        if (a == 0)
            return false;
        Koy(m, a + 8, v);
        Koy(m, a + 0xC, v);
        return true;
    }

    /// niteligi ust sinirina ceker; canliysa: sifirdaki deger (olum) elle diriltilmez
    static bool Doldur(Ue u, Bellek m, ulong set, string cur, string mx, bool canli = false) {
        double x = Deger(u, m, set, mx), c = Deger(u, m, set, cur);
        if (x <= 0 || c < 0 || canli && c <= 0)
            return false;
        return Yaz(u, m, set, cur, (float)x);
    }

    /// sayiyi ilk halinin kati yapar; kat 1 ise ilk halini geri yazar ve unutur. yedek: asil 0 okunursa kullanilir
    void Olc(Ue u, Bellek m, ulong sahip, ulong a, float kat, float yedek = 0) {
        if (a == 0 || !u.Alive(sahip))
            return;
        bool var_ = asil.TryGetValue(a, out var x) && x.Sahip == sahip;
        if (!var_) {
            if (kat == 1)
                return;
            float v = m.Val<float>(a);
            if (!float.IsFinite(v) || v < 0 || v > 1e8f || v == 0 && yedek == 0)
                return;
            x = (sahip, v == 0 ? yedek : v);
            asil[a] = x;
        }
        Koy(m, a, x.Asil * kat);
        if (kat == 1)
            asil.Remove(a);
    }

    void OlcNitelik(Ue u, Bellek m, ulong set, string ad, float kat, float yedek = 0) {
        var a = Nitelik(u, set, ad);
        if (a == 0)
            return;
        Olc(u, m, set, a + 8, kat, yedek);
        Olc(u, m, set, a + 0xC, kat, yedek);
    }

    /// hiz, ziplama ve olta gerilimi: her okumada uygulanir (anahtar kapaliysa ilk hal geri yazilir)
    void Olcekle(Ue u, Bellek m) {
        var set = u.Obj(player, "AttributeSetPlayerChar");
        OlcNitelik(u, m, set, "WalkSpeed", walk / 100f);
        OlcNitelik(u, m, set, "RunSpeed", walk / 100f);
        var mv = u.Obj(player, "CharacterMovement");
        Olc(u, m, mv, u.At(mv, "JumpZVelocity"), jump / 100f);
        var gemi = u.Obj(ship, "AttributeSetShip");
        foreach (var ad in new[] { "MaxSpeed", "MaxBackwardSpeed", "AccelerationAtMinSpeed", "AccelerationAtMaxSpeed" })
            OlcNitelik(u, m, gemi, ad, boat / 100f);
        foreach (var r in rods)
            OlcNitelik(u, m, r, "TensionPerSecMult", on[Ten] ? 0 : 1, 1);
    }

    protected override void HoldGame(Ue u, Bellek m) {
        long n = Environment.TickCount64;
        if (on[God])
            Olumsuz(u, m, n);
        if (on[Sta])
            Doldur(u, m, u.Obj(player, "AttributeSetPlayerChar"), "Stamina", "StaminaMax");
        if (on[Oxy])
            Nefes(u, m, n);
        if (on[Rad]) {
            Yaz(u, m, u.Obj(player, "AttributeSetHealth"), "Radiation", 0);
            Yaz(u, m, u.Obj(diver, "AttributeSetHealth"), "Radiation", 0);
        }
        if (on[Hull] && n >= tShip) {
            tShip = n + 1000;
            Govdeler(u, m);
            if (n >= tEngine) {
                tEngine = n + 2000;
                Onar(u, m);
            }
        }
        if (on[Fuel])
            Doldur(u, m, u.Obj(ship, "AttributeSetShip"), "Fuel", "FuelMax");
    }

    void Olumsuz(Ue u, Bellek m, long n) {
        if (n >= tGod) {
            tGod = n + 3000;
            Invuln(true);
        }
        foreach (var c in new[] { player, diver })
            Doldur(u, m, u.Obj(c, "AttributeSetHealth"), "Health", "MaxHealth", true);
    }

    /// oyunun kendi olumsuzluk ayari (yalnizca oyuncu ve dalgic icin; kayda yazilmaz)
    void Invuln(bool v) {
        // islev yoksa yalnizca can tutulur
        if (Static("DrdBlueprintFunctionsDebug", "SetCheatInvulnerable", ("bInvulnerable", v)) != null)
            invulnSet = v;
    }

    /// dalis oksijeni ve yuzme suresi
    void Nefes(Ue u, Bellek m, long n) {
        Doldur(u, m, u.Obj(diver, "AttributeSetOxygen"), "Oxygen", "MaxOxygen");
        if (mode != Yaya || n < tSwim)
            return;
        tSwim = n + 1000;
        var mv = u.Obj(player, "CharacterMovement");
        var mm = u.At(mv, "MovementMode");
        if (mm == 0 || m.Val<byte>(mm) != 4) // 4 = yuzuyor
            return;
        var fn = u.Func(u.ClassOf(player), "GetSwimmingTimeRemaining");
        var r = CallFn(player, fn);
        int o = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        if (r != null && o >= 0 && BitConverter.ToSingle(r, o) > 0)
            Call(player, "StopSwimmingTimer");
    }

    void Govdeler(Ue u, Bellek m) {
        foreach (var s in sectors)
            Doldur(u, m, u.Obj(s, "AttributeSetHealth"), "Health", "MaxHealth");
    }

    /// moduller, motor ve govde kaplamalari (oyunun kendi islevleri); onarilan modul sayisini dondurur
    int Onar(Ue u, Bellek m) {
        if (ship == 0)
            return 0;
        int say = 0;
        foreach (var mod in Moduller(u, m)) {
            float c = Sayi(u, mod, "GetHealth"), x = Sayi(u, mod, "GetMaxHealth");
            if (x > 0 && c >= 0 && c < x && Call(mod, "SetHealth", ("NewHealth", x)) != null)
                say++;
        }
        Call(ship, "ForceSetIsEngineBroken", ("bSetTo", false));
        float h = KaplamaEnCok(u, m);
        if (h > 0)
            Call(ship, "HealAllCosmeticHullElements", ("Health", h));
        return say;
    }

    float Sayi(Ue u, ulong o, string f) {
        var fn = u.Func(u.ClassOf(o), f);
        var r = CallFn(o, fn);
        int at = fn == 0 ? -1 : u.Param(fn, "ReturnValue");
        float v = r == null || at < 0 ? -1 : BitConverter.ToSingle(r, at);
        return float.IsFinite(v) && v < 1e8f ? v : -1;
    }

    /// CosmeticHullElements dizisindeki en buyuk MaxHealth (yapi 0x28 bayt, MaxHealth +4)
    float KaplamaEnCok(Ue u, Bellek m) {
        var a = u.At(ship, "CosmeticHullElements");
        if (a == 0)
            return 0;
        var d = m.Ptr(a);
        int n = m.Val<int>(a + 8);
        float r = 0;
        if (d != 0 && n is > 0 and <= 256)
            for (int i = 0; i < n; i++) {
                float v = m.Val<float>(d + (ulong)(i * 0x28 + 4));
                if (float.IsFinite(v) && v is > 0 and < 1e6f)
                    r = Math.Max(r, v);
            }
        return r;
    }

    /// menuye donuldu: oyunda acik kalan olumsuzluk ayari kapatilir (kayda donunce tutma yeniden acar)
    void Menude(Ue u) {
        long n = Environment.TickCount64;
        if (invulnSet && n >= tGod) {
            tGod = n + 1000;
            Invuln(false);
        }
    }

    /// degistirdigimiz her sayiyi ilk haline dondurur
    void HepsiniGeri(Ue u, Bellek m) {
        foreach (var (a, x) in asil)
            if (u.Alive(x.Sahip))
                m.Put(a, x.Asil);
        asil.Clear();
    }

    protected override void Release(Bellek m) {
        var u = U;
        if (u == null)
            return;
        lock (u) {
            Array.Clear(on);
            walk = boat = jump = 100;
            HepsiniGeri(u, m);
            if (invulnSet)
                Invuln(false);
            base.Release(m);
        }
    }
}
