// Time windows are wall-clock based. No network request is needed for an outing.
let dayRoute=null,dayScene=null,nextIsland=0,nextRecall=0;
const islandSlot=()=>Math.floor(clock()/600000);
const skyNow=()=>seaWeather();
const when=t=>new Date(t).toTimeString().slice(0,5);
function siteNote(id,note){
 if(!places[id]||id==='me'||S.echo||note.startsWith('你说过「'))return {};
 const near=isHost(id)||map===home&&guest?.id===id||map===town&&!places[id].indoors&&Math.hypot(hero.x-places[id].cx,hero.y-places[id].fy)<=8;
 if(!near)return {};
 return {site:{map:map.id,x:hero.x,y:hero.y,label:locationName()}}
}
function crossroads(){
 const s=S.echo;
 if(!s||!sheet.hidden||now<nextRecall||dayScene||!S.memories.length)return;
 const seen=s.seen??=[];
 const m=S.memories.find(m=>m.site?.map===map.id&&m.at<=s.at&&m.id!=='me'&&!seen.includes(m.at)&&Math.hypot(m.site.x-hero.x,m.site.y-hero.y)<=3.2);
 if(!m)return;
 seen.push(m.at);s.recalled=m.at;nextRecall=now+13500;
 const box=$('echoNote');box.hidden=false;box.dataset.end=String(now+6800);
 box.querySelector('b').textContent=m.site.label+' · '+people[m.id][0];
 box.querySelector('span').textContent=pierMods.memories.cleanNote(m.id,m);
 drawBust(box.querySelector('canvas'),m.id);save()
}
function echoArchive(){
 const entries=S.memories.filter(m=>m.site&&S.echo?.seen?.includes(m.at));
 openPanel('故地回忆',entries.map(m=>'<article class="dayCard"><b>'+esc(m.site.label)+' · '+people[m.id][0]+'</b><p>'+esc(pierMods.memories.cleanNote(m.id,m))+'</p></article>').join('')||'<p class="paper">经过曾与居民坐过、聊过或一起玩耍的地方，就有机会想起那一天。</p>','archive')
}
function inviteFriend(){
 const t=clock();
 const possible=walkers.filter(o=>!(S.cool[o.id]>t));
 if(!possible.length)return;
 const sorted=possible.sort((a,b)=>(S.bond[b.id]||0)-(S.bond[a.id]||0));
 const o=sorted[(S.inviteTurn||0)%sorted.length],id=o.id;
 S.inviteTurn=(S.inviteTurn||0)+1;
 const tide=['momo','shio','sora','bubble'].includes(id);
 S.appointment={id,tide,at:t,due:t+240000,move:0};
 S.nextInvite=t+900000;
 const line=inviteWords(S.appointment);
 S.thought=o.label+'约我'+(tide?'看潮。':'一起吃点心。');
 show(o.label+'「'+line+'」 点时钟查看',6500);
 save()
}
function inviteWords(a){
 return ({momo:'我捡到了成对的贝壳，来陪我看潮吧。',shio:'潮声里有一段鲸歌。要来听吗？',bubble:'海浪快来了！陪我数小鱼好不好？',sora:'一起看看这道潮线，在海图上记一笔？',lulu:'我带着两块小蛋糕，在喷泉边等你！',rin:'送完信了，多带了一块饼干。要来吗？',yuki:'海莓派刚出炉，要来分一半吗？',nana:'茶还热着。来尝尝今天的米糕吧。'})[a.id]
}
function shiftInvite(){
 const a=S.appointment;if(!a)return;
 a.move++;a.due=clock()+480000;a.wait=clock()+300000;
 if(dayRoute?.kind==='invite'){const active=auto;cancel();if(active)setAuto(true)}
 S.thought='和'+people[a.id][0]+'约好 '+when(a.due)+' 再见。';
 show(S.thought,4000);save()
}
function closeInvite(reason,met=false){
 const a=S.appointment;if(!a)return;
 S.appointment=null;S.nextInvite=clock()+600000;
 S.thought=reason;if(met)return;
 recordDay(reason,'date',false);logs.unshift(reason);logs.length=Math.min(60,logs.length);save()
}
function skyJob(){
 const k=skyNow();
 if(wetSky(k))return {name:'雨点落在脚边',line:'和一位街坊停下来，看看谁先接到雨滴。',kind:'rain'};
 if(mistSky(k))return {name:'雾里的灯塔',line:'先去鲸鱼广场认路，再沿灯光找到灯塔旁的汐。',kind:'fog'};
 if(k==='大风')return {name:'暴雨前的旧码头',line:'去旧码头收好缆绳和木箱，领取 35 枚贝壳币。',kind:'storm'};
 return null
}
function islandPanel(){
 const a=S.appointment,job=skyJob(),done=S.weatherDone>=islandSlot(),late=a&&clock()>a.due;
 let rows='<div class="fairInfo"><b>'+skyNow()+' · '+when(clock())+'</b><span>'+when(skyTrial>=0?skyUntil:(islandSlot()+1)*600000)+' 天气变化</span></div>'+btn('sky','天气手账 · 体验九种天气','major');
 rows=(pierMods.skies?.link?.()||'')+rows;
 if(a)rows+='<article class="dayCard"><div class="dayFrom"><canvas data-actor="'+a.id+'"></canvas><div><b>'+people[a.id][0]+'约你'+(a.tide?'看潮':'吃点心')+'</b><small>'+(a.move?'已改期 · ':'')+when(a.due)+' 见面'+(late?' · 正在等你':'')+'</small></div></div><p>'+inviteWords(a)+'</p><div class="row">'+btn('days/invite','现在赴约','major')+(a.move?'':btn('days/later','改期'))+btn('days/skip','这次不去')+'</div></article>';
 else rows+='<p class="paper">'+esc(S.lastOuting||'今天还没收到邀约。居民会主动捎来口信。')+'</p>';
 if(job)rows+='<article class="dayCard"><b>'+job.name+'</b><p>'+job.line+'</p>'+(done?'这次已经完成':btn('days/weather',job.kind==='fog'&&S.fogAt===islandSlot()?'继续找汐':'出发','major'))+'</article>';
 else rows+='<p class="paper">细雨时能一起听雨，雾里可以找路，大风时记得去码头帮忙。</p>';
 rows+='<small>每 10 分钟天气变化。赴约可以晚到 2 分钟。开启「自己逛」时溟月会考虑自己的状态。</small>';
 openPanel('小镇日历',(pierMods.agenda?.link?.()||'')+rows,'days')
}
function startDay(kind,automatic=false){
 if(healthState()||S.danger||S.swim||stunned()||lift||flight)return care();
 const a=S.appointment,job=skyJob(),slot=islandSlot();
 let id;
 if(kind==='invite'){
  if(!a||clock()>a.due+120000)return islandPanel();
  id=a.id;delete a.wait
 }else{
  if(!job||S.weatherDone>=slot)return islandPanel();
  kind=job.kind;
  if(kind==='rain'){
   const p=map===town?hero:places[map.id];
   id=walkers.filter(o=>!o.indoors&&!o.topple&&!pierBusy(o.id)&&!(S.cool[o.id]>clock())).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0]?.id;
   if(!id)return show('附近的街坊都在忙，等一会儿吧。');
   if(prefs.model==='hd')livingLoad('palms')
  }else id=kind==='storm'?'dock':S.fogAt===slot?'shio':'fountain'
 }
 if(!automatic)cancel();
 else abandonPlan();
 go(id,true);
 if(!walking)return;
 dayRoute={kind,id,slot,trial:skyTrial>=0};action=kind==='invite'?'去赴约':job.name
}
function dayAuto(){
 const a=S.appointment;
 if(!a||dayScene||dayRoute||meeting||visit||thinking||outing||bedtime||clock()<(a.wait||a.at+8000))return false;
 if(sleepDue()||S.cool[a.id]>clock()||S.energy<24||troubled()||fullness()<12||pressure()>45){
  if(!a.move)shiftInvite();else a.wait=clock()+30000;
  return false
 }
 startDay('invite',true);return walking
}
function dayArrival(o){
 if(!dayRoute||dayRoute.id!==o.id||todo.length)return false;
 const {kind,id,slot,trial}=dayRoute;dayRoute=null;
 if(kind!=='invite'&&(slot!==islandSlot()||skyJob()?.kind!==kind||trial!==(skyTrial>=0)||S.weatherDone>=slot)){
  show('天气或安排变了，点时钟看看新活动。');return true
 }
 if(kind==='fog'&&id==='fountain'){
  S.fogAt=slot;speak('me','听到钟声了，往北找汐！');
  go('shio',true);if(walking)dayRoute={kind,slot,id:'shio',trial};return true
 }
 const a=S.appointment;
 if(kind==='invite'&&(!a||a.id!==id||clock()>a.due+120000)){show('错过了约定，等下次吧。');return true}
 if(kind!=='storm'&&(!localFriend(id)||places[id]?.topple)){
  show('她已经不在这里了，点时钟可以再出发。');return true
 }
 const late=kind==='invite'&&clock()>a.due;
 const name=o.label;
 let note;
 if(kind==='storm'){
  earn(35);playPose('work',4000);
  note='赶在暴雨前收好旧码头的缆绳和木箱，挣了 35 枚贝壳币。';speak('me','最后一箱也收好啦！')
 }else{
  const tide=kind==='invite'&&a.tide;
  note=kind==='rain'?'和'+name+'伸手接雨，数着脚边一圈圈的水纹。':kind==='fog'?'沿着喷泉和钟声，在雾里找到了汐。':(late?'我来晚了一点，':'')+'和'+name+(tide?'一起看潮水拍上岸。':'分了一份点心。');
  if(kind==='invite'&&!tide)nourish(12,'snack');
  conversation(id,late?'抱歉，我来晚了。':kind==='rain'?'伸出手，看看谁先接到雨滴！':kind==='fog'?'汐，我循着钟声找到你啦。':tide?'今天的浪花好高呀！':'给我留一小口就好。',late?'刚好，还赶得上。':kind==='rain'?'第一滴落在你手里啦。':kind==='fog'?'这里就是灯塔，平安到了。':tide?'听，下一道浪来了。':'一人一半，刚刚好。');
  hero.face=o.cx<hero.x?'left':'right';o.nextWalk=now+14500;
  greeting={id,act:kind==='rain'?'rain':'sit',at:now,until:now+12500};playPose(kind==='rain'?'wave':'sit',12500);bond(id,late?1:3);mood(5)
 }
 dayScene={kind,id,tide:kind==='invite'&&a.tide,at:now,until:now+(kind==='storm'?4000:12500)};
 stopAt=dayScene.until;daydream.nextLine=now+22000;
 if(kind==='invite'){S.lastOuting=note;closeInvite(note,true)}else S.weatherDone=slot;
 const press=map===town&&(kind==='invite'||!trial)?{
  key:kind==='invite'?'outing-'+a.at+'-'+id:'weather-'+slot,
  actors:kind==='storm'?['hero']:['hero',id],place:kind==='storm'?'dock':map.id,
  text:kind==='storm'?'溟月赶在暴雨前收好了旧码头的缆绳和木箱。':note
 }:false;
 trustEvent('outing',3);keep(kind==='storm'?'me':id,note);log(note,'date',press);return true
}
function islandTick(){
 const box=$('echoNote');
 if(!box.hidden&&(!S.echo||!sheet.hidden||now>=+box.dataset.end))box.hidden=true;
 if(dayScene&&(walking||dash||condition||now>=dayScene.until))dayScene=null;
 if(dayScene?.kind==='rain'&&(S.weatherDone!==islandSlot()||!wetSky()||places[dayScene.id].indoors||map!==town))dayScene=null;
 if(now<nextIsland)return;
 nextIsland=now+300;
 const t=clock(),a=S.appointment;
 if(a&&!S.echo&&t>a.due+120000){S.lastOuting='错过了和'+people[a.id][0]+'的约定，下次早点出发吧。';closeInvite(S.lastOuting)}
 const clockBtn=$('dayClock');
 clockBtn.classList.toggle('letter',(!!S.appointment||!!pierMods.agenda?.due?.())&&!condition);
 if(S.echo){crossroads();return}
 if(!S.nextInvite)S.nextInvite=t+90000;
 if(!condition&&pierMods.skies?.due?.())clockBtn.classList.add('letter');
 if(!pierMods.skies?.holding?.()&&!condition&&!S.swim&&!S.danger&&!a&&!dayScene&&!walking&&!dash&&!resting&&!rescue&&!lift&&!flight&&!stunned()&&!guest&&!solace&&!meeting&&!visit&&!thinking&&!outing&&!fear()&&sheet.hidden&&t>=S.nextInvite&&!pierMods.agenda?.holding?.()&&S.mood>25&&new Date(t).getHours()>=7&&new Date(t).getHours()<22)inviteFriend()
}

