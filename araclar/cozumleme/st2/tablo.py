# Verilen islev adlarini yerel tabloda bulur, tablonun tamamini ad + adres olarak dokturur
from pe import *


def table(name):
    for s in strs(name):
        for r in refs(s):
            # {ad,kod} ya da {kod,ad} ciftleri
            for d in (8, -8):
                if intext(q(r+d)):
                    a = r
                    while cs(q(a-16)) and intext(q(a-16+d)):
                        a -= 16
                    L = []
                    while cs(q(a)) and intext(q(a+d)):
                        L.append((cs(q(a)), q(a+d)))
                        a += 16
                    yield d, L


if __name__ == '__main__':
    for n in sys.argv[1:]:
        for d, L in table(n):
            print('##', n, 'yon', d, 'adet', len(L))
            print(' '.join(f'{k}:{v:x}' for k, v in L)[:60000 if d == 8 else 300])
