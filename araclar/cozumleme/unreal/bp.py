# UE 5.3 pak'tan Blueprint (BlueprintGeneratedClass) cozumleyici: degiskenler, fonksiyonlar, Kismet bytecode.
# Kullanim: python bp.py <pak> <oodle dll> <cikis klasoru> <asset yolu regex> ...
#   [--only=<fonksiyon adi regex>]  (yalnizca okur; pak ve oyun klasorune yazmaz)
import struct, sys, os, re, ctypes


# ---------- pak okuyucu (v11, sifresiz, Oodle) ----------
def _s(b, q):
    l, = struct.unpack_from('<i', b, q); q += 4
    if l >= 0: return b[q:q+l-1].decode('latin1'), q+l
    return b[q:q-2*l-2].decode('utf-16le'), q-2*l


class Pak:
    def __init__(self, p, dll):
        self.f = open(p, 'rb')
        O = ctypes.WinDLL(dll).OodleLZ_Decompress
        O.restype = ctypes.c_longlong
        self.O = O
        f = self.f
        f.seek(-300, 2); t = f.read()
        i = t.find(b'\xe1\x12\x6f\x5a')
        _, ver, o, n = struct.unpack_from('<IIQQ', t, i)
        f.seek(o); b = f.read(n)
        m, q = _s(b, 0)
        q += 12
        h, = struct.unpack_from('<I', b, q); q += 4
        if h: q += 36
        h, = struct.unpack_from('<I', b, q); q += 4
        fo, fs = struct.unpack_from('<QQ', b, q); q += 36
        el, = struct.unpack_from('<I', b, q); q += 4
        self.enc = b[q:q+el]
        f.seek(fo); d = f.read(fs)
        nd, = struct.unpack_from('<I', d, 0); q = 4
        R_ = {}
        for _ in range(nd):
            dn, q = _s(d, q)
            nf, = struct.unpack_from('<I', d, q); q += 4
            for _ in range(nf):
                fn, q = _s(d, q)
                e, = struct.unpack_from('<i', d, q); q += 4
                R_[(m+dn.lstrip('/')+fn).replace('../../../', '')] = e
        self.R = R_

    def entry(self, e):
        enc = self.enc
        v, = struct.unpack_from('<I', enc, e); e += 4
        def r(big, e):
            return (struct.unpack_from('<Q' if big else '<I', enc, e)[0], e+(8 if big else 4))
        cm = (v >> 23) & 63; bc = (v >> 6) & 0xffff; bs = (v & 63) << 11
        if (v & 63) == 63:
            bs, = struct.unpack_from('<I', enc, e); e += 4
        off, e = r(not v >> 31 & 1, e)
        us, e = r(not v >> 30 & 1, e)
        sz = us
        if cm: sz, e = r(not v >> 29 & 1, e)
        bl = []
        if cm:
            hd = 8+8+8+4+20+4+16*bc+1+4
            if bc == 1 and not v >> 22 & 1: bl = [(hd, hd+sz)]
            else:
                c = hd
                for _ in range(bc):
                    l, = struct.unpack_from('<I', enc, e); e += 4
                    bl.append((c, c+l)); c += l
        return off, us, sz, cm, bs, bl, (v >> 22) & 1

    def dec(self, b, n):
        o = ctypes.create_string_buffer(n)
        r = self.O(b, ctypes.c_longlong(len(b)), o, ctypes.c_longlong(n), 1, 0, 0, None, ctypes.c_longlong(0), None, None, None, ctypes.c_longlong(0), 3)
        assert r == n, (r, n)
        return o.raw

    def read(self, key):
        off, us, sz, cm, bs, bl, c = self.entry(self.R[key])
        assert not c
        f = self.f
        if not cm:
            f.seek(off+8+8+8+4+20+1+4); return f.read(us)
        r = b''
        for a, z in bl:
            f.seek(off+a); b = f.read(z-a)
            n = min(bs if len(bl) > 1 else us, us-len(r))
            r += self.dec(b, n) if len(b) != n else b
        return r

    def asset(self, base):
        # base: 'SurrounDead/Content/.../X' (uzantisiz) -> uasset+uexp birlesik bytes
        return self.read(base+'.uasset') + (self.read(base+'.uexp') if base+'.uexp' in self.R else b'')


