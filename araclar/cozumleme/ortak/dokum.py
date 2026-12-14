# dokum.py <pid> <cikti.bin> : calisan oyunun ana modulunu okur (yalnizca okuma). Cikti bellek duzenindedir: dosya konumu = RVA.
import ctypes as C, sys, struct
from ctypes import wintypes as W
k = C.WinDLL('kernel32', use_last_error=True)
ps = C.WinDLL('psapi')
k.OpenProcess.restype = W.HANDLE
k.ReadProcessMemory.argtypes = [W.HANDLE, C.c_void_p, C.c_void_p, C.c_size_t, C.POINTER(C.c_size_t)]
ps.EnumProcessModulesEx.argtypes = [W.HANDLE, C.c_void_p, W.DWORD, C.c_void_p, W.DWORD]


def ac(pid):
    h = k.OpenProcess(0x1010, False, pid)
    if not h:
        raise SystemExit('surec acilamadi %d'%C.get_last_error())
    return h


def oku(h, a, n):
    b = C.create_string_buffer(n)
    r = C.c_size_t()
    return b.raw[:r.value] if k.ReadProcessMemory(h, a, b, n, C.byref(r)) else None


def taban(h):
    m = (C.c_void_p*1)()
    x = W.DWORD()
    ps.EnumProcessModulesEx(h, m, 8, C.byref(x), 3)
    return m[0]


if __name__ == '__main__':
    h = ac(int(sys.argv[1]))
    b = taban(h)
    hd = oku(h, b, 4096)
    pe = struct.unpack_from('<I', hd, 60)[0]
    n = struct.unpack_from('<I', hd, pe+80)[0]
    bad = 0
    with open(sys.argv[2], 'wb') as f:
        for o in range(0, n, 4096*64):
            d = oku(h, b+o, min(4096*64, n-o))
            if d is None:
                d = b''
                for q in range(o, min(o+4096*64, n), 4096):
                    p = oku(h, b+q, 4096)
                    if p is None:
                        bad += 1
                        p = bytes(4096)
                    d += p
            f.write(d)
    print('taban', hex(b), 'boyut', hex(n), 'okunamayan sayfa', bad)
