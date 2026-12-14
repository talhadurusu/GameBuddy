# uedis.py <pid> Sinif.Islev ... : Unreal islevlerinin yerel kodunu gosterir (exec sarmalayicisi ve asil islev)
import sys
from ue import *
from capstone import *
MD = Cs(CS_ARCH_X86, CS_MODE_64)
u = Ue(int(sys.argv[1]))
L = int(__import__('os').environ.get('N', '60'))
cl = {u.name(o): o for o in u.items if o and u.cls(o).endswith('Class')}


def ins(a, n):
    r = []
    for i in MD.disasm(u.rd(a, n*9), a):
        r.append(i)
        if len(r) >= n or i.mnemonic in ('ret', 'int3') or i.mnemonic == 'jmp' and len(r) > 3 and i.op_str.startswith('0x') and abs(int(i.op_str, 16)-a) > 9000:
            break
    return r


def show(r):
    for i in r:
        s = i.op_str
        m = re.search(r'rip ([+-]) (0x[0-9a-f]+)', s)
        x = ''
        if m:
            t = i.address+i.size+int(m[1]+m[2], 16)
            v = u.rd(t, 8)
            x = ' ; %x f=%.4g q=%x'%(t-u.b, U('<f', v)[0], U('<Q', v)[0])
        if s.startswith('0x'):
            s = '%x'%(int(s, 16)-u.b)
        print('   %x %s %s%s'%(i.address-u.b, i.mnemonic, s, x))


for x in sys.argv[2:]:
    if x.startswith('@'):
        print('##', x)
        show(ins(u.b+int(x[1:], 16), L))
        continue
    if x.startswith('vt:'):
        _, c, o = x.split(':')
        d = next(q for q in u.items if q and u.name(q) == 'Default__'+c)
        t = u.q(u.q(d)+int(o, 16))
        print('##', x, '%x'%(t-u.b))
        show(ins(t, L))
        continue
    c, f = x.split('.')
    m = u.q(cl[c]+0x48)
    while m and u.name(m) != f:
        m = u.q(m+0x28)
    a = u.q(m+0xD8)
    r = ins(a, 90)
    print('##', x, '%x'%(a-u.b))
    cs = [i for i in r if i.mnemonic in ('call', 'jmp') and i.op_str.startswith('0x')]
    if len(r) < 30 and len(cs) < 2:
        show(r)
    elif cs:
        t = int(cs[-1].op_str, 16)
        print('  son cagri -> %x'%(t-u.b))
        show(ins(t, L))
    v = [i for i in r if 'call' == i.mnemonic and 'ptr' in i.op_str]
    if v:
        print('   sanal:', [i.op_str for i in v])