# ---------- paket ----------
class Pkg:
    def __init__(self, data, name=''):
        self.d = d = data; self.name = name
        tag, leg = struct.unpack_from('<Ii', d, 0); q = 8
        assert tag == 0x9E2A83C1 and leg <= -7, (hex(tag), leg)
        q += 4  # legacy ue3
        self.ue4, self.ue5, self.lic = struct.unpack_from('<iii', d, q); q += 12
        q += 20  # SavedHash (5.3)
        self.hsize, = struct.unpack_from('<i', d, q); q += 4
        n, = struct.unpack_from('<i', d, q); q += 4
        q += n*20
        _, q = _s(d, q)
        self.pflags, = struct.unpack_from('<I', d, q); q += 4
        self.ncount, self.noff = struct.unpack_from('<ii', d, q); q += 8
        self.soft_n, self.soft_off = struct.unpack_from('<ii', d, q); q += 8
        if not self.pflags & 0x80000000:
            _, q = _s(d, q)
        q += 8  # gatherable
        self.ecount, self.eoff, self.icount, self.ioff, self.depoff = struct.unpack_from('<iiiii', d, q); q += 20
        sp = struct.unpack_from('<iiii', d, q)
        self.unver = bool(self.pflags & 0x2000)
        q = self.noff; N = []
        for _ in range(self.ncount):
            s, q = _s(d, q); q += 4; N.append(s)
        self.names = N
        ist = (self.eoff-self.ioff)//self.icount if self.icount else 28
        self.istride = ist
        I = []
        for i in range(self.icount):
            q = self.ioff+i*ist
            cp, cpn, cn, cnn, outer, on, onn = struct.unpack_from('<iiiiiii', d, q)
            I.append(dict(cls=self.nm(cn, cnn), pkg=self.nm(cp, cpn), outer=outer, name=self.nm(on, onn)))
        self.imports = I
        cand = [x for x in (self.depoff, sp[1], sp[2], sp[3], self.hsize) if x > self.eoff]
        est = (min(cand)-self.eoff)//self.ecount if self.ecount else 0
        self.estride = est
        E = []
        for i in range(self.ecount):
            q = self.eoff+i*est
            ci, si, ti, oi, nn, nnum, fl, ssz, soff = struct.unpack_from('<iiiiiiIqq', d, q)
            E.append(dict(cls=ci, sup=si, tmpl=ti, outer=oi, name=self.nm(nn, nnum), flags=fl, size=ssz, off=soff, i=i))
        self.exports = E

    def nm(self, i, n=0):
        s = self.names[i] if 0 <= i < len(self.names) else '?%d' % i
        return s if not n else '%s_%d' % (s, n-1)

    def pidx(self, v, full=False):
        # FPackageIndex -> okunur isim
        if v == 0: return 'null'
        if v > 0:
            return self.exports[v-1]['name']
        im = self.imports[-v-1]
        if full:
            o = im['outer']
            if o < 0 and self.imports[-o-1]['cls'] != 'Package': return self.imports[-o-1]['name']+'.'+im['name']
        return im['name']

    def clsname(self, e):
        return self.pidx(e['cls'])

    def blob(self, e):
        return self.d[e['off']:e['off']+e['size']]


# ---------- FProperty cozumleme ----------
class R:
    def __init__(s, b, p=0): s.b = b; s.p = p
    def u8(s): v = s.b[s.p]; s.p += 1; return v
    def i32(s): v, = struct.unpack_from('<i', s.b, s.p); s.p += 4; return v
    def u32(s): v, = struct.unpack_from('<I', s.b, s.p); s.p += 4; return v
    def u16(s): v, = struct.unpack_from('<H', s.b, s.p); s.p += 2; return v
    def fn(s, pk): a = s.i32(); n = s.i32(); return pk.nm(a, n)


OBJP = ('ObjectProperty', 'WeakObjectProperty', 'LazyObjectProperty', 'ObjectPtrProperty', 'SoftObjectProperty', 'InterfaceProperty', 'ClassProperty', 'SoftClassProperty', 'ClassPtrProperty')
CLSP = ('ClassProperty', 'SoftClassProperty', 'ClassPtrProperty')
DELP = ('DelegateProperty', 'MulticastInlineDelegateProperty', 'MulticastSparseDelegateProperty', 'MulticastDelegateProperty')


class Prop:
    def tstr(s):
        t = s.type
        if t in OBJP: return '%s<%s>' % (t.replace('Property', ''), s.ref) + ('<meta %s>' % s.meta if s.meta else '')
        if t == 'StructProperty': return 'Struct<%s>' % s.ref
        if t in ('ByteProperty', 'EnumProperty'): return t.replace('Property', '') + ('<%s>' % s.ref if s.ref and s.ref != 'null' else '')
        if t == 'ArrayProperty': return 'Array<%s>' % s.sub[0].tstr()
        if t == 'SetProperty': return 'Set<%s>' % s.sub[0].tstr()
        if t == 'MapProperty': return 'Map<%s, %s>' % (s.sub[0].tstr(), s.sub[1].tstr())
        if t in DELP: return t.replace('Property', '') + '<%s>' % s.ref
        if t == 'BoolProperty': return 'Bool' if s.bsize == 1 and s.native and s.bmask == 1 else 'Bool(size=%d, byteoff=%d, bytemask=0x%02x, native=%d)' % (s.bsize, s.boff, s.bmask, s.native)
        return t.replace('Property', '')


PF = [(0x1, 'Edit'), (0x2, 'Const'), (0x4, 'Input'), (0x8, 'ExportObject'), (0x10, 'OptionalParm'), (0x20, 'Net'), (0x40, 'EditFixedSize'), (0x80, 'Parm'), (0x100, 'OutParm'), (0x400, 'ReturnParm'), (0x2000, 'Transient'), (0x4000, 'Config'), (0x10000, 'DisableEditOnInstance'), (0x20000, 'EditConst'), (0x80000, 'InstancedReference'), (0x1000000, 'SaveGame'), (0x100000000, 'BlueprintVisible'), (0x400000000, 'BlueprintReadOnly'), (0x1000000000, 'RepNotify')]


def pflags(v):
    return ','.join(n for b, n in PF if v & b)


def read_field(r, pk):
    typ = r.fn(pk)
    if typ == 'None': return None
    p = Prop(); p.type = typ; p.sub = []
    p.name = r.fn(pk); r.u32()
    p.dim = r.i32(); p.esize = r.i32(); p.flags = struct.unpack_from('<Q', r.b, r.p)[0]; r.p += 8
    r.u16(); p.repnotify = r.fn(pk); r.u8()
    p.ref = None; p.meta = None; p.refidx = 0; p.pk = pk
    t = typ
    if t in OBJP or t == 'StructProperty' or t in DELP:
        ri = r.i32(); p.ref = pk.pidx(ri); p.refidx = ri; p.pk = pk
        if t in CLSP: p.meta = pk.pidx(r.i32())
    elif t == 'BoolProperty':
        p.bsize = r.u8(); p.boff = r.u8(); p.bmask = r.u8(); p.fmask = r.u8(); p.native = r.u8(); p.bx = r.u8()
    elif t == 'ByteProperty':
        p.ref = pk.pidx(r.i32())
    elif t == 'EnumProperty':
        p.ref = pk.pidx(r.i32()); p.sub = [read_field(r, pk)]
    elif t in ('ArrayProperty', 'SetProperty'):
        p.sub = [read_field(r, pk)]
    elif t == 'MapProperty':
        p.sub = [read_field(r, pk), read_field(r, pk)]
    elif t == 'FieldPathProperty':
        p.ref = r.fn(pk)
    return p


