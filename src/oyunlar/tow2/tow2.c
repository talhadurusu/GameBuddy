// Outer Worlds 2 trainer - oyun ici modul. Oyunun kendi UFunction'larini oyun is parcaciginda cagirir.
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include "esyalar.h"
typedef uint8_t u8;
typedef uint32_t u32;
typedef uint64_t u64;
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
static HMODULE self;
static u8 *base, *tx, *txe, *rd, *rde;
static u8 **gObjects;
static void (*ProcessEvent)(void *, void *, void *);
static int offSkill, offPerk;
static void *(*gameData)(void);
static int offData, offMatN;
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

enum {
    F_PC,
    F_PAWN,
    F_COMP,
    F_CUR,
    F_PERK,
    F_XP,
    F_GIVESK,
    F_RESPEC,
    F_HEAL,
    F_GOD,
    F_GUS,
    F_AMMO,
    F_ENC,
    F_SLOMO,
    F_CPERK,
    F_DJ,
    F_REQ,
    F_HP,
    F_MAXHP,
    F_GGOD,
    F_GAMMO,
    F_GSLOMO,
    F_PAUSED,
    F_ABIL,
    F_GIVEMAT,
    F_ADDREC,
    F_PSEUDO,
    F_SETHP,
    F_TTDADJ,
    F_STREP,
    F_TTDGET,
    F_TTDMAX,
    F_STGET,
    F_STMAX,
    F_GIVEIT,
    F_ITCNT,
    F_LOADC,
    F_TONAME,
    F_SEADD,
    F_SEHAS,
    F_SEREM,
    F_N
};

// ad, ayni siniftan kardes fonksiyon (ayni adli digerlerinden ayirmak icin)
static const char *FN[F_N][2] = {{"GetIndianaPlayerController", "SetGlobalVariable"},
                                 {"K2_GetPawn", "UnPossess"},
                                 {"GetComponentByClass", "GetOwner"},
                                 {"GiveCurrency", "AddItemDebug"},
                                 {"PerkPointsAdd", "PerkPurchase"},
                                 {"AddXPDebug", "GiveSkills"},
                                 {"GiveSkills", "AddXPDebug"},
                                 {"PromptPlayerRespec", "DebugGetTarget"},
                                 {"HealthFill", "SetGod"},
                                 {"SetGod", "HealthFill"},
                                 {"GetGameUserSettings", "SetFullscreenMode"},
                                 {"SetInfiniteAmmo", "SetGodMode"},
                                 {"IgnoreEncumbrance", ""},
                                 {"SetGlobalTimeDilation", "GetPlayerPawn"},
                                 {"AddPerkPointsToCompanions", "DebugKillCompanions"},
                                 {"ToggleDoubleJump", "AddXPDebug"},
                                 {"RequiredCurrency", "RequiredPlayerPerk"},
                                 {"GetHealth", "SetGod"},
                                 {"GetMaxHealth", "SetGod"},
                                 {"GetGodMode", "SetGod"},
                                 {"GetInfiniteAmmo", "SetGodMode"},
                                 {"GetGlobalTimeDilation", "GetPlayerPawn"},
                                 {"IsGamePaused", "GetPlayerPawn"},
                                 {"HasAbilityUnlocked", "PromptPlayerRespec"},
                                 {"CraftingGiveAllMaterialComponents", "CraftingAddRecipe"},
                                 {"CraftingAddAllRecipes", "CraftingAddRecipe"},
                                 {"SetPseudoGod", "SetGod"},
                                 {"SetHealth", "SetHealthPercent"},
                                 {"AdjustTimeDilationMeter", "EnableTimeDilation"},
                                 {"StaminaReplenish", "StaminaConsume"},
                                 {"GetMeter", "GetMeterMax"},
                                 {"GetMeterMax", "GetMeter"},
                                 {"GetValue", "GetMaxValue"},
                                 {"GetMaxValue", "GetValue"},
                                 {"GiveItemToPlayer", "AddItemDebug"},
                                 {"GetItemCountOnActor", "AddItemDebug"},
                                 {"LoadClassAsset_Blocking", "LoadAsset_Blocking"},
                                 {"Conv_StringToName", "Conv_StringToInt"},
                                 {"BPAddEffect", "BPHasStatusEffect"},
                                 {"BPHasStatusEffect", "BPAddEffect"},
                                 {"RemoveStatusEffectsOfClass", "BPAddEffect"}};
