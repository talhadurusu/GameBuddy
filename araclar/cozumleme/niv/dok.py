import struct, sys, re
G = 'T:/SteamLibrary/steamapps/common/Nivalis Nights/'
M = open(G+'Nivalis Nights_Data/il2cpp_data/Metadata/global-metadata.dat', 'rb').read()
B = open(G+'GameAssembly.dll', 'rb').read()
U = struct.unpack_from
H = U('<80i', M, 0)
ver = H[1]
K = 'strlit strlitdata strings events props methods pdef fdef defdata fmarsh params fields gparam gpc gcont nested ifaces vt ifo types images asms'.split()
T = {k: (H[2+2*i], H[3+2*i]) for i, k in enumerate(K)}
so = T['strings'][0]


def s(i):
    e = M.index(b'\0', so+i)
    return M[so+i:e].decode('utf8', 'replace')


pe = U('<I', B, 60)[0]
n = U('<H', B, pe+6)[0]
oh = U('<H', B, pe+20)[0]
base = U('<Q', B, pe+48)[0]
sec = []
for i in range(n):
    o = pe+24+oh+40*i
    vs, va, rs, ro = U('<4I', B, o+8)
    sec.append((va, max(vs, rs), ro, rs, B[o:o+8].strip(b'\0').decode()))


def off(v):
    r = v-base
    for va, vs, ro, rs, _ in sec:
        if va <= r < va+rs:
            return r-va+ro


def va(o):
    for a, vs, ro, rs, _ in sec:
        if ro <= o < ro+rs:
            return base+o-ro+a


q = lambda v:U('<Q', B, off(v))[0]
d = lambda v:U('<i', B, off(v))[0]


def cs(v):
    o = off(v)
    return B[o:B.index(b'\0', o)].decode('latin1')


TD = [U('<16i8HII', M, o) for o in range(T['types'][0], sum(T['types']), 88)]
nt = len(TD)
MD = [U('<6i4H', M, o) for o in range(T['methods'][0], sum(T['methods']), 32)]
FD = [U('<3i', M, o) for o in range(T['fields'][0], sum(T['fields']), 12)]
PD = [U('<3i', M, o) for o in range(T['params'][0], sum(T['params']), 12)]
IM = [U('<10i', M, o) for o in range(T['images'][0], sum(T['images']), 40)]
GP = [U('<iihhHH', M, o) for o in range(T['gparam'][0], sum(T['gparam']), 16)]
# metadata kaydi: iki yerde tip sayisi
pat = struct.pack('<q', nt)
p = -1
reg = None
while 1:
    p = B.find(pat, p+1)
    if p < 0:
        break
    if p%8 == 0 and B[p+16:p+24] == pat:
        reg = p-80
        break
types = U('<Q', B, reg+56)[0]
tc = U('<q', B, reg+48)[0]
fo = U('<Q', B, reg+88)[0]
mods = {}
for im in IM:
    nm = s(im[0])
    z = B.find(b'\0'+nm.encode()+b'\0')
    while z >= 0:
        v = va(z+1)
        r = B.find(struct.pack('<Q', v), 0) if v else -1
        while r >= 0 and r%8:
            r = B.find(struct.pack('<Q', v), r+1)
        if r >= 0:
            mods[nm] = (U('<q', B, r+8)[0], U('<Q', B, r+16)[0])
            break
        z = B.find(b'\0'+nm.encode()+b'\0', z+1)
PR = {1: 'void', 2: 'bool', 3: 'char', 4: 'sbyte', 5: 'byte', 6: 'short', 7: 'ushort', 8: 'int', 9: 'uint', 10: 'long', 11: 'ulong', 12: 'float', 13: 'double', 14: 'string', 0x18: 'IntPtr', 0x19: 'UIntPtr', 0x1c: 'object'}


def full(i):
    t = TD[i]
    nm = s(t[0])
    return (tn(t[3])+'.'+nm) if t[3] >= 0 else nm


def tv(v, k=0):
    x = q(v)
    b = U('<I', B, off(v)+8)[0]
    e = b>>16&255
    r = ''
    if k > 6:
        return '?'
    if e in PR:
        r = PR[e]
    elif e in (0x11, 0x12):
        r = full(x) if 0 <= x < nt else '?'
    elif e == 0x1d:
        r = tv(x, k+1)+'[]'
    elif e == 0x14:
        r = tv(q(x), k+1)+'[,]'
    elif e == 0x0f:
        r = tv(x, k+1)+'*'
    elif e in (0x13, 0x1e):
        r = s(GP[x][1]) if x < len(GP) else 'T'
    elif e == 0x15:
        a = q(x)
        ci = q(x+8)
        c = q(ci)
        ar = q(ci+8) if c < 20 else 0
        bn = tv(a, k+1) if a > 100000 else (full(a) if a < nt else '?')
        r = bn.split('`')[0]+'<'+','.join(tv(q(ar+8*j), k+1) for j in range(c if ar else 0))+'>'
    else:
        r = 't%x'%e
    return r


def tn(i):
    try:
        return tv(q(types+8*i)) if i >= 0 else ''
    except Exception as x:
        return '??'


if __name__ == '__main__':
    print('tip', nt, 'reg', hex(va(reg)), 'tc', tc, len(mods), file=sys.stderr)
    out = open('dump.cs', 'w', encoding='utf8')
    for im in IM:
        nm = s(im[0])
        mc, mp = mods.get(nm, (0, 0))
        out.write('// ==== %s\n'%nm)
        for ti in range(im[2], im[2]+im[3]):
            t = TD[ti]
            out.write('class %s%s : %s // %d\n'%((s(t[1])+'.') if t[1] and s(t[1]) else '', full(ti), tn(t[4]), ti))
            fp = q(fo+8*ti) if t[18] else 0
            for j in range(t[18]):
                f = FD[t[8]+j]
                try:
                    a = U('<I', B, off(q(types+8*f[1]))+8)[0]&0xffff
                    o = d(fp+4*j) if fp else -1
                except Exception:
                    a = o = 0
                out.write('  %s%s %s; // 0x%X\n'%('const ' if a&0x40 else 'static ' if a&0x10 else '', tn(f[1]), s(f[0]), o&0xffffffff))
            for j in range(t[16]):
                m = MD[t[9]+j]
                ix = (m[5]&0xffffff)-1
                try:
                    a = q(mp+8*ix)-base if mp and ix < mc else 0
                except Exception:
                    a = 0
                out.write('  %s%s %s(%s) // %X\n'%('static ' if m[6]&0x10 else '', tn(m[2]), s(m[0]), ', '.join(tn(PD[m[3]+z][2])+' '+s(PD[m[3]+z][0]) for z in range(m[9])), max(a, 0)))
