const{contextBridge:c,ipcRenderer:r}=require('electron');
c.exposeInMainWorld('secici',{gorsel:f=>r.on('gorsel',(_,v)=>f(v)),hazir:()=>r.send('sc-hazir'),sec:h=>r.send('sc-sec',h),iptal:()=>r.send('sc-iptal'),gizle:()=>r.send('sc-gizle')});