# ---------- Kismet bytecode ----------
TOK = {0x00: 'LocalVariable', 0x01: 'InstanceVariable', 0x02: 'DefaultVariable', 0x04: 'Return', 0x06: 'Jump', 0x07: 'JumpIfNot', 0x09: 'Assert', 0x0B: 'Nothing', 0x0C: 'NothingInt32', 0x0F: 'Let', 0x11: 'BitFieldConst', 0x12: 'ClassContext', 0x13: 'MetaCast', 0x14: 'LetBool', 0x15: 'EndParmValue', 0x16: 'EndFunctionParms', 0x17: 'Self', 0x18: 'Skip', 0x19: 'Context', 0x1A: 'Context_FailSilent', 0x1B: 'VirtualFunction', 0x1C: 'FinalFunction', 0x1D: 'IntConst', 0x1E: 'FloatConst', 0x1F: 'StringConst', 0x20: 'ObjectConst', 0x21: 'NameConst', 0x22: 'RotationConst', 0x23: 'VectorConst', 0x24: 'ByteConst', 0x25: 'IntZero', 0x26: 'IntOne', 0x27: 'True', 0x28: 'False', 0x29: 'TextConst', 0x2A: 'NoObject', 0x2B: 'TransformConst', 0x2C: 'IntConstByte', 0x2D: 'NoInterface', 0x2E: 'DynamicCast', 0x2F: 'StructConst', 0x30: 'EndStructConst', 0x31: 'SetArray', 0x32: 'EndArray', 0x33: 'PropertyConst', 0x34: 'UnicodeStringConst', 0x35: 'Int64Const', 0x36: 'UInt64Const', 0x37: 'DoubleConst', 0x38: 'Cast', 0x39: 'SetSet', 0x3A: 'EndSet', 0x3B: 'SetMap', 0x3C: 'EndMap', 0x3D: 'SetConst', 0x3E: 'EndSetConst', 0x3F: 'MapConst', 0x40: 'EndMapConst', 0x41: 'Vector3fConst', 0x42: 'StructMemberContext', 0x43: 'LetMulticastDelegate', 0x44: 'LetDelegate', 0x45: 'LocalVirtualFunction', 0x46: 'LocalFinalFunction', 0x48: 'LocalOutVariable', 0x4A: 'DeprecatedOp4A', 0x4B: 'InstanceDelegate', 0x4C: 'PushExecutionFlow', 0x4D: 'PopExecutionFlow', 0x4E: 'ComputedJump', 0x4F: 'PopExecutionFlowIfNot', 0x50: 'Breakpoint', 0x51: 'InterfaceContext', 0x52: 'ObjToInterfaceCast', 0x53: 'EndOfScript', 0x54: 'CrossInterfaceCast', 0x55: 'InterfaceToObjCast', 0x5A: 'WireTracepoint', 0x5B: 'SkipOffsetConst', 0x5C: 'AddMulticastDelegate', 0x5D: 'ClearMulticastDelegate', 0x5E: 'Tracepoint', 0x5F: 'LetObj', 0x60: 'LetWeakObjPtr', 0x61: 'BindDelegate', 0x62: 'RemoveMulticastDelegate', 0x63: 'CallMulticastDelegate', 0x64: 'LetValueOnPersistentFrame', 0x65: 'ArrayConst', 0x66: 'EndArrayConst', 0x67: 'SoftObjectConst', 0x68: 'CallMath', 0x69: 'SwitchValue', 0x6A: 'InstrumentationEvent', 0x6B: 'ArrayGetByRef', 0x6C: 'ClassSparseDataVariable', 0x6D: 'FieldPathConst'}
CASTS = {0: 'ObjectToInterface', 0x36: 'InterfaceToBool', 0x39: 'ObjectToBool', 0x3A: 'InterfaceToObject'}


