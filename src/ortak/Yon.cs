using System.Collections.Concurrent;
using System.Text;

namespace GameBuddy;

/// Unity oyunlarinin (Mono ve IL2CPP) yonetilen dunyasi: sinif, alan ve islevleri adiyla bulur; islevleri cagir.dll ile oyunun kendi is parcaciginda calistirir. Alanlar disaridan okunup yazilir.
public sealed class Yon(Bellek m, Cagri K, int pid) {
    Dictionary<string, ulong> ex = [];
    string on = "";
    ulong dom;
    readonly ConcurrentDictionary<string, ulong> sin = new(), met = new(), sta = new();
    readonly ConcurrentDictionary<string, int> alan = new();
    public string Err = "";
    public bool Il => on == "il2cpp_";
    public readonly Bellek M = m;

    bool Moduller() {
        try {
            using var p = System.Diagnostics.Process.GetProcessById(pid);
            foreach (System.Diagnostics.ProcessModule x in p.Modules) {
                var n = x.ModuleName.ToLowerInvariant();
                if (n is "gameassembly.dll" or "mono-2.0-bdwgc.dll") {
                    on = n[0] == 'g' ? "il2cpp_" : "mono_";
                    return Disa((ulong)x.BaseAddress);
                }
            }
        } catch (Exception e) when (e is System.ComponentModel.Win32Exception or ArgumentException or InvalidOperationException) { }
        return false;
    }

    bool Disa(ulong b) {
        var h = new byte[4096];
        if (!M.Read(b, h))
            return false;
        int pe = BitConverter.ToInt32(h, 60);
        uint dr = BitConverter.ToUInt32(h, pe + 24 + 112), ds = BitConverter.ToUInt32(h, pe + 24 + 116);
        if (dr == 0 || ds is 0 or > 1 << 22)
            return false;
        var d = new byte[ds];
        if (!M.Read(b + dr, d))
            return false;
        uint U(uint rva) => rva >= dr && rva + 4 <= dr + ds ? BitConverter.ToUInt32(d, (int)(rva - dr)) : 0;
        uint n = U(dr + 24), f = U(dr + 28), a = U(dr + 32), o = U(dr + 36);
        for (uint i = 0; i < n; i++) {
            uint s = U(a + i * 4);
            if (s < dr || s >= dr + ds)
                continue;
            int q = (int)(s - dr), e = q;
            while (e < d.Length && d[e] != 0)
                e++;
            var ad = Encoding.ASCII.GetString(d, q, e - q);
            if (!ad.StartsWith(on))
                continue;
            int oi = (int)(o + i * 2 - dr);
            if (oi < 0 || oi + 2 > d.Length)
                continue;
            ex[ad] = b + U(f + BitConverter.ToUInt16(d, oi) * 4u);
        }
        return ex.Count > 50;
    }

    ulong X(string s) => ex.GetValueOrDefault(on + s);

    static byte[] Z(params string[] s) {
        var l = new List<byte>();
        foreach (var x in s) {
            l.AddRange(Encoding.UTF8.GetBytes(x));
            l.Add(0);
        }
        return [.. l];
    }

    ulong Bir(string f, ulong a = 0, ulong b = 0, ulong c = 0, byte[]? d = null) {
        var fn = X(f);
        if (fn == 0) {
            Err = f;
            return 0;
        }
        (ulong R, ulong X)[]? r;
        lock (kl)
            r = K.Run([new(fn, a, b, c)], d == null ? [] : [(8192, d)]);
        return r == null ? 0 : r[0].R;
    }

    ulong Y => K.Veri + 8192;

    public bool Ac() {
        if (dom != 0)
            return true;
        if (ex.Count == 0 && !Moduller()) {
            Err = "Unity";
            return false;
        }
        if (!K.Open(pid)) {
            Err = K.Err;
            return false;
        }
        return (dom = Bir(Il ? "domain_get" : "get_root_domain")) != 0;
    }

