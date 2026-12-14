# ue.py <pid> <cikti.txt> : calisan Unreal oyununun sinif/alan/fonksiyon listesini yazar (yalnizca okuma)
import sys, struct, re, numpy as np
from dokum import ac, oku, taban
U = struct.unpack_from


class Ue:
    def __init__(s, pid):
        s.h = ac(pid)
        s.b = taban(s.h)
        s.pg = {}
        hd = oku(s.h, s.b, 4096)
        pe = U('<I', hd, 60)[0]
        n = U('<H', hd, pe+6)[0]
        o = pe+24+U('<H', hd, pe+20)[0]
        s.sec = {}
        for i in range(n):
            q = o+40*i
            s.sec.setdefault(hd[q:q+8].rstrip(b'\0').decode('latin1'), U('<II', hd, q+8)[::-1])
        s.np = s.oa = 0
        s.bul()
    def rd(s, a, n):
        r = b''
        while n > 0:
            p = a>>16
            d = s.pg.get(p)
            if d is None:
                d = oku(s.h, p<<16, 65536)
                if d is None or len(d) < 65536:
                    d = b''.join(((oku(s.h, (p<<16)+i, 4096) or b'').ljust(4096, b'\0')) for i in range(0, 65536, 4096))
                s.pg[p] = d
            k = min(n, 65536-(a&65535))
            r += d[a&65535:(a&65535)+k]
            a += k
            n -= k
        return r
    def q(s, a):
        return U('<Q', s.rd(a, 8))[0] if 0x10000 < a < 0x7fffffffffff else 0
    def i(s, a):
        return U('<i', s.rd(a, 4))[0] if a > 0x10000 else 0
    def bul(s):
        for ad, (va, sz) in s.sec.items():
            if ad.startswith(('.text', '.rsrc', '.reloc', '.pdata', '.rdata')):
                continue
            d = s.rd(s.b+va, sz)
            d = d[:len(d)//8*8]
            v = np.frombuffer(d, '<u8')
            w = np.frombuffer(d, '<i4')
            M = w[0::2]
            N = w[1::2]
            for j in np.nonzero((M[:-1] >= 65536)&(M[:-1] <= 1<<25)&(N[:-1] > 1000)&(N[:-1] <= M[:-1])&(N[1:] > 0)&(M[1:] > 0)&(N[1:] <= M[1:])&(M[1:] <= 1024))[0]:
                if j < 2 or (int(N[j])+65535)//65536 != int(N[j+1]) or abs(int(M[j])/65536-int(M[j+1])) > 1:
                    continue
                a = s.b+va+int(j)*8-16
                c = s.q(s.q(a))
                o0 = s.q(c+24)
                if c and o0 and s.i(o0+12) == 1:
                    s.oa = a
                    s.n = int(N[j])
            c = np.nonzero((v > 0x10000)&(v < 0x7fffffffffff)&(v&0xFFFF == 0))[0]
            for j in c:
                if s.np:
                    break
                x = oku(s.h, int(v[j]), 32)
                if x and x[2:6] == b'None' and x[8:20] == b'ByteProperty':
                    s.np = s.b+va+int(j)*8
        print('taban %x nesneler %x (rva %x) adlar %x (rva %x)'%(s.b, s.oa, s.oa-s.b, s.np, s.np-s.b))
        s.nc = {}
        s.items = []
        t = s.q(s.oa)
        for k in range(0, s.n, 65536):
            ch = s.q(t+k//65536*8)
            d = s.rd(ch, 24*min(65536, s.n-k))
            s.items += [int(x) for x in np.frombuffer(d, '<u8')[::3]]
    def nm(s, i, num=0):
        if i not in s.nc:
            e = s.q(s.np+(i>>16)*8)+(i&0xFFFF)*2
            h = U('<H', s.rd(e, 2))[0]
            l = h>>6
            s.nc[i] = s.rd(e+2, l*(2 if h&1 else 1)).decode('utf-16le' if h&1 else 'latin1', 'replace')
        return s.nc[i]+('_%d'%(num-1) if num else '')
    def name(s, o):
        return s.nm(*U('<II', s.rd(o+24, 8))) if o else ''
    def cls(s, o):
        return s.name(s.q(o+16))
    def path(s, o):
        r = []
        while o:
            r.append(s.name(o))
            o = s.q(o+32)
        return '.'.join(r[::-1])
    def all(s, c):
        return [o for o in s.items if o and s.cls(o) == c]
    def layout(s):
        v = next(o for o in s.items if o and s.name(o) == 'Vector' and s.cls(o) == 'ScriptStruct')
        for nx, na in ((0x20, 0x28), (0x18, 0x20)):
            p = s.q(v+0x50)
            if s.nm(s.i(p+na)&0xffffffff) == 'X' and s.nm(s.i(s.q(p+nx)+na)&0xffffffff) == 'Y':
                s.nx, s.na = nx, na
        y = s.q(s.q(v+0x50)+s.nx)
        z = s.q(y+s.nx)
        e = s.i(v+0x58)//3
        s.of = next(o for o in range(s.na+8, 0x70, 4) if s.i(y+o) == e and s.i(z+o) == 2*e)
        s.ex = s.of+0x2c
        while not any(True for _ in[0] if s.of):
            pass
        print('next %x ad %x ofset %x double %s'%(s.nx, s.na, s.of, e == 8))
    def props(s, st, ptr=0x50):
        p = s.q(st+ptr)
        r = []
        while p:
            r.append((s.nm(*U('<II', s.rd(p+s.na, 8))), s.nm(s.i(s.q(p+8))&0xffffffff), s.i(p+s.of), p))
            p = s.q(p+s.nx)
        return r
    def typ(s, k, p):
        if k in ('ObjectProperty', 'StructProperty', 'ClassProperty', 'WeakObjectProperty', 'SoftObjectProperty', 'ByteProperty', 'EnumProperty', 'InterfaceProperty', 'ObjectPtrProperty', 'SoftClassProperty'):
            for d in (0, 8):
                x = s.q(p+s.of+0x2c+d) if (p+s.of+0x2c)%8 == 0 else s.q(p+((s.of+0x2c+7)&~7)+d)
                if x in s.st:
                    return s.name(x)
        if k in ('ArrayProperty', 'SetProperty'):
            for d in (0, 8, 16):
                x = s.q(p+((s.of+0x2c+7)&~7)+d)
                if x:
                    try:
                        c = s.nm(s.i(s.q(x+8))&0xffffffff)
                        if c.endswith('Property'):
                            return c[:-8]+':'+s.typ(c, x)
                    except Exception:
                        pass
        if k == 'BoolProperty':
            f = s.rd(p+((s.of+0x2c+7)&~7), 4)
            return 'ofs%d maske%02x'%(f[1], f[3])
        return ''
    def dump(s, out):
        s.layout()
        s.st = set(s.items)
        f = open(out, 'w', encoding='utf-8')
        n = 0
        for o in s.items:
            if not o:
                continue
            c = s.cls(o)
            if c not in ('Class', 'ScriptStruct', 'BlueprintGeneratedClass', 'WidgetBlueprintGeneratedClass', 'Enum', 'UserDefinedStruct'):
                continue
            if c == 'Enum':
                continue
            n += 1
            f.write('\n%s %s : %s [%x]\n'%(c, s.path(o), s.name(s.q(o+0x40)), s.i(o+0x58)))
            for a, k, q, p in s.props(o):
                f.write('  %04x %s %s %s\n'%(q, k[:-8], a, s.typ(k, p)))
            m = s.q(o+0x48)
            while m:
                f.write('  f %s(%s)\n'%(s.name(m), ', '.join(a+':'+k[:-8] for a, k, q, p in s.props(m))))
                m = s.q(m+0x28)
        print('sinif', n, 'nesne', len(s.items))


if __name__ == '__main__':
    Ue(int(sys.argv[1])).dump(sys.argv[2])