#define MAXC 32
static u8 *cand[F_N][MAXC];
static int nc[F_N];
static void *fn[F_N];
static int resolved;

static int inrd(u8 *p) {
    return p >= rd && p < rde - 64;
}

static int intx(u8 *p) {
    return p >= tx && p < txe;
}

static u8 *pat(const char *s, int n) { // n: kacinci eslesme
    u8 b[96];
    u8 m[96];
    int L = 0;
    for (; *s;) {
        if (*s == ' ') {
            s++;
            continue;
        }
        if (*s == '?') {
            m[L] = 0;
            b[L++] = 0;
            s += 2;
        } else {
            unsigned v;
            sscanf(s, "%2x", &v);
            m[L] = 1;
            b[L++] = (u8)v;
            s += 2;
        }
    }
    for (u8 *p = tx; p < txe - L; p++) {
        if (*p != b[0])
            continue;
        int i = 1;
        for (; i < L && (!m[i] || p[i] == b[i]); i++)
            ;
        if (i == L && n-- == 0)
            return p;
    }
    return 0;
}

static int sibling(u8 **q, const char *s) {
    if (!*s)
        return 1;
    for (int dir = -2; dir <= 2; dir += 4) {
        u8 **p = q;
        for (int i = 0; i < 600; i++, p += dir) {
            if ((u8 *)p < rd || (u8 *)(p + 2) > rde || !inrd(p[0]) || !intx(p[1]))
                break;
            if (!strcmp((char *)p[0], s))
                return 1;
        }
    }
    return 0;
}

static int initStatic(void) {
    base = (u8 *)GetModuleHandleW(0);
    IMAGE_NT_HEADERS *nt = (void *)(base + ((IMAGE_DOS_HEADER *)base)->e_lfanew);
    IMAGE_SECTION_HEADER *s = IMAGE_FIRST_SECTION(nt);
    for (int i = 0; i < nt->FileHeader.NumberOfSections; i++, s++) {
        u8 *a = base + s->VirtualAddress, *e = a + s->Misc.VirtualSize;
        if (!memcmp(s->Name, ".text", 6)) {
            tx = a;
            txe = e;
        } else if (!memcmp(s->Name, ".rdata", 7)) {
            rd = a;
            rde = e;
        }
    }
    if (!tx || !rd) {
        LOG("bolumler yok");
        return 0;
    }
    u8 *o[5];
    for (int i = 0; i < 5; i++) {
        u8 *p = pat("48 8B 05 ?? ?? ?? ?? 48 8B 0C C8 48 8D 04 D1", i);
        if (!p) {
            LOG("GUObjectArray yok");
            return 0;
        }
        o[i] = p + 7 + RD(p, 3, int);
    }
    for (int i = 0; i < 5; i++) {
        int c = 0;
        for (int j = 0; j < 5; j++)
            c += o[i] == o[j];
        if (c >= 3)
            gObjects = (u8 **)o[i];
    }
    u8 *pe = pat("40 55 56 57 41 54 41 55 41 56 41 57 48 81 EC 00 01 00 00 48 8D 6C 24 30 48 89 9D", 0);
    if (pe) {
        int ok = 0;
        for (int i = 0; i < 160; i++)
            if (!memcmp(pe + i, "\xF7\x82\xB0\0\0\0\0\4\0\0", 10))
                ok = 1;
        if (ok)
            ProcessEvent = (void *)pe;
    }
    // cmp [rax+skill],ebx ; jg ; cmp [rax+perk],ebx ; jg
    for (int i = 0; i < 200; i++) {
        u8 *p = pat("39 98 ?? ?? 00 00 7F ?? 39 98 ?? ?? 00 00 7F ?? 8A C3 EB", i);
        if (!p)
            break;
        int a = RD(p, 2, int), b = RD(p, 10, int);
        if (a > 0x500 && a < 0x2000 && b > 0x200 && b < a) {
            offSkill = a;
            offPerk = b;
            break;
        }
    }
    // uretim malzemesi adedi: tekil oyun verisi -> +offData -> +offMatN (int)
    {
        u8 *p = pat(
            "E8 ?? ?? ?? ?? 48 8B 7C 24 ?? 48 63 5C 24 ?? 48 8B 88 ?? ?? 00 00 8B 81 ?? ?? 00 00 3B C6 0F 4C C6", 0);
        if (p) {
            gameData = (void *)(p + 5 + RD(p, 1, int));
            offData = RD(p, 18, int);
            offMatN = RD(p, 24, int);
        }
        LOG("malzeme adedi: %s data=%x adet=%x", p ? "bulundu" : "YOK", offData, offMatN);
    }
    LOG("objects rva=%llx PE rva=%llx skill=%x perk=%x", (u64)((u8 *)gObjects - base), (u64)((u8 *)ProcessEvent - base),
        offSkill, offPerk);
    for (u8 **q = (u8 **)(((u64)rd + 7) & ~7ull); (u8 *)(q + 2) < rde; q++) {
        u8 *a = q[0];
        if (!inrd(a) || !intx(q[1]))
            continue;
        for (int f = 0; f < F_N; f++)
            if (*a == (u8)FN[f][0][0] && !strcmp((char *)a, FN[f][0]) && nc[f] < MAXC && sibling(q, FN[f][1]))
                cand[f][nc[f]++] = q[1];
    }
    for (int f = 0; f < F_N; f++)
        LOG("%-28s aday=%d ilk=%llx", FN[f][0], nc[f], nc[f] ? (u64)(cand[f][0] - base) : 0);
    return gObjects && ProcessEvent; // skill offseti yoksa yalnizca skill puani kapanir
}

