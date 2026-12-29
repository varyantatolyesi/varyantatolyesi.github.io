// Varyant Atölyesi fotoğraf manken: beyaz kıyafetli fotoğrafa desen giydirme.
// Her şey bu bilgisayarda, işlemciyle hesaplanır. Fotoğraf ve desen hiçbir yere gönderilmez.
const LIN=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}),
 SRG=Uint8ClampedArray.from({length:4097},(_,i)=>{const x=i/4096;return Math.round(255*(x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055))}),
 tuval=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),
 kis=(v,a,b)=>v<a?a:v>b?b:v,bekle=()=>new Promise(r=>setTimeout(r));
// kademeli küçültme: ince çizgiler kırılmadan ortalaması alınır
export function kucult(c,w,h){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));let a=c;while(a.width>w*2||a.height>h*2){const b=tuval(Math.max(w,Math.ceil(a.width/2)),Math.max(h,Math.ceil(a.height/2))),x=b.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(a,0,0,b.width,b.height);a=b}
 if(a.width===w&&a.height===h&&a!==c)return a;const b=tuval(w,h),x=b.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(a,0,0,w,h);return b}
// üç geçişli kutu bulanıklığı (Gauss'a yakın)
function bulan(a,w,h,r){r=Math.max(1,Math.round(r));let s=a,d=new Float32Array(a.length);for(let t=0;t<3;t++){
  for(let y=0;y<h;y++){const o=y*w;let q=0;for(let i=-r;i<=r;i++)q+=s[o+kis(i,0,w-1)];for(let x=0;x<w;x++){d[o+x]=q/(2*r+1);q+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)]}}
  const e=new Float32Array(a.length),q=new Float32Array(w);for(let i=-r;i<=r;i++){const o=kis(i,0,h-1)*w;for(let x=0;x<w;x++)q[x]+=d[o+x]}
  for(let y=0;y<h;y++){const o=y*w,p=Math.min(h-1,y+r+1)*w,m=Math.max(0,y-r)*w;for(let x=0;x<w;x++){e[o+x]=q[x]/(2*r+1);q[x]+=d[p+x]-d[m+x]}}s=e}return s}
const PAR=()=>({x:0,y:0,yon:0,egim:0,yuv:60});
export const RENK=[[196,18,47],[0,122,255],[255,149,0],[52,168,83],[160,80,220],[0,170,170]];