    /// "Sinif" ya da "AdUzayi.Sinif"; ic sinif icin "Dis/Ic". kutuphane verilmezse Assembly-CSharp
    public ulong Sinif(string s, string lib = "Assembly-CSharp") {
        if (sin.TryGetValue(lib + s, out var v))
            return v;
        int i = s.LastIndexOf('.');
        string ns = i < 0 ? "" : s[..i];
        var p = s[(i + 1)..].Split('/');
        ulong img;
        if (Il) {
            var a = Bir("domain_assembly_open", dom, Y, 0, Z(lib));
            img = a == 0 ? 0 : Bir("assembly_get_image", a);
        } else
            img = Bir("image_loaded", Y, 0, 0, Z(lib));
        if (img == 0) {
            Err = lib;
            return 0;
        }
        var d = Z(ns, p[0]);
        v = Bir("class_from_name", img, Y, Y + (ulong)Encoding.UTF8.GetByteCount(ns) + 1, d);
        for (int k = 1; k < p.Length && v != 0; k++) {
            ulong c = v;
            v = 0;
            for (int n = 0; n < 400; n++) {
                var r = Ilk(X("class_get_nested_types"), c, n);
                if (r == 0)
                    break;
                if (M.Str(Bir("class_get_name", r), 96) == p[k]) {
                    v = r;
                    break;
                }
            }
        }
        if (v != 0) {
            if (Il)
                Bir("runtime_class_init", v);
            sin[lib + s] = v;
        } else
            Err = s;
        return v;
    }

    ulong it;

    ulong Ilk(ulong fn, ulong c, int n) {
        var b = new byte[8];
        BitConverter.TryWriteBytes(b, n == 0 ? 0 : it);
        var r = K.Run([new(fn, c, Y)], (8192, b));
        it = K.U64(8192);
        return r == null ? 0 : r[0].R;
    }

    /// alanin nesne icindeki yeri; -1 = yok
    public int Alan(string sinif, string ad, string lib = "Assembly-CSharp") {
        var k = lib + sinif + "." + ad;
        if (alan.TryGetValue(k, out int v))
            return v;
        var c = Sinif(sinif, lib);
        if (c == 0)
            return -1;
        var f = Bir("class_get_field_from_name", c, Y, 0, Z(ad));
        if (f == 0) {
            Err = sinif + "." + ad;
            return -1;
        }
        return alan[k] = (int)Bir("field_get_offset", f);
    }

    /// duragan alanin adresi
    public ulong Statik(string sinif, string ad, string lib = "Assembly-CSharp") {
        var k = lib + sinif + "." + ad;
        if (sta.TryGetValue(k, out var v))
            return v;
        var c = Sinif(sinif, lib);
        int o = Alan(sinif, ad, lib);
        if (c == 0 || o < 0)
            return 0;
        {
            var f = Bir("class_get_field_from_name", c, Y, 0, Z(ad));
            var ust = f == 0 ? 0 : Bir("field_get_parent", f);
            if (ust != 0 && ust != c) {
                c = ust;
                if (Il)
                    Bir("runtime_class_init", c);
            }
        }
        ulong t;
        if (Il)
            t = Bir("class_get_static_field_data", c);
        else {
            var vt = Bir("class_vtable", dom, c);
            if (vt == 0)
                return 0;
            Bir("runtime_class_init", vt);
            t = Bir("vtable_get_static_field_data", vt);
        }
        return t == 0 ? 0 : sta[k] = t + (ulong)o;
    }

    /// tekil nesne: sinifin kendisindeki ya da (genel) ust sinifindaki "instance" duragan alani
    public ulong Tekil(string sinif, string lib = "Assembly-CSharp", string ad = "instance") => M.Ptr(Statik(sinif, ad, lib));

    public ulong Metot(string sinif, string ad, int n, string lib = "Assembly-CSharp") {
        var k = lib + sinif + "." + ad + n;
        if (met.TryGetValue(k, out var v))
            return v;
        var c = Sinif(sinif, lib);
        return c == 0 ? 0 : met[k] = MetotC(c, ad, n);
    }

