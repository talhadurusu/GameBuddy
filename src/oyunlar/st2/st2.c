// S.T.A.L.K.E.R. 2 - oyun ici modul (Unreal 5.1). Oyunun kendi konsol komutlarini adlarindan bulur ve ana is
// parcaciginda cagirir. Kod yamasi yok. Adres yazili degil: komutlar ad tablosundan, alan yerleri oyunun kod
// kaliplarindan okunur; bulunamayan hile kapali kalir.
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <math.h>
typedef uint8_t u8;
typedef uint32_t u32;
typedef uint64_t u64;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
#ifndef OYUN
#define OYUN (u8 *)GetModuleHandleW(0)
#endif
static HMODULE self;
static UINT msgId;
static WNDPROC oldProc;
static HWND hwnd;
static FILE *lg;
#define LOG(...)                                                                                                       \
    do {                                                                                                               \
        if (lg) {                                                                                                      \
            fprintf(lg, __VA_ARGS__);                                                                                  \
            fputc('\n', lg);                                                                                           \
            fflush(lg);                                                                                                \
        }                                                                                                              \
    } while (0)

// --- exe bolumleri
typedef struct {
    u8 *a, *z;
} Sec;

static Sec tx, rd, da;
static u8 *base;

static void sections(void) {
    base = OYUN;
    IMAGE_NT_HEADERS *n = (void *)(base + RD(base, 60, int));
    IMAGE_SECTION_HEADER *s = IMAGE_FIRST_SECTION(n);
    for (int i = 0; i < n->FileHeader.NumberOfSections; i++) {
        Sec q = {base + s[i].VirtualAddress, base + s[i].VirtualAddress + s[i].Misc.VirtualSize};
        if (!strncmp((char *)s[i].Name, ".text", 8) && !tx.a)
            tx = q;
        else if (!strncmp((char *)s[i].Name, ".rdata", 8) && !rd.a)
            rd = q;
        else if (!strncmp((char *)s[i].Name, ".data", 8) && !da.a)
            da = q;
    }
}

static int inText(void *p) {
    return (u8 *)p >= tx.a && (u8 *)p < tx.z;
}

static int inMod(void *p) {
    return ((u8 *)p >= rd.a && (u8 *)p < rd.z) || ((u8 *)p >= da.a && (u8 *)p < da.z);
}

static int okp(void *p) {
    u64 v = (u64)p;
    return v > 0x10000 && v < 0x7FFFFFFF0000ull && !(v & 7);
}

static u8 *rip(u8 *p) {
    return p + 4 + RD(p, 0, int);
} // goreli adres

// --- komutlar: {ad, islev} ciftleri exe'nin salt okunur tablosunda duruyor
enum { X_MONEY, X_REPAIR, X_SPEED, X_SKIP, X_WEATHER, X_STOPEM, X_STAM, X_DUR, X_ITEM, X_TELE, X_LOC, X_N };

static const char *XN[X_N] = {"XAddMoneyToPlayer", "XRepairCurrentWeapon",  "XSetPlayerSpeedMultiplier",
                              "XSkipTimeHours",    "XForceWeather",         "XStopEmission",
                              "XModifyStamina",    "XDealDurabilityDamage", "XCreateItemInInventoryByID",
                              "XTeleportTo",       "K2_GetActorLocation"};
typedef void (*Exec)(void *, void *, void *);
static Exec X[X_N];

// ayni ad ikinci bir tabloda da var (islev kurucusu): yalnizca FFrame.Code (+0x20) okuyani sec
static int isExec(u8 *f) {
    for (int i = 0; i < 0x7C; i++) {
        if (f[i] == 0x48 && f[i + 1] == 0x83 && (f[i + 2] & 0xF8) == 0x78 && f[i + 3] == 0x20 && !f[i + 4])
            return 1;
        if (!memcmp(f + i, "\x48\x8B\x42\x20\x48\x83\xF8\x01", 8))
            return 1;
    }
    return 0;
}

