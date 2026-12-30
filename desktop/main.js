const{app,BrowserWindow,Menu,protocol,ipcMain,dialog,shell,session,screen,desktopCapturer,systemPreferences}=require('electron'),fs=require('fs/promises'),path=require('path'),crypto=require('crypto');
const{nativeTheme}=require('electron'),cubuk=()=>nativeTheme.shouldUseDarkColors?{color:'#212121',symbolColor:'#ececec',height:41}:{color:'#e9e9e9',symbolColor:'#1b1b1b',height:41};
const TEST=process.env.VA_TEST||'';if(TEST)app.setPath('userData',path.join(TEST,'veri'));
const MAC=process.platform==='darwin';let win=null,bekleyen=null;const W=path.join(__dirname,'www'),HOST='app://varyant/';
// sunucu, tarayıcı kimliğinde ASCII dışı harf (Atölyesi) olunca 500 döndürüyor
/* ekran kartı 3B desteklemezse giydirme işlemciyle çizilir */app.commandLine.appendSwitch('enable-unsafe-swiftshader');app.userAgentFallback=app.userAgentFallback.replace(/[^\x20-\x7e]/g,'').replace(/VaryantAt\S*\//,'VaryantAtolyesi/');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
const vad=a=>a.slice(1).find(x=>/\.vad$/i.test(x));
if(!app.requestSingleInstanceLock())app.quit();else{
bekleyen=vad(process.argv)||null;
app.on('second-instance',(_,a)=>{const f=vad(a);if(f)bekleyen=f;if(win){if(win.isMinimized())win.restore();win.focus();if(f)win.webContents.send('dosyaGeldi')}});
// Mac, çift tıklanan dosyayı komut satırıyla değil bu olayla bildirir; olay pencere açılmadan da gelebilir
app.on('open-file',(e,f)=>{e.preventDefault();if(!/\.vad$/i.test(f))return;bekleyen=f;if(win){if(win.isMinimized())win.restore();win.focus();win.webContents.send('dosyaGeldi')}});
app.on('window-all-closed',()=>app.quit());
app.whenReady().then(async()=>{
 const MIME={'.gyd':'application/octet-stream','.jpg':'image/jpeg','.png':'image/png','.js':'text/javascript; charset=utf-8','.wasm':'application/wasm','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
 protocol.handle('app',async q=>{const u=new URL(q.url),y=decodeURIComponent(u.pathname),n=(y.match(/^\/(jxl|font|giydir)\/[\w.-]+$/)?.[0].replace(/^\/(\w+)\/.*/,'$1/')||'')+path.basename(y)||'index.html';try{return new Response(await fs.readFile(path.join(W,n)),{headers:{'content-type':MIME[path.extname(n)]||'application/octet-stream','content-security-policy':"default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' blob: data: https://nxsrrxycixzgvrgammwg.supabase.co https://varyantatolyesi.github.io; object-src 'none'; frame-src 'none'"}})}catch{return new Response('',{status:404})}});
 // sayfaya yalnızca pano izni verilir
 session.defaultSession.setPermissionRequestHandler((_,p,cb)=>cb(['clipboard-sanitized-write','persistent-storage'].includes(p)));
 Menu.setApplicationMenu(MAC?macMenu():null);
 win=new BrowserWindow({width:1440,height:900,minWidth:900,minHeight:600,show:false,title:'Varyant Atölyesi',backgroundColor:nativeTheme.shouldUseDarkColors?'#2a2a2a':'#f3f3f3',titleBarStyle:'hidden',titleBarOverlay:cubuk(),icon:path.join(W,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false}});
 win.once('ready-to-show',()=>{win.maximize();win.show()});
 win.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
 win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(HOST))e.preventDefault()});
 win.webContents.on('will-prevent-unload',e=>{if(dialog.showMessageBoxSync(win,{type:'warning',message:'Bir işlem sürüyor. Şimdi kapatırsanız yarım kalır.',buttons:['Bekle','Yine de kapat'],defaultId:0,cancelId:0})===1)e.preventDefault()});
 win.webContents.on('before-input-event',(e,k)=>{if(k.type==='keyDown'&&(k.key==='F5'||(k.control||MAC&&k.meta)&&k.key.toLowerCase()==='r')){e.preventDefault();win.webContents.reload()}});
 nativeTheme.on('updated',()=>{try{win?.setTitleBarOverlay(cubuk())}catch{}});
 win.on('closed',()=>win=null);
 await win.loadURL(HOST);
 if(app.isPackaged&&!TEST)guncelle();
})}
// Mac'te kopyala, yapıştır ve çıkış kısayolları yalnızca menüde varsa çalışır
const macMenu=()=>Menu.buildFromTemplate([{label:'Varyant Atölyesi',submenu:[{role:'hide',label:'Varyant Atölyesi’ni Gizle'},{role:'hideOthers',label:'Diğerlerini Gizle'},{role:'unhide',label:'Tümünü Göster'},{type:'separator'},{role:'quit',label:'Varyant Atölyesi’nden Çık'}]},{label:'Düzen',submenu:[{label:'Geri Al',accelerator:'Cmd+Z',click:()=>win?.webContents.send('geriAl',false)},{label:'Yinele',accelerator:'Shift+Cmd+Z',click:()=>win?.webContents.send('geriAl',true)},{type:'separator'},{role:'cut',label:'Kes'},{role:'copy',label:'Kopyala'},{role:'paste',label:'Yapıştır'},{role:'selectAll',label:'Tümünü Seç'}]},{label:'Pencere',submenu:[{role:'minimize',label:'Küçült'},{role:'zoom',label:'Büyüt'},{role:'togglefullscreen',label:'Tam Ekran'},{role:'close',label:'Kapat'}]}]);
// Mac kendi kendine güncellemeyi yalnızca Apple sertifikasıyla imzalı programda kabul eder: yeni sürüm haber verilir, kurulum dosyası tarayıcıyla iner
const MACDOSYA=v=>`https://github.com/varyantatolyesi/varyantatolyesi.github.io/releases/download/v${v}/Varyant-Atolyesi-Mac-${v}.dmg`;
function guncelle(){const{autoUpdater:u}=require('electron-updater');u.autoDownload=!MAC;u.autoInstallOnAppQuit=!MAC;u.on('error',e=>console.error('güncelleme',e?.message));u.on(MAC?'update-available':'update-downloaded',i=>{hazirSurum=i.version;win?.webContents.send('guncel',i.version)});const b=()=>hazirSurum||u.checkForUpdates().catch(()=>{});b();setInterval(b,18e5);win?.on('focus',()=>{if(Date.now()-sonBak>6e5){sonBak=Date.now();b()}})}
let hazirSurum=null,sonBak=Date.now();

