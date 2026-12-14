using System.IO;
using System.Text.Json;

namespace GameBuddy;

/// Kucuk ayar dosyasi: %LOCALAPPDATA%\GameBuddy\ayar.json
static class Store {
    public static readonly string Dir =
#if ONIZLEME
    Path.Combine(AppContext.BaseDirectory, "veri"); // deneme surumu gercek ayarlara dokunmaz
#else
      Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GameBuddy");
#endif
    static readonly string F = Path.Combine(Dir, "ayar.json");
    static readonly object gate = new();
    static Dictionary<string, string>? d;

    static Dictionary<string, string> D {
        get {
            if (d == null)
                try {
                    d = JsonSerializer.Deserialize<Dictionary<string, string>>(File.ReadAllText(F));
                } catch { }
            return d ??= [];
        }
    }

    public static string? Get(string k) {
        lock (gate)
            return D.GetValueOrDefault(k);
    }

    public static void Set(string k, string v) {
        lock (gate) {
            D[k] = v;
            try {
                Directory.CreateDirectory(Dir);
                File.WriteAllText(F, JsonSerializer.Serialize(D));
            } catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
        }
    }
}
