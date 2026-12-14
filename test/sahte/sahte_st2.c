// st2.c'yi oyunun gercek exe dosyasiyla sinar: exe yalnizca belege acilir (calistirilmaz, yazilmaz), icine sahte oyuncu
// kurulur. gcc -O2 -o sahte_st2.exe sahte_st2.c -luser32 ; sahte_st2.exe <Stalker2-Win64-Shipping.exe> [pencere suresi
// sn] Ikinci deger verilirse pencere acar ve St2.cs ucdan uca denenebilir. Adresler yalnizca kurulu surume aittir,
// pakette kullanilmaz.
#include <windows.h>
static unsigned char *oyun;
#define OYUN oyun
#define DllMain KullanilmayanMain
#include "../../src/oyunlar/st2/st2.c"
#undef DllMain
#include <stdlib.h>
static __thread char tls[1024];
static int bad;

static void OK(int v, const char *t) {
    printf("%s %s\n", v ? "gecti " : "KALDI ", t);
    if (!v)
        bad++;
}

#define AT(a) (oyun + ((a) - 0x140000000ull))

static void put(u64 a, const void *b, int n) {
    DWORD o;
    VirtualProtect(AT(a), n, PAGE_EXECUTE_READWRITE, &o);
    memcpy(AT(a), b, n);
    VirtualProtect(AT(a), n, o, &o);
}

static void ret(u64 a) {
    put(a, "\xC3", 1);
}

static void jmp(u64 a, void *f) {
    u8 b[12] = {0x48, 0xB8};
    memcpy(b + 2, &f, 8);
    b[10] = 0xFF;
    b[11] = 0xE0;
    put(a, b, 12);
}

// betik motorunun sabit okuyuculari
static void nInt(void *o, u8 *f, int *r) {
    memcpy(r, RD(f, 0x20, u8 *), 4);
    RD(f, 0x20, u8 *) += 4;
}

static void nByte(void *o, u8 *f, u8 *r) {
    *r = *RD(f, 0x20, u8 *)++;
}

static void nStr(void *o, u8 *f, u64 *r) {
    u8 *s = RD(f, 0x20, u8 *);
    int n = (int)strlen((char *)s) + 1;
    wchar_t *w = malloc(n * 2);
    for (int i = 0; i < n; i++)
        w[i] = s[i];
    r[0] = (u64)w;
    ((int *)r)[2] = ((int *)r)[3] = n;
    RD(f, 0x20, u8 *) += n;
}

static wchar_t gSid[64];
static int gUid, gCnt, gRep, gTier, gW = -1, gStop, gDurU;
static float gDur, gSkip, gDurA;
static double gTele[3];
static u8 *iC;
static int agir = 1;

static void fAlloc(void **arr, int n, int x) {
    *arr = malloc(n * 2 + 64);
}

static void fFree(void *p) {
}

static void fItem(void *t, u64 *s, int u, int n, float d) {
    wcscpy(gSid, (wchar_t *)s[0]);
    gUid = u;
    gCnt = n;
    gDur = d;
    if (agir)
        RD(iC, 0x13c, float) += .5f * n;
}

static void fSkip(void *t, float h) {
    gSkip = h;
}

static void fWea(void *t, u8 w) {
    gW = w;
}

static void fStop(void) {
    gStop++;
}

static void fRep(void *t) {
    gRep++;
}

static void fTier(void *a) {
    gTier++;
}

static void fDur(void *t, int u, float a) {
    gDurU = u;
    gDurA = a;
}

static char vt[0x2000];

static void fSet(void *t, double *v) {
    memcpy(gTele, v, 24);
}

static u8 pl[0x1000], inv[0x1000], comp[0x400], root[0x400], cls[64];
static void *sup[4];

