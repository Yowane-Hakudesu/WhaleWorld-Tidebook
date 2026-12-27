const {Notification}=require('electron');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const appId='world.whale.mingyue.desktop';
const active=new Set();
let registered=false;

// Unpackaged Windows app. Register only our per-user notification identity.
// A moved portable folder refreshes the icon path on the next launch.
function initIdentity(){
 if(registered||process.platform!=='win32')return;
 const key='HKCU\\Software\\Classes\\AppUserModelId\\'+appId;
 const reg=path.join(process.env.SystemRoot,'System32','reg.exe');
 try{
  for(const [name,value] of [['DisplayName','Whale World'],['IconUri',path.join(__dirname,'whale.ico')]]){
   execFileSync(reg,['add',key,'/v',name,'/t','REG_SZ','/d',value,'/f'],{windowsHide:true,stdio:'ignore',timeout:1500})
  }
  registered=true
 }catch{/* Locked-down accounts still have the tray fallback. */}
}
function clearNotices(){
 for(const n of active){active.delete(n);try{n.close()}catch{}}
}
function showNotice({face,title,content},tray,restore,eligible){
 const icon=path.join(__dirname,'emotes',face+'.png');
 function balloon(){
  if(!eligible()||tray.isDestroyed())return;
  try{tray.displayBalloon({title:'Whale World · '+title,content,icon,iconType:'custom',largeIcon:true,noSound:true,respectQuietTime:true})}catch{}
 }
 let n;
 try{
  if(!registered||!Notification.isSupported())return balloon();
  n=new Notification({title,body:content,icon,silent:true});
  active.add(n);
  n.once('click',()=>{active.delete(n);restore()});
  n.once('close',()=>active.delete(n));
  n.once('failed',()=>{if(active.delete(n))balloon()});
  n.show()
 }catch{if(!n||active.delete(n))balloon()}
}
module.exports={appId,initIdentity,showNotice,clearNotices};
