// Nivalis icin sahte oyun: GameAssembly.dll'in il2cpp_* islevlerini ve siniflari taklit eder, niv.dll'i gercek
// pencereyle sinar. gcc -shared -DDLL -o GameAssembly.dll sahte_niv.c ; gcc -o sahte_niv.exe sahte_niv.c -luser32 ;
// sahte_niv.exe <niv.dll> [bekle]
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
typedef uint8_t u8;
typedef uint32_t u32;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
#ifdef DLL
#define EX __declspec(dllexport)
typedef struct Cls Cls;

typedef struct {
    void *ptr, *inv;
    Cls *c;
    const char *n;
    int argc, id;
} Met;

typedef struct {
    const char *n;
    int off;
    Cls *c;
} Fld;

struct Cls {
    const char *ns, *n;
    Cls *par;
    u8 *st;
    Met m[8];
    Fld f[10];
};

enum {
    PM,
    SLEEP,
    CURF,
    SKILL,
    INSP,
    TIME,
    GREEN,
    BOAT,
    MEAL,
    FISH,
    PCHR,
    PCTRL,
    INV,
    STATE,
    STAT,
    BCTRL,
    PLAYER,
    IVAR,
    S0,
    S1,
    S2,
    S3,
    S4,
    S5,
    S6,
    EXC,
    N
};

static Cls C[N] = {{"Nivalis", "PlayerManager"},
                   {"Nivalis", "SleepManager"},
                   {"Nivalis", "CurfewManager"},
                   {"Nivalis.SkillSystem", "SkillLevelController"},
                   {"Nivalis.CookingSystem.InspirationPoints", "InspirationPointsManager"},
                   {"Nivalis", "TimeOfDayManager"},
                   {"Nivalis", "GreenhouseManager"},
                   {"Nivalis.Boat", "BoatGhost"},
                   {"Nivalis.CraftingSystem", "MealDatabase"},
                   {"Nivalis.Fishing", "FishingManager"},
                   {"Nivalis", "PlayerCharacter"},
                   {"Nivalis", "PlayerCharacterController"},
                   {"Nivalis.InventorySystem", "PlayerInventory"},
                   {"Nivalis", "PlayerState"},
                   {"Nivalis", "PlayerStat"},
                   {"Nivalis.Boat", "BoatController"},
                   {"", "Player"},
                   {"", "IntegerVariable"},
                   {"", "CookingSkillLevels"},
                   {"", "BarterSkillLevels"},
                   {"", "BoatSkillLevels"},
                   {"", "FarmingSkillLevels"},
                   {"", "FishingSkillLevels"},
                   {"", "ManagementSkillLevels"},
                   {"", "SocialSkillLevels"},
                   {"System", "NullReferenceException"}};
static Cls base[N];
static u8 stat_[N][256], obj[N][1024];
static u8 arr[256];
static float energy = .4f;
static int insp = 7, locks;
static float xp[7];
EX int g_ready = 1, g_recipes, g_fish, g_furn, g_throw, g_ff;
#define OB(i) ((void *)obj[i])
static u8 box[8][64];
static int bx;

static void *mk(const void *v, int n) {
    u8 *b = box[bx++ & 7];
    memcpy(b + 0x10, v, n);
    return b;
}

static void M(int c, const char *n, int a, int id) {
    int i = 0;
    while (C[c].m[i].n)
        i++;
    C[c].m[i] = (Met){C, C, &C[c], n, a, id};
}

static void F(int c, const char *n, int o) {
    int i = 0;
    while (C[c].f[i].n)
        i++;
    C[c].f[i] = (Fld){n, o, &C[c]};
}

static void S(int c) {
    base[c] = (Cls){"Nivalis", "Singleton`1", 0, stat_[c]};
    base[c].f[0] = (Fld){"_instance", 8, &base[c]};
    C[c].par = &base[c];
    RD(stat_[c], 8, void *) = OB(c);
}

