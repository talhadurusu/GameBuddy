import sys, re, io, contextlib
AR = sys.argv[1:]
sys.argv = ['xref.py', '0']
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('xref.py').read())
import capstone
md = capstone.Cs(capstone.CS_ARCH_X86, capstone.CS_MODE_64)
for t in AR:
    r, _, n = t.partition(':')
    r = int(r, 16)
    n = int(n or 60)
    i = bisect.bisect_right(K, r)
    end = next(k for k in K[i:] if k > r)
    print('=====', nm(r), hex(end-r))
    for j, x in enumerate(md.disasm(d[off(r):off(r)+(end-r)], r)):
        if j >= n or x.mnemonic == 'int3':
            break
        s = x.op_str
        if x.mnemonic in ('call', 'jmp') and s.startswith('0x') and not r <= int(s, 16) < end:
            s += ' ; '+nm(int(s, 16))
        print(hex(x.address)[2:], x.mnemonic, s)
