// A settled traveler keeps the same ID, injuries and memories when she changes rooms.
function lifting(v){return lift?.passenger===v||roadAir?.v===v}
function dropNeighbor(v,point,toss,speed,c){
 const s=dailyRoutes.get(v.id)||startDayRoute(v,clock());
 const wet=map===town&&swimmable(point.x,point.y);
 const landing=wet?point:map===town?placeTraveler(v,point.x,point.y):liftFloor(point.x,point.y);
 v.x=s.x=landing.x;v.y=s.y=landing.y;
 s.steps=[];s.nextRoom='';s.rest=0;s.retry=clock()+12000;s.until=s.retry;
 v.drop={room:s.room,x:v.x,y:v.y,retry:s.retry};
 delete v.water;
 if(toss){
  v.impact=Math.round(speed);roadAir={v,x:c.x,y:c.y,at:now};save()
 }else if(wet)travelerSplash(v,false);
 else roadReaction(v,false);
 save()
}
function loseLodging(v){
 const list=S.isle.locals,i=list.indexOf(v);if(i<0)return;
 const room=tenantRoom(v),door=places[room],wing=Math.floor(v.bed/6);
 const old={room,wing,x:v.x,y:v.y,job:v.job,shifts:v.shifts,since:v.settled};
 list.splice(i,1);
 // Keep the floor selector and assignment indices contiguous when a bed is freed.
 for(let j=i;j<list.length;j++){
  const other=list[j];other.bed=j;
  if(tenantRoom(other)==='inn')dailyRoutes.delete(other.id)
 }
 S.isle.wing=Math.min(S.isle.wing,Math.max(0,Math.ceil(list.length/6)-1));
 dailyRoutes.delete(v.id);
 if(neighborRequest&&(neighborRequest.a===v||neighborRequest.b===v))neighborRequest=null;
 v.former=old;delete v.settled;delete v.drop;
 if(door){v.x=door.gx;v.y=door.gy}
 v.until=clock()+3000;
 S.travel.list.push(v)
}
function farewellAt(v){
 const a=v.former;
 return a&&!v.critical&&a.room!=='town'&&clock()<v.until+18000?a:null
}
function roomLoss(objects){
 for(const v of S.travel.list){
  const a=farewellAt(v);
  if(a&&a.room===map.id&&(map.id!=='inn'||a.wing===S.isle.wing))
   objects.push({type:'traveler',id:visitorId(v),v,pose:travelPose(v),label:travelName(v.id),w:2,cx:a.x,fy:a.y,height:32})
 }
}
function farewellFriends(v){
 const f=v.former;
 if(!f||map.id!==f.room||map.id==='inn'&&S.isle.wing!==f.wing||paused||document.hidden||Math.abs(clock()-v.until)>5000)return;
 const name=travelName(v.id);
 const friends=S.isle.locals.filter(a=>inRoom(a)).map(a=>tenantActor(a))
  .filter(o=>Math.hypot(o.cx-f.x,o.fy-f.y)<7).slice(0,2);
 for(const [j,o] of friends.entries()){
  const text=o.v.partner===v.id?'前几天还跟'+name+'坐在一起。她说的话，我还记得。':j?'我去通知旅舍，大家一起送送她。':name+'……我来陪你最后一程。';
  speak(o.id,text,5000,j*2200);o.v.social=text;
  storeEntries([entry('town','street',o.label+'　'+text)])
 }
 if(map!==town){
  if(!condition)speak('me',name+'……愿潮声一路陪着你。',4800,1200);
  recordDay('在'+map.name+'和'+name+'道别。','farewell')
 }
}
function restoreDrop(v,s,t){
 if(!v.drop||t>=v.drop.retry&&!v.impact&&!v.water)return s;
 const {room,x,y,retry}=v.drop;
 if(maps[room])Object.assign(s,{room,x,y,retry,until:retry});
 return s
}