static void init(void) {
    static int d;
    if (d)
        return;
    d = 1;
    for (int i = 0; i < N; i++) {
        C[i].st = 0;
        RD(obj[i], 0, void *) = &C[i];
        RD(obj[i], 0x10, void *) = obj[i];
    }
    S(PM);
    S(SLEEP);
    S(CURF);
    S(SKILL);
    S(INSP);
    S(TIME);
    S(FISH);
    static u8 ts[256], gs[256], ms[256];
    C[TIME].st = ts;
    C[GREEN].st = gs;
    C[MEAL].st = ms;
    RD(ts, 0x3C, int) = 21;
    RD(ts, 0x44, int) = 5;
    RD(ts, 0x48, int) = 34;
    RD(ms, 8, void *) = OB(MEAL);
    F(TIME, "GameplayGameDay", 0x48);
    F(TIME, "ClockHour", 0x3C);
    F(TIME, "ClockMinute", 0x44);
    F(TIME, "<IsFastForwarding>k__BackingField", 0x18);
    F(TIME, "_internalIsPaused", 0x58);
    F(GREEN, "debugSpeedUp", 8);
    F(MEAL, "<Instance>k__BackingField", 8);
    F(PM, "_localPlayer", 0x18);
    F(PLAYER, "_state", 0x50);
    F(PLAYER, "_character", 0x58);
    F(PLAYER, "inventory", 0x78);
    F(PLAYER, "rank", 0x94);
    F(INV, "_money", 0x38);
    F(SLEEP, "energyStat", 0x18);
    F(CURF, "energyStat", 0x70);
    F(CURF, "_awarness", 0xB0);
    F(STAT, "valueRange", 0x20);
    F(SKILL, "_allSkills", 0x20);
    F(INSP, "inspPoints", 0x18);
    F(PCHR, "_controller", 0x80);
    F(PCHR, "_isInitialized", 0xE8);
    F(PCTRL, "defaultMoveSpeed", 0xA4);
    F(PCTRL, "sprintSpeed", 0xA8);
    F(BOAT, "fuel", 0xC4);
    M(INV, "ReceiveMoney", 1, 1);
    M(INV, "set_Money", 1, 2);
    M(INV, "AddAllFurniture", 0, 3);
    M(STATE, "GetStatValue", 1, 4);
    M(STATE, "SetStat", 2, 5);
    M(SKILL, "AddExperience", 3, 6);
    M(SKILL, "AddExperience", 2, 99);
    M(SKILL, "GetPlayerSkillExperience", 1, 7);
    M(INSP, "AwardPoints", 2, 8);
    M(TIME, "Dev_Pause", 0, 9);
    M(TIME, "Dev_UnPause", 0, 10);
    M(TIME, "Dev_FastForward", 1, 11);
    M(BOAT, "FindBoat", 0, 12);
    M(BOAT, "set_Fuel", 1, 13);
    M(PCHR, "get_DrivenBoat", 0, 14);
    M(BCTRL, "get_FuelCapacity", 0, 15);
    M(MEAL, "DiscoverAllRecipes", 0, 16);
    M(FISH, "UnlockAllFish", 0, 17);
    M(PLAYER, "get_Id", 0, 18);
    M(IVAR, "get_Value", 0, 19);
    RD(obj[PLAYER], 0x10, int) = 0;
    RD(obj[PM], 0x18, void *) = OB(PLAYER);
    RD(obj[PLAYER], 0x50, void *) = OB(STATE);
    RD(obj[PLAYER], 0x58, void *) = OB(PCHR);
    RD(obj[PLAYER], 0x78, void *) = OB(INV);
    RD(obj[PLAYER], 0x94, int) = 3;
    RD(obj[INV], 0x38, int) = 123450;
    RD(obj[SLEEP], 0x18, void *) = OB(STAT);
    RD(obj[STAT], 0x24, float) = 1;
    RD(obj[SKILL], 0x20, void *) = arr;
    RD(obj[INSP], 0x18, void *) = OB(IVAR);
    RD(obj[PCHR], 0x80, void *) = OB(PCTRL);
    RD(obj[PCHR], 0xE8, u8) = 1;
    RD(obj[PCTRL], 0xA4, float) = 3;
    RD(obj[PCTRL], 0xA8, float) = 6;
    RD(obj[BOAT], 0xC4, float) = 10;
    RD(arr, 0x18, u32) = 7;
    for (int i = 0; i < 7; i++)
        RD(arr, 0x20 + i * 8, void *) = OB(S0 + i);
}

