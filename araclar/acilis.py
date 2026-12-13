# acilis animasyonunun kareleri
s=open('akis.py',encoding='utf-8').read(); a=s.index("        cmd('Page.navigate'"); b=s.index("    print('hatalar:'")
s=s[:a]+"""        cmd('Page.navigate',url='http://127.0.0.1:8899/desk.html'); ev("new Promise(r=>{(function f(){if(window.CARDS===undefined){}try{if(bootGo.on&&!document.body.classList.contains('bt')&&document.getAnimations().length>8)return r(1)}catch(e){}setTimeout(f,5)})();setTimeout(r,6000)})")
        ev("document.getAnimations().forEach(a=>a.pause());1")
        for n,t in enumerate((0,350,700,950,1200)): ev("document.getAnimations().forEach(a=>a.currentTime=%d);new Promise(r=>setTimeout(r,80))"%t); shot(f'b_{nm}_{n}')
        ev("document.getAnimations().forEach(a=>a.play());1"); time.sleep(2.2); shot(f'b_{nm}_son'); print(nm,ev("bootOn+' '+!!document.querySelector('#boot')+' '+document.querySelector('#dock .ds span').textContent+' ops '+ops.join()"))
"""+s[b:]; exec(s)