export function ac(kutu,olay={}){
 const cv=tuval(1,1),cx=cv.getContext('2d');kutu.append(cv);
 let F=null,etkin=1,arac='sec',firca=26,kenar=true,hassas=45,desen=null,karo=null,on=null,geri=[],Z={k:1,x:0,y:0},imlec=null,canli=true,sira=0,maskeli=true;
 const api={};
 // ---- fotoğraf ----
 api.yukle=(foto,ad,kayit)=>{
  const W=foto.width,H=foto.height,k=Math.min(1,1700/Math.max(W,H)),is=kucult(foto,W*k,H*k),w=is.width,h=is.height,px=is.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h);
  F={foto,ad,W,H,w,h,is,px,et:new Uint8Array(w*h),par:[null,PAR()],olc:{x1:w*.5,y1:h*.2,x2:w*.5,y2:h*.8,cm:100,ok:false},golge:100,kivrim:50,lab:null};
  if(kayit&&kayit.w===w&&kayit.h===h){F.et=new Uint8Array(kayit.et);F.par=structuredClone(kayit.par);F.olc={...kayit.olc};F.golge=kayit.golge;F.kivrim=kayit.kivrim}
  labla();etkin=1;geri=[];karo=null;sigdir();coz();arac=api.dolu()?'tasi':'sec';ornekle();olay.degisti?.()};
 api.durum=()=>F&&{ad:F.ad,w:F.w,h:F.h,et:F.et.slice(),par:structuredClone(F.par),olc:{...F.olc},golge:F.golge,kivrim:F.kivrim};
 api.dolu=(p=0)=>!!F&&(p?F.et.includes(p):F.et.some(v=>v));
 Object.defineProperties(api,{F:{get:()=>F},etkin:{get:()=>etkin},arac:{get:()=>arac},geriVar:{get:()=>geri.length>0}});
 function labla(){const{px,w,h}=F,n=w*h,A=[new Float32Array(n),new Float32Array(n),new Float32Array(n)],f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  for(let i=0,j=0;i<n;i++,j+=4){const r=LIN[px.data[j]],g=LIN[px.data[j+1]],b=LIN[px.data[j+2]],X=f((.4124*r+.3576*g+.1805*b)/.9505),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.089);A[0][i]=116*Y-16;A[1][i]=500*(X-Y);A[2][i]=200*(Y-Z)}
  // hafif yumuşatma: fotoğraf kumlanması seçimi bozmasın
  F.lab=A.map(a=>{const o=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)q+=a[kis(y+v,0,h-1)*w+kis(x+u,0,w-1)];o[y*w+x]=q/9}return o})}
 const sakla=()=>{geri.push([F.et.slice(),structuredClone(F.par),etkin]);if(geri.length>20)geri.shift()};
 api.geriAl=()=>{const g=geri.pop();if(!g)return;[F.et,F.par,etkin]=g;coz();ornekle();olay.degisti?.()};
 // ---- akıllı seçim: tıklanan kumaş ile fotoğrafın üst ve yan kenarlarından başlayan fon, aynı anda büyür.
 // Büyüme en belirsiz kenardan en belirgine doğru ilerler, ikisi gerçek kenarda buluşur; beyaz kumaş açık fona taşmaz ----
 function sec(X,Y){const{w,h,lab:[L,A,B],et}=F,n=w*h,s=Math.round(Y)*w+Math.round(X);if(X<0||Y<0||X>=w||Y>=h)return;sakla();
  let l0=0,a0=0,b0=0,N=0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const i=kis(Math.round(Y)+v,0,h-1)*w+kis(Math.round(X)+u,0,w-1);l0+=L[i];a0+=A[i];b0+=B[i];N++}l0/=N;a0/=N;b0/=N;
  const G=F.eg||=egim(),tc=(3+hassas*.17)**2,tl=14+hassas*.75,/* gölge oransaldır: koyu bir kıvrıma tıklanınca siyah fona inmesin; önceden seçilen kumaş da sınır koyar */ta=Math.max(l0-Math.min(tl,l0*.5),kumasL()-tl),ust=Math.min(255,Math.round(40+hassas*3.6)),go=new Uint8Array(n),K=Array.from({length:256},()=>[]);
  const uy=j=>{const da=A[j]-a0,db=B[j]-b0,dl=L[j]-l0;return da*da+db*db<=tc&&dl<tl*.7&&L[j]>ta};
  const fo=F.fo||=fonBul(G);go[s]=1;K[0].push(s);for(let i=0;i<n;i++)if(et[i]===etkin){if(!go[i]){go[i]=1;K[0].push(i)}}else if(fo[i]&&!go[i]){go[i]=2;K[0].push(i)}
  const fon=i=>{if(!go[i]&&!et[i]){go[i]=2;K[G[i]].push(i)}};for(let x=0;x<w;x++)fon(x);for(let y=0;y<h*.6;y++){fon(y*w);fon(y*w+w-1)}
  for(let t=0;t<256;t++){const q=K[t];while(q.length){const i=q.pop(),k=go[i],x=i%w;for(let z=0;z<4;z++){const j=z===0?(x?i-1:-1):z===1?(x<w-1?i+1:-1):z===2?i-w:i+w;if(j<0||j>=n||go[j]||k===1&&(G[j]>ust||!uy(j)))continue;go[j]=k;const g=k===2?Math.min(255,G[j]+45):G[j];(g<=t?q:K[g]).push(j)}}}
  // kenarın tam üstünde kalan ince açık şerit de kumaştır
  for(let t=0;t<4;t++){const e=[];for(let i=0;i<n;i++)if(!go[i]||go[i]===2&&!fo[i]){const x=i%w;if((x&&go[i-1]===1||x<w-1&&go[i+1]===1||i>=w&&go[i-w]===1||i<n-w&&go[i+w]===1)&&L[i]>l0-14&&(A[i]-a0)**2+(B[i]-b0)**2<tc*.6)e.push(i)}for(const i of e)go[i]=1}
  for(let i=0;i<n;i++)if(go[i]!==1)go[i]=0;
  // kapama (dikiş ve ince gölge çizgileri dolsun), sonra küçük delikler
  const r=Math.max(2,Math.round(w/450));gen(go,w,h,r,1);gen(go,w,h,r,0);delik(go,w,h,w*h*.0012,q=>{let k=0;for(const i of q)k+=L[i];return k/q.length>ta});{const y=bulan(Float32Array.from(go),w,h,1);for(let i=0;i<n;i++)go[i]=y[i]>.5?1:0}
  let son=0;for(let i=0;i<go.length;i++)if(go[i]&&(!et[i]||et[i]===etkin)){et[i]=etkin;son++}
  bitti(son)}
 // düz stüdyo fonu: rengi dört köşeden tahmin edilir, kenardan başlayıp o renkte kalan ve belirgin kenara çarpmayan yerler
 function fonBul(G){const{w,h}=F,n=w*h,lab=F.lab.map(a=>bulan(a,w,h,1)),U=new Float32Array(n),b=9,k=[0,w-b,(h-b)*w,(h-b)*w+w-b].map(o=>lab.map(a=>{let q=0;for(let v=0;v<b;v++)for(let u=0;u<b;u++)q+=a[o+v*w+u]/(b*b);return q}));
  for(let y=0;y<h;y++){const t=y/h;for(let x=0;x<w;x++){const s=x/w,i=y*w+x;let q=0;for(let c=0;c<3;c++){const e=lab[c][i]-((k[0][c]*(1-s)+k[1][c]*s)*(1-t)+(k[2][c]*(1-s)+k[3][c]*s)*t);q+=e*e*(c?2:1)}U[i]=Math.sqrt(q)}}
  // eşik fonun kendi düzgünlüğüne göre: düz fonda dar, dalgalı fonda geniş
  const L=[];for(let y=0;y<h*.6;y+=2)L.push(U[y*w+2],U[y*w+w-3]);for(let x=0;x<w;x+=2)L.push(U[2*w+x]);L.sort((a,b)=>a-b);const es=kis(L[L.length*.9|0]*1.6,1.6,9),o=new Uint8Array(n),q=new Int32Array(n),r=Math.max(2,Math.round(w/320)),uy=new Uint8Array(n);for(let i=0;i<n;i++)uy[i]=U[i]<es&&G[i]<45?1:0;
  // dar aralıklardan kıyafetin içine sızmasın: önce daraltılmış alanda ilerler, sonra geri genişler
  const dar=uy.slice();gen(dar,w,h,r,0);let a=0,z=0;const it=i=>{if(!o[i]&&dar[i]){o[i]=1;q[z++]=i}};for(let x=0;x<w;x++){it(x);it(n-w+x)}for(let y=0;y<h;y++){it(y*w);it(y*w+w-1)}
  while(a<z){const i=q[a++],x=i%w;if(x)it(i-1);if(x<w-1)it(i+1);if(i>=w)it(i-w);if(i<n-w)it(i+w)}gen(o,w,h,r,1);for(let i=0;i<n;i++)o[i]&=uy[i];return o}
 const kumasL=()=>{const{et,lab:[L]}=F;let k=0,n=0;for(let i=0;i<et.length;i+=7)if(et[i]){k+=L[i];n++}return n?k/n:0};
 // kenar belirginliği, 0-255 (renk farkı açıklık farkından ağır sayılır)
 function egim(){const{w,h}=F,lab=F.lab.map(a=>bulan(a,w,h,1)),o=new Uint8Array(w*h),k=[1,1.7,1.7];for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=0;const l=y*w+Math.max(0,x-1),r=y*w+Math.min(w-1,x+1),u=Math.max(0,y-1)*w+x,a=Math.min(h-1,y+1)*w+x;for(let c=0;c<3;c++){const e=(lab[c][r]-lab[c][l])*k[c],f=(lab[c][a]-lab[c][u])*k[c];q+=e*e+f*f}o[y*w+x]=Math.min(255,Math.sqrt(q)*22)}return o}
 function gen(m,w,h,r,v){const d=new Uint8Array(m.length);for(const yat of[1,0]){d.set(m);const N=yat?h:w,M=yat?w:h,a=yat?1:w,b=yat?w:1;for(let j=0;j<N;j++){let s=-1e9;for(let i=0;i<M;i++){const k=j*b+i*a;if(d[k]===v)s=i;else if(i-s<=r)m[k]=v}s=1e9;for(let i=M-1;i>=0;i--){const k=j*b+i*a;if(d[k]===v)s=i;else if(s-i<=r)m[k]=v}}}}
 function delik(m,w,h,en,olur){const g=new Uint8Array(m.length),q=new Int32Array(m.length);for(let s=0;s<m.length;s++){if(m[s]||g[s])continue;let a=0,z=0,ke=false;q[z++]=s;g[s]=1;while(a<z){const i=q[a++],x=i%w;if(!x||x===w-1||i<w||i>=w*(h-1))ke=true;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<m.length&&!m[j]&&!g[j]){g[j]=1;q[z++]=j}}/* koldaki aralıktan görünen fon delik sayılmaz */if(!ke&&z<en&&olur(q.subarray(0,z)))for(let i=0;i<z;i++)m[q[i]]=1}}
 // ilk seçimden sonra ölçü çizgisi kıyafetin üstünden altına konur
 function bitti(n){if(!F.olc.el&&!F.olc.ok){const e=sinir(1);if(e){F.olc.y1=e[1];F.olc.y2=e[3];F.olc.x1=F.olc.x2=(e[0]+e[2])/2}}coz();ornekle();olay.degisti?.(n)}
 function sinir(p){const{w,h,et}=F;let a=w,b=h,c=-1,d=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p?et[y*w+x]===p:et[y*w+x]){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;d=y}return c<0?null:[a,b,c,d]}
 // ---- fırça ----
 let kal=null;function boya(x0,y0,x1,y1,sil,ic){const{w,h,lab:[L,A,B],et}=F,r=firca/Z.k,N=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.35)));
  for(let t=1;t<=N;t++){const X=x0+(x1-x0)*t/N,Y=y0+(y1-y0)*t/N,m=kis(Math.round(Y),0,h-1)*w+kis(Math.round(X),0,w-1);
   if(kenar&&(!kal||Math.hypot(L[m]-kal[0],A[m]-kal[1],B[m]-kal[2])<16))kal=[L[m],A[m],B[m]].map((v,i)=>kal?kal[i]*.8+v*.2:v);
   for(let y=Math.max(0,Math.floor(Y-r));y<=Math.min(h-1,Y+r);y++)for(let x=Math.max(0,Math.floor(X-r));x<=Math.min(w-1,X+r);x++){const d=(x-X)**2+(y-Y)**2;if(d>r*r)continue;const i=y*w+x;if(ic){if(et[i])et[i]=etkin;continue}
    if(kenar&&kal&&d>4&&Math.hypot((L[i]-kal[0])*.7,(A[i]-kal[1])*1.6,(B[i]-kal[2])*1.6)>7+hassas*.14)continue;if(sil){if(et[i]===etkin||!sil.tek)et[i]=0}else et[i]=etkin}}}
 // ---- çözümleme: gölge, kıvrım, gövde yuvarlaklığı ----
 function coz(){on=null;const{w,h,et,px}=F,n=w*h;F.bos=!et.some(v=>v);if(F.bos)return;
  const isk=new Float32Array(n),m=new Float32Array(n),his=new Uint32Array(1024);let top=0;for(let i=0,j=0;i<n;i++,j+=4){const l=.2126*LIN[px.data[j]]+.7152*LIN[px.data[j+1]]+.0722*LIN[px.data[j+2]];isk[i]=l;if(et[i]){m[i]=1;his[l*1023|0]++;top++}}
  let u=0,e=1023;while(e>0&&(u+=his[e])<top*.12)e--;const ref=Math.max(.02,e/1023);let R=0,G=0,B=0,k=0;for(let i=0,j=0;i<n;i++,j+=4)if(et[i]&&Math.abs(isk[i]-ref)<ref*.08){R+=LIN[px.data[j]];G+=LIN[px.data[j+1]];B+=LIN[px.data[j+2]];k++}
  // en aydınlık kumaş tonu beyaz sayılır; fotoğrafın ışık rengi desene bulaşmaz
  F.ref=k?[R/k,G/k,B/k].map(v=>Math.max(.02,v)):[ref,ref,ref];
  const e1=sinir(0),oy=(e1[3]-e1[1])||1,dar=(r)=>{const a=bulan(isk.map((v,i)=>v*m[i]),w,h,r),b=bulan(m,w,h,r);return a.map((v,i)=>b[i]>.004?v/b[i]:ref)},b1=dar(oy*.004),b2=dar(oy*.035);F.kv=b1.map((v,i)=>kis((v-b2[i])/ref,-.45,.45));
  // yumuşak kenar: maske bir piksel genişler, sonra yumuşar
  const g=Uint8Array.from(et,v=>v?1:0);gen(g,w,h,1,1);F.al=bulan(Float32Array.from(g),w,h,1);
  // kenar pikselleri en yakın parçaya bağlanır
  let l=et.slice();for(let t=0;t<4;t++){const o=l.slice();for(let i=0;i<n;i++)if(!l[i]&&F.al[i]>0){const x=i%w;o[i]=(x&&l[i-1])||(x<w-1&&l[i+1])||(i>=w&&l[i-w])||(i<n-w&&l[i+w])||0}l=o}F.et2=l;
  for(let p=1;p<F.par.length;p++)eksen(p)}
 function eksen(p){const q=F.par[p],{w,h,et}=F,a=q.egim*Math.PI/180,C=Math.cos(a),S=Math.sin(a),e=sinir(p);q.g=null;if(!e)return;const ox=(e[0]+e[2])/2,oy=(e[1]+e[3])/2,N=Math.ceil(Math.hypot(e[2]-e[0],e[3]-e[1])/2)+4,mn=new Float32Array(2*N+1).fill(1e9),mx=new Float32Array(2*N+1).fill(-1e9);
  for(let y=e[1];y<=e[3];y++)for(let x=e[0];x<=e[2];x++)if(et[y*w+x]===p){const u=(x-ox)*C+(y-oy)*S,v=Math.round(-(x-ox)*S+(y-oy)*C)+N;if(u<mn[v])mn[v]=u;if(u>mx[v])mx[v]=u}
  let ilk=mn.findIndex(v=>v<1e9),son=mn.length-1;while(son>0&&mn[son]>1e8)son--;if(ilk<0)return;for(let i=0;i<mn.length;i++){const s=kis(i,ilk,son);if(mn[i]>1e8){mn[i]=i<ilk?mn[ilk]:mn[i-1];mx[i]=i<ilk?mx[ilk]:mx[i-1]}}
  const M=mn.length,r=Math.max(3,M*.035);q.g={ox,oy,N,C,S,o:bulan(mn.map((v,i)=>(v+mx[i])/2),M,1,r*2),R:bulan(mn.map((v,i)=>Math.max(2,(mx[i]-v)/2)),M,1,r)}}
 // ---- desen ----
 const pcm=()=>Math.max(.05,Math.hypot(F.olc.x2-F.olc.x1,F.olc.y2-F.olc.y1)/Math.max(1,F.olc.cm));
 api.pcm=()=>F?pcm():0;
 api.desen=(c,w,h)=>{desen=c&&{c,w,h};karo=null;ornekle()};
 function karoAl(o){// o: 1 cm kaç çıktı pikseli
  const w=Math.max(1,Math.min(desen.c.width,Math.round(desen.w*o*1.25))),h=Math.max(1,Math.min(desen.c.height,Math.round(desen.h*o*1.25)));if(karo&&karo.c===desen.c&&karo.w===w&&karo.h===h)return karo;const k=w===desen.c.width&&h===desen.c.height?desen.c:kucult(desen.c,w,h);return karo={c:desen.c,w,h,d:k.getContext('2d').getImageData(0,0,w,h).data}}
 // d: fotoğraf pikselleri, y0: başlangıç satırı, o: çıktı pikseli / çalışma pikseli
 function bas(d,W,y0,rows,o){const{w,h,al,kv,et2,ref,par}=F,P=pcm(),K=karoAl(P*o),kw=K.w,kh=K.h,kd=K.d,gk=F.golge/100,ks=F.kivrim/100*5,o1=1/o,G=par.map(q=>q&&q.g&&{...q.g,yv:q.yuv/100,x:q.x,y:q.y,c:Math.cos(q.yon*Math.PI/180),s:Math.sin(q.yon*Math.PI/180)}),us=gk===1?null:Float32Array.from({length:1025},(_,i)=>(i/512)**gk),ir=1/ref[0],ig=1/ref[1],ib=1/ref[2];
  for(let r=0;r<rows;r++){const Y=kis((y0+r+.5)*o1-.5,0,h-1),yi=Math.min(h-2,Y|0),fy=Y-yi;for(let c=0;c<W;c++){const X=kis((c+.5)*o1-.5,0,w-1),xi=Math.min(w-2,X|0),fx=X-xi,i=yi*w+xi,a=(al[i]*(1-fx)+al[i+1]*fx)*(1-fy)+(al[i+w]*(1-fx)+al[i+w+1]*fx)*fy;if(a<.004)continue;
   const g=G[et2[(fy>.5?i+w:i)+(fx>.5?1:0)]||et2[i]||et2[i+1]||et2[i+w]];if(!g)continue;const k=((kv[i]*(1-fx)+kv[i+1]*fx)*(1-fy)+(kv[i+w]*(1-fx)+kv[i+w+1]*fx)*fy)*ks,dx=X-g.ox,dy=Y-g.oy;let u=dx*g.C+dy*g.S,v=-dx*g.S+dy*g.C;
   const vi=kis(v+g.N,0,g.R.length-1.001),v0=vi|0,vf=vi-v0,R=g.R[v0]*(1-vf)+g.R[v0+1]*vf,O=g.o[v0]*(1-vf)+g.o[v0+1]*vf,s=kis((u-O)/R,-1,1);
   // silindir: yanlara doğru kumaş gözden uzaklaşır, desen sıkışır
   u+=g.yv*R*(Math.asin(s*.985)-s);u=u/P+k-g.x;v=v/P+k*.6-g.y;let pu=(g.c*u+g.s*v)/desen.w,pv=(-g.s*u+g.c*v)/desen.h;pu=(pu-Math.floor(pu))*kw-.5;pv=(pv-Math.floor(pv))*kh-.5;if(pu<0)pu+=kw;if(pv<0)pv+=kh;
   const ax=pu|0,ay=pv|0,tx=pu-ax,ty=pv-ay,x0=ax%kw,x1=(ax+1)%kw,q0=(ay%kh)*kw,q1=((ay+1)%kh)*kw,i0=(q0+x0)*4,i1=(q0+x1)*4,i2=(q1+x0)*4,i3=(q1+x1)*4,w0=(1-tx)*(1-ty),w1=tx*(1-ty),w2=(1-tx)*ty,w3=tx*ty,j=(r*W+c)*4;
   const fr=LIN[d[j]],fg=LIN[d[j+1]],fb=LIN[d[j+2]];let sr=fr*ir,sg=fg*ig,sb=fb*ib;if(us){const l=.2126*sr+.7152*sg+.0722*sb,z=l>.001?us[Math.min(1024,l*512|0)]/l:1;sr*=z;sg*=z;sb*=z}
   const pr=LIN[kd[i0]]*w0+LIN[kd[i1]]*w1+LIN[kd[i2]]*w2+LIN[kd[i3]]*w3,pg=LIN[kd[i0+1]]*w0+LIN[kd[i1+1]]*w1+LIN[kd[i2+1]]*w2+LIN[kd[i3+1]]*w3,pb=LIN[kd[i0+2]]*w0+LIN[kd[i1+2]]*w1+LIN[kd[i2+2]]*w2+LIN[kd[i3+2]]*w3,b=1-a;
   d[j]=SRG[Math.min(1,fr*b+pr*sr*a)*4096|0];d[j+1]=SRG[Math.min(1,fg*b+pg*sg*a)*4096|0];d[j+2]=SRG[Math.min(1,fb*b+pb*sb*a)*4096|0]}}}
 function ornekle(){const n=++sira;requestAnimationFrame(()=>{if(n!==sira||!F||!canli)return;if(!on){on=tuval(F.w,F.h)}const x=on.getContext('2d');if(desen&&!F.bos&&F.al){const d=new ImageData(new Uint8ClampedArray(F.px.data),F.w);bas(d.data,F.w,0,F.h,1);x.putImageData(d,0,0)}else x.putImageData(F.px,0,0);ciz()})}
 api.ornekle=ornekle;
 // tam boy çıktı, şerit şerit
 api.cikti=async(il)=>{const{W,H,foto}=F,c=tuval(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(foto,0,0);if(desen&&!F.bos)for(let y=0;y<H;y+=256){const n=Math.min(256,H-y),d=x.getImageData(0,y,W,n);bas(d.data,W,y,n,W/F.w);x.putImageData(d,0,y);il?.(Math.min(100,Math.round((y+n)/H*100)));await bekle()}karo=null;return c};
 // ---- görünüm ----
 const kut=()=>kutu.getBoundingClientRect();function sigdir(){if(!F)return;const b=kut();if(!b.width)return;Z.k=Math.min((b.width-24)/F.w,(b.height-72)/F.h);Z.x=(b.width-F.w*Z.k)/2;Z.y=Math.max(12,(b.height-60-F.h*Z.k)/2)}
 api.sigdir=()=>{sigdir();ciz()};let ortu=null;
 function ortuCiz(){const{w,h,et}=F;ortu||=tuval(w,h);if(ortu.width!==w||ortu.height!==h){ortu=tuval(w,h)}const x=ortu.getContext('2d'),d=x.createImageData(w,h),u=new Uint32Array(d.data.buffer),R=RENK.map(([r,g,b])=>[(110<<24|b<<16|g<<8|r)>>>0,(255<<24|b<<16|g<<8|r)>>>0]);for(let i=0;i<u.length;i++){const e=et[i];if(!e)continue;const q=R[(e-1)%R.length],k=et[i-1]!==e||et[i+1]!==e||et[i-w]!==e||et[i+w]!==e;u[i]=k?q[1]:e===etkin?q[0]:(q[0]&0xffffff|50<<24)>>>0}x.putImageData(d,0,0)}
 function ciz(yeniOrtu=true){const b=kut(),pr=Math.min(2,devicePixelRatio||1);if(!b.width)return;const W=Math.round(b.width*pr),H=Math.round(b.height*pr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.width=b.width+'px';cv.style.height=b.height+'px'}cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,W,H);if(!F||!on)return;cx.setTransform(pr*Z.k,0,0,pr*Z.k,pr*Z.x,pr*Z.y);cx.imageSmoothingEnabled=Z.k<3;cx.imageSmoothingQuality='high';
  const s=arac==='sec'||arac==='ekle'||arac==='sil';if(s){cx.drawImage(F.is,0,0);if(yeniOrtu)ortuCiz();cx.drawImage(ortu,0,0)}else cx.drawImage(on,0,0);cx.setTransform(pr,0,0,pr,0,0);
  if(arac==='olcu'){const[x1,y1,x2,y2]=[F.olc.x1*Z.k+Z.x,F.olc.y1*Z.k+Z.y,F.olc.x2*Z.k+Z.x,F.olc.y2*Z.k+Z.y];for(const[k,r]of[[5,'#fff'],[2,'#c4122f']]){cx.lineWidth=k;cx.strokeStyle=r;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}for(const[x,y]of[[x1,y1],[x2,y2]]){cx.beginPath();cx.arc(x,y,7,0,7);cx.fillStyle='#fff';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#c4122f';cx.stroke()}
   const t=(F.olc.ok?'':'? ')+F.olc.cm.toLocaleString('tr-TR')+' cm';cx.font='600 13px Archivo,sans-serif';const g=cx.measureText(t).width+14,X=(x1+x2)/2+10,Y=(y1+y2)/2-12;cx.fillStyle='#c4122f';cx.beginPath();cx.roundRect(X,Y,g,24,4);cx.fill();cx.fillStyle='#fff';cx.textBaseline='middle';cx.fillText(t,X+7,Y+12.5)}
  if((arac==='ekle'||arac==='sil')&&imlec){cx.beginPath();cx.arc(imlec[0],imlec[1],firca,0,7);cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke();cx.lineWidth=1.2;cx.strokeStyle='#111';cx.stroke()}}
 api.ciz=ciz;
 // ---- ayarlar ----
 api.aracSec=a=>{arac=a;cv.style.cursor=a==='sec'?'crosshair':a==='tasi'?'move':a==='olcu'?'default':'none';ciz();olay.degisti?.()};
 api.ayar=o=>{if('firca'in o)firca=o.firca;if('kenar'in o)kenar=o.kenar;if('hassas'in o)hassas=o.hassas;if(F){for(const k of['golge','kivrim'])if(k in o){F[k]=o[k];ornekle()}if('cm'in o){F.olc.cm=o.cm;F.olc.ok=true;ornekle()}}};
 api.parca=o=>{if(!F)return;const q=F.par[etkin];Object.assign(q,o);if('egim'in o)eksen(etkin);ornekle()};
 api.parcaSec=p=>{etkin=p;ciz();olay.degisti?.()};
 api.parcaEkle=()=>{if(!F||F.par.length>RENK.length)return false;const b=F.par.findIndex((_,i)=>i&&!F.et.includes(i));if(b>0)etkin=b;else{sakla();F.par.push(PAR());etkin=F.par.length-1}api.aracSec('ekle');return true};
 api.parcaSil=()=>{if(!F)return;sakla();for(let i=0;i<F.et.length;i++){if(F.et[i]===etkin)F.et[i]=0;else if(F.par.length>2&&F.et[i]>etkin)F.et[i]--}if(F.par.length>2){F.par.splice(etkin,1);etkin=Math.min(etkin,F.par.length-1)}coz();ornekle();olay.degisti?.()};
 // kol gibi eğik parçalarda kumaş yönü parçanın uzun kenarına göre bulunur
 api.egimBul=()=>{const{w,et}=F;let n=0,X=0,Y=0,a=0,b=0,c=0;for(let i=0;i<et.length;i++)if(et[i]===etkin){const x=i%w,y=i/w|0;n++;X+=x;Y+=y;a+=x*x;b+=y*y;c+=x*y}if(!n)return 0;X/=n;Y/=n;let t=-.5*Math.atan2(2*(c/n-X*Y),(b/n-Y*Y)-(a/n-X*X))*180/Math.PI;return Math.round(t)};
 // ---- fare ----
 let tut=null;const yer=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;return[(x-Z.x)/Z.k,(y-Z.y)/Z.k,x,y]};
 cv.style.touchAction='none';cv.oncontextmenu=e=>e.preventDefault();
 cv.onpointerdown=e=>{if(!F)return;const[X,Y,x,y]=yer(e);try{cv.setPointerCapture(e.pointerId)}catch{}if(e.button)return void(tut={t:'gez',x,y});
  if(arac==='sec')return sec(X,Y);if(arac==='ekle'||arac==='sil'){sakla();kal=null;/* seçili kumaşın içinden başlayan fırça onu yalnızca parçalara böler, dışarı taşmaz */const b=X>=0&&Y>=0&&X<F.w&&Y<F.h?F.et[Math.floor(Y)*F.w+Math.floor(X)]:0;tut={t:'boya',X,Y,ic:arac==='ekle'&&b>0&&(etkin>1||b!==etkin),yeni:arac==='ekle'&&!F.et.includes(etkin)&&etkin>1};boya(X,Y,X,Y,arac==='sil'&&{tek:F.par.length>2},tut.ic);return ciz()}
  if(arac==='olcu'){const o=F.olc,a=Math.hypot(o.x1-X,o.y1-Y),b=Math.hypot(o.x2-X,o.y2-Y),i=a<b?1:2;if(Math.min(a,b)*Z.k<26)tut={t:'olc',i};else tut={t:'gez',x,y};return}
  const p=F.et2?.[kis(Math.round(Y),0,F.h-1)*F.w+kis(Math.round(X),0,F.w-1)];if(p&&p!==etkin){etkin=p;olay.degisti?.()}if(!p||X<0||Y<0||X>=F.w||Y>=F.h){tut={t:'gez',x,y};return}tut={t:'tasi',X,Y,x0:F.par[etkin].x,y0:F.par[etkin].y}};
 cv.onpointermove=e=>{if(!F)return;const[X,Y,x,y]=yer(e);imlec=[x,y];if(!tut){if(arac==='ekle'||arac==='sil')ciz(false);return}
  if(tut.t==='gez'){Z.x+=x-tut.x;Z.y+=y-tut.y;tut.x=x;tut.y=y;ciz(false)}else if(tut.t==='boya'){boya(tut.X,tut.Y,X,Y,arac==='sil'&&{tek:F.par.length>2},tut.ic);tut.X=X;tut.Y=Y;ciz()}
  else if(tut.t==='olc'){F.olc['x'+tut.i]=kis(X,0,F.w);F.olc['y'+tut.i]=kis(Y,0,F.h);F.olc.el=true;ciz()}
  else{const q=F.par[etkin],a=q.egim*Math.PI/180,P=pcm(),dx=(X-tut.X)/P,dy=(Y-tut.Y)/P;q.x=tut.x0+dx*Math.cos(a)+dy*Math.sin(a);q.y=tut.y0-dx*Math.sin(a)+dy*Math.cos(a);ornekle()}};
 cv.onpointerup=cv.onpointercancel=()=>{const t=tut;tut=null;if(!t)return;if(t.t==='boya'){if(t.yeni&&F.et.includes(etkin)){coz();F.par[etkin].egim=api.egimBul()}bitti()}else if(t.t==='olc'){ornekle();olay.degisti?.()}else if(t.t==='tasi')olay.degisti?.()};
 cv.onpointerleave=()=>{imlec=null;if(!tut)ciz(false)};
 api.yakin=(k,x,y)=>{if(!F)return;const b=kut();x??=b.width/2;y??=b.height/2;const n=kis(Z.k*k,.05,12);Z.x=x-(x-Z.x)*n/Z.k;Z.y=y-(y-Z.y)*n/Z.k;Z.k=n;ciz(false)};
 cv.addEventListener('wheel',e=>{e.preventDefault();const b=cv.getBoundingClientRect();api.yakin(Math.exp(-e.deltaY*.0015),e.clientX-b.left,e.clientY-b.top)},{passive:false});
 let eski=0;new ResizeObserver(()=>{const b=kut();if(!b.width)return;if(!eski||Math.abs(eski-b.width)>1)sigdir();eski=b.width;ciz()}).observe(kutu);
 return api}
