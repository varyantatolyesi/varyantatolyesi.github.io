// Varyant Atölyesi giydirme görüntüleyicisi. Desen ölçüsü: 1 birim = 1 cm, kalıp düzleminde birebir.
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export async function ac(kutu,yol){
 const al=async f=>{const r=await fetch(yol+f);if(!r.ok)throw Error(f);return r.arrayBuffer()};
 const oku=async f=>{const b=await al(f),n=new DataView(b).getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n))),o=8+n,G={};
  for(const h of H){const g=new T.BufferGeometry,q=new Uint16Array(b,o+h.p,h.n*3),p=new Float32Array(h.n*3);for(let i=0;i<q.length;i++)p[i]=h.lo[i%3]+q[i]*h.s;
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o+h.nr,h.n*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b,o+h.uv,h.n*2),2));
   g.setIndex(new T.BufferAttribute(h.i32?new Uint32Array(b,o+h.ix,h.t*3):new Uint16Array(b,o+h.ix,h.t*3),1));
   const a=h.ao!=null?new Uint8Array(b,o+h.ao,h.n):new Uint8Array(h.n).fill(255);g.setAttribute('ao',new T.BufferAttribute(a,1,true));G[h.ad]=g}return G};
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;kutu.append(r.domElement);
 const s=new T.Scene,cam=new T.PerspectiveCamera(24,1,10,2000),c=new OrbitControls(cam,r.domElement);c.enableDamping=true;c.dampingFactor=.09;c.minDistance=45;c.maxDistance=620;c.maxPolarAngle=1.72;c.zoomSpeed=.8;
 const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment,.04).texture;s.environmentIntensity=.3;
 // ışık kameraya bağlı değil, mankene sabit: çevirince kıvrımlardaki gölge gerçekçi değişir
 const L=new T.Group,isik=(x,y,z,g,k,w=2048)=>{const l=new T.DirectionalLight(k,g);l.position.set(x,y,z);l.target.position.set(0,92,0);l.castShadow=true;Object.assign(l.shadow.camera,{left:-75,right:75,top:100,bottom:-100,near:50,far:700});l.shadow.mapSize.set(w,w);l.shadow.bias=-.0006;l.shadow.normalBias=.35;l.shadow.radius=4;L.add(l,l.target);return l};
 isik(-210,215,165,2.0,0xfffaf4,4096);isik(220,150,130,.3,0xf2f6ff);isik(70,210,-240,1.3,0xffffff);s.add(L,new T.HemisphereLight(0xffffff,0xa9a6a2,.52));
 const zk=document.createElement('canvas');zk.width=zk.height=256;{const x=zk.getContext('2d');for(const[u,v,a,b,o]of[[128,128,110,70,.16],[104,128,30,38,.42],[152,128,30,38,.42]]){x.save();x.translate(u,v);x.scale(1,b/a);const g=x.createRadialGradient(0,0,0,0,0,a);g.addColorStop(0,`rgba(0,0,0,${o})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-a,-a,2*a,2*a);x.restore()}}
 const zemin=new T.Mesh(new T.PlaneGeometry(110,110),new T.MeshBasicMaterial({map:new T.CanvasTexture(zk),transparent:true,depthWrite:false}));zemin.rotation.x=-Math.PI/2;zemin.position.set(0,.05,4);s.add(zemin);
 const yukle=f=>new T.TextureLoader().loadAsync(yol+f).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
 // kıvrım içi karartma: önceden hesaplanan ortam gölgesi hem dolaylı hem kısmen doğrudan ışığa uygulanır
 const golge=(m,k=1,ic=false)=>{m.onBeforeCompile=h=>{h.vertexShader='attribute float ao;varying float vAo;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;');
   h.fragmentShader='varying float vAo;\n'+h.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>\nfloat k_=mix(1.,vAo,${k.toFixed(2)});reflectedLight.indirectDiffuse*=k_;reflectedLight.indirectSpecular*=k_;reflectedLight.directDiffuse*=mix(1.,k_,.6);`);
   if(ic)h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3333))*.35+.6),.62);')};m.customProgramCacheKey=()=>k+'|'+ic;return m};
 const [ten,sac,kas,kir,goz]=await Promise.all(['ten.jpg','sac.png','kas.png','kirpik.png','goz.png'].map(yukle)),M=await oku('manken.gyd');
 const duz=(k,p={})=>golge(new T.MeshPhysicalMaterial({color:k,roughness:.85,...p}));
 const mal={ten:golge(new T.MeshPhysicalMaterial({map:ten,color:0xfff3ea,roughness:.52,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color(0xffd9c4),specularIntensity:.55}),.9),
  sac:new T.MeshPhysicalMaterial({map:sac,color:0x6b5a50,roughness:.38,alphaTest:.55,side:T.DoubleSide,specularIntensity:.8}),kas:new T.MeshBasicMaterial({map:kas,color:0x8a6b58,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
  kirpik:new T.MeshBasicMaterial({map:kir,color:0x222222,transparent:true,depthWrite:false,side:T.DoubleSide}),goz:new T.MeshPhysicalMaterial({map:goz,roughness:.08,transparent:true,alphaTest:.02,specularIntensity:1}),
  atlet:duz(0xf4f3f1),tayt:duz(0xf4f3f1),babet:duz(0x2a2523,{roughness:.3})};
 const mk=new T.Group;s.add(mk);const P={};for(const k in M){const m=new T.Mesh(M[k],mal[k]);m.castShadow=!['kas','kirpik','goz'].includes(k);m.receiveShadow=!['kas','kirpik'].includes(k);P[k]=m;mk.add(m)}
 {const t=new T.MeshPhysicalMaterial({map:sac,color:0x6b5a50,roughness:.38,transparent:true,depthWrite:false,alphaTest:.02,side:T.DoubleSide}),m=new T.Mesh(M.sac,t);m.renderOrder=3;mk.add(m)}
 // dokuma: 1 cm'de yaklaşık 28 iplik, yakından görünür
 const dok=(()=>{const n=64,k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d'),d=x.createImageData(n,n),h=(a,b)=>{const u=a/n*4,v=b/n*4,i=Math.floor(u)&1,j=Math.floor(v)&1,t=i^j;return t?Math.sin((u%1)*Math.PI)*.8+Math.sin((v%1)*Math.PI)*.2:Math.sin((v%1)*Math.PI)*.8+Math.sin((u%1)*Math.PI)*.2};
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){const dx=h((a+1)%n,b)-h((a+n-1)%n,b),dy=h(a,(b+1)%n)-h(a,(b+n-1)%n),q=(b*n+a)*4;d.data[q]=128-dx*170;d.data[q+1]=128+dy*170;d.data[q+2]=235;d.data[q+3]=255}
  x.putImageData(d,0,0);const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);t.anisotropy=8;return t})();
 const kumas=golge(new T.MeshPhysicalMaterial({color:0xffffff,roughness:.82,side:T.DoubleSide,normalMap:dok,normalScale:new T.Vector2(.35,.35),sheen:.12,sheenRoughness:.6,sheenColor:new T.Color(0xffffff),specularIntensity:.35}),1,true);
 const dkc=document.createElement('canvas');dkc.width=32;dkc.height=4;{const x=dkc.getContext('2d');x.fillStyle='#000';x.beginPath();x.roundRect(3,.6,23,2.8,1.4);x.fill()}const dkt=new T.CanvasTexture(dkc);dkt.wrapS=T.RepeatWrapping;dkt.repeat.set(3.2,1);dkt.anisotropy=8;
 const dikM=new T.MeshBasicMaterial({map:dkt,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
 kumas.shadowSide=T.DoubleSide;let giy=null,ekg=[],yer={x:0,y:0,a:0},olcu=[10,10],bek=true,don=false;const O={};
 const ciz=()=>{bek=true},yerles=()=>{const t=kumas.map;if(!t)return;t.matrixAutoUpdate=false;const a=yer.a*Math.PI/180,C=Math.cos(a),S=Math.sin(a),[w,h]=olcu;
   // kalıp cm -> desen birimi; dönme cm uzayında yapılır ki ölçü bozulmasın
   t.matrix.set(C/w,S/w,-yer.x/w,-S/h,C/h,-yer.y/h,0,0,1);ciz()};
 const boyut=()=>{const b=kutu.getBoundingClientRect();if(!b.width||!b.height)return;r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(b.width,b.height);cam.aspect=b.width/b.height;cam.updateProjectionMatrix();ciz()},ro=new ResizeObserver(boyut);ro.observe(kutu);
 const bak=(a=0,b=[0,175],y=6,oran=cam.aspect)=>{const h=(b[1]-b[0])*1.12,m=(b[0]+b[1])/2,d=Math.max(h/2,h*.3/Math.max(.2,oran))/Math.tan(cam.fov*Math.PI/360),q=a*Math.PI/180,e=y*Math.PI/180;c.target.set(0,m,0);cam.position.set(Math.sin(q)*Math.cos(e)*d,m+Math.sin(e)*d,Math.cos(q)*Math.cos(e)*d);c.update();ciz()};
 let canli=true,son=0;const tur=t=>{if(!canli)return;requestAnimationFrame(tur);if(don){const v=cam.position.clone().sub(c.target).applyAxisAngle(new T.Vector3(0,1,0),Math.min(60,t-son)*.00045);cam.position.copy(c.target).add(v);bek=true}son=t;c.update();if(bek){bek=false;r.render(s,cam)}};c.addEventListener('change',ciz);boyut();requestAnimationFrame(tur);
 const K={r,s,cam,c,P,kumas,ciz,bak,
  async kiyafet(ad){const g=O[ad]||=oku(ad+'.gyd');const G=await g;for(const m of[giy,...ekg])m&&mk.remove(m);ekg=[];giy=new T.Mesh(G.kumas,kumas);giy.castShadow=giy.receiveShadow=true;mk.add(giy);
   if(G.dikis){const m=new T.Mesh(G.dikis,dikM);m.renderOrder=2;ekg.push(m);mk.add(m)}
   if(G.dugme){const m=new T.Mesh(G.dugme,duz(0xf1ece2,{roughness:.3,clearcoat:.6}));m.castShadow=m.receiveShadow=true;ekg.push(m);mk.add(m)}
   const ust=ad==='elbise'||ad==='gomlek'||ad==='uzun',alt=ad!=='gomlek';P.atlet.visible=!ust;P.tayt.visible=!alt;K.ad=ad;ciz()},
  desen(k,w,h){const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=r.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const e=kumas.map;kumas.map=t;olcu=[w,h];if(!e)kumas.needsUpdate=true;e?.dispose();yerles()},
  tur(v){kumas.roughness=v==='saten'?.36:.82;kumas.sheen=v==='saten'?.35:.12;kumas.specularIntensity=v==='saten'?.8:.35;kumas.normalScale.setScalar(v==='saten'?.12:.35);ciz()},
  yer(o){Object.assign(yer,o);yerles();return{...yer}},donsun(v){don=v},enBuyuk:Math.min(8192,r.capabilities.maxTextureSize),
  goruntu(w,h,arka){const b=kutu.getBoundingClientRect(),pr=r.getPixelRatio(),a=cam.aspect;r.setPixelRatio(1);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const z=s.background;s.background=arka?new T.Color(arka):null;r.render(s,cam);const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(r.domElement,0,0);s.background=z;cam.aspect=a;r.setPixelRatio(pr);r.setSize(b.width,b.height);cam.updateProjectionMatrix();ciz();return k},
  // ölçekli görüntü: 1 cm = o piksel (karşıdan, paralel izdüşüm), 'ust' cm yüksekliği görüntünün tepesine gelir
  olcekli(w,h,o,ust,a=0){const ok=new T.OrthographicCamera(-w/2/o,w/2/o,0,-h/o,1,1500),q=a*Math.PI/180;ok.position.set(Math.sin(q)*500,ust,Math.cos(q)*500);ok.lookAt(0,ust,0);ok.updateProjectionMatrix();const b=kutu.getBoundingClientRect(),pr=r.getPixelRatio();r.setPixelRatio(1);r.setSize(w,h,false);r.render(s,ok);const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(r.domElement,0,0);r.setPixelRatio(pr);r.setSize(b.width,b.height);ciz();return k},
  kapat(){canli=false;ro.disconnect();c.dispose();r.dispose();r.forceContextLoss();r.domElement.remove()}};return K}
