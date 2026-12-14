using System.Collections.Concurrent;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Security;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.Json;

namespace GameBuddy;

/// Telefondan kontrol: yalnizca kullanici acinca calisan, yalnizca yerel ag adresini dinleyen kucuk HTTP sunucusu.
/// Trafik TLS ile sifreli. Baglanmak icin tek kullanimlik kod + PC'de "Izin ver" gerekir; izin, onaylanan cihazin IP'sine baglidir.
/// 15 dakika kullanilmazsa ya da kapatilinca butun telefonlarin izni duser.
public sealed class Remote(Hub hub, byte[] page, bool tls = true, int idleSec = 900) {
    sealed class Dev {
        public int Id;
        public string Ip = "", Name = "";
        public DateTime Seen, Asked;
        public string? Token;
        public bool Denied;
    }

    TcpListener? tcp;
    CancellationTokenSource? cts;
    IPAddress ip = IPAddress.None, mask = IPAddress.None;
    string host = "", code = "", qr = "";
    bool pub;
    int wrong;
    DateTime lockUntil;
    readonly object gate = new();
    readonly ConcurrentDictionary<string, Dev> tokens = new();
    readonly Dictionary<string, Dev> asks = new();
    int open, ids;
    X509Certificate2? cert;
    string print = "";
    DateTime used;
    public bool On => tcp != null;
    public string Error = "";

    public object Info {
        get {
            lock (gate)
                return new {
                    on = On,
                    error = Error,
                    url = On ? Url : "",
                    print,
                    ask = asks.Values.Where(d => d.Token == null && !d.Denied && Fresh(d))
                        .OrderBy(d => d.Id)
                        .Select(d => new { id = d.Id, name = d.Name, ip = d.Ip })
                        .FirstOrDefault(),
                    devs = tokens.Values.OrderBy(d => d.Id)
                        .Select(d => new { id = d.Id, name = d.Name, ip = d.Ip, live = DateTime.UtcNow - d.Seen < TimeSpan.FromSeconds(6) })
                        .ToArray(),
                    pub = On && pub,
                    code,
                    qr
                };
        }
    }

    string Url => $"{(tls ? "https" : "http")}://{host}";

    static bool Fresh(Dev d) => DateTime.UtcNow - d.Asked < TimeSpan.FromSeconds(60);

    static (IPAddress ip, IPAddress mask)? Lan() {
        var all = NetworkInterface.GetAllNetworkInterfaces().Where(n => n.OperationalStatus == OperationalStatus.Up
            && n.NetworkInterfaceType is NetworkInterfaceType.Ethernet or NetworkInterfaceType.Wireless80211
            && n.GetIPProperties().GatewayAddresses.Any(g => g.Address.AddressFamily == AddressFamily.InterNetwork
                && !g.Address.Equals(IPAddress.Any)))
          .SelectMany(n => n.GetIPProperties().UnicastAddresses).Where(a => a.Address.AddressFamily == AddressFamily.InterNetwork
              && Private(a.Address)).Select(a => (a.Address, a.IPv4Mask)).ToList();
        if (all.Count == 0)
            return null;
        IPAddress? def = null;
        try {
            using var s = new Socket(AddressFamily.InterNetwork, SocketType.Dgram, 0);
            s.Connect("192.0.2.1", 9);
            def = ((IPEndPoint)s.LocalEndPoint!).Address;
        } catch { } // paket gondermez, yalnizca varsayilan agi sorar
        var hit = all.FirstOrDefault(a => a.Address.Equals(def));
        return hit.Address != null ? hit : all[0];
    }