static void findNames(void) {
    static struct {
        u8 *s;
        int k;
    } S[256];

    int n = 0;
    Sec q[2] = {rd, da};
    for (int j = 0; j < 2; j++)
        for (u8 *p = q[j].a; p && p < q[j].z - 64 && n < 250;) {
            u8 *z = memchr(p, 0, q[j].z - 64 - p);
            if (!z)
                break;
            p = z + 1;
            if (*p != 'X' && *p != 'K')
                continue;
            for (int k = 0; k < X_N; k++)
                if (!strcmp((char *)p, XN[k])) {
                    S[n].s = p;
                    S[n++].k = k;
                }
        }
    int dup[X_N] = {0};
    for (int j = 0; j < 2; j++)
        for (u8 **p = (u8 **)q[j].a; p && (u8 *)(p + 2) <= q[j].z; p++) {
            u8 *v = *p;
            if (v < base || !inMod(v) || !inText(p[1]))
                continue;
            for (int i = 0; i < n; i++)
                if (S[i].s == v && isExec(p[1])) {
                    int k = S[i].k;
                    if (X[k] && (u8 *)X[k] != p[1])
                        dup[k] = 1;
                    X[k] = (Exec)p[1];
                }
        }
    for (int k = 0; k < X_N; k++) {
        if (dup[k])
            X[k] = 0;
        if (!X[k])
            LOG("yok: %s%s", XN[k], dup[k] ? " (birden cok)" : "");
    }
}

// --- kod kaliplari: ?? her bayt. Tek eslesme sart
static u8 *pat(const char *ad, const char *s) {
    u8 b[96];
    u8 m[96];
    int n = 0;
    for (const char *c = s; *c;) {
        while (*c == ' ')
            c++;
        if (!*c)
            break;
        if (*c == '?') {
            b[n] = 0;
            m[n++] = 0;
            c += 2;
        } else {
            unsigned v;
            sscanf(c, "%2x", &v);
            b[n] = (u8)v;
            m[n++] = 1;
            c += 2;
        }
    }
    u8 *r = 0;
    int c = 0;
    for (u8 *p = tx.a; p < tx.z - n;) {
        p = memchr(p, b[0], tx.z - n - p);
        if (!p)
            break;
        int i = 1;
        while (i < n && (!m[i] || p[i] == b[i]))
            i++;
        if (i == n) {
            r = p;
            if (++c > 1)
                break;
        }
        p++;
    }
    if (c != 1) {
        LOG("kalip %s: %s", ad, c ? "birden cok" : "yok");
        return 0;
    }
    return r;
}

typedef void *(*GetP)(void *);
typedef float (*GetW)(void *);
typedef void (*SetHp)(void *, float);
typedef void (*Tier)(void *);
static GetP getPlayer;
static void **mgr;
static u32 *uidp;
static u8 *agents;
static GetW getKg;
static SetHp setHp, setBleed;
static Tier tier;
static int oAgent, oFlag, oHp, oMax, oRad, oHun, oSlp, oInv, oC, oMon, oDirty, oKg, oArm, oBl;

