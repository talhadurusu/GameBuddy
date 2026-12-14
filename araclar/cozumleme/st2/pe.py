# Stalker 2 exe okuyucu (yalnizca okur). Yerel islev tablolarindan ad -> kod adresi; capstone ile sokum.
import struct, re, sys, mmap
E = 'T:/SteamLibrary/steamapps/common/S.T.A.L.K.E.R. 2 Heart of Chornobyl/Stalker2/Binaries/Win64/Stalker2-Win64-Shipping.exe'
f = open(E, 'rb')
D = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
pe = struct.unpack_from('<I', D, 60)[0]
ns = struct.unpack_from('<H', D, pe+6)[0]
oh = struct.unpack_from('<H', D, pe+20)[0]
B = struct.unpack_from('<Q', D, pe+24+24)[0]
SEC = []
for i in range(ns):
    o = pe+24+oh+i*40
    n = D[o:o+8].rstrip(b'\0').decode()
    vs, va, rs, ro = struct.unpack_from('<4I', D, o+8)
    SEC.append((n, va, vs, ro, rs))


def off(a):
    r = a-B
    for n, va, vs, ro, rs in SEC:
        if va <= r < va+rs:
            return r-va+ro


def va(o):
    for n, v, vs, ro, rs in SEC:
        if ro <= o < ro+rs:
            return B+v+o-ro


def sec(n):
    return next(s for s in SEC if s[0] == n)


T = sec('.text')
R = sec('.rdata')
intext = lambda a:B+T[1] <= a < B+T[1]+T[2]
inrd = lambda a:B+R[1] <= a < B+R[1]+R[2]


def q(a):
    o = off(a)
    return struct.unpack_from('<Q', D, o)[0] if o else 0


def cs(a):
    o = off(a)
    if not o:
        return None
    e = D.find(b'\0', o, o+200)
    s = D[o:e]
    try:
        s = s.decode('ascii')
    except Exception:
        return None
    return s if s and s.isprintable() else None


def strs(n):
    k = b'\0'+n.encode()+b'\0'
    p = R[3]-1
    r = []
    while 1:
        p = D.find(k, p+1, R[3]+R[4])
        if p < 0:
            return r
        r.append(va(p+1))


def refs(a, secs=('.rdata', '.data')):
    k = struct.pack('<Q', a)
    r = []
    for n in secs:
        s = sec(n)
        p = s[3]-1
        while 1:
            p = D.find(k, p+1, s[3]+s[4])
            if p < 0:
                break
            if p%8 == 0:
                r.append(va(p))
    return r


def dis(a, n=80, stop=True):
    import capstone
    m = capstone.Cs(capstone.CS_ARCH_X86, capstone.CS_MODE_64)
    o = off(a)
    L = []
    for i, x in enumerate(m.disasm(D[o:o+n*9], a)):
        s = f'{x.address:x} {x.mnemonic} {x.op_str}'
        mm = re.search(r'rip ([+-]) (0x[0-9a-f]+)', x.op_str)
        if mm:
            t = x.address+x.size+(1 if mm[1] == '+' else -1)*int(mm[2], 16)
            s += f' ; {t:x}'
            c = cs(t) if inrd(t) else None
            if c and len(c) > 3:
                s += f' "{c[:60]}"'
        L.append(s)
        if i >= n or (stop and x.mnemonic == 'int3'):
            break
    return '\n'.join(L)