function drawDay(w,h,z){
 const cx=(hero.x+.5)*T,cy=(hero.y+.84)*V;
 if(mistSky()&&dayRoute?.kind==='fog')for(let i=0;i<path.length;i+=2)patch(path[i][0]*T+9,path[i][1]*V+5,light);
 if(!dayScene)return;
 const {kind,id,at}=dayScene,dt=now-at,o=places[id],x=(cx+(o.cx+.5)*T)/2;
 if(kind==='storm'){
  const progress=Math.min(1,dt/3000);
  for(let i=0;i<2;i++){
   const u=cx-23+i*34,v=cy-11-progress*i*9;
   frame(u,v,13,11,'#ce894d',brown);p(u+5,v,2,11,cream);p(u,v+4,13,2,cream)
  }
 }else if(kind==='rain'){
  // Watch drops land between the two pairs of boots. Each ripple starts
  // at its own contact point, not at either character's head.
  const ground=(cy+(o.fy+.84)*V)/2+3;
  ctx.save();ctx.translate(x,ground);
  for(let i=0;i<3;i++){
   const t=(dt+i*493)%1520/1520;
   const px=[-12,10,0][i],py=[3,0,7][i];
   if(t<.24){p(px,py-26+Math.round(t*109),1,4,'#e9ffff');continue}
   const a=(t-.24)/.76;
   ctx.globalAlpha=(1-a)*.94;ctx.strokeStyle='#cffbff';ctx.lineWidth=.9;
   ctx.beginPath();ctx.ellipse(px,py,1+8*a,.8+3.1*a,0,0,Math.PI*2);ctx.stroke();
   ctx.globalAlpha=1
  }
  ctx.restore()
 }else if(kind==='invite'&&!dayScene.tide){
  oval(x,cy,7,2,cream);frame(x-4,cy-5,8,5,'#fccf7e',brown);p(x-3,cy-4,6,2,white);oval(x,cy-6,2,2,'#d64c50')
 }
}
