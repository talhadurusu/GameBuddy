// Ctrl.cs icin sahte oyun: 0x140000000'a kucuk bir exe basligi ve dunya kurar (oyuncu, 2 dusman, 1 dost, 3 para),
// degerleri yazdirir. gcc -O2 -Wl,--image-base,0x10000000 -o sahte_ctrl.exe sahte_ctrl.c
#include <windows.h>
#include <stdio.h>
#include <string.h>
typedef unsigned char u8;
typedef unsigned u32;
typedef unsigned short u16;
typedef unsigned long long u64;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))

static u32 fnv(const char *s) {
    u32 h = 0x811C9DC5;
    while (*s)
        h = (h ^ (u8)*s++) * 0x1000193;
    return h;
}

static u8 W[0x60000];
static void *kok[2];
static u32 oa[60];
static void *ov[60];
static u8 ark[3][0x1000], para[0x80], olgu[0x80], pc[32], ps[16 * 0x118], oc[160], os[128 * 0x50];
static u32 hh[3][6], oo[3][6];

static DWORD WINAPI pen(void *x) {
    CreateWindowExA(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, "STATIC", "sahte", WS_POPUP | WS_VISIBLE, -3000, -3000, 400,
                    300, 0, 0, 0, 0);
    MSG m;
    while (GetMessageA(&m, 0, 0, 0))
        DispatchMessageA(&m);
    return 0;
}

static int cmp(const void *a, const void *b) {
    u32 x = *(u32 *)a, y = *(u32 *)b;
    return x < y ? -1 : x > y;
}

static void tur(int i, int a, int n, int k, const char **ad, const u32 *yer) {
    for (int q = 0; q < k; q++) {
        hh[i][q] = fnv(ad[q]);
        oo[i][q] = yer[q];
    }
    RD(W, 0x50 + a * 8, void *) = ark[i];
    RD(W, 0x10448 + a * 4, int) = n;
    RD(W, 0x18440 + a * 32 + 16, void *) = hh[i];
    RD(W, 0x18440 + a * 32 + 24, void *) = oo[i];
    RD(W, 0x18440 + a * 32 + 36, int) = k;
}

static u8 *olg(u64 a, u64 b, double v) {
    unsigned __int128 m = (unsigned __int128)(a ^ b) * 0xDE5FB9D2630458E9ull;
    u64 h = (u64)(m >> 64) + (u64)m, g = (h >> 7) & 127;
    while (oc[g] < 0x80)
        g = (g + 1) & 127;
    oc[g] = h & 127;
    if (g < 32)
        oc[128 + g] = oc[g];
    u8 *y = os + g * 0x50;
    RD(y, 0, u64) = a;
    RD(y, 8, u64) = b;
    RD(y, 0x28, double) = v;
    y[0x30] = 1;
    return y;
}