EX void *fake_obj(int i) {
    init();
    return OB(i);
}

EX void *fake_static(int i) {
    init();
    return C[i].st;
}

EX float *fake_energy(void) {
    return &energy;
}

EX void *il2cpp_domain_get(void) {
    init();
    return C;
}

EX void *il2cpp_thread_current(void) {
    return C;
}

EX void **il2cpp_domain_get_assemblies(void *d, size_t *n) {
    static void *a[2] = {"mscorlib.dll", "Assembly-CSharp.dll"};
    *n = 2;
    return a;
}

EX void *il2cpp_assembly_get_image(void *a) {
    return a;
}

EX const char *il2cpp_image_get_name(void *i) {
    return i;
}

EX void *il2cpp_class_from_name(void *i, const char *ns, const char *n) {
    for (int k = 0; k < PLAYER; k++)
        if (!strcmp(C[k].n, n) && !strcmp(C[k].ns, ns))
            return &C[k];
    return 0;
}

EX void *il2cpp_class_get_parent(Cls *c) {
    return c->par;
}

EX const char *il2cpp_class_get_name(Cls *c) {
    return c->n;
}

EX void *il2cpp_class_get_method_from_name(Cls *c, const char *n, int a) {
    for (; c; c = c->par)
        for (int i = 0; i < 8 && c->m[i].n; i++)
            if (!strcmp(c->m[i].n, n) && c->m[i].argc == a)
                return &c->m[i];
    return 0;
}

EX void *il2cpp_class_get_field_from_name(Cls *c, const char *n) {
    for (; c; c = c->par)
        for (int i = 0; i < 10 && c->f[i].n; i++)
            if (!strcmp(c->f[i].n, n))
                return &c->f[i];
    return 0;
}

EX void *il2cpp_class_get_static_field_data(Cls *c) {
    return c->st;
}

EX size_t il2cpp_field_get_offset(Fld *f) {
    return f->off;
}

EX void *il2cpp_field_get_parent(Fld *f) {
    return f->c;
}

EX void il2cpp_field_static_get_value(Fld *f, void *o) {
    int s = strstr(f->n, "nstance") ? 8 : strstr(f->n, "debug") || strstr(f->n, "Forward") ? 1 : 4;
    memcpy(o, f->c->st + f->off, s);
}

EX void il2cpp_field_static_set_value(Fld *f, void *v) {
    f->c->st[f->off] = *(u8 *)v;
}

EX void *il2cpp_object_get_class(void *o) {
    return RD(o, 0, void *);
}

EX void *il2cpp_object_unbox(void *o) {
    return (u8 *)o + 0x10;
}

EX void *il2cpp_object_get_virtual_method(void *o, void *m) {
    return m;
}

EX void *il2cpp_string_new(const char *s) {
    return (void *)s;
}

EX u32 il2cpp_array_length(void *a) {
    return RD(a, 0x18, u32);
}

