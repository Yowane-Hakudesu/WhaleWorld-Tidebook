// Each task owns a destination, a small amount of progress and its last observed position.
// Paths are ephemeral. Only a fresh, safe frame at the actual target can settle a transaction.
let nextLantern=0,nextNeighborChoice=0,lanternLast=0,lastGuestRefresh=0;
const guestFree=v=>!!v?.settled&&lodger(v.id)===v&&!v.journey&&!v.outing&&!v.trial&&trialSafe(v);
const safeGuest=w=>roadAlive(w)&&!w.settled&&!w.critical&&!w.impact&&!w.water&&!lifting(w)&&!roadUpset(w);
const canAccompany=w=>safeGuest(w)&&!companionOf(w)&&(!w.aidFrom||!w.umbrella||hasInnBed());
const welcomeRoad=()=>S.travel.list.find(canAccompany);
const guestPackage=v=>v.outing?.kind==='return'||(v.outing?.kind==='thanks'&&v.outing.paid);
const guestDistance=(s,x,y)=>Math.hypot(s.x-x,s.y-y);
const doorPlace=key=>({room:'town',x:places[key].gx,y:places[key].gy});
function lanternState(v){
 const q=v.outing;
 if(v.journey)return '在'+passagePlaces[v.journey.place][0]+'旅行';
 if(!q)return '';
 if(!trialSafe(v))return '停下来歇一会儿';
 if(q.kind==='lease')return pierMods.leases.label(v);
 if(q.kind==='thanks')return q.paid?'带着海莓蛋糕找溟月':'去烘焙坊挑蛋糕';
 if(q.kind==='shop')return q.stage==='bring'?'带着'+lanternLabel(q.item)+'回家':'去买'+lanternLabel(q.item);
 if(q.kind==='return')return '带着伴手礼找溟月';
 if(q.kind==='sail')return '去码头 · '+passagePlaces[q.place][0];
 if(q.kind==='move')return q.stage==='pack'?'回去收拾行李':'搬往'+maps[cottageKey(q.house)].name;
 if(q.kind==='journal')return q.progress?'写日记 · '+Math.floor(q.progress)+' / '+writingSeconds+' 秒':'回'+homeTitle(v)+'写日记';
 if(q.kind==='bloom')return q.progress?'花摊帮工 · '+Math.floor(q.progress)+' / '+bloomSeconds+' 秒':'去花摊帮工';
 if(q.kind==='aid')return (q.stage==='fetch'?'去旅舍取面包和雨伞':q.stage==='walk'?'陪她去旅舍':q.stage==='guide'?'去接她回旅舍':q.stage==='umbrella'?'递上雨伞':'给她送面包')+' · '+travelName(q.target);
 return ''
}
function guestTarget(v){
 const q=v.outing;
 if(!q)return null;
 if(q.kind==='lease')return pierMods.leases.target(v);
 if(q.kind==='journal')return journalSeat(v);
 if(q.kind==='bloom')return doorPlace('stall');
 if(q.kind==='sail')return doorPlace('dock');
 if(q.kind==='move')return q.stage==='pack'?{room:guestHome(v),x:6,y:8}:{room:cottageKey(q.house),x:6,y:8};
 if(q.kind==='shop')return q.stage==='bring'?{room:guestHome(v),x:6,y:8}:{room:'shop',x:6,y:9};
 if(q.kind==='thanks'&&!q.paid)return {room:'bakery',x:6,y:9};
 if(q.kind==='aid'){
  if(q.stage==='fetch')return {room:'inn',x:6,y:10};
  if(q.stage==='walk'){
   const p=doorPlace('inn');if(q.atGate)p.x-=3;return p
  }
  const w=streetGuest(q.target);
  return w?{room:'town',x:Math.round(w.x),y:Math.round(w.y)}:null
 }
 if(guestPackage(v)){
  if(S.swim||flight||lift||S.echo||stunned()||healthState())return null;
  const x=Math.round(hero.x),y=Math.round(hero.y);
  if(!free(map,x,y))return null;
  return {room:map.id,x,y}
 }
 return null
}
function restoreLanternRoute(v,s){
 const q=v.outing;
 if(!q)return s;
 if(maps[q.room]&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&free(maps[q.room],Math.round(q.x),Math.round(q.y))){
  s.room=q.room;s.x=q.x;s.y=q.y
 }else{
  s.room=guestHome(v);[s.x,s.y]=station(v,s.room)
 }
 s.goal='';s.steps=[];s.nextRoom='';s.rest=0;return s
}
function resetVisit(v){
 const s=dailyRoutes.get(v.id);if(!s)return;
 s.steps=[];s.nextRoom='';s.dest='';s.goal='';s.retry=0;s.rest=0
}
function saveGuestPosition(v,s){
 const q=v.outing;
 if(!q||!s||v.water||lifting(v))return;
 q.room=s.room;q.x=s.x;q.y=s.y
}
function planOuting(v,s,t){
 const q=v.outing,target=guestTarget(v);
 if(!target||!trialSafe(v)){resetVisit(v);return}
 let {room,x,y}=target;
 const dest=room+'/'+x+'/'+y;
 // Complete a doorway crossing only when that exact route is still valid.
 if(!s.steps.length&&s.nextRoom&&s.nextRoom===(s.room==='town'?room:'town')&&s.room!==room){
  const door=places[s.room==='town'?room:s.room];
  const [dx,dy]=s.room==='town'?[door.gx,door.gy]:[6,13];
  if(guestDistance(s,dx,dy)<.06){
   s.room=s.nextRoom;
   [s.x,s.y]=s.room==='town'?[door.gx,door.gy]:[6,13];
   s.nextRoom='';s.dest='';saveGuestPosition(v,s)
  }
 }
 if(s.room===room&&guestPackage(v)&&guestDistance(s,hero.x,hero.y)<1.95){
  resetVisit(v);return
 }
 if(s.dest===dest&&(s.steps.length||s.retry>t))return;
 s.nextRoom='';s.dest=dest;s.retry=0;
 if(s.room!==room){
  if(s.room==='town'){x=places[room].gx;y=places[room].gy;s.nextRoom=room}
  else{x=6;y=13;s.nextRoom='town'}
 }
 if(guestDistance(s,x,y)<.05){s.steps=[];return}
 const sx=Math.round(s.x),sy=Math.round(s.y),path=astar(maps[s.room],sx,sy,x,y);
 s.steps=path||[];
 if(!path){s.retry=t+3000;s.nextRoom='';return}
 if(!path.length)path.push([x,y]);
 // A moving recipient may change rooms while we are between two cells.
 // Complete the current edge before taking a turn at the next free tile.
 const [ax,ay]=path[0],dx=s.x-sx,dy=s.y-sy;
 if(Math.hypot(dx,dy)>.01&&(dx*(ax-sx)+dy*(ay-sy)<=0||Math.abs(dx*(ay-sy)-dy*(ax-sx))>1e-6))path.unshift([sx,sy])
}
function validOuting(v,q){
 if(q.kind==='move')return lanternHomes[q.house-1]&&v.home!==q.house&&!houseReserved(q.house,v)&&v.savings>=homeFee;
 if(q.kind==='journal')return !writtenToday(v);
 if(q.kind==='bloom')return !activeBloom()&&bloomCount(v)<2;
 if(q.kind==='sail')return !!passagePlaces[q.place]&&!!journeyLengths[q.duration];
 if(q.kind==='aid')return canAccompany(streetGuest(q.target));
 if(q.kind==='thanks'&&v.thanked)return false;
 if(q.kind==='shop'&&(!lanternStock.includes(q.item)||boughtBy(v,q.item)))return false;
 if(q.kind!=='thanks'&&q.kind!=='shop')return false;
 const item=q.kind==='thanks'?'cake':q.item;
 return v.savings>=lanternPrice(item)&&lanternRemaining(item)>0
}
function beginOuting(v,request,auto=false){
 if(!guestFree(v)||!validOuting(v,request))return false;
 const s=dailyRoutes.get(v.id)||startDayRoute(v,clock()),q={kind:request.kind,progress:0,auto,start:clock()};
 switch(q.kind){
 case 'shop':q.item=request.item;q.quote=lanternPrice(q.item);break;
 case 'thanks':q.quote=price('cake');break;
 case 'move':q.house=request.house;q.stage='pack';break;
 case 'aid':q.target=request.target;q.stage=streetGuest(q.target).umbrella?'guide':'fetch';break;
 case 'sail':q.place=request.place;q.duration=request.duration;break
 }
 v.outing=q;resetVisit(v);saveGuestPosition(v,s);planOuting(v,s,clock());
 if(auto&&q.kind!=='journal')show(travelName(v.id)+' · '+lanternState(v),4200);
 save();refreshLantern(v);return true
}
function finishOuting(v,tip=''){
 const q=v.outing;if(!q)return;
 if(q.kind==='aid'){
  const w=streetGuest(q.target);
  if(w){w.path=[];w.wait=clock()+3300}
 }
 pierMods.leases?.finished?.(v,q);
 delete v.outing;resetVisit(v);v.idleAfter=clock()+26000;
 if(tip)show(tip,4600);
 save();refreshLantern(v)
}
function abandonOuting(v){
 const q=v?.outing;
 if(!q||q.paid||q.kind==='return')return false;
 finishOuting(v,'已经停下来了。');return true
}
function changeOuting(v,stage){
 const q=v.outing;q.stage=stage;q.progress=0;
 resetVisit(v);planOuting(v,dailyRoutes.get(v.id),clock());save();refreshLantern(v)
}

