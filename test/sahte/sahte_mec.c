/* Zararsiz sahte surec: Mec.cs'nin bellek okuma/yazmasini oyunsuz dener.
   gcc -O1 -o MirrorsEdgeCatalyst.exe sahte_mec.c -Wl,--disable-dynamicbase,--image-base,0x140000000 -lwinmm
   arg1: ok | bad (vtable'lar yanlis: hicbir sey yazilmamali) | cap (XP sinirda)   arg2: gunluk dosyasi */
#include <windows.h>
#include <stdio.h>
#include <string.h>
typedef unsigned long long Q;
extern char __ImageBase;
static char bss[0x2900000];
#define RVA(x) ((Q) & __ImageBase + (x))
static char *heap;
static size_t used;

static char *al(size_t n) {
    char *p = heap + used;
    used += (n + 63) & ~63ull;
    return p;
}

#define PQ(a) (*(volatile Q *)(a))
#define PF(a) (*(volatile float *)(a))
#define PI(a) (*(volatile int *)(a))

static char *node(unsigned key, int val, Q bad) {
    char *n = al(0x40), *g = al(0x20), *f = al(0x40);
    PQ(n) = key;
    PQ(n + 8) = (Q)g;
    PQ(n + 0x10) = (Q)f;
    PI(n + 0x18) = val;
    PQ(g) = RVA(0x1C8E5D0) + bad;
    PQ(f) = RVA(0x1C8E5C0) + bad;
    *(unsigned *)(f + 0x10) = key;
    return n;
}

int main(int c, char **v) {
    Q bad = c > 1 && !strcmp(v[1], "bad") ? 8 : 0;
    int cap = c > 1 && !strcmp(v[1], "cap");
    FILE *o = c > 2 ? fopen(v[2], "w") : stdout;
    bss[0] = 1;
    if ((Q)&bss > RVA(0x1B00000) || (Q)&bss + sizeof bss < RVA(0x2890000)) {
        fprintf(o, "yerlesim uymadi\n");
        return 1;
    }
    heap = VirtualAlloc(0, 1 << 26, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
    used = 0x1000100;
    char *s = al(0x200), *k = al(0x200), *a = al(0x900), *b[2] = {al(0x100), al(0x100)}, *link = al(0x20),
         *fo = al(0x10), *w1 = al(0x200), *w2 = al(0x400), *w3 = al(0x400);
    PQ(s) = RVA(0x1C40700) + bad;
    PQ(k) = RVA(0x1C3D198) + bad;
    PQ(s + 0x10) = PQ(k + 0x10) = (Q)w1;
    PF(s + 0x20) = PF(k + 0x20) = 80;
    PF(s + 0x24) = PF(k + 0x24) = 100;
    PQ(link) = (Q)fo;
    PQ(link + 8) = RVA(0x27B0CB8) + bad;
    PQ(s + 0x138) = (Q)link;
    PF(fo) = 60;
    PQ(k + 0x80) = (Q)a;
    PQ(a) = RVA(0x1b06770) + bad;
    PQ(a + 0x7A0) = (Q)b[0];
    float p0[3] = {412.5f, 86.25f, -1290.5f};
    memcpy(b[0] + 0x50, p0, 12);
    memcpy(b[1] + 0x50, p0, 12);
    PQ(RVA(0x2577770)) = (Q)w1;
    PQ(w1 + 0x70) = (Q)s;
    PQ(RVA(0x2599728)) = (Q)w2;
    PQ(w2 + 0x10) = (Q)w1;
    PQ(RVA(0x23EA198)) = (Q)w2;
    PQ(w2 + 0x130) = (Q)w3;
    PQ(w3 + 0x198) = (Q)k;
    PQ(RVA(37724960)) = (Q)w3;
    PQ(w3 + 496) = (Q)k;
    char *g = node(0xFB042232, cap ? 29000 : 3400, bad), *u = node(0xE5691AD5, 2100, bad);
    PQ(al(16)) = 0xFB042232; /* tuzak: gecersiz dugum */
    float hs = 80, hk = 80, ff = 60, lp[3];
    memcpy(lp, p0, 12);
    int gx = PI(g + 0x18), cur = 0, wh = 0, wc = 0, wf = 0, wp = 0, wx = 0;
    (void)u;
    DWORD t0 = GetTickCount(), nl = 0;
    timeBeginPeriod(1);
    while (GetTickCount() - t0 < 180000) {
        float x = PF(s + 0x20);
        if (x != hs)
            wh++;
        hs = x > 20 ? x - .5f : x;
        PF(s + 0x20) = hs;
        x = PF(k + 0x20);
        if (x != hk)
            wc++;
        hk = x > 20 ? x - .5f : x;
        PF(k + 0x20) = hk;
        x = PF(fo);
        if (x != ff)
            wf++;
        ff = x > 5 ? x - .5f : x;
        PF(fo) = ff;
        PF(s + 0xF4) = ff;
        float q[3];
        memcpy(q, b[cur] + 0x50, 12);
        if (memcmp(q, lp, 12)) {
            wp++;
            memcpy(lp, q, 12);
        }
        memcpy(b[!cur] + 0x50, q, 12);
        cur = !cur;
        PQ(a + 0x7A0) = (Q)b[cur];
        if (PI(g + 0x18) != gx) {
            wx++;
            gx = PI(g + 0x18);
        }
        if (GetTickCount() >= nl) {
            nl = GetTickCount() + 250;
            fprintf(o,
                    "can %.1f/%.1f focus %.1f konum %.2f %.2f %.2f xp %d | dis yazma: can %d istemci %d focus %d konum "
                    "%d xp %d\n",
                    hs, hk, ff, lp[0], lp[1], lp[2], gx, wh, wc, wf, wp, wx);
            fflush(o);
        }
        Sleep(10);
    }
    return 0;
}