EX void *il2cpp_runtime_invoke(Met *m, void *o, void **a, void **ex) {
    *ex = 0;
    int *mo = &RD(obj[INV], 0x38, int);
    if (g_throw == m->id) {
        *ex = OB(EXC);
        return 0;
    }
    if (m->id != 12 && o != OB(m->c - C)) {
        printf("HATA: %s yanlis nesneyle cagrildi\n", m->n);
        exit(9);
    }
    switch (m->id) {
        case 1:
            *mo += *(int *)a[0] * 100;
            break;
        case 2:
            *mo = *(int *)a[0];
            break;
        case 3:
            g_furn++;
            break;
        case 4:
            return a[0] == OB(STAT) ? mk(&energy, 4) : 0;
        case 5:
            energy = *(float *)a[1];
            break;
        case 6: {
            int i = ((u8 *)a[0] - obj[S0]) / 1024;
            if (*(int *)a[1])
                exit(8);
            xp[i] += *(float *)a[2];
        } break;
        case 7: {
            int i = ((u8 *)a[0] - obj[S0]) / 1024;

            struct {
                float x;
                int l;
            } v = {xp[i], (int)(xp[i] / 100)};

            return mk(&v, 8);
        }
        case 8:
            insp += *(int *)a[0];
            break;
        case 9:
            RD(obj[TIME], 0x58, void *) = C;
            break;
        case 10:
            RD(obj[TIME], 0x58, void *) = 0;
            break;
        case 11:
            g_ff += (int)*(float *)a[0];
            break;
        case 12:
            return OB(BOAT);
        case 13:
            RD(obj[BOAT], 0xC4, float) = *(float *)a[0];
            break;
        case 14:
            return OB(BCTRL);
        case 15: {
            float v = 80;
            return mk(&v, 4);
        }
        case 16:
            g_recipes++;
            break;
        case 17:
            g_fish++;
            break;
        case 18: {
            int v = 0;
            return mk(&v, 4);
        }
        case 19:
            return mk(&insp, 4);
        default:
            printf("HATA: yanlis islev %s\n", m->n);
            exit(7);
    }
    return 0;
}
#else
typedef struct {
    u32 magic, beat;
    int ver, cal;
    u32 can, tog;
    int ready, cents;
    float en, enMax;
    int day, hour, min, insp, rank, speed;
    float xp[6];
    int lv[6];
} State;

static HWND w;
static State *S;
static UINT msg;
static int bad;

static void pump(int ms) {
    DWORD e = GetTickCount() + ms;
    MSG m;
    while ((int)(e - GetTickCount()) > 0) {
        while (PeekMessageW(&m, 0, 0, 0, PM_REMOVE))
            DispatchMessageW(&m);
        Sleep(5);
    }
}

static int cmd(int c, LPARAM a) {
    return (int)(SendMessageW(w, msg, c, a) - 0x7A000000);
}

#define OK(x, t)                                                                                                       \
    do {                                                                                                               \
        int v = (x);                                                                                                   \
        printf("%s %s\n", v ? "gecti " : "KALDI", t);                                                                  \
        bad += !v;                                                                                                     \
    } while (0)