// One location per resident. The host in the cottage is a view of the same resident.
const streetResidents=()=>walkers.filter(o=>!o.indoors&&guest?.id!==o.id);
function isHost(id){return !!id&&map.host===id&&places[id].indoors&&guest?.id!==id}
function actorPresent(o){
 if(o.type==='host')return isHost(map.host);
 return o.type!=='npc'||!o.indoors&&guest?.id!==o.id
}
function goingHome(o){
 const s=neighborStatus(o.id);
 return ['睡觉','在家','吃饭'].includes(s)
}
function homePresence(o,inside){
 const host=places['host'+o.id];
 o.indoors=inside;host.solid=inside;
 cell(maps[host.map],host.x,host.y).solid=inside;
 o.commute=null;o.seek=null;o.stride=0;o.walk=null;
 o.nextWalk=now+3000;
 voicesOnMap.delete(o.id)
}
function enterHouse(o){
 cell(town,o.x,o.y).solid=false;
 homePresence(o,true);
 if(map.host===o.id)speak(o.id,neighborStatus(o.id)==='睡觉'?'我回来啦，准备休息了。':'刚进门。一起坐坐吗？')
}
function doorClear(door,x,y){
 const tile=cell(town,x,y);tile.solid=true;
 try{
  const q=[[door.gx,door.gy]],seen=new Set([door.gy*W+door.gx]);
  for(const [a,b] of q){
   if(Math.hypot(a-door.gx,b-door.gy)>5)return true;
   for(const [u,v] of around(town,a,b)){
    const k=v*W+u;if(!seen.has(k)){seen.add(k);q.push([u,v])}
   }
  }
  return false
 }finally{tile.solid=false}
}
function leaveHouse(o){
 const door=places['room'+o.id];
 const q=[[door.gx,door.gy]],seen=new Set();
 let spot;
 for(const [a,b] of q){
  if(q.length>60||spot)break;
  for(const [x,y] of around(town,a,b)){
   const k=y*W+x;if(seen.has(k))continue;
   seen.add(k);q.push([x,y]);
   if(reserved.has(k)||map===town&&(Math.hypot(hero.x-x,hero.y-y)<=1||path.some(([u,v])=>x===u&&y===v))||!talkTile(o,x,y))continue;
   // Keep at least one route out of the doorway, even for narrow alleys.
   if(doorClear(door,x,y)){spot=[x,y];break}
  }
 }
 if(!spot){o.nextWalk=now+900;return}
 const [x,y]=spot;
 homePresence(o,false);o.aidHome=true;
 o.x=o.cx=x;o.y=o.fy=y;o.face='front';
 [o.gx,o.gy]=talkTile(o,x,y);cell(town,x,y).solid=true;
 if(map.host===o.id)show(o.label+'出门了。')
}
function scheduleResident(o){
 const inside=goingHome(o);
 if(o.indoors){
  if(!inside&&now>=o.nextWalk&&!todo.some(a=>a.id===o.id||a.id==='host'+o.id)&&!(sheet.dataset.open==='chat'&&talkId===o.id))leaveHouse(o);
  return true
 }
 if(!inside){o.commute=null;return false}
 if(o.walk||o.topple||o.seek||o.greetUntil>now||rescue?.o===o||guest?.id===o.id||meeting?.id===o.id||
    todo.some(a=>a.id===o.id)||sheet.dataset.open==='chat'&&talkId===o.id)return false;
 const door=places['room'+o.id];
 if(Math.hypot(door.gx-o.x,door.gy-o.y)<1.5){enterHouse(o);return true}
 if(o.retryHome>now)return true;
 if(!o.commute?.length){
  const c=cell(town,o.x,o.y);c.solid=false;
  try{o.commute=astar(town,o.x,o.y,door.gx,door.gy)}finally{c.solid=true}
 }
 const step=o.commute?.shift();
 if(!step||!free(town,...step)){o.commute=null;o.retryHome=now+1350;return true}
 const [x,y]=step;
 if(map===town&&(Math.hypot(hero.x-x,hero.y-y)<.75||path.some(([a,b])=>x===a&&y===b))){
  if(!walking&&Math.hypot(door.gx-x,door.gy-y)<1.6){enterHouse(o);return true}
  o.commute.unshift(step);o.retryHome=now+900;return true
 }
 const talk=talkTile(o,x,y)||[o.x,o.y];[o.gx,o.gy]=talk;
 o.face=x>o.x?'right':x<o.x?'left':y>o.y?'front':'back';
 o.walk={x,y,t:0};cell(town,x,y).solid=true;return true
}
let lastRoutineClock=0;
function syncCottages(){
 const t=clock();
 if(!lastRoutineClock||Math.abs(t-lastRoutineClock)>900000){
  for(const o of walkers){
   if(o.walk){cell(town,o.walk.x,o.walk.y).solid=false;o.walk=null;o.cx=o.x;o.fy=o.y}
   if(goingHome(o)&&!o.indoors)enterHouse(o);
   else if(!goingHome(o)&&o.indoors)leaveHouse(o);
   else if(!o.indoors)homePresence(o,false)
  }
 }
 lastRoutineClock=t
}

