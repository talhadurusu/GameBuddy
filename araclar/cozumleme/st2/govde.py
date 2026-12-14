# her yerel islevin sarmalayicisindan asil govdeyi bulur; govdesi bos olanlari (yayin surumunde silinmis) ayirir
from tablo import *
import bisect, json
pd = sec('.pdata')
FN = [struct.unpack_from('<III', D, pd[3]+i*12) for i in range(pd[2]//12)]
ST = [x[0] for x in FN]


def size(a):
    i = bisect.bisect_right(ST, a-B)-1
    return FN[i][1]-FN[i][0] if i >= 0 and FN[i][0] == a-B else 0


def body(a):
    L = dis(a, 140).split('\n')
    c = []
    for l in L:
        m = re.match(r'\w+ (call|jmp) 0x([0-9a-f]+)$', l)
        if m:
            c.append((m[1], int(m[2], 16)))
        if 'ret' in l or 'int3' in l:
            break
    if c and c[-1][0] == 'jmp' and len(c) == 1:
        return c[0][1]
    c = [x for k, x in c if k == 'call' and x not in (0x14275db10, 0x142296b46, 0x141fed782, 0x147cad7f0, 0x141fedb86)]
    return c[-1] if c else 0


if __name__ == '__main__':
    al = {}
    for w in 'XAddMoneyToPlayer XModifyStamina XSkipTimeHours XRepairCurrentWeapon XForceWeather XNeedsSetNeedsValue XStartSleep XSetFov XCallQuickSave XStartEmission XTeleportToPlacesOfInterest XListPlayerCurrentEffects'.split():
        for d, L in table(w):
            if d == 8 and 0x1457be666 <= min(v for _, v in L):
                al.update(L)
    for k, v in al.items():
        b = body(v)
        print(k, hex(v), hex(b), size(b))