    // Windows ag profili "Genel" ise guvenlik duvari telefonu engelleyebilir; yalnizca okunur, degistirilmez
    static bool PublicNet() {
        try {
            dynamic m = Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("DCB00C01-570F-4A9B-8D69-199FDBA5723B"))!)!;
            foreach (dynamic n in m.GetNetworks(1))
                if ((int)n.GetCategory() == 0)
                    return true;
        } catch { }
        return false;
    }

    static bool Private(IPAddress a) {
        var b = a.GetAddressBytes();
        return b[0] == 10 || b[0] == 192 && b[1] == 168 || b[0] == 172 && b[1] >= 16 && b[1] < 32;
    }

    public void Start(IPAddress? test = null) {
        lock (gate) {
            if (On)
                return;
            Error = "";
            var l = test != null ? (test, IPAddress.Parse("255.0.0.0")) : Lan();
            if (l == null) {
                Error = "nolan";
                return;
            }
            (ip, mask) = l.Value;
            foreach (int port in new[] { 8770, 8771, 8772, 48770 })
                try {
                    var t = new TcpListener(ip, port);
                    t.Start(16);
                    tcp = t;
                    host = $"{ip}:{port}";
                    break;
                } catch (SocketException) { }
            if (tcp == null) {
                Error = "port";
                return;
            }
            try {
                if (tls) {
                    cert = Cert.Get(ip, test == null);
                    print = Cert.Print(cert);
                }
            } catch (CryptographicException) {
                tcp.Stop();
                tcp = null;
                Error = "cert";
                return;
            }
            cts = new();
            used = DateTime.UtcNow;
            pub = PublicNet();
            NewCode();
            _ = Accept(tcp, cts.Token);
            _ = Idle(cts.Token);
        }
    }

    async Task Idle(CancellationToken ct) {
        try {
            while (true) {
                await Task.Delay(1000, ct);
                bool off;
                lock (gate)
                    off = DateTime.UtcNow - used > TimeSpan.FromSeconds(idleSec);
                if (off) {
                    Stop();
                    Error = "idle";
                    return;
                }
            }
        } catch (OperationCanceledException) { }
    }

    /// PC'deki onay penceresinin cevabi
    public void Answer(int id, bool yes) {
        lock (gate) {
            var d = asks.Values.FirstOrDefault(x => x.Id == id);
            if (d == null || d.Denied || d.Token != null || !Fresh(d))
                return;
            if (!yes) {
                d.Denied = true;
                return;
            }
            d.Token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
            d.Seen = used = DateTime.UtcNow;
            tokens[d.Token] = d;
        }
    }

    public void Kick(int id) {
        foreach (var t in tokens.Where(t => t.Value.Id == id).ToList())
            tokens.TryRemove(t.Key, out _);
    }

    public void Stop() {
        lock (gate) {
            cts?.Cancel();
            tcp?.Stop();
            tcp = null;
            tokens.Clear();
            asks.Clear();
            code = qr = print = "";
        }
    }

    public void NewCode() {
        lock (gate) {
            if (!On)
                return;
            code = RandomNumberGenerator.GetInt32(0, 1000000).ToString("D6");
            wrong = 0;
            using var d = QRCoder.QRCodeGenerator.GenerateQrCode($"{Url}/#{code}", QRCoder.QRCodeGenerator.ECCLevel.M);
            qr = "data:image/png;base64," + Convert.ToBase64String(new QRCoder.PngByteQRCode(d).GetGraphic(8));
        }
    } // kod # sonrasinda: sunucuya/gecmise istek olarak gitmez

    async Task Accept(TcpListener t, CancellationToken ct) {
        try {
            while (!ct.IsCancellationRequested) {
                var c = await t.AcceptTcpClientAsync(ct);
                if (Volatile.Read(ref open) >= 32 || !SameNet(c)) {
                    c.Dispose();
                    continue;
                }
                _ = Serve(c, ct);
            }
        } catch (OperationCanceledException) { } catch (SocketException) { } catch (ObjectDisposedException) { }
    }

    bool SameNet(TcpClient c) {
        var a = ((IPEndPoint)c.Client.RemoteEndPoint!).Address.GetAddressBytes();
        var b = ip.GetAddressBytes();
        var m = mask.GetAddressBytes();
        if (a.Length != 4)
            return false;
        for (int i = 0; i < 4; i++)
            if ((a[i] & m[i]) != (b[i] & m[i]))
                return false;
        return true;
    }

    async Task Serve(TcpClient c, CancellationToken stop) {
        Interlocked.Increment(ref open);
        try {
            using (c) {
                c.NoDelay = true;
                var addr = ((IPEndPoint)c.Client.RemoteEndPoint!).Address.ToString();
                Stream s = c.GetStream();
                using var hs = CancellationTokenSource.CreateLinkedTokenSource(stop);
                hs.CancelAfter(10000);
                if (tls) {
                    var one = new byte[1];
                    if (await c.Client.ReceiveAsync(one, SocketFlags.Peek, hs.Token) == 0)
                        return;
                    if (one[0] != 0x16) {
                        await s.WriteAsync(Encoding.ASCII.GetBytes(
                            $"HTTP/1.1 301 X\r\nLocation: {Url}/\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"),
                            hs.Token);
                        return;
                    } // sifresiz istek: yalnizca https adresine yonlendir
                    var ssl = new SslStream(s);
                    s = ssl;
                    await ssl.AuthenticateAsServerAsync(new SslServerAuthenticationOptions { ServerCertificate = cert }, hs.Token);
                }
                using var own = s;
                var buf = new byte[8192];
                int have = 0;
                for (int n = 0; n < 5000; n++) {
                    using var ct = CancellationTokenSource.CreateLinkedTokenSource(stop);
                    ct.CancelAfter(15000);
                    int end;
                    while ((end = buf.AsSpan(0, have).IndexOf("\r\n\r\n"u8)) < 0) {
                        if (have == buf.Length)
                            return;
                        int r = await s.ReadAsync(buf.AsMemory(have), ct.Token);
                        if (r == 0)
                            return;
                        have += r;
                    }
                    var lines = Encoding.ASCII.GetString(buf, 0, end).Split("\r\n");
                    var rq = lines[0].Split(' ');
                    if (rq.Length != 3)
                        return;
                    var h = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
                    foreach (var l in lines.Skip(1)) {
                        int i = l.IndexOf(':');
                        if (i > 0)
                            h[l[..i].Trim()] = l[(i + 1)..].Trim();
                    }
                    int len = 0;
                    if (h.ContainsKey("Transfer-Encoding")
                        || h.TryGetValue("Content-Length", out var cl) && (!int.TryParse(cl, out len) || len < 0 || len > 1024))
                        return;
                    int total = end + 4 + len;
                    if (total > buf.Length)
                        return;
                    while (have < total) {
                        int r = await s.ReadAsync(buf.AsMemory(have), ct.Token);
                        if (r == 0)
                            return;
                        have += r;
                    }
                    var body = Encoding.UTF8.GetString(buf, end + 4, len);
                    Buffer.BlockCopy(buf, total, buf, 0, have - total);
                    have -= total;
                    var (st, type, data) = await Handle(rq[0], rq[1], h, body, addr);
                    var head =
                        $"HTTP/1.1 {st} X\r\nContent-Type: {type}\r\nContent-Length: {data.Length}\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; frame-ancestors 'none'\r\n\r\n";
                    await s.WriteAsync(Encoding.ASCII.GetBytes(head), ct.Token);
                    await s.WriteAsync(data, ct.Token);
                }
            }
        } catch (Exception e) when (e is IOException or System.Security.Authentication.AuthenticationException or System.ComponentModel.Win32Exception or OperationCanceledException or ObjectDisposedException or SocketException) { } finally {
            Interlocked.Decrement(ref open);
        }
    }

    static string Device(string ua) =>
        (ua.Contains("iPhone")
            ? "iPhone"
            : ua.Contains("iPad")
                ? "iPad"
                : ua.Contains("Android") ? "Android" : ua.Contains("Windows") ? "Windows" : ua.Contains("Mac OS") ? "Mac" : "?")
            + (ua.Contains("SamsungBrowser")
                ? " · Samsung Internet"
                : ua.Contains("Firefox") || ua.Contains("FxiOS")
                    ? " · Firefox"
                    : ua.Contains("Edg")
                        ? " · Edge"
                        : ua.Contains("Chrome") || ua.Contains("CriOS") ? " · Chrome" : ua.Contains("Safari") ? " · Safari" : "");

    static (int, string, byte[]) J(int st, object o) => (st, "application/json; charset=utf-8", JsonSerializer.SerializeToUtf8Bytes(o));

    async Task<(int, string, byte[])> Handle(string m, string path, Dictionary<string, string> h, string body, string addr) {
        if (h.GetValueOrDefault("Host") != host)
            return J(421, new {
                error = "host"
            }); // baska alan adiyla gelen istek (DNS rebinding) reddedilir
        if (m == "GET" && path == "/")
            return (200, "text/html; charset=utf-8", page);
        if (m == "POST" && path == "/api/pair") {
            string given = "";
            try {
                given = JsonDocument.Parse(body).RootElement.GetProperty("code").GetString() ?? "";
            } catch { }
            lock (gate) {
                if (DateTime.UtcNow < lockUntil)
                    return J(429, new {
                        error = "wait",
                        sec = (int)Math.Ceiling((lockUntil - DateTime.UtcNow).TotalSeconds)
                    });
                if (code == "" || !CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(given), Encoding.UTF8.GetBytes(code))) {
                    if (++wrong >= 5) {
                        lockUntil = DateTime.UtcNow.AddSeconds(30);
                        NewCode();
                    }
                    return J(403, new {
                        error = "code"
                    });
                }
                foreach (var k in asks.Where(x => !Fresh(x.Value)).Select(x => x.Key).ToList())
                    asks.Remove(k);
                if (asks.Count >= 4 || tokens.Count >= 8)
                    return J(429, new {
                        error = "many"
                    });
                var t = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
                asks[t] = new() {
                    Id = ++ids,
                    Ip = addr,
                    Name = Device(h.GetValueOrDefault("User-Agent") ?? ""),
                    Asked = DateTime.UtcNow
                };
                used = DateTime.UtcNow;
                NewCode();
                return J(200, new {
                    ticket = t
                });
            }
        } // kod tek kullanimlik: hemen yenilenir
        if (m == "POST" && path == "/api/wait") {
            string t = "";
            try {
                t = JsonDocument.Parse(body).RootElement.GetProperty("ticket").GetString() ?? "";
            } catch { }
            lock (gate) {
                if (!asks.TryGetValue(t, out var d) || d.Ip != addr || d.Token == null && !d.Denied && !Fresh(d)) {
                    return J(200, new {
                        state = "expired"
                    });
                }
                if (d.Denied) {
                    asks.Remove(t);
                    return J(200, new {
                        state = "denied"
                    });
                }
                if (d.Token == null)
                    return J(200, new {
                        state = "wait"
                    });
                asks.Remove(t);
                return J(200, new {
                    state = "ok",
                    token = d.Token
                });
            }
        }
        var a = h.GetValueOrDefault("Authorization") ?? "";
        var key = a.StartsWith("Bearer ") ? a[7..] : "";
        if (!tokens.TryGetValue(key, out var dev) || dev.Ip != addr)
            return J(401, new {
                error = "pair"
            });
        lock (gate)
            dev.Seen = used = DateTime.UtcNow;
        if (m == "GET" && path == "/api/state")
            return (200, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(hub.Json));
        if (m == "GET" && path.StartsWith("/api/items/") && hub.Get(path[11..]) is { } pk)
            return (200, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(pk.Items));
        if (m == "POST" && path == "/api/cmd") {
            try {
                var r = JsonDocument.Parse(body).RootElement;
                return J(200,
                    await hub.Exec(r.GetProperty("g").GetString() ?? "", r.GetProperty("op").GetString() ?? "",
                        r.GetProperty("a").GetInt32()));
            } catch (Exception e) when (e is JsonException or KeyNotFoundException or InvalidOperationException or FormatException) {
                return J(400, new {
                    error = "bad"
                });
            }
        }
        return J(404, new {
            error = "yok"
        });
    }
}
