const{contextBridge:c,ipcRenderer:r}=require('electron');const i=n=>(...a)=>r.invoke(n,...a);
c.exposeInMainWorld('masa',{renkAl:i('renkAl'),surum:i('surum'),sec:i('sec'),son:i('son'),hatirla:i('hatirla'),bilgi:i('bilgi'),liste:i('liste'),oku:i('oku'),yazBas:i('yazBas'),yazEk:i('yazEk'),yazBit:i('yazBit'),yazVazgec:i('yazVazgec'),sil:i('sil'),altKlasor:i('altKlasor'),dosya:i('dosya'),
 dosyaGeldi:f=>r.on('dosyaGeldi',()=>f()),guncel:f=>r.on('guncel',(_,v)=>f(v))});
