# src/oyunlar/st2/st2_esya.txt uretir: tur|alt tur|ad|kod. Adlar acik rehberlerden, kodlar kurulu oyunun ItemPrototypes.cfg dosyasinda dogrulanir.
# python cfg.py <klasor> ItemPrototypes ; python esya.py <klasor>
# Alinmayanlar: gorev esyalari, benzersiz silahlar, ek paket/on siparis esyalari, bas artefaktlar (gorev)
import sys, re
L = '''mermi|5.45x39|5.45x39 PS=A545D;5.45x39 PP (AP)=A545A;5.45x39 MZHV-13 (HP)=A545E
mermi|5.56x45|5.56x45 M885=A556D;5.56x45 M995 (AP)=A556A;5.56x45 HP=A556E;5.56x45 MK 262=A556S
mermi|7.62x39|7.62x39 PS=A762D;7.62x39 BZ (AP)=A762A;7.62x39 LAN (HP)=A762E
mermi|9x39|9x39 PA=A939D;9x39 SP-6 (AP)=A939A;9x39 PPE (HP)=A939E;9x39 SP-5=A939S
mermi|.308|.308 W=A762NATOD;.308 AP=A762NATOA;.308 Match=A762NATOS
mermi|7.62x54R|7.62x54 LPS=A762SniperD;7.62x54 B-32 (AP)=A762SniperA;7.62x54 7N1=A762SniperS
mermi|.45|.45 ACP FMJ=A045D;.45 ACP AP=A045A;.45 ACP HP=A045E
mermi|9mm|9x18 PST=A918D;9x18 RG028 (AP)=A918A;9x19 FMJ=A919D;9x19 +P (AP)=A919A
mermi|12|12x70 Buckshot=A012D;12x76 Slug=A012A;12x76 Expanding Dart=A012E
mermi|ozel|Gauss Cartridge=AGA;HEDP=AHEDP;VOG-25=AVOG;PG-7V=APG7V
sarf|saglik|Medkit=Medkit;Army Medkit=ArmyMedkit;Scientific Medkit=EcoMedkit;Bandage=Bandage;Vinca=Cinnamon
sarf|ilac|Anti-Radiation Drugs=AntiRad;Psi-Block=PSYBlocker;Hercules=Hercules
sarf|yemek|Bread=Bread;Sausage=Sausage;Canned Food=CannedFood;Condensed Milk=Milk
sarf|icecek|Water=Water;NON STOP Energy Drink=Energetic;Beer=Beer;Cossacks Vodka=Vodka
sarf|bomba|RGD-5=GrenadeRGD5;F-1=GrenadeF1
silah|taarruz|AKM-74S=GunAK74_ST;AKM-74U=GunAKU_PP;GP37=GunG37_ST;AS Lavina=GunLavina_ST;Kharod=GunKharod_ST;AR416=GunM16_ST;Fora-221=GunFora_ST;Grom S-14=GunGrim_ST;Dnipro=GunDnipro_ST;RPM-74=GunPKP_MG
silah|tabanca|APSB=GunAPB_HG;PTM=GunPM_HG;UDP Compact=GunUDP_HG;Rhino=GunRhino_HG;Kora-1911=GunKora_HG
silah|hafif|Bucket S-2=GunBucket_PP;Integral-A=GunIntegral_PP;M10 Gordon=GunM10_HG;Zubr-19=GunZubr_PP;Viper-5=GunViper_PP
silah|pompali|Boomstick=GunObrez_SG;TOZ-34=GunTOZ_SG;Saiga D-12=GunD12_SG;M860 Cracker=GunM860_SG;SPSA-14=GunSPSA_SG;RAM-2=GunRam2_SG
silah|keskin|Mark I EMR=GunMark_SP;VS Vintar=GunGvintar_ST;M701 Super=GunM701_SP;SVDM-2=GunSVDM_SP;SVU-MK S-3=GunSVU_SP;Three Line Rifle=GunThreeLine_SP
silah|agir|Gauss Gun=GunGauss_SP;RPG-7U=GunRpg7_GL
zirh|zirh|Leather Jacket=Jemmy_Neutral_Armor;Debut Suit=Newbee_Neutral_Armor;Sunrise Suit=Zorya_Neutral_Armor;OZK Explorer's Suit=Nasos_Neutral_Armor;SEVA Suit=SEVA_Neutral_Armor;Mercenary Suit=Light_Mercenaries_Armor;Marauder Suit=Middle_Bandit_Armor;Armored Bandit Jacket=Jacket_Bandit_Armor;Recruit Suit=Rook_Dolg_Armor;PSZ-5D Universal Protection=Battle_Dolg_Armor;PSZ-9D Duty Armor=Heavy_Dolg_Armor;SEVA-D Suit=SEVA_Dolg_Armor;Wind of Freedom Suit=Rook_Svoboda_Armor;PSZ-5V Guardian of Freedom=Battle_Svoboda_Armor;SEVA-V Suit=SEVA_Svoboda_Armor;PSZ-9N WolfHound=Heavy_Mercenaries_Armor;PSZ-7 Military Armor=Default_Military_Armor;Berill-5M Armored Suit=Heavy2_Military_Armor;Zircon Suit=Battle_Monolith_Armor;Corundum Suit=HeavyAnomaly_Monolith_Armor;PSZ-5I Hawk=Battle_Spark_Armor;PSZ-9I Falcon=HeavyBattle_Spark_Armor;SEVA-I Suit=SEVA_Spark_Armor;SSP-100I Survey=HeavyAnomaly_Spark_Armor;PSZ-20W Convoy=Battle_Varta_Armor
zirh|bilim|SSP-99 Ecologist=Anomaly_Scientific_Armor;SSP-100 Discovery=HeavyAnomaly_Scientific_Armor
zirh|exo|Exoskeleton=Exoskeleton_Neutral_Armor;Cuirass Exoskeleton=Exoskeleton_Dolg_Armor;Liberty Exoskeleton=Exoskeleton_Svoboda_Armor;Brummbar Exoskeleton=Exoskeleton_Mercenaries_Armor;Diamond Exoskeleton=Exoskeleton_Monolith_Armor;Operator Exoskeleton=BattleExoskeleton_Varta_Armor;Shield of Duty Exosuit=HeavyExoskeleton_Dolg_Armor;Bulwark Exosuit=HeavyExoskeleton_Svoboda_Armor;Ruby Exosuit=HeavyExoskeleton_Monolith_Armor
zirh|kask|Sphere M20 Helmet=Heavy_Duty_Helmet;Tactical Helmet=Heavy_Military_Helmet;Ballistic Helmet=Battle_Military_Helmet;Mask-1 Helmet=Heavy_Svoboda_Helmet;PA-7 Gas Mask=Light_Mercenaries_Helmet;PA-10 Gas Mask=Light_Military_Helmet;Aurora Gas Mask=Light_Duty_Helmet;Optician Gas Mask=Light_Neutral_Helmet;PG-4 FaceHugger Gas Mask=Light_Bandit_Helmet;AeroProtection Gas Mask=Heavy_Varta_Helmet
artefakt|dedektor|Echo=Echo;Bear=Bear;Hilka=Gilka;Veles=Veles
artefakt|elektrik|Battery=EArtifactBattery;Chocolate Bar=EArtifactChocolate;Flash=EArtifactFlash;Harp=EArtifactCloud;Rat King=EArtifactWorm;Sapphire=EArtifactJellyFish;Shell=EArtifactDummy;Shop Class=EArtifactTow;Snowflake=EArtifactSnowflake;Sparkler=EArtifactSparkler;Lantern=EArtifactThunderHedgehog;Moonlight=EArtifactMoonlight;Soul=EArtifactSoul;Starfish=EArtifactRazor;Glare=EArtifactAtom
artefakt|ates|Cavity=FArtifactGlass;Crystal=FArtifactCrystal;Droplets=FArtifactDrops;Eye=FArtifactEye;Fireball=FArtifactFireBall;Flaw=FArtifactBakedBolts;Lyre=FArtifactResin;Magma=FArtifactHellishHedgehog;Spinner=FArtifactBurntHunk;Steak=FArtifactSteak;Dead Sponge=FArtifactDeadSponge;Mama's Beads=FArtifactMomsBeads;Plasma=FArtifactPlasma;Torch=FArtifactCore;Meat Lighter=FArtifactFireworks;Petal=FArtifactCandle
artefakt|yercekimi|Crown=GArtifactGraphiteBlock;Goldfish=GArtifactGoldFish;Gravi=GArtifactGravy;Jellyfish=GArtifactLandSlug;Pebble=GArtifactPlane;Rosin=GArtifactTrunk;Stone Blood=GArtifactBloodStone;Stone Heart=GArtifactStoneDrop;Whirlwind=GArtifactSponge;Wrenched=GArtifactWrenched;Broken Rock=GArtifactSplitStone;Flower Bud=GArtifactBud;Flytrap=GArtifactHedgehog;Spring=GArtifactSpring;Magic Cube=GArtifactRubiksCube;Night Star=GArtifactNightStar
artefakt|kimyasal|Crust=CArtifactCottonWool;Crystal Thorn=CArtifactCrystalThorn;Horn=CArtifactBung;Meat Chunk=CArtifactChunkMeat;Mica=CArtifactMica;Mold=CArtifactKryptonite;Slime=CArtifactSlime;Slug=CArtifactSlug;Thorn=CArtifactThorn;Bubble=CArtifactBubble;Ciliate=CArtifactPlasticine;Kolobok=CArtifactBun;Tourist's Breakfast=CArtifactRosin;Urchin=CArtifactEchinus;Devil's Mushroom=CArtifactDevilsMushroom;Pellicle=CArtifactPellicle;Skipjack=CArtifactBouncyBall'''
V = {x.decode('latin1') for x in re.findall(rb'[\x20-\x7e]{2,}', open(sys.argv[1]+'/ItemPrototypes.cfg.bin', 'rb').read())}
out = []
yok = []
for s in L.split('\n'):
    k, a, r = s.split('|')
    for x in r.split(';'):
        n, c = x.rsplit('=', 1)
        (out if c in V else yok).append(f'{k}|{a}|{n}|{c}')
assert len({x.rsplit('|', 1)[1] for x in out}) == len(out)
open(__file__.replace('\\', '/').rsplit('/', 4)[0]+'/src/oyunlar/st2/st2_esya.txt', 'w', encoding='utf-8', newline='\n').write('\n'.join(out)+'\n')
print(len(out), 'esya; oyunda bulunmayan:', yok)