static int numObj(void) {
    return RD(gObjects, 0x14, int);
}

static u8 *objAt(int i) {
    u8 **ch = (u8 **)*gObjects;
    if (!ch)
        return 0;
    u8 *c = ch[i >> 16];
    if (!c)
        return 0;
    return RD(c, (i & 0xffff) * 24, u8 *);
}

static void *alt[F_N][32];
static int na[F_N];

static void resolve(void) {
    int n = numObj(), got = 0;
    memset(fn, 0, sizeof fn);
    memset(na, 0, sizeof na);
    for (int i = 0; i < n; i++) {
        u8 *o = objAt(i);
        if (!o)
            continue;
        u8 *c = RD(o, 0x10, u8 *);
        if (!c)
            continue;
        int ps = RD(c, 0x58, int);
        if (ps < 0xE0 || ps > 0x100)
            continue;
        u8 *f = RD(o, 0xD8, u8 *);
        if (!intx(f))
            continue;
        for (int k = 0; k < F_N; k++)
            for (int j = 0; j < nc[k]; j++)
                if (cand[k][j] == f) {
                    if (!fn[k]) {
                        fn[k] = o;
                        got++;
                    }
                    if (na[k] < 32)
                        alt[k][na[k]++] = o;
                    break;
                }
    }
    for (int a = 0; a < na[F_GOD]; a++)
        for (int b = 0; b < na[F_HEAL]; b++)
            if (RD(alt[F_GOD][a], 0x20, void *) == RD(alt[F_HEAL][b], 0x20, void *)) {
                fn[F_GOD] = alt[F_GOD][a];
                fn[F_HEAL] = alt[F_HEAL][b];
            }
    // can tabani: SetGod ile ayni siniftan olanlari sec
    {
        static const int pr[][2] = {{F_PSEUDO, F_GOD},  {F_SETHP, F_GOD},   {F_TTDGET, F_TTDADJ}, {F_TTDMAX, F_TTDADJ},
                                    {F_STGET, F_STREP}, {F_STMAX, F_STREP}, {F_GIVEIT, F_CUR},    {F_ITCNT, F_CUR},
                                    {F_SEHAS, F_SEADD}, {F_SEREM, F_SEADD}};
        for (int i = 0; i < (int)(sizeof pr / sizeof *pr); i++) {
            int k = pr[i][0], r = pr[i][1];
            void *ok = 0;
            for (int a = 0; a < na[k]; a++)
                if (fn[r] && RD(alt[k][a], 0x20, void *) == RD(fn[r], 0x20, void *))
                    ok = alt[k][a];
            fn[k] = ok;
        }
    }
    for (int k = 0; k < F_N; k++)
        if (na[k] > 1)
            LOG("  %s: %d eslesme", FN[k][0], na[k]);
    resolved = fn[F_PC] && fn[F_PAWN] && fn[F_COMP];
    LOG("nesne=%d, fonksiyon=%d/%d", n, got, F_N);
    for (int k = 0; k < F_N; k++)
        if (!fn[k])
            LOG("  eksik: %s", FN[k][0]);
}

