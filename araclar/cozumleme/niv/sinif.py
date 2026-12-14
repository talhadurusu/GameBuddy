import re, sys
# sinif adi [suzgec]: dump.cs'ten sinifi basar
L = open(__file__.replace('\\', '/').rsplit('/', 1)[0]+'/dump.cs', encoding='utf-8', errors='replace').read().split('\n')
for a in sys.argv[1:]:
    n, _, f = a.partition('/')
    on = False
    k = 0
    for i, l in enumerate(L):
        if re.search(r'\b(class|struct|interface|enum)\s+([\w.`]+[.\/+])?'+re.escape(n)+r'(`\d)?(\s|:|$|\{)', l):
            on = True
            k = 0
            print('###', i, l)
            continue
        if on:
            if re.search(r'\b(class|struct|interface|enum)\s+[\w.`<>]+', l) and not l.startswith((' ', '\t')) or l.startswith('}'):
                on = False
                continue
            if not f or re.search(f, l, re.I):
                k += 1
                if k < 140:
                    print(l[:230])
