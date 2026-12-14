# Deus Ex MD bellek dokumu okuyucu (ortak/dokum.py ciktisi). Dosya konumu = RVA. RTTI -> vtable -> sokum.
import struct, re, sys, os, bisect, capstone
B = 0x140000000
D = open(os.environ['DX'], 'rb').read()
C0, C1 = 0x311e000, 0x8183000
R0, R1 = 0x1983000, 0x1983000+0x855e00
q = lambda a:struct.unpack_from('<Q', D, a-B)[0]
d = lambda a:struct.unpack_from('<I', D, a-B)[0]
i = lambda a:struct.unpack_from('<i', D, a-B)[0]
code = lambda a:B+C0 <= a < B+C1


def cs(a):
    o = a-B
    if not 0 <= o < len(D):
        return None
    e = D.find(b'\0', o, o+160)
    s = D[o:e]
    return s.decode() if 2 < len(s) and all(31 < c < 127 for c in s) else None


TD = {m.group()[:-1].decode(): m.start()-16+B for m in re.finditer(rb'\.\?A[VU][^\0]{2,200}\0', D[:0x2f74000])}
_rd = D[R0:R1]


def find(k, lo=R0, hi=R1, al=1):
    p = lo-1
    r = []
    while 1:
        p = D.find(k, p+1, hi)
        if p < 0:
            return r
        if p%al == 0:
            r.append(p+B)


def vts(name):  # [(vtable, ofset)]
    n = '.?AV'+name+'@@'
    t = TD.get(n)
    r = []
    if not t:
        return r
    for x in find(struct.pack('<I', t-B), al=4):
        col = x-12
        if d(col) == 1 and d(col+20) == col-B:
            r += [(p+8, d(col+4)) for p in find(struct.pack('<Q', col), al=8)]
    return r


def funcs(v, n=80):
    r = []
    while len(r) < n and code(q(v+8*len(r))):
        r.append(q(v+8*len(r)))
    return r


NM = {}


def names():
    if NM:
        return NM
    for n, t in TD.items():
        NM[t-B] = n
    return NM


def vtname(a):
    try:
        c = q(a-8)
        if B+R0 <= c < B+R1 and d(c) == 1:
            return names().get(d(c+12)), d(c+4)
    except Exception:
        pass


MD = capstone.Cs(capstone.CS_ARCH_X86, capstone.CS_MODE_64)


def dis(a, n=60, end=True):
    o = a-B
    for k, I in enumerate(MD.disasm(D[o:o+n*9], a)):
        if k >= n:
            break
        x = ''
        m = re.search(r'rip ([+-]) (0x[0-9a-f]+)', I.op_str)
        if m:
            t = I.address+I.size+(1 if m[1] == '+' else -1)*int(m[2], 16)
            s = cs(t)
            v = vtname(t)
            x = ' ; %x %s'%(t, v or (repr(s) if s else ''))
            try:
                if I.mnemonic == 'mov' and not s and not v:
                    x += ' ->%x'%q(t)
                if 'ss' in I.mnemonic and not s:
                    x += ' f=%g'%struct.unpack_from('<f', D, t-B)[0]
            except Exception:
                pass
        print('%x %s %s%s'%(I.address, I.mnemonic, I.op_str, x))
        if end and I.mnemonic in ('ret', 'int3') or (end and I.mnemonic == 'jmp' and D[I.address+I.size-B] == 0xcc):
            break


def callers(t, lo=C0, hi=None):
    import numpy as np
    global _c
    try:
        _c
    except NameError:
        _c = np.frombuffer(D, dtype=np.uint8)
    hi = hi or C1
    r = []
    w = np.where((_c[lo:hi] == 0xe8)|(_c[lo:hi] == 0xe9))[0]+lo
    w = w[w < hi-5]
    rel = _c[w+1].astype(np.int64)|(_c[w+2].astype(np.int64)<<8)|(_c[w+3].astype(np.int64)<<16)|(_c[w+4].astype(np.int64)<<24)
    rel = np.where(rel >= 1<<31, rel-(1<<32), rel)
    return [int(x)+B for x in w[w+5+rel == t-B]]


def riprefs(t, lo=C0, hi=0x6000000):
    import numpy as np
    a = np.frombuffer(D, dtype=np.uint8)
    r = []
    for k in range(4):
        z = np.frombuffer(D[lo+k:lo+k+((hi-lo)//4-2)*4], dtype='<i4').astype(np.int64)
        p = np.arange(len(z))*4+lo+k+4
        r += [int(x)-4+B for x in p[(p+z) == t-B]]
    return sorted(r)