static int resolve(void) {
    u8 *p;
    findNames();
    // para komutunun govdesi: oyuncuyu veren islev ve yoneticisi
    if (X[X_MONEY])
        for (u8 *t = (u8 *)X[X_MONEY], *e = t + 0x90; t < e; t++)
            if (*t == 0xE8) {
                u8 *f = rip(t + 1);
                if (inText(f) && !memcmp(f, "\x56\x48\x83\xEC\x20\x89\xD6\x48\x8B\x0D", 10) && f[14] == 0xE8) {
                    mgr = (void **)rip(f + 10);
                    getPlayer = (GetP)rip(f + 15);
                    break;
                }
            }
    if (getPlayer)
        for (u8 *t = (u8 *)getPlayer, *e = t + 0x90; t < e; t++) {
            if (!uidp && t[0] == 0x83 && t[1] == 0x3D && t[6] == 0xFF)
                uidp = (u32 *)(t + 7 + RD(t, 2, int));
            if (!agents && t[0] == 0x48 && t[1] == 0x8D && t[2] == 0x0D && !memcmp(t + 7, "\x3D\x00\x04\x00\x00", 5))
                agents = rip(t + 3);
        }
    if ((p = pat("atis", "49 8B 86 ?? ?? ?? ?? F6 80 ?? ?? ?? ?? 04 75 ?? 4C 89 F1 BA 09 00 00 00 E8"))) {
        oAgent = RD(p, 3, int);
        oFlag = RD(p, 9, int);
    }
    if ((p = pat("can", "56 48 83 EC 30 48 89 CE 48 8B 05 ?? ?? ?? ?? 48 31 E0 48 89 44 24 28 0F 28 C1 F3 0F 5C 81 ?? "
                        "?? ?? ?? F3 0F 11 44 24 ?? F3 0F 5D 89"))) {
        setHp = (SetHp)p;
        oHp = RD(p, 30, int);
        oMax = RD(p, 44, int);
    }
    if ((p = pat("radyasyon", "F3 0F 10 98 ?? ?? ?? ?? 48 89 F1 0F 28 CE 41 B0 07 E8")))
        oRad = RD(p, 4, int);
    if ((p = pat("aclik", "F3 0F 10 98 ?? ?? ?? ?? 48 89 F1 0F 28 CE 41 B0 03 E8")))
        oHun = RD(p, 4, int);
    if ((p = pat("uyku", "F3 0F 10 98 ?? ?? ?? ?? 48 89 F1 0F 28 CE 41 B0 05 E8")))
        oSlp = RD(p, 4, int);
    if ((p = pat("kanama", "56 48 83 EC 30 48 8B 05 ?? ?? ?? ?? 48 31 E0 48 89 44 24 28 0F 57 C0 F3 0F 5F C1 0F 28 C8 "
                           "F3 0F 5C 89"))) {
        setBleed = (SetHp)p;
        oBl = RD(p, 34, int);
    }
    if ((p = pat("agirlik",
                 "56 48 83 EC 20 48 89 CE 80 B9 ?? ?? ?? ?? 00 75 0E F3 0F 10 86 ?? ?? ?? ?? 48 83 C4 20 5E"))) {
        getKg = (GetW)p;
        oDirty = RD(p, 10, int);
        oKg = RD(p, 21, int);
    }
    if ((p = pat("yuk", "41 57 41 56 41 54 56 57 55 53 48 83 EC 50 0F 29 74 24 40 48 89 CE 48 8B 05 ?? ?? ?? ?? 48 31 "
                        "E0 48 89 44 24 38 8B 41 10 3B 05 ?? ?? ?? ?? 75 ?? 83 BE ?? ?? ?? ?? 00 0F 84 ?? ?? ?? ?? 48 "
                        "8B 86 ?? ?? ?? ?? 48 8B 88"))) {
        tier = (Tier)p;
        oInv = RD(p, 64, int);
        oC = RD(p, 71, int);
    }
    if ((p = pat("para", "8B 91 ?? ?? ?? ?? 01 F2 31 C0 85 D2 0F 4F C2 89 81")))
        oMon = RD(p, 2, int);
    if ((p = pat("zirh", "56 48 83 EC 20 8B B1 ?? ?? ?? ?? 83 FE EF 77 ?? 8B 05")))
        oArm = RD(p, 7, int);
    int ok = getPlayer && uidp && agents && oAgent && oHp && oMax && oInv && oC && oMon;
    LOG("cozum=%d oyuncu=%p uid=%p ajan=%p | ajan+%x bayrak+%x can+%x/%x rad+%x ac+%x uyku+%x env+%x/%x para+%x "
        "kg+%x/%x zirh+%x kanama+%x",
        ok, (void *)getPlayer, (void *)uidp, (void *)agents, oAgent, oFlag, oHp, oMax, oRad, oHun, oSlp, oInv, oC, oMon,
        oDirty, oKg, oArm, oBl);
    return ok;
}

