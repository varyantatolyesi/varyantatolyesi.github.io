// Program tek kaynaktan gelir: depo kökündeki index.html
const fs=require('fs'),p=require('path'),d=p.join(__dirname,'www');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
fs.copyFileSync(p.join(__dirname,'kaynak/icon.png'),p.join(d,'icon.png'));
for(const f of['index.html','icon.svg','manifest.webmanifest'])fs.copyFileSync(p.join(__dirname,'..',f),p.join(d,f));
