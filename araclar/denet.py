# denet.py <oyun> [klasor] : oyun sayfalarini PC ve telefon boyutunda acar, hata/tasma/eksik metin arar, gecisi oynatir. 8897'de gbweb acik olmali.
import sys,os,re
S=sys.argv[2] if len(sys.argv)>2 else os.path.dirname(os.path.abspath(__file__)); g=sys.argv[1]
s=open(os.path.dirname(os.path.abspath(__file__))+'/sayfa.py',encoding='utf-8').read().replace('8899','8897').replace('9377','9397').replace('chrprof2','chrprof97').replace("S=os.path.dirname(os.path.abspath(__file__))","S=%r"%S)
a=s.index("    ev(\"openGame('tow2')"); b=s.index("    print('hatalar:'")
new='''    for n,w,h,m in(('pc',1112,772,False),('tel',390,844,True)):
        cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=m); cmd('Page.navigate',url='http://127.0.0.1:8897/desk.html?'+str(time.time())); time.sleep(4)
        if n=='pc': shot('pc_lib')
        ev("openGame('GG');1"); time.sleep(7.6); shot(n+'_baslik'); time.sleep(3)
        for L in(0,1,2):
            ev("li=%d;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));Object.values(GAMES).forEach(x=>x.texts&&x.texts());1"%L)
            for i,k in enumerate(ev("GAMES.GG.nav.join()").split(',')):
                ev("go('%s');1"%k); time.sleep(.7)
                if L==0: shot(n+'_'+str(i))
                r=ev("JSON.stringify([document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('section.on *')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&e.tagName==='BUTTON')).map(e=>e.textContent.slice(0,40)),[...document.querySelectorAll('section.on [data-t],.h.g-GG [data-t]')].filter(e=>!T[e.dataset.t]).map(e=>e.dataset.t)])")
                if r!='[false,[],[]]': print('SORUN',n,L,k,r)
        ev("li=0;ops.length=0;go(GAMES.GG.nav[0]);1"); ev("GAMES.GG.hk.forEach(f=>f());1"); time.sleep(1.2); print(n,'kisayol',ev("JSON.stringify(ops)"),'beklenen',ev("GAMES.GG.hk.length"))
'''.replace('GG',g)
src=s[:a]+new+s[b:]; exec(compile(src,'denet','exec'))
