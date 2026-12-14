import struct, sys, re, bisect
# xref.py RVA...: GameAssembly icinde bu fonksiyonu cagiranlar; "exports": dis aciklar; "jmp"
F = 'T:/SteamLibrary/steamapps/common/Nivalis Nights/GameAssembly.dll'
d = open(F, 'rb').read()
pe = struct.unpack_from('<I', d, 0x3c)[0]
ns = struct.unpack_from('<H', d, pe+6)[0]
os_ = struct.unpack_from('<H', d, pe+20)[0]
S = []
for i in range(ns):
    o = pe+24+os_+i*40
    S.append((d[o:o+8].rstrip(b'\0').decode(),)+struct.unpack_from('<IIII', d, o+8))
off = lambda r: next(r-v+p for n, vs, v, rs, p in S if v <= r < v+max(vs, rs))
if sys.argv[1] == 'exports':
    er = struct.unpack_from('<I', d, pe+24+112)[0]
    o = off(er)
    n = struct.unpack_from('<I', d, o+24)[0]
    names = off(struct.unpack_from('<I', d, o+32)[0])
    out = []
    for i in range(n):
        a = off(struct.unpack_from('<I', d, names+i*4)[0])
        out.append(d[a:d.index(b'\0', a)].decode())
    print(len(out), [x for x in out if re.search(sys.argv[2], x)])
    sys.exit()
L = open(__file__.replace('\\', '/').rsplit('/', 1)[0]+'/dump.cs', encoding='utf-8', errors='replace').read().split('\n')
M = []
c = ''
for l in L:
    if re.match(r'(class|struct|enum|interface) ', l):
        c = l.split(' :')[0][6:]
    m = re.match(r'\s+(.*\)) // ([0-9A-F]{4,})$', l)
    if m:
        M.append((int(m[2], 16), c+' :: '+m[1]))
M.sort()
K = [m[0] for m in M]
nm = lambda r:(lambda i:f'{M[i][1]} +{r-K[i]:X}')(bisect.bisect_right(K, r)-1)
T = [int(x, 16) for x in sys.argv[1:]]
for n, vs, v, rs, p in S:
    if 'text' not in n and 'il2cpp' not in n:
        continue
    b = d[p:p+rs]
    for op in (b'\xe8', b'\xe9'):
        i = b.find(op)
        while i >= 0 and i+5 <= len(b):
            t = v+i+5+struct.unpack_from('<i', b, i+1)[0]
            if t in T:
                print(hex(t), op.hex(), hex(v+i), nm(v+i))
            i = b.find(op, i+1)