// --- durum (St2.cs ile ayni sira). Istemci esya kodunu +2048'e yazar
enum { T_GOD, T_STAM, T_AMMO, T_MAG, T_GUN, T_KG, T_NEED, T_RAD, T_COUNT };

typedef struct {
    u32 magic, beat;
    int ver, cal;
    u32 can, tog;
    int ready, money, speed, pos;
    float hp, hpMax, kg, rad, hun, bleed;
} State;

static State *S;
static int tog[T_COUNT], speed = 100;
static double pos[3];
static int hasPos, resolved;
static const u8 BIT[T_COUNT] = {
    2, 1, 8, 4, 0x10, 0, 0, 0}; // oyunun kendi hile bayraklari: 1 enerji, 2 hasar, 4 sarjor, 8 yedek mermi, 10 tutukluk
#define O_SPEED 0x194
static void *P;
static u8 *A, *C;
static u32 uid; // yalnizca tek mesaj islenirken gecerli

static u8 *agentOf(u32 u) {
    u32 i = u & 0x7FFFFFF;
    u8 *b = agents;
    while (i >= 0x400) {
        b = RD(b, 0, u8 *);
        if (!okp(b))
            return 0;
        i -= 0x400;
    }
    return b + 0x10 + (u64)i * 0x700;
}

static int player(void) {
    P = 0;
    A = C = 0;
    uid = *uidp;
    if (uid == 0xFFFFFFFF)
        return 0;
    u8 *a = agentOf(uid);
    if (!a || RD(a, 0x10, u32) != uid)
        return 0;
    void *m = *mgr;
    if (!okp(m))
        return 0;
    void *p = getPlayer(m);
    if (!okp(p) || RD(p, oAgent, u8 *) != a)
        return 0;
    u8 *i = RD(a, oInv, u8 *);
    if (!okp(i))
        return 0;
    u8 *c = RD(i, oC, u8 *);
    if (!okp(c))
        return 0;
    float h = RD(a, oHp, float), mx = RD(a, oMax, float);
    if (!(h > 0 && mx > 0 && h <= mx * 1.01f && mx < 1e6f))
        return 0;
    P = p;
    A = a;
    C = c;
    return 1;
}

// --- komut cagirma: oyunun betik motoruna kucuk bir parametre listesi verilir, metinleri oyun kendi belleginde kurar
typedef struct {
    u8 b[256];
    int n;
} Code;

static void pI(Code *c, int v) {
    c->b[c->n++] = 0x1D;
    memcpy(c->b + c->n, &v, 4);
    c->n += 4;
}

static void pF(Code *c, float v) {
    c->b[c->n++] = 0x1E;
    memcpy(c->b + c->n, &v, 4);
    c->n += 4;
}

static void pB(Code *c, u8 v) {
    c->b[c->n++] = 0x24;
    c->b[c->n++] = v;
}

static void pS(Code *c, const char *s) {
    size_t l = strlen(s);
    c->b[c->n++] = 0x1F;
    memcpy(c->b + c->n, s, l + 1);
    c->n += (int)l + 1;
}

static int call(int x, Code *c, void *res) {
    if (!X[x] || !P)
        return 0;
    static u64 loc[64];
    u64 f[64] = {0};
    u64 r[8] = {0};
    c->b[c->n++] = 0x16;
    memset(loc, 0, sizeof loc);
    f[3] = (u64)P;
    f[4] = (u64)c->b;
    f[5] = (u64)loc;
    X[x](P, f, res ? res : r);
    if (f[4] != (u64)(c->b + c->n)) {
        LOG("%s: parametreler okunmadi (%d/%d), komut kapatildi", XN[x], (int)(f[4] - (u64)c->b), c->n);
        X[x] = 0;
        return 0;
    }
    return 1;
}

static int callF(int x, float v) {
    Code c = {.n = 0};
    pF(&c, v);
    return call(x, &c, 0);
}

