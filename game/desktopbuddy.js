// Desktop rendering is pulled by one outstanding native ticket. Neither child
// runs the simulation, moves the game camera, updates time or starts a model.
if(window.whalePC?.buddy)(()=>{
 'use strict';
 const pc=window.whalePC,api=pc.buddy;
 let state=null,tab='desk',ticket=0,lastBite=0,lastPose='',bodyLayer,viewLayer,minutesDraft;
 const plane=(w,h)=>{
  const el=document.createElement('canvas');el.width=w;el.height=h;
  return el.getContext('2d',{willReadFrequently:true})
 };
 const pixels=c=>new Uint8Array(c.getImageData(0,0,c.canvas.width,c.canvas.height).data.buffer);
 const stopped=()=>paused||!!$('boarding')||!prefs.notify&&(document.hidden||window.pcBackground);
 const needHelp=()=>!!(condition==='ghost'||condition==='faint'||condition==='hurt'||S.danger||S.swim);
 function figureFor(q){
  const c=bodyLayer??=plane(264,228),i=dressIndex(),key=fabrics[i]?.[0]||'mini';
  const x=88,y=146,h=129;
  let pose=needHelp()?'worry':q.reading?'read':resting?.o?.id==='bed'?'sleep':
   stopped()?'nap':q.pose;
  if(pose==='idle'&&S.energy<14)pose='yawn';
  if(pose==='watch'&&wetSky())pose='rain';
  c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,176,152);
  c.save();c.imageSmoothingEnabled=true;
  let drawn=false;
  try{
   if(pose==='worry'){
    const faint=condition==='faint';
    const r=condition==='ghost'?{key:'wisp',n:0,h:110,lift:6}:
     {key:faint?'firstaid':'feelings',n:i*4+(faint?0:3),h:faint?85:114,lift:0};
    drawn=drawFrame(c,r,x,y)
   }else if(pose==='sleep'||pose==='nap'){
    const [img,sx,sy,side]=bedFrame('left');
    if(img.naturalWidth){
     c.save();c.translate(x,q.mode==='cabin'?86:96);c.rotate(-Math.PI/2);
     c.drawImage(img,sx,sy,side,side,-76,-76,152,152);c.restore();drawn=true
    }
   }else if(pose==='walk'||pose==='idle'){
    if(art(key).naturalWidth){
     const walking=pose==='walk';
     renderOutfit({key,n:walking?8+q.phase:0,h,flip:walking&&q.right,lift:0,style:'desk'},x,y,c);
     drawn=true
    }
   }else{
    const name=({read:Math.floor(now/1500)%4===3?'pageturn':'readbook',sit:Math.floor(now/710)%2?'kickleft':'kickright',
     yawn:'slowyawn',cake:'shortcake',fold:'fold',wipe:'wipe',wave:'wave',watch:'think',rain:'mug',smile:'smile'})[pose];
    if(name)drawn=livingSprite(c,name,i,x+(pose==='wipe'?5:-5),y,pose==='sit'?Math.round(.82*h):h,pose==='wipe')
   }
   if(!drawn){
    // Stay in the selected outfit while the requested sheet decodes. A load
    // guard below requests another frame even if the town is currently asleep.
    drawFrame(c,{key,n:0,h,lift:0},x,y);pose='idle'
   }
  }finally{c.restore()}
  return {pose,figure:pixels(c),ready:drawn}
 }
 // Fixed compositions from the town's own backing canvas. Omit HUDs,
 // dialogue, labels, player marks and every other window or desktop surface.
 const scenes={tower:[17.5,3.6,1],farm:[22.65,57.2,.48],beach:[17.5,30.6,.85],home:[14.5,14,.92]};
 const scenery=new Set(['home','shop','tree','tower','farm','barn','mill','lamp','shell','rock','bench','dockpost','fountain','jetty','stall','board']);
 function scenic(name,n){
  const c=viewLayer??=plane(240,136),[a,b,z]=scenes[name];
  const left=Math.round(a*T-120/z),top=Math.round(b*V-68/z);
  // Drawing helpers use a single scratch target. No asynchronous code is
  // allowed between swapping and restoring it.
  const prev={ctx,waterDark,waterRain,waterStorm,ripples};
  c.save();
  try{
   ctx=c;c.imageSmoothingEnabled=false;
   p(0,0,240,136,'#56b8c9');c.scale(z,z);c.translate(-left,-top);
   c.drawImage(town.bg,0,0);
   beginWaterEffects();
   for(let j=Math.floor(top/V);j<=(top+136/z)/V;j++){
    for(let i=Math.floor(left/T);i<=(left+240/z)/T;i++){
     const block=cell(town,i,j);
     if(block&&block.kind!=='sea'&&block.kind!=='pond')continue;
     const r=seed(i,j,4),k=Math.sin(now/780+r*17);
     skyWater(i,j,r,k);
     if(k>.2)p(i*T+Math.floor(k*3),j*V+5,Math.round(k*5),1,'#b0e2dc')
    }
   }
   endWaterEffects();
   const props=town.things.concat(wildActors).filter(o=>(o.type==='wild'||scenery.has(o.type))&&
    o.cx*T>=left-66&&o.cx*T<left+240/z+68&&o.fy*V>=top-30&&o.fy*V<top+136/z+125)
    .sort((a,b)=>(a.type==='farm'?-1:a.fy)-(b.type==='farm'?-1:b.fy));
   for(const o of props){
    const x=Math.round((o.cx+.5)*T),y=Math.round((o.fy+.84)*V),k=o.type;
    if(['home','shop','tree','tower','farm','barn'].includes(k))drawProp(o,x,y);
    else if(k==='fountain')fountain(x,y);
    else if(k==='wild')paintWild(o,x,y);
    else special(o,x,y)
   }
   const dark=skyDark();
   if(dark)p(left,top,240/z+1,136/z+1,'#0a205675');
   for(const o of props){
    const x=Math.round((o.cx+.5)*T),y=Math.round((o.fy+.84)*V);
    if(dark&&o.type==='lamp')lightPool(x,y-25,31,'#ffe591c9');
    if(o.type==='tower'&&(dark||mistSky()||stormSky()))lightPool(x,y-77,20,'#ffdf87dc');
    if(dark&&['home','barn','shop'].includes(o.type))for(const d of [-25,24])lightPool(x+d,y-19,16,'#ffd482bd')
   }
   c.setTransform(1,0,0,1,0,0);
   if(n===6)skyLights(240,136);
   if(n===8||mistSky()){
    p(0,0,240,136,n===8?'#d3667357':n===5?'#dae7f484':'#e1f5ff3b');
    for(let j=0;j<6;j++){
     c.save();c.translate((now/71+j*103)%440-105,seed(j,9)*135);c.scale(1,.14);
     const fog=c.createRadialGradient(0,0,0,0,0,109);
     fog.addColorStop(0,n===8?'#ffaf8978':'#e3f5fb72');fog.addColorStop(1,n===8?'#ffaf8900':'#e3f5fb00');
     c.fillStyle=fog;c.fillRect(-109,-109,218,218);c.restore()
    }
   }
   if(wetSky()){
    const storm=stormSky();p(0,0,240,136,n===7?'#0e173578':storm?'#182e574d':'#31587526');
    c.strokeStyle='#f4fcff9e';c.beginPath();c.lineWidth=.75;
    for(let j=0;j<(storm?88:44);j++){
     const t=now*(.74+seed(j,3)*.44),x=(j*49+t*(storm?.08:.015))%257-8,y=(j*23+t*.13)%151-12;
     c.moveTo(x,y);c.lineTo(x+(storm?4:1),y+(storm?9:5))
    }
    c.stroke()
   }
   if(n===3||stormSky())for(let i=0;i<18;i++){
    const x=(now/13+i*73)%250-10,y=seed(i,11)*136+Math.sin(now/350)*8;
    p(x,y,3,1,i%3?'#edfceba2':'#7baa61bb')
   }
   return pixels(c)
  }finally{
   ctx=prev.ctx;waterDark=prev.waterDark;waterRain=prev.waterRain;waterStorm=prev.waterStorm;ripples=prev.ripples;c.restore()
  }
 }
 function sample(q){
  if(!Number.isSafeInteger(q.ticket)||q.ticket<=ticket||!state)return;
  ticket=q.ticket;
  const asleep=!!stopped();
  const v={sky:Math.max(0,skies.findIndex(a=>a[0]===weather)),night:!!night,asleep,cake:cake>0,pose:'idle',still:false};
  // A stale request cannot turn a disabled camera back on.
  if(q.scene!=='off'&&(!Object.hasOwn(scenes,q.scene)||state.scene!==q.scene))return;
  if(q.mode!=='off'&&state.mode!==q.mode)return;
  try{
   if(!q.prime&&asleep&&lastPose){v.still=true;v.pose=lastPose;return api.frame(q.ticket,v)}
   if(q.mode!=='off'){
    const {pose,figure,ready}=figureFor(q);v.pose=pose;v.figure=figure;lastPose=ready?pose:''
   }else lastPose='idle';
   if(q.scene!=='off')v.view=scenic(q.scene,v.sky);
   api.frame(q.ticket,v)
  }catch{
   // Do not serialize exception text or arbitrary game data across the bridge.
   api.frame(q.ticket,null)
  }
 }
 function consent(q){
  if(!Number.isSafeInteger(q.ticket)||q.ticket<=lastBite)return;
  lastBite=q.ticket;
  let answer='busy';
  if(stopped())answer='asleep';
  else if(state&&state.mode!=='off'&&!state.paused&&!state.focus&&Math.abs(Date.now()-q.at)<2400&&
    !needHelp()&&!healthState()&&!resting&&!lift&&!flight&&!fishing&&!dash&&!stunned()&&
    (sheet.hidden||sheet.dataset.open==='desktopBuddy')){
   if(!Number.isInteger(cake)||cake<1)answer='empty';
   else if(fullness()>=99)answer='full';
   else{
    cake--;nourish(55,'cake');checkCare(false);log('在桌边吃了一块海莓蛋糕。');
    refreshHud();save();answer='eaten'
   }
  }
  api.bite(q.ticket,answer)
 }
 // Existing main-process pulses deliver letters. Only the fixed template
 // number is sent; the names and text live in the isolated local document.
 const counts=()=>errands.slice(0,8).map((_,i)=>S.letters?.replies?.[i]?.count||0);
 let previous=counts();
 pc.on('background',()=>{previous=counts();lastPose=''});
 pc.on('pulse',()=>{
  const old=previous;previous=counts();
  if(!prefs.notify||prefs.pcQuiet||!window.pcBackground||paused||state?.delivery!=='bottle')return;
  const i=previous.findIndex((n,i)=>n>old[i]);
  if(i>=0)api.command('letter',i).catch(()=>{})
 });
 const open=()=>!sheet.hidden&&sheet.dataset.open==='desktopBuddy';
 const clockText=ms=>String(Math.floor(Math.ceil(ms/1000)/60)).padStart(2,'0')+' : '+String(Math.ceil(ms/1000)%60).padStart(2,'0');
 const toggle=document.createElement('button');toggle.id='deskToggle';
 toggle.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 14c3 0 6-2 7-5s3-4 6-4c3 0 5 2 5 5 0 6-5 9-11 9-3 0-5-1-7-5ZM5 14C2 13 2 9 2 9s4 0 5 3M16 10h.2M10 4l-1-2M13 3V1"/></svg><span>桌边陪伴</span>';
 toggle.title='桌边陪伴（F8）';toggle.setAttribute('aria-label',toggle.title);
 $('pcTitle').insertBefore(toggle,$('pcWatch')||$('sideToggle'));
 const tabs={desk:'桌边',focus:'专注',view:'天气窗',post:'来信'};
 const scenesLabel={off:'关窗',tower:'灯塔',farm:'牧场',beach:'海滩',home:'小屋'};
 const poseName={off:'未开启',pet:'透明桌宠',cabin:'像素小屋'};
 const button=(cmd,label,on=false,disabled=false)=>
  '<button type="button" data-desk="'+cmd+'" class="deskChoice'+(on?' active':'')+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 const row=(...buttons)=>'<div class="deskChoices">'+buttons.join('')+'</div>';
 function choices(k,pairs){
  return row(...pairs.map(([id,name])=>button(k+'/'+id,name,state[k]===id)))
 }
 const field=(title,html)=>'<section class="deskField"><h3>'+title+'</h3>'+html+'</section>';
 const note=t=>'<p class="deskNote">'+t+'</p>';
 function displays(k){
  const sel=state.screens[k];
  if(state.displays.length===1)return note('拖动窗口可以调整位置，接入第二块屏幕后还能直接选屏。');
  return '<div class="deskLine"><label for="deskScreen">放在哪块屏幕</label><select id="deskScreen" data-screen="'+k+'">'+
   state.displays.map((d,i)=>'<option value="'+d.id+'"'+(d.id===sel?' selected':'')+'>屏幕 '+(i+1)+(d.primary?' · 主屏':'')+'</option>').join('')+'</select></div>'
 }
 function scaleChoices(){
  return field('窗口大小',choices('scale',[[80,'小'],[100,'中'],[125,'大']]))+
   field('桌宠与天气窗帧率',choices('fps',[[1,'省电'],[4,'4 帧'],[8,'8 帧'],[12,'12 帧']])+
    note(state.fps===1?'省电时每秒刷新一次，溟月会停在原地。':'这里只调节桌边画面，主游戏保持原有帧率。'))
 }
 function desktopCard(){
  const p=state;
  let html=field('陪在身边',choices('mode',[['off','收起'],['pet','透明桌宠'],['cabin','像素小屋']])+
   note(p.mode==='cabin'?'小屋里，她会叠被、擦窗、看书和小睡。海窗跟着小镇的天气变换。':
    p.mode==='pet'?'拖动她换位置，双击返回游戏。鼠标停在她身上，可以回屋或请她吃蛋糕。':'选一扇透明窗口，让溟月留在桌边。衣装、天气和背包都来自这座小镇。'));
  if(p.mode!=='off'){
   if(p.mode==='pet')html+=row(button('wander','贴边漫步'+(p.wander?' · 开':' · 关'),p.wander),button('edge','回到屏幕下沿'))+
    note('把她拖高一点，就能留在原地。想让她在最小化后继续散步，可以开启后台陪伴。');
   const poses=p.mode==='pet'?{sit:'坐坐',yawn:'哈欠',wave:'招手',read:'读书'}:{fold:'叠被',wipe:'擦窗',read:'读书',nap:'小睡'};
   html+=field('桌边动作',row(...Object.entries(poses).map(([id,text])=>button('pose/'+id,text,false,p.paused||!!p.focus)))+
    note('动作只在桌边展示，睡着或需要照料时会以她在小镇的状态为准。'));
   html+=displays(p.mode)+note('喂食前会再次确认。只会吃背包里已有的 1 块海莓蛋糕。')
  }
  return html+scaleChoices()
 }
 function focusCard(){
  const p=state,f=p.focus;
  if(f){
   const ms=f.left||Math.max(0,f.end-Date.now());
   return '<section class="deskTimer"><small>'+(p.paused?'书签留在这一页':'溟月正在陪你读书')+'</small>'+
    '<strong id="deskTime">'+clockText(ms)+'</strong><progress id="deskReading" max="'+f.total+'" value="'+(f.total-ms)+'"></progress><small>本次 '+f.total/60000+' 分钟</small></section>'+
    row(button('paused',p.paused?'继续专注':'暂停专注',true),button('cancel','结束本次'))+remindChoice()+
    note('暂停会同时定格桌边画面。计时按实际时间计算，退出后继续，再打开时不会补发提醒。')
  }
  return (p.finished?'<p class="deskSuccess">上次陪读已完成。起身走两步，喝点水吧。</p>':'')+
   field('这次一起读多久',row(...[15,25,45,60].map(n=>button('preset/'+n,n+' 分',n===p.minutes)))+
    '<div class="deskLine"><label for="deskMinutes">自定分钟数</label><input id="deskMinutes" type="number" min="1" max="180" step="1" value="'+esc(minutesDraft??p.minutes)+'" required></div>'+
    note('可以设置 1 至 180 分钟。溟月会拿出航海日记，陪你安静读一会。'))+remindChoice()+
   row(p.mode==='off'?button('mode/pet','先请溟月来桌边',true):p.paused?button('paused','继续桌边显示',true):button('start','开始陪读',true))+
   note('陪读不改变小镇时间，也不会消耗体力或额外发放奖励。')
 }
 function remindChoice(){
  return field('到点提醒',row(button('remind',state.remind?'桌边文字提示 · 开':'仅结束计时',state.remind))+
   note('只显示一条短提示，不播放声音，不弹出系统通知。'))
 }
 function viewCard(){
  const p=state;
  return field('打开观景窗',choices('scene',Object.entries(scenesLabel))+
   note('选好机位后，天气窗只绘制游戏里的街景、海岸与天空。不会读取桌面、对话和其他窗口。'))+
   (p.scene==='off'?'':displays('view')+note('拖动观景窗可以跨屏，双击返回小镇。窗口内的「换景」可以轮换四处风景。'))+
   scaleChoices()
 }
 function postCard(){
  const p=state;
  return field('桌面提醒方式',choices('delivery',[['normal','Windows 通知'],['bottle','桌角漂流瓶']])+
   note('漂流瓶只送来本地事件提示和街坊跑腿回信。点小瓶展开信纸，双击信纸回到小镇。'))+
   field('收信条件',row(button('watch',prefs.notify?'后台陪伴 · 开':'后台陪伴 · 关',prefs.notify),button('mute',prefs.pcQuiet?'已静音':'接收提醒',!prefs.pcQuiet))+
    note(!prefs.notify?'后台陪伴已关闭。可先试寄，打开后台陪伴后，最小化到托盘才会收到新信。':
     prefs.pcQuiet?'静音期间不会寄出提醒。':'最小化游戏后接收新信。返回前台会自动收好瓶子。'))+
   field('漂流瓶位置',displays('post')+row(button('sample','试寄一封漂流瓶',false,p.paused))+
    note('试寄只在本机显示样信。超过一段时间会自行收起，不影响小镇里的信件。'))
 }
 function paintPreview(){
  const canvas=$('deskHero');
  if(!canvas)return;
  const i=dressIndex(),k=tab==='focus'?'write':tab==='post'?'wave':tab==='view'?'think':'kickleft';
  const image=livingImage(livingIndex[k].key);
  const draw=()=>{
   if(!canvas.isConnected)return;
   const c=canvas.getContext('2d');c.clearRect(0,0,176,154);
   if(!livingSprite(c,k,i,84,148,k==='kickleft'?105:132))drawFrame(c,{key:fabrics[i][0],n:0,h:129,lift:0},84,149)
  };
  draw();if(!image.complete)image.addEventListener('load',draw,{once:true})
 }
 function drawPanel(reset=false){
  if(!state)return;
  const keep=!reset&&open()?sheet.scrollTop:0;
  const p=state;
  const running=p.mode!=='off'||p.scene!=='off';
  const subtitle=p.paused?'桌边已暂停':p.focus?'专注陪读中':running?
   [p.mode==='off'?'':poseName[p.mode],p.scene==='off'?'':scenesLabel[p.scene]+'天气窗'].filter(Boolean).join(' · '):'桌边安静';
  const issue=({save:'桌边偏好暂时无法保存。',source:'还没取到小镇画面，会继续尝试。',window:'伴随窗口加载失败，请重新打开。'})[p.issue];
  openPanel('桌边陪伴',
   '<div class="deskPanel"><div class="deskBanner"><canvas id="deskHero" width="176" height="154" aria-label="溟月"></canvas><div><b>'+subtitle+'</b><small>'+
   (prefs.notify?'最小化后小镇继续生活':'最小化后小镇休息')+'</small><button type="button" data-desk="watch">'+(prefs.notify?'关闭后台陪伴':'开启后台陪伴')+'</button></div></div>'+
   '<div class="deskTabs">'+Object.entries(tabs).map(([id,label])=>button('tab/'+id,label,tab===id)).join('')+'</div>'+
   '<div id="deskStatus" role="status">'+(issue||'')+'</div>'+
   ({desk:desktopCard,view:viewCard,focus:focusCard,post:postCard})[tab]()+
   '<div class="deskFoot">'+
   (running&&tab!=='focus'?row(button('paused',p.paused?'继续桌边显示':'暂停桌边显示'),button('reset','重置位置')):'')+
   (running||p.delivery==='bottle'?row(button('stop','关闭桌边功能并恢复普通通知')):'')+
   note('后台陪伴单独设置。关闭桌边功能也会结束本次专注。')+
   '</div></div>','desktopBuddy');
  sheet.scrollTop=keep;paintPreview()
 }
 function reflect(value){
  if(!value||!Array.isArray(value.displays))return;
  const changed=JSON.stringify(value)!==JSON.stringify(state);
  state=value;
  if(state.mode==='off'){bodyLayer=null;lastPose=''}
  if(state.scene==='off')viewLayer=null;
  toggle.classList.toggle('picked',state.mode!=='off'||state.scene!=='off'||state.delivery==='bottle');
  if(changed&&open())drawPanel()
 }

 function warn(text){
  if(open()&&$('deskStatus'))$('deskStatus').textContent=text;
  else if(!document.hidden)show(text)
 }
 async function request(k,v){
  try{
   const incoming=await api.command(k,v);
   if(incoming){reflect(incoming);return true}
  }catch{}
  warn('这次调整没有生效，请在游戏窗口里重试。');return false
 }
 function panel(){
  if($('boarding')||document.hidden)return;
  if(state)drawPanel(true);
  else request('connect').then(ok=>{if(ok&&!document.hidden)drawPanel(true)})
 }
 toggle.addEventListener('click',()=>open()?closePanel():panel());
 sheet.addEventListener('click',async e=>{
  if(!open())return;
  const node=e.target.closest('[data-desk]');if(!node||node.disabled)return;
  e.preventDefault();e.stopPropagation();
  const [k,v]=node.dataset.desk.split('/');
  if(k==='tab'&&Object.hasOwn(tabs,v)){tab=v;drawPanel(true);return}
  if(k==='watch'){
   $('pcWatch').click();
   drawPanel();return
  }
  if(k==='mute'){prefs.pcQuiet=!prefs.pcQuiet;save();drawPanel();return}
  if(k==='start'){
   const n=$('deskMinutes');
   if(!n?.checkValidity()||!Number.isInteger(n.valueAsNumber)){
    warn('请输入 1 至 180 之间的整分钟数。');n?.focus();return
   }
   if(await request('start',n.valueAsNumber))minutesDraft=undefined;return
  }
  if(k==='sample'){if(await request(k))warn('试寄成功，请看看屏幕一角的小瓶子。');return}
  if(k==='pose')return request('pose',v);
  if(k==='preset'){
   minutesDraft=undefined;
   if(await request('set',['minutes',+v])&&$('deskMinutes'))$('deskMinutes').value=v;return
  }
  if(['scale','fps'].includes(k))return request('set',[k,+v]);
  if(['mode','scene','delivery'].includes(k))return request('set',[k,v]);
  if(['remind','wander','paused'].includes(k))return request('set',[k,!state[k]]);
  if(['cancel','edge','reset','stop'].includes(k))return request(k)
 });
 sheet.addEventListener('input',e=>{if(open()&&e.target.id==='deskMinutes')minutesDraft=e.target.value});
 sheet.addEventListener('change',e=>{
  if(!open())return;
  if(e.target.id==='deskScreen')request('screen',[e.target.dataset.screen,+e.target.value])
 });
 function attach(){
  api.on(v=>{
   if(v.type==='sample')return sample(v);
   if(v.type==='cake')return consent(v);
   if(v.type==='state')return reflect(v.value);
   if(v.type==='panel'){setTimeout(panel,90);return}
   if(v.type==='remaining'&&state?.focus&&$('deskTime')){
    $('deskTime').textContent=clockText(v.ms);$('deskReading').value=state.focus.total-v.ms
   }
   if(v.type==='result'&&v.value==='finished'&&!document.hidden)show('陪读结束啦，和溟月一起伸个懒腰吧。',5400)
  });
  pc.on('background',hidden=>{
   if(hidden&&prefs.notify&&open())closePanel();
   if(!hidden&&open())drawPanel()
  });
  window.addEventListener('watchchange',()=>{if(open())drawPanel()});
  request('connect')
 }
 attach()
})()
