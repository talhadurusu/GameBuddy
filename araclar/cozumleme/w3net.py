# w3net.py komut [komut...] : -net ile acik Witcher 3'e komut gonderir, gelen her seyi yazar (yalnizca 127.0.0.1)
import socket, struct, sys, time


def s8(t):
    b = t.encode()
    return b'\xac\x08\x81\x16'+struct.pack('>h', len(b))+b


def i32(v):
    return b'\x81\x32'+struct.pack('>I', v)


def pk(p):
    return b'\xde\xad'+struct.pack('>H', len(p)+6)+p+b'\xbe\xef'


def show(b):
    import re
    out = [m.group().decode() for m in re.finditer(rb'[\x20-\x7e\n]{4,}', b)]+[m.group().decode('utf-16-be') for m in re.finditer(rb'(?:\x00[\x20-\x7e\n]){4,}', b)]
    return out


s = socket.create_connection(('127.0.0.1', 37001), 3)
s.settimeout(1.2)
for ns in ('scripts', 'Remote'):
    s.sendall(pk(s8('BIND')+s8(ns)))
for c in sys.argv[1:]:
    s.sendall(pk(s8('Remote')+i32(0x12345678)+i32(0x81160008)+s8(c)))
    t = time.time()
    print('>', c)
    while time.time()-t < 1.5:
        try:
            d = s.recv(65536)
        except socket.timeout:
            break
        print('  <', len(d), show(d) or d[:40].hex())
