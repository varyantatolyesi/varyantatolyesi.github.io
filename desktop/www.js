// Program tek kaynaktan gelir: depo kökündeki index.html
const fs=require('fs'),p=require('path'),d=p.join(__dirname,'www');fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);
fs.copyFileSync(p.join(__dirname,'kaynak/icon.png'),p.join(d,'icon.png'));
fs.copyFileSync(p.join(__dirname,'secici.html'),p.join(d,'secici.html'));
for(const f of['index.html','icon.svg','manifest.webmanifest'])fs.copyFileSync(p.join(__dirname,'..',f),p.join(d,f));
fs.cpSync(p.join(__dirname,'..','jxl'),p.join(d,'jxl'),{recursive:true});
fs.cpSync(p.join(__dirname,'..','font'),p.join(d,'font'),{recursive:true});
fs.cpSync(p.join(__dirname,'..','giydir'),p.join(d,'giydir'),{recursive:true});
