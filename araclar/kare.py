# kare.py cikti oyun W H sutun t1,t2,... : sahneyi gizli Edge ile kare kare cizer
import sys,subprocess,os,tempfile
S=os.path.dirname(os.path.abspath(__file__)); out,game,W,H,cols,ts=sys.argv[1:7]
h=open(S+'/gbweb/desk.html',encoding='utf-8').read()
t="""<script>setTimeout(()=>{const Ts=[%s],W=%s,H=%s,cols=%s,rows=Math.ceil(Ts.length/cols),o=document.createElement('canvas');const bw=1400,w=bw/cols-4,h=w*H/W,bh=Math.round((h+4)*rows);o.width=bw;o.height=bh;o.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:'+bw+'px;height:'+bh+'px;background:#000';document.body.append(o);
try{const x=o.getContext('2d'),d=GAMES['%s'].scene(),c=document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d');g.scale(2,2);let n=0;for(let T=0;T<30&&n<Ts.length;T+=1/60){d(g,W,H,1/60,null,{mode:'%s',tx:0,ty:0,t:T});if(T>=Ts[n]){x.imageSmoothingQuality='high';x.drawImage(c,(n%%cols)*(w+4),(n/cols|0)*(h+4),w,h);n++}}}catch(e){document.body.innerHTML='<h1 style="color:red">'+e.stack+'</h1>'}},1500)</script>"""%(ts,W,H,cols,game,sys.argv[7] if len(sys.argv)>7 else 'full')
open(S+'/gbweb/kare.html','w',encoding='utf-8').write(h.replace('</body>',t+'</body>') if '</body>' in h else h+t)
n=len(ts.split(',')); rows=-(-n//int(cols)); bh=round((1400/int(cols)-4)*int(H)/int(W)+4)*rows
e=r'C:/Program Files/Google/Chrome/Application/chrome.exe'
subprocess.run([e,'--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run','--user-data-dir='+S+'/edgeprof',f'--window-size=1400,{bh}','--timeout=20000','--virtual-time-budget=12000','--screenshot='+os.path.abspath(out),'http://127.0.0.1:8899/kare.html'],capture_output=True,timeout=110)
print(os.path.getsize(out) if os.path.exists(out) else 'yok')