    ulong MetotC(ulong c, string ad, int n) {
        var r = Bir("class_get_method_from_name", c, Y, (ulong)n, Z(ad));
        if (r == 0)
            Err = ad + "/" + n;
        return r;
    }

    /// canli nesnenin kendi sinifindaki (genel turler dahil) islev
    public ulong MetotN(ulong nesne, string ad, int n) {
        ulong c = nesne == 0 ? 0 : Il ? M.Ptr(nesne) : M.Ptr(M.Ptr(nesne));
        if (c == 0)
            return 0;
        var k = c.ToString("x") + ad + n;
        if (met.TryGetValue(k, out var v))
            return v;
        v = MetotC(c, ad, n);
        if (v != 0)
            met[k] = v;
        return v;
    }

    public ulong Yazi(string s) => Il ? Bir("string_new", Y, 0, 0, Z(s)) : Bir("string_new", dom, Y, 0, Z(s));

    public string Oku(ulong s) {
        int n = s == 0 ? 0 : M.Val<int>(s + 16);
        if (n is <= 0 or > 4000)
            return "";
        var b = new byte[n * 2];
        return M.Read(s + 20, b) ? Encoding.Unicode.GetString(b) : "";
    }

    public readonly record struct Is(ulong Metot, ulong Nesne, params object[] P); // P: ulong = nesne, byte[] = deger

    /// islevleri sirayla calistirir; string parametre ayni turda oyunun kendi yazisina cevrilir. Donen: (nesne ya da kutulanmis deger, hata nesnesi). En cok 24 is
    public (ulong R, ulong Hata)[]? Calis(params Is[] L) {
        var fn = X("runtime_invoke");
        if (fn == 0 || L.Length is 0 or > 24 || L.Any(x => x.Metot == 0 || x.P.Length > 8))
            return null;
        var c = new List<Cagri.Is>();
        var son = new List<Cagri.Is>();
        var d = new byte[8192];
        int yz = 6144;
        for (int i = 0; i < L.Length; i++) {
            int o = i * 256, q = o + 80;
            for (int k = 0; k < L[i].P.Length; k++) {
                ulong v = 0;
                switch (L[i].P[k]) {
                    case ulong u:
                        v = u;
                        break;
                    case string s: {
                            var z = Z(s);
                            if (yz + z.Length > 8192)
                                return null;
                            z.CopyTo(d, yz);
                            ulong w = K.Veri + (ulong)yz;
                            yz += z.Length;
                            c.Add(Il ? new(X("string_new"), w) : new(X("string_new"), dom, w));
                            son.Add(new(K.Kopya, K.Veri + (ulong)(o + 16 + k * 8), K.Veri - 4096 + 64 + (ulong)(c.Count - 1) * 72 + 56));
                            break;
                        }
                    case byte[] b:
                        if (q + b.Length > o + 256)
                            return null;
                        b.CopyTo(d, q);
                        v = K.Veri + (ulong)q;
                        q += (b.Length + 15) & ~15;
                        break;
                    default:
                        return null;
                }
                BitConverter.TryWriteBytes(d.AsSpan(o + 16 + k * 8), v);
            }
            son.Add(new(fn, L[i].Metot, L[i].Nesne, K.Veri + (ulong)o + 16, K.Veri + (ulong)o));
        }
        var ys = new List<int>();
        foreach (var x in son) {
            if (x.Fn == fn)
                ys.Add(c.Count);
            c.Add(x);
        }
        if (c.Count > 32)
            return null;
        lock (kl) {
            var r = K.Run(c, (0, d));
            if (r == null)
                return null;
            return [.. ys.Select((y, i) => (r[y].R, K.U64(i * 256)))];
        }
    }

    readonly object kl = new();

    public bool Yap(params Is[] L) => Calis(L) is { } r && r.All(x => x.Hata == 0);
    /// kutulanmis kucuk deger (bool, int, float)
    public int Deger(ulong kutu) => kutu == 0 ? 0 : M.Val<int>(kutu + 16);
    public static byte[] B(int v) => BitConverter.GetBytes(v);
    public static byte[] B(float v) => BitConverter.GetBytes(v);
    public static byte[] B(bool v) => [(byte)(v ? 1 : 0)];
    public static byte[] V3(float x, float y, float z) => [.. B(x), .. B(y), .. B(z)];