static int callI(int x, int v) {
    Code c = {.n = 0};
    pI(&c, v);
    return call(x, &c, 0);
}

static int call0(int x) {
    Code c = {.n = 0};
    return call(x, &c, 0);
}

static void bleed0(void) {
    if (setBleed && RD(A, oBl, float) > 0)
        setBleed(A, 0);
}

static void flag(int i, int on) {
    if (BIT[i] && oFlag) {
        if (on)
            RD(A, oFlag, u8) |= BIT[i];
        else
            RD(A, oFlag, u8) &= (u8)~BIT[i];
    }
}

static void armour(void) {
    if (!oArm || !X[X_DUR])
        return;
    u32 u = RD(RD(A, oInv, u8 *), oArm, u32);
    if (!u || u > 0xFFFFFFEF)
        return;
    Code c = {.n = 0};
    pI(&c, (int)u);
    pF(&c, -1e6f);
    call(X_DUR, &c, 0);
}

static void kgOff(void) {
    RD(C, oDirty, u8) = 1;
    if (tier)
        tier(A);
}

static int setSpeed(int v) {
    if (!callF(X_SPEED, v / 100.f))
        return 0;
    return fabsf(RD(A, O_SPEED, float) - v / 100.f) < .01f;
}

static void hold(void) {
    static int n;
    n++;
    for (int i = 0; i < T_COUNT; i++)
        if (tog[i])
            flag(i, 1);
    if (tog[T_GOD] && RD(A, oHp, float) < RD(A, oMax, float))
        setHp(A, RD(A, oMax, float));
    if (tog[T_RAD]) {
        if (oRad)
            RD(A, oRad, float) = 0;
        bleed0();
    }
    if (tog[T_NEED]) {
        if (oHun)
            RD(A, oHun, float) = 0;
        if (oSlp)
            RD(A, oSlp, float) = 0;
    }
    if (tog[T_KG] && (RD(C, oDirty, u8) || RD(C, oKg, float) != 0)) {
        RD(C, oDirty, u8) = 0;
        RD(C, oKg, float) = 0;
        if (tier)
            tier(A);
    }
    if (tog[T_GUN] && n % 20 == 0) {
        call0(X_REPAIR);
        armour();
    }
    if (speed != 100 && fabsf(RD(A, O_SPEED, float) - speed / 100.f) > .01f && !setSpeed(speed))
        speed = 100;
}

static u32 caps(void) {
    u32 c = 0;
#define B(i, e)                                                                                                        \
    if (e)                                                                                                             \
    c |= 1u << (i)
    B(0, oFlag && setHp);
    B(1, oFlag);
    B(2, oFlag);
    B(3, oFlag);
    B(4, oFlag && X[X_REPAIR]);
    B(5, oKg && oDirty && tier);
    B(6, oHun && oSlp);
    B(7, oRad && setBleed);
    B(8, X[X_MONEY]);
    B(9, X[X_ITEM] && getKg);
    B(10, X[X_SKIP]);
    B(11, X[X_WEATHER]);
    B(12, X[X_STOPEM]);
    B(13, setHp);
    B(14, X[X_LOC]);
    B(15, X[X_TELE] && hasPos);
    B(16, X[X_SPEED]);
    return c;
}

static void show(void) {
    S->money = RD(C, oMon, int);
    S->hp = RD(A, oHp, float);
    S->hpMax = RD(A, oMax, float);
    S->kg = oKg ? RD(C, oKg, float) : -1;
    S->rad = oRad ? RD(A, oRad, float) : -1;
    S->hun = oHun ? RD(A, oHun, float) : -1;
    S->bleed = setBleed ? RD(A, oBl, float) : -1;
    u32 t = 0;
    for (int i = 0; i < T_COUNT; i++)
        t |= tog[i] ? 1u << i : 0;
    S->tog = t;
    S->speed = speed;
    S->pos = hasPos;
    S->can = caps();
}