int main(int c, char **v) {
    u8 *b = VirtualAlloc((void *)0x140000000ull, 0x10000, 0x3000, 0x40);
    if (!b) {
        puts("yer yok");
        return 1;
    }
    RD(b, 0, u16) = 0x5A4D;
    RD(b, 60, int) = 0x80;
    RD(b, 0x80, u32) = 0x4550;
    RD(b, 0x86, u16) = 1;
    RD(b, 0x94, u16) = 0xF0;
    memcpy(b + 0x188, ".text", 5);
    RD(b, 0x190, u32) = 0x1000;
    RD(b, 0x194, u32) = 0x1000;
    RD(b, 0x5000, void *) = kok;
    kok[1] = W;
    for (int i = 0; i < 8; i++) {
        u8 *k = b + 0x1100 + i * 64;
        k[0] = 0x48;
        k[1] = 0x8B;
        k[2] = 5;
        RD(k, 3, int) = 0x5000 - (int)(k + 7 - b);
        memcpy(k + 7, "\x4C\x8B\x50\x08\x44\x8B\x8A\xB8\x85\x05\x00", 11);
    }
    for (int i = 0; i < 58; i++)
        oa[i] = 1000 + i * 70000000u;
    u32 hp = fnv("heron::currency_database::env::CurrencyDatabase"), ho = fnv("heron::world_state::env::Database");
    oa[58] = hp;
    oa[59] = ho;
    qsort(oa, 60, 4, cmp);
    for (int i = 0; i < 60; i++)
        ov[i] = oa[i] == hp ? (void *)para : oa[i] == ho ? (void *)olgu : 0;
    RD(W, 0x585B0, void *) = oa;
    RD(W, 0x585B8, u32) = 60;
    RD(W, 0x585C0, void *) = ov;
    const char *O[] = {"heron::faction_tag::component::Player", "heron::health::component::Health",
                       "heron::health::component::HealthFlags", "heron::resourcing::component::ResourcingData",
                       "heron::player_progression::component::PlayerProgression"};
    u32 oy[] = {8, 64, 128, 256, 1200};
    tur(0, 77, 1, 5, O, oy);
    const char *D[] = {"heron::faction_tag::component::NPCEnemy", "heron::health::component::Health"};
    u32 dy[] = {8, 64};
    tur(1, 400, 2, 2, D, dy);
    const char *F[] = {"heron::faction_tag::component::NPCFriendly", "heron::health::component::Health"};
    tur(2, 4097, 1, 2, F, dy);
    float *pl = (float *)(ark[0] + 64);
    pl[0] = 180;
    ((int *)pl)[1] = 420;
    float *r = (float *)(ark[0] + 256);
    r[2] = 100;
    r[3] = 40;
    r[134] = 50;
    r[135] = 5;
    RD(ark[0], 1200, int) = 14;
    float *d1 = (float *)(ark[1] + 64), *d2 = d1 + 16, *f = (float *)(ark[2] + 64);
    d1[0] = d2[0] = f[0] = 300;
    ((int *)d1)[1] = ((int *)d2)[1] = ((int *)f)[1] = 300;
    memset(oc, 0x80, 160);
    memset(pc, 0x80, 32);
    RD(olgu, 0x18, void *) = oc;
    RD(olgu, 0x20, void *) = os;
    RD(olgu, 0x30, u64) = 127;
    RD(para, 0, void *) = pc;
    RD(para, 8, void *) = ps;
    RD(para, 0x18, u64) = 15;
    u8 *q[3];
    double m[] = {250, 0, 990};
    int mx[] = {0, 0, 1000};
    for (int i = 0; i < 60; i++)
        olg(i * 77777ull, i * 31337ull + 5, i);
    for (int i = 0; i < 3; i++) {
        u64 a = 0x1234567890ull * (i + 3), e = 0xABCDEF0123ull * (i + 9);
        q[i] = olg(a, e, m[i]);
        int s = i * 5;
        pc[s] = 7;
        RD(ps, s * 0x118, u32) = i + 1;
        RD(ps, s * 0x118 + 8, u64) = a;
        RD(ps, s * 0x118 + 16, u64) = e;
        RD(ps, s * 0x118 + 0x1C, int) = mx[i];
    }
    CreateThread(0, 0, pen, 0, 0, 0);
    puts("hazir");
    fflush(stdout);
    for (int s = c > 2 ? atoi(v[2]) : 20, t = 0; s > 0; s--, t++) {
        Sleep(1000);
        if (t == 2) {
            pl[0] = 90;
            r[3] = 3;
        }
        printf("OYUN can %.0f enerji %.0f ulti %.0f bayrak %d | dusman %.0f %.0f dost %.0f | para %.0f %.0f %.0f\n",
               pl[0], r[3], r[135], RD(ark[0], 130, u16), d1[0], d2[0], f[0], RD(q[0], 0x28, double),
               RD(q[1], 0x28, double), RD(q[2], 0x28, double));
        fflush(stdout);
    }
    return 0;
}
