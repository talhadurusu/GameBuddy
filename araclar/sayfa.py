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
    cmd('Emulation.setDeviceMetricsOverride',width=1112,height=772,deviceScaleFactor=1,mobile=False)
    cmd('Page.navigate',url='http://127.0.0.1:8899/desk.html'); time.sleep(3)
    ev("openGame('tow2');1"); time.sleep(.5); ev("cineSkip();1"); time.sleep(3)
    print(ev("GAMES.tow2.nav.join()"))
    for k in ('prog','items','craft','phone'): ev("go('%s');1"%k); time.sleep(.9); shot('s_'+k)
    ev("cineStop();fk.active='wit3';G='wit3';apply('wit3');push();go('wadd');1"); time.sleep(1); shot('s_wadd')
    print('hatalar:',logs or 'yok')
finally:
    p.terminate()
