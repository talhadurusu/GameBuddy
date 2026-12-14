using System.IO;
using System.IO.MemoryMappedFiles;
using System.Text;

namespace GameBuddy;

/// cagir.dll ile konusur: en cok 32 islev cagrisini tek seferde oyunun kendi is parcaciginda yaptirir.
public sealed class Cagri : IDisposable {
    MemoryMappedFile? map;
    MemoryMappedViewAccessor? v;
    readonly uint msg = W.RegisterWindowMessage("GameBuddy.Cagri.Cmd");
    nint win;

    public ulong Veri { get; private set; }

    public ulong Birak { get; private set; }

    public ulong Kopya { get; private set; }

    public ulong Varsa { get; private set; }

    public string Err = "";
    readonly object k = new();
    public readonly record struct Is(ulong Fn, ulong A = 0, ulong B = 0, ulong C = 0, ulong D = 0, ulong E = 0, ulong F = 0);

    public static ulong F32(float f) => BitConverter.SingleToUInt32Bits(f);
    public static ulong F64(double f) => BitConverter.DoubleToUInt64Bits(f);

    public bool Open(int pid) {
        if (v != null)
            return true;
        bool inj = false;
        for (int i = 0; i < 60; i++) {
            try {
                map = MemoryMappedFile.OpenExisting($"Local\\GameBuddy.Cagri.{pid}", MemoryMappedFileRights.ReadWrite);
                var w = map.CreateViewAccessor(0, 16384, MemoryMappedFileAccess.ReadWrite);
                for (int j = 0; j < 30 && w.ReadInt32(8) != 1; j++)
                    Thread.Sleep(100);
                if (w.ReadInt32(8) != 1) {
                    w.Dispose();
                    map.Dispose();
                    Err = "pencere yok";
                    return false;
                }
                v = w;
                Veri = w.ReadUInt64(24) + 4096;
                win = (nint)w.ReadInt64(32);
                Birak = w.ReadUInt64(40);
                Kopya = w.ReadUInt64(48);
                Varsa = w.ReadUInt64(56);
                return true;
            } catch (FileNotFoundException) {
                if (!inj) {
                    inj = true;
                    try {
                        Injector.Inject(pid, "cagir.dll");
                    } catch (Exception e) {
                        Err = e.Message;
                        return false;
                    }
                }
                Thread.Sleep(100);
            }
        }
        Err = "cagir.dll";
        return false;
    }

    /// islevleri sirayla calistirir; (tamsayi donus, kesirli donus bitleri) listesi ya da null
    public (ulong R, ulong X)[]? Run(IReadOnlyList<Is> L, params (int At, byte[] D)[] veri) {
        lock (k) {
            var m = v;
            if (m == null || L.Count is 0 or > 32)
                return null;
            for (int i = 0; i < L.Count; i++) {
                var c = L[i];
                int o = 64 + i * 72;
                m.Write(o, c.Fn);
                m.Write(o + 8, c.A);
                m.Write(o + 16, c.B);
                m.Write(o + 24, c.C);
                m.Write(o + 32, c.D);
                m.Write(o + 40, c.E);
                m.Write(o + 48, c.F);
                m.Write(o + 56, 0ul);
                m.Write(o + 64, 0ul);
            }
            foreach (var (a, d) in veri)
                if (a >= 0 && a + d.Length <= 12288)
                    m.WriteArray(4096 + a, d, 0, d.Length);
            m.Write(12, L.Count);
            m.Write(16, m.ReadUInt32(16) + 1);
            if (W.SendMessageTimeout(win, msg, 1, 0, 2, 5000, out nint r) == 0 || r != 0x7A000001)
                return null;
            var z = new (ulong, ulong)[L.Count];
            for (int i = 0; i < z.Length; i++)
                z[i] = (m.ReadUInt64(64 + i * 72 + 56), m.ReadUInt64(64 + i * 72 + 64));
            return z;
        }
    }

    public double Dbl(int at) => v?.ReadDouble(4096 + at) ?? 0;
    public void Oku(int at, byte[] d) => v?.ReadArray(4096 + at, d, 0, d.Length);
    public ulong U64(int at) => v?.ReadUInt64(4096 + at) ?? 0;

    public void Dispose() {
        lock (k) {
            v?.Dispose();
            map?.Dispose();
            v = null;
        }
    }
}
