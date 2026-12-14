// Nivalis Nights - oyun ici modul (Unity IL2CPP). Her seyi isimden bulur, oyunun kendi islevlerini ana is parcaciginda
// cagirir. Kod yamasi yok: yalnizca pencere mesajlari dinlenir, il2cpp_* dis aciklari kullanilir.
#include <windows.h>
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <math.h>
typedef uint8_t u8;
typedef uint32_t u32;
typedef void O; // O: oyun nesnesi
#define RD(p, o, T) (*(T *)((u8 *)(p) + (o)))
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

// --- il2cpp dis aciklari
#define API(X)                                                                                                         \
    X(void *, domain_get, (void))                                                                                      \
    X(void **, domain_get_assemblies, (void *, size_t *))                                                              \
    X(void *, assembly_get_image, (void *)) X(const char *, image_get_name, (void *))                                  \
        X(void *, thread_current, (void)) X(void *, class_from_name, (void *, const char *, const char *))             \
            X(void *, class_get_parent, (void *)) X(const char *, class_get_name, (void *))                            \
                X(void *, class_get_method_from_name, (void *, const char *, int))                                     \
                    X(void *, class_get_field_from_name, (void *, const char *))                                       \
                        X(void *, class_get_static_field_data, (void *)) X(size_t, field_get_offset, (void *))         \
                            X(void *, field_get_parent, (void *)) X(void, field_static_get_value, (void *, void *))    \
                                X(void, field_static_set_value, (void *, void *))                                      \
                                    X(void *, object_get_class, (void *)) X(void *, object_unbox, (void *))            \
                                        X(void *, object_get_virtual_method, (void *, void *))                         \
                                            X(void *, runtime_invoke, (void *, void *, void **, void **))              \
                                                X(void *, string_new, (const char *)) X(u32, array_length, (void *))
#define X(r, n, a) static r(*n) a;
API(X)
#undef X

