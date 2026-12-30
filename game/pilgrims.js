// Travelers are transient actors. Their shore records have a separate, paged
// store so they never crowd out the regular save or enter resident AI prompts.
const pilgrimArt=art('pilgrims');
const pilgrimFrames=[
 [142,0,230,310],[498,0,250,310],[899,0,219,311],
 [120,316,276,314],[475,316,279,314],[834,366,354,219],
 [127,635,247,302],[510,635,223,302],[899,635,219,302],
 [104,942,286,312],[472,942,277,312],[835,978,349,245]
];
const villageEdges=town.cells.filter(c=>c.kind==='sea'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([i,j])=>['sand','grass'].includes(cell(town,c.x+i,c.y+j)?.kind)));
const origins=['跟着运盐船来的，曾在船尾给海鸟唱歌。','从北边的渔村出发，想找一棵冬天也开花的树。','以前在码头修渔网，口袋里藏着一颗海玻璃。','沿着灯塔的光来到岛上，喜欢把浪声记成曲子。','翻过山谷来找活干，最会烤热乎乎的红薯。','在船厂帮过工，想亲手做一条小木船。'];
const travelerNames=['舟禾','蓝穗','千汀','若梨','小满','阿澜','晴贝','晚灯','南栀','雨枝','梨砂','棠音','云织','初夏','雪团','杏铃','风铃','芦花','笙笙','芋圆','落葵','秋谷','青柚','北星','织帆','小池','白桃','春野','海葵','薄荷','溪音','松子'];
const askLines=['能分我一口吃的吗？','还有剩下的面包吗？','赶了好长的路，肚子好饿。','一颗海莓也好……'];
const shoreBook=[],shoreById=new Map(),shoreZones=new Map(),pageSize=96;
let nextTravelCheck=0,viewTravelId=0,travelRosterKey='',shoreProblem=false;
function travelName(id){
 if(S.travel.legacyCount!=null&&id>S.travel.legacyCount)return harborName(id);
 const i=id-1;
 return travelerNames[(i*13+S.travel.seed)%travelerNames.length]
}
function indexShore(v){
 v.archived=true;if(!goneToSea(v))afloat.add(v);
 shoreBook.push(v);shoreById.set(v.id,v);
 const key=(v.y>>3)*16+(v.x>>3);
 if(!shoreZones.has(key))shoreZones.set(key,[]);
 shoreZones.get(key).push(v)
}
function loadTravel(){
 const a=S.travel??={list:[],serial:0,seed:Math.floor(Math.random()*32),count:0,help:{},next:clock()+9000};
 if(a.legacyCount==null){
  a.legacyCount=a.serial;
  if(a.serial)a.next=clock()+2700000+Math.floor(Math.random()*2700001)
 }
 // Extend living guests from older saves only. Never reopen a farewell.
 for(const v of a.list)if(!v.beach&&roadAlive(v))v.until=Math.max(v.until,v.born+305000);
 nextTravelCheck=0;shoreProblem=false;
 if(shoreBook.length!==a.count){
  shoreBook.length=0;shoreById.clear();shoreZones.clear();afloat.clear();
  try{
   for(let p=0;p*pageSize<a.count;p++){
    const page=JSON.parse(native?.shoreRead?native.shoreRead(p):localStorage.getItem('whale.shore.'+p)||'[]');
    const need=Math.min(pageSize,a.count-p*pageSize);
    if(page.length<need)throw Error('incomplete shore page');
    page.slice(0,need).forEach(indexShore)
   }
  }catch{shoreProblem=true;show('海岸记录暂时无法读取，已暂停写入。')}
 }
}
function writeShorePage(p,rows){
 const data=JSON.stringify(rows);
 if(native?.shoreWrite)return native.shoreWrite(p,data);
 localStorage.setItem('whale.shore.'+p,data);return true
}
function lastWave(v){
 if(shoreProblem)return false;
 const p=Math.floor(shoreBook.length/pageSize);
 const record={archived:true,id:v.id,former:v.former,aidFrom:v.aidFrom,umbrella:v.umbrella,look:v.look,born:v.born,until:v.until,story:v.story,fed:v.fed,helped:v.helped,hit:v.hit,rough:v.rough,witness:v.witness,cause:v.cause,flowerAt:v.flowerAt,seenBy:v.seenBy,acquainted:Object.keys(v.met||{}),splashes:v.splashes,x:v.beach.x,y:v.beach.y};
 try{
  if(!writeShorePage(p,[...shoreBook.slice(p*pageSize),record]))throw Error('full')
 }catch{shoreProblem=true;show('海岸记录暂未写入，存储空间可能不足。');return false}
 indexShore(record);S.travel.count=shoreBook.length;return true
}
function nearestBeach(v){
 // Prefer a little space between neighbors along this same stretch of coast.
 let best,d=Infinity;
 for(const c of villageEdges){
  const near=shoreZones.get((c.y>>3)*16+(c.x>>3))||[];
  const n=Math.hypot(c.x-v.x,c.y-v.y)+Math.min(4,near.filter(o=>!goneToSea(o)&&Math.hypot(c.x-o.x,c.y-o.y)<2).length*1.55);
  if(n<d){d=n;best=c}
 }
 return {x:best.x,y:best.y}
}
const visitorId=v=>'wander'+v.id;
function travelSpeaker(id){
 if(!id.startsWith('wander'))return null;
 const guest=lodger(+id.slice(6));if(guest&&lift?.passenger===guest)return {cx:lift.x,fy:lift.y-.8,label:travelName(guest.id)};
 if(guest&&inRoom(guest))return tenantActor(guest);
 const v=S.travel.list.find(v=>visitorId(v)===id);
 if(map!==town||!roadAlive(v))return null;
 if(lift?.passenger===v)return {cx:lift.x,fy:lift.y-.8,label:travelName(v.id)};
 return v?{v,cx:v.x,fy:v.y,label:travelName(v.id)}:null
}
function callTraveler(v,line){
 v.line=line;v.sayAt=clock();
 if((v.settled?inRoom(v):map===town)&&Math.hypot(v.x-hero.x,v.y-hero.y)<10)speak(visitorId(v),line,4000)
}
function travelSpot(x,y,list,min=2,max=5){
 const options=[];
 for(let i=Math.round(x)-max;i<=Math.round(x)+max;i++)for(let j=Math.round(y)-max;j<=Math.round(y)+max;j++){
  const d=Math.hypot(i-x,j-y);
  if(d<min||d>max||!free(town,i,j)||reserved.has(j*W+i)||Math.hypot(i-hero.x,j-hero.y)<2||list.some(v=>onIsland(v)&&Math.hypot(v.x-i,v.y-j)<2.3)||streetResidents().some(o=>Math.hypot(o.cx-i,o.fy-j)<1.65))continue;
  options.push([i,j])
 }
 return options[Math.floor(Math.random()*options.length)]
}
function newPilgrims(invited=false){
 const t=clock(),a=S.travel,n=1;
 const near=walkers.slice().sort((o,b)=>Math.hypot(hero.x-o.cx,hero.y-o.fy)-Math.hypot(hero.x-b.cx,hero.y-b.fy));
 for(let i=0;i<n;i++){
  const base=i?near[Math.floor(Math.random()*near.length)]:hero;
  const [x,y]=travelSpot(base.x,base.y,a.list,2.2,4)||travelSpot(18,23,a.list,2,9)||[13+i,23];
  const v={id:++a.serial,x,y,look:Math.floor(Math.random()*2),story:Math.floor(Math.random()*origins.length),born:t,until:t+305000+Math.floor(Math.random()*1495001),wait:t+4700,fed:0,helped:[],met:{},path:[]};
  a.list.push(v);if(!invited)callTraveler(v,askLines[v.id%4])
 }
 if(!invited||a.next<=t+60000)a.next=t+2700000+Math.floor(Math.random()*2700001);
 if(!invited)save()
}
const reception={
 lulu:['help','我分你半块蛋糕，慢慢吃。','半块海莓蛋糕'],
 yuki:['help','这把海莓刚洗好，给你。','一把海莓'],
 nana:['help','喝碗汤吧，暖暖手。','一碗热汤'],
 momo:['avoid','我不喜欢被拦着要东西……'],
 shio:['avoid','灯塔台阶不能坐人。请让一让。'],
 bubble:['avoid','碗敲得好响，我要去另一边了。'],
 sora:['guide','这里要卸货，往里走，星灯旅舍有热饭。'],
 rin:['guide','我得赶着送信。拿着，这是去旅舍的地图。']
};
function meetPilgrim(v,o,t){
 const [act,line,item]=reception[o.id],name=travelName(v.id);
 v.talking=o.id;v.met[o.id]=t;v.wait=t+7700;v.path=[];
 o.face=v.x<o.cx?'left':'right';o.greetUntil=now+1600;
 if(map===town)speak(o.id,line,4200,450);
 if(act==='help'){
  if(!v.helped.includes(o.id))v.helped.push(o.id);
  v.happy=t+5100;
  const memory='还记得'+name+'吗？我给过她'+item+'。她捧着碗，连说了两声谢谢。';
  S.travel.help[o.id]={name,line:memory,after:t+90000};
  // Keep this with the helper. It is not a memory of the player.
  callTraveler(v,'谢谢，谢谢你！')
 }else if(act==='guide'){
  v.guide=o.id;v.happy=t+3500;callTraveler(v,'星灯旅舍……我记住了，谢谢！')
 }else callTraveler(v,'对不起，我去别处问问。');
 save()
}
function wander(v,t){
 const near=streetResidents().filter(o=>!o.topple&&!o.walk&&!pierBusy(o.id)&&!voicesOnMap.has(o.id)&&!(o.greetUntil>now)&&!(v.met[o.id]>t-180000)&&!S.travel.list.some(w=>w!==v&&w.talking===o.id&&w.wait>t))
 .sort((a,b)=>Math.hypot(v.x-a.cx,v.y-a.fy)-Math.hypot(v.x-b.cx,v.y-b.fy))[0];
 const dist=near?Math.hypot(near.cx-v.x,near.fy-v.y):Infinity;
 if(dist<2.9)return meetPilgrim(v,near,t);
 v.talking=null;
 const dest=dist<=16?travelSpot(near.x,near.y,S.travel.list.filter(w=>w!==v),1.7,2):null;
 const point=dest||travelSpot(v.x,v.y,S.travel.list,2,5);
 if(point)v.path=(astar(town,Math.round(v.x),Math.round(v.y),...point)||[]).slice(0,14);
 v.wait=t+2500;
 if(!v.sayAt||t-v.sayAt>24000)callTraveler(v,askLines[Math.floor(Math.random()*4)])
}
function travelTick(dt){
 const t=clock(),a=S.travel;
 const check=now>=nextTravelCheck;
 if(check){
  nextTravelCheck=now+260;observeSea();
  if(t>=a.next&&map===town&&!shoreProblem&&!S.swim&&!S.echo&&sheet.hidden&&!$('boarding'))newPilgrims();
  if(map===town&&sheet.hidden&&!stunned()&&!meeting&&!dayScene){
   for(const o of streetResidents()){
    const memory=a.help[o.id];
    if(!memory||!a.list.some(v=>roadAlive(v)&&travelName(v.id)===memory.name)||memory.after>t||o.topple||Math.hypot(hero.x-o.cx,hero.y-o.fy)>4.8||voicesOnMap.has(o.id))continue;
    speak(o.id,memory.line,6100);memory.after=t+480000;break
   }
  }
 }
 for(let i=a.list.length-1;i>=0;i--){
  const v=a.list[i];
  if(v.impact&&roadAir?.v!==v)resolveImpact(v);
  const age=t-v.until;
  if(age>=-3000||!roadAlive(v)){
   if(!check)continue;
   if(!v.beach){
    v.cause??='exhaustion';v.acquainted=Object.keys(v.met||{});shoreFarewell(v,t);
    delete v.water;delete v.dialog;roadPending.delete(v.id);v.beach=nearestBeach(v);v.path=[];v.talking=null;voicesOnMap.delete(visitorId(v));save()}
   if(age>=21500&&lastWave(v)){a.list.splice(i,1);save()}
   continue
  }
  if(lift?.passenger===v||roadAir?.v===v)continue;
  if(v.water){paddleTraveler(v,t);continue}
  if(companionOf(v)?.outing.stage==='walk')continue;
  if(sheet.dataset.open==='roadChat'&&viewTravelId===v.id)continue;
  if(map!==town||v.critical||v.dazed>t||v.happy>t||sheet.dataset.open==='travelBio'&&viewTravelId===v.id)continue;
  if(v.path.length){
   v.walkFace=travelFace(v.path,v.x,v.y,v.walkFace);
   const [x,y]=v.path[0],dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy),step=dt*1.65;
   if(!free(town,x,y)){v.path=[];continue}
   if(d<=step){v.x=x;v.y=y;v.path.shift()}
   else{v.x+=dx/d*step;v.y+=dy/d*step}
  }else if(check&&t>=v.wait&&sheet.hidden&&!stunned())wander(v,t)
 }
 if(check&&sheet.dataset.open==='travel'&&travelRosterKey!==rosterKey()){const scroll=sheet.scrollTop;travelList(memorialPage);sheet.scrollTop=scroll}
 if(check&&sheet.dataset.open==='travelBio'){
  const v=travelById(viewTravelId);
  if(!v||$('travelState')?.textContent!==travelState(v)){const y=sheet.scrollTop;travelPanel(viewTravelId);sheet.scrollTop=y}
 }
}