int wmain(int n, wchar_t **v) {
    setvbuf(stdout, 0, _IONBF, 0);
    HMODULE g = LoadLibraryW(L"GameAssembly.dll");
    WNDCLASSW c = {0};
    c.lpfnWndProc = DefWindowProcW;
    c.lpszClassName = L"UnityWndClass";
    c.hInstance = GetModuleHandleW(0);
    RegisterClassW(&c);
    w = CreateWindowExW(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, L"UnityWndClass", L"Nivalis Nights", WS_POPUP | WS_VISIBLE,
                        -400, -400, 50, 50, 0, 0, c.hInstance, 0);
    if (n > 2) {
        printf("pid %lu\n", GetCurrentProcessId());
        pump(_wtoi(v[2]) * 1000);
        return 0;
    }
    void *(*ob)(int) = (void *)GetProcAddress(g, "fake_obj"), *(*st)(int) = (void *)GetProcAddress(g, "fake_static");
    float *en = ((float *(*)(void))(void *)GetProcAddress(g, "fake_energy"))();
#define G(x) (*(int *)GetProcAddress(g, #x))

    enum { PM, SLEEP, CURF, SKILL, INSP, TIME, GREEN, BOAT, MEAL, FISH, PCHR, PCTRL, INV, STATE, STAT, BCTRL, PLAYER };

    RD(ob(PLAYER), 0x58, void *) = 0;
    if (!LoadLibraryW(v[1])) {
        printf("dll yok\n");
        return 1;
    }
    msg = RegisterWindowMessageW(L"GameBuddy.Niv.Cmd");
    pump(1500);
    wchar_t mn[64];
    swprintf(mn, 64, L"Local\\GameBuddy.Niv.%lu", GetCurrentProcessId());
    HANDLE h = OpenFileMappingW(FILE_MAP_READ, 0, mn);
    S = MapViewOfFile(h, FILE_MAP_READ, 0, 0, 0);
    pump(2500);
    OK(S->cal == 1 && !S->ready, "menude hazir degil");
    OK(cmd(1, 5) == 0, "menude komut reddedilir");
    RD(ob(PLAYER), 0x58, void *) = ob(PCHR);
    pump(900);
    OK(!S->ready, "yuklenince once bekler");
    pump(1200);
    OK(S->ready && S->cents == 123450 && S->day == 34 && S->hour == 21 && S->min == 5 && S->insp == 7 && S->rank == 3,
       "degerler okunur");
    printf("  can=%x enerji=%.2f/%.2f\n", S->can, S->en, S->enMax);
    OK(S->can == 0x3f1fff, "butun hileler hazir");
    OK(cmd(1, 500) == 1 && S->cents == 173450, "para eklenir");
    OK(cmd(2, 5 << 24 | 250) == 1 && S->xp[5] == 250 && S->lv[5] == 2 && S->xp[0] == 0, "sosyal XP");
    OK(cmd(2, 0 << 24 | 90) == 1 && S->xp[0] == 90, "pazarlik XP");
    OK(cmd(2, 6 << 24 | 90) == 0, "gecersiz beceri reddedilir");
    OK(cmd(3, 10) == 1 && S->insp == 17, "ilham");
    OK(cmd(4, 3) == 1 && G(g_ff) == 3, "saat ileri");
    OK(cmd(5, 0) && cmd(6, 0) && cmd(7, 0) && G(g_recipes) == 1 && G(g_fish) == 1 && G(g_furn) == 1,
       "toplu acmalar birer kez");
    OK(cmd(20, 1) == 1, "enerji ac");
    *en = .2f;
    pump(400);
    OK(*en == 1, "enerji dolar");
    cmd(20, 0);
    *en = .3f;
    pump(400);
    OK(*en == .3f, "enerji kapaninca birakir");
    int *mo = &RD(ob(INV), 0x38, int);
    *mo = 100;
    pump(400);
    OK(*mo == 100, "para kilidi kapaliyken dokunmaz");
    cmd(21, 1);
    *mo = 40;
    pump(400);
    OK(*mo == 100, "para azalmaz");
    *mo = 900;
    pump(400);
    *mo = 0;
    pump(400);
    OK(*mo == 900, "artis yeni taban olur");
    cmd(23, 1);
    pump(400);
    OK(RD(ob(CURF), 0xB0, float) < 0, "yakalanma yok");
    cmd(23, 0);
    OK(RD(ob(CURF), 0xB0, float) == 0, "yakalanma geri");
    cmd(24, 1);
    pump(400);
    OK(RD(ob(BOAT), 0xC4, float) == 80, "yakit dolu");
    cmd(22, 1);
    OK(RD(ob(TIME), 0x58, void *) != 0, "zaman durur");
    cmd(25, 1);
    OK(((u8 *)st(GREEN))[8] == 1, "bitki hizli");
    float *s = &RD(ob(PCTRL), 0xA4, float);
    cmd(9, 200);
    OK(s[0] == 6 && s[1] == 12, "hiz 200");
    cmd(9, 150);
    OK(s[0] == 4.5f && s[1] == 9, "hiz 150");
    cmd(9, 100);
    OK(s[0] == 3 && s[1] == 6, "hiz geri");
    cmd(9, 300);
    OK(cmd(9, 999) == 0, "gecersiz hiz reddedilir");
    G(g_throw) = 1;
    OK(cmd(1, 5) == 0, "oyun hatasi: basarisiz doner, dusmez");
    G(g_throw) = 0;
    // baska kayit: eski para yeni kayda tasinmaz
    RD(ob(PLAYER), 0x58, void *) = 0;
    pump(400);
    OK(!S->ready, "yuklemede kapanir");
    *mo = 50;
    RD(ob(PLAYER), 0x58, void *) = ob(PCHR);
    pump(2200);
    OK(*mo == 50 && S->cents == 50, "para kilidi kayitlar arasinda tasmaz");
    cmd(40, 0);
    pump(300);
    OK(s[0] == 3 && s[1] == 6 && !((u8 *)st(GREEN))[8] && !RD(ob(TIME), 0x58, void *) && S->tog == 0,
       "hepsi geri alinir");
    printf("%s\n", bad ? "SORUN VAR" : "TAMAM");
    return bad;
}
#endif