class BC:
    # Serilestirilmis scripti okur; mem = bellek ofseti (pointer 8, FName 12); jump hedefleri mem ofsetidir
    def __init__(s, pk, b):
        s.pk = pk; s.r = R(b); s.mem = 0; s.b = b; s.jumps = set()

    def prop(s):
        r = s.r; n = r.i32(); path = [r.fn(s.pk) for _ in range(n)]; own = r.i32()
        s.mem += 8
        return '.'.join(path) if path else '<null>'

    def obj(s):
        v = s.r.i32(); s.mem += 8; return s.pk.pidx(v, True)

    def name(s):
        n = s.r.fn(s.pk); s.mem += 12; return n

    def u(s, fmt, n):
        v, = struct.unpack_from(fmt, s.b, s.r.p); s.r.p += n; s.mem += n; return v

    def args(s):
        a = []
        while True:
            e = s.ex()
            if e == '<EndFunctionParms>': break
            a.append(e)
        return a

    def until(s, end):
        a = []
        while True:
            e = s.ex()
            if e == end: break
            a.append(e)
        return a

    def ex(s):
        t = s.u('<B', 1)
        k = TOK.get(t)
        if k is None: raise ValueError('bilinmeyen token 0x%02x @%d' % (t, s.r.p-1))
        E = s.ex
        if k in ('LocalVariable', 'InstanceVariable', 'DefaultVariable', 'LocalOutVariable', 'ClassSparseDataVariable'):
            return {'InstanceVariable': 'self.', 'DefaultVariable': 'default.', 'LocalOutVariable': 'out ', 'ClassSparseDataVariable': 'sparse.'}.get(k, '') + s.prop()
        if k == 'Return': return 'return ' + E()
        if k == 'Jump':
            o = s.u('<I', 4); s.jumps.add(o); return 'goto L%d' % o
        if k == 'JumpIfNot':
            o = s.u('<I', 4); s.jumps.add(o); return 'if !(%s) goto L%d' % (E(), o)
        if k == 'Assert':
            s.u('<H', 2); s.u('<B', 1); return 'assert(%s)' % E()
        if k == 'Nothing': return 'nop'
        if k == 'NothingInt32': return 'nop(%d)' % s.u('<i', 4)
        if k == 'Let':
            s.prop(); a = E(); b = E(); return '%s = %s' % (a, b)
        if k in ('LetBool', 'LetObj', 'LetWeakObjPtr', 'LetDelegate', 'LetMulticastDelegate'):
            a = E(); b = E(); return '%s = %s' % (a, b)
        if k == 'LetValueOnPersistentFrame':
            p = s.prop(); return 'frame.%s = %s' % (p, E())
        if k == 'BitFieldConst':
            p = s.prop(); return 'bit(%s)=%d' % (p, s.u('<B', 1))
        if k in ('ClassContext', 'Context', 'Context_FailSilent'):
            o = E(); s.u('<I', 4); s.prop(); c = E()
            return '%s%s.%s' % (o, '?' if k == 'Context_FailSilent' else '', c)
        if k == 'StructMemberContext':
            p = s.prop(); return '%s.%s' % (E(), p)
        if k == 'InterfaceContext': return 'iface(%s)' % E()
        if k in ('MetaCast', 'DynamicCast', 'ObjToInterfaceCast', 'CrossInterfaceCast', 'InterfaceToObjCast'):
            c = s.obj(); return 'Cast<%s>(%s)' % (c, E())
        if k == 'Cast':
            c = s.u('<B', 1); return '%s(%s)' % (CASTS.get(c, 'cast%d' % c), E())
        if k == 'EndParmValue': return '<EndParmValue>'
        if k == 'EndFunctionParms': return '<EndFunctionParms>'
        if k == 'Self': return 'self'
        if k == 'Skip':
            s.u('<I', 4); return E()
        if k in ('VirtualFunction', 'LocalVirtualFunction'):
            n = s.name(); return '%s(%s)' % (n, ', '.join(s.args()))
        if k in ('FinalFunction', 'LocalFinalFunction', 'CallMath'):
            n = s.obj(); return '%s(%s)' % (n, ', '.join(s.args()))
        if k == 'CallMulticastDelegate':
            n = s.obj(); d = E(); return 'broadcast %s [%s](%s)' % (d, n, ', '.join(s.args()))
        if k == 'IntConst': return str(s.u('<i', 4))
        if k == 'FloatConst': return '%gf' % s.u('<f', 4)
        if k == 'DoubleConst': return '%g' % s.u('<d', 8)
        if k == 'StringConst':
            r = s.r; i = s.b.index(b'\0', r.p); v = s.b[r.p:i].decode('latin1'); s.mem += i+1-r.p; r.p = i+1; return repr(v)
        if k == 'UnicodeStringConst':
            r = s.r; p = r.p
            while s.b[p:p+2] != b'\0\0' or (p-r.p) % 2: p += 1
            v = s.b[r.p:p].decode('utf-16le'); s.mem += p+2-r.p; r.p = p+2; return 'u' + repr(v)
        if k == 'ObjectConst': return 'obj<%s>' % s.obj()
        if k == 'NameConst': return "'%s'" % s.name()
        if k == 'RotationConst': return 'Rot(%g,%g,%g)' % tuple(s.u('<d', 8) for _ in range(3))
        if k == 'VectorConst': return 'Vec(%g,%g,%g)' % tuple(s.u('<d', 8) for _ in range(3))
        if k == 'Vector3fConst': return 'Vec3f(%g,%g,%g)' % tuple(s.u('<f', 4) for _ in range(3))
        if k == 'TransformConst':
            v = [s.u('<d', 8) for _ in range(10)]; return 'Transform(rot=%s,loc=%s,scl=%s)' % (tuple(v[:4]), tuple(v[4:7]), tuple(v[7:]))
        if k in ('ByteConst', 'IntConstByte'): return str(s.u('<B', 1))
        if k == 'IntZero': return '0'
        if k == 'IntOne': return '1'
        if k == 'True': return 'true'
        if k == 'False': return 'false'
        if k == 'NoObject': return 'null'
        if k == 'NoInterface': return 'null_iface'
        if k == 'Int64Const': return str(s.u('<q', 8))
        if k == 'UInt64Const': return str(s.u('<Q', 8))
        if k == 'TextConst':
            ty = s.u('<B', 1)
            if ty == 0: return 'Text("")'
            if ty == 1: a = E(); b = E(); c = E(); return 'LOCTEXT(ns=%s,key=%s,%s)' % (c, b, a)
            if ty in (2, 3): return 'Text(%s)' % E()
            if ty == 4: o = s.obj(); a = E(); b = E(); return 'StringTable(%s,%s,%s)' % (o, a, b)
            raise ValueError('text tipi %d' % ty)
        if k == 'StructConst':
            c = s.obj(); s.u('<i', 4); return '%s{%s}' % (c, ', '.join(s.until('<EndStructConst>')))
        if k == 'EndStructConst': return '<EndStructConst>'
        if k == 'SetArray':
            a = E(); return '%s = [%s]' % (a, ', '.join(s.until('<EndArray>')))
        if k == 'EndArray': return '<EndArray>'
        if k == 'ArrayConst':
            s.prop(); s.u('<i', 4); return '[%s]' % ', '.join(s.until('<EndArrayConst>'))
        if k == 'EndArrayConst': return '<EndArrayConst>'
        if k == 'SetSet':
            a = E(); s.u('<i', 4); return '%s = Set{%s}' % (a, ', '.join(s.until('<EndSet>')))
        if k == 'EndSet': return '<EndSet>'
        if k == 'SetMap':
            a = E(); s.u('<i', 4); return '%s = Map{%s}' % (a, ', '.join(s.until('<EndMap>')))
        if k == 'EndMap': return '<EndMap>'
        if k == 'SetConst':
            s.prop(); s.u('<i', 4); return 'Set{%s}' % ', '.join(s.until('<EndSetConst>'))
        if k == 'EndSetConst': return '<EndSetConst>'
        if k == 'MapConst':
            s.prop(); s.prop(); s.u('<i', 4); return 'Map{%s}' % ', '.join(s.until('<EndMapConst>'))
        if k == 'EndMapConst': return '<EndMapConst>'
        if k == 'PropertyConst': return 'prop(%s)' % s.prop()
        if k == 'SoftObjectConst': return 'soft(%s)' % E()
        if k == 'FieldPathConst': return 'fieldpath(%s)' % E()
        if k == 'InstanceDelegate': return 'delegate(%s)' % s.name()
        if k == 'PushExecutionFlow':
            o = s.u('<I', 4); s.jumps.add(o); return 'push_flow L%d' % o
        if k == 'PopExecutionFlow': return 'pop_flow'
        if k == 'ComputedJump': return 'goto *(%s)' % E()
        if k == 'PopExecutionFlowIfNot': return 'if !(%s) pop_flow' % E()
        if k == 'Breakpoint': return 'breakpoint'
        if k in ('WireTracepoint', 'Tracepoint'): return '<trace>'
        if k == 'EndOfScript': return '<end>'
        if k == 'SkipOffsetConst': return 'skipoff(%d)' % s.u('<I', 4)
        if k == 'AddMulticastDelegate':
            a = E(); b = E(); return '%s += %s' % (a, b)
        if k == 'RemoveMulticastDelegate':
            a = E(); b = E(); return '%s -= %s' % (a, b)
        if k == 'ClearMulticastDelegate': return 'clear(%s)' % E()
        if k == 'BindDelegate':
            n = s.name(); a = E(); b = E(); return 'bind %s -> %s.%s' % (a, b, n)
        if k == 'SwitchValue':
            n = s.u('<H', 2); s.u('<I', 4); idx = E(); cs = []
            for _ in range(n):
                cv = E(); s.u('<I', 4); rv = E(); cs.append('%s: %s' % (cv, rv))
            d = E(); return 'switch(%s){%s; default: %s}' % (idx, '; '.join(cs), d)
        if k == 'InstrumentationEvent':
            ty = s.u('<B', 1)
            if ty == 4: return 'instr(%s)' % s.name()
            return 'instr(%d)' % ty
        if k == 'ArrayGetByRef':
            a = E(); b = E(); return '%s[%s]' % (a, b)
        if k == 'DeprecatedOp4A': return 'op4A'
        raise ValueError('islenmemis ' + k)

    def run(s):
        out = []; n = len(s.b)
        while s.r.p < n:
            m = s.mem
            e = s.ex()
            if e == '<trace>': continue
            out.append((m, e))
        return out