static int loadApi(HMODULE g) {
    int ok = 1;
#define X(r, n, a)                                                                                                     \
    if (!(n = (void *)GetProcAddress(g, "il2cpp_" #n))) {                                                              \
        LOG("eksik: il2cpp_" #n);                                                                                      \
        ok = 0;                                                                                                        \
    }
    API(X)
#undef X
    return ok;
}

enum {
    C_PM,
    C_SLEEP,
    C_CURF,
    C_SKILL,
    C_INSP,
    C_TIME,
    C_GREEN,
    C_BOAT,
    C_MEAL,
    C_FISH,
    C_PCHAR,
    C_PCTRL,
    C_INV,
    C_STATE,
    C_STAT,
    C_BCTRL,
    C_PLAYER,
    C_N
};

static const char *CN[C_N][2] = {{"Nivalis", "PlayerManager"},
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
                                 {0, 0}};
static void *K[C_N];

enum {
    M_RECV,
    M_SETMONEY,
    M_FURN,
    M_GETSTAT,
    M_SETSTAT,
    M_ADDXP,
    M_GETXP,
    M_AWARD,
    M_PAUSE,
    M_UNPAUSE,
    M_FF,
    M_FINDBOAT,
    M_SETFUEL,
    M_DRIVEN,
    M_CAP,
    M_RECIPES,
    M_FISHALL,
    M_PID,
    M_N
};

static const struct {
    int c;
    const char *n;
    int a;
} MN[M_N] = {{C_INV, "ReceiveMoney", 1},
             {C_INV, "set_Money", 1},
             {C_INV, "AddAllFurniture", 0},
             {C_STATE, "GetStatValue", 1},
             {C_STATE, "SetStat", 2},
             {C_SKILL, "AddExperience", 3},
             {C_SKILL, "GetPlayerSkillExperience", 1},
             {C_INSP, "AwardPoints", 2},
             {C_TIME, "Dev_Pause", 0},
             {C_TIME, "Dev_UnPause", 0},
             {C_TIME, "Dev_FastForward", 1},
             {C_BOAT, "FindBoat", 0},
             {C_BOAT, "set_Fuel", 1},
             {C_PCHAR, "get_DrivenBoat", 0},
             {C_BCTRL, "get_FuelCapacity", 0},
             {C_MEAL, "DiscoverAllRecipes", 0},
             {C_FISH, "UnlockAllFish", 0},
             {C_PLAYER, "get_Id", 0}};

static void *M[M_N];

enum {
    F_LOCAL,
    F_PSTATE,
    F_PCHR,
    F_PINV,
    F_RANK,
    F_MONEY,
    F_SENERGY,
    F_CENERGY,
    F_RANGE,
    F_SKILLS,
    F_POINTS,
    F_AWARE,
    F_TLOCK,
    F_CTRL,
    F_WALK,
    F_SPRINT,
    F_FUEL,
    F_INIT,
    F_N
};

static const struct {
    int c;
    const char *n;
} FN[F_N] = {{C_PM, "_localPlayer"},        {C_PLAYER, "_state"},     {C_PLAYER, "_character"},
             {C_PLAYER, "inventory"},       {C_PLAYER, "rank"},       {C_INV, "_money"},
             {C_SLEEP, "energyStat"},       {C_CURF, "energyStat"},   {C_STAT, "valueRange"},
             {C_SKILL, "_allSkills"},       {C_INSP, "inspPoints"},   {C_CURF, "_awarness"},
             {C_TIME, "_internalIsPaused"}, {C_PCHAR, "_controller"}, {C_PCTRL, "defaultMoveSpeed"},
             {C_PCTRL, "sprintSpeed"},      {C_BOAT, "fuel"},         {C_PCHAR, "_isInitialized"}};

static int F[F_N]; // 0: bulunamadi
static void *inst[C_N], *sDay, *sHour, *sMin, *sFF, *sGrow;

static void *good(void *m) {
    return m && RD(m, 0, void *) && RD(m, 8, void *) ? m : 0;
} // islev govdesi ve cagirici dolu mu

static void member(int c) {
    for (int i = 0; i < M_N; i++)
        if (MN[i].c == c && K[c]) {
            M[i] = good(class_get_method_from_name(K[c], MN[i].n, MN[i].a));
            if (!M[i])
                LOG("  yok: %s.%s", class_get_name(K[c]), MN[i].n);
        }
    for (int i = 0; i < F_N; i++)
        if (FN[i].c == c && K[c]) {
            void *f = class_get_field_from_name(K[c], FN[i].n);
            F[i] = f ? (int)field_get_offset(f) : 0;
            if (!f)
                LOG("  yok: %s.%s", class_get_name(K[c]), FN[i].n);
        }
}

static void *sfield(int c, const char *n) {
    return K[c] ? class_get_field_from_name(K[c], n) : 0;
}

static int resolve(void) {
    if (!thread_current())
        return 0;
    void *d = domain_get();
    if (!d)
        return 0;
    size_t n = 0;
    void **a = domain_get_assemblies(d, &n), *img = 0;
    for (size_t i = 0; a && i < n; i++) {
        void *g = assembly_get_image(a[i]);
        const char *s = g ? image_get_name(g) : 0;
        if (s && (!strcmp(s, "Assembly-CSharp.dll") || !strcmp(s, "Assembly-CSharp")))
            img = g;
    }
    if (!img)
        return 0;
    for (int i = 0; i < C_N; i++)
        if (CN[i][0]) {
            K[i] = class_from_name(img, CN[i][0], CN[i][1]);
            if (!K[i])
                LOG("sinif yok: %s", CN[i][1]);
            else
                member(i);
        }
    static const int sing[] = {C_PM, C_SLEEP, C_CURF, C_SKILL, C_INSP, C_TIME, C_FISH};
    for (int i = 0; i < (int)(sizeof sing / sizeof *sing); i++)
        inst[sing[i]] = sfield(sing[i], "_instance");
    inst[C_MEAL] = sfield(C_MEAL, "<Instance>k__BackingField");
    sDay = sfield(C_TIME, "GameplayGameDay");
    sHour = sfield(C_TIME, "ClockHour");
    sMin = sfield(C_TIME, "ClockMinute");
    sFF = sfield(C_TIME, "<IsFastForwarding>k__BackingField");
    sGrow = sfield(C_GREEN, "debugSpeedUp");
    int ok = K[C_PM] && inst[C_PM] && F[F_LOCAL] && K[C_INV] && F[F_MONEY];
    LOG("siniflar hazir=%d", ok);
    return ok ? 1 : -1;
}

// statik alan: sinif henuz kurulmadiysa dokunma
static int sget(void *f, void *out) {
    if (!f || !class_get_static_field_data(field_get_parent(f)))
        return 0;
    field_static_get_value(f, out);
    return 1;
}

static int sInt(void *f) {
    int v = 0;
    return sget(f, &v) ? v : -1;
}

static int sBool(void *f) {
    u8 v = 0;
    return sget(f, &v) ? v : 0;
}

static O *alive(O *o) {
    return o && RD(o, 0x10, void *) ? o : 0;
} // Unity nesnesi yok edilmis mi (m_CachedPtr)

static O *one(int c) {
    O *o = 0;
    return sget(inst[c], &o) ? alive(o) : 0;
}

static O *call(int m, O *o, void **a, int *ok) {
    void *ex = 0;
    *ok = 0;
    if (!M[m])
        return 0;
    O *r = runtime_invoke(M[m], o, a, &ex);
    if (ex) {
        static int n;
        if (n++ < 40)
            LOG("%s: oyun hata dondurdu (%s)", MN[m].n, class_get_name(object_get_class(ex)));
        return 0;
    }
    *ok = 1;
    return r;
}

static int does(int m, O *o, void **a) {
    int ok;
    call(m, o, a, &ok);
    return ok;
}

static float callF(int m, O *o, void **a) {
    int ok;
    O *r = call(m, o, a, &ok);
    return ok && r ? *(float *)object_unbox(r) : NAN;
}

// --- durum (Niv.cs ile ayni sira)
enum { T_EN, T_MON, T_TIME, T_CURF, T_FUEL, T_GROW, T_COUNT };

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

static State *S;
static int tog[T_COUNT], speed = 100, keep = -1;
static O *lastInv;
static void *lastNat;
static const char *SK[6] = {"Barter", "Boat", "Farming", "Fishing", "Management", "Social"};
static O *P, *inv, *chr; // yalnizca tek mesaj islenirken gecerli, sonraki ise saklanmaz

static int player(void) {
    P = inv = chr = 0;
    O *pm = one(C_PM);
    if (!pm)
        return 0;
    P = RD(pm, F[F_LOCAL], O *);
    if (!P)
        return 0;
    if (!K[C_PLAYER]) {
        K[C_PLAYER] = object_get_class(P);
        member(C_PLAYER);
    }
    if (!F[F_PINV] || !F[F_PCHR])
        return 0;
    inv = alive(RD(P, F[F_PINV], O *));
    chr = alive(RD(P, F[F_PCHR], O *));
    return inv && chr && (!F[F_INIT] || RD(chr, F[F_INIT], u8));
}

static O *energyStat(void) {
    O *m = one(C_SLEEP), *s = m && F[F_SENERGY] ? alive(RD(m, F[F_SENERGY], O *)) : 0;
    if (s)
        return s;
    m = one(C_CURF);
    return m && F[F_CENERGY] ? alive(RD(m, F[F_CENERGY], O *)) : 0;
}

static O *skill(int i) {
    O *c = one(C_SKILL), *a = c && F[F_SKILLS] ? RD(c, F[F_SKILLS], O *) : 0;
    if (!a)
        return 0;
    u32 n = array_length(a);
    size_t L = strlen(SK[i]);
    for (u32 k = 0; k < n && k < 64; k++) {
        O *s = alive(RD(a, 0x20 + k * 8, O *));
        const char *nm = s ? class_get_name(object_get_class(s)) : 0;
        if (nm && !strncmp(nm, SK[i], L) && !strcmp(nm + L, "SkillLevels"))
            return s;
    }
    return 0;
}

static int points(void) {
    O *m = one(C_INSP), *v = m && F[F_POINTS] ? alive(RD(m, F[F_POINTS], O *)) : 0;
    if (!v)
        return -1;
    void *g = class_get_method_from_name(object_get_class(v), "get_Value", 0);
    if (!g)
        return -1;
    g = good(object_get_virtual_method(v, g));
    if (!g)
        return -1;
    void *ex = 0;
    O *r = runtime_invoke(g, v, 0, &ex);
    return r && !ex ? *(int *)object_unbox(r) : -1;
}

// hiz: yurume ve kosu taban hizlari birlikte olceklenir; ilk degerler saklanir
static float w0, r0, w1, r1;
static O *spO;
static void *spN;

static O *ctrl(void) {
    return chr && F[F_CTRL] && F[F_WALK] && F[F_SPRINT] ? alive(RD(chr, F[F_CTRL], O *)) : 0;
}

static int applySpeed(void) {
    O *c = ctrl();
    if (!c)
        return 0;
    float *w = &RD(c, F[F_WALK], float), *r = &RD(c, F[F_SPRINT], float);
    void *nat = RD(c, 0x10, void *);
    if (spO != c || spN != nat || *w != w1 || *r != r1) {
        if (speed == 100)
            return 1;
        if (!(*w > .1f && *w < 100 && *r > .1f && *r < 200)) {
            LOG("hiz degerleri beklenmedik: %f %f", *w, *r);
            return 0;
        }
        spO = c;
        spN = nat;
        w0 = *w;
        r0 = *r;
    }
    *w = w1 = w0 * speed / 100;
    *r = r1 = r0 * speed / 100;
    if (speed == 100)
        spO = 0;
    return 1;
}

static int setTime(int on) {
    O *t = one(C_TIME);
    if (!t || !F[F_TLOCK])
        return 0;
    if (on == (RD(t, F[F_TLOCK], void *) != 0))
        return 1;
    return does(on ? M_PAUSE : M_UNPAUSE, t, 0);
}

static int setGrow(u8 on) {
    if (!sGrow || !class_get_static_field_data(field_get_parent(sGrow)))
        return 0;
    field_static_set_value(sGrow, &on);
    return 1;
}

static void hold(void) { // acik hileler: surekli korunanlar
    int m = RD(inv, F[F_MONEY], int);
    if (tog[T_MON] && keep > m) {
        void *a[] = {&keep};
        if (does(M_SETMONEY, inv, a))
            m = RD(inv, F[F_MONEY], int);
    }
    keep = m;
    S->cents = m;
    O *st = energyStat(), *ps = F[F_PSTATE] ? RD(P, F[F_PSTATE], O *) : 0;
    S->en = -1;
    S->enMax = 0;
    if (st && ps && F[F_RANGE]) {
        void *a[] = {st};
        float v = callF(M_GETSTAT, ps, a), mx = RD(st, F[F_RANGE] + 4, float);
        if (isfinite(v) && mx > 0) {
            if (tog[T_EN] && v < mx - .001f) {
                void *b[] = {st, &mx};
                if (does(M_SETSTAT, ps, b))
                    v = mx;
            }
            S->en = v;
            S->enMax = mx;
        }
    }
    if (tog[T_CURF]) {
        O *c = one(C_CURF);
        if (c)
            RD(c, F[F_AWARE], float) = -4;
    } // eksi deger: tek seferde buyuk artis (hirsizlik) bile esige ulasamaz
    if (tog[T_TIME] && !sBool(sFF))
        setTime(1);
    if (speed != 100)
        applySpeed();
    if (tog[T_GROW])
        setGrow(1);
    if (tog[T_FUEL]) {
        int ok;
        O *b = alive(call(M_DRIVEN, chr, 0, &ok));
        if (b) {
            float cap = callF(M_CAP, b, 0);
            O *g = call(M_FINDBOAT, 0, 0, &ok);
            if (g && cap > 0 && cap < 1e6f && RD(g, F[F_FUEL], float) < cap) {
                void *a[] = {&cap};
                does(M_SETFUEL, g, a);
            }
        }
    }
}

static u32 caps(void) {
    u32 c = 0;
#define B(i, e)                                                                                                        \
    if (e)                                                                                                             \
    c |= 1u << (i)
    B(0, S->en >= 0 && M[M_SETSTAT]);
    B(1, M[M_SETMONEY]);
    B(2, M[M_PAUSE] && M[M_UNPAUSE] && F[F_TLOCK] && one(C_TIME));
    B(3, F[F_AWARE] && one(C_CURF));
    B(4, M[M_DRIVEN] && M[M_CAP] && M[M_FINDBOAT] && M[M_SETFUEL] && F[F_FUEL]);
    B(5, sGrow && class_get_static_field_data(field_get_parent(sGrow)));
    B(6, M[M_RECV]);
    B(7, M[M_AWARD] && S->insp >= 0);
    B(8, M[M_FF] && one(C_TIME));
    B(9, ctrl());
    B(10, M[M_RECIPES] && one(C_MEAL));
    B(11, M[M_FISHALL] && one(C_FISH));
    B(12, M[M_FURN]);
    for (int i = 0; i < 6; i++)
        B(16 + i, S->lv[i] >= 0 && M[M_ADDXP]);
    return c;
}

static void slow(void) {
    S->insp = points();
    S->rank = F[F_RANK] ? RD(P, F[F_RANK], int) : -1;
    O *c = one(C_SKILL);
    for (int i = 0; i < 6; i++) {
        S->lv[i] = -1;
        O *s = skill(i);
        if (!s || !c)
            continue;
        int ok;
        void *a[] = {s};
        O *r = call(M_GETXP, c, a, &ok);
        if (ok && r) {
            u8 *v = object_unbox(r);
            S->xp[i] = RD(v, 0, float);
            S->lv[i] = RD(v, 4, int);
        }
    }
    S->can = caps();
}

static void tick(void) {
    static DWORD next, since;
    static int n;
    if (!S)
        return;
    S->beat++;
    DWORD now = GetTickCount();
    if (S->cal != 1) {
        if (S->cal == 2 || (int)(now - next) < 0)
            return;
        next = now + 1500;
        int r = resolve();
        if (r < 0)
            S->cal = 2;
        if (r > 0)
            S->cal = 1;
        return;
    }
    if (!player()) {
        if (S->ready)
            LOG("menu ya da yukleme");
        S->ready = 0;
        S->can = 0;
        since = 0;
        keep = -1;
        lastInv = 0;
        return;
    }
    void *nat = RD(inv, 0x10, void *);
    if (inv != lastInv || nat != lastNat) {
        lastInv = inv;
        lastNat = nat;
        keep = -1;
        since = 0;
        S->ready = 0;
    } // baska kayit: onceki paranin izi kalmasin
    if (!since)
        since = now ? now : 1;
    if (now - since < 1500)
        return; // oyun kayit degerlerini yerlestirsin
    hold();
    S->day = sInt(sDay);
    S->hour = sInt(sHour);
    S->min = sInt(sMin);
    if (!S->ready || ++n % 6 == 0)
        slow();
    u32 t = 0;
    for (int i = 0; i < T_COUNT; i++)
        t |= tog[i] ? 1u << i : 0;
    S->tog = t;
    S->speed = speed;
    if (!S->ready) {
        LOG("kayit yuklendi: para=%d enerji=%.2f/%.2f gun=%d %02d:%02d ilham=%d hileler=%x", S->cents, S->en, S->enMax,
            S->day, S->hour, S->min, S->insp, S->can);
        for (int i = 0; i < 6; i++)
            LOG("  %s: seviye %d xp %.1f", SK[i], S->lv[i], S->xp[i]);
        S->ready = 1;
    }
}

static void off(void) {
    int p = player();
    if (tog[T_TIME])
        setTime(0);
    if (tog[T_GROW])
        setGrow(0);
    if (tog[T_CURF]) {
        O *c = one(C_CURF);
        if (c)
            RD(c, F[F_AWARE], float) = 0;
    }
    speed = 100;
    if (p)
        applySpeed();
    memset(tog, 0, sizeof tog);
}

// donus: 0 basarisiz, 1 tamam
static int cmd(int c, int a) {
    if (c == 0)
        return 1;
    if (!S || S->cal != 1)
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
            void *x[] = {&a};
            if (a < 1)
                return 0;
            ok = does(M_RECV, inv, x);
            keep = RD(inv, F[F_MONEY], int);
            S->cents = keep;
            return ok;
        }
        case 2: {
            int i = a >> 24;
            float v = (float)(a & 0xffffff);
            if (i < 0 || i > 5 || v < 1)
                return 0;
            O *s = skill(i), *k = one(C_SKILL);
            if (!s || !k)
                return 0;
            int id = 0, o;
            O *r = call(M_PID, P, 0, &o);
            if (o && r)
                id = *(int *)object_unbox(r);
            void *x[] = {s, &id, &v};
            ok = does(M_ADDXP, k, x);
            break;
        }
        case 3: {
            O *m = one(C_INSP);
            void *x[] = {&a, string_new("GameBuddy")};
            ok = m && does(M_AWARD, m, x);
            break;
        }
        case 4: {
            O *t = one(C_TIME);
            float h = (float)a;
            void *x[] = {&h};
            if (!t || a < 1 || a > 24 || sBool(sFF))
                return 0;
            ok = does(M_FF, t, x);
            break;
        }
        case 5: {
            O *m = one(C_MEAL);
            ok = m && does(M_RECIPES, m, 0);
            break;
        }
        case 6: {
            O *m = one(C_FISH);
            ok = m && does(M_FISHALL, m, 0);
            break;
        }
        case 7:
            ok = does(M_FURN, inv, 0);
            break;
        case 9:
            if (a < 50 || a > 300)
                return 0;
            speed = a;
            ok = applySpeed();
            if (!ok)
                speed = 100;
            S->speed = speed;
            return ok;
        case 20:
        case 21:
        case 22:
        case 23:
        case 24:
        case 25: {
            int i = c - 20;
            a = a != 0;
            if (a && !(S->can >> i & 1))
                return 0;
            if (i == T_TIME && !setTime(a))
                return 0;
            if (i == T_GROW && !setGrow(a))
                return 0;
            if (i == T_CURF && !a) {
                O *k = one(C_CURF);
                if (k)
                    RD(k, F[F_AWARE], float) = 0;
            }
            tog[i] = a;
            S->tog = (S->tog & ~(1u << i)) | (u32)a << i;
            return 1;
        }
    }
    slow();
    return ok;
}

#define TID 0x70573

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
    if (wcscmp(c, L"UnityWndClass"))
        return 1;
    hwnd = h;
    return 0;
}

