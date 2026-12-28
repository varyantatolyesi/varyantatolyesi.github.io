const{app,BrowserWindow,Menu,protocol,ipcMain,dialog,shell,session}=require('electron'),fs=require('fs/promises'),path=require('path'),crypto=require('crypto');
const TEST=process.env.VA_TEST||'';if(TEST)app.setPath('userData',path.join(TEST,'veri'));
let win=null,bekleyen=null;const W=path.join(__dirname,'www'),HOST='app://varyant/';
// sunucu, tarayıcı kimliğinde ASCII dışı harf (Atölyesi) olunca 500 döndürüyor
app.userAgentFallback=app.userAgentFallback.replace(/[^\x20-\x7e]/g,'').replace(/VaryantAt\S*\//,'VaryantAtolyesi/');
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
const vad=a=>a.slice(1).find(x=>/\.vad$/i.test(x));
if(!app.requestSingleInstanceLock())app.quit();else{
bekleyen=vad(process.argv)||null;
app.on('second-instance',(_,a)=>{const f=vad(a);if(f)bekleyen=f;if(win){if(win.isMinimized())win.restore();win.focus();if(f)win.webContents.send('dosyaGeldi')}});
app.on('window-all-closed',()=>app.quit());
app.whenReady().then(async()=>{
 const MIME={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
 protocol.handle('app',async q=>{const u=new URL(q.url),n=path.basename(decodeURIComponent(u.pathname))||'index.html';try{return new Response(await fs.readFile(path.join(W,n)),{headers:{'content-type':MIME[path.extname(n)]||'application/octet-stream','content-security-policy':"default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' blob: data: https://nxsrrxycixzgvrgammwg.supabase.co; object-src 'none'; frame-src 'none'"}})}catch{return new Response('',{status:404})}});
 // sayfaya yalnızca pano izni verilir
 session.defaultSession.setPermissionRequestHandler((_,p,cb)=>cb(['clipboard-sanitized-write','persistent-storage'].includes(p)));
 Menu.setApplicationMenu(null);
 win=new BrowserWindow({width:1440,height:900,minWidth:900,minHeight:600,show:false,title:'Varyant Atölyesi',icon:path.join(W,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false}});
 win.once('ready-to-show',()=>{win.maximize();win.show()});
 win.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
 win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(HOST))e.preventDefault()});
 win.webContents.on('will-prevent-unload',e=>{if(dialog.showMessageBoxSync(win,{type:'warning',message:'Bir işlem sürüyor. Şimdi kapatırsanız yarım kalır.',buttons:['Bekle','Yine de kapat'],defaultId:0,cancelId:0})===1)e.preventDefault()});
 win.webContents.on('before-input-event',(e,k)=>{if(k.type==='keyDown'&&(k.key==='F5'||k.control&&k.key.toLowerCase()==='r')){e.preventDefault();win.webContents.reload()}});
 win.on('closed',()=>win=null);
 await win.loadURL(HOST);
 if(app.isPackaged&&!TEST)guncelle();
})}
function guncelle(){const{autoUpdater:u}=require('electron-updater');u.autoDownload=true;u.autoInstallOnAppQuit=true;u.on('error',e=>console.error('güncelleme',e?.message));u.on('update-downloaded',i=>win?.webContents.send('guncel',i.version));const b=()=>u.checkForUpdates().catch(()=>{});b();setInterval(b,4*36e5)}

