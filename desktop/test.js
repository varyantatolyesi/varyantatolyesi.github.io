// Masaüstü sürüm denemesi. Kullanım: node test.js [kurulu program yolu]. Giriş sunucusu taklittir, klasör ve dosya işlemleri gerçektir.
const{_electron}=require('playwright-core'),fs=require('fs'),p=require('path'),os=require('os');
const T=fs.mkdtempSync(p.join(os.tmpdir(),'va-')),K=p.join(T,'Ortak Arşiv ğüş');fs.mkdirSync(K);const exe=process.argv[2];let hata=0;
const ok=(n,v,x='')=>{console.log(v?'GEÇTİ ':'KALDI ',n,x);if(!v)hata++},bek=ms=>new Promise(r=>setTimeout(r,ms));
const KEY=Buffer.alloc(32,7).toString('base64'),U={melike:{r:'desenci'},elmira:{r:'desenci'}};let down=false;
const bilgi=u=>({u,r:U[u].r,f:'Örnek',i:'AABBCCDDEEFF00112233445566778899',k:KEY,e:'2099-01-01',m:5,x:false,ok:true});
async function ac(veri,arg=[]){fs.mkdirSync(p.join(T,veri),{recursive:true});
 const a=await _electron.launch({executablePath:exe||require('electron'),args:[...(exe?[]:[__dirname]),...(process.platform==='linux'?['--no-sandbox']:[]),...arg],env:{...process.env,VA_TEST:p.join(T,veri),VA_KLASOR:K}});
 await a.context().route('https://nxsrrxycixzgvrgammwg.supabase.co/**',r=>{if(down)return r.abort();const q=r.request(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:h});
  const b=q.postDataJSON()||{},f=q.url().split('/').pop(),u=(b.p_jeton||'').slice(2),o=f==='program_durum'?{kilitli:true}:f==='program_giris'?(U[b.p_ad]&&b.p_sifre==='12345678'?{...bilgi(b.p_ad),t:'t-'+b.p_ad}:{hata:'yanlis'}):f==='program_oturum'?(U[u]?bilgi(u):{hata:'oturum_yok'}):f==='program_etiketler'?{l:[]}:null;return r.fulfill({status:o?200:204,headers:{...h,'content-type':'application/json'},body:o?JSON.stringify(o):''})});
 const g=await a.firstWindow();g.on('pageerror',e=>ok('sayfa hatası',false,e.message));g.on('console',m=>{if(m.type()==='error')console.log('   konsol:',m.text().slice(0,200))});await g.reload();await bek(2500);return{a,g}}