static int call(void *o, int f, void *p) {
    if (!o || !fn[f])
        return 0;
    ProcessEvent(o, fn[f], p);
    return 1;
}

#define CLS(f) (fn[f] ? RD(fn[f], 0x20, void *) : 0)

static int stat(int f, void *p) {
    return call(CLS(f), f, p);
}

static int isA(u8 *o, void *c) {
    for (u8 *k = RD(o, 0x10, u8 *); k; k = RD(k, 0x40, u8 *))
        if (k == c)
            return 1;
    return 0;
}

static void *instance(void *c) {
    void *r = 0;
    if (!c)
        return 0;
    int n = numObj();
    for (int i = 0; i < n; i++) {
        u8 *o = objAt(i);
        if (!o || RD(o, 8, u32) & 0x30 || !RD(o, 0x10, u8 *))
            continue;
        if (isA(o, c))
            r = o;
    }
    return r;
}

static void *pc(void) {
    struct {
        void *r;
    } p = {0};

    stat(F_PC, &p);
    return p.r;
}

static void *pawn(void) {
    struct {
        void *r;
    } p = {0};

    call(pc(), F_PAWN, &p);
    return p.r;
}

static void *comp(int f) {
    struct {
        void *c, *r;
    } p = {CLS(f), 0};

    void *w = pawn();
    if (!w || !p.c)
        return 0;
    call(w, F_COMP, &p);
    return p.r;
}

static int tGod, tAmmo, tEnc, tSlomo = 100, tMin, tTTD, tStam, tInv;
static void *lastPawn;

static int setGod(int v) {
    u8 p[16] = {(u8)v};
    return call(comp(F_GOD), F_GOD, p);
}

static int setPseudo(int v) {
    u8 p[16] = {(u8)v};
    return call(comp(F_GOD), F_PSEUDO, p);
}

static int setEnc(int v) {
    u8 p[16] = {(u8)v};
    return call(comp(F_ENC), F_ENC, p);
}

static int setAmmo(int v) {
    struct {
        void *r;
    } g = {0};

    stat(F_GUS, &g);
    u8 p[16] = {(u8)v};
    if (!g.r || !CLS(F_AMMO) || !isA(g.r, CLS(F_AMMO)))
        return 0;
    return call(g.r, F_AMMO, p);
}

static int setSlomo(int v) {
    struct {
        void *w;
        float t;
        u32 x;
    } p = {pc(), v / 100.f, 0};

    return p.w ? stat(F_SLOMO, &p) : 0;
}

static void tick(void) {
    if (!resolved)
        return;
    void *w = pawn();
    if (!w)
        return;
    int fresh = w != lastPawn;
    lastPawn = w;
    if (tGod)
        setGod(1);
    if (tMin)
        setPseudo(1);
    if (fresh) {
        if (tAmmo)
            setAmmo(1);
        if (tEnc)
            setEnc(1);
        if (tSlomo != 100)
            setSlomo(tSlomo);
    }
}

// --- canli durum (trainer paylasimli bellekten okur)
typedef struct {
    u32 magic, beat;
    int cal;
    u32 mask;
    int ready, level, skill, perk, xp;
    float hp, maxhp, dil;
    int money, god, ammo, enc, paused, objs, sane, ver, dj, matN, minHp, ttd, stam, inv;
} State;

static State *S;
static int lastMoney = -1;

static int has(int v) {
    struct {
        int q;
        u8 r;
        u8 x[11];
    } p = {v, 0};

    stat(F_REQ, &p);
    return p.r;
}

