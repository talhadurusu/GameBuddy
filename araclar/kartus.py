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
            if r.get('method') in('Runtime.exceptionThrown',): logs.append(json.dumps(r['params'])[-700:])
    ev=lambda x: cmd('Runtime.evaluate',expression=x,awaitPromise=True,returnByValue=True).get('result',{}).get('value')
    def shot(n): open(f'{S}/{n}.png','wb').write(base64.b64decode(cmd('Page.captureScreenshot',format='png')['data']))
    cmd('Runtime.enable'); cmd('Page.enable')
    W='new Promise(r=>setTimeout(r,%d))'
    ev("1")
    for nm,w,h,mob in(('pc',1112,772,False),('tel',390,844,True)):
        cmd('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=2 if mob else 1,mobile=mob)
        cmd('Page.navigate',url='http://127.0.0.1:8899/desk.html'); time.sleep(3.5); shot(f'k_{nm}_lib')
        gs=['tow2','mec','wit3']
        for n,tm in enumerate((.3,.6,.9,1.3,1.5,1.9)):
            g=gs[n%3] if not mob else 'tow2'
            ev("openGame('%s');1"%g); time.sleep(tm); shot(f'k_{nm}_{n}'); ev("cineSkip();1"); time.sleep(1.6)
            ev("openGame('');1")
            if n==0: time.sleep(.35); shot(f'k_{nm}_out')
            time.sleep(1.6)
        ev("window.__f=[];(function q(t){__f.push(t);if(__f.length<115)requestAnimationFrame(q)})(performance.now());openGame('mec');1"); time.sleep(2.4)
        print(nm,ev("(()=>{const d=__f.slice(1).map((v,i)=>v-__f[i]).sort((a,b)=>a-b);return d.length+' kare, en uzun '+d.slice(-4).map(x=>x.toFixed(0))+' tasma '+(document.documentElement.scrollWidth-innerWidth)})()")); time.sleep(4)
        print('sonra',ev("G+' '+!!insEl+' '+cine.className"))
    print('hatalar:',logs or 'yok')
finally:
    p.terminate()
