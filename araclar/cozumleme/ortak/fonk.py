# fonk.py <dokum.bin> adres... : adresi iceren islevin kodunu gosterir (.pdata'dan sinirlar)
import sys, struct
from capstone import *
D = open(sys.argv[1], 'rb').read()
MD = Cs(CS_ARCH_X86, CS_MODE_64)
MD.skipdata = True
pe = struct.unpack_from('<I', D, 60)[0]
n = struct.unpack_from('<H', D, pe+6)[0]
o = pe+24+struct.unpack_from('<H', D, pe+20)[0]
for i in range(n):
    if D[o+40*i:o+40*i+6] == b'.pdata':
        sz, va = struct.unpack_from('<II', D, o+40*i+8)
import numpy as np
F = np.frombuffer(D[va:va+sz//12*12], '<u4').reshape(-1, 3)
st = F[:, 0]


def func(a):
    i = int(np.searchsorted(st, a, 'right'))-1
    return int(F[i, 0]), int(F[i, 1])


def dis(a, b, m=None):
    for i in MD.disasm(D[a:b], a):
        print('%s%x %s %s'%('=>' if i.address == m else '  ', i.address, i.mnemonic, i.op_str))


if __name__ == '__main__':
    for x in sys.argv[2:]:
        if ':' in x:
            a, k = x.split(':')
            a = int(a, 16)
            dis(a, a+int(k))
            print('---')
            continue
        a = int(x, 16)
        f = func(a)
        print('## islev %x-%x'%f)
        s = max(f[0], a-70)
        while s > f[0]:  # hizala
            L = list(MD.disasm(D[f[0]:a], f[0]))
            s = L[-min(len(L), 12)].address
            break
        dis(s, min(a+70, f[1]), a)