/* ---------- ekrandan renk alma: bütün monitörlerin görüntüsü alınır, her birinin üstünde seçim penceresi açılır ---------- */
let sc=null;const bekle=ms=>new Promise(r=>setTimeout(r,ms));
// Mac'te her ekranın kendi renk profili vardır, desktopCapturer profile çevrilmiş (kaymış) renk verir. Sistemin aracı profili dosyaya yazar, seçici sayfası gerçek renge geri çevirir
async function macEkran(d){const f=path.join(app.getPath('temp'),'va-ekran-'+crypto.randomUUID()+'.png'),{x,y,width:w,height:h}=d.bounds;try{await new Promise((r,j)=>require('child_process').execFile('/usr/sbin/screencapture',['-x','-t','png','-R',[x,y,w,h].join(),f],{timeout:15000},e=>e?j(e):r()));return{d,v:{png:await fs.readFile(f)}}}finally{await fs.rm(f,{force:true}).catch(()=>{})}}
async function ekranlar(){if(MAC)return Promise.all(screen.getAllDisplays().map(macEkran));const L=[];for(const[i,d]of screen.getAllDisplays().entries()){const k=d.scaleFactor,S=await desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:Math.round(d.size.width*k),height:Math.round(d.size.height*k)}}),s=S.find(q=>q.display_id===String(d.id))||S[i];if(!s||s.thumbnail.isEmpty())continue;const{width:w,height:h}=s.thumbnail.getSize(1);L.push({d,v:{w,h,u:s.thumbnail.toBitmap({scaleFactor:1})}})}if(!L.length)throw Error('ekran okunamadı');return L}
const scGoster=async()=>{const L=await ekranlar();if(!sc)return;for(const{d,v}of L){let p=sc.p.get(d.id);if(!p){p=new BrowserWindow({...d.bounds,show:false,frame:false,resizable:false,movable:false,minimizable:false,maximizable:false,skipTaskbar:true,hasShadow:false,enableLargerThanScreen:true,backgroundColor:'#000',webPreferences:{preload:path.join(__dirname,'secici-preload.js'),contextIsolation:true,sandbox:true}});p.dn=d.id;sc.p.set(d.id,p);p.setAlwaysOnTop(true,'screen-saver');p.on('closed',()=>scBitir(null));await p.loadURL(HOST+'secici.html');if(!sc)return}p.setBounds(d.bounds);p.webContents.send('gorsel',{...v,gizli:sc.gizli})}};
function scBitir(h){if(!sc)return;const s=sc;sc=null;for(const p of s.p.values())if(!p.isDestroyed())p.destroy();if(win){if(s.gizli)win.show();win.focus()}s.r(h)}
const scP=e=>sc&&[...sc.p.values()].find(p=>!p.isDestroyed()&&p.webContents===e.sender);
ipcMain.on('sc-hazir',e=>{const p=scP(e);if(!p)return;p.show();p.setBounds(screen.getAllDisplays().find(d=>d.id===p.dn)?.bounds||p.getBounds());const u=sc.p.get(screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).id);if(u&&!u.isDestroyed()&&u.isVisible())u.focus()});
ipcMain.on('sc-sec',(e,h)=>{if(scP(e)&&/^#[0-9a-f]{6}$/.test(h))scBitir(h)});ipcMain.on('sc-iptal',e=>{if(scP(e))scBitir(null)});
ipcMain.on('sc-gizle',async e=>{if(!scP(e)||sc.mesgul)return;sc.mesgul=true;sc.gizli=!sc.gizli;for(const p of sc.p.values())p.hide();if(sc.gizli)win.hide();else win.showInactive();await bekle(450);try{await scGoster()}catch{scBitir(null)}if(sc)sc.mesgul=false});

/* ---------- klasör işlemleri: yalnızca kullanıcının seçtiği klasörlerin içinde ---------- */
const kok=new Map,yaz=new Map,AY=()=>path.join(app.getPath('userData'),'ayar.json');
const ayar=async()=>{try{return JSON.parse(await fs.readFile(AY(),'utf8'))}catch{return{}}};
const ekle=p=>{const id=crypto.randomUUID();kok.set(id,p);return{id,ad:path.basename(p)||p}};
const yol=(id,ad)=>{const k=kok.get(id);if(!k)throw Error('klasör yok');if(ad===undefined)return k;if(typeof ad!=='string'||!ad||ad==='.'||ad==='..'||/[\\/:*?"<>|\0]/.test(ad))throw Error('geçersiz ad');return path.join(k,ad)};
// dosya yok ile klasöre ulaşılamıyor ayrılır: ikincisinde yeni arşiv kurulmamalı
const yokMu=async(id,e)=>{if(e?.code==='ENOENT')try{await fs.access(yol(id));return'NotFoundError'}catch{}return'Hata'};
const H=(n,f)=>ipcMain.handle(n,async(e,...a)=>{if(e.sender!==win?.webContents||!e.senderFrame?.url.startsWith(HOST))return{h:'Hata',m:'izin yok'};try{return{d:await f(...a)}}catch(x){return{h:x.ad||await yokMu(a[0],x).catch(()=>'Hata'),m:String(x?.message)}}});
// Mac'te ekranı okumak için kullanıcının izni gerekir; izin yokken yalnızca masaüstü resmi okunur
async function ekranIzni(){if(!MAC||systemPreferences.getMediaAccessStatus('screen')==='granted')return;await desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:1,height:1}}).catch(()=>{});if(TEST)return;const{response:c}=await dialog.showMessageBox(win,{type:'info',message:'Ekrandan renk almak için izin gerekiyor',detail:'Sistem Ayarları > Gizlilik ve Güvenlik > Ekran Kaydı bölümünde Varyant Atölyesi’ni açın, sonra programı kapatıp yeniden açın.',buttons:['Ayarları aç','Vazgeç'],defaultId:0,cancelId:1});if(c===0)shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture');throw Object.assign(Error('izin yok'),{ad:'AbortError'})}
H('renkAl',async()=>{if(sc)throw Object.assign(Error('açık'),{ad:'AbortError'});await ekranIzni();const h=await new Promise((r,j)=>{sc={r,p:new Map,gizli:false};scGoster().catch(e=>{scBitir(null);j(e)})});if(!h)throw Object.assign(Error('vazgeçildi'),{ad:'AbortError'});return h});
H('hazirSurum',()=>hazirSurum);H('guncelKur',()=>{if(hazirSurum&&MAC)return shell.openExternal(MACDOSYA(hazirSurum));if(hazirSurum)setImmediate(()=>require('electron-updater').autoUpdater.quitAndInstall(true,true))});
/* ---------- arşiv sayımı ---------- */
let sy=null;H('say',async id=>{if(sy)throw Error('sürüyor');const S=require('./sayim.js'),k=yol(id);await fs.access(k);sy={dur:false,rapor:null};let son=0;try{const R=await S.say(k,{dur:()=>sy.dur,ilerle:v=>{if(Date.now()-son>300){son=Date.now();win?.webContents.send('sayim',v)}}});sayRapor=S.rapor(R);return{dosya:R.dosya,bayt:R.bayt,boy:S.boy(R.bayt),kopya:R.kopya.dosya,kopyaBoy:S.boy(R.kopya.bayt),sorun:Object.values(R.sorun).reduce((a,q)=>a+q[0],0),okunamayan:R.okunamayan.length,bozuk:R.bozuk.length,sure:R.sure,durduruldu:R.durduruldu,tur:Object.entries(R.tur).sort((a,b)=>b[1][1]-a[1][1]).slice(0,6).map(([a,q])=>[a,q[0],S.boy(q[1])])}}finally{sy=null}});let sayRapor=null;
H('sayDur',()=>{if(sy)sy.dur=true});H('sayKaydet',async()=>{if(!sayRapor)throw Error('rapor yok');let f;if(TEST)f=path.join(TEST,'rapor.html');else{const r=await dialog.showSaveDialog(win,{title:'Raporu kaydet',defaultPath:path.join(app.getPath('desktop'),'Arsiv sayim raporu.html'),filters:[{name:'Rapor',extensions:['html']}]});if(r.canceled)throw Object.assign(Error('vazgeçildi'),{ad:'AbortError'});f=r.filePath}await fs.writeFile(f,sayRapor);if(!TEST)shell.showItemInFolder(f);return f});
H('surum',()=>app.getVersion());
H('sec',async()=>{if(TEST)return ekle(process.env.VA_KLASOR);const r=await dialog.showOpenDialog(win,{title:'Klasör seçin',properties:['openDirectory','createDirectory']});if(r.canceled)throw Object.assign(Error('vazgeçildi'),{ad:'AbortError'});return ekle(r.filePaths[0])});
H('hatirla',async id=>{const a=await ayar();a.studyo=yol(id);await fs.mkdir(app.getPath('userData'),{recursive:true});await fs.writeFile(AY(),JSON.stringify(a))});
H('son',async()=>{const a=await ayar();return a.studyo?ekle(a.studyo):null});
H('bilgi',async(id,ad)=>{const s=await fs.stat(yol(id,ad));if(!s.isFile())throw Error('dosya değil');return{b:s.size,t:Math.floor(s.mtimeMs)}});
H('liste',async id=>(await fs.readdir(yol(id),{withFileTypes:true})).filter(d=>d.isFile()&&!d.name.startsWith('~va-')&&!d.name.startsWith('._')).map(d=>MAC?d.name.normalize('NFC'):d.name));
H('oku',async(id,ad,b,s)=>{const f=await fs.open(yol(id,ad));try{const n=(await f.stat()).size,b0=Math.min(b||0,n),u=Buffer.alloc(Math.min(s??n,n)-b0);let o=0;while(o<u.length){const{bytesRead:r}=await f.read(u,o,u.length-o,b0+o);if(!r)break;o+=r}return new Uint8Array(u.buffer,u.byteOffset,o)}finally{await f.close()}});
// önce geçici dosyaya yazılır, bitince yerine konur: yarım dosya kalmaz
H('yazBas',async(id,ad)=>{const h=yol(id,ad),k=crypto.randomUUID(),g=path.join(kok.get(id),'~va-'+k+'.tmp');yaz.set(k,{f:await fs.open(g,'wx'),g,h});return k});
H('yazEk',async(k,u)=>{const y=yaz.get(k);await y.f.writeFile(Buffer.from(u.buffer||u,u.byteOffset||0,u.byteLength))});
H('yazBit',async k=>{const y=yaz.get(k);yaz.delete(k);try{await y.f.sync().catch(()=>{});await y.f.close();for(let i=0;;i++)try{await fs.rename(y.g,y.h);break}catch(e){if(i>9||!['EPERM','EBUSY','EACCES'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,150))}}catch(e){await fs.rm(y.g,{force:true}).catch(()=>{});throw e}});
H('yazVazgec',async k=>{const y=yaz.get(k);if(!y)return;yaz.delete(k);await y.f.close().catch(()=>{});await fs.rm(y.g,{force:true})});
H('sil',(id,ad)=>fs.unlink(yol(id,ad)));
H('altKlasor',async(id,ad)=>{const p=yol(id,ad);await fs.mkdir(p,{recursive:true});return ekle(p)});
H('dosya',async()=>{const f=bekleyen;bekleyen=null;return f&&/\.vad$/i.test(f)?{ad:path.basename(f),u:new Uint8Array(await fs.readFile(f))}:null});
