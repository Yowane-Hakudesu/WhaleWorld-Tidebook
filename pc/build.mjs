import fs from 'node:fs';
import sharp from 'sharp';
import * as R from 'resedit';
import {NtExecutable,NtExecutableResource} from 'pe-library';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const runtime=process.env.WHALE_ELECTRON_DIST||'node_modules/electron/dist';
if(!fs.existsSync(runtime+'/electron.exe'))throw Error('Install the Windows x64 Electron distribution first.');
const out='../build/WhaleWorld-1.8.0-Windows',root=out+'/resources/app',src='./';
if(fs.existsSync(out))throw Error('Choose a clean build directory. Output already exists: '+out);
{
 fs.cpSync(runtime,out,{recursive:true,filter:p=>!p.endsWith('electron.exe')&&!p.endsWith('default_app.asar')});
 const sizes=[16,24,32,48,64,96,128,256],icons=[];
 for(let n of sizes)icons.push(await sharp(src+'whale.png').resize(n,n).png().toBuffer());
 const buf=Buffer.alloc(6+16*sizes.length);buf.writeUInt16LE(1,2);buf.writeUInt16LE(sizes.length,4);
 let start=buf.length;
 icons.forEach((ic,i)=>{let a=6+16*i;buf[a]=buf[a+1]=sizes[i]%256;buf.writeUInt16LE(1,a+4);buf.writeUInt16LE(32,a+6);buf.writeUInt32LE(ic.length,a+8);buf.writeUInt32LE(start,a+12);start+=ic.length});
 const ico=Buffer.concat([buf,...icons]);fs.writeFileSync(src+'whale.ico',ico);
 const exe=NtExecutable.from(fs.readFileSync(runtime+'/electron.exe'),{ignoreCert:true}),res=NtExecutableResource.from(exe);
 const iconsNew=R.Data.IconFile.from(ico).icons.map(v=>v.data);
 for(const i of R.Resource.IconGroupEntry.fromEntries(res.entries))R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,i.id,i.lang,iconsNew);
 for(const vi of R.Resource.VersionInfo.fromEntries(res.entries)){
  vi.setFileVersion(1,8,0,1,1033);vi.setProductVersion(1,8,0,1,1033);
  vi.setStringValues({lang:1033,codepage:1200},{FileDescription:'Whale World',ProductName:'Whale World',CompanyName:'Whale World',InternalName:'WhaleWorld',OriginalFilename:'WhaleWorld.exe'});
  vi.outputToResourceEntries(res.entries)
 }
 res.outputResource(exe);fs.writeFileSync(out+'/WhaleWorld.exe',Buffer.from(exe.generate()))
}
fs.mkdirSync(root,{recursive:true});
for(const f of ['package.json','main.cjs','motion.cjs','alerts.cjs','notifications.cjs','ai.cjs','store.cjs','preload.cjs','buddy.cjs','buddypreload.cjs','roles.json','whale.ico'])fs.copyFileSync(src+f,root+'/'+f);
fs.cpSync('emotes',root+'/emotes',{recursive:true});
fs.mkdirSync(root+'/companion',{recursive:true});
for(const f of ['index.html','desk.css','desk.js','seaglass.png','cabincut.png'])fs.copyFileSync(src+'companion/'+f,root+'/companion/'+f);
fs.cpSync('../game',root+'/game',{recursive:true});
fs.copyFileSync(fs.existsSync('../ASSETS.md')?'../ASSETS.md':'../build/publish/site/ASSETS.md',out+'/ASSETS.md');
fs.copyFileSync('../game/COPYING.txt',out+'/COPYING.txt');
console.log('PC',fs.readFileSync(out+'/version','utf8'),root)
