const {app,BrowserWindow,Menu,Tray,ipcMain,safeStorage,screen,session,powerMonitor}=require('electron');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const AI=require('./ai.cjs'),sample=require('./motion.cjs')();
const root=path.join(__dirname,'game'),page=pathToFileURL(path.join(root,'index.html')).href;
const folder=path.join(app.getPath('appData'),'WhaleWorld');
fs.mkdirSync(folder,{recursive:true});app.setPath('userData',folder);
const {appId,initIdentity,showNotice,clearNotices}=require('./notifications.cjs');
app.setName('Whale World');
app.setAppUserModelId(appId);
let win,db,buddy,moveUntil=0,mini=false,previous,shake=true,tray,closing=false,configured=false,trayOn=false;
function send(k,...a){if(win&&!win.isDestroyed())win.webContents.send(k,...a)}
function restore(){if(win){win.restore();win.show();win.focus()}}
function notify(on){
 trayOn=!!on;db.put('tray',String(trayOn));
 if(!on){buddy?.clear();clearNotices();tray?.destroy();tray=null;return}
 if(tray)return;
 initIdentity();
 tray=new Tray(path.join(__dirname,'whale.ico'));tray.setToolTip('Whale World');
 tray.setContextMenu(Menu.buildFromTemplate([{label:'回到溟月',click:restore},{label:'桌边陪伴设置',click:()=>{restore();send('buddy:host',{type:'panel'})}},{label:'停止陪伴并退出',click:()=>win.close()}]));
 tray.on('click',restore);tray.on('balloon-click',restore)
}
const alerts=require('./alerts.cjs')();
function readConfig(){return JSON.parse(db.get('ai')||'null')}
function config(v){
 const old=readConfig(),same=old&&v.url===old.url;
 const c={model:String(v.model).trim(),style:+v.style,auth:+v.auth,url:String(v.url).trim(),exact:!!v.exact,key:v.key||''};
 AI.endpoint(c);
 if(!c.key&&same&&old.secret&&c.auth!==5)c.key=safeStorage.decryptString(Buffer.from(old.secret,'base64'));
 if(!c.key&&c.auth!==5&&!(c.style===5&&c.auth===0))throw Error('地址更换后请重新输入密钥。本机服务可选无密钥。');
 return c
}
const cleanError=e=>/^(请|没有|接口|地址|无法)/.test(e.message)?e.message:'连接失败，请检查服务是否启动及接口地址。';
function bridge(){
 const ok=e=>e.sender===win.webContents&&e.senderFrame===win.webContents.mainFrame&&e.senderFrame.url===page;
 const ops={
  load:()=>db.get('save')||'null',
  save:v=>{const a=JSON.parse(v);db.put('save',v);tray?.setToolTip(('Whale World · 溟月 · '+a.where+' · '+a.doing).slice(0,90));return true},
  chronicleAdd:db.insert,chronicleRead:db.list,chronicleMark:db.mark,
  photoRead:db.photoRead,photoWrite:db.photoWrite,
  capsuleRead:db.capsuleRead,capsuleWrite:db.capsuleWrite,capsuleCommit:db.capsuleCommit,
  shoreRead:p=>db.get('shore'+Number(p))||'[]',shoreWrite:(p,v)=>{db.put('shore'+Number(p),v);return true},
  notificationsOn:()=>trayOn,notifications:v=>{notify(v);return trayOn},
  motion:v=>shake=!!v,hasAI:()=>configured
 };
 ipcMain.on('store',(e,k,args)=>{
  try{if(!ok(e)||!Object.hasOwn(ops,k))throw Error();e.returnValue={value:ops[k](...args)}}
  catch{e.returnValue={error:true}}
 });
 ipcMain.handle('ai',async(e,act,v)=>{
  if(!ok(e))return {};
  try{
   if(act==='get'){const c=readConfig();if(!c)return {};const {secret,...rest}=c;return {...rest,known:!!secret}}
   if(act==='clear'){db.put('ai','null');configured=false;return {ok:true}}
   const c=config(v);
   if(act==='test'){await AI.ask(c,'test',{});return {ok:true}}
   if(act==='save'){
    const {key,...rest}=c;
    if(key&&!safeStorage.isEncryptionAvailable())throw Error('无法使用系统密钥保护，请稍后重试');
    db.put('ai',JSON.stringify({...rest,secret:key?safeStorage.encryptString(key).toString('base64'):''}));configured=true;return {ok:true}
   }
  }catch(err){return {error:cleanError(err)}}
 });
 ipcMain.on('talk',async(e,id,s)=>{
  if(!ok(e))return;
  let serial;
  try{
   const data=JSON.parse(s);serial=data.serial;
   if(!configured||win.isMinimized()||!win.isVisible())throw Error();
   const r=await AI.ask(config(readConfig()),id,data);send('response',id,r.text,'',r.tokens,serial)
  }catch(err){send('response',id,'',cleanError(err),0,serial)}
 });
 ipcMain.on('notice',(e,kind,line)=>{
  if(!ok(e)||!trayOn||!tray||win.isVisible()&&!win.isMinimized()||closing)return;
  const msg=alerts(kind,line,Date.now());
  if(msg&&!buddy?.post(kind))showNotice(msg,tray,restore,()=>trayOn&&!closing&&!win.isDestroyed()&&(!win.isVisible()||win.isMinimized()))
 });
 ipcMain.on('window',(e,k)=>{
  if(!ok(e))return;
  if(k==='exit'&&closing)return app.quit();
  if(k==='full'&&!mini)win.setFullScreen(!win.isFullScreen());
  if(k==='compact'&&!win.isFullScreen()){
   moveUntil=Date.now()+1200;
   if(!mini){
    previous={rect:win.getNormalBounds(),max:win.isMaximized()};if(previous.max)win.unmaximize();
    const work=screen.getDisplayMatching(previous.rect).workArea;
    win.setMinimumSize(338,430);win.setBounds({x:work.x+work.width-397,y:work.y+32,width:375,height:Math.min(610,work.height-64)});
   }else{win.setMinimumSize(740,520);win.setBounds(previous.rect);if(previous.max)win.maximize()}
   mini=!mini;win.setAlwaysOnTop(mini);send('compact',mini)
  }
 })
}
function boot(){
 db=require('./store.cjs')(path.join(folder,'tidebook.sqlite'));configured=!!readConfig();
 const {width,height}=screen.getPrimaryDisplay().workAreaSize;
 win=new BrowserWindow({title:'潮汐小镇 · Whale World',width:Math.min(1360,width),height:Math.min(860,height),minWidth:740,minHeight:520,
  icon:path.join(__dirname,'whale.ico'),titleBarStyle:'hidden',titleBarOverlay:{color:'#0f1d38',symbolColor:'#fff3d4',height:38},
  show:false,backgroundColor:'#0f1d38',webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true}});
 Menu.setApplicationMenu(null);
 session.defaultSession.setPermissionRequestHandler((w,p,cb)=>cb(false));
 session.defaultSession.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!d.url.startsWith(pathToFileURL(root+path.sep).href)&&!d.url.startsWith('data:')}));
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
 win.webContents.on('before-input-event',(e,i)=>{if(i.control&&['r','R'].includes(i.key))e.preventDefault()});
 bridge();notify(db.get('tray')==='true');
 buddy=require('./buddy.cjs').createBuddy({BrowserWindow,ipcMain,screen,session,powerMonitor,db,host:win,page,restore,
  watching:()=>trayOn&&!!tray&&!closing&&!win.isDestroyed()&&(!win.isVisible()||win.isMinimized())});
 const visibility=()=>{
  const hidden=!win.isVisible()||win.isMinimized();
  if(!hidden){clearNotices();buddy?.clear()}
  send('background',hidden)
 };
 for(const e of ['minimize','hide','show','restore'])win.on(e,visibility);
 const pulse=setInterval(()=>{if(trayOn&&!closing&&!win.isDestroyed()&&(!win.isVisible()||win.isMinimized()))send('pulse')},1000);
 win.once('closed',()=>clearInterval(pulse));
 win.once('ready-to-show',()=>{win.show();moveUntil=Date.now()+900});
 function track(x,y){
  const t=Date.now();
  if(sample(x,y,t,shake&&win.isFocused()&&t>moveUntil&&!win.isMaximized()&&!win.isFullScreen()))send('shake')
 }
 win.on('will-move',(_,b)=>track(b.x,b.y));
 win.on('move',()=>track(...win.getPosition()));
 win.on('resize',()=>moveUntil=Date.now()+480);
 win.on('minimize',()=>{if(trayOn)win.hide()});
 win.on('close',e=>{if(closing)return;e.preventDefault();closing=true;buddy?.destroy();send('quit');setTimeout(()=>app.quit(),750)});
 win.loadURL(page);
}
if(!app.requestSingleInstanceLock())app.quit();
else {app.on('second-instance',restore);app.whenReady().then(boot);app.on('will-quit',()=>{buddy?.destroy();clearNotices();db?.close()})}