// Para: oyunun "su kadar paran var mi" sorgusuyla; degismediyse 2 cagri, degistiyse ikili arama
static int money(void) {
    if (!fn[F_REQ])
        return -1;
    int m = lastMoney;
    if (m >= 0 && (m == 0 || has(m)) && !has(m + 1))
        return m;
    if (!has(0) || has(0x7ffffffe))
        return lastMoney = -1;
    int lo = 0, hi = 1;
    while (hi < 0x3fffffff && has(hi)) {
        lo = hi;
        hi *= 2;
    }
    if (has(hi))
        hi = 0x7ffffffe;
    while (lo + 1 < hi) {
        int c = lo + (hi - lo) / 2;
        if (has(c))
            lo = c;
        else
            hi = c;
    }
    return lastMoney = lo;
}

static float getF(void *o, int f) {
    u8 p[32] = {0};
    return call(o, f, p) ? *(float *)p : -1;
}

static int getB(void *o, int f) {
    u8 p[32] = {0};
    return call(o, f, p) ? p[0] : -1;
}

// cift ziplama yetenegi (0x24): -1 bilinmiyor
static int *matN(void) {
    if (!gameData)
        return 0;
    u8 *g = gameData();
    if (!g)
        return 0;
    u8 *a = RD(g, offData, u8 *);
    return a ? &RD(a, offMatN, int) : 0;
}

static int hasDJ(void) {
    u8 p[16] = {0x24};
    return call(pawn(), F_ABIL, p) ? p[1] : -1;
}

// sinifi oyunun kendi yukleyicisiyle getir (bellekteyse aninda doner)
static u64 toName(const wchar_t *s) {
    struct {
        const wchar_t *d;
        int n, m;
        u64 r;
    } q = {s, (int)wcslen(s) + 1, (int)wcslen(s) + 1, 0};

    stat(F_TONAME, &q);
    return q.r;
}

static void *loadClass(u64 pkg, u64 asset) {
    struct {
        u64 weak, pkg, asset;
        void *sub;
        int n, m;
        void *r;
    } q = {0, pkg, asset, 0, 0, 0, 0};

    return pkg && asset && stat(F_LOADC, &q) ? q.r : 0;
} // TSoftClassPtr + donus

// gorunmezlik: oyunun kendi kamuflaj etkisi. Suresi dolunca yeniden eklenir, kapatinca kaldirilir.
static void *camo(void) {
    static u64 p, a;
    if (!p) {
        p = toName(L"/Game/Blueprints/StatusEffects/Camouflaged/SE_Camouflaged");
        a = toName(L"SE_Camouflaged_C");
    }
    return loadClass(p, a);
}

static int hasCamo(void *m, void *c) {
    struct {
        void *c;
        u8 r, x[7];
    } q = {c};

    return call(m, F_SEHAS, &q) ? q.r : 0;
}

static int setInv(int on) {
    if (!fn[F_SEADD] || !fn[F_SEHAS] || !fn[F_SEREM])
        return 0;
    void *m = comp(F_SEADD), *c = m ? camo() : 0;
    if (!c)
        return 0;
    int h = hasCamo(m, c);
    if (!on) {
        struct {
            void *c;
            u64 x;
        } q = {c};

        if (h)
            call(m, F_SEREM, &q);
        return 1;
    }
    if (h)
        return 1;
    u8 q[0x80] = {0};
    RD(q, 0, void *) = c;
    RD(q, 8, void *) = pawn();
    RD(q, 0x10 + 0x48, float) = -1;
    RD(q, 0x10 + 0x54, int) = 1; // etki ozelliklerinin oyundaki varsayilanlari
    call(m, F_SEADD, q);
    return hasCamo(m, c);
}

