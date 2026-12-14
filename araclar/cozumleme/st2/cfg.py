# cfg dosyalarini acar: python cfg.py <cikis klasoru> <ad parcalari...>
import ctypes, os, sys
from pak import *
O = ctypes.WinDLL('T:/SteamLibrary/steamapps/common/Marathon/bin/x64/oo2core_9_win64.dll').OodleLZ_Decompress
O.restype = ctypes.c_longlong


def dec(b, n):
    o = ctypes.create_string_buffer(n)
    r = O(b, ctypes.c_longlong(len(b)), o, ctypes.c_longlong(n), 1, 0, 0, None, ctypes.c_longlong(0), None, None, None, ctypes.c_longlong(0), 3)
    assert r == n, (r, n)
    return o.raw


def read(f, enc, e):
    off, us, sz, cm, bs, bl, c = entry(enc, e)
    assert not c
    if not cm:
        f.seek(off+8+8+8+4+20+1+4)
        return f.read(us)
    r = b''
    for a, z in bl:
        f.seek(off+a)
        b = f.read(z-a)
        n = min(bs if len(bl) > 1 else us, us-len(r))
        r += dec(b, n) if len(b) != n else b
    return r


if __name__ == '__main__':
    f, enc, R = index(P+'pakchunk0-Windows.pak')
    os.makedirs(sys.argv[1], exist_ok=True)
    for k, e in R.items():
        if 'cfg' in k.lower() and any(x in k for x in sys.argv[2:]):
            d = read(f, enc, e)
            n = k.split('GameData/')[-1].replace('/', '_')
            open(sys.argv[1]+'/'+n, 'wb').write(d)
            print(len(d), n)
