"""Gizli Chrome'u DevTools üzerinden sürer. Sayfayı kendi sunar, kapanınca iz bırakmaz."""
import base64
import http.server
import json
import os
import shutil
import socket
import struct
import subprocess
import tempfile
import threading
import time
import urllib.request
from pathlib import Path

CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"


class Tarayici:
    def __init__(self, sayfa, klasor):
        self.klasor = Path(klasor)
        self.klasor.mkdir(parents=True, exist_ok=True)
        self.hatalar, self.sira = [], 0
        self._sun(sayfa.encode("utf-8"))
        self.profil = tempfile.mkdtemp(prefix="gb_chrome_")
        self.surec = subprocess.Popen(
            [CHROME, "--headless=new", "--hide-scrollbars", "--no-first-run", "--mute-audio", "--remote-debugging-port=0",
             "--user-data-dir=" + self.profil, "--window-size=1120,780", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            self._baglan()
        except BaseException:
            self.__exit__()
            raise

    def __enter__(self):
        return self

    def __exit__(self, *_):
        if hasattr(self, "soket"):
            try:
                self.komut("Browser.close")
            except OSError:
                pass
        try:
            self.surec.wait(5)
        except subprocess.TimeoutExpired:
            self.surec.kill()
            self.surec.wait()
        self.sunucu.shutdown()
        shutil.rmtree(self.profil, ignore_errors=True)

    def _sun(self, icerik):
        class Cevap(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                self.send_response(200 if self.path == "/" else 404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                if self.path == "/":
                    self.wfile.write(icerik)

            def log_message(self, *_):
                pass

        self.sunucu = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Cevap)
        self.adres = f"http://127.0.0.1:{self.sunucu.server_port}/"
        threading.Thread(target=self.sunucu.serve_forever, daemon=True).start()

    def _baglan(self):
        kapi_dosyasi = Path(self.profil, "DevToolsActivePort")
        son = time.time() + 15
        while not (kapi_dosyasi.exists() and kapi_dosyasi.read_text().strip()):
            if time.time() > son:
                raise TimeoutError("Chrome açılmadı")
            time.sleep(0.1)
        kapi = int(kapi_dosyasi.read_text().split()[0])
        hedefler = json.load(urllib.request.urlopen(f"http://127.0.0.1:{kapi}/json"))
        yol = next(h for h in hedefler if h["type"] == "page")["webSocketDebuggerUrl"].split(str(kapi), 1)[1]
        self.soket = socket.create_connection(("127.0.0.1", kapi))
        anahtar = base64.b64encode(os.urandom(16)).decode()
        self.soket.sendall(
            f"GET {yol} HTTP/1.1\r\nHost: 127.0.0.1:{kapi}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {anahtar}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
        baslik = b""
        while b"\r\n\r\n" not in baslik:
            baslik += self._oku(1)
        self.komut("Runtime.enable")
        self.komut("Page.enable")

    def _oku(self, n):
        veri = b""
        while len(veri) < n:
            parca = self.soket.recv(n - len(veri))
            if not parca:
                raise ConnectionError("Chrome bağlantısı kapandı")
            veri += parca
        return veri

    def _mesaj(self):
        veri = b""
        while True:
            bas = self._oku(2)
            n = bas[1] & 127
            if n == 126:
                n = struct.unpack(">H", self._oku(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._oku(8))[0]
            veri += self._oku(n)
            if bas[0] & 128:
                return json.loads(veri)

    def komut(self, ad, **ayar):
        self.sira += 1
        veri = json.dumps({"id": self.sira, "method": ad, "params": ayar}).encode()
        n = len(veri)
        boy = bytes([128 | n]) if n < 126 else b"\xfe" + struct.pack(">H", n) if n < 65536 else b"\xff" + struct.pack(">Q", n)
        maske = os.urandom(4)
        self.soket.sendall(b"\x81" + boy + maske + bytes(b ^ maske[i % 4] for i, b in enumerate(veri)))
        while True:
            m = self._mesaj()
            if m.get("id") == self.sira:
                return m.get("result", m)
            if m.get("method") == "Runtime.exceptionThrown":
                self.hatalar.append(json.dumps(m["params"])[-700:])

    def js(self, kod):
        """Sayfada kod çalıştırır, sonucunu döndürür."""
        r = self.komut("Runtime.evaluate", expression=kod, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in r:
            self.hatalar.append(json.dumps(r["exceptionDetails"])[-700:])
        return r.get("result", {}).get("value")

    def ac(self, en, boy, telefon=False):
        self.komut("Emulation.setDeviceMetricsOverride", width=en, height=boy, deviceScaleFactor=1, mobile=telefon)
        self.komut("Page.navigate", url=self.adres)

    def resim(self, ad):
        yol = self.klasor / f"{ad}.png"
        yol.write_bytes(base64.b64decode(self.komut("Page.captureScreenshot", format="png")["data"]))
        return yol
