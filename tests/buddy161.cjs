'use strict';
// Real Electron, local fixtures only. Never launch the unmodified app, register
// its AppUserModelID, open a tray icon, display Windows notifications or read a
// player's profile. Source and packaged roots are both supported.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {_electron}=require('playwright-core');
const root=path.resolve(__dirname,'..'),packed=process.env.WHALE_PC_APP;
const pc=packed?path.resolve(packed):path.join(root,'pc');
const game=packed?path.join(pc,'game'):path.join(root,'game');
const runtime=process.env.WHALE_RUNTIME||path.join(pc,'node_modules','electron','dist','electron.exe');
const work=path.resolve(process.env.WHALE_EVIDENCE||path.join(root,'build','test-buddy161'));
assert.equal(path.basename(runtime).toLowerCase(),'electron.exe','Use an unpacked Electron runtime, never WhaleWorld.exe');
assert.ok(fs.existsSync(runtime),'Set WHALE_RUNTIME to electron.exe');
fs.mkdirSync(work,{recursive:true});
const sandbox=fs.mkdtempSync(path.join(work,'run-'));
const staged=path.join(sandbox,'app'),data=path.join(sandbox,'appData'),out=path.join(sandbox,'proof');
const read=f=>fs.readFileSync(f,'utf8');
const launchEnv={...process.env};
for(const [k,v] of Object.entries({APPDATA:data,LOCALAPPDATA:path.join(sandbox,'local'),TEMP:path.join(sandbox,'temp'),TMP:path.join(sandbox,'temp')})){
 fs.mkdirSync(v,{recursive:true});launchEnv[k]=v
}
delete launchEnv.ELECTRON_RUN_AS_NODE;
const stage=f=>path.join(staged,f);
for(const d of [out,staged,stage('companion')])fs.mkdirSync(d);
for(const f of ['main.cjs','preload.cjs','buddy.cjs','buddypreload.cjs','package.json','store.cjs','motion.cjs','alerts.cjs','whale.ico',
 'companion/index.html','companion/desk.js','companion/desk.css','companion/cabincut.png','companion/seaglass.png'])fs.copyFileSync(path.join(pc,f),stage(f));