# ---------- UStruct / UClass / UFunction ----------
FFL = [(0x1, 'Final'), (0x400, 'Native'), (0x800, 'Event'), (0x2000, 'HasOutParms'), (0x4000, 'Static'), (0x20000, 'Public'), (0x40000, 'Private'), (0x80000, 'Protected'), (0x400000, 'BlueprintCallable'), (0x800000, 'BlueprintEvent'), (0x10000000, 'BlueprintPure'), (0x40000000, 'Const'), (0x200, 'Net'), (0x1000, 'NetServer'), (0x4000000, 'NetClient'), (0x80, 'NetMulticast')]


def parse_struct(pk, e, isclass=False, isstruct=False):
    # UObject kismi degisken uzunluklu: taranarak bulunur; gecerli yapi + tutarlilik sart
    b = pk.blob(e); last = None
    for L in range(0, min(len(b), 6000)):
        try:
            r = R(b, L)
            r.i32()  # UField/BGC ek alani (hep 0)
            sup = r.i32()
            if not (-pk.icount <= sup <= pk.ecount): continue
            nch = r.i32()
            if not 0 <= nch < 5000: continue
            ch = [r.i32() for _ in range(nch)]
            if not isstruct and any(not (0 < c <= pk.ecount) or not pk.clsname(pk.exports[c-1]).endswith('Function') for c in ch): continue
            if isstruct:
                if sup != 0 and not (sup < 0 and pk.imports[-sup-1]['cls'].endswith('Struct')): continue
            elif isclass:
                if sup == 0 or not (sup < 0 and pk.imports[-sup-1]['cls'] in ('Class', 'BlueprintGeneratedClass', 'WidgetBlueprintGeneratedClass') or sup > 0 and pk.clsname(pk.exports[sup-1]).endswith('BlueprintGeneratedClass')): continue
            elif sup > 0 and not pk.clsname(pk.exports[sup-1]).endswith('Function'): continue
            elif sup < 0 and not pk.imports[-sup-1]['cls'].endswith('Function'): continue
            np_ = r.i32()
            if not 0 <= np_ < 5000: continue
            props = [read_field(r, pk) for _ in range(np_)]
            bcsz = r.i32(); ssz = r.i32()
            if not 0 <= ssz <= len(b) or not 0 <= bcsz <= 8*ssz+16: continue
            code = b[r.p:r.p+ssz]; r.p += ssz
            st = dict(L=L, sup=sup, children=ch, props=props, code=code, bcsz=bcsz, tail=r.p, b=b)
            if isstruct: return st
            if not isclass:
                fl, rest = parse_func_tail(pk, st)
                if rest != 0 or fl & 0xff000000 == 0xff000000: continue
            return st
        except Exception as ex:
            last = ex
    raise ValueError('UStruct cozumlenemedi: %s' % last)