/* ---------- klasör işlemleri: yalnızca kullanıcının seçtiği klasörlerin içinde ---------- */
const kok=new Map,yaz=new Map,AY=()=>path.join(app.getPath('userData'),'ayar.json');
const ayar=async()=>{try{return JSON.parse(await fs.readFile(AY(),'utf8'))}catch{return{}}};
const ekle=p=>{const id=crypto.randomUUID();kok.set(id,p);return{id,ad:path.basename(p)||p}};
const yol=(id,ad)=>{const k=kok.get(id);if(!k)throw Error('klasör yok');if(ad===undefined)return k;if(typeof ad!=='string'||!ad||ad==='.'||ad==='..'||/[\\/:*?"<>|\0]/.test(ad))throw Error('geçersiz ad');return path.join(k,ad)};
// dosya yok ile klasöre ulaşılamıyor ayrılır: ikincisinde yeni arşiv kurulmamalı
const yokMu=async(id,e)=>{if(e?.code==='ENOENT')try{await fs.access(yol(id));return'NotFoundError'}catch{}return'Hata'};
const H=(n,f)=>ipcMain.handle(n,async(e,...a)=>{if(!e.senderFrame?.url.startsWith(HOST))return{h:'Hata',m:'izin yok'};try{return{d:await f(...a)}}catch(x){return{h:x.ad||await yokMu(a[0],x).catch(()=>'Hata'),m:String(x?.message)}}});
H('surum',()=>app.getVersion());
H('sec',async()=>{if(TEST)return ekle(process.env.VA_KLASOR);const r=await dialog.showOpenDialog(win,{title:'Klasör seçin',properties:['openDirectory','createDirectory']});if(r.canceled)throw Object.assign(Error('vazgeçildi'),{ad:'AbortError'});return ekle(r.filePaths[0])});
H('hatirla',async id=>{const a=await ayar();a.studyo=yol(id);await fs.mkdir(app.getPath('userData'),{recursive:true});await fs.writeFile(AY(),JSON.stringify(a))});
H('son',async()=>{const a=await ayar();return a.studyo?ekle(a.studyo):null});
H('bilgi',async(id,ad)=>{const s=await fs.stat(yol(id,ad));if(!s.isFile())throw Error('dosya değil');return{b:s.size,t:Math.floor(s.mtimeMs)}});
H('liste',async id=>(await fs.readdir(yol(id),{withFileTypes:true})).filter(d=>d.isFile()&&!d.name.startsWith('~va-')).map(d=>d.name));
H('oku',async(id,ad,b,s)=>{const f=await fs.open(yol(id,ad));try{const n=(await f.stat()).size,b0=Math.min(b||0,n),u=Buffer.alloc(Math.min(s??n,n)-b0);let o=0;while(o<u.length){const{bytesRead:r}=await f.read(u,o,u.length-o,b0+o);if(!r)break;o+=r}return new Uint8Array(u.buffer,u.byteOffset,o)}finally{await f.close()}});
// önce geçici dosyaya yazılır, bitince yerine konur: yarım dosya kalmaz
H('yazBas',async(id,ad)=>{const h=yol(id,ad),k=crypto.randomUUID(),g=path.join(kok.get(id),'~va-'+k+'.tmp');yaz.set(k,{f:await fs.open(g,'wx'),g,h});return k});
H('yazEk',async(k,u)=>{const y=yaz.get(k);await y.f.writeFile(Buffer.from(u.buffer||u,u.byteOffset||0,u.byteLength))});
H('yazBit',async k=>{const y=yaz.get(k);yaz.delete(k);try{await y.f.sync().catch(()=>{});await y.f.close();for(let i=0;;i++)try{await fs.rename(y.g,y.h);break}catch(e){if(i>9||!['EPERM','EBUSY','EACCES'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,150))}}catch(e){await fs.rm(y.g,{force:true}).catch(()=>{});throw e}});
H('yazVazgec',async k=>{const y=yaz.get(k);if(!y)return;yaz.delete(k);await y.f.close().catch(()=>{});await fs.rm(y.g,{force:true})});
H('sil',(id,ad)=>fs.unlink(yol(id,ad)));
H('altKlasor',async(id,ad)=>{const p=yol(id,ad);await fs.mkdir(p,{recursive:true});return ekle(p)});
H('dosya',async()=>{const f=bekleyen;bekleyen=null;return f&&/\.vad$/i.test(f)?{ad:path.basename(f),u:new Uint8Array(await fs.readFile(f))}:null});