static void snapshot(void) {
    if (!S)
        return;
    S->beat++;
    static DWORD next;
    DWORD now = GetTickCount();
    if (S->cal != 1) {
        if ((int)(now - next) < 0)
            return;
        next = now + 2000;
        resolve();
        u32 m = 0;
        for (int i = 0; i < F_TTDADJ; i++)
            if (fn[i])
                m |= 1u << i;
        if (fn[F_TTDADJ] && fn[F_TTDGET] && fn[F_TTDMAX])
            m |= 1u << F_TTDADJ;
        if (fn[F_STREP] && fn[F_STGET] && fn[F_STMAX])
            m |= 1u << F_STREP;
        if (fn[F_GIVEIT] && fn[F_ITCNT] && fn[F_LOADC] && fn[F_TONAME])
            m |= 1u << 30;
        if (fn[F_SEADD] && fn[F_SEHAS] && fn[F_SEREM] && fn[F_LOADC] && fn[F_TONAME])
            m |= 1u << 31;
        S->mask = m;
        S->objs = numObj();
        if (!resolved)
            return;
        S->cal = 1;
        LOG("kalibre edildi, maske=%x", m);
    }
    u8 *pn = pawn(), *in = pn ? comp(F_XP) : 0;
    if (!in) {
        S->ready = 0;
        lastMoney = -1;
        return;
    }
    if (offPerk) {
        S->level = RD(in, offPerk - 4, int);
        S->perk = RD(in, offPerk, int);
        S->skill = RD(in, offSkill, int);
        S->xp = RD(in, offSkill - 4, int);
        int ok = S->level >= 0 && S->level <= 200 && S->perk >= 0 && S->perk < 100000 && S->skill >= 0 &&
                 S->skill < 100000 && S->xp >= 0;
        if (ok != S->sane)
            LOG("offset kontrolu=%d lv=%d sk=%d pk=%d xp=%d", ok, S->level, S->skill, S->perk, S->xp);
        S->sane = ok;
    } else
        S->sane = 0;
    void *hc = comp(F_GOD);
    S->hp = getF(hc, F_HP);
    S->maxhp = getF(hc, F_MAXHP);
    S->god = getB(hc, F_GGOD);
    // menu / yukleme ekranindaki gecici karakter: cani yok. Bu durumda hicbir komut calismaz.
    if (!(S->hp > 0 && S->maxhp > 0)) {
        if (S->ready)
            LOG("oyun menude ya da yukleniyor, komutlar kapali");
        S->ready = 0;
        lastMoney = -1;
        return;
    }
    // can tabani: oyunun yari-olumsuzlugu olumu engeller, buradan da can esigin altina inince geri cekilir
    if (tMin && hc && fn[F_SETHP] && S->hp > 0 && S->maxhp > 0 && S->hp < tMin) {
        struct {
            float h;
            u32 x;
            void *ins;
            u8 bp;
            u8 y[7];
        } q = {tMin < S->maxhp ? (float)tMin : S->maxhp, 0, 0, 0};

        call(hc, F_SETHP, &q);
    }
    S->minHp = tMin;
    // TTD ve stamina: eksildikce oyunun kendi doldurma fonksiyonuyla tamamla
    for (int i = 0; i < 2; i++) {
        int on = i ? tStam : tTTD, fa = i ? F_STREP : F_TTDADJ, fg = i ? F_STGET : F_TTDGET,
            fm = i ? F_STMAX : F_TTDMAX;
        if (!on || !fn[fa] || !fn[fg] || !fn[fm])
            continue;
        void *c = comp(fa);
        if (!c)
            continue;
        float v = getF(c, fg), mx = getF(c, fm);
        if (v >= 0 && mx > 0 && v < mx) {
            struct {
                float a;
                u32 x[3];
            } q = {mx - v};

            call(c, fa, &q);
        }
    }
    {
        static DWORD sonraki;
        if (tInv && (int)(now - sonraki) >= 0 && !setInv(1))
            sonraki = now + 1000;
    }
    S->ttd = tTTD;
    S->stam = tStam;
    S->inv = tInv;
    {
        struct {
            void *r;
        } g = {0};

        stat(F_GUS, &g);
        S->ammo = g.r && CLS(F_AMMO) && isA(g.r, CLS(F_AMMO)) ? getB(g.r, F_GAMMO) : -1;
    }
    S->enc = tEnc;
    {
        struct {
            void *w;
            u8 r;
            u8 x[7];
        } q = {pc()};

        S->paused = stat(F_PAUSED, &q) ? q.r : 0;
    }
    {
        struct {
            void *w;
            float r;
            u32 x;
        } q = {pc()};

        S->dil = stat(F_GSLOMO, &q) ? q.r : -1;
    }
    S->dj = hasDJ();
    {
        int *m = matN();
        S->matN = m ? *m : -1;
    }
    S->money = money();
    if (!S->ready)
        LOG("kayit yuklendi: lv=%d skill=%d perk=%d xp=%d para=%d can=%.0f/%.0f", S->level, S->skill, S->perk, S->xp,
            S->money, S->hp, S->maxhp);
    S->ready = 1;
}