static void tick(void) {
    static DWORD since;
    static u32 last;
    if (!S)
        return;
    S->beat++;
    if (!resolved)
        return;
    S->cal = resolved;
    if (resolved != 1)
        return;
    if (!player()) {
        if (S->ready)
            LOG("menu ya da yukleme");
        S->ready = 0;
        S->can = 0;
        since = 0;
        return;
    }
    if (uid != last) {
        last = uid;
        since = 0;
        S->ready = 0;
    }
    DWORD now = GetTickCount();
    if (!since)
        since = now ? now : 1;
    if (now - since < 3000)
        return;      // oyun kaydi yerlestirsin
    if (!S->ready) { // zararsiz deneme: enerjiye 0 ekle; cagirma yontemi tutmuyorsa hicbir komut acilmaz
        Code c = {.n = 0};
        pI(&c, (int)uid);
        pF(&c, 0);
        int ok = call(X_STAM, &c, 0);
        if (!ok) {
            LOG("komut denemesi tutmadi, komutlar kapali");
            for (int i = 0; i < X_N; i++)
                X[i] = 0;
        }
        show();
        LOG("kayit yuklendi: para=%d can=%.0f/%.0f kg=%.1f rad=%.1f ac=%.1f kanama=%.1f hiz=%.2f bayrak=%02x deneme=%d "
            "hileler=%x",
            S->money, S->hp, S->hpMax, S->kg, S->rad, S->hun, S->bleed, RD(A, O_SPEED, float),
            oFlag ? RD(A, oFlag, u8) : 0, ok, S->can);
        S->ready = 1;
    }
    hold();
    show();
}

static void off(void) {
    if (player()) {
        for (int i = 0; i < T_COUNT; i++)
            if (tog[i])
                flag(i, 0);
        if (tog[T_KG])
            kgOff();
        if (speed != 100)
            setSpeed(100);
    }
    memset(tog, 0, sizeof tog);
    speed = 100;
}

static float kgNow(void) {
    RD(C, oDirty, u8) = 1;
    return getKg(C);
}

// donus: 0 basarisiz, 1 tamam, 2 gonderildi ama agirlik degismedi
static int cmd(int c, int a) {
    if (c == 0)
        return 1;
    if (!S || resolved != 1)
        return 0;
    if (c == 40) {
        off();
        return 1;
    }
    if (!S->ready || !player())
        return 0;
    int ok = 0;
    switch (c) {
        case 1: {
            if (!a || a > 10000000 || a < -10000000)
                return 0;
            int b = RD(C, oMon, int);
            if (b > 2000000000 - a)
                return 0;
            ok = callI(X_MONEY, a) && RD(C, oMon, int) != b;
            break;
        }
        case 2: {
            char sid[64];
            memcpy(sid, (u8 *)S + 2048, 64);
            sid[63] = 0;
            int l = (int)strlen(sid);
            if (l < 3 || a < 1 || a > 1000)
                return 0;
            for (int i = 0; i < l; i++)
                if (!((sid[i] >= '0' && sid[i] <= '9') || (sid[i] >= 'A' && sid[i] <= 'Z') ||
                      (sid[i] >= 'a' && sid[i] <= 'z') || sid[i] == '_'))
                    return 0;
            float b = kgNow();
            Code k = {.n = 0};
            pS(&k, sid);
            pI(&k, (int)uid);
            pI(&k, a);
            pF(&k, 1);
            ok = call(X_ITEM, &k, 0);
            float z = kgNow();
            LOG("esya %s x%d: %.2f -> %.2f kg", sid, a, b, z);
            if (ok && !(z > b))
                ok = 2;
            if (tog[T_KG])
                hold();
            break;
        }
        case 3:
            if (a < 1 || a > 24)
                return 0;
            ok = callF(X_SKIP, (float)a);
            break;
        case 4: {
            if (a < 0 || a > 6)
                return 0;
            Code k = {.n = 0};
            pB(&k, (u8)a);
            ok = call(X_WEATHER, &k, 0);
            break;
        }
        case 5:
            ok = call0(X_STOPEM);
            break;
        case 6:
            setHp(A, RD(A, oMax, float));
            if (oRad)
                RD(A, oRad, float) = 0;
            if (oHun)
                RD(A, oHun, float) = 0;
            if (oSlp)
                RD(A, oSlp, float) = 0;
            bleed0();
            ok = RD(A, oHp, float) >= RD(A, oMax, float) - 1;
            break;
        case 7: {
            double v[4] = {0};
            Code k = {.n = 0};
            ok = call(X_LOC, &k, v) && isfinite(v[0]) && (v[0] != 0 || v[1] != 0) && fabs(v[0]) < 1e8 &&
                 fabs(v[1]) < 1e8;
            if (ok) {
                memcpy(pos, v, 24);
                hasPos = 1;
                LOG("konum %.0f %.0f %.0f", v[0], v[1], v[2]);
            }
            break;
        }
        case 8: {
            if (!hasPos)
                return 0;
            Code k = {.n = 0};
            pF(&k, (float)pos[0]);
            pF(&k, (float)pos[1]);
            pF(&k, (float)pos[2] + 20);
            ok = call(X_TELE, &k, 0);
            break;
        }
        case 9:
            if (a < 50 || a > 300)
                return 0;
            ok = setSpeed(a);
            speed = ok ? a : 100;
            break;
        default:
            if (c >= 20 && c < 20 + T_COUNT) {
                int i = c - 20;
                a = a != 0;
                if (a && !(S->can >> i & 1))
                    return 0;
                int was = tog[i];
                tog[i] = a;
                if (!a && was) {
                    flag(i, 0);
                    if (i == T_KG)
                        kgOff();
                }
                hold();
                ok = 1;
            }
    }
    if (player())
        show();
    return ok;
}

