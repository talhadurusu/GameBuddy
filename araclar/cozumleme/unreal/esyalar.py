# Inventory/Items/DataAssets altindaki esya varliklarini listeler (esyalar_ham.txt), disari birakma bayraklariyla
# Kullanim: python esyalar.py <pak> <oodle dll> <cikis txt>
import sys, re
import bp

pak = bp.Pak(sys.argv[1], sys.argv[2]); ld = bp.Loader(pak); bp.LDG[0] = ld; pc = {}
P = 'SurrounDead/Content/'
keys = sorted(k[:-7] for k in pak.R if k.endswith('.uasset') and '/Content/Inventory/Items/DataAssets/' in k)
pickups = set(k.split('/')[-1][:-7] for k in pak.R if k.endswith('.uasset') and '/Inventory/Items/Pickups/' in k)

def das(prefixes, exact=()):
    # verilen yollardaki paketlerin import ettigi DA_ adlari
    s = set()
    for k in pak.R:
        if k.endswith('.uasset') and (any(k.startswith(P+p) for p in prefixes) or k[len(P):-7] in exact):
            try: pk = bp.Pkg(pak.asset(k[:-7]), k)
            except Exception: continue
            s |= {i['name'] for i in pk.imports if i['name'].startswith('DA_') and i['cls'] != 'Package'}
    return s

mem = das(['Inventory/Containers/LootTables/', 'AI/AILootTables/'], ['Inventory/Traders/DT_VendorTable', 'Inventory/Crafting/DT_CraftingTableTypes'])
quest = das(['Quests/', 'Blueprints/Bunker/', 'Blueprints/Other/Keycards/', 'Blueprints/Other/Doors/'])
HIDE = {'Benelli', 'Crossbow', 'Deadeye', 'Exterminator', 'FlareGun', 'GrenadeLauncher', 'HuntingRifle', 'MarksmansLegacy', 'MosinNagant', 'PumpActionShotgun', 'RocketLauncher', 'SawnOffShotgun', 'Winchester45'}
rows = []; ids = {}
for k in keys:
    rel = k.split('Inventory/Items/DataAssets/')[1]; nm = k.split('/')[-1]
    r = dict(rel=rel, nm=nm, path='/Game/Inventory/Items/DataAssets/%s.%s' % (rel, nm), cls='?', d={}, err='')
    try:
        pk = bp.Pkg(pak.asset(k), k)
        e = next(x for x in pk.exports if x['name'] == nm)
        r['cls'] = pk.clsname(e)
        if r['cls'].endswith('_C'):
            ch = bp.class_chain(pk, e['cls'], ld, pc)
            props = [p for _, ps, _ in reversed(ch) for p in ps]
            o, rest, err = bp.decode_obj(pk, pk.blob(e), props, 0)
            r['d'] = dict(o); r['err'] = err or ''
    except Exception as ex:
        r['err'] = 'HATA %r' % ex
    iid = str(r['d'].get('ItemID', '')); r['iid'] = iid
    ids.setdefault(iid, []).append(nm); rows.append(r)

out = open(sys.argv[3], 'w', encoding='utf-8')
out.write('# bayraklar: QUEST_REF/KEYCARD/NO_PICKUP_BP yalnizca bilgi (DISARI=N); DISARI=Y nedenleri: NOT_ITEM_DA, QUEST, DEV_TEST?, PAID?, LOADER_INTERNAL, DUP_ID_COPY, DECODE_FAIL. PAID? icin yol/adda DLC isareti bulunamadi.\n')
out.write('# Sutunlar: asset_yolu | sinif | ad | kategori | ItemID(Name) | ItemType | Rarity | MaxStack | Weight | Price | Dayaniklilik | pickup_BP | bellekte_ipucu | bayraklar | DISARI(Y/N) | neden\n')
out.write('# Bos/eksik alan = sinif varsayilani (MaxStack=1, Weight=1.0, Price=5.0, Rarity=Common, ItemType=Other). bellekte_ipucu=Y: loot tablosu/satici/uretim tablosu sert referansi var (yuklu olma ihtimali yuksek; kesin degil)\n')
stat = {}
for r in rows:
    d = r['d']; nm = r['nm']; g = lambda n, df='': d.get(n, df)
    cat = '/'.join(r['rel'].split('/')[:-1])
    fl = []
    if not r['cls'].endswith('_C'): fl.append('NOT_ITEM_DA(%s)' % r['cls'])
    if r['rel'].startswith('Quest/'): fl.append('QUEST')
    elif nm in quest: fl.append('QUEST_REF')
    if r['rel'].startswith('Keycards/'): fl.append('KEYCARD')
    if re.search(r'(?i)test|debug|dev_|placeholder|dummy|temp|example', nm) : fl.append('DEV_TEST?')
    if re.search(r'(?i)dlc|supporter|deluxe|premium|founder', nm + r['rel']): fl.append('PAID?')
    if nm.endswith('Loader') and nm[3:-6] in HIDE: fl.append('LOADER_INTERNAL')
    if len(ids.get(r['iid'], [])) > 1 and r['iid']: fl.append('DUP_ID(%s)' % ','.join(ids[r['iid']]))
    pk_ok = ('BP_' + nm[3:] + 'Pickup') in pickups
    if not pk_ok and r['cls'].endswith('_C') and not r['rel'].startswith(('Quest', 'Keycards')): fl.append('NO_PICKUP_BP')
    if r['err'].startswith('HATA') or not r['iid']: fl.append('DECODE_FAIL')
    why = [f for f in fl if f.split('(')[0] in ('NOT_ITEM_DA', 'QUEST', 'DEV_TEST?', 'PAID?', 'LOADER_INTERNAL', 'DECODE_FAIL')]
    if r['iid'] and len(ids[r['iid']]) > 1 and nm != ids[r['iid']][0]: why.append('DUP_ID_COPY')
    
    ex = 'Y' if why else 'N'
    for f in why: stat[f.split('(')[0]] = stat.get(f.split('(')[0], 0) + 1
    out.write('\t'.join(str(x) for x in [r['path'], r['cls'], g('name', '').replace("Text(", '')[:-1] if g('name') else '', cat, r['iid'], g('ItemType', 'Tag(Jig.ItemType.Other)'), g('Rarity', 'Tag(Jig.Rarity.Common)'), g('MaxStack', 1), g('Weight', 1.0), g('Price', 5.0), '%s/%s' % (g('Durability', '-'), g('MaxDurability', '-')) if g('MaxDurability') != '' else '-', 'Y' if pk_ok else 'N', 'Y' if nm in mem else 'N', ','.join(fl), ex, ';'.join(why)]) + '\n')
out.write('# toplam %d varlik; disari(Y) nedenleri: %s; DA_ olmayan/duplicate sayilari dahil\n' % (len(rows), stat))
print(len(rows), stat, sum(1 for r in rows if ('BP_'+r['nm'][3:]+'Pickup') in pickups))