// --- esya verme: sinifi oyunun kendi yukleyicisiyle yukle, envantere koy, adedi okuyup dogrula
static int itemCount(void *c) {
    struct {
        void *w, *c;
        int r, x;
    } q = {pawn(), c, 0, 0};

    return stat(F_ITCNT, &q) ? q.r : -1;
}

// sandik anahtari (Advanced Decryption Key) esya listesinde degil, kendi komutu var (28)
#define ANAHTAR L"/Game/Blueprints/Item/Collectibles/Collectible_ED_LockboxKey"
static int givePath(const wchar_t *yol, int kac);

static int giveItem(int a0) {
    int i = a0 & 0xffff, kac = a0 >> 16;
    if (kac < 1 || kac > 1000)
        kac = 1;
    if (i < 0 || i >= (int)(sizeof ITEMS / sizeof *ITEMS))
        return 0;
    return givePath(ITEMS[i], kac);
}

static int givePath(const wchar_t *yol, int kac) {
    if (!fn[F_GIVEIT] || !fn[F_ITCNT] || !fn[F_LOADC] || !fn[F_TONAME])
        return 0;
    wchar_t a[200];
    swprintf(a, 200, L"%ls_C", wcsrchr(yol, L'/') + 1);
    void *c = loadClass(toName(yol), toName(a));
    if (!c) {
        LOG("esya yuklenemedi: %ls", a);
        return 0;
    }
    int once = itemCount(c);

    struct {
        void *c;
        int n;
        u8 bildir, ses, x[2];
    } g = {c, kac, 1, 1};

    if (!stat(F_GIVEIT, &g))
        return 0;
    int sonra = itemCount(c);
    LOG("esya %ls: adet %d -> %d", a, once, sonra);
    return sonra > once ? 2 : 1;
}

// donus: 0 = basarisiz
static int alive(void) {
    void *hc = comp(F_GOD);
    float h = getF(hc, F_HP), m = getF(hc, F_MAXHP);
    return S && S->ready && h > 0 && m > 0;
}

static INT_PTR cmd(int c, int a) {
    if (!resolved)
        return c == 0;
    if (c > 0 && c < 30 && !alive()) {
        LOG("komut %d reddedildi: oyun menude ya da yukleniyor", c);
        return 0;
    }

    struct {
        int v;
        int pad[7];
    } p = {a};

    u8 *info;
    switch (c) {
        case 0:
            return 1 | (pawn() ? 2 : 0);
        case 1: {
            struct {
                void *w;
                int n, x;
            } q = {pawn(), a, 0};

            return q.w ? stat(F_CUR, &q) : 0;
        }
        case 2:
            info = comp(F_XP);
            if (!info || !offSkill || !S || !S->sane)
                return 0;
            {
                int *s = &RD(info, offSkill, int);
                long long t = (long long)*s + a;
                *s = t > 999 ? 999 : t < 0 ? 0 : (int)t;
            }
            return 1;
        case 3:
            return call(comp(F_XP), F_PERK, &p);
        case 4:
            return call(comp(F_XP), F_XP, &p);
        case 5:
            return call(comp(F_XP), F_GIVESK, &p);
        case 6:
            return call(pawn(), F_RESPEC, &p);
        case 7:
            return call(comp(F_HEAL), F_HEAL, &p);
        case 8:
            return call(instance(CLS(F_CPERK)), F_CPERK, &p);
        case 9:
            tSlomo = a;
            return setSlomo(a);
        case 13: {
            void *inv = comp(F_ENC);
            if (!inv || !fn[F_GIVEMAT])
                return 0;
            int *m = matN(), old = m ? *m : 0;
            if (m && a > 0)
                *m = a > 99999 ? 99999 : a;
            int r = call(inv, F_GIVEMAT, &p);
            if (m)
                *m = old;
            return r;
        }
        case 14:
            return call(comp(F_ENC), F_ADDREC, &p);
        case 12: {
            int h = hasDJ();
            if (h >= 0 && h == (a != 0))
                return 1;
        }
            return call(comp(F_XP), F_DJ, &p);
        case 20:
            tGod = a;
            return setGod(a);
        case 24:
            tTTD = a != 0;
            return fn[F_TTDADJ] && fn[F_TTDGET] && fn[F_TTDMAX];
        case 25:
            tStam = a != 0;
            return fn[F_STREP] && fn[F_STGET] && fn[F_STMAX];
        case 26:
            return giveItem(a);
        case 28:
            return a < 1 || a > 50 ? 0 : givePath(ANAHTAR, a);
        case 27:
            if (a) {
                tInv = setInv(1);
                return tInv;
            }
            tInv = 0;
            return setInv(0);
        case 23:
            tMin = a > 0 ? a : 0;
            return setPseudo(a > 0);
        case 21:
            tAmmo = a;
            return setAmmo(a);
        case 22:
            tEnc = a;
            return setEnc(a);
        case 30:
        case 31:
        case 32:
            if (!offPerk)
                return 0;
            info = comp(F_XP);
            if (!info)
                return 0;
            return 1 + (u32)RD(info, c == 30 ? offPerk - 4 : c == 31 ? offSkill : offPerk, int);
        case 40:
            if (tGod)
                setGod(0);
            if (tAmmo)
                setAmmo(0);
            if (tEnc)
                setEnc(0);
            if (tMin)
                setPseudo(0);
            if (tInv)
                setInv(0);
            if (tSlomo != 100)
                setSlomo(100);
            tGod = tAmmo = tEnc = tMin = tTTD = tStam = tInv = 0;
            tSlomo = 100;
            return 1;
    }
    return 0;
}