def parse_func_tail(pk, st):
    r = R(st['b'], st['tail'])
    fl = r.u32()
    if fl & 0x40: r.u16()
    r.p += 8  # EventGraphFunction + EventGraphCallOffset
    return fl, len(st['b']) - r.p


def parse_class_tail(pk, st):
    r = R(st['b'], st['tail'])
    nf = r.i32(); fm = []
    for _ in range(nf):
        n = r.fn(pk); fm.append((n, pk.pidx(r.i32())))
    cflags = r.u32(); within = pk.pidx(r.i32()); cfg = r.fn(pk)
    ni = r.i32(); ifs = []
    for _ in range(ni):
        c = pk.pidx(r.i32()); r.i32(); r.i32(); ifs.append(c)
    return dict(funcmap=fm, flags=cflags, within=within, ifaces=ifs, restlen=len(st['b'])-r.p)


def func_sig(st):
    ps = []
    for p in st['props']:
        if p.flags & 0x80:
            d = 'return' if p.flags & 0x400 else ('out' if p.flags & 0x100 and not p.flags & 0x2 else 'in')
            ps.append((d, p.name, p.tstr()))
    return ps


# ---------- varsayilan degerler (unversioned properties) ----------
class Undec(Exception): pass

FIX = {'Vector': (24, '<3d'), 'Rotator': (24, '<3d'), 'Vector2D': (16, '<2d'), 'Vector4': (32, '<4d'), 'Quat': (32, '<4d'), 'LinearColor': (16, '<4f'), 'Color': (4, '<4B'), 'IntPoint': (8, '<2i'), 'Guid': (16, '<16B'), 'DateTime': (8, '<q'), 'Timespan': (8, '<q'), 'Transform': (80, '<10d'), 'FloatRange': (16, '<4f')}
SCAL = {'IntProperty': '<i', 'UInt32Property': '<I', 'Int64Property': '<q', 'UInt64Property': '<Q', 'FloatProperty': '<f', 'DoubleProperty': '<d', 'Int8Property': '<b', 'Int16Property': '<h', 'UInt16Property': '<H', 'ByteProperty': '<B', 'NameProperty': None}


def decode_val(r, pk, p):
    t = p.type
    if t in SCAL and t != 'NameProperty':
        f = SCAL[t]; v, = struct.unpack_from(f, r.b, r.p); r.p += struct.calcsize(f)
        if t == 'ByteProperty' and p.ref and p.ref != 'null': return '%s::%d' % (p.ref, v)
        return round(v, 6) if isinstance(v, float) else v
    if t == 'EnumProperty':
        ut = p.sub[0].type
        f = SCAL.get(ut, '<B'); v, = struct.unpack_from(f, r.b, r.p); r.p += struct.calcsize(f); return '%s::%d' % (p.ref, v)
    if t == 'NameProperty': return "'%s'" % r.fn(pk)
    if t == 'StrProperty': return repr(_rs(r))
    if t == 'TextProperty':
        fl = r.u32(); ht = struct.unpack_from('<b', r.b, r.p)[0]; r.p += 1
        if ht == -1:
            if r.u32(): return 'Text(%r)' % _rs(r)
            return 'Text()'
        if ht == 0:
            ns = _rs(r); key = _rs(r); src = _rs(r); return 'Text(%r)' % src
        raise Undec('text history %d' % ht)
    if t in ('ObjectProperty', 'ObjectPtrProperty', 'ClassProperty', 'ClassPtrProperty', 'WeakObjectProperty', 'InterfaceProperty'):
        v = r.i32()
        if not (-pk.icount <= v <= pk.ecount): raise Undec('obj')
        return 'obj<%s>' % pk.pidx(v, True)
    if t in ('SoftObjectProperty', 'SoftClassProperty'):
        a = r.i32(); n = r.i32(); sub = _rs(r); return 'soft<%s%s>' % (pk.nm(a, n), sub)
    if t == 'StructProperty':
        sn = p.ref
        if sn == 'GameplayTag':
            fr, zm, rr = read_header(r.b[r.p:]); r.p += rr.p; nv = sum(n for _, _, n in fr)
            if nv == 0 or (zm & 1 and fr[0][1]): return 'Tag()'
            return 'Tag(%s)' % r.fn(pk)
        if sn == 'GameplayTagContainer':
            fr, zm, rr = read_header(r.b[r.p:]); r.p += rr.p; nv = sum(n for _, _, n in fr)
            if nv == 0: return 'Tags()'
            n = r.i32(); tags = []
            for _ in range(n):
                fr2, zm2, rr2 = read_header(r.b[r.p:]); r.p += rr2.p; tags.append(r.fn(pk))
            return 'Tags(%s)' % ','.join(tags)
        if sn == 'TimerHandle':
            fr, zm, rr = read_header(r.b[r.p:]); nz = sum(n for _, z, n in fr if z); zb = 0 if nz == 0 else (1 if nz <= 8 else 2)
            r.p += rr.p; nv = sum(n for _, z, n in fr)
            for i in range(nv):
                if not (zm >> i & 1): r.p += 8
            return 'TimerHandle'
        if sn in FIX:
            n, f = FIX[sn]; v = struct.unpack_from(f, r.b, r.p); r.p += n
            return sn + str(tuple(round(x, 4) if isinstance(x, float) else x for x in v))
        st = user_struct(p)
        if st is None:
            fr, zm, rr = read_header(r.b[r.p:])
            if sum(n for _, _, n in fr) == 0: r.p += rr.p; return '{}'
            raise Undec('struct ' + str(sn))
        fr, zm, rr = read_header(r.b[r.p:])
        sub = R(r.b[:], r.p)
        o, rest, err = decode_obj(pk, r.b[r.p:], st, 0, sub_ret=True)
        if err: raise Undec('struct %s: %s' % (sn, err))
        r.p = r.p + rest[1]
        return '{' + ', '.join('%s=%s' % x for x in o) + '}'
    if t == 'ArrayProperty':
        n = r.i32()
        if not 0 <= n < 100000: raise Undec('array n')
        ip = p.sub[0]
        if ip.type == 'StructProperty' and ip.ref not in FIX: raise Undec('array<struct %s>' % ip.ref)
        return [decode_val(r, pk, ip) for _ in range(n)]
    raise Undec(t)


