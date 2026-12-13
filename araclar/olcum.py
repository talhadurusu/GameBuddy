# gercek akis: kutuphane, gecis+baslik, oyun sayfasi; pc ve telefon boyutu. DevTools ile gercek zamanda.
import subprocess,os,time,json,urllib.request,base64,sys,socket,struct
S=os.path.dirname(os.path.abspath(__file__)); e=r'C:/Program Files/Google/Chrome/Application/chrome.exe'
p=subprocess.Popen([e,'--headless=new','--hide-scrollbars','--no-first-run','--mute-audio','--remote-debugging-port=9377','--user-data-dir='+S+'/chrprof2','--window-size=1120,780','about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(40):
        try: T=json.load(urllib.request.urlopen('http://127.0.0.1:9377/json')); break
        except Exception: time.sleep(.3)
    u=[t for t in T if t['type']=='page'][0]['webSocketDebuggerUrl']; path=u.split('9377',1)[1]
    s=socket.create_connection(('127.0.0.1',9377)); k=base64.b64encode(os.urandom(16)).decode()
    s.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:9377\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {k}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode()); b=b''
    while b'\r\n\r\n' not in b: b+=s.recv(1)
    def rd(n):
        r=b''
        while len(r)<n: r+=s.recv(n-len(r))
        return r
    def msg():
        o=b''
        while 1:
            h=rd(2); n=h[1]&127
            if n==126: n=struct.unpack('>H',rd(2))[0]
            elif n==127: n=struct.unpack('>Q',rd(8))[0]
            o+=rd(n)
            if h[0]&128: return json.loads(o)
    i=0; logs=[]
    def cmd(m,**a):
        global i; i+=1; d=json.dumps({'id':i,'method':m,'params':a}).encode(); mk=os.urandom(4); n=len(d)
        s.sendall(b'\x81'+(bytes([128|n]) if n<126 else bytes([254])+struct.pack('>H',n) if n<65536 else bytes([255])+struct.pack('>Q',n))+mk+bytes(x^mk[j%4] for j,x in enumerate(d)))
        while 1:
            r=msg()
            if r.get('id')==i: return r.get('result',r)
            if r.get('method') in('Runtime.exceptionThrown',): logs.append(json.dumps(r['params'])[:400])
    ev=lambda x: cmd('Runtime.evaluate',expression=x,awaitPromise=True,returnByValue=True).get('result',{}).get('value')
    def shot(n): open(f'{S}/{n}.png','wb').write(base64.b64decode(cmd('Page.captureScreenshot',format='png')['data']))
    cmd('Runtime.enable'); cmd('Page.enable')
    W='new Promise(r=>setTimeout(r,%d))'
    ev("1")
    THR=int(sys.argv[1]) if len(sys.argv)>1 else 4
    for nm,w,h,mob in(('tel',390,844,True),('pc',1112,772,False)):
        for g in('tow2','mec','wit3'):
            cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=(3 if mob else 1),mobile=mob)
            cmd('Emulation.setCPUThrottlingRate',rate=THR if mob else 1)
            src="""(()=>{window.__b=[];const mk=document.createElement.bind(document);let last=0;document.createElement=t=>{const e=mk(t);if(t==='canvas'){const T=performance.now(),st=(new Error).stack.split('\\n').slice(2,7).map(l=>(l.match(/at (\\S+)/)||[])[1]).join('<');queueMicrotask(()=>__b.push([Math.round(T),Math.round(performance.now()-T),e.width+'x'+e.height,st]))}return e}})()"""
            r=cmd('Page.addScriptToEvaluateOnNewDocument',source=src)
            cmd('Page.navigate',url='http://127.0.0.1:8899/desk.html'); time.sleep(6 if mob else 3.5)
            ev("window.__f=[];window.__t=performance.now();(function q(t){__f.push(t);requestAnimationFrame(q)})(__t);openGame('%s');1"%g); time.sleep(9)
            print('==',nm,g); print(' uzun kareler (gecisten sonra ms: sure):',ev("__f.slice(1).map((v,i)=>[Math.round(__f[i]-__t),Math.round(v-__f[i])]).filter(a=>a[1]>34).map(a=>a.join(':')).join(' ')"))
            print(' gecis sirasinda cizilen:',ev("__b.filter(b=>b[0]>__t-50).map(b=>[Math.round(b[0]-__t),...b.slice(1)].join(' ')).join('\\n   ')"))
            print(' once:',ev("__b.filter(b=>b[0]<=__t-50&&b[1]>20).map(b=>b.slice(0,3).join(' ')).join(' | ')"))
            cmd('Page.removeScriptToEvaluateOnNewDocument',identifier=r['identifier'])
    print('hatalar:',logs or 'yok')
finally:
    p.terminate()
