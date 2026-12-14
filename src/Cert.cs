using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;

namespace GameBuddy;

/// Telefon baglantisinin kendinden imzali sertifikasi. Windows sertifika deposuna eklenmez; anahtari DPAPI ile bu kullaniciya kilitli saklanir.
static class Cert {
    static readonly string Path0 = Path.Combine(Store.Dir, "telefon.bin");

    public static X509Certificate2 Get(IPAddress ip, bool save) {
        if (save)
            try {
                if (File.Exists(Path0)) {
                    var c = Load(ProtectedData.Unprotect(File.ReadAllBytes(Path0), null, DataProtectionScope.CurrentUser));
                    if (c.NotAfter > DateTime.Now.AddDays(7) && c.MatchesHostname(ip.ToString()))
                        return c;
                    c.Dispose();
                }
            } catch (Exception e) when (e is CryptographicException or IOException or UnauthorizedAccessException) { }
        using var k = ECDsa.Create(ECCurve.NamedCurves.nistP256);
        var r = new CertificateRequest("CN=GameBuddy", k, HashAlgorithmName.SHA256);
        var san = new SubjectAlternativeNameBuilder();
        san.AddIpAddress(ip);
        r.CertificateExtensions.Add(san.Build());
        r.CertificateExtensions.Add(new X509BasicConstraintsExtension(false, false, 0, true));
        r.CertificateExtensions.Add(new X509KeyUsageExtension(X509KeyUsageFlags.DigitalSignature, true));
        r.CertificateExtensions.Add(new X509EnhancedKeyUsageExtension(new OidCollection { new("1.3.6.1.5.5.7.3.1") }, false));
        using var n = r.CreateSelfSigned(DateTimeOffset.Now.AddDays(-1), DateTimeOffset.Now.AddDays(365));
        var pfx = n.Export(X509ContentType.Pfx);
        if (save)
            try {
                Directory.CreateDirectory(Path.GetDirectoryName(Path0)!);
                File.WriteAllBytes(Path0, ProtectedData.Protect(pfx, null, DataProtectionScope.CurrentUser));
            } catch (Exception e) when (e is CryptographicException or IOException or UnauthorizedAccessException) { }
        return Load(pfx);
    }

    // SslStream (SChannel) gecici anahtar kabul etmez, varsayilan bayraklar gerekli
    static X509Certificate2 Load(byte[] p) => X509CertificateLoader.LoadPkcs12(p, null);

    public static string Print(X509Certificate2 c) =>
        string.Join(" ", Convert.ToHexString(SHA256.HashData(c.RawData)).Chunk(2).Select(x => new string(x)));
}