// A helper takes supplies from the inn. A second walker follows the same road home.
function escortStep(w,v,s,dt){
 if(!s||s.room!=='town'||!safeGuest(w)||!trialSafe(v))return;
 const gate=places.inn;
 // A parasol is wider than a tile and taller than three. Leave more headroom in a column.
 if(!v.outing.atGate&&s.steps.length&&Math.abs(w.x-s.x)<2.65&&Math.abs(w.y-s.y)<4.12)return;
 if(w.path.length)w.walkFace=travelFace(w.path,w.x,w.y,w.walkFace);
 const [x,y]=w.path[0]||[gate.gx,gate.gy],dx=x-w.x,dy=y-w.y,d=Math.hypot(dx,dy);
 if(!w.path.length&&d>1.5){
  w.path=astar(town,Math.round(w.x),Math.round(w.y),gate.gx,gate.gy)||[];return
 }
 if(!free(town,x,y)){w.path=[];return}
 if(d<=2.14*dt){w.x=x;w.y=y;w.path.shift()}
 else{w.x+=dx/d*2.14*dt;w.y+=dy/d*2.14*dt}
}
function neighborAid(v,w,s,t){
 const q=v.outing,name=travelName(w.id),helper=travelName(v.id);
 if(q.stage==='fetch'){w.wait=t+4500;return changeOuting(v,w.aidFrom?'umbrella':'meet')}
 if(q.stage==='meet'){
  w.fed++;w.happy=t+3200;w.until=Math.max(w.until,t+305000);w.aidFrom=v.id;w.path=[];
  w.wait=t+8000;v.aidTo=w.id;
  guestMilestone(v,'把旅舍的面包分给了'+name+'。','遇见'+name+'时，我想起了自己刚来的样子。她接住面包，捧在手里暖了好一会儿。');
  if(map===town){speak(visitorId(v),'先吃点东西，我来带路。',2600);speak(visitorId(w),'好暖的面包……谢谢！',2400,750)}
  return changeOuting(v,'umbrella')
 }
 if(q.stage==='umbrella'){
  w.umbrella=true;w.path=[];w.wait=t+7500;
  homeEvent(v,'把一把黄伞交给了'+name+'。');
  if(map===town)speak(visitorId(v),wetSky(seaWeather())?'伞给你。跟紧我，小心脚下！':'海边天气多变，这把伞也带上吧。',3400);
 }
 if(q.stage==='umbrella'||q.stage==='guide'){
  if(!hasInnBed())return finishOuting(v,'旅舍已满，'+name+'收到了面包和雨伞。');
  w.path=astar(town,Math.round(w.x),Math.round(w.y),places.inn.gx,places.inn.gy)||[];
  return changeOuting(v,'walk')
 }
 if(!hasInnBed()||!admit(w))return finishOuting(v,'旅舍暂时无法入住，'+name+'已收到面包和雨伞。');
 w.guideId=v.id;v.aidTo=w.id;
 const st=startDayRoute(w,t);
 st.room='inn';st.x=6;st.y=13;destination(w,st,'inn');
 guestMilestone(v,'一路带着'+name+'走到了星灯旅舍。','我把'+name+'带进旅舍，听见了钥匙碰在一起的声音。今晚她也能睡个好觉。');
 const same=w.aidFrom===v.id;
 const lines=(same?helper+'分给我面包和伞，还带我':travelName(w.aidFrom)+'分给我面包，'+helper+'带我')+'去了星灯旅舍。';
 guestMilestone(w,lines,same?'':lines+'今后我也想为别人带一回路。');
 finishOuting(v,helper+'陪'+name+'走到了旅舍，她住下来了。')
}
function personalPurchase(v){
 const q=v.outing,k=q.kind==='thanks'?'cake':q.item,cost=lanternPrice(k);
 if(cost>q.quote||v.savings<cost||lanternRemaining(k)<=0||q.kind==='shop'&&boughtBy(v,k)){
  v.marketWait=fairSlot();
  return finishOuting(v,'到店时价格或余量变了，这趟没有花钱。')
 }
 const b=fairDay().bought;b[k]=(b[k]||0)+1;
 v.savings-=cost;q.paid=cost;
 if(q.kind==='thanks'){
  homeEvent(v,'用自己的工钱在海盐烘焙坊花 '+cost+' 枚买了海莓蛋糕。');
  return changeOuting(v,'deliver')
 }
 v.lastItem=k;
 const i=lanternStock.indexOf(k);
 if(i<2){v.clothes=(v.clothes||0)|(1<<(i+2));v.wear=i+2}
 else (v.keeps??={})[k]=clock();
 const thing=lanternLabel(k);
 guestMilestone(v,'去杂货铺花 '+cost+' 枚买下了'+thing+'。','我在货架前看了好一会儿，最后选了'+thing+'。'+(i<2?'穿着新衣走在海风里，连尾巴也忍不住轻轻摆。':'想把它摆在窗边，每天早晨都能看见。'));
 return changeOuting(v,'bring')
}
function sailAway(v,t){
 const q=v.outing,span=journeyLengths[q.duration],name=passagePlaces[q.place][0];
 v.journey={place:q.place,left:t,cardAt:t+Math.floor(span/3),backAt:t+span};
 payday(v,t);dailyRoutes.delete(v.id);voicesOnMap.delete(visitorId(v));roadPending.delete(v.id);
 guestMilestone(v,'从旧码头启程，前往'+name+'。','行李里装着'+roomKeepsakes[v.story][0]+'。船离开旧码头时，我回头看了看鲸湾。那里有一扇等我回去的窗。');
 finishOuting(v,travelName(v.id)+'乘船去'+name+'了，房间给她留着。')
}
function checkVoyage(v,t){
 const j=v.journey;
 if(!j)return;
 const [place,scene]=passagePlaces[j.place];
 if(!j.sent&&t>=j.cardAt){
  const note='溟月，见字好。'+scene+(j.place===v.story?'我又走了一遍小时候的路，回去慢慢讲给你听。':'第一次来这儿，我一直在想，你会喜欢哪一处风景呢？');
  j.sent=true;v.post={place:j.place,at:j.cardAt,note};
  journalPage(v,place+'｜'+note,j.cardAt,'postcard');
  guestMilestone(v,'从'+place+'寄回了一张明信片。','今天把'+place+'的风景装进了一张小卡片。盖上邮戳的时候，忽然很想念鲸湾。');
  save();refreshLantern(v);
  if(t<j.backAt)show('收到了'+travelName(v.id)+'从'+place+'寄来的明信片。',5000)
 }
 if(t<j.backAt)return;
 // The room and job stay reserved. A shift ending while the traveler is away is unpaid.
 payday(v,j.backAt);
 delete v.journey;
 const p=doorPlace('dock');
 v.outing={kind:'return',place:j.place,start:t,progress:0,...p};
 startDayRoute(v,t);homeEvent(v,'搭船回来，在旧码头下了船。');
 save();refreshLantern(v);show(travelName(v.id)+'回来了，正带着伴手礼来找你。',5200)
}
function acceptGift(v){
 const q=v.outing,thanks=q.kind==='thanks',name=travelName(v.id);
 const [place,,k]=thanks?['海盐烘焙坊',0,'cake']:passagePlaces[q.place],item=wares[k]?.[0]||'月牙贝壳';
 if(k==='shell')shells++;else changeStock(k,1);
 pierMods.souvenirs?.incoming?.(k,'guest',v);
 if(thanks)v.thanked=clock();else v.reunions=(v.reunions||0)+1;
 const line=thanks?name+'把自己花 '+q.paid+' 枚买的海莓蛋糕交给了溟月。':name+'从'+place+'回来，送给溟月一份'+item+'。';
 guestMilestone(v,line,thanks?'那时候，是溟月为我留了一张床。今天终于能用自己的工钱买一份海莓蛋糕，亲手送给她。':'在'+place+'挑的'+item+'已经交到溟月手里了。跟她说出「我回来了」，这趟旅程才算结束。');
 v.greetingUntil=clock()+5100;
 speak(visitorId(v),thanks?'给你！谢谢你让我在这里有了家。':'我回来啦！这是从'+place+'带给你的。',4700);
 speak('me',thanks?'这块蛋糕我会慢慢吃的，谢谢你。':'欢迎回来，我也很想你！',3700,2150);
 mood(4);recordDay(line,'friend');keep('me',line);refreshHud();finishOuting(v,line)
}
function arriveHome(v){
 const q=v.outing,house=q.house;
 if(!validOuting(v,q))return finishOuting(v,'钥匙没能交接，住所和积蓄都保留了。');
 if(q.stage==='pack')return changeOuting(v,'move');
 const old=homeTitle(v);v.home=house;v.homeUntil=clock()+120000;v.savings-=homeFee;renumberBeds();
 const name=homeTitle(v);
 guestMilestone(v,'从'+old+'搬进了'+name+'，交了 '+homeFee+' 枚安家费。','第一次打开'+name+'的门。'+lanternHomes[house-1][5]+'从前的小物件都带来了，今晚想给自己留一盏灯。');
 v.greetingUntil=clock()+4800;recordDay(travelName(v.id)+'搬进了'+name+'。','movein',{mirror:!!pierMods.leases?.finished,actors:[visitorId(v)],place:guestHome(v)},'move-'+ v.id);
 finishOuting(v,travelName(v.id)+'住进了'+name+'。可以去新家坐坐了。')
}
function completeErrand(v,s,t,dt){
 const q=v.outing,w=q.kind==='aid'&&streetGuest(q.target);
 if(q.kind==='aid'&&(!w||!roadAlive(w)||w.critical))return finishOuting(v);
 if(!s||!trialSafe(v)||!dt)return;
 saveGuestPosition(v,s);
 if(w&&(!safeGuest(w)||q.stage==='walk'&&s.room!=='town'))return;
 if(w&&q.stage==='walk')escortStep(w,v,s,dt);
 const target=guestTarget(v);
 if(!target||target.room!==s.room||s.nextRoom)return;
 const delivery=guestPackage(v),give=w&&['meet','guide','umbrella'].includes(q.stage);
 if(delivery){
  if(!inRoom(v)||guestDistance(s,hero.x,hero.y)>2||S.danger||S.swim||S.echo||dash||resting||flight||lift)return;
  if(s.steps.length)s.steps=[]
 }else if(give){
  if(guestDistance(s,w.x,w.y)>1.8)return;
  s.steps=[];w.wait=t+3500;w.path=[]
 }else if(s.steps.length||guestDistance(s,target.x,target.y)>.08)return;
 if(w&&q.stage==='walk'){
  // The escort steps to the side after reaching the front door.
  if(!q.atGate){q.atGate=true;return changeOuting(v,'walk')}
  if(guestDistance(w,places.inn.gx,places.inn.gy)>.20)return
 }
 if((q.kind==='lease'||q.rent)&&pierMods.leases?.advance?.(v,s,t,dt))return;
 q.progress+=dt;
 if(q.progress+1e-7<(q.kind==='journal'?writingSeconds:q.kind==='bloom'?bloomSeconds:q.kind==='move'?2.4:1.45))return;
 if(q.kind==='journal'){
  if(writtenToday(v)||!journalPage(v,penThought(v,t),t))return finishOuting(v);
  v.entryDay=workDay(t);
  homeEvent(v,'在'+homeTitle(v)+'写下了今天的日记。');
  return finishOuting(v,q.auto&&!inRoom(v)?'':travelName(v.id)+'写完了今天的日记。')
 }
 if(delivery)return acceptGift(v);
 if(w)return neighborAid(v,w,s,t);
 if(q.kind==='move')return arriveHome(v);
 if(q.kind==='sail')return sailAway(v,t);
 if(q.kind==='shop'&&q.paid){
  if(shelfGoods.includes(q.item))(v.roomStyle??={}).display=shelfCode(q.item);
  return finishOuting(v,travelName(v.id)+'把'+lanternLabel(q.item)+'带回了'+homeTitle(v)+'。')
 }
 if(q.kind==='shop'||q.kind==='thanks')return personalPurchase(v);
 if(q.kind==='bloom'){
  if(bloomCount(v)>=2)return finishOuting(v);
  v.blooms=bloomCount(v)+1;v.bloomDay=workDay(t);v.savings+=bloomReward;
  guestMilestone(v,'在集市花摊包好花束，挣到了 '+bloomReward+' 枚。','学着把花枝剪成一样长。'+(v.blooms===1?'第一位客人挑走了最漂亮的那束，连声说喜欢。':'这一次扎好了蝴蝶结，终于没有散开。')+'现在口袋里有 '+v.savings+' 枚了。');
  finishOuting(v,travelName(v.id)+'在花摊挣了 '+bloomReward+' 枚，已经放进她自己的口袋。')
 }
}
function chooseGuestActivity(t){
 const a=S.isle;
 if(!sheet.hidden||now<nextNeighborChoice||paused||document.hidden||window.pcBackground||S.danger||healthState())return;
 nextNeighborChoice=now+18000;
 const h=new Date(t).getHours(),evening=h===20||h===21;
 if(!evening&&!a.allowHelp&&!a.allowGiving&&!a.allowShopping)return;
 const w=a.allowHelp&&welcomeRoad();
 const willing=a.locals.filter(v=>!pierMods.notices?.reserved?.(v)&&!todayWork(v)&&guestFree(v)&&!(v.idleAfter>t)&&!lifting(v)&&!(dailyRoutes.get(v.id)?.rest>now)).sort((a,b)=>(a.lastChoice||0)-(b.lastChoice||0));
 for(const v of willing){
  if(w&&beginOuting(v,{kind:'aid',target:w.id},true)){v.lastChoice=t;save();return}
  if(evening&&atHome(v)&&!dailyRoutes.get(v.id)?.steps.length&&beginOuting(v,{kind:'journal'},true))return;
  if(h<7||h>=22||v.marketWait>=fairSlot()||v.shoppingDay>=workDay(t))continue;
  const options=[];
  if(a.allowGiving&&!v.thanked)options.push({kind:'thanks'});
  if(a.allowShopping){
   const pref=[v.story%2,1-v.story%2,...Array.from({length:4},(_,n)=>2+(v.story+n)%4)];
   for(const i of pref)options.push({kind:'shop',item:lanternStock[i]})
  }
  for(const task of options)if(beginOuting(v,task,true)){
   v.shoppingDay=workDay(t);v.lastChoice=t;save();return
  }
 }
}
function lanternTick(dt){
 const t=clock(),elapsed=t-lanternLast;lanternLast=t;
 if(paused||document.hidden||window.pcBackground)return;
 const tick=elapsed>=0&&elapsed<=1500&&dt>0&&dt<=.25?dt:0;
 const check=now>=nextLantern;
 for(const v of S.isle.locals){
  if(v.journey){if(check)checkVoyage(v,t);continue}
  if(v.outing)completeErrand(v,dailyRoutes.get(v.id),t,tick)
 }
 if(check){
  nextLantern=now+380;foldCloset();chooseGuestActivity(t);
  if(!sheet.hidden){liveLantern();
   if(now>=lastGuestRefresh&&sheet.querySelector('[data-traveler]')){travelIcons();lastGuestRefresh=now+520}
  }
 }
}

