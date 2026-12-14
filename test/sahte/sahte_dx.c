// Dxmd.cs icin sahte oyun: oyunun bellek dokumunu (araclar/cozumleme/ortak/dokum.py) 0x140000000'a acar, icine sahte oyuncu
// kurar, degerleri yazdirir. gcc -O2 -Wl,--image-base,0x10000000 -o sahte_dx.exe sahte_dx.c ; sahte_dx.exe d.bin [sn]
#include <windows.h>
#include <stdio.h>
typedef unsigned char u8;
typedef unsigned long long u64;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
static u8 P[0x2000], H[512], Dm[512], E[512], I[512], Tr[0x1200], G[256];
static void *arr[2];

int main(int c, char **v) {
    u8 *b = (u8 *)0x140000000ull;
    FILE *f = fopen(v[1], "rb");
    _fseeki64(f, 0, 2);
    size_t n = _ftelli64(f);
    rewind(f);
    if (VirtualAlloc(b, n, 0x3000, 4) != b) {
        puts("yer yok");
        return 1;
    }
    fread(b, 1, n, f);
    fclose(f);
    RD(P, 0, u64) = 0x141c8de08;
    RD(P, 0x1E8, void *) = H;
    RD(P, 0x208, void *) = Dm;
    RD(P, 0x218, void *) = E;
    RD(P, 0x2F0, void *) = Tr;
    RD(P, 0xB28, void *) = I;
    RD(Tr, 0x1158, void *) = G;
    RD(H, 0x44, float) = 40;
    RD(H, 0xF8, float) = 100;
    RD(E, 0x44, float) = 20;
    RD(E, 0x100, float) = 90;
    RD(I, 0x98, int) = 1500;
    RD(G, 0x18, int) = 300;
    RD(G, 0x1C, int) = 2;
    RD(G, 0x30, int) = 5300;
    RD(G, 0x34, int) = 1;
    arr[1] = P;
    RD(b, 0x2f335d0 + 0x30, void *) = arr;
    RD(b, 0x2f335d0 + 0x38, int) = 1;
    puts("hazir");
    fflush(stdout);
    int cv[] = {0x2f1adc0, 0x2f1aaf0, 0x2f1ae10, 0x2f1acd0, 0x2f1ac80, 0x2f1ae60, 0x2f1aaa0, 0x2f1ad70};
    for (int s = c > 2 ? atoi(v[2]) : 20; s > 0; s--) {
        Sleep(1000);
        printf("OYUN can=%g en=%g para=%d px=%d xp=%d/%d dokunulmaz=%d/%d maske=%x ayar=", RD(H, 0x44, float),
               RD(E, 0x44, float), RD(I, 0x98, int), RD(G, 0x1C, int), RD(G, 0x18, int), RD(G, 0x30, int),
               RD(H, 0x64, int), RD(Dm, 0x64, int), RD(H, 0x40, int));
        for (int i = 0; i < 8; i++)
            putchar('0' + b[cv[i]]);
        puts("");
        fflush(stdout);
    }
    return 0;
}
