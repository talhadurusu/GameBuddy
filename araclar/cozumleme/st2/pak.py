# pakchunk0 dizinini okur (sifresiz), cfg yollarini listeler
import struct, sys
P = 'T:/SteamLibrary/steamapps/common/S.T.A.L.K.E.R. 2 Heart of Chornobyl/Stalker2/Content/Paks/'


def index(p):
    f = open(p, 'rb')
    f.seek(-300, 2)
    t = f.read()
    i = t.find(b'\xe1\x12\x6f\x5a')
    _, ver, o, n = struct.unpack_from('<IIQQ', t, i)
    f.seek(o)
    b = f.read(n)
    q = 0
    def s(b, q):
        l, = struct.unpack_from('<i', b, q)
        q += 4
        return (b[q:q+l-1].decode('latin1'), q+l) if l >= 0 else (b[q:q-2*l-2].decode('utf-16le'), q-2*l)
    m, q = s(b, 0)
    cnt, seed = struct.unpack_from('<IQ', b, q)
    q += 12
    h, = struct.unpack_from('<I', b, q)
    q += 4
    if h:
        q += 36
    h, = struct.unpack_from('<I', b, q)
    q += 4
    fo, fs = struct.unpack_from('<QQ', b, q)
    q += 36
    el, = struct.unpack_from('<I', b, q)
    q += 4
    enc = b[q:q+el]
    f.seek(fo)
    d = f.read(fs)
    q = 0
    nd, = struct.unpack_from('<I', d, 0)
    q = 4
    R = {}
    for _ in range(nd):
        dn, q = s(d, q)
        nf, = struct.unpack_from('<I', d, q)
        q += 4
        for _ in range(nf):
            fn, q = s(d, q)
            e, = struct.unpack_from('<i', d, q)
            q += 4
            R[m+dn.lstrip('/')+fn] = e
    return f, enc, R


def entry(enc, e):
    v, = struct.unpack_from('<I', enc, e)
    e += 4
    r = lambda big, e:(struct.unpack_from('<Q' if big else '<I', enc, e)[0], e+(8 if big else 4))
    cm = (v>>23)&63
    bc = (v>>6)&0xffff
    bs = (v&63)<<11
    if (v&63) == 63:
        bs, = struct.unpack_from('<I', enc, e)
        e += 4
    off, e = r(not v>>31&1, e)
    us, e = r(not v>>30&1, e)
    sz = us
    if cm:
        sz, e = r(not v>>29&1, e)
    bl = []
    if cm:
        hd = 8+8+8+4+20+4+16*bc+1+4
        if bc == 1 and not v>>22&1:
            bl = [(hd, hd+sz)]
        else:
            c = hd
            for _ in range(bc):
                l, = struct.unpack_from('<I', enc, e)
                e += 4
                bl.append((c, c+l))
                c += l
    return off, us, sz, cm, bs, bl, (v>>22)&1


if __name__ == '__main__':
    f, enc, R = index(P+'pakchunk0-Windows.pak')
    print(len(R))
    for k, e in R.items():
        if 'cfg' in k.lower() and any(x in k for x in sys.argv[1:]):
            print(k, entry(enc, e)[:5], entry(enc, e)[6])