#define TID 0x70572

static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
    if (m == msgId) {
        static int busy;
        if (busy)
            return 0x7A000000;
        busy = 1;
        INT_PTR r = cmd((int)w, (int)l);
        busy = 0;
        if (w < 30 || w >= 40)
            if (w)
                LOG("komut %d (%d) -> %lld", (int)w, (int)l, (long long)r);
        return 0x7A000000 + r;
    }
    if (m == WM_TIMER && w == TID) {
        static int n;
        snapshot();
        if (++n % 6 == 0)
            tick();
        return 0;
    }
    return CallWindowProcW(oldProc, h, m, w, l);
}

static BOOL CALLBACK ew(HWND h, LPARAM l) {
    DWORD p;
    GetWindowThreadProcessId(h, &p);
    wchar_t c[64];
    GetClassNameW(h, c, 64);
    if (p == GetCurrentProcessId() && !wcscmp(c, L"UnrealWindow") && IsWindowVisible(h)) {
        hwnd = h;
        return 0;
    }
    return 1;
}

static DWORD WINAPI mainT(void *x) {
    wchar_t f[600];
    GetModuleFileNameW(self, f, 560);
    wchar_t *s = wcsrchr(f, L'\\');
    wcscpy(s + 1, L"trainer.log");
    lg = _wfopen(f, L"w");
    msgId = RegisterWindowMessageW(L"TOW2Trainer.Cmd");
    LOG("basladi");
    {
        wchar_t mn[64];
        swprintf(mn, 64, L"Local\\TOW2Trainer.%lu", GetCurrentProcessId());
        HANDLE mh = CreateFileMappingW(INVALID_HANDLE_VALUE, 0, PAGE_READWRITE, 0, 4096, mn);
        S = mh ? MapViewOfFile(mh, FILE_MAP_WRITE, 0, 0, 4096) : 0;
        if (S) {
            memset(S, 0, sizeof *S);
            S->magic = 0x32574F54;
            S->ver = 9;
        }
    }
    if (!initStatic()) {
        LOG("HATA: oyun surumu taninmadi");
        if (S)
            S->cal = 2;
        return 0;
    }
    while (!hwnd) {
        EnumWindows(ew, 0);
        Sleep(300);
    }
    while (*gObjects == 0 || numObj() < 20000)
        Sleep(300);
    DWORD pid = GetCurrentProcessId();
    ChangeWindowMessageFilterEx(hwnd, msgId, MSGFLT_ALLOW, 0);
    oldProc = (WNDPROC)GetWindowLongPtrW(hwnd, GWLP_WNDPROC);
    SetWindowLongPtrW(hwnd, GWLP_WNDPROC, (LONG_PTR)proc);
    SetTimer(hwnd, TID, 150, 0);
    (void)pid;
    LOG("hazir");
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
