// 星灯旅舍 · A bed number is a label. Skills, possessions and agreements follow the traveler ID.
(()=>{
'use strict';
const rentFee=4,rentDays=3,goodsPrice=3,lessonSeconds=12,openSeconds=240;
const profileSkills=[
 ['辨火候','我常把炉边第一口热食让给等船的人。',0],
 ['记地址','我替行李系过纸签，船换了几趟，包裹也能回家。',1],
 ['配花草','风凉的时候，晒干的花也能泡出一点春意。',2],
 ['挑渔线','指头捻一下，就能知道哪根渔线最结实。',3],
 ['串彩珠','那年在滩头，我学会了给海玻璃打一个不伤手的结。',4],
 ['算零账','我在船上管过公用的小钱匣，一笔也没少过。',5],
 ['装麦袋','路过一座磨坊，我学会了怎么让麦袋不落一粒粉。',6],
 ['认脚印','踩着草尖上一串小印子，迷路的羊也找得回来。',7],
 ['讲旧物','每到一个港口，我都爱问当地的老人，那些旧东西是谁留下的。',8],
 ['叠方巾','我在路上的旅店搭过手，能把毛巾叠成一只小船。',9]
];
const get=v=>S.leases?.rows?.[v?.id];
const keepRow=v=>(S.leases.rows[v.id]??={});
const nameOf=v=>travelName(v.id);
const day=()=>workDay(clock());
const keyOf=v=>'loft'+v.id;
const roomNames=['小海窗','凌波阁','暖茶居','栗子屋','云灯间','白帆阁'];
const houseOf=v=>v?.home&&get(v)?.rent?.[0]===v.home?get(v).rent:null;
const earned=v=>v.shifts>0||v.blooms>0||get(v)?.sold>0;
const canBegin=v=>guestFree(v)&&!S.echo&&!S.swim&&!(dailyRoutes.get(v.id)?.rest>now);
const idPart=x=>Number.isSafeInteger(+x)&&+x>0&&String(+x)===String(x);
let nextCheck=0,nextChoice=0,lastPage='',lastUi=0;

function secondary(v){
 const pool=profileSkills.filter(a=>a[2]!==favoriteJob(v));
 return pool[Math.floor(seed(v.id,v.story,317)*pool.length)]
}
function jobOrder(v){
 const first=favoriteJob(v),next=secondary(v)[2];
 return [first,next,...openings.map((_,i)=>(i+v.id)%openings.length).filter(j=>j!==first&&j!==next)]
}
function mentorOf(v){
 const ids=[v.aidFrom,v.guideId,v.aidTo,v.shared?.id,v.partner];
 return ids.map(id=>id&&lodger(id)).find(a=>a&&a!==v)
}
function reply(v,q){
 if(!v?.settled||lodger(v.id)!==v)return '';
 if(/另一门|另一个本领|还会什么|第二.*手艺|其他.*工作|第二志愿/.test(q)){
  const [skill,line,j]=secondary(v);return '除了'+oldTrades[v.story][2]+'，我也学过'+skill+'。'+line+'要是心仪的班次满了，我想去'+maps[openings[j][0]].name+'试试。'
 }
 const r=get(v),rent=houseOf(v);
 if(/租金|房租|短租|租约|续租/.test(q))return rent?'我租下了'+homeTitle(v)+'，每三天交 '+rentFee+' 枚。'+(rent[1]<=day()?'到续租的时候啦，先听听我的打算吧。':'还有 '+(rent[1]-day())+' 天。'):v.home?'这间屋子已经安顿下来了，不用交日租。':'旅舍包吃住，我可以慢慢攒自己的房租。';
 if(/小铺|自己开店|生意|卖过什么/.test(q))return r?.sold?'我的小铺卖过 '+r.sold+' 件手作。第一次收钱时，手心里全是汗呢。':v.job>=0?'想在'+maps[openings[v.job][0]].name+'门口摆个小铺。我正在学做'+craftNames[v.job]+'。':'我想从试工学起，再开一家自己的小铺。';
 if(/结伴|约见|再碰面|再见她/.test(q)&&r?.met)return '上次约在喷泉旁，我和'+travelName(r.met)+'又见了一面。我们都还记得最初的那段路。';
 return ''
}
function isFestive(v){
 if(!v?.settled||v.journey||v.outing||v.trial||v.water||todayWork(v)||guestBedtime()||wetSky(seaWeather()))return false;
 const choice=get(v)?.dress||0;
 return choice===1||choice===0&&eventNow()===2
}
function note(v,title,body,place,token,scope='private',extra=[]){
 return bayEvent({kind:'lodging',title,body,place,scope,actors:[visitorId(v),...extra],key:'inn-'+v.id+'-'+token})
}

// Opening a door creates a distinct walkable map. Only a small layout is serialized.
// Rooms share the inn's immutable floor texture, never its navigation grid or its objects.
const fittings=[['海盐软椅',0,'sit','在软椅边坐下来，听见了走廊里的脚步声。'],['绣球花',2,'water','给盆里的绣球浇了一点水。'],['漂流书架',5,'write','翻到了夹着海草书签的那一页。']];
const defaultFloor=[9*13+2,3*13+8,10*13+8];
function roomSlots(v){return get(v)?.spots||defaultFloor}
function address(v){return v&&(get(v)?.room&&maps[keyOf(v)]?keyOf(v):'')}
function loftStation(v,goal){
 if(maps[goal].loft!==v.id)return [6,10];
 if(v.outing?.kind==='journal')return [9,7];
 return guestBedtime()?[4,5]:[7,7]
}
function setTitle(m,v){
 m.name=v&&!v.home?nameOf(v)+'的'+roomNames[(v.id+v.story)%roomNames.length]:'星灯旅舍 · 空房';
 places[m.id].label=m.name
}
function install(m,positions){
 for(const o of m.things.filter(a=>a.type==='deco')){cell(m,o.x,o.y).solid=false;delete places[o.id]}
 m.things=m.things.filter(a=>a.type!=='deco');
 for(const [i,k] of positions.entries()){
  const x=k%13,y=Math.floor(k/13);
  if(!Number.isInteger(k)||!between(x,1,11)||!between(y,2,11)||!free(m,x,y)||m.things.some(o=>o.label&&o.gx===x&&o.gy===y))return false;
  const o=add(m,'suite'+m.loft+'item'+i,'deco',x,y,1,1,fittings[i][0]);o.item=fittings[i][1]
 }
 // A sprite is over two tiles tall. Stand beside the furnishing so the action stays visible.
 for(const o of m.things.filter(a=>a.type==='deco')){
  // The shared can pours left. Keep its user on the right of the flower.
  if(o.item===2){o.gx=o.x+2;o.gy=o.y;if(!free(m,o.gx,o.gy))return false;continue}
  const side=o.x<6?2:-2;
  for(const [dx,dy] of [[side,0],[-side,0],[side,1],[-side,1],[0,2]]){
   const x=o.x+dx,y=o.y+dy;
   if(!free(m,x,y)||m.things.some(a=>a!==o&&a.label&&a.gx===x&&a.gy===y)||x===6&&y>=12)continue;
   o.gx=x;o.gy=y;break
  }
 }
 const targets=m.things.filter(o=>o.label).map(o=>[o.gx,o.gy]);
 targets.push([4,5],[7,7],[6,8],[6,12],[6,13]);
 if(m===map)targets.push([Math.round(hero.x),Math.round(hero.y)]);
 const visitor=S.isle?.locals?.find(v=>v.id===m.loft),s=visitor&&dailyRoutes.get(visitor.id);
 if(s?.room===m.id)targets.push([Math.round(s.x),Math.round(s.y)]);
 return targets.every(pos=>astar(m,6,13,...pos))
}
function buildRoom(v){
 const id=keyOf(v);
 if(maps[id])return maps[id];
 const m=maps[id]={id,loft:v.id,w:13,h:15,cells:[],things:[],bg:maps.inn.bg};
 // A second destination at the same street entrance represents the stair to this room.
 places[id]={...places.inn,id,type:id};
 setTitle(m,v);
 init(m);
 add(m,'out'+id,'exit',5,14,3,1,'下楼出门',6,13,false);
 add(m,'suite'+v.id+'bed','bed',1,3,3,4,'床边',2,7);
 add(m,'suite'+v.id+'glass','window',5,2,3,1,'海窗',6,3);
 add(m,'suite'+v.id+'shelf','table',8,5,3,2,'展台',9,7);
 add(m,'suite'+v.id+'bag','shelf',10,10,2,2,'行李',11,12);
 add(m,'','pot',1,12);
 if(!install(m,roomSlots(v))){delete keepRow(v).spots;install(m,defaultFloor)}
 return m
}
function discardRoom(m){
 for(const o of m.things)if(o.id)delete places[o.id];
 delete places[m.id];delete maps[m.id]
}
function restore(d){
 // Called before wake chooses its map. Do not depend on a restored active route.
 validateRows();
 const a=S.leases?.rows;
 for(const m of Object.values(maps))if(m.loft)discardRoom(m);
 if(!a||!S.travel||!Array.isArray(S.isle?.locals))return;
 for(const v of S.isle.locals)if(a[v.id]?.room&&!v.home&&idPart(v.id))buildRoom(v);
 if(/^loft\d+$/.test(d.map)&&!maps[d.map]){d.map='inn';d.x=6;d.y=12}
}
function visitRoom(v){
 if(healthState()||S.swim||S.echo||stunned()||lift||flight)return show('先照顾好自己，等会儿再来坐坐。');
 if(v.home)return go(guestHome(v));
 const r=keepRow(v),first=!r.room;
 r.room=1;const m=buildRoom(v);setTitle(m,v);
 if(first){
  const s=dailyRoutes.get(v.id);
  if(s?.room==='inn'&&!v.outing&&!v.trial&&!s.steps.length&&!s.nextRoom&&!lifting(v)&&!v.drop&&!(s.rest>now)&&guestDistance(s,...station(v,'inn'))<.2){
   // At her own bed on the corresponding floor, the interior replaces the shared room view.
   s.room=s.goal=m.id;[s.x,s.y]=loftStation(v,m.id);s.steps=[];s.nextRoom='';s.retry=0
  }
  save()
 }
 if(map===m){closePanel();follow();return show('点家具可以坐下、翻书、浇花。')}
 go(m.id)
}

function arrange(v,i,x,y){
 if(v.home||!address(v)||!fittings[i]||!Number.isInteger(x)||!Number.isInteger(y)||!between(x,1,11)||!between(y,2,11))return false;
 const m=maps[keyOf(v)];
 if(map===m&&(walking||dash||lift||flight||resting||stunned()))return false;
 if(S.isle.locals.some(a=>{const s=dailyRoutes.get(a.id);return s?.room===m.id&&(s.steps.length||s.nextRoom||a!==v||a.outing||lifting(a))}))return false;
 const next=roomSlots(v).slice();next[i]=y*13+x;
 if(!install(m,next)){install(m,roomSlots(v));return false}
 keepRow(v).spots=next;save();return true
}
function activity(id){
 if(!map.loft||!id.startsWith('suite'))return false;
 const v=lodger(map.loft),o=places[id];
 if(!v||v.home||address(v)!==map.id||!o||o.map!==map.id){show('房间已经腾出来了，回旅舍看看门牌吧。');return true}
 if(o.type==='deco'){
  const i=fittings.findIndex(a=>a[1]===o.item),[title,,pose,line]=fittings[i];
  hero.face=hero.x<o.cx?'right':hero.x>o.cx?'left':'back';playPose(pose,4100);show(line);
  if(!cool('loftUse'+i,60)){
   mood(1,1);recordDay('在'+nameOf(v)+'的房间，'+line,'visit');
   const present=inRoom(v)&&neighborLife(v)!=='熟睡'&&!lifting(v);
   if(present)speak(visitorId(v),['小椅子就是留给你的。','谢谢，下回开了花一起看。','那本我也喜欢！'][i]);
   bayEvent({kind:'lodging',place:map.id,title,body:'溟月在'+map.name+'，'+line,actors:present?['hero',visitorId(v)]:['hero'],scope:'private'})
  }
 }else if(!auto){
  guestRoom(v.id);
  roomAction('look',v.id+'-'+({shelf:0,window:1,bed:2,table:3}[o.type]??0))
 }
 return true
}

// Daily routes, movement, cancellation, paid purchases and the tide clock belong to lantern.js.
// These new errands use its actor, remaining path, save point and arrival guards.
const stock=(v,j=v.job)=>j>=0?((get(v)?.goods||0)>>(2*j))&3:0;
const levels=(v,j=v.job)=>j>=0?Math.max(v.crafts?.[j]?1:0,((get(v)?.skills||0)>>(2*j))&3):0;
function setCount(r,key,j,n){r[key]=((r[key]||0)&~(3<<(j*2)))|(clamp(n,0,3)<<(j*2))}
function activeTask(v,task){return v?.outing?.kind==='lease'&&v.outing.task===task}
function byDoor(place){
 const o=places[place];
 for(const [dx,dy] of [[3,0],[-3,0],[-2,0],[1,0],[3,1],[-3,1],[-2,1],[0,1],[0,0]]){
  const x=o.gx+dx,y=o.gy+dy;if(free(town,x,y))return {x,y}
 }
}
function pairSpots(){
 const o=places.fountain;
 for(const dy of [1,2,3,0])for(const dx of [0,1,-1,2,-2]){
  const x=o.gx+dx,y=o.gy+dy;
  if([x-1,x,x+1].every(a=>free(town,a,y)))return [{x:x-1,y},{x:x+1,y}]
 }
}
function peers(v,q=v?.outing){
 if(!q||q.task!=='meet')return;
 const u=lodger(q.peer),other=u?.outing;
 if(activeTask(u,'meet')&&other.peer===v.id&&other.start===q.start&&q.lead!==other.lead)return u
}
function target(v){
 const q=v.outing;
 if(q.task==='class'&&openings[q.job]){
  const [x,y]=trialSpot(v);return {room:openings[q.job][0],x,y}
 }
 if(['stand','meet'].includes(q.task))return {room:'town',x:q.goal.x,y:q.goal.y};
 if(['renew','keep','back'].includes(q.task))return {room:'inn',x:6,y:10};
 return null
}
function visitStall(v){
 if(v?.outing?.kind!=='lease'||!['class','stand','meet'].includes(v.outing.task))return false;
 if(healthState()||S.swim||S.echo||condition||rescue){care();return true}
 if(stunned()||lift||flight||paused||fear()){show('先缓一缓，再去看看她。');return true}
 const goal=target(v),m=maps[goal.room],door=places[map.id];
 const [x0,y0]=map===m?[Math.round(hero.x),Math.round(hero.y)]:m===town?[door.gx,door.gy]:[6,12];
 let pos;
 for(const [dx,dy] of [[3,1],[-3,1],[3,0],[-3,0],[2,2],[-2,2],[0,4],[0,3]]){
  const x=goal.x+dx,y=goal.y+dy;
  if(!free(m,x,y)||m.things.some(o=>o.label&&o.gx===x&&o.gy===y)||m===town&&reserved.has(y*W+x))continue;
  if(v.outing.task==='meet'&&Math.hypot(x-((v.outing.lead?2:-2)+goal.x),y-goal.y)<2)continue;
  if(astar(m,x0,y0,x,y)){pos={gx:x,gy:y};break}
 }
 if(!pos){show('附近没有合适的位置，等大家让开一点。');return true}
 cancel();closePanel();follow();
 if(map!==m){
  if(map!==town)todo.push(places['out'+map.id]);
  if(m!==town)todo.push(places[m.id])
 }
 todo.push({type:'pierStop',id:'watchLease'+v.id,page:'leases',tenant:v.id,when:v.outing.start,map:m.id,...pos,label:'看看'+nameOf(v)});
 next();return true
}
function arrive(o){
 const v=lodger(o.tenant);
 if(!v||map.id!==o.map||v.outing?.kind!=='lease'||v.outing.start!==o.when){show('这一趟已经结束了。');return}
 const dest=target(v);
 hero.face=hero.x===dest.x?'back':hero.x>dest.x?'left':'right';
 playPose('wave',1400);
 show(inRoom(v)?nameOf(v)+' · '+status(v):'到了，等'+nameOf(v)+'过来吧。');
 save()
}
function label(v){
 const q=v.outing,j=q.job;
 if(q.task==='class')return q.progress?'练习 · '+craftNames[j]+' '+Math.floor(q.progress)+' / '+lessonSeconds+' 秒':'去'+maps[openings[j][0]].name+'练手艺';
 if(q.task==='stand'){
  const remaining=Math.max(0,Math.ceil(openSeconds+2-q.progress));
  return q.open?'开张 · 余 '+stock(v,j)+' 件 · '+Math.floor(remaining/60)+' 分 '+String(remaining%60).padStart(2,'0')+' 秒':'去'+maps[openings[j][0]].name+'门口摆货'
 }
 if(q.task==='meet')return '与'+travelName(q.peer)+'在喷泉边相约';
 return {renew:'去旅舍续租',back:'带行李回旅舍',keep:'去前台办常住'}[q.task]||'准备回家'
}
function detail(v){
 const q=v.outing;
 if(q.rent)return '先回房间拿行李，抵达新家再交 '+rentFee+' 枚，租期三天。';
 if(q.task==='class')return '走到自己的工位，练习 '+lessonSeconds+' 秒。离开游戏会暂停。';
 if(q.task==='stand')return q.open?'每件 '+goodsPrice+' 枚。卖完收摊，没卖出的货可以下回再摆。':'到店门口摆好货架再开张。';
 if(q.task==='meet')return '等两人在喷泉旁站稳，把那句谢谢当面说完。';
 if(q.task==='back')return '入住前还会确认有空床。床位已满会留在原来的家。';
 return '走到星灯旅舍前台才交 '+q.price+' 枚，只用她自己的积蓄。'
}
function workLook(v){
 return activeTask(v,'class')||activeTask(v,'stand')?v.outing.job+4:undefined
}
function pose(v){
 const q=v.outing;
 if(q.task==='class'||q.task==='stand')return now%2400<1600?2:3;
 if(q.task==='back')return 20;
 return now%2400<1800?11:10
}
function cost(v,task){
 if(task==='rent'||task==='renew')return rentFee;
 if(task==='keep'&&houseOf(v))return homeFee-rentFee;
 return 0
}
function assign(v,info,t){
 const s=dailyRoutes.get(v.id)||startDayRoute(v,t);
 v.outing={kind:'lease',start:t,progress:0,...info};
 resetVisit(v);saveGuestPosition(v,s);planOuting(v,s,t)
}
function canLease(v,n){
 return earned(v)&&v.savings>=rentFee&&lanternHomes[n-1]&&v.home!==n&&!houseReserved(n,v)
}
function mayOpen(v){
 return v.job>=0&&levels(v)>=2&&stock(v)>0&&!S.isle.locals.some(u=>u!==v&&activeTask(u,'stand')&&u.outing.job===v.job)
}
function start(v,task,n,automatic=false){
 if(!canBegin(v))return false;
 const t=clock(),job=v.job;
 if(task==='rent'){
  if(!Number.isInteger(n)||!canLease(v,n))return false;
  assign(v,{kind:'move',stage:'pack',house:n,rent:true},t)
 }else if(['renew','keep','back'].includes(task)){
  const a=houseOf(v),price=cost(v,task);
  if(!a||price>v.savings||task==='renew'&&a[1]>day()||task==='back'&&!hasInnBed())return false;
  assign(v,{task,house:v.home,price,auto:automatic},t)
 }else if(task==='class'){
  if(!openings[job]||stock(v)>=3)return false;
  assign(v,{task,job},t)
 }else if(task==='stand'){
  if(!mayOpen(v)||stormSky(seaWeather()))return false;
  const goal=byDoor(openings[job][0]);
  if(!goal)return false;
  assign(v,{task,job,goal},t)
 }else if(task==='meet'){
  const u=mentorOf(v),points=pairSpots();
  if(!u||u.id!==n||!canBegin(u)||!points||stormSky(seaWeather())||[u,v].some(a=>get(a)?.metDay>=day()))return false;
  assign(v,{task,goal:points[0],peer:u.id,lead:true},t);
  assign(u,{task,goal:points[1],peer:v.id,lead:false},t)
 }else return false;
 save();refreshLantern(v);return true
}
function commitLease(v,q,t){
 if(!canLease(v,q.house))return finishOuting(v,'到门口时发现条件变了，保留原来的住处和积蓄。');
 if(q.stage==='pack')return changeOuting(v,'move');
 const old=homeTitle(v),r=keepRow(v);
 v.savings-=rentFee;v.home=q.house;v.homeUntil=t+120000;
 r.rent=[q.house,workDay(Math.max(t,q.start))+rentDays];delete r.renew;delete r.room;
 renumberBeds();
 const name=homeTitle(v);
 guestMilestone(v,'从'+old+'搬到'+name+'，用自己的工钱交了 '+rentFee+' 枚房租。','我把钥匙攥了一路。这几天想试试，住在'+name+'，早晨第一眼会看见什么。');
 recordDay(nameOf(v)+'搬进了'+name+'。','movein',{mirror:true},'move-'+ v.id);
 finishOuting(v,nameOf(v)+'搬到了'+name+'。原来的位置空出来了。')
}
function frontDesk(v,q,t){
 const a=houseOf(v),r=keepRow(v);
 if(!a||v.home!==q.house||q.price!==cost(v,q.task)||v.savings<q.price||q.task==='renew'&&a[1]>day())
  return finishOuting(v,'租期或余额有变化，前台没有收钱。');
 const home=homeTitle(v);
 if(q.task==='back'){
  if(!hasInnBed())return finishOuting(v,'旅舍刚好住满了，保留现在的小屋。');
  delete v.home;delete r.rent;delete r.renew;v.homeUntil=t+120000;renumberBeds();
  guestMilestone(v,'退还了'+home+'的钥匙，住回星灯旅舍。','晚上有人在走廊轻轻说晚安。回到旅舍，又有人作伴了。');
  note(v,'星灯旅舍等到老朋友',nameOf(v)+'从'+home+'搬回星灯旅舍。','inn','back-'+q.start,'public');
  return finishOuting(v,'前台交了新钥匙，'+nameOf(v)+'住回旅舍了。')
 }
 v.savings-=q.price;
 if(q.task==='renew'){
  a[1]=workDay(t)+rentDays;
  guestMilestone(v,'在前台交了 '+q.price+' 枚，给'+home+'续了三天。','我喜欢清晨的窗光，想再多住几天。');
  note(v,'续了三天',nameOf(v)+'到星灯旅舍续了'+home+'的租约。','inn','renew-'+a[1]);
  return finishOuting(v,nameOf(v)+'在'+home+'续住三天。')
 }
 delete r.rent;delete r.renew;
 guestMilestone(v,'补齐了 '+q.price+' 枚安家费，在'+home+'常住。','刚才在前台填地址，我终于知道要写哪一扇窗了。');
 note(v,'常住鲸湾',nameOf(v)+'决定把'+home+'当作长住的家。',guestHome(v),'stay-'+q.start,'public');
 finishOuting(v,'常住手续办好了。以后不用续租。')
}
function completeLesson(v,q,t){
 const j=q.job;
 if(j!==v.job||!openings[j]||stock(v)>=3)return finishOuting(v,'工位或货架变了，先收好工具。');
 const r=keepRow(v),prior=levels(v,j),next=Math.min(3,prior+1),qty=Math.min(3-stock(v),next===3?2:1);
 setCount(r,'skills',j,next);setCount(r,'goods',j,stock(v,j)+qty);
 const product=craftNames[j],place=openings[j][0];
 guestMilestone(v,'在'+maps[place].name+'练成'+qty+'件'+product+'。'+(prior===1?'可以试着摆摊了。':''),['第一件放进箱子时，指尖还有点发紧。','我学会了独立收尾。想把'+product+'摆给大家看。','师傅让我自己挑材料，今天做起来顺手多了。','这次做得快了些，我把最满意的那件放在最上面。'][prior]);
 note(v,'练习'+product,nameOf(v)+'在'+maps[place].name+'做好了'+qty+'件'+product+'。',place,'class-'+q.start);
 finishOuting(v,product+'装进了货箱。'+(prior===1?'可以开小铺了。':''))
}
function together(v,q){
 const u=peers(v);
 if(!u||!q.lead)return;
 const spoken=(u.id===v.aidFrom?'我还记得那块面包。今天换我等你。':u.id===v.guideId?'还记得你领我到旅舍的那天吗？':'这回，我一眼就认出了你。');
 const line=nameOf(v)+'和'+nameOf(u)+'在喷泉边又见面了。';
 for(const [a,b] of [[v,u],[u,v]]){
  const r=keepRow(a);r.met=b.id;r.metDay=day();
  a.partner=b.id;a.shared={id:b.id,day:localDate(clock()),line};
  guestMilestone(a,line,a===v?spoken:'今天是'+nameOf(v)+'先认出了我。我一路上都在想，这趟没白来。')
 }
 note(v,'喷泉边的再会',line,'fountain','meet-'+q.start,'private',[visitorId(u)]);
 if(map===town){speak(visitorId(v),spoken,4400);speak(visitorId(u),'那以后，我们还约在这里吧。',3900,1800)}
 finishOuting(v,line)
}
function atTarget(v,s=dailyRoutes.get(v.id)){
 if(!s||s.steps.length||s.nextRoom||!trialSafe(v))return false;
 const p=target(v);
 return !!p&&s.room===p.room&&guestDistance(s,p.x,p.y)<.08
}
function advance(v,s,t,dt){
 const q=v.outing;
 // Progress is foreground time. A corrected system clock cannot freeze an active walk.
 if(q.task==='meet'){
  const u=peers(v);
  if(!u){finishOuting(v,'对方有事先走了，等会儿再约吧。');return true}
  if(!atTarget(u))return true;
  s.face=q.lead?'right':'left'
 }
 q.progress+=dt;
 if(q.rent){if(q.progress>=2.4)commitLease(v,q,t);return true}
 if(q.task==='class'){if(q.progress>=lessonSeconds)completeLesson(v,q,t);return true}
 if(q.task==='meet'){if(q.progress>=3)together(v,q);return true}
 if(q.task==='stand'){
  if(!stock(v,q.job)||q.job!==v.job||q.progress>=openSeconds+2||stormSky(seaWeather())){
   finishOuting(v,stock(v,q.job)?'收摊了。没卖出的手作已经装回箱子。':'小铺卖完了，准备收摊。');return true
  }
  if(!q.open&&q.progress>=2){
   q.open=true;
   note(v,'街角手作铺',nameOf(v)+'在'+maps[openings[q.job][0]].name+'门前摆出了'+craftNames[q.job]+'。',openings[q.job][0],'open-'+q.start,'public');
   if(map===town)speak(visitorId(v),'刚摆好了，过来看看吧！',3900);
   save();refreshLantern(v)
  }
  return true
 }
 if(q.progress>=2)frontDesk(v,q,t);
 return true
}
function finished(v,q){
 if(q.kind==='move'&&q.stage==='move'&&v.home===q.house){
  const r=get(v);if(r){delete r.room;if(!q.rent){delete r.rent;delete r.renew}}
  note(v,'小巷亮起新灯',nameOf(v)+'搬进了'+homeTitle(v)+'。',guestHome(v),'move-'+q.start,'public')
 }else if(q.kind==='sail'&&v.journey){
  if(q.auto)keepRow(v).nextTrip=Math.max(get(v)?.nextTrip||0,workDay(v.journey.left)+3);
  note(v,'码头送行',nameOf(v)+'从旧码头启程，去往'+passagePlaces[q.place][0]+'。','dock','away-'+v.journey.left,'public')
 }else if(q.kind==='return'&&v.reunions){
  note(v,'重逢',nameOf(v)+'从'+passagePlaces[q.place][0]+'回来，把伴手礼递给了溟月。',map.id,'return-'+q.start,'private',['hero'])
 }else if(q.kind==='aid'&&lodger(q.target)?.guideId===v.id){
  note(v,'带路到星灯旅舍',nameOf(v)+'陪'+travelName(q.target)+'到了旅舍。','inn','guide-'+q.start,'public',[visitorId(lodger(q.target))])
 }
 const u=peers(v,q);
 if(u){delete u.outing;resetVisit(u);u.idleAfter=clock()+26000;refreshLantern(u)}
}
// The customer is charged by shops.js in the same turn, after this final joint check.
function readyStand(v){
 return activeTask(v,'stand')&&v.outing.open&&v.job===v.outing.job&&stock(v)>0&&atTarget(v)&&!stormSky(seaWeather())
}
function pendingOffer(id,good){
 const v=typeof id==='string'&&/^wander\d+$/.test(id)&&lodger(+id.slice(6));
 return !!(v&&activeTask(v,'stand')&&v.outing.open&&v.outing.job===v.job&&good==='craft'+v.job&&stock(v)>0)
}
function stalls(){
 return (S.isle?.locals||[]).filter(readyStand).map(v=>({
  id:visitorId(v),place:openings[v.job][0],good:'craft'+v.job,label:craftNames[v.job],title:nameOf(v)+'的手作铺',price:goodsPrice,qty:stock(v)
 }))
}
function sale(id,rid,good,price){
 if(!/^wander\d+$/.test(id)||!residentKeys.includes(rid)||price!==goodsPrice)return false;
 const v=lodger(+id.slice(6)),o=places[rid];
 if(!v||visitorId(v)!==id||!readyStand(v)||good!=='craft'+v.job||!actorPresent(o)||o.walk)return false;
 const place=openings[v.job][0],door=places[place];
 if(Math.hypot(o.x-door.gx,o.y-door.gy)>4)return false;
 const r=keepRow(v);setCount(r,'goods',v.job,stock(v)-1);
 v.savings+=price;r.sold=(r.sold||0)+1;
 const line=nameOf(v)+'把自己做的'+craftNames[v.job]+'交给了'+people[rid][0]+'。';
 guestMilestone(v,line,r.sold===1?'这是小铺的第一位客人。我把第一笔钱单独数了两遍。':'');
 note(v,'手作小铺',line,place,'sale-'+r.sold,'private',[rid]);
 if(map===town)speak(visitorId(v),'谢谢光顾！',2600);
 return true
}

// Opt-in personal choices. Absence never creates debt and never evicts anybody.
function maySail(v,t){
 const h=new Date(t).getHours();
 return h>=7&&h<20&&!todayWork(v)&&!wetSky(seaWeather())&&!stormSky(seaWeather())&&
  canBegin(v)&&!(v.idleAfter>t)&&workDay(t)>=(get(v)?.nextTrip||0)&&workDay(t)>(get(v)?.attempt||0)&&
  (earned(v)||v.crafts&&Object.keys(v.crafts).length||t-v.settled>=86400000)
}
function choose(t){
 if(!sheet.hidden||S.danger||condition||rescue||lift||flight||S.swim||S.echo)return;
 const d=workDay(t);
 for(const v of S.isle.locals){
  const r=get(v);if(!r)continue;
  if(r.renew&&houseOf(v)?.[1]<=d&&!todayWork(v)&&!guestBedtime()&&!(v.idleAfter>t)&&start(v,'renew',0,true)){
   show(nameOf(v)+'想多住几天，正去旅舍前台。');return
  }
  if(!r.roam||!maySail(v,t)||S.isle.allowHelp&&welcomeRoad())continue;
  const place=v.reunions?(v.story+1+(v.reunions-1)%5)%6:v.story;
  if(beginOuting(v,{kind:'sail',place,duration:0},true)){
   r.attempt=d;save();return
  }
 }
}
function validateRows(){
 if(!S.leases||typeof S.leases!=='object'||Array.isArray(S.leases))S.leases={};
 const l=S.leases;
 if(!l.rows||typeof l.rows!=='object'||Array.isArray(l.rows))l.rows={};
 for(const [id,r] of Object.entries(l.rows)){
  if(!idPart(id)||!r||typeof r!=='object'||Array.isArray(r)||!S.isle?.locals?.some(v=>v.id===+id)){delete l.rows[id];continue}
  if(!Array.isArray(r.spots)||r.spots.length!==3||!r.spots.every(Number.isSafeInteger))delete r.spots;
  if(!Array.isArray(r.rent)||!Number.isSafeInteger(r.rent[1])||!lanternHomes[r.rent[0]-1]){delete r.rent;delete r.renew}
 }
}
function onWake(){
 validateRows();nextCheck=now;nextChoice=now+5000;lastPage='';lastUi=0;
 for(const v of S.isle.locals){
  const r=get(v),q=v.outing;
  if(r?.room&&!v.home)buildRoom(v);
  if(r?.rent&&!houseOf(v)){delete r.rent;delete r.renew}
  if(q?.kind==='lease'){
   const valid=['renew','keep','back'].includes(q.task)||q.task==='class'&&openings[q.job]||
    ['stand','meet'].includes(q.task)&&Number.isInteger(q.goal?.x)&&Number.isInteger(q.goal?.y)&&cell(town,q.goal.x,q.goal.y)&&
      (q.task==='meet'?peers(v,q):openings[q.job]);
   if(!valid||!Number.isFinite(q.start)||!Number.isFinite(q.progress)){delete v.outing;resetVisit(v)}
  }
 }
}
function discardVacancies(){
 for(const id of Object.keys(S.leases.rows))if(!lodger(+id))delete S.leases.rows[id];
 for(const m of Object.values(maps)){
  if(!m.loft)continue;
  const v=lodger(m.loft);
  if(v&&!v.home&&get(v)?.room)continue;
  if(map===m||todo.some(o=>o?.id===m.id||o?.map===m.id)||S.isle.locals.some(a=>tenantRoom(a)===m.id||a.outing?.room===m.id||a.trial?.room===m.id||a.drop?.room===m.id)){
   setTitle(m,null);continue
  }
  discardRoom(m)
 }
}
function tick(dt){
 if(!S.leases||paused||document.hidden||window.pcBackground)return;
 if(now>=lastUi&&!sheet.hidden){
  lastUi=now+320;
  if(sheet.dataset.open==='leaseBook')updatePage();
  else if(sheet.dataset.open==='leaseList')for(const el of sheet.querySelectorAll('[data-lease-guest]')){
   const v=lodger(+el.dataset.leaseGuest);
   if(v)el.textContent=status(v)
  }
 }
 if(now<nextCheck)return;
 nextCheck=now+1300;
 discardVacancies();
 for(const v of S.isle.locals){
  const q=v.outing;
  if(!q)continue;
  if(activeTask(v,'meet')&&!peers(v,q))finishOuting(v,'约好的朋友临时有事，等会儿再见。');
  if(activeTask(v,'stand')&&!q.open&&!free(town,q.goal.x,q.goal.y)){
   const goal=byDoor(openings[q.job][0]);
   if(goal){q.goal=goal;resetVisit(v)}
  }
  if(activeTask(v,'meet')&&q.lead){
   const u=peers(v,q),peer=u?.outing;
   if(peer&&(!free(town,q.goal.x,q.goal.y)||!free(town,peer.goal.x,peer.goal.y))){
    const spots=pairSpots();
    if(spots){[q.goal,peer.goal]=spots;q.progress=peer.progress=0;resetVisit(v);resetVisit(u)}
   }
  }
  if(activeTask(v,'stand')&&(!stock(v,q.job)||stormSky(seaWeather())))finishOuting(v,stock(v,q.job)?'风暴将至，收好货架回屋避雨。':'小铺卖完了，准备收摊。');
  if(q.kind==='sail'&&q.auto&&(stormSky(seaWeather())||wetSky(seaWeather()))){
   finishOuting(v,'天气有变，'+nameOf(v)+'决定改天再出发。')
  }
 }
 if(now>=nextChoice){nextChoice=now+18000;choose(clock())}
}
function draw(){
 if(!map.loft||!S.isle)return;
 const v=lodger(map.loft);
 if(!v||v.home||!address(v))return;
 const s=roomViewState(v);
 if(s.dark){
  p(0,0,T*map.w,V*map.h,s.lamp?'#37225536':'#142d5957');
  if(s.lamp){
   oval(T*11,V*8,37,35,'#ffda7845');oval(T*11,V*8,24,24,'#ffeb983d')
  }
 }
}
function after(o,x,y){
 if(!S.isle)return;
 if(map===town&&maps[o.id]?.lantern){
  const m=maps[o.id],v=homeOwner(m.lantern);
  o.label=m.name+(v?' · '+nameOf(v):'');
  if(v&&houseOf(v)){frame(x-6,y-6,13,5,'#338387',brown);patch(x,y-4,cream)}
 }
 if(o.type==='lodger'){
  const v=o.v,q=v?.outing;
  if(q?.kind!=='lease'||!q.progress||dailyRoutes.get(v.id)?.steps.length)return;
  if(q.task==='class'){
   frame(x-11,y-2,23,5,navy,brown);p(x-10,y-1,Math.floor(21*q.progress/lessonSeconds),3,'#8fe5cc');
   drawTrialCraft(ctx,q.job,x+16,y-2)
  }else if(q.task==='stand'&&q.open){
   const j=q.job,n=stock(v,j),a=x+(o.cx>=places[openings[j][0]].gx?23:-23);
   o.label=nameOf(v)+' · 开张';
   oval(a,y+8,20,3,'#663f3552');
   for(const d of [-1,1]){p(a+14*d-2,y,4,9,brown);p(a+14*d-1,y,2,7,ochre)}
   frame(a-18,y-4,37,9,'#e9ae70',brown);
   for(let i=-2;i<=2;i++)p(a+i*7-3,y-3,7,5,i%2?'#dd6854':cream);
   for(let i=0;i<n;i++)drawTrialCraft(ctx,j,a+(i-(n-1)/2)*12,y-4)
  }
  return
 }
 const owner=map.loft&&lodger(map.loft);
 if(!owner||owner.home||!['bed','window','shelf','table'].includes(o.type))return;
 const v=owner,s=roomViewState(v),days=day()-workDay(v.settled);
 if(o.type==='bed'){
  const [,edge,cloth,band,star]=roomLinen[s.tone];
  frame(x-21,y-30,43,30,cloth,edge);p(x-19,y-28,39,5,band);
  for(let i=-1;i<=1;i++)patch(x+10*i,y-13,star);
  if(days>=3)for(let i=-1;i<=1;i++){p(x+9*i,y-55,2,6,light);patch(x+9*i,y-50,i?cream:'#ef826e')}
 }else if(o.type==='window'){
  for(const side of [-1,1]){p(x+side*21-2,y-34,5,24,roomLinen[s.tone][2]);p(x+side*21-2,y-19,5,2,light)}
  for(let i=0;i<Math.min(3,Math.max(0,days));i++)flower(x-13+6*i,y-8,['#f48776',cream,'#efce51'][i]);
  if(s.dark){for(const d of [-1,1]){p(x+9*d-6,y-27,12,8,'#203063b5');patch(x+9*d-2,y-23,cream)}}
  if(v.shifts){p(x+15,y-25,1,12,brown);patch(x+15,y-13,light)}
 }else if(o.type==='shelf'){
  frame(x-8,y-10,17,9,'#ae674a',brown);p(x-6,y-7,13,2,light);p(x-2,y-12,5,2,brown);
  if(s.lamp){oval(x-7,y-39,18,14,'#fff18150');frame(x-11,y-45,9,10,light);patch(x-7,y-40,white)}
 }else if(o.type==='table'){
  frame(x-14,y-36,29,5,roomLinen[s.tone][2],brown);
  roomMiniature(ctx,x,y-36,s.display>=20?s.display:s.display?5+s.display:v.story);
  if(v.reunions){frame(x-22,y-41,10,7,cream,brown);p(x-20,y-39,6,1,'#4fa6b7')}
 }
}

// Pages use the same resident ID on every control, including when the inn renumbers its beds.
const tabs=[['story','住客'],['home','房间'],['craft','小铺'],['road','旅途']];
const b=(v,k,label,main=false,u='')=>btn('leases/'+k+'/'+v.id+(u!==''?'/'+u:''),label,main?'major':'option');
const actions=(...items)=>'<div class="leaseActions">'+items.filter(Boolean).join('')+'</div>';
const card=(title,body,controls='',icon=0)=>'<article class="leaseCard"><header>'+pierIcon(icon)+'<b>'+title+'</b></header><p>'+body+'</p>'+controls+'</article>';
const occupation=v=>v.job<0?(v.trial?'试工中':'新住客'):v.shifts>=3?'熟手':['学徒','帮手','手艺人','熟手'][levels(v)];
const status=v=>lanternState(v)||neighborLife(v);
const link=v=>'<div class="leaseEntry">'+b(v,'story','旅居手册 · 短租与开铺')+'</div>';
const roomLink=v=>actions(b(v,'visit',v.home?'走进小屋':'走进客房',true),b(v,'home','旅居手册'));
function frontPage(page=0){
 const a=S.isle.locals,limit=6;
 page=clamp(Number.isInteger(page)?page:0,0,Math.max(0,Math.ceil(a.length/limit)-1));
 const homes=a.filter(v=>v.home).length,rented=a.filter(houseOf).length;
 const rows=a.slice(page*limit,page*limit+limit).map(v=>
  '<button class="leaseResident" data-ui="leases/story/'+v.id+'">'+travelIcon(v)+
  '<span><b>'+nameOf(v)+'</b><small>'+guestAddress(v)+' · '+occupation(v)+'</small><small data-lease-guest="'+v.id+'">'+esc(status(v))+'</small></span>'+
  '<i>'+(activeTask(v,'stand')?'小铺':houseOf(v)?.[1]<=day()?'续住':v.journey?'信箱':'›')+'</i></button>').join('');
 openPanel('旅居手册','<section class="leaseBody"><header class="leaseCover">'+pierIcon(10)+'<div><small>星灯旅舍与鲸湾小巷</small><b>一起把日子过下去</b><p>旅舍 '+(a.length-homes)+' / '+beds+'　小屋 '+homes+' / 6　短租 '+rented+'</p></div></header>'+
 (rows?'<p class="leaseHint">点一位住客，去她的房间坐坐，陪她学一门手艺，或听听她想去哪里。</p><div class="leaseList">'+rows+'</div>'+
 actions(page&&btn('leases/list/'+(page-1),'上一页'),page*limit+limit<a.length&&btn('leases/list/'+(page+1),'下一页')):
 card('留一盏灯','旅舍免费包吃住。先邀请一位旅人来鲸湾，或帮正在街上的旅人安顿。',actions(btn('homebook/invite','捎信到码头','major'),btn('travel','旅人名册')),4))+
 actions(btn('isle/folk','星灯旅舍'),btn('pier','小镇手账'))+'</section>','leaseList');
 sheet.dataset.leasePage=page;travelIcons()
}
function storyPage(v){
 const [place,old,skill]=oldTrades[v.story],[extra,line,j]=secondary(v),u=mentorOf(v),r=get(v);
 const lifted=v.job>=0?maps[openings[v.job][0]].name+' · '+shiftNames[v.shift]:'想在'+maps[openings[favoriteJob(v)][0]].name+openings[favoriteJob(v)][1];
 let html=card(place+' · '+old,'「'+esc(line)+'」<br>她擅长'+skill+'，也会'+extra+'。'+lifted+'。心仪的工位满了，自己找工作时会先问问'+maps[openings[j][0]].name+'。',actions(btn('homebook/view/'+v.id,'安家手账'),btn('homebook/jobs/'+v.id,'试工与作品')),14);
 if(u){
  const who=nameOf(u),already=r?.metDay>=day()||get(u)?.metDay>=day();
  const relation=u.id===v.aidFrom?who+'曾把面包分给她。':u.id===v.guideId?who+'曾一路把她带到旅舍。':u.id===v.aidTo?'她曾在路上帮助过'+who+'。':'她在镇上认识了'+who+'。';
  const why=already?'今天已经赴过约。':stormSky(seaWeather())?'风暴过去再到喷泉见面吧。':canBegin(v)&&canBegin(u)?'两人会分别走到喷泉旁，碰面后才会留下日记。':'其中一人正在忙，等她们都空下来再约。';
  html+=card('想再见见'+who,relation+why,actions(!already&&canBegin(v)&&canBegin(u)&&!stormSky(seaWeather())&&b(v,'meet','约在喷泉边',true,u.id),b(u,'story','看看'+who)),9)
 }else html+=card('有人为她留过灯','陪新人回旅舍、分面包，或和邻居聊过天，就有了能约在喷泉边再见的朋友。',actions(btn('lantern/life/'+v.id,'去看看谁需要帮忙')),9);
 const choice=r?.dress||0;
 return html+card('海风节的衣装','晴天闲下来，她会按喜好换上节庆装。雨中、工作、睡觉和出航时，先换回适合的那一套。',
 actions(...['随节日','闲时穿','穿日常装'].map((s,i)=>b(v,'dress',s,choice===i,i)),btn('lantern/closet/'+v.id,'衣橱和动作册')),1)
}
function homePage(v){
 const r=get(v),a=houseOf(v),free=canBegin(v);
 let body='';
 if(!v.home){
  const stay=day()-workDay(v.settled)+1;
  body=card(guestAddress(v)+' · 第 '+Math.max(1,stay)+' 天','免费食宿。进屋后点软椅、绣球或书架。住得越久，窗边的花越多。行李和手作跟她搬家，旅舍会替她记住家具的位置。',
   actions(b(v,'visit','走进客房',true),r?.room&&b(v,'floor','挪动家具',false,0),btn('room/view/'+v.id,'灯与床品'),free&&!writtenToday(v)&&btn('lantern/write/'+v.id,'请她写日记')),10)
 }else{
  const due=a&&a[1]<=day();
  const left=due?'租期已满。可以继续住，前台等她决定，不追收房租。':'租期还剩 '+(a?a[1]-day():0)+' 天，到期后可以续住或回旅舍。';
  const line=a?left+'再付 '+(homeFee-rentFee)+' 枚就能常住。':'已经安家，无需续租，也没有每日房租。';
  body=card(homeTitle(v)+(a?' · 短租':' · 常住'),line,actions(b(v,'visit','走进小屋',true),btn('room/view/'+v.id,'灯与床品')),10);
  if(a)body+=card('房间由她做主','续三天交 '+rentFee+' 枚。自动续租默认关闭，开启后只有在空闲的白天、钱够且走到旅舍前台，才会交房租。'+(!hasInnBed()?'旅舍已满，等空出床位再搬回去。':'搬回旅舍不收费。'),
   actions(due&&free&&v.savings>=rentFee&&b(v,'renew','续住 · '+rentFee+' 枚',true),free&&v.savings>=cost(v,'keep')&&b(v,'keep','常住 · 补 '+cost(v,'keep')+' 枚'),free&&hasInnBed()&&b(v,'back','搬回旅舍'),b(v,'auto','自动续租 · '+(r.renew?'开':'关'),!!r.renew)),7)
 }
 body+=card('在鲸湾小巷试住','一份短租住三天，交 '+rentFee+' 枚。只用她自己挣的钱，拿好行李、走到新家再付。愿意安家也可一次交 '+homeFee+' 枚常住。'+(!earned(v)?'先领一班工资，或去花摊包一束花。':v.savings<rentFee?'还差 '+(rentFee-v.savings)+' 枚。':''),
  actions(btn('lantern/move/'+v.id,'挑常住小屋'),btn('lantern/life/'+v.id,'去花摊帮工')),11);
 body+='<div class="leaseHouses">'+lanternHomes.map(([name,,,color,,note],i)=>{
  const n=i+1,owner=homeOwner(n),guest=houseReserved(n);
  const hint=owner?nameOf(owner)+(houseOf(owner)?'短租中':'的家'):guest?nameOf(guest)+'正在搬来':'钥匙在前台';
  return '<article style="--roof:'+color+'"><b>'+name+'</b><small>'+hint+'</small><p>'+note+'</p>'+
  actions(goBtn(cottageKey(n),'看房'),free&&canLease(v,n)&&b(v,'rent','短租',true,n))+'</article>'
 }).join('')+'</div>';
 return body
}
function craftPage(v){
 const j=v.job,r=get(v),sell=activeTask(v,'stand')&&readyStand(v),free=canBegin(v);
 if(!openings[j])return card('先学一门手艺','在店里试工并留任，或由溟月介绍一份工作。再到工位上练习，亲手把手作放进货箱。',actions(btn('homebook/jobs/'+v.id,'去试工','major'),btn('isle/job/'+v.id,'介绍工作')),11);
 const qty=stock(v),level=levels(v),item=craftNames[j],place=maps[openings[j][0]].name;
 let body='<article class="leaseTrade"><canvas width="16" height="14" data-workpiece="'+j+'"></canvas><div><small>'+place+' · '+occupation(v)+'</small><b>'+item+'</b><p>货箱 '+qty+' / 3　累计售出 '+(r?.sold||0)+' 件</p></div></article>';
 body+=card('跟师傅练习','完成过这份试工可抵一次基础练习。每次在工位练 '+lessonSeconds+' 秒，做出的货和第一件试工作品分开保存。'+(level<2?'还需 '+(2-level)+' 次就能开小铺。':level===2?'已经能独立开小铺，再练一次可学会一次做两件。':'手艺熟了，一次最多装两件。'),
  actions(free&&qty<3&&b(v,'class','到工位练习',true),goBtn(openings[j][0],'去店里')),11);
 const hint=stormSky(seaWeather())?'风暴过后再开摊。':!qty?'货箱空了，先去练习做货。':level<2?'再练练手艺就能摆摊。':!mayOpen(v)&&!sell?'店门口还有别人摆摊，等空出来再来。':'街坊要走到门口，手里的钱够才会买。';
 return body+card('店前的小铺','每件收 '+goodsPrice+' 枚。摆好货后营业四分钟，卖完提前收摊，余货留到下次。'+hint,
  actions(free&&mayOpen(v)&&!stormSky(seaWeather())&&b(v,'stand','去门口摆摊',true),sell&&pierMods.shops&&btn('shops/guest/'+visitorId(v),'邀请街坊来看看','major'),btn('lantern/diary/'+v.id,'看她的日记')),8)
}
function roadPage(v){
 const r=get(v),j=v.journey,place=v.reunions?(v.story+1+(v.reunions-1)%5)%6:v.story;
 let body=card(j?'正在'+passagePlaces[j.place][0]:'下一次，想去'+passagePlaces[place][0],j?'出航期间保留工作和房间。回港后在旧码头下船，她会亲自带来伴手礼。':'开启后，她会挑早上七点到晚上八点之间的晴好空闲时段，自己走到旧码头，搭两分钟的近海船。先领过工钱、做过试工作品，或住满一天才动身。三天最多自己出发一次，不用付船票。'+(r?.nextTrip>day()?'下一趟还要等 '+(r.nextTrip-day())+' 天。':''),
 actions(b(v,'roam','自选远行 · '+(r?.roam?'开':'关'),!!r?.roam),btn('lantern/voyage/'+v.id,j?'看船期':'帮她选航线')),15);
 body+=card('回港的那一刻','已当面重逢 '+(v.reunions||0)+' 次。'+(v.post?'最近一次来信来自'+passagePlaces[v.post.place][0]+'。':'第一张明信片会在航程中寄出。')+'关闭自选远行后，已在途的旅程会继续。',
  actions(btn('lantern/cards/'+v.id,'她寄来的明信片'),goBtn('dock','旧码头')),4);
 return body
}

function layoutPage(v,i,msg=''){
 if(v.home||!address(v)||!fittings[i])return showPage(v,'home');
 const m=maps[keyOf(v)];
 let cells='';
 for(let y=2;y<=11;y++)for(let x=1;x<=11;x++){
  const k=y*13+x,slot=roomSlots(v).indexOf(k),o=m.things.find(a=>a.gx===x&&a.gy===y);
  const locked=o||!free(m,x,y)||i===1&&!free(m,x+2,y)||[5*13+4,7*13+7,8*13+6].includes(k);
  if(slot>=0)cells+='<span class="'+(slot===i?'leaseChosen':'leaseFixed')+'">'+['椅','花','书'][slot]+'</span>';
  else if(locked)cells+='<span class="leaseBlock">'+(o?.type==='deco'?'·':o?.label?.slice(0,1)||'')+'</span>';
  else cells+='<button aria-label="第'+(y-1)+'排第'+x+'格" data-ui="leases/put/'+v.id+'/'+i+'-'+x+'-'+y+'"></button>'
 }
 openPanel('布置'+nameOf(v)+'的房间','<section class="leaseBody">'+actions(...fittings.map(([name],n)=>b(v,'floor',name,i===n,n)))+
 '<p class="leaseHint" role="status">'+esc(msg||'点浅色地板挪动'+fittings[i][0]+'。'+(i===1?'花盆右边要留两格浇水。':'要留出走路的地方，门在最下方。'))+'</p><div class="leasePlan">'+cells+'</div>'+
 actions(b(v,'visit','进屋看看',true),b(v,'home','回到房间页'))+'</section>','leaseFloor');
 sheet.dataset.lodger=v.id;sheet.dataset.leaseItem=i
}
function stamp(v,k){
 const r=get(v),q=v.outing,u=mentorOf(v);
 return [k,day(),v.bed,v.home,v.job,v.shift,v.savings,v.trial?.done,!!v.trial,!!v.journey,v.post?.at,v.reunions,q?.kind,q?.task,q?.stage,q?.open,canBegin(v),stormSky(seaWeather()),
  u?.id,u&&canBegin(u),r?.sold,r?.goods,r?.roam,r?.renew,r?.dress,r?.rent?.[1],r?.metDay,hasInnBed(),mayOpen(v),k==='home'&&lanternHomes.map((_,i)=>houseReserved(i+1)?.id).join('-')].join('|')
}
function showPage(v,k='story',notice=''){
 if(!tabs.some(([a])=>a===k))k='story';
 const banner='<header class="leaseCover">'+travelIcon(v)+'<div><small>'+guestAddress(v)+' · 个人积蓄 '+v.savings+' 枚</small><b>'+nameOf(v)+'</b><p data-lease-live>'+esc(status(v))+'</p></div></header>';
 const nav='<nav class="leaseTabs">'+tabs.map(([key,title])=>b(v,key,title,k===key)).join('')+'</nav>';
 const body=({story:storyPage,home:homePage,craft:craftPage,road:roadPage})[k](v);
 openPanel('旅居手册','<section class="leaseBody">'+banner+nav+(notice?'<p role="status" class="leaseHint">'+esc(notice)+'</p>':'')+
 (v.outing||v.journey||v.trial?jobMessage(v):'')+body+
 actions(btn('leases/list/'+Math.max(0,Math.floor(S.isle.locals.indexOf(v)/6)),'换位住客'),btn('lantern/life/'+v.id,'旅人的生活'),btn('pier','小镇手账'))+'</section>','leaseBook');
 sheet.dataset.leaseTab=k;showHomeIcons(v.id);lastPage=stamp(v,k);refreshLive(v)
}
function refreshLive(v){
 const s=dailyRoutes.get(v.id);
 for(const el of sheet.querySelectorAll('[data-lease-live],[data-lantern-state]'))el.textContent=status(v);
 for(const el of sheet.querySelectorAll('[data-route]'))el.textContent=s?'现在在'+maps[s.room].name:'准备出发';
 for(const el of sheet.querySelectorAll('[data-bloom]'))el.style.width=Math.min(100,100*(v.outing?.progress||0)/bloomSeconds)+'%'
}
function updatePage(){
 const v=lodger(+sheet.dataset.lodger),k=sheet.dataset.leaseTab;
 if(!v)return frontPage();
 if(stamp(v,k)!==lastPage){
  const top=sheet.scrollTop,focus=sheet.contains(document.activeElement)&&document.activeElement.dataset.ui;
  showPage(v,k);
  if(focus)[...sheet.querySelectorAll('[data-ui]')].find(el=>el.dataset.ui===focus)?.focus({preventScroll:true});
  sheet.scrollTop=top
 }else refreshLive(v)
}
function action(k,t,u){
 if(!k||k==='list')return frontPage(+t);
 const v=idPart(t)&&lodger(+t);
 if(!v)return frontPage();
 if(tabs.some(([a])=>a===k))return showPage(v,k);
 if(k==='visit')return visitRoom(v);
 if(k==='floor')return layoutPage(v,+u);
 if(+sheet.dataset.lodger!==v.id)return;
 if(k==='put'){
  if(sheet.dataset.open!=='leaseFloor')return;
  const [i,x,y]=String(u).split('-').map(Number);
  if(+sheet.dataset.leaseItem!==i)return;
  return layoutPage(v,i,arrange(v,i,x,y)?'已摆好。走进房间，点家具就可以使用。':'这里会挡住通道，或有人正在屋里走动。请换个地方，等她停稳。')
 }
 if(sheet.dataset.open!=='leaseBook')return;
 const page=sheet.dataset.leaseTab;
 if(k==='dress'&&[0,1,2].includes(+u)){
  keepRow(v).dress=+u;save();return showPage(v,'story','休息时按新的喜好换装。')
 }
 if(k==='roam'||k==='auto'&&houseOf(v)){
  const r=keepRow(v),key=k==='roam'?'roam':'renew';
  r[key]=!r[key];nextChoice=Math.min(nextChoice,now+3800);save();
  return showPage(v,page,(k==='roam'?'自选远行':'自动续租')+(r[key]?'已开启。':'已关闭。在途安排会继续。'))
 }
 if(!['class','stand','rent','renew','keep','back','meet'].includes(k))return;
 const ok=start(v,k,+u);
 showPage(v,page,ok?'已经出发，走到目的地再办。':'位置、工位或余额有变化。等她忙完，再确认一下。')
}
registerPier('leases',{
 init:onWake,restore,tick,draw,after,action,address,station:loftStation,activity,roomLink,link,reply,jobOrder,
 target,label,detail,advance,finished,workLook,pose,stalls,sale,pendingOffer,isFestive,visitStall,arrive
})
})();
