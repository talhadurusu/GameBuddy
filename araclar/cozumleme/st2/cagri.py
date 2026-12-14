# bir islevi cagiran yerler: python cagri.py <adres...>
from pe import *
import numpy as np, bisect
t = np.frombuffer(D[T[3]:T[3]+T[4]], dtype=np.uint8)
base = B+T[1]
pd = sec('.pdata')
S0 = sorted(struct.unpack_from('<I', D, pd[3]+i*12)[0] for i in range(pd[2]//12))


def fn(a):
    return B+S0[bisect.bisect_right(S0, a-B)-1]


i8 = np.where((t[:-5] == 0xe8)|(t[:-5] == 0xe9))[0]
rel = t[i8+1].astype(np.int64)|t[i8+2].astype(np.int64)<<8|t[i8+3].astype(np.int64)<<16|t[i8+4].astype(np.int64)<<24
rel = np.where(rel >= 1<<31, rel-(1<<32), rel)
tgt = i8+5+rel+base


def callers(x):
    return [int(a)+base for a in i8[tgt == x]]


if __name__ == '__main__':
    for x in sys.argv[1:]:
        x = int(x, 16)
        print('#', hex(x), [(hex(a), hex(fn(a))) for a in callers(x)][:30])
