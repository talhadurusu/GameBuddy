// Ortak, kucuk oyun ici modul: GameBuddy'nin buldugu oyun islevlerini oyunun kendi pencere is parcaciginda cagirir.
// Kod yamasi yok, adres yazili degil. Cagrilari Cagri.cs hazirlar; burasi sirayla calistirip donus degerlerini yazar.
#include <windows.h>
#include <stdint.h>
#include <string.h>
typedef uint64_t u64;
typedef uint32_t u32;

typedef struct {
    u64 fn, a[6], ret, xret;
} Cagri; // Cagri.cs ile ayni sira; 72 bayt

typedef struct {
    u32 magic, beat;
    int hazir, adet;
    u32 no, biten;
    u64 burasi;
    u64 bos[4];
    Cagri c[32];
} Is; // veri alani +4096

static HMODULE self;
static UINT msgId;
static WNDPROC oldProc;
static HWND hwnd;
static LONG enBuyuk;
static Is *S;

// ilk dort deger hem tamsayi hem kesirli yazmaclara konur; islev hangisini beklerse onu alir
static void cagir(Cagri *c) {
    u64 r;
    double x;
    __asm__ volatile(
        "movq %%rsp,%%rbx; subq $64,%%rsp; andq $-16,%%rsp; movq 40(%%rsi),%%rax; movq %%rax,32(%%rsp); movq "
        "48(%%rsi),%%rax; movq %%rax,40(%%rsp);"
        "movq 8(%%rsi),%%rcx; movq 16(%%rsi),%%rdx; movq 24(%%rsi),%%r8; movq 32(%%rsi),%%r9; movq %%rcx,%%xmm0; movq "
        "%%rdx,%%xmm1; movq %%r8,%%xmm2; movq %%r9,%%xmm3; call *(%%rsi); movq %%rbx,%%rsp; movsd %%xmm0,%1"
        : "=a"(r), "=m"(x)
        : "S"(c)
        : "rbx", "rcx", "rdx", "r8", "r9", "r10", "r11", "memory", "cc", "xmm0", "xmm1", "xmm2", "xmm3", "xmm4",
          "xmm5");
    c->ret = r;
    memcpy(&c->xret, &x, 8);
}

// tutamac {nesne, sayac*} yardimcilari: zincirdeki cagrilar arasinda kullanilir, oyunun kendi islevi degildir
static u64 birak(u64 *h) {
    LONG *n = (LONG *)h[1];
    if (h[0] && n) {
        LONG v = *n;
        while (v > 1) {
            LONG o = InterlockedCompareExchange(n, v - 1, v);
            if (o == v)
                break;
            v = o;
        }
    }
    h[0] = h[1] = 0;
    return 0;
}

static int iptal;

static u64 kopya(u64 *d, u64 *s) {
    *d = *s;
    return *s;
}

static u64 varsa(u64 *s) {
    if (!*s)
        iptal = 1;
    return *s;
}

static int run(void) {
    if (!S || S->magic != 0x31434247 || S->adet < 1 || S->adet > 32)
        return 0;
    for (int i = 0; i < S->adet; i++) {
        if (S->c[i].fn < 0x10000 || S->c[i].fn > 0x7FFFFFFF0000ull)
            return 2;
    }
    iptal = 0;
    for (int i = 0; i < S->adet && !iptal; i++)
        cagir(&S->c[i]);
    return 1;
}

static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
    static int busy;
    if (m == msgId) {
        if (busy)
            return 0x7A000000;
        busy = 1;
        int r = w == 1 ? run() : 1;
        if (S) {
            S->beat++;
            S->biten = S->no;
        }
        busy = 0;
        return 0x7A000000 + r;
    }
    return CallWindowProcW(oldProc, h, m, w, l);
}

static BOOL CALLBACK ew(HWND h, LPARAM l) {
    DWORD p;
    GetWindowThreadProcessId(h, &p);
    wchar_t c[64];
    RECT q;
    if (p != GetCurrentProcessId() || !IsWindowVisible(h) || GetWindow(h, GW_OWNER))
        return 1;
    GetClassNameW(h, c, 64);
    if (!wcscmp(c, L"ConsoleWindowClass") || !GetWindowRect(h, &q))
        return 1;
    LONG a = (q.right - q.left) * (q.bottom - q.top);
    if (a > enBuyuk) {
        enBuyuk = a;
        hwnd = h;
    }
    return 1;
}

static DWORD WINAPI mainT(void *x) {
    msgId = RegisterWindowMessageW(L"GameBuddy.Cagri.Cmd");
    wchar_t mn[64];
    wsprintfW(mn, L"Local\\GameBuddy.Cagri.%lu", GetCurrentProcessId());
    HANDLE mh = CreateFileMappingW(INVALID_HANDLE_VALUE, 0, PAGE_READWRITE, 0, 16384, mn);
    S = mh ? MapViewOfFile(mh, FILE_MAP_ALL_ACCESS, 0, 0, 16384) : 0;
    if (!S)
        return 0;
    memset(S, 0, 16384);
    S->magic = 0x31434247;
    S->burasi = (u64)S;
    while (!hwnd) {
        EnumWindows(ew, 0);
        Sleep(300);
    }
    ChangeWindowMessageFilterEx(hwnd, msgId, MSGFLT_ALLOW, 0);
    S->bos[0] = (u64)hwnd;
    S->bos[1] = (u64)birak;
    S->bos[2] = (u64)kopya;
    S->bos[3] = (u64)varsa;
    oldProc = (WNDPROC)GetWindowLongPtrW(hwnd, GWLP_WNDPROC);
    SetWindowLongPtrW(hwnd, GWLP_WNDPROC, (LONG_PTR)proc);
    S->hazir = 1;
    return 0;
}

BOOL WINAPI DllMain(HINSTANCE h, DWORD r, LPVOID x) {
    if (r == DLL_PROCESS_ATTACH) {
        self = h;
        DisableThreadLibraryCalls(h);
        CreateThread(0, 0, mainT, 0, 0, 0);
    }
    return TRUE;
}
