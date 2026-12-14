// Sotr.cs icin sahte oyun: bellek dokumunu 0x140000000'a acar; Lara, bir dusman, bir dokunulmaz dost ve canta kurar,
// degerleri yazdirir. gcc -O2 -Wl,--image-base,0x10000000 -o sahte_sotr.exe sahte_sotr.c ; sahte_sotr.exe d.bin [sn]
#include <windows.h>
#include <stdio.h>
typedef unsigned char u8;
typedef unsigned u32;
typedef unsigned short u16;
typedef unsigned long long u64;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
static u8 *b;
static u8 hc[3][0x600], hd[3][64], iv[3][160], inv[0x500], bank[0x80], pc[0x500], ob[0x11300], pr[0x900];
static void *comp[3][64], *kova[7], *ozet[11];
static u64 nd[5][2], oz[3];

static void slot(int n, int i) {
    u8 *e = b + 0x301d0c0 + i * 288;
    RD(e, 0x110, u64) = (0x77ull << 32) | (u32)i;
    RD(e, 0xD0, int) = 64;
    RD(e, 0xD8, void *) = comp[n];
    comp[n][28] = hc[n];
    RD(hc[n], 0x2A8, void *) = hd[n];
    RD(hc[n], 0x2B0, void *) = iv[n];
    RD(hc[n], 0x2BC, int) = 1000;
    RD(hd[n], 0x28, int) = n ? 800 : 400;
    RD(hd[n], 0x2C, float) = n ? 800 : 400;
}

int main(int c, char **v) {
    b = (u8 *)0x140000000ull;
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
    slot(0, 321);
    slot(1, 4000);
    slot(2, 19999);
    RD(iv[2], 0x28, long long) = -1;
    comp[0][22] = pc;
    comp[0][24] = inv;
    RD(pc, 0x448, u64) = 987654321;
    RD(b, 0x3600a70, void *) = ozet;
    RD(b, 0x3600a80, u64) = 1;
    RD(b, 0x3600a88, u64) = 11;
    oz[1] = 987654321;
    oz[2] = (u64)ob;
    ozet[987654321 % 11] = oz;
    RD(ob, 0x111a8, void *) = pr;
    RD(pr, 0x40, int) = 500;
    RD(pr, 0x4c, int) = 2;
    RD(inv, 0x3A8, void *) = bank;
    RD(bank, 0x28, void *) = kova;
    RD(bank, 0x38, u64) = 5;
    RD(bank, 0x40, u64) = 7;
    u32 K[] = {2288237209u, 516527174u, 2432172444u, 2721477658u, 3720515647u};
    for (int i = 0; i < 5; i++) {
        ((u32 *)nd[i])[2] = K[i];
        ((u16 *)nd[i])[6] = 20;
        nd[i][0] = (u64)kova[K[i] % 7];
        kova[K[i] % 7] = nd[i];
    }
    puts("hazir");
    fflush(stdout);
    for (int s = c > 2 ? atoi(v[2]) : 20, t = 0; s > 0; s--, t++) {
        Sleep(1000);
        if (t == 2) {
            for (int i = 0; i < 5; i++)
                ((u16 *)nd[i])[6] -= 3;
            RD(hd[0], 0x28, int) = 50;
        }
        if (t < 9)
            Sleep(200);
        printf("OYUN can=%d/%g dusman=%d dost=%d dokunulmaz=%lld xp=%d puan=%d canta=", RD(hd[0], 0x28, int),
               RD(hd[0], 0x2C, float), RD(hd[1], 0x28, int), RD(hd[2], 0x28, int), RD(iv[0], 0x28, long long),
               RD(pr, 0x40, int), RD(pr, 0x4c, int));
        for (int i = 0; i < 5; i++)
            printf("%d ", ((u16 *)nd[i])[6]);
        puts("");
        fflush(stdout);
    }
    return 0;
}