int main(int c, char **v) {
    setvbuf(stdout, 0, _IONBF, 0);
    lg = stdout;
    tls[0] = 0;
    oyun = (u8 *)LoadLibraryExA(v[1], 0, DONT_RESOLVE_DLL_REFERENCES);
    if (!oyun) {
        printf("exe acilamadi %lu\n", GetLastError());
        return 1;
    }
    printf("exe %p\n", oyun);
    // 1) cozucu, degismemis exe uzerinde
    DWORD t = GetTickCount();
    sections();
    int r = resolve();
    printf("cozum %lu ms\n", GetTickCount() - t);
    OK(r == 1, "butun temel yerler bulundu");
    for (int i = 0; i < X_N; i++)
        OK(X[i] != 0, XN[i]);
    OK((u8 *)getPlayer == AT(0x142367260) && (u8 *)uidp == AT(0x149eda140) && agents == AT(0x14a2f80c0) &&
           (u8 *)mgr == AT(0x14a2c85e0),
       "oyuncu yerleri elle bulunanla ayni");
    OK(oAgent == 0x650 && oFlag == 0x13c && oHp == 0x148 && oMax == 0x14c && oRad == 0x16c && oHun == 0x17c &&
           oSlp == 0x184 && oInv == 0x678 && oC == 0x1c0 && oMon == 0xd0 && oDirty == 0x138 && oKg == 0x13c &&
           oArm == 0x268 && oBl == 0x158,
       "alan yerleri elle bulunanla ayni");
    if (!r)
        return 1;
    // 2) sahte oyuncu. Oyunun olay/bellek islevleri ve dunya isteyen govdeler yerine kayit tutan islevler
    put(0x149f0637c, "\0\0\0\0", 4);
    void **G = (void **)AT(0x14a0d2d60);
    DWORD o;
    VirtualProtect(G, 2048, PAGE_READWRITE, &o);
    G[0x1D] = nInt;
    G[0x1E] = nInt;
    G[0x24] = nByte;
    G[0x1F] = nStr;
    ret(0x1405384f0);
    ret(0x14053adf8);
    ret(0x1400fd104);
    jmp(0x141fed782, fAlloc);
    jmp(0x141fedb86, fFree);
    jmp(0x147cad7f0, memcpy);
    jmp(0x146bc48a0, fItem);
    jmp(0x146bbeeb2, fSkip);
    jmp(0x146bbed4e, fWea);
    jmp(0x146bc852e, fStop);
    jmp(0x146bbc738, fRep);
    jmp(0x140c5ca38, fTier);
    jmp(0x146bc4670, fDur);
    static u8 tlsSahte[0x400];
    void **slot = *(void ***)((u8 *)NtCurrentTeb() + 0x58);
    static void *ys[8];
    memcpy(ys, slot, 8);
    (void)tlsSahte; // TLS blogunun +0xe8'i sifir olmali

    static struct {
        void *o;
        int f, cl, s;
        int pad;
    } gobj[8];

    static void *chunk[4];
    chunk[0] = gobj;
    u32 U = 0x30000005;
    uid = U;
    RD(AT(0x14a0d4990), 0, void *) = chunk;
    RD(AT(0x14a0d49a4), 0, int) = 8;
    gobj[3].o = pl;
    RD(&gobj[3], 0x10, int) = 77;
    u8 *a = agents + 0x10 + 5 * 0x700;
    *mgr = root;
    *uidp = U;
    RD(a, 0x10, u32) = U;
    RD(a, 0x50, int) = 3;
    RD(a, 0x54, int) = 77;
    RD(a, oInv, u8 *) = inv;
    RD(a, oHp, float) = 60;
    RD(a, oMax, float) = 100;
    RD(a, O_SPEED, float) = 1;
    RD(a, oRad, float) = 30;
    RD(a, oHun, float) = 40;
    RD(a, oSlp, float) = 20;
    RD(a, oBl, float) = 3;
    RD(a, oFlag, u8) = 1;
    iC = comp;
    RD(inv, oC, u8 *) = comp;
    RD(inv, oArm, u32) = 0x40001234;
    RD(comp, oMon, int) = 1500;
    RD(comp, oKg, float) = 42.5f;
    RD(comp, 0x68, int) = -9;
    RD(pl, 0, void *) = vt;
    RD(pl, 0x10, void *) = cls;
    RD(pl, 0x1c0, void *) = root;
    RD(pl, oAgent, u8 *) = a;
    RD(vt, 0x618, void *) = fSet;
    RD(vt, 0xcb8, void *) = fFree;
    RD(root, 0x1f0, double) = 1234.5;
    RD(root, 0x1f8, double) = -8765;
    RD(root, 0x200, double) = 321;
    static u8 scls[128];
    RD(AT(0x14a2e07e0), 0, void *) = scls;
    RD(scls, 0x38, int) = 0;
    sup[0] = scls + 0x30;
    RD(cls, 0x38, int) = 0;
    RD(cls, 0x30, void *) = sup;
    static u8 mem[4096];
    if (c < 3)
        S = (State *)mem;
    OK(getPlayer(*mgr) == pl, "oyunun kendi oyuncu islevi sahte oyuncuyu dondurdu");
    if (c > 2) {
        SetEnvironmentVariableA("x", "1");
        self = GetModuleHandleW(0);
        WNDCLASSW w = {.lpfnWndProc = DefWindowProcW, .lpszClassName = L"UnrealWindow", .hInstance = self};
        RegisterClassW(&w);
        CreateWindowExW(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, L"UnrealWindow", L"sinama", WS_POPUP | WS_VISIBLE, -3000,
                        -3000, 50, 50, 0, 0, self, 0);
        for (int i = 0; i < X_N; i++)
            X[i] = 0;
        getPlayer = 0;
        uidp = 0;
        agents = 0;
        CreateThread(0, 0, mainT, 0, 0, 0);
        DWORD e = GetTickCount() + atoi(v[2]) * 1000;
        MSG m;
        while (GetTickCount() < e) {
            while (PeekMessageW(&m, 0, 0, 0, 1))
                DispatchMessageW(&m);
            Sleep(5);
        }
        return 0;
    }
    resolved = 1;
    S->speed = 100;
    tick();
    OK(!S->ready && cmd(1, 500) == 0, "kayit yerlesmeden komut yok");
    Sleep(3100);
    tick();
    OK(S->ready && S->money == 1500 && S->hp == 60 && S->can == 0x17FFF, "baglandi, degerler okundu");
    printf("can=%x\n", S->can);
    OK(cmd(1, 5000) == 1 && S->money == 6500, "para +5000");
    OK(cmd(1, -500) == 1 && S->money == 6000, "para -500");
    OK(cmd(1, 0) == 0, "0 para reddedildi");
    strcpy((char *)S + 2048, "GunAK74_ST");
    OK(cmd(2, 3) == 1 && !wcscmp(gSid, L"GunAK74_ST") && gUid == (int)U && gCnt == 3 && gDur == 1,
       "esya komutu dogru degerlerle gitti");
    agir = 0;
    OK(cmd(2, 1) == 2, "agirlik degismeyince 2 doner");
    agir = 1;
    strcpy((char *)S + 2048, "a;b c");
    OK(cmd(2, 1) == 0, "bozuk kod reddedildi");
    OK(cmd(3, 6) == 1 && gSkip == 6, "6 saat");
    OK(cmd(3, 30) == 0, "30 saat reddedildi");
    OK(cmd(4, 5) == 1 && gW == 5, "hava");
    OK(cmd(4, 7) == 0, "emisyon havasi reddedildi");
    OK(cmd(5, 0) == 1 && gStop == 1, "emisyon durdur");
    OK(cmd(8, 0) == 0, "konum yokken donus yok");
    OK(cmd(7, 0) == 1 && S->pos && pos[0] == 1234.5, "konum kaydi");
    OK(cmd(8, 0) == 1 && fabs(gTele[0] - 1234.5) < .01 && gTele[1] == -8765 && gTele[2] == 341, "konuma donus");
    OK(cmd(9, 150) == 1 && RD(a, O_SPEED, float) == 1.5f, "hiz 1.5");
    RD(a, O_SPEED, float) = 1;
    tick();
    OK(RD(a, O_SPEED, float) == 1.5f, "hiz korunuyor");
    OK(cmd(6, 0) == 1 && S->hp == 100 && S->rad == 0 && S->hun == 0 && S->bleed == 0, "iyilestir");
    RD(a, oFlag, u8) = 0;
    for (int i = 0; i < T_COUNT; i++)
        OK(cmd(20 + i, 1) == 1, "anahtar ac");
    OK(RD(a, oFlag, u8) == 0x1F, "oyun bayraklari 1F");
    RD(a, oHp, float) = 12;
    RD(a, oRad, float) = 9;
    RD(a, oHun, float) = 9;
    RD(a, oBl, float) = 2;
    RD(comp, oKg, float) = 80;
    for (int i = 0; i < 20; i++)
        tick();
    OK(S->hp == 100 && S->rad == 0 && S->hun == 0 && S->bleed == 0 && S->kg == 0 && gTier > 0, "surekli korunanlar");
    OK(gRep > 0 && gDurU == 0x40001234 && gDurA < -1000, "onarim");
    OK(cmd(20, 0) == 1 && RD(a, oFlag, u8) == 0x1D, "olumsuzluk kapandi, otekiler duruyor");
    OK(cmd(40, 0) == 1 && RD(a, oFlag, u8) == 0 && RD(a, O_SPEED, float) == 1 && RD(comp, oDirty, u8) == 1,
       "hepsi kapandi");
    *uidp = -1;
    tick();
    OK(!S->ready && cmd(1, 5) == 0, "menude komut yok");
    printf(bad ? "SORUN %d\n" : "TAMAM\n", bad);
    return bad;
}