static DWORD WINAPI mainT(void *x) {
    wchar_t f[600];
    GetModuleFileNameW(self, f, 560);
    wchar_t *s = wcsrchr(f, L'\\');
    wcscpy(s + 1, L"nivalis.log");
    lg = _wfopen(f, L"w");
    LOG("basladi");
    msgId = RegisterWindowMessageW(L"GameBuddy.Niv.Cmd");
    wchar_t mn[64];
    swprintf(mn, 64, L"Local\\GameBuddy.Niv.%lu", GetCurrentProcessId());
    HANDLE mh = CreateFileMappingW(INVALID_HANDLE_VALUE, 0, PAGE_READWRITE, 0, 4096, mn);
    S = mh ? MapViewOfFile(mh, FILE_MAP_WRITE, 0, 0, 4096) : 0;
    if (!S) {
        LOG("paylasimli bellek acilamadi");
        return 0;
    }
    memset(S, 0, sizeof *S);
    S->magic = 0x564E4247;
    S->ver = 1;
    S->speed = 100;
    HMODULE g;
    while (!(g = GetModuleHandleW(L"GameAssembly.dll")))
        Sleep(300);
    if (!loadApi(g)) {
        S->cal = 2;
        return 0;
    }
    while (!hwnd) {
        EnumWindows(ew, 0);
        Sleep(300);
    }
    ChangeWindowMessageFilterEx(hwnd, msgId, MSGFLT_ALLOW, 0);
    oldProc = (WNDPROC)GetWindowLongPtrW(hwnd, GWLP_WNDPROC);
    SetWindowLongPtrW(hwnd, GWLP_WNDPROC, (LONG_PTR)proc);
    SetTimer(hwnd, TID, 150, 0);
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