function travelRecollection(id,q=''){
 const latest=S.travel?.help[id];if(!latest||!q||q.includes(latest.name))return latest;
 const match=v=>(v.helped.includes(id)||v.flowerAt&&flowerWitnesses(v).includes(id))&&q.includes(travelName(v.id));
 const old=S.travel.list.find(match)||S.isle.locals.find(match)||shoreBook.find(match);
 if(!old)return latest;
 const name=travelName(old.id);
 if(old.flowerAt)return {name,line:recollectGuest(old,id)};
 return {name,line:'记得呀。我把'+reception[id][2]+'分给了'+name+'，她道谢时眼睛弯弯的。'}
}
function travelById(id){return lodger(id)||shoreById.get(id)||S.travel.list.find(v=>v.id===id)}
function travelCoord(v){
 if(v.archived)return seaCoord(v);
 const q=v.beach?clamp((clock()-v.until-18000)/3500,0,1):0;
 const x=q?v.x+(v.beach.x-v.x)*q:v.x,y=q?v.y+(v.beach.y-v.y)*q:v.y;
 return [x,y]
}
function travelState(v){
 if(v.archived)return goneToSea(v)?'已随潮远去':clock()-v.until>600000?'漂向深海':'随潮离岸';
 const t=clock(),age=t-v.until;
 if(age< -3000&&v.critical)return '重伤 · 可救助';
 if(age< -3000&&v.water)return t-v.water.at<1450?'刚刚落水':'正在游向岸边';
 if(age< -3000&&v.dryAt>t-4200)return '上岸歇脚';
 return age>=21500?'随潮离岸':age>=18000?'海浪正卷向岸边':age>=0?'已经离世':age>=-3000?'倒地昏厥':v.dazed>t?'跌坐在地':v.happy>t?'捧着食物':v.umbrella?'带着黄伞':v.fed||v.helped.length?'在镇上歇脚':'正在讨饭'
}
function travelPose(v){
 if(v.archived)return 5;
 const t=clock(),age=t-v.until,step=v.path?.[0];
 if(age>=-1950)return 5;
 if(age>=-3000||t<v.dazed)return 4;
 if(t<v.happy)return 3;
 if(step){const dir=travelFace(v.path,v.x,v.y,v.walkFace);return dir==='left'||dir==='right'?1:dir==='back'?2:0}
 return 0
}
function visibleTravelers(objects,l,t,r,b){
 function addOne(v){
  if(farewellAt(v)||goneToSea(v)||lift?.passenger===v||roadAir?.v===v)return;
  const [cx,fy]=travelCoord(v);
  if(cx<l-2||cx>r+2||fy<t-2||fy>b+4)return;
  const pose=travelPose(v),height=v.water?32:[39,39,39,39,36,23][pose];
  objects.push({type:'traveler',label:travelName(v.id),id:visitorId(v),v,pose,w:pose===5?2.4:1.7,cx,fy,gx:cx,gy:fy,height:height+3})
 }
 for(const v of S.travel.list)addOne(v);
 for(const v of afloat)addOne(v);

}
function pilgrimSprite(c,n,x,y,height,flip=false){
 if(!pilgrimArt.naturalWidth)return;
 const [a,b,w,h]=pilgrimFrames[n],ratio=height/h;
 c.save();c.translate(x,y);c.scale(flip?-ratio:ratio,ratio);c.imageSmoothingEnabled=true;
 travelerFin(c,w,h,[0,1,8,10,5,15][n%6],n,finRoots.pilgrims[n]);
 if(n%6===5){
  // Keep the sleeping marks out of the resting silhouette.
  c.translate(0,-h);c.beginPath();c.moveTo(-w/2,0);c.lineTo(16,0);c.lineTo(16,h*.23);c.lineTo(44,h*.42);c.lineTo(w/2,h*.42);c.lineTo(w/2,h);c.lineTo(-w/2,h);c.closePath();c.clip();c.translate(0,h)
 }
 c.drawImage(pilgrimArt,a,b,w,h,-w/2,-h,w,h);c.restore()
}
function drawTraveler(o,x,y){
 const {v,pose}=o,t=clock(),age=t-v.until,phase=now/380+v.id*2.7;
 if(age>=18000)return drawWake(v,x,y,age,phase);
 const surf=surfPose(v);
 if(surf>=0&&surfArt.naturalWidth){
  const bob=surf===2?0:Math.sin(phase)*1.4;
  surfFrame(ctx,v.look*3+surf,x,y+bob,surf===1?29:36,surf===1&&v.water.route[v.water.route.length-1]?.[0]>v.x);
  return
 }
 const gesture=extraRoadPose(v);
 const gait=gesture===4&&rainMoving(v,v.path.length&&!v.critical&&!(v.happy>t));
 const bob=gesture===4?rainBob(gait):pose<3&&v.path.length?Math.abs(Math.sin(now/152))*1.8:0;
 const dizzy=age>=-2850&&age<0||age<0&&t<v.dazed;
 const shove=v.pushed&&t-v.pushed<550?Math.sin(Math.PI*(t-v.pushed)/550)*v.dir*5:0;
 ctx.save();ctx.translate(x+shove,y-bob);
 oval(0,0,pose===5?15:10,1.8,'#20425b42');
 if(dizzy)ctx.translate(Math.sin(now/29)*.8,Math.cos(now/24)*.55);
 if(gesture>=0&&streetSprite(ctx,v.look,gesture,0,0,gesture===4?rainHeight:39,v.walkFace==='right',v.id,gesture===4?rainStride(gait):undefined)){if(gesture===4)o.height=rainClearance;ctx.restore();return}
 const reaction=roadFrame(v);
 if(reaction<0||v.path?.length||!momentFrame(ctx,v.look*4+reaction,0,0,reaction===1?34:39))pilgrimSprite(ctx,6*v.look+pose,0,0,o.height-3,pose===1&&v.walkFace==='right');
 ctx.restore()
}
function travelIcons(){
 const paint=()=>sheet.querySelectorAll('[data-traveler]').forEach(c=>{
  const v=travelById(+c.dataset.traveler),cx=c.getContext('2d');
  cx.clearRect(0,0,c.width,c.height);
  // Leave room for the moving fluke on the right of this 140 px portrait.
  if(v?.settled&&guestFace(v,cx,59,130,114))return;
  if(v&&!v.settled){const gesture=extraRoadPose(v,true);if(gesture>=0&&streetSprite(cx,v.look,gesture,64,130,114,false,v.id,'rainstill'))return}
  if(v&&surfPose(v)>=0&&surfArt.naturalWidth)return surfFrame(c.getContext('2d'),v.look*3+surfPose(v),62,125,78);
  if(v&&roadFrame(v)>=0&&momentFrame(c.getContext('2d'),v.look*4+roadFrame(v),59,130,114))return;
  if(v)pilgrimSprite(c.getContext('2d'),6*v.look+(v.happy>clock()&&clock()<v.until-3000?3:0),59,130,114)
 });
 if(pilgrimArt.naturalWidth)paint();else pilgrimArt.addEventListener('load',paint,{once:true})
}
function travelIcon(v){return '<canvas width="140" height="140" data-traveler="'+v.id+'"></canvas>'}
function locateTraveler(v){
 return goneToSea(v)?'':btn('travel/look/'+v.id,v.flowerAt&&v.archived?'看海花':'定位','major')
}
function travelerRow(v){
 return '<div class="goodsRow">'+travelIcon(v)+'<div><b>'+travelName(v.id)+'</b><small>'+travelState(v)+' · '+(onIsland(v)?(v.look?'顶碗':'抱碗'):travelerCause(v))+'</small></div>'+btn('travel/bio/'+v.id,'生平')+(v.critical&&roadAlive(v)?btn('isle/shelter/'+v.id,'救助','major'):locateTraveler(v))+'</div>'
}
function pilgrimGallery(){
 const titles=['讨饭','赶路','背影','道谢','眩晕','倒地'];
 openPanel('旅人动作册',btn('lantern/streetArt','新的动作与表情 ›','major')+[0,1].map(k=>'<h3>'+(k?'顶碗 · 倒扣的银盆':'抱碗 · 赶路的行囊')+'</h3><div class="pilgrimGrid">'+titles.map((s,i)=>'<div><canvas data-pose="'+(6*k+i)+'" width="200" height="156"></canvas>'+s+'</div>').join('')+['落水','游向岸边','上岸歇脚'].map((s,i)=>'<div><canvas data-surf="'+(3*k+i)+'" width="200" height="156"></canvas>'+s+'</div>').join('')+'</div>').join('')+
 '<div class="row">'+btn('travel','旅人名册')+btn('settings','返回设置')+'</div>','travelArt');
 paintPilgrimArt()
}
function paintPilgrimArt(){
 const paintSurf=()=>sheet.querySelectorAll('[data-surf]').forEach(c=>surfFrame(c.getContext('2d'),+c.dataset.surf,87,145,+c.dataset.surf%3===1?105:132));
 if(surfArt.naturalWidth)paintSurf();else surfArt.addEventListener('load',paintSurf,{once:true});
 const paint=()=>sheet.querySelectorAll('canvas[data-pose]').forEach(c=>{
  const n=+c.dataset.pose;pilgrimSprite(c.getContext('2d'),n,90,150,n%6===5?92:140)
 });
 if(pilgrimArt.naturalWidth)paint();else pilgrimArt.addEventListener('load',paint,{once:true})
}
function rosterKey(){return S.travel.list.map(v=>v.id+'-'+travelState(v)).join(',')+'|'+shoreBook.length+'|'+[...afloat].map(v=>travelState(v)).join(',')}
function travelList(page=0){
 memorialPage=page;
 const a=S.travel,list=a.list.filter(onIsland);
 travelRosterKey=rosterKey();
 openPanel('海岸旅人','<div class="fairInfo"><b>在岛上 '+list.length+' 位</b><span>下一班船 · '+(clock()>=a.next?'回到街上靠岸':when(a.next))+'</span></div>'+
 '<p class="paper">每隔 45 至 90 分钟来一位旅人。抵达后 5 分钟内可从生平免费收容，即使重伤也能救治。此后仍可能意外或自然离世。入住后可介绍工作。</p>'+
 '<div class="row">'+btn('isle/folk','安家与工作','major')+btn('travel/art','旅人动作册')+btn('travel','刷新')+'</div>'+
 (list.map(travelerRow).join('')||'<small>街上静悄悄的，等下一班船吧。</small>')+memorialRows(a.list),'travel');
 travelIcons()
}
function travelTime(t){const d=new Date(t);return (d.getMonth()+1)+'月'+d.getDate()+'日 '+when(t)}
function travelPanel(id,note=''){
 if(lodger(id))return newNeighbor(id);
 const v=travelById(id);if(!v)return travelList();
 viewTravelId=id;
 const alive=roadAlive(v)&&!v.water,near=map===town&&Math.hypot(hero.x-v.x,hero.y-v.y)<3.3;
 const helpers=v.helped.map(k=>people[k][0]).join('、');
 const history=[v.former?'曾住在星灯旅舍。'+(v.former.job>=0?'在'+maps[openings[v.former.job][0]].name+'做过 '+v.former.shifts+' 班。':''):'',v.guide?people[v.guide][0]+'指了去旅舍的路。':'',v.splashes?'落水过 '+v.splashes+' 次。':'',v.rough?'被粗暴拖动过 '+v.rough+' 次。'+(v.witness?people[v.witness][0]+'曾为她说话。':''):'',v.aidFrom?travelName(v.aidFrom)+'分给她面包'+(v.umbrella?'，还送了一把黄伞。':'。'):'',v.fed>(v.aidFrom?1:0)?'溟月分给她 '+(v.fed-(v.aidFrom?1:0))+' 份食物。':'',helpers?helpers+'给她送过吃的。':'',v.hit?'曾被'+people[v.hit][0]+'推倒。':''].join('');
 const line=note||(!alive||!v.line&&roadUpset(v)?'':roadUpset(v)?v.line:v.happy>clock()?'碗里有吃的了，谢谢你！':v.line||askLines[v.id%4]);
 openPanel(travelName(id)+' · 旅人生平','<div class="dayCard"><div class="goodsRow">'+travelIcon(v)+'<div><b id="travelState">'+travelState(v)+'</b><small>'+travelTime(v.born)+' 来到小镇'+(v.archived||clock()>=v.until?'<br>'+travelTime(v.until)+' 离世':'')+'</small></div></div>'+
 '<p>'+origins[v.story]+'</p><small>'+oldTrades[v.story][0]+' · '+oldTrades[v.story][1]+'　想试试'+openings[favoriteJob(v)][1]+'</small>'+(history?'<p>'+history+'</p>':'')+'</div>'+
 settleInvite(v)+flowerCard(v)+(line?'<p class="paper">'+esc(line)+'</p>':'')+
 (v.critical&&alive?'<small>请在 '+when(v.until-3000)+' 前办理收容，旅舍会帮忙救治。</small>':v.water?'<small>长按约半秒，拖回陆地帮她上岸。</small>':alive?'<small>长按约半秒可以抱起。轻轻放下，摔得太重她可能会离世。</small>':'')+
 '<div class="row">'+(alive?btn('travel/chat/'+id,'聊天','major'):'')+(alive&&near&&!condition?btn('travel/food/'+id,'分食物','major')+btn('travel/meal/'+id,'买餐包 · 4 币'):alive?btn('travel/go/'+id,'走到身边','major'):'')+locateTraveler(v)+btn('travel/page/'+memorialPage,'旅人名册')+'</div>','travelBio');
 travelIcons()
}
function travelAction(k,t){
 const id=+t,v=travelById(id);
 if(k==='art')return pilgrimGallery();
 if(k==='page')return travelList(id);
 if(!v)return travelList();
 if(k==='flower')return leaveFlower(v);
 if(k==='bio')return travelPanel(id);
 if(k==='chat')return roadChat(id);
 if(k==='look'){
  if(goneToSea(v))return travelPanel(id,'已随潮远去，名字留在了这里。');
  if(map!==town)return travelPanel(id,'回到室外就能查看她的位置。');
  closePanel();panTo(...travelCoord(v));return
 }
 if(!roadAlive(v)||v.water||healthState()||stunned())return travelPanel(id,'现在不能递给她食物。');
 if(map!==town)return travelPanel(id,'请先走出房间。');
 if(k==='go'){
  const goal=travelSpot(v.x,v.y,[],1.6,2);
  if(!goal)return travelPanel(id,'周围有点挤，等她走几步吧。');
  closePanel();cancel();v.wait=clock()+65000;v.path=[];route(...goal,travelName(id));return
 }
 if(Math.hypot(hero.x-v.x,hero.y-v.y)>=3.3)return travelPanel(id);
 if(v.happy>clock())return travelPanel(id,'她还在慢慢吃。');
 if(k==='food'){
  const food=['berry','cake','soupCup'].find(key=>stock(key)>0);
  if(!food)return travelPanel(id,'背包里没有海莓、蛋糕或汤。');
  changeStock(food,-1)
 }else if(k==='meal'){
  if(!pay(4))return travelPanel(id,'还不够 4 枚贝壳币。')
 }else return;
 easeTraveler(v);recordDay('我给'+travelName(id)+'分了一份吃的。','help');
 v.fed++;v.happy=clock()+5500;v.wait=v.happy+2000;v.path=[];
 callTraveler(v,roadUpset(v)?'谢谢……我想安静地坐着吃。':'谢谢！能坐在这里慢慢吃吗？');refreshHud();save();travelPanel(id)
}
