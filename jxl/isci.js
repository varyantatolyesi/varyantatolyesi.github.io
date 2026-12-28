// JPEG XL kayıpsız sıkıştırma ve açma (ImageMagick/libjxl), arka planda çalışır
let hz,M;const ac=async m=>{M=await import('./magick.js');await M.initializeImageMagick(m)};
onmessage=async({data:{n,t,d,w,h,m,e}})=>{try{let r;
 if(t==='kur'){hz=ac(m);await hz;return postMessage({n})}
 if(t==='s'){await hz;const p=new Uint8Array(d);let al=false;for(let i=3;i<p.length;i+=4)if(p[i]!==255){al=true;break}
  let q=p;if(!al){q=new Uint8Array(w*h*3);for(let i=0,j=0;i<p.length;i+=4){q[j++]=p[i];q[j++]=p[i+1];q[j++]=p[i+2]}}
  const F=M.MagickFormat,im=M.MagickImage.create();try{im.read(q,new M.MagickReadSettings({width:w,height:h,format:al?F.Rgba:F.Rgb,depth:8}));im.quality=100;im.settings.setDefine(F.Jxl,'effort',String(e));im.write(F.Jxl,o=>r=o.slice().buffer)}finally{im.dispose()}
  // kaydetmeden önce geri açılıp karşılaştırılır, tek piksel farklıysa bu parça kullanılmaz
  const b=await createImageBitmap(new Blob([r])),g=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);b.close();const y=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),z=new Uint32Array(d);if(y.length!==z.length)throw Error('doğrulanamadı');for(let i=0;i<z.length;i++)if(y[i]!==z[i])throw Error('doğrulanamadı')}
 else{await hz;const F=M.MagickFormat,im=M.MagickImage.create();try{im.read(new Uint8Array(d));w=im.width;h=im.height;im.depth=8;im.write(F.Rgba,o=>r=o.slice().buffer)}finally{im.dispose()}}
 postMessage({n,r,w,h},[r])}catch(x){postMessage({n,hata:String(x?.message||x)})}};