    /// List<T> icindeki nesneler
    public ulong[] Liste(ulong l, int en = 2000) {
        int n = l == 0 ? 0 : M.Val<int>(l + 0x18);
        var a = l == 0 ? 0 : M.Ptr(l + 0x10);
        if (a == 0 || n <= 0 || n > en)
            return [];
        var b = new byte[n * 8];
        if (!M.Read(a + 0x20, b))
            return [];
        var r = new ulong[n];
        Buffer.BlockCopy(b, 0, r, 0, b.Length);
        return r.Where(x => x > 0x10000).ToArray();
    }

    /// Unity nesnesi yok edilmis mi (yerel isaretci sifirlanir)
    public bool Sag(ulong o) => o != 0 && M.Val<ulong>(o + 0x10) != 0;

    internal List<(string Ad, ulong C)> IcSiniflar(string s, string lib = "Assembly-CSharp") {
        var c = Sinif(s, lib);
        var l = new List<(string, ulong)>();
        for (int n = 0; c != 0 && n < 400; n++) {
            var r = Ilk(X("class_get_nested_types"), c, n);
            if (r == 0)
                break;
            l.Add((M.Str(Bir("class_get_name", r), 96), r));
        }
        return l;
    }

    internal List<string> Siniflar(string lib = "Assembly-CSharp") {
        var a = Bir("domain_assembly_open", dom, Y, 0, Z(lib));
        var img = a == 0 ? 0 : Bir("assembly_get_image", a);
        var l = new List<string>();
        int n = img == 0 ? 0 : (int)Bir("image_get_class_count", img);
        for (int i = 0; i < n; i++) {
            var c = Bir("image_get_class", img, (ulong)i);
            l.Add(M.Str(Bir("class_get_namespace", c), 96) + "." + M.Str(Bir("class_get_name", c), 96));
        }
        return l;
    }

    internal ulong Yeni(ulong c) => c == 0 ? 0 : Il ? Bir("object_new", c) : Bir("object_new", dom, c);

    /// ayni addaki islevlerden ilk parametresinin turu verilen (or. "System.String") olan
    public ulong MetotT(string sinif, string ad, int n, string tur, string lib = "Assembly-CSharp") {
        var k = lib + sinif + "." + ad + n + tur;
        if (met.TryGetValue(k, out var v))
            return v;
        var c = Sinif(sinif, lib);
        if (c == 0 || !Il)
            return 0;
        for (int i = 0; i < 3000; i++) {
            var x = Ilk(X("class_get_methods"), c, i);
            if (x == 0)
                break;
            if (M.Str(Bir("method_get_name", x), 96) != ad || (int)Bir("method_get_param_count", x) != n)
                continue;
            if (M.Str(Bir("type_get_name", Bir("method_get_param", x, 0)), 96) == tur)
                return met[k] = x;
        }
        Err = ad + "(" + tur + ")";
        return 0;
    }

    /// sinif dokumu (gelistirme icin): alanlar ve islevler
    internal string Dokum(string s, string lib = "Assembly-CSharp") {
        var c = Sinif(s, lib);
        if (c == 0)
            return "YOK " + s;
        var r = new StringBuilder("=== " + s + "\n");
        foreach (var (f, ad) in new[] { ("class_get_fields", "field_get_name"), ("class_get_methods", "method_get_name") })
            for (int n = 0; n < 3000; n++) {
                var x = Ilk(X(f), c, n);
                if (x == 0)
                    break;
                r.Append("  ").Append(M.Str(Bir(ad, x), 96));
                if (f[10] == 'f')
                    r.Append(" +").Append(Bir("field_get_offset", x).ToString("x"));
                else if (Il)
                    r.Append('/').Append(Bir("method_get_param_count", x));
                r.Append('\n');
            }
        return r.ToString();
    }
}
