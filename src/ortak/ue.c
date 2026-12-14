// Unreal oyunlari icin ortak, kucuk oyun ici modul: GameBuddy'nin sectigi oyun islevini oyunun kendi is parcaciginda
// cagirir (ProcessEvent). Kod yamasi yok, adres yazili degil. Hangi islevin cagrilacagini ve degerleri Ue.cs hazirlar;
// burasi yalnizca nesnenin hala yasadigina bakar ve cagirir.
#include <windows.h>
#include <stdint.h>
#include <string.h>
typedef uint64_t u64;
typedef uint32_t u32;

typedef struct {
    u32 magic, beat;
    int hazir, sonuc;
    u64 obj, islev;
    u64 oge;
    int vidx, boy;
    u32 no, biten;
} Is; // Ue.cs ile ayni sira; degerler +128'de

static HMODULE self;
static UINT msgId;
static WNDPROC oldProc;
static HWND hwnd;
static Is *S;
typedef void (*PE)(void *, void *, void *);

static int okp(u64 v) {
    return v > 0x10000 && v < 0x7FFFFFFF0000ull && !(v & 7);
}

static int run(void) {
    static __attribute__((aligned(16))) unsigned char b[4096];
    if (!S || S->magic != 0x31554247 || S->boy < 0 || S->boy > 1920 || S->vidx < 0x30 || S->vidx > 0x70 ||
        !okp(S->obj) || !okp(S->islev) || !okp(S->oge))
        return 0;
    int yeni = *(u64 *)S->oge != S->obj; /* UE 5.7: once bayraklar, sonra nesne */
    if (((u64 *)S->oge)[yeni] != S->obj || (((u32 *)S->oge)[yeni ? 1 : 2] & 0x30000000))
        return 2; // nesne silinmis ya da siliniyor
    memset(b, 0, sizeof b);
    memcpy(b, (char *)S + 128, S->boy);
    (*(PE **)S->obj)[S->vidx]((void *)S->obj, (void *)S->islev, b);
    memcpy((char *)S + 128, b, S->boy);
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
    if (p != GetCurrentProcessId() || !IsWindowVisible(h))
        return 1;
    GetClassNameW(h, c, 64);
    if (wcscmp(c, L"UnrealWindow"))
        return 1;
    hwnd = h;
    return 0;
}

static DWORD WINAPI mainT(void *x) {
    msgId = RegisterWindowMessageW(L"GameBuddy.Ue.Cmd");
    wchar_t mn[64];
    wsprintfW(mn, L"Local\\GameBuddy.Ue.%lu", GetCurrentProcessId());
    HANDLE mh = CreateFileMappingW(INVALID_HANDLE_VALUE, 0, PAGE_READWRITE, 0, 4096, mn);
    S = mh ? MapViewOfFile(mh, FILE_MAP_ALL_ACCESS, 0, 0, 4096) : 0;
    if (!S)
        return 0;
    memset(S, 0, 4096);
    S->magic = 0x31554247;
    while (!hwnd) {
        EnumWindows(ew, 0);
        Sleep(300);
    }
    ChangeWindowMessageFilterEx(hwnd, msgId, MSGFLT_ALLOW, 0);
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
