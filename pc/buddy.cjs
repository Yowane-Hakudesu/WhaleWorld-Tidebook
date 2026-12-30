'use strict';
// A presentation controller. The sole game window owns every in-world action.
// Children never get the save bridge, a URL loader, a clock pulse or game text.
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const base=path.join(__dirname,'companion');
const file=name=>pathToFileURL(path.join(base,name)).href;
const documentURL=file('index.html');
const allowed=new Set(['index.html','desk.css','desk.js','seaglass.png','cabincut.png'].map(file));
const limits={mode:['off','pet','cabin'],scene:['off','tower','farm','beach','home'],delivery:['normal','bottle'],
 fps:[1,4,8,12],scale:[80,100,125],remind:[true,false],wander:[true,false],paused:[true,false]};
const slots=['pet','cabin','view','post'];
const defaults={mode:'off',scene:'off',delivery:'normal',fps:8,scale:100,remind:true,wander:true,paused:false,minutes:25};
const poses=['walk','sit','yawn','idle','smile','read','cake','fold','wipe','sleep','worry','wave','nap','watch','rain'];
const messages=['help','safe','visitor','thought','rare'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const legal=(k,v)=>typeof k==='string'&&(k==='minutes'?int(v,1,180):Object.hasOwn(limits,k)&&limits[k].includes(v));
const point=v=>Array.isArray(v)&&v.length===2&&v.every(x=>int(x,-500000,500000));
const seatOK=p=>int(p?.id,-2147483648,4294967295)&&int(p.x,0,10000)&&int(p.y,0,10000);
function preferences(raw,now){
 let value;
 try{value=JSON.parse(raw)}catch{}
 const p={...defaults,seats:{},focus:null,finished:0};
 if(!value||value.version!==1)return p;
 for(const k of Object.keys(defaults))if(legal(k,value[k]))p[k]=value[k];
 for(const k of slots){
  const a=value.seats?.[k];
  if(seatOK(a))p.seats[k]={id:a.id,x:a.x,y:a.y}
 }
 if(p.mode==='off'&&p.scene==='off')p.paused=false;
 if(int(value.finished,1,now))p.finished=value.finished;
 const f=value.focus;
 if(p.mode!=='off'&&int(f?.total,60000,10800000)&&f.total%60000===0){
  if(p.paused&&int(f.left,1,f.total))p.focus={left:f.left,end:0,total:f.total};
  if(!p.paused&&int(f.end,1,now+f.total))p.focus={left:0,end:f.end,total:f.total}
 }
 return p
}
function sizeFor(k,p,expanded,area){
 const [w,h]=({pet:[194,186],cabin:[390,274],view:[344,222],post:expanded?[298,176]:[76,88]})[k];
 const fit=Math.min(k==='post'?1:p.scale/100,area.width/w,area.height/h);
 return {width:Math.max(1,Math.floor(w*fit)),height:Math.max(1,Math.floor(h*fit))}
}
function bounds(area,size,x,y){
 return {...size,x:clamp(Math.round(x),area.x,area.x+area.width-size.width),y:clamp(Math.round(y),area.y,area.y+area.height-size.height)}
}
function place(area,size,seat,k){
 const u=area.width-size.width,v=area.height-size.height;
 if(seat)return bounds(area,size,area.x+seat.x*u/10000,area.y+seat.y*v/10000);
 const x=k==='post'?u-12:k==='view'?u-28:u-100;
 return bounds(area,size,area.x+x,area.y+(k==='view'?22:k==='post'?v-12:v))
}
function anchor(display,r){
 const a=display.workArea;
 const unit=(ofs,n)=>clamp(Math.round(10000*ofs/Math.max(1,n)),0,10000);
 return {id:display.id,x:unit(r.x-a.x,a.width-r.width),y:unit(r.y-a.y,a.height-r.height)}
}
const authentic=(ev,w,url)=>{
 try{return !!w&&!w.isDestroyed()&&ev.sender===w.webContents&&!!ev.senderFrame&&ev.senderFrame===w.webContents.mainFrame&&ev.senderFrame.url===url}
 catch{return false}
};
const rgba=(v,w,h)=>v instanceof Uint8Array&&v.byteLength===w*h*4&&v.byteOffset===0&&v.buffer.byteLength===v.byteLength;
function createBuddy({BrowserWindow,ipcMain,screen,session,powerMonitor,db,host,page,restore,watching}){
 const key='desktopBuddy';
 let initial=null;
 try{initial=db.get(key)}catch{}
 const p=preferences(initial,Date.now()),windows=new Map(),unhooks=[],postQueue=[];
 let closed=false,connected=false,suspended=false,locked=false,issue='',timer,isolated;
 let sample=null,due=0,serial=0,prime=true,worldPaused=false,reportedAt=0,lastRender=0;
 let origin=Date.now(),direction=-1,travel=0,lockedLook='',lookUntil=0;
 let post=null,lastLetter=0,cake=null,nextBite=0;
 function listen(emitter,name,fn){emitter.on(name,fn);unhooks.push(()=>emitter.removeListener(name,fn))}
 const awake=()=>!closed&&connected&&!locked&&!suspended&&!host.isDestroyed();
 function send(target,port,obj){
  try{if(!target.isDestroyed()&&!target.webContents.isDestroyed())target.webContents.send(port,obj)}catch{}
 }
 const tell=data=>{if(!closed)send(host,'buddy:host',data)};
 function persist(){
  try{db.put(key,JSON.stringify({...p,version:1}));if(issue==='save')issue=''}
  catch{issue='save'}
 }
 const primary=()=>screen.getPrimaryDisplay();
 const display=id=>screen.getAllDisplays().find(v=>v.id===id)||primary();
 const seatKey=r=>r.role==='figure'?p.mode:r.role;
 const monitor=r=>display(p.seats[seatKey(r)]?.id);
 function state(){
  const main=primary().id,displays=screen.getAllDisplays().map(d=>({id:d.id,primary:d.id===main}));
  const screens={};
  for(const k of slots)screens[k]=display(p.seats[k]?.id).id;
  return {...Object.fromEntries(Object.keys(defaults).map(k=>[k,p[k]])),focus:p.focus,finished:p.finished,displays,screens,issue}
 }
 const visible=r=>r&&r.ready&&!r.win.isDestroyed();
 const sendChild=(r,v)=>{if(visible(r))send(r.win,'buddy:child',v)};
 function settings(r){
  // No device names, coordinates, user preferences outside this module or
  // application state other than the fields needed by the visible widget.
  return {type:'options',role:r.role,mode:p.mode,scene:p.scene,paused:p.paused,
   focus:p.focus,low:p.fps===1,wander:p.wander,expanded:!!post?.expanded,
   note:r.role==='post'?post?.kind:null}
 }
 function announce(){
  if(closed)return;
  tell({type:'state',value:state()});
  for(const r of windows.values())sendChild(r,settings(r))
 }
 function invalidated(){
  sample=null;lastRender=0;prime=true;due=0;worldPaused=false
 }
 function unpin(r){
  r.drag=null;r.hover=false;
  if(!r.win.isDestroyed()){
   r.win.setIgnoreMouseEvents(true,{forward:true});
   sendChild(r,{type:'park'})
  }
 }
 function clampWindow(r){
  if(r.win.isDestroyed())return;
  const k=seatKey(r),a=monitor(r).workArea;
  const b=place(a,sizeFor(k,p,post?.expanded,a),p.seats[k],k);
  r.win.setBounds(b);
  unpin(r)
 }
 function partition(){
  if(isolated)return isolated;
  isolated=session.fromPartition('ww-desktop-buddy');
  isolated.setPermissionCheckHandler(()=>false);
  isolated.setPermissionRequestHandler((_w,_p,done)=>done(false));
  isolated.setDevicePermissionHandler(()=>false);
  isolated.setDisplayMediaRequestHandler((_request,done)=>done({}));
  isolated.webRequest.onBeforeRequest((d,done)=>done({cancel:!allowed.has(d.url)}));
  listen(isolated,'will-download',e=>e.preventDefault());
  return isolated
 }
 function closeWindow(role){
  const r=windows.get(role);if(!r)return;
  windows.delete(role);clearTimeout(r.deadline);
  if(!r.win.isDestroyed())r.win.destroy();
  if(role==='figure'){cake=null;lockedLook='';lookUntil=0}
 }
 function retire(r,failed=false){
  if(closed||windows.get(r.role)!==r)return;
  if(r.role==='figure'){p.mode='off';p.focus=null}
  if(r.role==='view')p.scene='off';
  if(r.role==='post'){postQueue.length=0;post=null}
  if(p.mode==='off'&&p.scene==='off')p.paused=false;
  if(failed)issue='window';
  closeWindow(r.role);persist();invalidated();announce();schedule()
 }
 function create(role){
  const k=role==='figure'?p.mode:role,a=display(p.seats[k]?.id).workArea;
  const win=new BrowserWindow({
   ...place(a,sizeFor(k,p,post?.expanded,a),p.seats[k],k),
   title:'Whale World · 桌边陪伴',frame:false,transparent:true,backgroundColor:'#00000000',
   resizable:false,maximizable:false,minimizable:false,fullscreenable:false,
   hasShadow:false,roundedCorners:false,alwaysOnTop:true,skipTaskbar:true,
   focusable:false,show:false,autoHideMenuBar:true,
   webPreferences:{preload:path.join(__dirname,'buddypreload.cjs'),session:partition(),
    sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,
    devTools:false,webviewTag:false,allowRunningInsecureContent:false,disableDialogs:true}
  });
  const r={win,role,ready:false,hover:false,drag:null};
  windows.set(role,r);
  win.setMenu(null);win.setIgnoreMouseEvents(true,{forward:true});
  const c=win.webContents;
  c.setAudioMuted(true);c.setWindowOpenHandler(()=>({action:'deny'}));
  for(const e of ['will-navigate','will-redirect','will-frame-navigate','will-attach-webview'])c.on(e,evt=>evt.preventDefault());
  c.once('render-process-gone',()=>retire(r,true));
  win.once('closed',()=>retire(r));
  r.deadline=setTimeout(()=>retire(r,true),10000);
  win.loadURL(documentURL).catch(()=>retire(r,true))
 }
 function ensure(role,wanted){
  if(!wanted){closeWindow(role);return}
  if(windows.has(role))return;
  try{create(role)}catch{
   if(role==='figure'){p.mode='off';p.focus=null}
   if(role==='view')p.scene='off';
   if(role==='post')post=null;
   closeWindow(role);issue='window';persist()
  }
 }
 function sync(){
  if(!connected||closed)return;
  ensure('figure',p.mode!=='off');
  ensure('view',p.scene!=='off');
  ensure('post',!!post);
  invalidated();announce();schedule()
 }

 // Absolute deadlines survive restart and OS suspend. Pausing this display
 // holds the reading timer. It never overrides the game's sleep/notification policy.
 function finish(t,quiet=false){
  if(!p.focus||!p.focus.end||p.focus.end>t)return;
  p.finished=p.focus.end;p.focus=null;persist();announce();
  if(p.remind&&!quiet&&t-p.finished<30000){
   sendChild(windows.get('figure'),{type:'result',value:'finished'});
   tell({type:'result',value:'finished'})
  }
  invalidated()
 }
 function pause(on){
  if(on===p.paused)return;
  const t=Date.now();finish(t);
  const f=p.focus;
  if(f){
   if(on){f.left=clamp(f.end-t,1,f.total);f.end=0}
   else{f.end=t+f.left;f.left=0}
  }
  p.paused=on;
  if(on){cake=null;lookUntil=0;dropPost()}
  origin=t
 }
 function cycle(r,t){
  if(t<lookUntil)return lockedLook;
  if(p.focus)return 'read';
  const n=Math.max(0,t-origin)%60000;
  if(p.mode==='cabin'){
   return n<11000?'fold':n<19000?'wipe':n<32000?'read':n<35500?'yawn':n<51000?'nap':n<56000?'sit':'watch'
  }
  if(r?.hover||r?.drag)return 'idle';
  const b=r.win.getBounds(),a=monitor(r).workArea;
  const walk=p.wander&&p.fps!==1&&Math.abs(b.y+b.height-a.y-a.height)<=8;
  if(walk&&(n<14500||n>=33000&&n<44000))return 'walk';
  return n<17000?'idle':n<27000?'sit':n<30600?'yawn':n<47000?'read':n<51000?'wave':'sit'
 }
 function step(r,t){
  const prev=lastRender;lastRender=t;
  if(!prev||r.hover||r.drag)return;
  const b=r.win.getBounds(),a=monitor(r).workArea;
  const span=clamp(t-prev,0,350);
  const x=clamp(b.x+Math.round(direction*span*.041*p.scale/100),a.x,a.x+a.width-b.width);
  if(x!==b.x)r.win.setPosition(x,b.y,false);
  travel+=Math.abs(x-b.x);
  if(x<=a.x)direction=1;
  if(x>=a.x+a.width-b.width)direction=-1
 }
 function poll(t){
  const f=windows.get('figure'),v=windows.get('view');
  const mode=visible(f)?p.mode:'off',scene=visible(v)?p.scene:'off';
  if(mode==='off'&&scene==='off')return;
  if(sample&&t-sample.at<2500&&t>=sample.at)return;
  if(sample){
   if(issue!=='source'){issue='source';announce()}
   sample=null
  }
  if(t<due&&due-t<=1500||p.paused&&!prime)return;
  const pose=mode==='off'?'idle':cycle(f,t);
  const fps=(worldPaused||p.paused)?1:p.fps;
  const phase=pose==='walk'?Math.floor(travel/6*100/p.scale)%4:0;
  const ticket=++serial;
  sample={ticket,at:t,mode,scene,pose};
  due=t+Math.ceil(1000/fps);
  tell({type:'sample',ticket,mode,scene,pose,phase,right:direction>0,reading:!!p.focus,prime})
 }
 function receive(e,id,value){
  if(!awake()||!authentic(e,host,page)||!sample||sample.ticket!==id)return;
  const t=Date.now(),x=sample;sample=null;
  if(t-x.at>2500||t<x.at-2000)return;
  const ok=value&&int(value.sky,0,8)&&typeof value.night==='boolean'&&typeof value.asleep==='boolean'&&
   typeof value.cake==='boolean'&&poses.includes(value.pose)&&typeof value.still==='boolean';
  const skip=ok&&value.still&&value.asleep&&!prime;
  if(!ok||!skip&&x.mode!=='off'&&!rgba(value.figure,264,228)||!skip&&x.scene!=='off'&&!rgba(value.view,240,136)){
   if(issue!=='source'){issue='source';announce()}
   return
  }
  if(issue==='source'){issue='';announce()}
  prime=false;worldPaused=value.asleep;
  const f=windows.get('figure'),v=windows.get('view');
  const frame={type:'frame',night:value.night,sky:value.sky,asleep:value.asleep,still:skip};
  if(x.mode!=='off'&&visible(f)){
   if(!skip&&!worldPaused&&!p.paused&&value.pose==='walk'&&x.pose==='walk'&&x.mode==='pet')step(f,t);
   else lastRender=0;
   sendChild(f,{...frame,pose:value.pose,cake:value.cake,pixels:skip?null:value.figure})
  }
  if(x.scene!=='off'&&visible(v))sendChild(v,{...frame,pixels:skip?null:value.view})
 }
 function pump(){
  timer=undefined;if(!awake())return;
  const t=Date.now();
  finish(t);
  if(post&&t>=post.expires)advance();
  if(cake&&t>=cake.until){
   if(cake.sent)sendChild(windows.get('figure'),{type:'result',value:'timeout'});
   cake=null
  }
  for(const r of windows.values())if(r.drag&&t-r.drag.at>12000)finishDrag(r);
  if(p.focus&&Math.abs(t-reportedAt)>=900){
   reportedAt=t;
   const value={type:'remaining',ms:p.focus.left||clamp(p.focus.end-t,0,p.focus.total)};
   sendChild(windows.get('figure'),value);tell(value)
  }
  poll(t);schedule()
 }
 function schedule(immediate=false){
  if(timer){clearTimeout(timer);timer=undefined}
  if(!awake()||!windows.size)return;
  const live=visible(windows.get('figure'))||visible(windows.get('view'));
  const t=Date.now();
  let wait=1000;
  if(live&&(!p.paused||prime)){
   wait=sample?Math.min(1000,Math.max(18,due-t)):Math.min(1000,Math.max(0,due-t));
   if(sample&&t>due+40)wait=160
  }else if(!post&&!cake&&![...windows.values()].some(r=>r.drag))return;
  if(p.focus?.end)wait=Math.min(wait,Math.max(0,p.focus.end-t));
  if(post)wait=Math.min(wait,Math.max(0,post.expires-t));
  timer=setTimeout(pump,immediate?0:wait)
 }
 function change(k,v){
  if(!legal(k,v))return false;
  if(p[k]===v)return true;
  if(k==='paused'&&v&&p.mode==='off'&&p.scene==='off')return false;
  if(k==='paused')pause(v);else p[k]=v;
  if(p.mode==='off'&&p.scene==='off')p.paused=false;
  if(k==='delivery'&&v==='normal')dropPost();
  if(k==='mode'){
   if(v==='off')p.focus=null;
   if(v!=='off'&&issue==='window')issue='';
   origin=Date.now();lookUntil=0;cake=null
  }
  if(k==='mode'||k==='scale'){
   for(const r of windows.values())if((k==='scale'&&r.role!=='post')||(r.role==='figure'&&v!=='off'))clampWindow(r)
  }
  if(k==='scene'&&v!=='off'&&issue==='window')issue='';
  if(k==='wander'&&v)edge();
  persist();sync();return true
 }
 function edge(){
  const f=windows.get('figure');if(!f||p.mode!=='pet')return;
  const a=monitor(f),s=anchor(a,f.win.getBounds());s.y=10000;
  p.seats.pet=s;p.wander=true;origin=Date.now();
  if(lockedLook!=='cake')lookUntil=0;
  clampWindow(f)
 }
 function selectMonitor(value){
  if(!Array.isArray(value)||value.length!==2)return false;
  const [k,id]=value;
  if(!slots.includes(k)||!screen.getAllDisplays().some(d=>d.id===id))return false;
  const seat=p.seats[k];p.seats[k]={id,x:seat?.x??(k==='post'||k==='view'?9800:8500),y:seat?.y??(k==='view'?200:10000)};
  for(const r of windows.values())if(seatKey(r)===k)clampWindow(r);
  persist();announce();return true
 }
 function move(r,k,v){
  if(k==='up'){finishDrag(r);return}
  if(!point(v))return;
  const t=Date.now(),[x,y]=v;
  if(k==='down'){
   const b=r.win.getBounds();
   r.drag={at:t,dx:clamp((x-b.x)/b.width,0,1),dy:clamp((y-b.y)/b.height,0,1)};
   schedule();return
  }
  if(!r.drag)return;
  r.drag.at=t;
  const display=screen.getDisplayNearestPoint({x,y}),area=display.workArea;
  const size=sizeFor(seatKey(r),p,post?.expanded,area);
  r.win.setBounds(bounds(area,size,x-r.drag.dx*size.width,y-r.drag.dy*size.height));
  r.drag.moved=true
 }
 function finishDrag(r){
  if(!r.drag)return;
  const moved=r.drag.moved;r.drag=null;
  if(!moved||r.win.isDestroyed())return;
  const b=r.win.getBounds(),d=screen.getDisplayMatching(b);
  p.seats[seatKey(r)]=anchor(d,b);persist();announce();schedule()
 }

 // Only a public event id crosses to the corner bottle. Never pass the
 // free-form notice line, a diary entry, a chat transcript or the mail log.
 function present(kind){
  post={kind,expanded:false,expires:Date.now()+75000};
  ensure('post',true);
  const r=windows.get('post');
  if(!r)return false;
  clampWindow(r);sendChild(r,settings(r));schedule();return true
 }
 function placeNote(kind){
  if(!awake()||p.paused)return false;
  if(!post||kind==='sample'||post.kind==='sample')return present(kind);
  if(kind==='help'&&post.kind!=='help'&&!post.expanded){
   postQueue.unshift(post.kind);postQueue.length=Math.min(postQueue.length,3);return present(kind)
  }
  if(post.kind!==kind&&!postQueue.includes(kind)){
   if(postQueue.length>=3)postQueue.shift();
   postQueue.push(kind)
  }
  return true
 }
 function ordinary(kind){
  if(p.delivery!=='bottle'||!messages.includes(kind)||!watching())return false;
  if(p.paused||locked||suspended)return true;
  return placeNote(kind)
 }
 function letter(i){
  if(p.delivery!=='bottle'||!watching()||!int(i,0,7)||Date.now()-lastLetter<15000)return false;
  if(!placeNote(i))return false;
  lastLetter=Date.now();return true
 }
 function expand(){
  if(!post)return;
  post.expanded=!post.expanded;post.expires=Date.now()+(post.expanded?150000:75000);
  const r=windows.get('post');if(r){clampWindow(r);sendChild(r,settings(r))}
 }
 function dropPost(){
  if(closed)return;
  post=null;postQueue.length=0;closeWindow('post');schedule()
 }
 function advance(){
  if(postQueue.length&&watching()&&p.delivery==='bottle')present(postQueue.shift());
  else dropPost()
 }
 function bite(r,confirmation){
  const t=Date.now();
  if(p.mode==='off'||p.paused||p.focus||t<nextBite||cake?.sent)return;
  if(confirmation===undefined){
   cake={ticket:++serial,at:t,until:t+4800,sent:false};
   sendChild(r,{type:'confirm',ticket:cake.ticket});return
  }
  if(!cake||cake.ticket!==confirmation||t<cake.at+250||t>=cake.until)return;
  nextBite=t+4000;cake.sent=true;cake.until=t+2600;
  tell({type:'cake',ticket:cake.ticket,at:t})
 }
 function biteResult(e,ticket,reason){
  if(!awake()||!authentic(e,host,page)||!cake?.sent||ticket!==cake.ticket)return;
  cake=null;
  if(!['eaten','empty','full','busy','asleep'].includes(reason))return;
  if(reason==='eaten'){lockedLook='cake';lookUntil=Date.now()+3650;invalidated()}
  sendChild(windows.get('figure'),{type:'result',value:reason});schedule()
 }
 function perform(pose){
  if(p.mode==='off'||p.paused||p.focus||cake?.sent||lockedLook==='cake'&&Date.now()<lookUntil)return false;
  const valid=p.mode==='pet'?['sit','yawn','wave','read']:['fold','wipe','read','nap'];
  if(!valid.includes(pose))return false;
  lockedLook=pose;lookUntil=Date.now()+(pose==='wave'?2450:9400);
  invalidated();schedule();return true
 }
 function control(e,k,v){
  if(closed||!connected)return;
  const r=[...windows.values()].find(o=>authentic(e,o.win,documentURL));
  if(!r)return;
  if(k==='ready'&&!r.ready){
   r.ready=true;clearTimeout(r.deadline);
   sendChild(r,settings(r));
   if(awake())r.win.showInactive();
   if(r.role!=='post')invalidated();
   schedule();return
  }
  if(!r.ready||!awake())return;
  if(k==='hover'&&typeof v==='boolean'){
   if(!v&&r.drag)return;
   r.hover=v;
   r.win.setIgnoreMouseEvents(!v,v?{}:{forward:true});return
  }
  if(k==='down'||k==='move'||k==='up'){move(r,k,v);return}
  if(k==='back'){dropPost();restore();return}
  if(k==='close'){
   if(r.role==='post')advance();
   else change(r.role==='figure'?'mode':'scene','off');
   return
  }
  if(r.role==='post'){if(k==='open')expand();return}
  if(k==='pause'){change('paused',!p.paused);return}
  if(r.role==='view'){
   const scenes=limits.scene.slice(1);
   if(k==='next')change('scene',scenes[(scenes.indexOf(p.scene)+1)%scenes.length]);
   return
  }
  if(k==='switch'){change('mode',p.mode==='pet'?'cabin':'pet');return}
  if(k==='edge'&&p.mode==='pet'){edge();persist();sync();return}
  if(k==='cake'){bite(r,v);return}
  if(k==='wave')perform(p.mode==='pet'?'wave':'read')
 }
 function command(e,k,v){
  if(closed||!authentic(e,host,page))return null;
  if(k==='connect'){
   if(!connected){connected=true;finish(Date.now(),true);sync()}
   return state()
  }
  if(!connected)return null;
  if(k==='get')return state();
  if(!awake())return null;
  if(k==='letter')return letter(v);
  if(k==='pose')return perform(v)?state():null;
  if(k==='sample')return placeNote('sample')?state():null;
  if(k==='set')return Array.isArray(v)&&v.length===2&&change(v[0],v[1])?state():null;
  if(k==='screen')return selectMonitor(v)?state():null;
  if(k==='edge'){if(p.mode!=='pet')return null;edge()}
  else if(k==='start'){
   if(p.focus||p.paused||p.mode==='off'||!legal('minutes',v)||cake?.sent)return null;
   const total=v*60000;
   p.minutes=v;p.focus={total,end:Date.now()+total,left:0};p.finished=0;
   lookUntil=0;cake=null;reportedAt=0
  }
  else if(k==='cancel'){p.focus=null;p.finished=0}
  else if(k==='stop'){
   p.mode='off';p.scene='off';p.focus=null;p.paused=false;p.delivery='normal';dropPost()
  }
  else if(k==='reset'){
   p.seats={};
   for(const r of windows.values())clampWindow(r)
  }
  else return null;
  persist();sync();return state()
 }
 function displays(){
  if(!connected||closed)return;
  for(const r of windows.values())clampWindow(r);
  announce()
 }
 function sleep(){
  if(closed)return;
  invalidated();cake=null;dropPost();
  for(const r of windows.values()){
   unpin(r);
   if(!r.win.isDestroyed())r.win.hide()
  }
  schedule()
 }
 function wake(){
  if(!awake())return;
  finish(Date.now(),true);
  for(const r of windows.values())if(visible(r))r.win.showInactive();
  invalidated();announce();schedule()
 }
 function disconnect(){
  connected=false;sample=null;
  post=null;postQueue.length=0;
  for(const role of [...windows.keys()])closeWindow(role);
  clearTimeout(timer);timer=undefined
 }
 function destroy(){
  if(closed)return;
  closed=true;disconnect();
  ipcMain.removeHandler('buddy:command');
  for(const off of unhooks.splice(0))off();
  if(isolated)isolated.webRequest.onBeforeRequest(null)
 }
 ipcMain.handle('buddy:command',command);
 listen(ipcMain,'buddy:frame',receive);
 listen(ipcMain,'buddy:bite',biteResult);
 listen(ipcMain,'buddy:control',control);
 for(const e of ['display-added','display-removed','display-metrics-changed'])listen(screen,e,displays);
 listen(powerMonitor,'suspend',()=>{suspended=true;sleep()});
 listen(powerMonitor,'resume',()=>{suspended=false;wake()});
 listen(powerMonitor,'lock-screen',()=>{locked=true;sleep()});
 listen(powerMonitor,'unlock-screen',()=>{locked=false;wake()});
 listen(host.webContents,'render-process-gone',disconnect);
 listen(host.webContents,'did-start-navigation',(_e,_url,inPlace,main)=>{if(main&&!inPlace)disconnect()});
 listen(host,'closed',destroy);
 return {post:ordinary,clear:dropPost,destroy}
}
module.exports={createBuddy,preferences,sizeFor,bounds,place,anchor,authentic};
