// The guide owns the walk to the dock. The dive has its own finite air
// supply and local coordinates. The saved tile always remains on the pier.
(()=>{
 'use strict';
 const species={
  fish:['银蓝鱼群','三道银光忽然转了个弯，像谁在蓝纸上写下一个逗号。'],
  turtle:['青背海龟','它慢慢张开两片前鳍。让我先过的，原来是一座会游的小岛。'],
  jelly:['月铃水母','伞沿每收拢一次，底下的丝线就亮一下，真像一盏会呼吸的灯。'],
  dolphin:['白浪海豚','海豚在下面翻了个身，把白白的肚皮给我看。'],
  whale:['远方的跃鲸','一座蓝色的山从远处游来。隔着水，我也能听见它的歌。'],
  crab:['潮纹小蟹','它把一把小钳子高高举起来，另一把又悄悄藏进沙里。']
 };
 const sites=[
  {id:'reef',title:'珊瑚园',motto:'在杏色的珊瑚间，找一枚唱歌的海螺。',animals:['fish','turtle','crab'],
   title4:'螺里的浪声',xy:[743,488],ask:'海螺口还露着两根细小的触须。要把它当纪念物带走吗？',
   options:['装进小袋子','留给住在里面的小家伙'],right:1,try:'小钳子从螺口探出来了，再看看。',story:'我趴下听海螺，听见寄居蟹细细的脚步声。我把它的小屋留在原处。'},
  {id:'wreck',title:'沉船邮局',motto:'一艘木船停在海底，信箱还在等着谁。',animals:['dolphin','fish','crab'],
   title4:'迟到的邮船',xy:[769,464],ask:'红匣的投信口挂着一小截断绳。船上哪里还留着应答声？',
   options:['左边的铜铃','铺在船底的沙子'],right:0,try:'回头看看船头。那件铜器的边沿被磨得发亮。',story:'晃了晃沉船上的旧铜铃。水里只传来轻轻一声，却有一群鱼从舷窗探出头来。'},
  {id:'grotto',title:'潜流洞',motto:'顺着冷绿的光，听水流穿过岩壁。',animals:['turtle','jelly','fish'],
   title4:'碎光的来处',xy:[171,446],ask:'石壁泛着和洞口一样的光。要怎样看清它的颜色？',
   options:['把晶簇撬下来','关掉头灯看一会儿'],right:1,try:'不动这里的石头，也能看清楚。',story:'熄掉头灯后，我看见每一块晶石里都倒映着远处那个小小的出口。'},
  {id:'jellies',title:'水母海',motto:'花与月铃一起发亮的地方，能听到鲸歌。',animals:['whale','jelly','dolphin'],
   title4:'倒过来的星空',xy:[758,468],ask:'花瓣与它们头顶的光上下呼应。哪一束光会慢慢游走？',
   options:['水母伞下的亮线','长在岩石上的花'],right:0,try:'看一看水里的月铃，等它把伞裙张开。',story:'数到第三朵花时，水母慢慢游过。整片星空都从脚下升起来了。'}
 ];
 const ids=sites.map(r=>r.id),loc=id=>sites[ids.indexOf(id)];
 const width=900,height=600,homePoint={x:145,y:160};
 const art=diveArt,store=()=>S.divelog,b=(k,label,cls)=>btn('dive/'+k,label,cls);
 const distance=(a,o)=>Math.hypot(a.x-o.x,a.y-o.y);
 const calm=()=>!stormSky(seaWeather())&&seaWeather()!=='大风';
 const foreground=()=>!paused&&!document.hidden&&!window.pcBackground;
 const active=v=>sheet.dataset.open===v&&!sheet.hidden;
 const small=s=>'<p class="deepLine">'+esc(s)+'</p>';
 const row=(...s)=>'<div class="diveRow">'+s.join('')+'</div>';
 const validTime=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
 const validKey=s=>typeof s==='string'&&/^[a-z0-9:-]{1,170}$/i.test(s);
 const title=(r,i)=>i===3?r.title4:species[r.animals[i]][0];
 const story=(r,i)=>i===3?r.story:species[r.animals[i]][1];
 const fig=(r,i)=>i===3?4+ids.indexOf(r.id):art.item(r.animals[i]);
 let job=null,draft='',gear='camera',serial=0,pages=[],slide=0,manual=false,flip=false,loadID=0;
 function init(){
  job=null;draft='';pages=[];slide=0;flip=manual=false;loadID++;art.release();
  const old=store(),s=S.divelog={seen:{},runs:[]};
  for(const r of sites){
   const page=s.seen[r.id]=[];
   for(let i=0;i<4;i++){
    const q=old?.seen?.[r.id]?.[i];
    page.push(validTime(q?.at)&&validKey(q.uid)&&q.uid.startsWith('bay:dive:log-'+r.id+'-'+i+'-')&&/-\d{4}-\d{2}-\d{2}$/.test(q.uid)?{uid:q.uid,at:q.at}:null)
   }
  }
  if(Array.isArray(old?.runs))for(const q of old.runs){
   if(s.runs.length===8)break;
   if(ids.includes(q?.id)&&validTime(q.at)&&Number.isInteger(q.mask)&&q.mask>=1&&q.mask<16&&validKey(q.uid))s.runs.push({id:q.id,mask:q.mask,at:q.at,uid:q.uid})
  }
  if(active('diveplay'))closePanel()
 }
 function interrupt(){
  if(job){job=null;serial++}
  if(sheet.dataset.open==='diveplay'){
   sheet.hidden=true;sheet.dataset.open='';sheet.innerHTML=''
  }
  art.release()
 }
 const tally=id=>store().seen[id].filter(Boolean).length;
 function showBook(name,body){openPanel(name,'<section class="depthBook">'+body+'</section>','dive')}
 function menu(note=''){
  draft='';pages=[];
  const n=ids.reduce((a,id)=>a+tally(id),0);
  showBook('潜水手记',
   '<div class="diveBanner">'+art.icon(1)+'<div><b>旧码头 · 海底四站</b><small>已发现 '+n+' / 16　·　'+(calm()?'可以出航':'风浪太大，暂停出航')+'</small></div></div>'+
   (note?small(note):'')+
   '<div class="diveMap">'+sites.map((r,i)=>'<button data-ui="dive/site/'+i+'"><img alt="" src="dive'+r.id+'.png"><span><b>'+r.title+'</b><small>'+tally(r.id)+' / 4</small></span></button>').join('')+'</div>'+
   row(b('diary','看潜水记录','major'),b('poses','潜水服动作'))+
   small('点一处海域挑选装备，从旧码头下水。想拍照的话，提前给海岛相册留个空位。')+
   row(btn('shoals','海洋图鉴'),btn('photolife','海岛相册'),btn('pier','小镇手账')))
 }
 function readyReason(){
  if(!foreground()||!pierReady()||resting||walking||dash||guest||auto||pierMods.agenda?.holding?.())return '请等溟月安全停下，接手后再下水。';
  if(!pierHere('dock',1.2))return '先从旧码头出发。';
  if(!calm())return '海面风浪大。等天气平稳后再来吧。';
  if(S.energy<18||fullness()<12||S.hp<25)return '先吃饱休息。下水需要 18 点体力、12 点饱食和 25 点生命。';
  return ''
 }
 function detail(r,msg=''){
  const i=ids.indexOf(r.id),at=pierHere('dock',1.2);
  draft=r.id;
  const pick=(v,label,n,sub)=>'<button data-ui="dive/gear/'+i+'/'+v+'" class="'+(gear===v?'picked':'option')+'" aria-pressed="'+(gear===v)+'">'+art.icon(n)+'<span>'+label+'<small>'+sub+'</small></span></button>';
  showBook(r.title,'<div class="diveBanner">'+portrait(0)+'<div><b>免费借一套潜水服</b><small>'+r.motto+'</small></div></div>'+
   '<div class="diveLoan">'+pick('camera','带相机',2,'54 秒 · 可拍照')+pick('air','双气瓶',0,'80 秒 · 多停一会儿')+'</div>'+
   small('出发扣 4 点体力，不花钱。点水面游动，靠近生物或海底亮点后停下来观察。随时可返航，余 8 秒自动回船。')+
   (msg?'<div class="diveWarning" role="status">'+esc(msg)+'</div>':'')+
   row(at?b('go/'+i+'/'+gear,'确认下水','major'):b('dock/'+i,'走去旧码头','major'),b('book','换个地方'))+
   '<h3>海底的相遇</h3>'+entries(r)+row(b('poses','试穿动作'),b('diary','看手记')));
  fillPoses()
 }
 function entries(r){
  const all=store().seen[r.id],i=ids.indexOf(r.id);
  return '<div class="diveList">'+all.map((slot,n)=>'<button data-ui="dive/ref/'+i+'/'+n+'" '+(slot?'':'disabled')+'>'+art.icon(fig(r,n))+
   '<span><b>'+title(r,n)+'</b><small>'+(slot?localDate(slot.at)+'　查看记录':'等待发现')+'</small></span></button>').join('')+'</div>'
 }
 function book(){
  draft='';pages=store().runs.map(r=>r.uid);
  showBook('海底的相遇',row(b('book','四处海域'),btn('photolife','海岛相册'))+
   (!pages.length?small('记下新发现再返航，最近八段航程会留在这里。'):store().runs.map((v,i)=>{
    const r=loc(v.id),list=r.animals.concat('').map((k,n)=>v.mask>>n&1?title(r,n):'').filter(Boolean);
    return '<button class="diveNote" data-ui="dive/run/'+i+'">'+art.icon(4+ids.indexOf(r.id))+'<span><b>'+r.title+' · '+localDate(v.at)+'</b><small>'+list.join('、')+'</small></span></button>'
   }).join(''))+sites.map(r=>'<h3>'+r.title+'</h3>'+entries(r)).join(''))
 }
 function portrait(n){return '<canvas width="480" height="300" class="divePose" data-depth="'+n+'" role="img" aria-label="潜水服 · '+art.labels[n]+'"></canvas>'}
 function fillPoses(){
  const token=++loadID,images=art.prep(draft||'reef');
  const refresh=()=>{
   if(token!==loadID||!active('dive'))return;
   for(const el of sheet.querySelectorAll('[data-depth]'))art.card(el,+el.dataset.depth,flip,now)
  };
  Promise.all(images.map(i=>i.decode())).then(refresh).catch(()=>{
   if(token===loadID&&active('dive'))show('潜水装还没准备好，请重开本页。')
  })
 }
 function poses(n){
  slide=clamp(n|0,0,15);
  if(manual){
   showBook('潜水服 · '+art.labels[slide],'<div class="diveStudy">'+portrait(slide)+'</div>'+
    row(b('zoom/'+((slide+15)%16),'上一张'),b('flip','转身','major'),b('zoom/'+((slide+1)%16),'下一张'))+row(b('poses','回动作册')))
  }else{
   showBook('潜水服动作',row(draft?b('site/'+ids.indexOf(draft),'回到装备'):b('book','海域'),b('flip','全部转身'))+
    '<div class="diveGallery">'+art.labels.map((s,i)=>'<button data-ui="dive/zoom/'+i+'">'+portrait(i)+'<span>'+s+'</span></button>').join('')+'</div>')
  }
  fillPoses()
 }

 function things(r){
  const pts=[[r.id==='jellies'?339:r.id==='wreck'?306:277,198],[590,154],[413,427],r.xy];
  return pts.map(([x,y],i)=>{
   const kind=r.animals[i];
   return {x,y,u:x,v:y,kind,icon:fig(r,i),size:kind==='whale'?184:kind==='dolphin'?127:i===3?84:kind==='crab'?73:94}
  })
 }
 function swim(r){
  if(job||!active('dive')||r.id!==draft)return;
  const problem=readyReason();if(problem)return detail(r,problem);
  if(!art.ready(r.id)){
   const token=++loadID;
   Promise.all(art.prep(r.id).map(i=>i.decode())).then(()=>{
    if(token===loadID&&active('dive')&&art.ready(r.id))swim(r)
   }).catch(()=>{if(token===loadID&&active('dive'))detail(r,'装备未就绪。请检查游戏文件后再试。')});
   return
  }
  cancel();cancelShutter();manual=false;
  const seq=ledgerSession+'-'+(++serial),length=gear==='camera'?54:80,t=clock();
  const a=job={...homePoint,id:r.id,kit:gear,seq,started:t,until:t+1000*length,length,seconds:length,
   time:0,last:t,selected:-1,aim:null,scan:null,choice:false,seen:new Set(),things:things(r),pose:9,hintUntil:1150,flip:true,snap:false,
   shots:0,flash:0,note:'点一下想去的地方，靠近后停下来观察。',msgUntil:1800};
  mood(0,-4);save();
  const numbers=a.things.map((o,i)=>'<button data-ui="dive/follow/'+i+'/'+seq+'" aria-label="靠近'+title(r,i)+'">'+art.icon(o.icon)+
   '<small><span>'+(i+1)+'</span> '+({fish:'鱼群',turtle:'海龟',jelly:'水母',dolphin:'海豚',crab:'小蟹',whale:'跃鲸'})[o.kind]+'</small></button>');
  numbers[3]='<button data-ui="dive/follow/3/'+seq+'" aria-label="靠近'+r.title4+'">'+art.icon(fig(r,3))+'<small><span>4</span> 亮点</small></button>';
  const controls='<nav class="depthTargets">'+numbers.join('')+'</nav><div class="deepNotice" role="status"></div>'+
   '<div class="depthActions">'+b('study/'+seq,'观察','major')+
   (gear==='camera'?b('snap/'+seq,'拍照'):b('near/'+seq,'找亮点'))+
   b('surface/'+seq,'返航')+'</div>';
  openPanel(r.title,'<section class="depthConsole"><div class="depthStatus">'+art.icon(0)+'<div class="depthGauge"><i></i></div><b></b><small></small></div>'+
   '<div class="deepPorthole"><canvas width="900" height="600" id="deepSea" aria-label="'+r.title+'，点一下游过去，靠近后点观察" tabindex="0"></canvas></div>'+
   '<div class="depthTools">'+controls+'</div></section>','diveplay');
  const canvas=$('deepSea');
  a.ctx=canvas.getContext('2d',{alpha:false});
  a.board=canvas;a.bar=sheet.querySelector('.depthGauge i');a.remaining=sheet.querySelector('.depthStatus b');a.numbers=sheet.querySelector('.depthStatus small');
  a.notice=sheet.querySelector('.deepNotice');a.buttons=[...sheet.querySelectorAll('.depthActions button')];
  a.targets=[...sheet.querySelectorAll('.depthTargets button')];
  canvas.onpointerdown=e=>{
   if(job!==a||e.button!==0||!foreground()||a.returning||a.choice)return;
   const v=canvas.getBoundingClientRect(),p={x:(e.clientX-v.left)/v.width*width,y:(e.clientY-v.top)/v.height*height};
   if(distance(p,{x:94,y:56})<50)return surface(a);
   const id=a.things.findIndex(o=>distance(p,o)<Math.max(57,o.size*.57));
   if(id!==-1)select(a,id);else travel(a,p.x,p.y)
  };
  draw(a)
 }
 function msg(a,s,ms=2300,n=1){
  a.note=s;a.msgUntil=a.time+ms;a.pose=n;a.hintUntil=a.time+Math.min(1500,ms)
 }
 function travel(a,x,y,i=null){
  if(a.choice||a.returning||a.snap)return;
  a.scan=null;a.selected=i??-1;a.msgUntil=a.hintUntil=0;
  // Keep a free-swim destination clear of a creature's resting zone.
  if(i===null){
   const o=a.things.find(q=>Math.hypot(x-q.u,y-q.v)<q.size*.5+61);
   if(o){
    const angle=Math.atan2(y-o.v,x-o.u),gap=o.size*.5+69;
    x=o.u+Math.cos(angle)*gap;y=o.v+Math.sin(angle)*gap;
    if(x<124||x>776||y<90||y>510)return select(a,a.things.indexOf(o))
   }
  }
  a.aim={x:clamp(x,124,776),y:clamp(y,90,510),i}
 }
 function select(a,i){
  const o=a.things[i];if(!o||a.returning||a.choice)return;
  const d=o.size*.5+69,side=o.u+d>776||a.x<o.u&&o.u-d>=124?-1:1;
  travel(a,o.u+side*d,o.v-10,i)
 }
 function nearest(a){
  const near=a.things.map((o,i)=>[i,distance(a,o)-o.size/2]).filter(([i,v])=>v<=99);
  return near.sort(([i,d],[j,w])=>i===a.selected?-1:j===a.selected?1:d-w)[0]?.[0]??-1
 }
 function advance(a,dt){
  const k=a.aim;
  if(!k)return;
  const distanceNow=distance(a,k),speed=(a.returning?224:189)*dt;
  if(Math.abs(a.x-k.x)>5)a.flip=k.x>a.x;
  if(distanceNow<=speed+.1){
   a.x=k.x;a.y=k.y;a.aim=null;
   if(a.returning)return finish(a);
   if(k.i!=null&&k.i>=0){a.pose=8;a.hintUntil=a.time+800}
  }else{
   a.x+=(k.x-a.x)*speed/distanceNow;a.y+=(k.y-a.y)*speed/distanceNow
  }
 }
 function study(a){
  if(a.scan||a.returning||a.aim||a.snap||a.choice)return;
  const i=nearest(a);
  if(i<0)return msg(a,'再靠近一点。可以点下方的小图标带路。');
  a.selected=i;
  if(a.seen.has(i))return msg(a,story(loc(a.id),i),2800,15);
  a.scan={i,p:0};a.msgUntil=a.hintUntil=0
 }
 function question(a){
  const r=loc(a.id);a.choice=true;
  a.notice.innerHTML='<b>'+esc(r.ask)+'</b><div>'+r.options.map((s,i)=>b('answer/'+i+'/'+a.seq,s)).join('')+'</div>';
  a.notice.classList.add('quiz')
 }
 function choose(a,i){
  if(!a.choice||a.returning)return;
  const r=loc(a.id);
  if(i!==r.right){
   a.notice.querySelector('b').textContent=r.try;return
  }
  a.choice=false;a.notice.classList.remove('quiz');a.notice.textContent='';
  logSighting(a,3)
 }
 function logSighting(a,i){
  const r=loc(a.id),o=a.things[i],prev=store().seen[r.id][i];
  if(a!==job||!o||a.seen.has(i)||!foreground()||a.returning||nearest(a)!==i||a.until-clock()<=8000||!calm())return;
  const t=clock(),text=story(r,i),actor=['hero'];
  if(!prev||localDate(prev.at)<localDate(t)){
   const uid=bayEvent({kind:'dive',place:r.id,actors:actor,title:r.title+' · '+title(r,i),
    body:'我在'+r.title+'看见了'+title(r,i)+'。'+text,key:'log-'+a.id+'-'+i+'-'+localDate(t)});
   if(!uid)return msg(a,'手记没能保存，整理一下本机空间后再试。');
   if(o.kind)pierMods.shoals?.dive(o.kind,r.id,uid);
   store().seen[r.id][i]={uid,at:t};save()
  }
  a.seen.add(i);msg(a,text,4600,i===3?15:13)
 }
 function snap(a){
  if(a.kit!=='camera'||a.snap||a.scan||a.choice||a.returning||!art.ready(a.id)||a.flash>a.time)return;
  if(!photoLoad())return msg(a,'暂时读不到相册，没有拍照。');
  if(albumRows.length>=albumLimit)return msg(a,'相册已经满了，返航后可以先整理照片。');
  a.aim=null;a.snap=true;
  const r=loc(a.id),i=nearest(a);
  try{
   art.draw(a.ctx,a,i,true);
   const canvas=a.board,line=i<0?r.motto:'镜头前是'+title(r,i)+'。我把这一小片海也带回家了。';
   const pic=photoCapture(false,{canvas,bounds:[clamp(Math.round(a.x)-400,0,100),0,800,600],place:r.title,sky:'水下',line});
   if(pic){
    a.flash=a.time+1500;a.shots++;
    msg(a,'已经存入海岛相册，返航后可以翻看。',2000,10)
   }else msg(a,'没拍下来，相册里的原照片还在。')
  }catch{msg(a,'照片保存失败，请检查本机剩余空间。')}
  finally{a.snap=false}
 }
 function surface(a,reason=''){
  if(a.returning||a!==job)return;
  a.choice=false;a.scan=null;a.selected=-1;a.returning=true;
  a.notice.classList.remove('quiz');a.notice.textContent='';
  a.aim={...homePoint};a.reason=reason;
  msg(a,reason||'沿着浮标的缆绳，回到水面。',8000,14)
 }
 function finish(a){
  if(a!==job||!foreground())return;
  job=null;art.release();
  const r=loc(a.id),titles=[...a.seen].map(i=>title(r,i)),mask=[...a.seen].reduce((m,i)=>m|1<<i,0);
  let ok=true;
  if(mask){
   const note='从'+r.title+'返航，手记里多了'+titles.join('、')+'。';
   const uid=bayEvent({kind:'voyage',place:r.id,actors:['hero'],title:'潜水归来 · '+r.title,body:note});
   if(uid){
    store().runs.unshift({id:a.id,mask,uid,at:clock()});store().runs.length=Math.min(8,store().runs.length);
    recordDay(note,'coast',false);S.thought=story(r,[...a.seen].at(-1));save()
   }else ok=false
  }
  draft='';
  showBook('回到旧码头','<div class="diveBanner">'+portrait(mask?15:9)+'<div><b>'+r.title+' · 已返航</b><small>'+
   esc((a.reason?a.reason+' ':'')+'本次观察 '+titles.length+' 处，拍照 '+a.shots+' 张。')+'</small></div></div>'+
   (ok?'':small('这次航程未能写入手记，已拍的照片仍会留在相册。'))+
   (titles.length?small('「'+story(r,[...a.seen].at(-1))+'」'):small('沿着浮标上来了。下回想在海底多留一会儿。'))+
   row(b('diary','翻手记','major'),btn('photolife','海岛相册'),b('book','再出航'))+
   entries(r)+row(btn('shoals','海洋图鉴'),btn('close','去走走')));
  fillPoses()
 }

 function draw(a){
  const i=nearest(a),r=loc(a.id),busy=a.returning||a.choice||a.scan;
  art.draw(a.ctx,a,i);
  const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  const low=a.seconds<=16;
  a.bar.style.width=100*clamp(a.seconds/a.length,0,1)+'%';
  a.bar.classList.toggle('low',low);
  put(a.remaining,Math.ceil(a.seconds)+' 秒');
  put(a.numbers,a.seen.size+' / 4');
  a.targets.forEach((e,j)=>{
   e.classList.toggle('chosen',a.selected===j);e.classList.toggle('checked',a.seen.has(j));
   e.disabled=!!(a.choice||a.returning)
  });
  const [study,shot,back]=a.buttons;
  study.disabled=!!(busy||a.aim||i<0);
  shot.disabled=!!busy;back.disabled=a.returning;
  put(study,a.scan?'观察中':i>=0&&a.seen.has(i)?'回想':'观察');
  put(back,a.returning?'返航中':'返航');
  if(!a.choice)put(a.notice,a.time<a.msgUntil?a.note:a.scan?'静静看着它，别惊动它。':a.aim?
   (a.selected>=0?'游向'+title(r,a.selected)+'……':'慢慢游过去。'):
   i>=0?title(r,i)+(a.seen.has(i)?' · 这次已经看过了。':' · 停下来观察一下吧。'):
   low?'留意气瓶，余 8 秒会自动返航。':'点画面自由游动，或选下方图标靠近。')
 }
 function tick(dt){
  const a=job;
  if(!a)return;
  if(!foreground()||!active('diveplay')||!a.board.isConnected||!pierReady()||!pierHere('dock',1.2)||resting||auto){
   interrupt();return
  }
  const t=clock(),elapsed=t-a.last;a.last=t;
  // The world clock includes a slow frame or a suspended desktop. The
  // excursion never changes the world's separate drowning/hunger clocks.
  if(elapsed<0||elapsed>6000||t>=a.until){
   a.reason=elapsed<0?'时间有变化，已回船。':'浮标带我回来了。';
   return finish(a)
  }
  a.time+=Math.min(110,dt*1000);a.seconds=(a.until-t)/1000;
  if(!calm())surface(a,'起风了，先回船。');
  else if(a.seconds<=8)surface(a,'气瓶已到预留刻度，自动返航。');
  if(!a.returning&&art.moving())for(let i=0;i<3;i++){
   const o=a.things[i],k=a.time/(1470+230*i)+i*6.86;
   o.x=o.u+Math.sin(k)*24;o.y=o.v+Math.cos(k*1.73)*(o.kind==='crab'?4:14);
   o.rev=o.kind!=='jelly'&&o.kind!=='crab'&&Math.cos(k)<0
  }
  advance(a,Math.min(.11,dt));if(a!==job)return;
  if(a.scan){
   const scan=a.scan;
   if(nearest(a)!==scan.i){
    a.scan=null;msg(a,'它游远了，跟上去再看看。')
   }else if((scan.p+=dt/1.15)>=1){
    a.scan=null;
    if(scan.i===3)question(a);else logSighting(a,scan.i)
   }
  }
  draw(a)
 }
 function ref(uid,place,kind='dive'){
  const valid=uid&&place&&bayFacts({uid,kind,place,actor:'hero',scope:'private',limit:1})[0];
  if(!valid||!pierMods.memories.open(uid))show('这份原记录暂时找不到了。')
 }
 function action(k,t,v){
  const a=job,i=+t;
  if(a&&active('diveplay')){
   if(!foreground()||a.returning||!pierReady()||!pierHere('dock',1.2)||resting||auto)return;
   if(clock()<a.last||clock()-a.last>6000||a.until-clock()<=8000||!calm())return surface(a,'先回到水面吧。');
   if(k==='follow'&&v===String(a.seq)&&/^[0-3]$/.test(t))select(a,i);
   if(k==='answer'&&v===String(a.seq)&&/^[01]$/.test(t))choose(a,i);
   if(t===String(a.seq)){
    if(k==='study')study(a);
    if(k==='snap')snap(a);
    if(k==='near'&&a.kit==='air')select(a,3);
    if(k==='surface')surface(a)
   }
   if(job===a)draw(a);
   return
  }
  if(!k||k==='book')return menu();
  if(!active('dive'))return;
  const r=Number.isInteger(i)?sites[i]:null;
  if(k==='diary')return book();
  if(k==='site'&&r)return detail(r);
  if(k==='poses'){manual=false;flip=false;return poses(0)}
  if(k==='zoom'){manual=true;return poses(i)}
  if(k==='flip'){flip=!flip;return poses(slide)}
  if(k==='ref'&&r&&/^[0-3]$/.test(v))return ref(store().seen[r.id][+v]?.uid,r.id);
  if(k==='run'&&pages[i])return ref(pages[i],store().runs.find(s=>s.uid===pages[i])?.id,'voyage');
  if(!r||r.id!==draft||!sheet.querySelector('.diveLoan'))return;
  if(k==='gear'&&['air','camera'].includes(v)){gear=v;return detail(r)}
  if(k==='dock'&&!pierHere('dock',1.2))return pierGuide('dive','dock',r.id,'旧码头 · 潜水');
  if(k==='go'&&gear===v&&sheet.querySelector('[data-ui="dive/go/'+i+'/'+gear+'"]'))return swim(r)
 }
 function arrive(stop){
  const r=loc(stop.data);
  if(r&&pierHere('dock',1.2))return detail(r,'已经到旧码头了，准备好再出发。');
  menu('还没走到登船处，等路口空一些再试。')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&job)interrupt()});
 window.addEventListener('keydown',e=>{
  const a=job;
  if(!a||!active('diveplay')||!foreground()||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  const key=e.code,motion={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyA:[-1,0],KeyS:[0,1],KeyD:[1,0]}[key];
  if(!motion&&!['KeyE','KeyP','KeyR'].includes(key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(motion)return travel(a,a.x+motion[0]*111,a.y+motion[1]*111);
  if(!e.repeat)action(({KeyE:'study',KeyP:'snap',KeyR:'surface'})[key],String(a.seq))
 },true);
 registerPier('dive',{init,action,tick,arrive,interrupt,cards:()=>[['dive',5,'潜水手记','旧码头 · 海底四站']]})
})();
