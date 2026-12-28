// JPEG XL kayıpsız sıkıştırma (ImageMagick/libjxl) ve yedek açıcı (jsquash/libjxl), arka planda çalışır
let hz,M,de;const ac=async m=>{M=await import('./magick.js');await M.initializeImageMagick(m)};
onmessage=async({data:{n,t,d,w,h,m,e}})=>{try{let r;
 if(t==='kur'){hz=ac(m);await hz;return postMessage({n})}
 if(t==='s'){await hz;const p=new Uint8Array(d);let al=false;for(let i=3;i<p.length;i+=4)if(p[i]!==255){al=true;break}
  let q=p;if(!al){q=new Uint8Array(w*h*3);for(let i=0,j=0;i<p.length;i+=4){q[j++]=p[i];q[j++]=p[i+1];q[j++]=p[i+2]}}
  const F=M.MagickFormat,im=M.MagickImage.create();try{im.read(q,new M.MagickReadSettings({width:w,height:h,format:al?F.Rgba:F.Rgb,depth:8}));im.quality=100;im.settings.setDefine(F.Jxl,'effort',String(e));im.write(F.Jxl,o=>r=o.slice().buffer)}finally{im.dispose()}}
 else{de||=import('./jxl_dec.js').then(x=>x.default());const i=(await de).decode(new Uint8Array(d));if(!i)throw Error('açılamadı');r=i.data.slice().buffer;w=i.width;h=i.height}
 postMessage({n,r,w,h},[r])}catch(x){postMessage({n,hata:String(x?.message||x)})}};