def _rs(r):
    v, r.p = _s(r.b, r.p); return v


LDG = [None, {}]


def user_struct(p):
    if p.refidx >= 0: return None
    pk = p.pk; im = pk.imports[-p.refidx-1]
    pn = pk.imports[-im['outer']-1]['name'] if im['outer'] < 0 else ''
    if not pn.startswith('/Game/'): return None
    pp = LDG[0].pkg(pn)
    if pp is None: return None
    key = (pp.name, im['name'], 'S')
    if key not in LDG[1]:
        c = [e for e in pp.exports if e['name'] == im['name']]
        try: LDG[1][key] = parse_struct(pp, c[0], False, True)['props']
        except Exception: LDG[1][key] = None
    return LDG[1][key]


def read_header(b):
    # FUnversionedHeader: parca listesi + zero mask
    r = R(b, 0); fr = []
    while True:
        v = r.u16(); fr.append((v & 0x7f, bool(v & 0x80), v >> 9)); 
        if v & 0x100: break
    nz = sum(n for _, z, n in fr if z)
    zb = 0 if nz == 0 else (1 if nz <= 8 else 2 if nz <= 16 else 4*((nz+31)//32))
    zm = int.from_bytes(b[r.p:r.p+zb], 'little'); r.p += zb
    return fr, zm, r


def decode_obj(pk, b, props, k, sub_ret=False):
    # props: kok-ilk sirali liste; indeks = k + i. Doner: (liste[(ad, deger)], kalan, hata)
    fr, zm, r = read_header(b)
    out = []; idx = 0; zi = 0; err = None
    for skip, hz, n in fr:
        idx += skip
        for _ in range(n):
            if idx < k: raise Undec('indeks %d disinda' % idx)
            if idx-k >= len(props):
                return out, ((len(b)-r.p, r.p) if sub_ret else len(b)-r.p), 'native ozellik idx %d (tur bilinmiyor; kalan cozulmedi)' % idx
            p = props[idx-k]; idx += 1
            zero = False
            if hz: zero = bool(zm >> zi & 1); zi += 1
            if p.type == 'BoolProperty':
                if hz: out.append((p.name, not zero))
                else:
                    out.append((p.name, bool(r.u8())))
                continue
            if zero: out.append((p.name, '<0>')); continue
            try: out.append((p.name, decode_val(r, pk, p)))
            except Undec as e:
                err = '%s (%s): %s' % (p.name, p.type, e); return out, ((len(b)-r.p, r.p) if sub_ret else len(b)-r.p), err
            except Exception as e:
                err = '%s (%s): %r' % (p.name, p.type, e); return out, ((len(b)-r.p, r.p) if sub_ret else len(b)-r.p), err
    if sub_ret: return out, (len(b)-r.p, r.p), err
    return out, len(b)-r.p, err


class Loader:
    def __init__(self, pak): self.pak = pak; self.c = {}
    def pkg(self, game_path):
        # '/Game/X/Y' -> Pkg
        base = 'SurrounDead/Content/' + game_path[len('/Game/'):]
        if base not in self.c:
            try: self.c[base] = Pkg(self.pak.asset(base), base)
            except Exception: self.c[base] = None
        return self.c[base]


def class_chain(pk, ci, ld, props_cache):
    # exports/imports'taki sinif -> [(sinif adi, own props)] en ustten asagi; native kok icin None doner
    chain = []
    cur_pk, cur = pk, ci
    for _ in range(12):
        if cur > 0:
            ce = cur_pk.exports[cur-1]; nm = ce['name']; pp = cur_pk
        elif cur < 0:
            im = cur_pk.imports[-cur-1]; nm = im['name']
            pn = cur_pk.imports[-im['outer']-1]['name'] if im['outer'] < 0 else ''
            if not pn.startswith('/Game/'): break
            pp = ld.pkg(pn)
            if pp is None: break
            cands = [e for e in pp.exports if e['name'] == nm]
            if not cands: break
            ce = cands[0]
        else: break
        key = (pp.name, nm)
        if key not in props_cache:
            try: props_cache[key] = parse_struct(pp, ce, True)
            except Exception: props_cache[key] = None
        st = props_cache[key]
        if st is None: return None
        chain.append((nm, st['props'], ce['i']))
        cur_pk, cur = pp, st['sup']
        if cur == 0: break
    chain.reverse()
    return chain


def dump_defaults(pk, P, ld, props_cache, only_names=None):
    P('\n==== VARSAYILANLAR (CDO / bilesen sablonlari; unversioned; ozellik indeksi en turemis siniftan baslar)')
    for e in pk.exports:
        cn = pk.clsname(e)
        if not (cn.endswith('_C') and (e['name'].startswith('Default__') or e['name'].endswith('_GEN_VARIABLE') or True)): continue
        if pk.clsname(e) in ('BlueprintGeneratedClass',): continue
        if only_names and not re.search(only_names, e['name']): continue
        b = pk.blob(e)
        if len(b) <= 4: P('  [%s] %s: (bos)' % (cn, e['name'])); continue
        chain = class_chain(pk, e['cls'], ld, props_cache)
        if not chain: P('  [%s] %s: sinif zinciri cozulemedi' % (cn, e['name'])); continue
        props = [p for _, ps, _ in reversed(chain) for p in ps]  # en turemis sinif once
        try: out, rest, err = decode_obj(pk, b, props, 0)
        except Exception as ex: P('  [%s] %s: cozulemedi %r (%d bayt)' % (cn, e['name'], ex, len(b))); continue
        P('  [%s] %s%s' % (cn, e['name'], '  (not: ' + err + ')' if err else ''))
        for n, v in out: P('      %s = %s' % (n, v))


def dump_asset(pk, outf, fails, only=None, defaults=False, ld=None, pc=None):
    P = lambda *a: outf.write(' '.join(str(x) for x in a) + '\n')
    P('# paket: %s  (ue5=%d unversioned=%s names=%d imports=%d exports=%d)' % (pk.name, pk.ue5, pk.unver, len(pk.names), len(pk.imports), len(pk.exports)))
    ex = pk.exports
    classes = [e for e in ex if pk.clsname(e) in ('BlueprintGeneratedClass', 'WidgetBlueprintGeneratedClass', 'AnimBlueprintGeneratedClass')]
    P('# exports:', ', '.join('%s:%s' % (e['name'], pk.clsname(e)) for e in ex if pk.clsname(e) not in ('Function', 'BlueprintGeneratedClass')))
    for c in classes:
        try: st = parse_struct(pk, c, True)
        except Exception as e_:
            fails.append((pk.name, c['name'], str(e_))); P('!! sinif cozumlenemedi', c['name'], e_); continue
        ct = parse_class_tail(pk, st)
        P('\n==== CLASS %s : %s  (Super=%s)' % (c['name'], pk.clsname(c), pk.pidx(st['sup'], True)))
        P('  interfaces:', ct['ifaces'], ' classflags=0x%x' % ct['flags'], ' kuyruk-artik=%d' % ct['restlen'])
        P('  -- degiskenler')
        for p in st['props']:
            P('  VAR %-45s %-50s dim=%d size=%d [%s]' % (p.name, p.tstr(), p.dim, p.esize, pflags(p.flags)))
        P('  -- fonksiyonlar')
        for ci in st['children']:
            if ci <= 0: continue
            fe = ex[ci-1]
            if only and not re.search(only, fe['name']): continue
            try:
                fs = parse_struct(pk, fe)
                fl, rest = parse_func_tail(pk, fs)
                sig = ', '.join('%s %s: %s' % x for x in func_sig(fs))
                P('\n  FUNC %s(%s)  flags=0x%x [%s]' % (fe['name'], sig, fl, ','.join(n for b, n in FFL if fl & b)))
                for p in fs['props']:
                    if not p.flags & 0x80: P('      local %s: %s' % (p.name, p.tstr()))
                if rest: P('      (!uyari: func kuyruk %d bayt artik)' % rest)
                if fs['code']:
                    bc = BC(pk, fs['code'])
                    try:
                        lines = bc.run()
                        for m, t in lines:
                            P('      %s%5d: %s' % ('L' if m in bc.jumps else ' ', m, t))
                        if bc.mem != fs['bcsz']:
                            fails.append((pk.name, fe['name'], 'mem boyutu %d != %d' % (bc.mem, fs['bcsz']))); P('      !! mem boyutu uyusmuyor', bc.mem, fs['bcsz'])
                    except Exception as e_:
                        fails.append((pk.name, fe['name'], 'bytecode ' + str(e_))); P('      !! BYTECODE HATA', e_)
            except Exception as e_:
                fails.append((pk.name, fe['name'], str(e_))); P('  FUNC %s !! cozumlenemedi %s' % (fe['name'], e_))
    if defaults: dump_defaults(pk, P, ld, pc)
    return classes


def main():
    pakp, dll, outd = sys.argv[1:4]; pats = [a for a in sys.argv[4:] if not a.startswith('--')]
    only = next((a[7:] for a in sys.argv[4:] if a.startswith('--only=')), None)
    pak = Pak(pakp, dll); os.makedirs(outd, exist_ok=True); ld = Loader(pak); pc = {}; LDG[0] = ld
    bases = sorted(set(k[:-7] for k in pak.R if k.endswith('.uasset') and any(re.search(p, k[:-7]) for p in pats)))
    fails = []
    for b in bases:
        try:
            pk = Pkg(pak.asset(b), b)
            with open(os.path.join(outd, b.split('/')[-1] + '.txt'), 'w', encoding='utf-8') as o: dump_asset(pk, o, fails, only, '--noconst' not in sys.argv, ld, pc)
        except Exception as e:
            fails.append((b, '-', str(e))); print('HATA', b, e)
    print(len(bases), 'asset;', len(fails), 'hata')
    for f in fails: print(' ', f)


if __name__ == '__main__':
    main()