#define TID 0x70574

static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
    static int busy;
    if (m == msgId) {
        if (busy)
            return 0x7A000000;
        busy = 1;
        int r = cmd((int)w, (int)l);
        busy = 0;
        if (w)
            LOG("komut %d (%d) -> %d", (int)w, (int)l, r);
        return 0x7A000000 + r;
    }
    if (m == WM_TIMER && w == TID) {
        if (!busy) {
            busy = 1;
            tick();
            busy = 0;
        }
        return 0;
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
    wchar_t f[600];
    GetModuleFileNameW(self, f, 560);
    wchar_t *s = wcsrchr(f, L'\\');
    wcscpy(s + 1, L"stalker2.log");
    lg = _wfopen(f, L"w");
    LOG("basladi");
    msgId = RegisterWindowMessageW(L"GameBuddy.St2.Cmd");
    wchar_t mn[64];
    swprintf(mn, 64, L"Local\\GameBuddy.St2.%lu", GetCurrentProcessId());
    HANDLE mh = CreateFileMappingW(INVALID_HANDLE_VALUE, 0, PAGE_READWRITE, 0, 4096, mn);
    S = mh ? MapViewOfFile(mh, FILE_MAP_ALL_ACCESS, 0, 0, 4096) : 0;
    if (!S) {
        LOG("paylasimli bellek acilamadi");
        return 0;
    }
    memset(S, 0, 4096);
    S->magic = 0x32545347;
    S->ver = 1;
    S->speed = 100;
    while (!hwnd) {
        EnumWindows(ew, 0);
        Sleep(300);
    }
    ChangeWindowMessageFilterEx(hwnd, msgId, MSGFLT_ALLOW, 0);
    oldProc = (WNDPROC)GetWindowLongPtrW(hwnd, GWLP_WNDPROC);
    SetWindowLongPtrW(hwnd, GWLP_WNDPROC, (LONG_PTR)proc);
    SetTimer(hwnd, TID, 100, 0);
    DWORD t = GetTickCount();
    sections();
    int r = tx.a && rd.a ? resolve() : 0;
    LOG("hazir, %lu ms", GetTickCount() - t);
    resolved = r ? 1 : 2;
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