const giris=async(g,u)=>{await g.fill('#lu',u);await g.fill('#lp','12345678');await g.click('#lf button');await bek(1500)};
(async()=>{
 // gerçek sunucu: yalnızca GitHub'daki Windows makinesinde, taklit devreye girmeden önce
 {const a=await _electron.launch({executablePath:exe||require('electron'),args:[...(exe?[]:[__dirname]),...(process.platform==='linux'?['--no-sandbox']:[])],env:{...process.env,VA_TEST:p.join(T,'gercek')}}),g=await a.firstWindow();await bek(5000);
  const ua=await g.evaluate(()=>navigator.userAgent);ok('kimlik bilgisi düz harf',/^[\x20-\x7e]+$/.test(ua)&&/VaryantAtolyesi|varyant-atolyesi/i.test(ua),ua.slice(-90));
  if(exe){ok('gerçek sunucu cevap verdi',await g.isVisible('#lb'),await g.innerText('#lm'));await g.fill('#lu','yok-boyle-biri');await g.fill('#lp','yanlis-sifre');await g.click('#lf button');await bek(4000);ok('gerçek sunucu yanlış girişi reddetti',/yanlış/.test(await g.innerText('#lm')),await g.innerText('#lm'))}
  else{await bek(1000);ok('tekrar dene düğmesi',await g.getByRole('button',{name:'Tekrar dene'}).isVisible());if(process.env.EKRAN)await g.screenshot({path:process.env.EKRAN+'.lg.png'})}await a.close()}
 let{a,g}=await ac('pc1');ok('tarayıcısız açıldı',g.url().startsWith('app://'),await g.innerText('#ver'));ok('şifre soruyor',await g.isVisible('#lg'));
 await giris(g,'melike');ok('giriş',!await g.isVisible('#lg'));
 await g.click('#aro');await bek(300);await g.getByRole('button',{name:'Stüdyo klasörünü seç'}).click();await bek(1500);ok('ortak klasör kuruldu',fs.existsSync(p.join(K,'studyo.json')));await g.click('#arx');
 await g.fill('#tags','eteği sulu');await g.click('#arc');await bek(4000);const v=fs.readdirSync(K).filter(f=>f.endsWith('.vad'));ok('desen ortak klasöre yazıldı',v.length===1&&fs.statSync(p.join(K,v[0])).size>5000,v.join());ok('geçici dosya kalmadı',!fs.readdirSync(K).some(f=>f.startsWith('~va-')));
 ok('ekrandan renk alma var',await g.evaluate(()=>!!window.EyeDropper));
 // ekrandan renk: her monitöre bilinen renkte pencere konur, seçicide oraya tıklanır
 {const D=await a.evaluate(async({screen,BrowserWindow})=>{const R=['#12ab7f','#c81e5a','#3355ee'],L=screen.getAllDisplays();globalThis.kp=[];for(const[i,d]of L.entries()){const w=new BrowserWindow({x:d.bounds.x+300,y:d.bounds.y+200,width:300,height:200,frame:false,show:false});await w.loadURL('data:text/html,<body style="margin:0;background:'+encodeURIComponent(R[i%3])+'">');w.setAlwaysOnTop(true,'screen-saver');w.show();kp.push(w)}return L.map((d,i)=>({...d.bounds,r:R[i%3]}))});await bek(1200);console.log('   monitör sayısı',D.length);
  const sec=()=>a.windows().filter(w=>w.url().includes('secici'));
  for(const[i,m]of D.entries()){await g.locator('#pal .c i').nth(i).click();await g.click('#ed1');await bek(3000);const W=sec();ok('seçici her monitörde açıldı',W.length===D.length,W.length+'');let bulundu=false;
   for(const w of W){const b=await w.evaluate(()=>[screenX,screenY,innerWidth,innerHeight]);if(Math.abs(b[0]-m.x)<3&&Math.abs(b[1]-m.y)<3){bulundu=true;ok('pencere monitörü kaplıyor',Math.abs(b[2]-m.width)<3&&Math.abs(b[3]-m.height)<3,b.join());await w.mouse.move(450,300);await bek(200);if(process.env.EKRAN)await w.screenshot({path:process.env.EKRAN+'.sc'+i+'.png'});await w.mouse.down().catch(()=>{});break}}
   await bek(800);const k=await g.locator('#pal .kut').nth(i).evaluate(e=>getComputedStyle(e).backgroundColor),z='rgb('+[1,3,5].map(q=>parseInt(m.r.slice(q,q+2),16)).join(', ')+')';ok('ekrandan alınan renk doğru (monitör '+(i+1)+')',bulundu&&k===z,k+' beklenen '+z);ok('seçici kapandı',sec().length===0);for(const w of sec())await w.keyboard.press('Escape').catch(()=>{})}
  await a.evaluate(()=>{kp.forEach(w=>w.destroy())});await g.click('#ed1');await bek(2500);await sec()[0].keyboard.press('Space');await bek(2500);ok('Boşluk programı gizledi',await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().some(w=>!w.isVisible())));await sec()[0].keyboard.press('Escape').catch(()=>{});await bek(800);ok('Esc vazgeçti, program geri geldi',sec().length===0&&await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().every(w=>w.isVisible())))}
 ok('klasör dışına çıkılamıyor',await g.evaluate(async()=>{const d=(await masa.son()).d;return(await Promise.all(['../x','..\\x','..','a/b'].map(n=>masa.oku(d.id,n)))).every(r=>r.h)}));
 await a.evaluate(({session},d)=>session.defaultSession.on('will-download',(_,i)=>i.setSavePath(d)),p.join(T,'tek.tif'));
 await g.click('#save').catch(()=>{});await bek(6000);const tif=p.join(T,'tek.tif');ok('TIFF indirildi',fs.existsSync(tif)&&fs.readFileSync(tif).subarray(0,2).toString()==='II',fs.existsSync(tif)?fs.statSync(tif).size+' bayt':'');
 if(process.env.EKRAN)await g.screenshot({path:process.env.EKRAN});await a.close();
 ({a,g}=await ac('pc1'));ok('kapatıp açınca oturum sürüyor',!await g.isVisible('#lg'));await g.click('#aro');await bek(1200);ok('klasöre kendiliğinden bağlandı',await g.locator('#ag article').count()===1,(await g.innerText('#ag')).replace(/\s+/g,' ').slice(0,80));await a.close();
 down=true;({a,g}=await ac('pc1'));ok('internetsiz açıldı',!await g.isVisible('#lg'));await a.close();down=false;
 ({a,g}=await ac('pc2',[]));await giris(g,'elmira');await g.click('#aro');await bek(300);await g.getByRole('button',{name:'Stüdyo klasörünü seç'}).click();await bek(1500);ok('ikinci bilgisayar deseni görüyor',await g.locator('#ag article').count()===1);
 await g.locator('#ag').getByRole('button',{name:'Aç'}).click();await bek(2500);ok('ikinci bilgisayar açtı',(await g.inputValue('#tags'))==='eteği sulu',await g.innerText('#msg'));
 fs.renameSync(K,K+'x');await g.click('#aro');await bek(800);await a.close();
 ({a,g}=await ac('pc2'));await g.click('#aro');await bek(800);ok('klasöre ulaşılamayınca yeni arşiv kurmuyor',!fs.existsSync(K)&&/bağlanılamadı/.test(await g.innerText('#sbx')));fs.renameSync(K+'x',K);await g.getByRole('button',{name:'Yeniden dene'}).click();await bek(1500);ok('yeniden dene çalıştı',await g.locator('#ag article').count()===1);await a.close();
 ({a,g}=await ac('pc1',[p.join(K,v[0])]));await bek(2000);ok('VAD çift tıklamayla açılıyor',(await g.inputValue('#tags'))==='eteği sulu');await a.close();
 console.log(hata?hata+' SORUN':'HEPSİ GEÇTİ');process.exit(hata?1:0)})().catch(e=>{console.error(e);process.exit(1)});