fs.cpSync(game,stage('game'),{recursive:true});
for(const f of ['game/cabinsit.png','game/desktopbuddy.js','game/desktopbuddy.css'])assert.ok(fs.existsSync(stage(f)),f);
const moduleSource=read(stage('buddy.cjs'))+read(stage('game/desktopbuddy.js'))+read(stage('companion/desk.js'));
assert.doesNotMatch(moduleSource,/desktopCapturer|capturePage|screen[sS]hot|getDisplayMedia|getUserMedia|navigator\.media|globalShortcut|loadFile\(|\beval\(|\.execFile\b|process\.env|fetch\(|http:|https:|setInterval\(|\bupdate\s*\(|\brainWalker\(|umbrella/i);
assert.doesNotMatch(read(stage('buddypreload.cjs')),/Harbor|whalePC|store|ipc\.invoke|\.sendSync|require\('(?!electron)/);
function prefix(profile){
 return '('+function isolate(local){
  const el=require('electron'),app=el.app;
  app.setPath('appData',local);
  app.setPath('userData',local);
  app.setPath('sessionData',local);
  app.setPath('logs',local);
  app.setPath('crashDumps',local);
  app.commandLine.appendSwitch('mute-audio');
  app.commandLine.appendSwitch('disable-background-networking');
  const real=Date.now;
  const trace=globalThis.__whaleTest={real,offset:0,shown:[],toasts:[],init:0,model:0,fixes:0,events:[],controls:[],windows:[],errors:[],maxVisible:0};
  Date.now=()=>real()+trace.offset;
  trace.window=function QuietBrowserWindow(opts){
   const w=new el.BrowserWindow({...opts,opacity:0,skipTaskbar:true,show:false,focusable:false,alwaysOnTop:false});
   w.setSkipTaskbar(true);w.setOpacity(0);w.setIgnoreMouseEvents(true,{forward:true});
   if(w.getOpacity()!==0)throw Error('Test window was not invisible');
   const nativeShow=w.showInactive.bind(w);
   w.focus=()=>{};
   w.show=w.showInactive=()=>{
    if(w.getOpacity()!==0)throw Error('Suppressed a visible test window');
    nativeShow();trace.shown.push(w.id)
   };
   w.setAlwaysOnTop=()=>{};
   w.setIgnoreMouseEvents=args=>{w.ignored=args};
   w.requested={transparent:!!opts.transparent,top:!!opts.alwaysOnTop,skip:!!opts.skipTaskbar,focus:opts.focusable};
   w.webContents.setAudioMuted(true);
   const send=w.webContents.send.bind(w.webContents);
   w.webContents.send=(channel,...args)=>{
    if(channel==='pulse')trace.pulses=(trace.pulses||0)+1;
    if(channel.startsWith('buddy:')){
     const v=args[0],record={at:real(),w:w.id,channel,type:v.type};
     if(v.type==='options'){w.role=v.role;w.options=v;record.note=v.note;record.keys=Object.keys(v)}
     if(v.type==='frame'){record.pose=v.pose;record.frozen=v.asleep;record.sky=v.sky;record.bytes=v.pixels?.byteLength;record.keys=Object.keys(v);w.stats={...record};}
     if(v.type==='sample'){record.pose=v.pose;record.scene=v.scene;record.mode=v.mode}
     if(v.type==='result')record.value=v.value;
     trace.events.push(record);if(trace.events.length>1200)trace.events.shift()
    }
    return send(channel,...args)
   };
   w.webContents.on('console-message',(_e,d)=>{if(d?.level==='error')trace.errors.push(String(d.message).slice(0,200))});
   w.webContents.on('render-process-gone',(_e,d)=>trace.errors.push('render process gone '+d.reason));
   trace.windows.push(w);return w
  };
  trace.Tray=class Tray{
   constructor(){trace.tray=true}
   setToolTip(){}setContextMenu(menu){trace.menu=menu}destroy(){trace.tray=false}on(){}
  }
 }.toString()+')('+JSON.stringify(profile)+');\n'
}
let source=read(stage('main.cjs'));
function exact(a,b){assert.equal(source.split(a).length,2,'Unexpected native file anchor '+a);source=source.replace(a,()=>b)}
exact("const {app,BrowserWindow,Menu,Tray,ipcMain,","const BrowserWindow=globalThis.__whaleTest.window,Tray=globalThis.__whaleTest.Tray;\nconst {app,Menu,ipcMain,");
exact('app.setAppUserModelId(appId);','');
fs.writeFileSync(stage('main.cjs'),prefix(data)+source);
fs.writeFileSync(stage('ai.cjs'),"module.exports={endpoint(){throw Error('disabled')},ask(){globalThis.__whaleTest.model++;throw Error('disabled')}}");
fs.writeFileSync(stage('notifications.cjs'),"module.exports={appId:'isolated.buddy.test',initIdentity(){globalThis.__whaleTest.init++},showNotice(v){globalThis.__whaleTest.toasts.push(v.face)},clearNotices(){}}");
const logic=require(stage('buddy.cjs'));
function geometry(){
 const {sizeFor,anchor,place,bounds,preferences,authentic}=logic;
 const bad=preferences(JSON.stringify({version:1,minutes:-5,delivery:'remote',mode:'__proto__',unknown:true,scene:'webcam',seats:{pet:{x:'foo',y:55,id:1}},fps:24,scale:500,focus:{end:1,total:-1}}),Date.now());
 assert.equal(bad.mode,'off');assert.equal(bad.scene,'off');assert.equal(bad.minutes,25);assert.equal(bad.fps,8);assert.equal(bad.delivery,'normal');
 assert.equal(bad.focus,null);assert.deepEqual(bad.seats,{});assert.ok(!Object.hasOwn(bad,'unknown'));
 const displays=[
  {id:1,workArea:{x:-1760,y:72,width:1760,height:970}},
  {id:2,workArea:{x:0,y:-230,width:1466,height:825}},
  {id:3,workArea:{x:1466,y:-1150,width:735,height:1100}},
  {id:4,workArea:{x:0,y:0,width:198,height:104}}
 ];
 for(const d of displays)for(const k of ['pet','cabin','view','post'])for(const scale of [80,100,125])for(const expanded of [true,false]){
  const a=d.workArea,size=sizeFor(k,{scale},expanded,a);
  for(const [x,y] of [[170000,-350000],[-60000,86000],[-1256,290],[64,75]]){
   const r=bounds(a,size,x,y),s=anchor(d,r),z=place(a,size,s,k);
   assert.equal(s.id,d.id);assert.ok(Math.abs(z.x-r.x)<=1&&Math.abs(z.y-r.y)<=1);
   assert.ok(r.x>=a.x&&r.y>=a.y&&r.x+r.width<=a.x+a.width&&r.y+r.height<=a.y+a.height);
   const other=displays[d.id%4].workArea,restored=place(other,sizeFor(k,{scale},expanded,other),s,k);
   assert.ok(restored.x>=other.x&&restored.y>=other.y&&restored.x+restored.width<=other.x+other.width&&restored.y+restored.height<=other.y+other.height)
  }
 }
 const frame={url:'file:///game/index.html'},wc={mainFrame:frame},w={webContents:wc,isDestroyed:()=>false};
 assert.ok(authentic({sender:wc,senderFrame:frame},w,frame.url));
 for(const e of [{sender:wc,senderFrame:{url:frame.url}},{sender:{},senderFrame:frame},{sender:wc,senderFrame:null}]){
  assert.ok(!authentic(e,w,frame.url))
 }
 assert.ok(!authentic({sender:wc,senderFrame:frame},w,'file:///companion/index.html'));
 console.log('PASS malformed preferences, frame provenance, mixed-DPI and negative-origin placement matrix')
}
geometry();
console.log('Isolated evidence at',out);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let app,page,errors=[];
async function spin(check,label='test',time=9000){
 const end=Date.now()+time;
 let v;
 do{v=await check();if(v)return v;await wait(90)}while(Date.now()<end);
 throw Error('Timeout waiting for '+label)
}
async function main(fn,...a){
 return app.evaluate(({BrowserWindow},[code,args])=>{
  const t=globalThis.__whaleTest;
  const windows=t.windows.filter(w=>!w.isDestroyed()),host=windows[0];
  return Function('t','host','windows','args','return ('+code+')(t,host,windows,...args)')(t,host,windows,args)
 },[fn.toString(),a])
}
const ev=code=>page.evaluate(code);
const get=()=>ev("whalePC.buddy.command('get')");
const cmd=(key,v)=>page.evaluate(([k,v])=>whalePC.buddy.command(k,v),[key,v]);
const set=(k,v)=>cmd('set',[k,v]);
const ids=()=>main((_t,_h,list)=>list.map(w=>[w.id,w.role,w.stats?.bytes,w.isVisible()]));
const stats=role=>main((_t,_h,list,r)=>list.find(x=>x.role===r)?.stats,role);
async function child(role,expr){
 return main((_t,_h,list,r,src)=>{const w=list.find(x=>x.role===r);return w?.webContents.executeJavaScript(src)},role,expr)
}
async function frame(role){
 const expected=role==='figure'?264*228*4:240*136*4;
 return spin(async()=>{const v=await stats(role);return v?.bytes===expected&&v},role+' RGBA')
}
async function shot(role,label){
 if(role==='host'){
  await page.screenshot({path:path.join(out,label+'.png'),omitBackground:true});return
 }
 const bytes=await main(async(_t,_h,list,r)=>{
  const w=list.find(x=>x.role===r);if(!w)return null;
  const [width,height]=w.getContentSize();
  return (await w.webContents.capturePage({x:0,y:0,width,height},{stayHidden:true,stayAwake:false})).toPNG().toString('base64')
 },role);
 if(bytes)fs.writeFileSync(path.join(out,label+'.png'),Buffer.from(bytes,'base64'))
}
async function start(){
 app=await _electron.launch({executablePath:path.resolve(runtime),args:[staged,'--mute-audio','--disable-background-networking'],cwd:sandbox,env:launchEnv,timeout:18000});
 app.on('window',win=>win.on('pageerror',e=>errors.push(e.message)));
 page=await app.firstWindow({timeout:12000});
 await page.waitForLoadState();
 assert.equal(await app.evaluate(({app})=>app.getPath('appData')),data);
 assert.equal(await app.evaluate(({app})=>app.getPath('userData')),path.join(data,'WhaleWorld'));
 await spin(()=>ev("!!window.whalePC?.buddy&&!!$('deskToggle')&&!$('boarding')"),'game bridge');
 await ev("prefs.sound=false;cancel();closePanel();S.fullUntil=clock()+8*3600000;S.nextInvite=S.travel.next=clock()+86400000;prefs.pace=1;S.isle.allowHelp=false;refreshHud();");
 assert.equal(await main((t,h)=>h.getOpacity()),0)
}
async function stop(){
 if(!app)return;
 const x=app;app=null;
 await x.close().catch(()=>{})
}
async function smoke(){
 const pref=await get();assert.equal(pref.mode,'off');assert.equal(pref.scene,'off');assert.equal(pref.delivery,'normal');
 assert.equal((await ids()).length,1);
 console.log('PASS defaults, isolated native profile');
 await ev("$('deskToggle').click()");
 await wait(300);await shot('host','settings');
 await set('mode','pet');console.log('opened figure');
 const q=await frame('figure');await wait(550);
 await shot('figure','pet');console.log('PASS first RGBA',q);
 await set('mode','cabin');await wait(650);await shot('figure','cabin');
 await set('scene','tower');await frame('view');await wait(250);await shot('view','tower');
 await cmd('sample');await spin(()=>child('post',"!!window.whaleBuddy"),'sample');
 await wait(330);await shot('post','sample');
 await child('post',"document.getElementById('bottle').click()");
 await wait(280);await shot('post','letter');
 console.log('PASS smoke',await ids(),await main(t=>t.errors),errors);
}
async function run(){
 try{
  await start();await smoke();
  if(!process.env.WHALE_QUICK)await suite();
  console.log('PASS complete standalone companion run');
 }catch(e){
  console.error(e.stack);
  if(app){
   try{
    console.error('Windows',await ids());
    console.error(await main(t=>({errors:t.errors.slice(-15),events:t.events.slice(-10)})),errors);
    console.error(await get())
   }catch(error){console.error(error.message)}
  }
  process.exitCode=1
 }finally{await stop()}
}
run()
const advance=ms=>main((t,_h,_wins,ms)=>{t.offset+=ms},ms);
const count=(type,channel)=>main((t,_h,_windows,type,channel)=>t.events.filter(e=>e.type===type&&(!channel||e.channel===channel)).length,type,channel);
const boundsOf=role=>main((_t,_h,wins,r)=>wins.find(w=>w.role===r)?.getBounds(),role);
const click=(role,action)=>child(role,"document.querySelector('#"+role+" [data-act=\""+action+"\"]').click()");
const clickPanel=action=>page.evaluate(a=>{const el=sheet.querySelector('[data-desk="'+a+'"]');if(!el)throw Error(a);el.click()},action);
const present=role=>main((_t,_h,wins,r)=>wins.some(w=>w.role===r),role);
const gone=role=>spin(async()=>!(await present(role)),role+' released');
const pose=name=>spin(async()=>{const q=await stats('figure');return q?.pose===name&&!!q?.bytes},name+' pose');
const f8=()=>ev("document.activeElement.blur();window.dispatchEvent(new KeyboardEvent('keydown',{key:'F8',code:'F8',bubbles:true,cancelable:true}))");
const mask=()=>child('figure',String.raw`(()=>{
 const c=document.querySelector('#look'),w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data;
 let x0=w,x1=0,y0=h,y1=0,n=0,hash=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(x+y*w)*4;
  if(p[i+3]<50)continue;
  n++;hash=(Math.imul(hash,31)+(p[i]<<16)+(p[i+1]<<8)+p[i+2])|0;
  x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
 }
 return {x0,x1,y0,y1,n,hash}
})()`);
const stopAll=async()=>{
 await cmd('stop');await spin(async()=>(await ids()).length===1,'all companion windows closed');
 const n=await count('sample');await wait(260);assert.equal(await count('sample'),n)
};
async function safety(){
 for(const [k,v] of [['set',['mode','web']],['set',['scene','screen']],['set',['scene','file:///']],['set',['__proto__',true]],['set',['scale',-1]],['set',['fps',999]],['set',['minutes',1.2]],
 ['set',['paused','true']],['screen',['view','bogus']],['start',0],['start',181],['start',NaN],['exit',true],['getSave',0]]){
  assert.equal(await cmd(k,v),null,k+' '+JSON.stringify(v))
 }
 assert.equal(await cmd('letter',37),false);
 const p=await get();assert.equal(p.mode,'cabin');assert.equal(p.scene,'tower');
 const check=await main((t,h,wins)=>wins.filter(w=>w!==h).map(w=>({
  ...w.requested,opacity:w.getOpacity(),isolated:w.webContents.session!==h.webContents.session,
  muted:w.webContents.isAudioMuted(),url:w.webContents.getURL().split('/').slice(-2).join('/')
 })));
 assert.equal(check.length,3);for(const v of check){
  assert.deepEqual(v,{transparent:true,top:true,skip:true,focus:false,opacity:0,isolated:true,muted:true,url:'companion/index.html'})
 }
 for(const role of ['view','figure','post']){
  const env=await child(role,"[typeof Harbor,typeof whalePC,typeof require,typeof process,Object.keys(whaleBuddy).sort(),window.opener===null]");
  assert.deepEqual(env,['undefined','undefined','undefined','undefined',['command','on'],true])
 }
 await app.evaluate(({ipcMain,BrowserWindow})=>{
  const hw=globalThis.__whaleTest.windows[0].webContents;
  const wrong={sender:hw,senderFrame:hw.mainFrame};
  ipcMain.emit('buddy:control',wrong,'close');
  const figure=BrowserWindow.getAllWindows().find(w=>w.role==='figure').webContents;
  const sub={sender:figure,senderFrame:{url:figure.getURL()}};
  ipcMain.emit('buddy:control',sub,'close');
  ipcMain.emit('buddy:frame',{sender:figure,senderFrame:figure.mainFrame},1,{});
  ipcMain.emit('buddy:bite',{sender:figure,senderFrame:figure.mainFrame},1,'eaten')
 });
 assert.equal((await ids()).length,4);
 for(const [who,reply] of await ev('errands.slice(0,8).map(row=>[people[row[1]][0],row[6]])')){
  assert.ok(read(stage('companion/desk.js')).includes("['"+who+"','"+reply+"']"),'Reply drift for '+who)
 }
 assert.equal(await main(t=>t.model),0);
 assert.equal(await main(t=>t.init),0);
 assert.deepEqual(await main(t=>t.toasts),[]);
 console.log('PASS no game, file, AI, notice or external bridge in child windows, correctly rejected forged senders');
 await stopAll()
}
async function layout(){
 if(await ev("sheet.dataset.open!=='desktopBuddy'||sheet.hidden"))await f8();
 await spin(()=>ev("!!$('deskHero')&&!sheet.hidden"),'F8 panel');
 for(const w of [1360,1010,910,795,740,375,338]){
  await main((_t,h,_wins,w)=>{h.setMinimumSize(330,420);const b=h.getBounds();h.setBounds({...b,width:w,height:w<620?612:784})},w);
  await wait(170);
  const info=await ev("(()=>{const p=$('deskHero').getBoundingClientRect(),q=document.querySelector('.deskBanner').getBoundingClientRect(),b=$('miniToggle').getBoundingClientRect();return [innerWidth,Math.round(b.right),sheet.scrollWidth-sheet.clientWidth,p.top>=q.top-1&&p.bottom<=q.bottom+1,p.left>=q.left&&p.right<=q.right,$('deskToggle').offsetWidth]})()");
  const [width,end,over,vertical,horizontal,key]=info;
  assert.ok(over<=2&&vertical&&horizontal&&key>0&&end<=width-132,'Overflow '+w+' '+JSON.stringify(info));
  if(w===375)await shot('host','compact')
 }
 await main((_t,h)=>{h.setMinimumSize(740,520);h.setBounds({...h.getBounds(),width:1270,height:804})});await wait(200);
 for(const name of ['view','post','focus','desk']){
  await clickPanel('tab/'+name);await wait(130);
  assert.equal(await ev("sheet.scrollWidth<=sheet.clientWidth+2"),true);
  await shot('host','panel-'+name)
 }
 await f8();assert.ok(await ev("sheet.hidden"));await f8();assert.ok(await ev("!sheet.hidden"));
 await clickPanel('mode/pet');await spin(async()=>(await get()).mode==='pet','selected pet');await frame('figure');
 await f8();assert.ok(await ev('sheet.hidden'));
 console.log('PASS F8, compact mode and 7 widths, panel tabs and hero presentation')
}
async function play(){
 await ev("S.energy=86;S.isle.closet='1';prefs.motion=false;prefs.notify=false;S.end=0;");
 await cmd('edge');
 const x=(await boundsOf('figure')).x;await wait(850);const moved=await boundsOf('figure');
 assert.ok(Math.abs(x-moved.x)>=8,'Did not walk');
 const activity=await stats('figure');assert.equal(activity.pose,'walk');
 const [a,b]=[moved.x+86,moved.y+95];
 const synthetic="(type,x,y)=>document.getElementById('look').dispatchEvent(new PointerEvent(type,{pointerId:42,button:0,screenX:x,screenY:y,clientX:88,clientY:99,bubbles:true}))";
 await child('figure',"(()=>{const e="+synthetic+";e('pointerdown',"+a+","+b+");e('pointermove',"+(a-93)+","+(b-130)+");e('pointerup',"+(a-93)+","+(b-130)+")})()");
 await wait(350);const dropped=await boundsOf('figure');
 assert.ok(Math.abs(dropped.y-moved.y)>90,JSON.stringify({moved,dropped}));
 await wait(450);assert.deepEqual(await boundsOf('figure'),dropped);
 await child('figure',"window.dispatchEvent(new MouseEvent('mousemove',{clientX:88,clientY:90}));");
 await wait(250);await shot('figure','controls');
 await child('figure',"window.dispatchEvent(new MouseEvent('mousemove',{clientX:0,clientY:179}));");
 await wait(450);
 assert.equal(await main((_t,_h,w)=>w.find(i=>i.role==='figure').ignored),true);
 await cmd('edge');await wait(350);
 assert.ok(Math.abs((await boundsOf('figure')).y-moved.y)<=2);
 const eyes=[];
 for(let i=0;i<4;i++){
  await ev("S.isle.closet='"+i+"';");
  await set('wander',false);
  await pose('idle');
  await wait(190);
  const rect=await mask();assert.ok(rect.n>12500&&rect.x0>0&&rect.x1<351&&rect.y1<303,JSON.stringify(rect));
  eyes.push(rect.hash);await shot('figure','dress-'+i)
 }
 assert.equal(new Set(eyes).size,4);
 await set('wander',true);await cmd('edge');
 await advance(18100);await pose('sit');const prev=await mask();await wait(920);const after=await mask();
 assert.notEqual(prev.hash,after.hash,'Seated frame should have changed');
 await shot('figure','sit');
 await advance(10100);await pose('yawn');await shot('figure','yawn');
 await advance(-28200);
 await set('mode','cabin');await pose('fold');
 await advance(12800);await pose('wipe');await shot('figure','wipe');
 await advance(8500);await pose('read');await shot('figure','read');
 await advance(17100);await pose('nap');await shot('figure','sleep');await advance(-38400);
 await set('mode','pet');await pose('walk');
 const hostCount=await main((t,h)=>t.shown.filter(x=>x===h.id).length);
 await child('figure',"document.getElementById('look').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))");
 await spin(async()=>await main((t,h)=>t.shown.filter(x=>x===h.id).length)>hostCount,'double click return');
 console.log('PASS physical window position walk / drag / redock, 4 wardrobes, animated seated fin, yawn, house chores, sleep and double click')
}

async function suite(){
 await safety();await layout();await play();await poseChecks();
 await sceneChecks();await petSpacing();await treats();await timers();await posts();await reconnect();
}

async function sceneChecks(){
 const before=await ev("JSON.stringify({map:map.id,camera,hero:[hero.x,hero.y],cash,cake})");
 await set('fps',8);
 const checksum=new Set();
 for(const name of ['tower','farm','beach','home']){
  await set('scene',name);await frame('view');await wait(330);
  assert.equal(await child('view',"document.getElementById('spot').textContent"),({tower:'潮汐灯塔',farm:'海莓牧场',beach:'月牙海滩',home:'鲸鱼小屋'})[name]);
  const hash=await child('view',"document.getElementById('lens').getContext('2d').getImageData(0,0,240,136).data.reduce((x,v)=>Math.imul(x,31)+v|0,0)");
  checksum.add(hash);await shot('view','scene-'+name)
 }
 assert.equal(checksum.size,4,'Four unique camera compositions');
 await click('view','next');await spin(async()=>(await get()).scene==='tower','next scene');
 for(let i=0;i<9;i++){
  await ev("skyTrial="+i+";skyUntil=clock()+70000;weather=skies[skyTrial][0]");
  await spin(async()=>{const r=await stats('view');return r?.sky===i&&r?.bytes===130560},'weather '+i);
  if(i===6||i===7){await wait(130);await shot('view','sky-'+i)}
 }
 await ev("skyTrial=0;skyUntil=clock()+70000;weather=skies[0][0]");
 assert.equal(await ev("JSON.stringify({map:map.id,camera,hero:[hero.x,hero.y],cash,cake})"),before);
 assert.ok(await ev('ctx===g && ripples===null'));
 await set('fps',1);
 await wait(210);const slow=await count('sample');await wait(2250);
 const budget=await count('sample')-slow;assert.ok(budget>=1&&budget<=3,'1 fps budget '+budget);
 await set('fps',12);await wait(220);
 const fast=await count('sample');await wait(1120);
 const active=await count('sample')-fast;assert.ok(active>=4&&active<=16,'12 fps budget '+active);
 await click('view','pause');await spin(async()=>(await get()).paused,'paused');
 await wait(310);const held=await count('sample');await wait(520);assert.equal(await count('sample'),held);
 await click('view','pause');await spin(async()=>!(await get()).paused,'resumed');await wait(320);
 assert.ok(await count('sample')>held);
 await click('view','close');await gone('view');assert.equal((await get()).scene,'off');
 const last=await count('frame');await wait(410);
 const docs=await main(t=>t.events.filter(x=>x.type==='frame').slice(-3));
 assert.ok(await count('frame')>last&&docs.every(d=>d.bytes===264*228*4),'No further scenic frames');
 await set('fps',8);
 console.log('PASS 4 camera views, 9 weather states, no camera/hero changes, refresh bounds',budget,active,'and pause')
}
async function petSpacing(){
 await set('mode','pet');await set('wander',false);
 await ev("S.isle.closet='2'");
 const read=()=>child('figure',`(()=>{
  const ctrl=document.querySelector('#figure nav'),message=document.getElementById('state');
  const box=el=>{const {left,right,top,bottom,width,height}=el.getBoundingClientRect();return {left,right,top,bottom,width,height}};
  const head=box(ctrl),feet=box(message),look=box(document.getElementById('look'));
  return {on:getComputedStyle(ctrl).visibility==='visible',head,feet,look,ink:message.textContent,w:innerWidth,h:innerHeight,extra:ctrl.scrollWidth-ctrl.clientWidth}
 })()`);
 for(const n of [80,100,125]){
  await set('scale',n);await cmd('pose','read');await pose('read');await wait(240);
  await child('figure',"window.dispatchEvent(new MouseEvent('contextmenu'))");await wait(180);
  const m=await read(),r=await mask(),first=m.look.top+r.y0*m.look.height/304,last=m.look.top+r.y1*m.look.height/304;
  assert.ok(m.on&&m.ink&&m.extra<2&&m.head.left>=0&&m.head.right<=m.w&&m.feet.left>=0&&m.feet.right<=m.w&&m.head.bottom<=first+.5&&m.feet.top>=last-.5,JSON.stringify({n,m,first,last}));
  await shot('figure','reading-'+n);
  await child('figure',"window.dispatchEvent(new MouseEvent('mouseleave'))");await wait(295);
  assert.equal((await read()).on,false,'command strip hidden before toast moves');
 }
 await set('scale',100);await set('wander',true);
 console.log('PASS clear controls, actor and label at all three scales')
}
async function treats(){
 await ev("closePanel();cake=2;cash=212;S.energy=80;S.mood=78;S.fullUntil=clock()+8*3600000;condition='';S.isle.closet='2';save();");
 await wait(390);
 const confirm=async()=>{
  await click('figure','cake');
  await spin(()=>child('figure',"!document.getElementById('bite').hidden"),'cake confirmation');
  await wait(330)
 };
 await confirm();assert.equal(await ev('cake'),2);
 await shot('figure','confirm');
 await click('figure','bite');await click('figure','bite');
 await spin(()=>ev("cake===1&&JSON.parse(Harbor.load()).cake===1"),'single saved cake');
 await pose('cake');await shot('figure','cake');
 assert.ok(await ev("cash===212&&fullness()>70"));
 await child('figure',"whaleBuddy.command('cake',-1)");
 await wait(150);assert.equal(await ev('cake'),1);
 await wait(4000);
 await confirm();
 await ev('cake=0;save()');await click('figure','bite');
 await wait(380);assert.equal(await ev('cake'),0);assert.equal(await ev('cash'),212);
 const confirmed=await main(t=>t.events.filter(x=>x.type==='result').map(e=>e.value));
 assert.ok(confirmed.includes('eaten')&&confirmed.includes('empty'),JSON.stringify(confirmed));
 await ev("cake=1;S.fullUntil=clock()+24*HOUR;save()");await wait(4200);
 await confirm();await click('figure','bite');await wait(350);
 assert.equal(await ev('cake'),1);assert.equal(await ev('cash'),212);
 await ev("S.fullUntil=clock()+9*HOUR;save()");
 console.log('PASS confirmation, stock revalidation, one real saved cake, no currency charge or duplicate')
}
async function timers(){
 await cmd('start',25);await pose('read');await wait(220);await shot('figure','focus');
 const f=await get();assert.equal(f.focus.total,1500000);assert.equal(await cmd('start',1),null);
 await f8();await clickPanel('tab/focus');await wait(170);
 assert.ok(await ev("!!$('deskReading')&&$('deskTime').textContent.length>3"));await shot('host','reading');
 await set('paused',true);const left=(await get()).focus.left;
 await advance(75000);await wait(360);assert.equal((await get()).focus.left,left);
 await set('paused',false);
 const d=await main(t=>Date.now());const resumed=(await get()).focus;
 assert.ok(Math.abs(resumed.end-d-left)<1200,JSON.stringify({resumed,d,left}));
 await cmd('cancel');await advance(-75000);assert.equal((await get()).focus,null);
 await ev("$('deskMinutes').value='-8'");await clickPanel('start');
 assert.equal((await get()).focus,null);assert.ok((await ev("$('deskStatus').textContent")).includes('180'));
 await ev("$('deskMinutes').value=1");await clickPanel('start');await spin(async()=>!!(await get()).focus,'1 minute');
 const completed=()=>main(t=>t.events.filter(v=>v.channel==='buddy:child'&&v.type==='result'&&v.value==='finished').length);
 await advance(61000);await spin(async()=>!(await get()).focus,'absolute finish');await wait(660);
 assert.equal(await completed(),1);
 await advance(-61000);await set('remind',false);await cmd('start',1);await advance(61000);
 await spin(async()=>!(await get()).focus,'quiet finish');await wait(400);assert.equal(await completed(),1);
 assert.deepEqual(await main(t=>t.toasts),[]);
 await advance(-61000);await set('remind',true);await set('minutes',25);await ev('closePanel()');
 console.log('PASS custom reading, absolute and held deadlines, exactly one reminder or silent')
}
async function posts(){
 await ev('save()');
 await set('delivery','bottle');await set('scene','home');
 assert.equal(await main(t=>t.tray===true),false);
 await main((_t,h)=>h.hide());
 await spin(()=>ev('window.pcBackground&&paused'),'main asleep');
 const freeze=await ev('now');await wait(1280);assert.equal(await ev('now'),freeze);
 assert.equal(await main(t=>t.pulses||0),0);
 await ev("whalePC.notice('help','未启用后台陪伴')");await wait(240);assert.ok(!(await present('post')));
 await main((_t,h)=>h.showInactive());
 await spin(()=>ev('!window.pcBackground&&!paused'),'main restored');
 await ev("$('pcWatch').click();prefs.pcQuiet=false;prefs.chatter=false;save()");
 await spin(()=>main(t=>t.tray===true),'stub tray');
 await main((_t,h)=>h.hide());
 await spin(()=>ev("window.pcBackground&&!paused&&prefs.notify"),'tray background');
 const pulse0=await main(t=>t.pulses||0),n0=await ev('now');
 await wait(2400);
 const pulses=await main(t=>(t.pulses||0))-pulse0,dt=await ev('now')-n0;
 assert.ok(pulses>=2&&pulses<=4&&dt>1100&&dt<3900,'Expected one pulse source '+JSON.stringify({pulses,dt}));
 await ev("whalePC.notice('help','PRIVATE_MESSAGE_DO_NOT_FORWARD')");
 await spin(()=>present('post'),'hidden local event');
 await click('post','open');await wait(180);
 const text=await child('post','document.body.textContent');
 assert.ok(text.includes('溟月需要你')&&!text.includes('PRIVATE_MESSAGE_DO_NOT_FORWARD'));
 await click('post','close');await gone('post');
 const reply=await ev("(()=>{const o=S.letters.replies[2]??={count:0,first:clock()};o.count++;o.last=clock();return errands[2][6]})()");
 await spin(()=>present('post'),'resident reply');
 await click('post','open');await wait(200);
 assert.equal(await child('post',"document.getElementById('line').textContent"),reply);
 assert.ok((await child('post',"document.getElementById('from').textContent")).includes('空'));
 await shot('post','reply');
 await set('delivery','normal');await gone('post');
 await ev("whalePC.notice('safe','本地确认')");
 await spin(async()=>await main(t=>t.toasts.length)===1,'ordinary notification adapter');
 assert.deepEqual(await main(t=>t.toasts),['joy']);
 await set('delivery','bottle');
 await ev("whalePC.notice('help','再次来信')");
 await spin(()=>present('post'),'second local event');
 await main((_t,h)=>h.showInactive());
 await gone('post');await spin(()=>ev('!window.pcBackground'),'return');
 await ev("whalePC.notice('help','前台不通知')");
 await wait(200);assert.ok(!(await present('post')));
 await ev("prefs.pcQuiet=true;save()");
 await advance(30000);
 await main((_t,h)=>h.hide());await spin(()=>ev('window.pcBackground'),'quiet');
 await ev("S.letters.replies[2].count++");await wait(1400);
 assert.ok(!(await present('post')));assert.equal(await main(t=>t.toasts.length),1);
 await main((_t,h)=>h.showInactive());await spin(()=>ev('!window.pcBackground'),'show main');
 await advance(-30000);await ev("prefs.pcQuiet=false;$('pcWatch').click();save()");
 assert.equal(await main(t=>t.tray),false);
 console.log('PASS main-only background pulses, opt-in tray and silence, real reply id, local bottle, restored native adapter stub and foreground clearing')
}
async function reconnect(){
 await set('mode','cabin');await set('scene','beach');await set('scale',125);await frame('view');
 const displays=(await get()).displays;
 assert.ok(displays.length);
 await cmd('screen',['view',displays[0].id]);
 await app.evaluate(({screen})=>screen.emit('display-metrics-changed'));
 await cmd('sample');await spin(()=>present('post'),'pre-lock bottle');
 await app.evaluate(({powerMonitor})=>powerMonitor.emit('lock-screen'));
 await gone('post');await wait(290);
 const before=await count('sample');
 assert.ok((await ids()).slice(1).every(v=>v.at(-1)===false));await wait(330);
 assert.equal(await count('sample'),before);
 await app.evaluate(({powerMonitor})=>powerMonitor.emit('suspend'));
 await app.evaluate(({powerMonitor})=>powerMonitor.emit('unlock-screen'));
 await wait(200);assert.equal(await count('sample'),before);
 await app.evaluate(({powerMonitor})=>powerMonitor.emit('resume'));
 await spin(async()=>await count('sample')>before,'resume scene');
 await cmd('start',25);await pose('read');await set('paused',true);await wait(300);
 const persisted=await get();assert.ok(persisted.focus.left>0);
 await ev("cash=821;cake=3;save()");
 const metrics=await main((t,h,wins)=>({model:t.model,count:wins.length,errors:t.errors,hidden:wins.every(w=>w.getOpacity()===0),bad:t.events.filter(x=>x.type==='frame'&&x.keys.some(k=>!['type','night','sky','asleep','still','pose','cake','pixels'].includes(k))).length}));
 assert.deepEqual(metrics,{model:0,count:3,errors:[],hidden:true,bad:0});
 assert.deepEqual(errors,[]);
 await stop();
 await start();await spin(async()=>(await ids()).length===3,'restored companions');
 const p=await get();
 assert.equal(p.mode,'cabin');assert.equal(p.scene,'beach');assert.equal(p.delivery,'bottle');assert.equal(p.scale,125);
 assert.equal(p.paused,true);assert.equal(p.focus.left,persisted.focus.left);assert.equal(p.focus.end,0);
 assert.equal(await ev('cash===821&&cake===3&&!prefs.notify'),true);
 assert.equal(await main(t=>t.init),0);
 await set('paused',false);await pose('read');
 await click('view','close');await gone('view');
 await click('figure','close');await gone('figure');assert.equal((await get()).focus,null);
 await stopAll();assert.equal((await get()).delivery,'normal');
 await set('mode','pet');await frame('figure');
 await main((_t,_h,wins)=>wins.find(w=>w.role==='figure').destroy());
 await gone('figure');assert.equal((await get()).mode,'off');
 await set('mode','pet');await frame('figure');await stopAll();
 await wait(340);
 assert.deepEqual(await main(t=>t.errors),[]);assert.deepEqual(errors,[]);
 assert.equal(await main(t=>t.model),0);
 console.log('PASS simulated lock / suspend / resume, cold restart, held focus, persistent preferences and inventory, release and reopen')
}
async function poseChecks(){
 assert.equal(await cmd('pose','cake'),null);assert.equal(await cmd('pose','wipe'),null);
 const before=await ev('JSON.stringify([cash,cake,hero.x,hero.y,map.id])'),rects=[];
 for(let i=0;i<4;i++){
  await ev("S.isle.closet='"+i+"'");
  for(const action of ['wave','sit','read','yawn']){
   const r=await cmd('pose',action);assert.equal(r.mode,'pet');await pose(action);
   await wait(165);
   const current=await mask();rects.push({i,action,...current});
   if(i===1)await shot('figure','raincoat-'+action)
  }
 }
 const clipped=rects.filter(r=>r.x0<2||r.x1>349||r.y0<2||r.y1>301||r.n<10000);
 fs.writeFileSync(path.join(out,'silhouettes.json'),JSON.stringify(rects,null,2));
 assert.equal(clipped.length,0,JSON.stringify(clipped));
 await set('mode','cabin');
 for(const action of ['fold','wipe','read','nap']){
  const r=await cmd('pose',action);assert.equal(r.mode,'cabin');await pose(action)
 }
 await set('mode','pet');await wait(200);
 assert.equal(await ev('JSON.stringify([cash,cake,hero.x,hero.y,map.id])'),before);
 console.log('PASS all 16 outfit/action silhouettes, house activities and protected food action')
}

