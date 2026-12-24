namespace GameBuddy;

/// How to Fish: bir yemin agirlik listesini "nadir balik" seviyesine gore hesaplar. Saf islev; bellek ve oyun gerekmez, ayri sinanabilir.
internal static class BalikHesap {
    /// w: girdilerin ozgun agirliklari; balik: girdi boss olmayan bir balik mi. seviye 0 = ozgun, 1 = karekok, 2 = hepsi esit, 3 = yalnizca en nadir.
    /// Yalnizca balik girdileri degisir; ozgun agirligi 0 (ya da eksi) olan girdi hep ayni kalir. Toplam hicbir zaman 0 olmaz.
    internal static float[] Seviye(float[] w, bool[] balik, int seviye) {
        var r = (float[])w.Clone();
        if (seviye is < 1 or > 3 || w.Length != balik.Length)
            return r;
        float en = 0, az = float.MaxValue;
        for (int i = 0; i < w.Length; i++)
            if (balik[i] && w[i] > 0) {
                en = Math.Max(en, w[i]);
                az = Math.Min(az, w[i]);
            }
        if (en <= 0)
            return r;
        for (int i = 0; i < w.Length; i++)
            if (balik[i] && w[i] > 0)
                r[i] = Girdi(w[i], en, az, seviye);
        return Toplam(r) > 0 ? r : (float[])w.Clone();
    }

    static float Girdi(float w, float en, float az, int seviye) {
        switch (seviye) {
            case 1:
                return w >= en ? en : MathF.Sqrt(w * en);
            case 2:
                return en;
            default:
                return w == az ? en : 0f;
        }
    }

    static float Toplam(float[] r) {
        float t = 0;
        foreach (var x in r)
            t += x;
        return t;
    }
}