// A hand-off is confirmed against the same inventory slot and the same actor.
function recipient(id){
 if(!id||id==='me'||condition||S.swim||aiming||stunned())return;
 if(id.startsWith('wander')){
  const v=travelById(+id.slice(6));
  if(roadAlive(v)&&!v.water&&!lifting(v)&&(v.settled?inRoom(v):map===town))return {v,name:travelName(v.id)}
 }else if(people[id]&&(map===town&&actorPresent(places[id])||isHost(id)||map===home&&guest?.id===id&&!guest.leaving))return {name:people[id][0]}
}
function showOffer(id){
 const k=S.held;if(!k||!quantity(k))return false;
 const target=recipient(id);if(!target)return false;
 const wrong=k==='mail'&&S.mail!==id;
 const note=wrong?'这份包裹要交给'+people[S.mail][0]+'。':S.tools[k]?'这是永久工具，送出后将失去对应效果。':k==='mail'?'完成投递，获得 55 枚贝壳币。':'送出一份，背包里还剩 '+(quantity(k)-1)+' 份。';
 openPanel('要送给'+esc(target.name)+'吗？','<div class="handCard">'+itemImage(k)+'<div><strong>'+catalog[k][0]+'</strong><small>'+note+'</small></div></div><div class="chatBar">'+btn('close','取消')+btn('talkHand/'+id,'先聊天')+(wrong?'':btn('hand/'+id+'/'+k,k==='mail'?'交给她':'送出','major'))+'</div>','giftOffer');return true
}
function handOver(id,k){
 const t=recipient(id);
 if(sheet.dataset.open!=='giftOffer')return;
 closePanel();
 if(!t||S.held!==k||!quantity(k)||k==='mail'&&S.mail!==id)return show('东西或位置有变化，再确认一次吧。');
 if(wares[k])changeStock(k,-1);
 else if(k==='shell'){shells--;if(id==='momo')gift=true}
 else if(k==='flour')S.flour--;
 else if(k==='fragment')S.fragment=false;
 else if(k==='mail'){S.mail='';earn(55);count('deliver')}
 else delete S.tools[k];
 delete S.held;
 const label=catalog[k][0],q='给你，'+label+'。',fav=wares[k]?.[5]?.split(' ').includes(id);
 let line=k==='mail'?'收到包裹啦，谢谢你跑这一趟！':fav?'你还记得我喜欢'+label+'！谢谢你。':'谢谢你，这份'+label+'我收下啦。';
 if(t.v){
  const v=t.v;easeTraveler(v);v.happy=clock()+5500;
  if(wares[k]?.[4]==='food'||k==='berry'){v.fed=(v.fed||0)+1;line='我正有点饿，谢谢你带来的'+label+'。'}
  v.line=line;(v.dialog??=[]).push([q,line]);v.dialog=v.dialog.slice(-8);
  storeEntries([chatEntry(id,q,line)]);speak(id,line,4800)
 }else{
  bond(id,fav?7:k==='mail'?3:2);keep(id,'收到了一份'+label+'。');settle(id,q,line,1)
 }
 log('把'+label+'交给了'+t.name+'。'+(k==='mail'?' ＋55 枚':''));refreshHud();save()
}

// Search the clicked body of water, then choose the closest reachable shore.
// Land and water use different movement rules, with a single hand-off at the edge.
function swimLanding(tx,ty,limit=Infinity){
 const target=tx!=null,start=map===town?hero:{x:places[map.id].gx,y:places[map.id].gy};
 const a=Math.round(start.x),b=Math.round(start.y),queue=[[a,b,0]],seen=new Set([b*W+a]);
 const wet=new Set(),banks=new Map();
 if(target){
  if(!swimmable(tx,ty))return;
  const flood=[[tx,ty]];wet.add(ty*W+tx);
  for(const [x,y] of flood){
   for(const [i,j] of compass){
    const u=x+i,v=y+j,k=v*W+u;
    if(swimmable(u,v)){if(!wet.has(k)){wet.add(k);flood.push([u,v])}}
    else if(free(town,u,v)&&!banks.has(k))banks.set(k,[x,y])
   }
  }
 }
 let best,score=Infinity;
 for(const [x,y,d] of queue){
  if(d>limit||d>score)break;
  const sea=target?banks.get(y*W+x):compass.map(([i,j])=>[x+i,y+j]).find(([u,v])=>swimmable(u,v)&&cell(town,u,v).kind==='sea');
  if(sea){
   const cost=d+(target?1.6*Math.hypot(x-tx,y-ty):0);
   if(cost<score){best={id:'swimEntry',type:'swimEntry',map:'town',gx:x,gy:y,label:'岸边游泳',wet:sea,target:target?[tx,ty]:null};score=cost}
   if(!target)break
  }
  for(const [u,v] of around(town,x,y)){
   const k=v*W+u;if(!seen.has(k)){seen.add(k);queue.push([u,v,d+1])}
  }
 }
 return best
}
function goSwimming(tx,ty,automatic=false){
 if(S.swim||condition||stunned()||flight||lift||S.energy<1||healthState()){
  if(!automatic)show('先休息一下，恢复体力再下水吧。');return false
 }
 const bank=swimLanding(tx,ty,automatic?6:Infinity);
 if(!bank){if(!automatic)show('找不到能下水的岸边，换个位置试试。');return false}
 if(!automatic)wakeReaction();
 cancel();if(automatic)setAuto(true);closePanel();follow();
 if(map!==town)todo.push(places['out'+map.id]);
 todo.push(bank);next();return true
}
function beginSwimming(o){
 if(map!==town||!swimmable(...o.wet)||Math.hypot(hero.x-o.wet[0],hero.y-o.wet[1])>1.1||!S.energy)return;
 plunge(...o.wet,false,true);
 if(o.target)strokes=swimRoute(...o.target)
}
let nextBeachCheck=0;
function seasideBreak(){
 if(map!==town||now<nextBeachCheck||S.nextSwim>clock()||S.energy<72||S.hp<70||fullness()<35||S.mood<50||
  S.mail||meeting||outing||thinking||waitingResult||rushGoal||!/晴|海风/.test(weather)||!between(new Date(clock()).getHours(),9,17))return false;
 nextBeachCheck=now+45000;
 if(Math.random()>.22||!goSwimming(null,null,true))return false;
 S.nextSwim=clock()+1800000;speak('me','太阳暖暖的，我去浅水里游一会儿。');return true
}
