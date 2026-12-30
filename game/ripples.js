// Long projects share real errands, food preferences and the small coin purse.
// Save only completed steps and paid parcels. No old path or shopping quote can
// move the hero, consume a meal or authorize another payment after a restart.
(()=>{
'use strict';
const shellsBook=[
 ['珊瑚红扇贝','sea','月牙海滩','扇纹里藏着一束夕阳。'],
 ['紫色宝螺','dock','旧码头','木桩背面，紫得像一滴果酱。'],
 ['金色海螺','jetty0','海风商街海鸥站','贴近耳朵，能听到船铃。'],
 ['星点海螺','pier','星屿海钓台','斑点和泡泡画的小鱼一样多。'],
 ['彩虹鲍鱼壳','dig','沉船湾沙滩','一转手，蓝光就变成绿色了。'],
 ['青瓷长螺','reef','旧船残骸','我想起娜娜的那只青瓷杯。'],
 ['双瓣珍珠贝','shellbay','沉船湾南岸','合起来，正好把两滴水藏在里面。']
];
const goals={shells:'七色贝壳册',oven:'学做海莓点心',snow:'请雪来做客'};
const gifts={
 shells:['shell','双瓣珍珠贝','我把见到的七种纹样都留下了，这一枚想给你。',6],
 oven:['cake','海莓蛋糕','第一次自己做的，最松软的那一块留给你。',7],
 snow:['jam','果酱小罐','雪带来的那罐海莓酱，我给你留好了。',8]
};
const food=['cake','berry','soupCup','tea','soda','plum'];
const inside={barn:'feed',bakery:'bake',tea:'serve'};
const detours={
 fountain:['数彩虹','喷泉边','水珠散开，原来彩虹只有半圈。','think','tower'],
 farm:['看花开','小菜园','一只小蜜蜂在黄花里睡着了。','inspect','home'],
 bench:['听海风','广场长椅','风吹过长椅背，像吹响了一支短笛。','relax','dock']
};
const scenicSpots={tower:'潮汐灯塔',sea:'月牙海滩',spring:'云雾山泉',pier:'星屿海钓台',berry:'海莓田',reef:'旧船残骸'};
const allowedStops=['home','tower','scope','peak','window','table','farm','feed','berry','dock','bench','spot','music','wishing','millwork','sea','fountain'];
const titles={scoop:'找贝壳',mix:'学做点心',write:'写邀请函',post:'送邀请函',host:'布置茶桌',window:'看橱窗',buy:'按价签结账',snack:'提袋回家',detour:'顺路去看看',scene:'去取景'};
const D=()=>S.ripples,day=()=>localDate(clock());
const stamp=v=>Number.isSafeInteger(v)&&v>0&&v<=8640000000000000;
const uid=v=>typeof v==='string'&&v.length<=220?v:'';
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const known=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
const whole=n=>Number.isSafeInteger(n)&&n>=0;
const credit=(key,place,title,body,source='',actors=['hero'])=>bayEvent({kind:'wish',place,title,body,source,actors,scope:'private',key});
const content=id=>food.includes(id)?wares[id][0]:'点心';
const pending=()=>Object.keys(gifts).filter(id=>D().gifts[id]&&!D().gifts[id].taken);
const counted=()=>Object.keys(D().pages).length;
const complete=id=>!!D().gifts[id];
const awake=()=>!paused&&!document.hidden&&!window.pcBackground&&!$('boarding');
const ready=()=>awake()&&pierReady()&&!resting&&!bedtime&&!dayRoute&&!dayScene&&!fishing&&!humming&&!meeting&&!roadAir&&!dash&&!watching;
const weatherOkay=()=>!wetSky(seaWeather())&&seaWeather()!=='大风';
let trip=null,watching=null,autoAfter=0,checkAt=0,seenStamp=0;
function readBag(v){
 if(!record(v)||!food.includes(v.item)||!stamp(v.at)||!whole(v.cost)||!v.cost||v.cost>80)return null;
 if(v.place!=='shop'&&!(v.place==='barn'&&v.item==='berry'||v.place==='bakery'&&v.item==='cake'||v.place==='tea'&&v.item==='tea'))return null;
 if(v.place==='shop'&&v.item==='berry')return null;
 return {item:v.item,at:v.at,place:v.place,cost:v.cost,automatic:v.automatic===true,source:uid(v.source)}
}
function init(){
 trip=watching=null;seenOffers=[];autoAfter=now+16000;checkAt=0;
 const o=record(S.ripples)?S.ripples:{},s=S.ripples={
  active:known(goals,o.active)?o.active:'',pages:{},gifts:{},recipe:{},visit:{},
  bag:readBag(o.bag),bought:isDate(o.bought)?o.bought:'',buy:false,meal:null,
  detours:o.detours===true,scenes:o.scenes===true,frame:[0,1,2,3,4].includes(o.frame)?o.frame:0,
  x:clamp(Number.isInteger(o.x)?o.x:0,-4,4),y:clamp(Number.isInteger(o.y)?o.y:0,-4,4),zoom:clamp(Number.isInteger(o.zoom)?o.zoom:0,-2,4)
 };
 s.buy=o.buy===true&&(o.bought===''||isDate(o.bought))&&Array.isArray(S.letters?.book)&&whole(S.letters.pocket)&&(!o.bag||!!s.bag);
 if(o.bag&&!s.bag||o.bagProblem===true){s.bagProblem=true;s.buy=false}
 if(record(o.meal)&&stamp(o.meal.eaten)&&readBag(o.meal))s.meal={...readBag(o.meal),eaten:o.meal.eaten};
 for(const receipt of [s.bag,s.meal])if(receipt&&localDate(receipt.at)>s.bought)s.bought=localDate(receipt.at);
 if(stamp(o.started))s.started=o.started;
 for(const [i] of shellsBook.entries()){
  const a=o.pages?.[i];
  if(record(a)&&stamp(a.at))s.pages[i]={at:a.at,source:uid(a.source)}
 }
 if(stamp(o.recipe?.at)){
  const b=o.recipe;
  s.recipe={at:b.at,source:uid(b.source),mix:whole(b.mix)&&b.mix<=2?b.mix:0}
 }
 const a=o.visit;
 if(stamp(a?.wrote)){
  s.visit.wrote=a.wrote;
  if(stamp(a.posted)&&a.posted>=a.wrote){
   s.visit.posted=a.posted;s.visit.source=uid(a.source);
   if(stamp(a.read)&&a.read>=a.posted){s.visit.read=a.read;s.visit.reply=uid(a.reply)}
  }
 }
 for(const key of Object.keys(gifts)){
  const item=o.gifts?.[key];
  if(!stamp(item?.at)||!(item.taken===0||stamp(item.taken)))continue;
  s.gifts[key]={at:item.at,taken:item.taken,source:uid(item.source),place:typeof item.place==='string'&&places[item.place]?item.place:'table'}
 }
 if(known(detours,o.last?.site)&&allowedStops.includes(o.last.dest)&&stamp(o.last.at)){
  s.last={site:o.last.site,dest:o.last.dest,at:o.last.at,waiting:o.last.waiting===true};
  if(stamp(o.last.resumed))s.last.resumed=o.last.resumed
 }
 seenStamp=S.smallWalk?.at||0;
 if(!sheet.hidden&&['ripples','rippleMix','ripplePrice'].includes(sheet.dataset.open))menu()
}
function tellMoment(line,style,kind='wish'){
 S.thought=line;
 recordDay(line,kind);keep('me',line);
 if(style)showLivingPose(style,2600);
 show(line,5200)
}
function finish(id,place,body,source='',actors=['hero']){
 if(complete(id))return;
 const at=clock(),proof=credit('long-'+id,place,goals[id],body,source,actors);
 D().gifts[id]={at,taken:0,place,source:proof};
 mood(4);tellMoment(body+' 我还给你留了一份小礼物。','offer','share');save()
}
function accept(id){
 const gift=D().gifts[id],data=gifts[id];
 if(!data||!gift||gift.taken||!ready()||walking||trip)return;
 const [item,title]=data,n=item==='shell'?shells:stock(item);
 if(!whole(n)||!whole(n+1))return giftPage('背包里这件东西的数目不对，先帮你留着。');
 // The specimen page records the encounter. Only claiming this parcel
 // moves that particular present into the ordinary, usable inventory.
 gift.taken=clock();
 if(item==='shell')shells++;else changeStock(item,1);
 const kept=pierMods.souvenirs?.incoming?.(item,'wish',null,gift.source);
 const line='溟月把「'+goals[id]+'」留下的'+title+'送给了你。';
 credit('accept-'+id,gift.place,'亲手交给你',line,gift.source);
 tellMoment(line,'smile','share');save();refreshHud();giftPage(title+(kept?' 已收到，单独收进了纪念匣。':' 已收到，放进了随身物品。'))
}
function choose(id){
 if(!known(goals,id)||D().active===id||trip||watching||!awake())return;
 const s=D(),changed=s.active;
 s.active=id;s.started=clock();
 const text=(changed?'把「'+goals[changed]+'」先夹上书签。':'')+'我想'+(id==='shells'?'做一本七色贝壳册':goals[id])+'。';
 tellMoment(text,'wish');save()
}
function chooseByTrait(){
 const lead=leadWay(),first=lead==='care'?'snow':lead==='roam'||lead==='music'?'shells':'oven';
 return [first,...Object.keys(goals)].find(k=>!complete(k))||first
}
function worked(i,source){
 if(!D()||!stamp(S.shifts?.slips?.[0]?.at)||S.shifts.slips[0].i!==i)return;
 if(i===1&&!D().recipe.at&&!complete('oven')&&pierHere('bake')){
  D().recipe={at:clock(),source:uid(source),mix:0};
  const line='烘焙坊收工了。我照着师傅的示范，留了一小包练习材料，明天回家试试。';
  S.thought=line;recordDay(line,'wish')
 }
 if(i===3&&D().active==='shells'&&pierHere('sea')&&canCollect(0))collect(0,source)
}

// A stop's identity is compared by reference. A cancelled route cannot pay
// even if the player subsequently steps on the very same tile.
function ownsRoute(t){return !!t&&todo.at(-1)?.type==='pierStop'&&todo.at(-1).data===t}
function carrying(){return !!(trip?.kind==='snack'&&D()?.bag&&ownsRoute(trip))}
function interrupt(){
 const t=trip;trip=null;
 if(t){
  if(ownsRoute(t)){todo=[];path=[];walking=false;action=''}
  if(t.pose&&t.pose===livingMoment){livingMoment=null;action=''}
  autoAfter=now+15000
 }
 if(watching)leaveGuest()
}
function goFor(kind,target,data={},automatic=false){
 if(trip||personalTrip||!ready()||letterRoute||!places[target]||!known(titles,kind))return false;
 if(automatic&&(!auto||!lifeCanMove('wish',true)||walking||!sheet.hidden))return false;
 const p=places[target],label=titles[kind],op={kind,target,data,automatic,started:clock(),last:clock(),stage:'walk'};
 if(pierHere(p,.15)){
  if(!automatic){cancel();closePanel();follow()}
  trip=op;arrive({page:'ripples',data:op});return true
 }
 if(!automatic){
  pierGuide('ripples',target,op,label)
 }else{
  if(map.id!==p.map&&(map!==town&&!places['out'+map.id]||p.map!=='town'&&!places[p.map]))return false;
  const end={id:'walkToripples',type:'pierStop',page:'ripples',data:op,map:p.map,gx:p.gx,gy:p.gy,label};
  todo=[];
  if(map.id!==p.map){
   if(map!==town)todo.push(places['out'+map.id]);
   if(p.map!=='town')todo.push(places[p.map])
  }
  todo.push(end);next()
 }
 if(!walking||!ownsRoute(op))return false;
 trip=op;
 if(kind==='snack'&&prefs.model==='hd'){livingImage('bagwalk');livingImage('bagturn')}
 return true
}
function valid(t){
 if(!t||!ready()||personalTrip||letterRoute||!sheet.hidden||clock()<t.started||clock()-t.last>6000||
    clock()-t.started>210000||t.automatic&&(!auto||!lifeCanMove('wish',true)||S.letters.job||S.letters.shopping))return false;
 if(t.automatic&&['window','buy','snack'].includes(t.kind)&&!D().buy)return false;
 if(t.kind==='scoop'&&!canCollect(t.data.i))return false;
 if(t.kind==='detour'&&(!weatherOkay()||t.automatic&&!D().detours))return false;
 if(t.kind==='buy'&&D().bag||t.kind==='snack'&&D().bag!==t.data.bag)return false;
 if(t.data.goal&&D().active!==t.data.goal)return false;
 return true
}
function arrive(o){
 const t=trip;
 if(!t||o.data!==t||t.stage!=='walk')return;
 if(!valid(t)||!pierHere(t.target,.2)||todo.length||path.length)return interrupt();
 const style={
  scoop:['inspect','seashell','把它的纹样记下来吧。'],
  mix:['think','write','先回想师傅教我的步骤。'],
  write:['think','write','雪会喜欢这张麦穗信纸吗？'],
  post:['write','wave','轻轻放进信箱。'],
  host:['arrange','smile','杯子洗好了，等雪来吧。'],
  window:['wish','compare','橱窗里也有今天的价签。'],
  buy:['compare','pay','先核对一下价签和零钱。'],
  snack:['bagstill','arrange','提袋放好了。我要尝尝。'],
  detour:['inspect',detours[t.target]?.[3],'就看一小会儿。'],
  scene:['think','check','这里的光好漂亮。']
 }[t.kind];
 if(!style||!showLivingPose(style[0],3600))return interrupt();
 t.style=style;t.pose=livingMoment;t.elapsed=0;t.stage='act';
 hero.face='front';action=titles[t.kind];stopAt=now+3900;
 if(prefs.bubbles)speak('me',style[2],2700);else show(style[2],2700)
}
function progress(dt){
 const t=trip;
 if(!valid(t))return interrupt();
 t.last=clock();
 if(t.stage==='walk'){
  if(!walking||!ownsRoute(t))interrupt();
  return
 }
 if(!pierHere(t.target,.2)||livingMoment!==t.pose||todo.length)return interrupt();
 t.elapsed+=clamp(dt,0,.14);
 if(t.elapsed>=1.2&&t.pose.name!==t.style[1]){
  if(!showLivingPose(t.style[1],2400))return interrupt();
  t.pose=livingMoment
 }
 if(t.elapsed<2.55)return;
 trip=null;livingMoment=null;action='';stopAt=now+3300;
 const v=t.data;
 switch(t.kind){
 case 'scoop':if(collect(v.i)&&!t.automatic)shellPage(shellsBook[v.i][0]+'的纹样，画好啦。');return;
 case 'mix':return recipePage();
 case 'post':postLetter();return snowPage('信送到了。等雪回家时再看回信吧。');
 case 'write':writeLetter();return snowPage('信写好了，想亲自送去田舍。');
 case 'host':return welcome();
 case 'window':return compare(v.item,t.automatic);
 case 'buy':return payMeal(v,t.automatic);
 case 'snack':return eatParcel(v.bag);
 case 'detour':return rememberStop(t.target,v.dest,t.automatic);
 case 'scene':return photoPage('取景点到了。调整画面后，再按下快门。')
 }
}
function tick(dt){
 if(!D()||!awake())return;
 if(trip)progress(dt);
 if(watching)waitGuest();
 // Learn the first pattern on an actual completed stop from the older
 // coastal walk as well. Never reconstruct it from the player's shell total.
 if(seenStamp!==S.smallWalk?.at&&S.smallWalk?.at){
  seenStamp=S.smallWalk.at;
  if(!trip&&D().active==='shells'&&clock()-seenStamp>=0&&clock()-seenStamp<1500&&
     canCollect(0)&&map===town&&Math.hypot(hero.x-places.sea.gx,hero.y-places.sea.gy)<=3.5)collect(0)
 }
 if(now<checkAt)return;
 checkAt=now+750;
 const v=D().visit;
 if(v.posted&&v.posted<=clock()&&!v.read&&places.yuki.indoors&&guest?.id!=='yuki'&&neighborStatus('yuki')!=='睡觉'&&!healthState()){
  v.read=clock();
  v.reply=credit('snow-reply','roomyuki','麦穗回信','雪回家读了邀请，想找个散步的好天气来做客。',v.source,['yuki']);
  recordDay('雪回信了。她说等忙完了，带一小罐果酱来看我。','friend');save()
 }
}
// Seven recognisable specimens, three little sketches per calendar day.
// A photograph of a shell is never a second spendable copy of that shell.
function canCollect(i){
 if(D().active!=='shells'||complete('shells')||!shellsBook[i]||D().pages[i]||!weatherOkay())return false;
 const pages=Object.values(D().pages),d=day();
 return !pages.some(v=>localDate(v.at)>d)&&pages.filter(v=>localDate(v.at)===d).length<3
}
function collect(i,source=''){
 if(!canCollect(i))return false;
 const [name,site,where,note]=shellsBook[i];
 if(map!==town||Math.hypot(hero.x-places[site].gx,hero.y-places[site].gy)>3.5)return false;
 const body='在'+where+'拾到'+name+'。'+note;
 const proof=credit('specimen-'+i,site,name,body,source);
 D().pages[i]={at:clock(),source:proof};tellMoment(body,'seashell','find');
 if(counted()===7)finish('shells',site,'七种贝壳的纹样都画下来了。',proof);
 save();return true
}
function recipeReady(){
 const r=D().recipe;
 return D().active==='oven'&&r.at&&localDate(r.at)<day()&&!complete('oven')
}
function mix(id){
 const r=D().recipe;
 if(!recipeReady()||!ready()||!pierHere('table')||sheet.dataset.open!=='rippleMix')return;
 const [step,answer]=id.split('-');
 if(step!==String(r.mix))return;
 if(answer!==['stir','press','bake'][r.mix])return recipePage('想想烘焙坊的做法，先拌匀，再压扁，最后烤熟。');
 if(r.mix<2){r.mix++;save();return recipePage()}
 closePanel();finish('oven','table','我把收工时带回的小面团拌好、压成扇贝，再烤成松软的海莓蛋糕。',r.source);
 recipePage('第一块海莓蛋糕出炉了。')
}

// Delivery and acceptance are different events. The letter can wait for a
// meal break. The visit earns credit only once both people have sat together.
function writeLetter(){
 const v=D().visit;
 if(v.wrote||complete('snow'))return;
 v.wrote=clock();tellMoment('我在麦穗信纸上写了「雪，下次来我家喝茶好吗？」','write','friend');save()
}
function postLetter(){
 const v=D().visit;
 if(!v.wrote||v.posted||complete('snow'))return;
 v.posted=clock();
 v.source=credit('snow-post','roomyuki','一封麦穗信','把邀请函放到了雪的门袋里。');
 tellMoment('送到了。等雪回屋，她会看见麦穗信纸。','wave','friend');save()
}
function busy(id){return id==='yuki'&&!!(watching||guest?.ripples)}
function visitReason(){
 const v=D().visit,o=places.yuki;
 if(!v.read)return '先等雪回家读信。';
 if(complete('snow'))return '已经一起坐过啦。';
 if(localDate(v.posted)>=day())return '雪约好，送信的第二天起再一起喝茶。';
 if(!weatherOkay())return '风雨天不催她赶路，等放晴吧。';
 if(S.cool.yuki>clock()||S.muted.yuki>clock())return '先给她一点自己的时间。';
 if(pierMods.circle?.sick?.('yuki'))return '雪今天请了假，先让她好好休息。';
 if(neighborStatus('yuki')!=='散步')return '雪在'+neighborStatus('yuki')+'。她有空的时间是 13、17、19 点这三个小时。';
 if(o.indoors||o.commute||o.topple||o.surprised>now||guest||o.seek||o.greetUntil>now||pierBusy('yuki','ripples')||
    todo.includes(o)||letterRoute?.target==='yuki'||S.travel.list.some(r=>r.talking==='yuki'&&r.wait>clock()))
  return '雪还有点事，等她有空再约。';
 return ''
}
function welcome(){
 const why=visitReason();
 if(why)return snowPage(why);
 watching={at:clock(),next:0,task:'等雪做客',region:'',pot:art('quaywork')};action=watching.task;
 stopAt=now+180000;
 show('杯子摆好了。雪正在步行来小屋，出门可改天再约。',5600)
}
function leaveGuest(){
 const o=places.yuki;
 if(guest?.ripples&&!guest.leaving)sendHome(guest);
 if(watching?.task===action)action='';
 if(watching&&!o.indoors&&!goingHome(o)&&!pierBusy('yuki','ripples')&&Math.hypot(o.homeX-o.x,o.homeY-o.y)>3){
  o.aidHome=true;
  strollReturns.set(o,{x:o.homeX,y:o.homeY})
 }
 watching=null;stopAt=now+2500
}
function step(o){
 if(!watching||o.id!=='yuki'||o.topple||o.seek||o.indoors)return false;
 if(guest?.ripples)return true;
 const p=places.home;
 pierStepTo(o,p.gx,p.gy,1.7);
 return true
}
function seat(){
 const x=Math.round(hero.x),y=Math.round(hero.y),tile=cell(home,x,y);
 if(!tile)return null;
 const original=tile.solid;
 try{
  tile.solid=true;
  for(const [dx,dy] of [[2,0],[-2,0],[2,1],[-2,1],[2,-1],[-2,-1],[0,2]]){
   const a=x+dx,b=y+dy;
   if(b>=13||!free(home,a,b))continue;
   const path=astar(home,6,13,a,b);
   if(path?.length)return path
  }
 }finally{tile.solid=original}
 return null
}
function waitGuest(){
 if(!watching)return;
 const o=places.yuki,p=places.home;
 if(clock()-watching.at>180000||clock()<watching.at||map!==home||!pierHere('table')||
    healthState()||condition||S.danger||lift||flight||stunned()||rescue||auto||resting||guest&&!guest.ripples||
    (watching.inside?(!guest||guest.leaving):!!visitReason())){
  leaveGuest();if(sheet.hidden&&!healthState()&&!complete('snow'))show('这回先改期，邀请函还在。');return
 }
 if(!guest&&now>=watching.next){
  const zone=o.x<=36&&o.y<=39?'鲸鱼小镇':districts.reduce((a,b)=>
   Math.hypot(o.x-a[0],o.y-a[1])<Math.hypot(o.x-b[0],o.y-b[1])?a:b)[4];
  watching.next=now+1400;
  if(watching.region!==zone){
   if(watching.region&&sheet.hidden&&hintEnd<=now)show('雪走到'+zone+'了。茶水还温着。',4100);
   if(action===watching.task)action=watching.task='雪在'+zone;
   watching.region=zone
  }
 }
 if(guest||o.walk||!sheet.hidden||Math.hypot(o.x-p.gx,o.y-p.gy)>1.71)return;
 const route=seat();
 if(!route){leaveGuest();show('桌边有点挤，挪开挡路的东西再请雪来吧。');return}
 guest={id:'yuki',cx:6,fy:13,path:route,face:'back',at:now,ripples:true,talkTime:0};
 if(action===watching.task)action=watching.task='和雪喝茶';
 watching.inside=true;speak('yuki','溟月，我把海莓酱带来啦。')
}
function visitSeat(a,dt){
 if(!watching||a!==guest||a.id!=='yuki'||complete('snow'))return sendHome(a);
 if(!sheet.hidden||!awake())return;
 if(!a.sat){
  a.sat=now;a.face=hero.x<a.cx?'left':'right';
  playPose('sit',15500);speak('yuki','原来从你这扇窗也能看见港口。',4900)
 }
 a.talkTime+=clamp(dt,0,.15);
 if(!a.replied&&a.talkTime>3.5){a.replied=true;speak('me','我给你留了靠窗的位子。来，尝尝茶！',4500)}
 if(a.talkTime<8.5||a.leaving||Math.hypot(hero.x-a.cx,hero.y-a.fy)>3.2)return;
 const line='雪循着麦穗信来小屋做客。我们坐在窗边喝茶，她带来了海莓酱。';
 bond('yuki',4);keep('yuki','溟月寄来麦穗信，我去鲸鱼小屋喝了茶，带了海莓酱。');
 const proof=D().visit.reply||D().visit.source;
 finish('snow','table',line,proof,['hero','yuki']);leaveGuest()
}

// Set the pot on the left side of the desk. Its right-hand shelf is still
// reserved for the player's own keepsake.
function after(o,x,y){
 if(!watching||o!==places.table||map!==home)return;
 const pot=watching.pot;
 if(pot?.naturalWidth)ctx.drawImage(pot,0,0,pot.naturalWidth/4,pot.naturalHeight/4,x-23,y-42,18,18);
 for(const side of [-1,1]){
  const a=x+16*side,b=y-18;
  oval(a,b+2,5,1,'#9b6347');oval(a,b+1,5,1,'#fbe7ad');
  p(a-3,b-3,7,4,'#faf6e1');p(a-3,b,7,1,'#74babb');
  p(a-2,b-3,5,1,'#ab5c36');p(a+4,b-2,1,2,'#fff9d7')
 }
}

// Real shelf quantities. A meal is its own parcel until it is eaten. Buying
// does not borrow the player's inventory, and an unpaid gift has first claim.
function funds(){
 const b=S.letters,g=b.shopping;
 const reserve=g&&!g.paid?price(g.item):0;
 return {reserve,free:whole(b.pocket)&&whole(reserve)?Math.max(0,b.pocket-reserve):0}
}
function offers(item){
 if(!food.includes(item))return [];
 const list=[];
 if(item!=='berry'){
  const qty=remains(item),slot=S.fair.slot;
  list.push({item,cost:price(item,slot),place:'shop',site:'store',open:true,qty,slot})
 }
 const alt=pierMods.shops?.quote?.(item);
 if(alt&&inside[alt.place])list.push({item,cost:alt.price,place:alt.place,site:inside[alt.place],open:alt.open,qty:alt.qty,slot:fairSlot()});
 return list.sort((a,b)=>a.cost-b.cost)
}
function preference(){
 const t=homeTaste(),wish=tasteWish();
 if(wish&&food.includes(wish))return wish;
 if(t.tired)return t.latest==='cake'?'berry':'cake';
 if(!t.favorite&&food.includes(t.latest))return t.latest;
 return t.favorite==='meal'||t.favorite==='porridge'?'soupCup':'cake'
}
function best(item){
 return offers(item).find(v=>v.open&&v.qty>0)
}
function marketReason(q,automatic=false){
 if(!q||!whole(q.cost)||!q.cost||!whole(q.qty))return '今天没找到合适的价签。';
 const {free}=funds(),s=D(),b=S.letters;
 if(s.bag)return '先把提袋里的那份点心带回去吧。';
 if(carryingWish()||b.shopping?.paid)return '手里还有东西，先把它送到吧。';
 if(activeGood(q.item))return '这一杯还在生效，过会儿再买。';
 if(q.item==='soda'&&fullness()<=5)return '先吃点东西，再喝汽水。';
 if(!q.open)return '柜台还没开门，先等等。';
 if(q.qty<=0)return '刚才那一份已经卖完，换一场再试。';
 if(automatic&&(!s.buy||s.bought>=day()||b.job||b.shopping||S.mail||S.appointment||
    q.item!==preference()||fullness()>78||fullness()<=35||!homeTaste().total||q.cost>(q.item==='berry'?10:wares[q.item][1])))
  return '先不买，等饿一点、价钱合适时再来。';
 if(!whole(b.pocket)||free<q.cost)return '可用的零钱还差 '+Math.max(0,q.cost-free)+' 枚。';
 return ''
}
function shoppingFailure(text,automatic){
 autoAfter=now+36000;
 if(automatic){show(text,4000);return false}
 snackPage(text);return false
}
function compare(item,automatic){
 const q=best(item),why=marketReason(q,automatic);
 if(!automatic)return pricePage(item);
 if(why)return shoppingFailure(why,automatic);
 return checkout(q,true)
}
function checkout(q,automatic){
 const priceNow=offers(q.item).find(v=>v.place===q.place);
 const why=marketReason(priceNow,automatic);
 if(why)return shoppingFailure(why,automatic);
 if(!priceNow||priceNow.cost>q.cost||q.slot!==priceNow.slot)return shoppingFailure('价签换了，先重新比一比。',automatic);
 return goFor('buy',q.site,priceNow,automatic)
}
function payMeal(v,automatic){
 const q=offers(v.item).find(a=>a.place===v.place);
 const why=marketReason(q,automatic);
 if(why)return shoppingFailure(why,automatic);
 if(v.slot!==q.slot||q.cost>v.cost||!pierHere(q.site,.2))return shoppingFailure('换市或价签上涨了，先重新比一比。',automatic);
 const s=D(),b=S.letters;
 if(q.place==='shop'){
  const n=S.fair.bought[q.item]||0;
  if(!whole(n)||n>=wares[q.item][2])return shoppingFailure('柜台已经没有这份点心了。',automatic);
  S.fair.bought[q.item]=n+1
 }else{
  const n=S.shops?.stock?.[q.item];
  if(!whole(n)||n<1)return shoppingFailure('最后一份已经卖掉了。',automatic);
  S.shops.stock[q.item]=n-1
 }
 const at=clock(),name=content(v.item),text='用自己的 '+q.cost+' 枚零钱，在'+places[q.place].label+'买了'+name+'。';
 pocketLine('给自己买了'+name,-q.cost);
 s.bought=day();
 const source=credit('snack-'+ledgerSession+'-'+(++archiveSerial),q.place,'一份点心',text);
 s.bag={item:v.item,at,cost:q.cost,place:q.place,automatic,source};
 // Persist the debit and the bag together before making a second route.
 tellMoment('我在'+places[q.place].label+'买了'+name+'，提着它回小屋。','carry','goods');save();
 if(!carryHome(automatic))show('点心已经付过钱了，在「潮汐心愿」里可以接着带回家。',5000)
}
function carryHome(automatic=false){
 return !!D().bag&&goFor('snack','table',{bag:D().bag},automatic)
}
function eatParcel(bag){
 const s=D();
 if(!bag||s.bag!==bag||!pierHere('table')||!ready())return;
 const id=bag.item;
 if(activeGood(id)||id==='soda'&&fullness()<=5){
  show('这会儿不适合喝，先把已经付过钱的提袋留好。',4400);return
 }
 s.bag=null;s.meal={...bag,eaten:clock()};
 if(id==='cake'||id==='berry')nourish(id==='cake'?55:25,id);
 else if(id==='soupCup'){nourish(20,id);mood(0,13)}
 else{
  if(id==='soda')S.fullUntil-=1.2*HOUR;
  if(id==='plum')mood(14);
  (S.buffs??={})[id]=clock()+({soda:3,plum:2,tea:5}[id])*60000;rememberTaste(id)
 }
 const line='我把'+content(id)+'带回小屋。'+homeDishes[id][1];
 credit('meal-'+(bag.source||bag.at),'table','在家尝点心',line,bag.source);
 tellMoment(line,mealPose(id),'meal');checkCare(false);save();refreshHud()
}
function freeTime(){
 const s=D();
 if(!s?.buy||!auto||trip||watching||now<autoAfter||personalTrip||daydream.mode==='quiet'||
    !ready()||!lifeCanMove('wish',true)||!sheet.hidden||walking||S.mail||S.letters.job||S.letters.shopping||carryingWish())return false;
 autoAfter=now+24000;
 if(s.bag)return s.bag.automatic&&!activeGood(s.bag.item)&&carryHome(true);
 const item=preference();
 return !marketReason(best(item),true)&&goFor('window','shop',{item},true)
}

// Detours are narrow changes to an existing curiosity walk. Keep a bookmark,
// never an executable route, if the original plan has to wait.
function canWander(){
 return !trip&&!watching&&!personalTrip&&ready()&&weatherOkay()&&!S.letters.job&&!S.letters.shopping&&
  !S.mail&&!S.appointment&&!D().bag&&!carryingWish()&&lifeCanMove('shore',true)
}
function detour(id){
 const s=D(),goal=places[id];
 if(!s?.detours||!allowedStops.includes(id)||!goal||map!==town||!auto||!sheet.hidden||walking||
   !['ramble','curious'].includes(daydream.mode)||s.last?.waiting||s.last&&localDate(s.last.at)>=day()||!canWander())return false;
 const x=Math.round(hero.x),y=Math.round(hero.y),to=goal.map==='town'?goal:places[goal.map];
 if(!to)return false;
 let chosen='',allowance=6;
 for(const site of Object.keys(detours)){
  const p=places[site];
  if(site===id||Math.hypot(x-p.gx,y-p.gy)>8)continue;
  const a=astar(town,x,y,p.gx,p.gy),b=astar(town,p.gx,p.gy,to.gx,to.gy),direct=astar(town,x,y,to.gx,to.gy);
  if(!a?.length||!b?.length||!direct?.length)continue;
  const extra=a.length+b.length-direct.length;
  if(extra<allowance){allowance=extra;chosen=site}
 }
 return !!chosen&&goFor('detour',chosen,{dest:id},true)
}
function resumePlan(automatic=false){
 const last=D().last;
 if(!last?.waiting||!places[last.dest]||!allowedStops.includes(last.dest)||!ready()||trip||personalTrip||
    !weatherOkay()||!lifeCanMove('shore',automatic)||automatic&&!canWander())return false;
 const target=places[last.dest];
 go(last.dest,automatic);
 if(!walking||todo.at(-1)!==target)return false;
 last.waiting=false;last.resumed=clock();save();return true
}
function rememberStop(site,dest,automatic){
 const d=detours[site];
 if(!d||!allowedStops.includes(dest)||!weatherOkay()||!pierHere(site)||D().last?.waiting)return;
 const label=places[dest].label,at=clock();
 D().last={site,dest,at,waiting:true};
 const text='去'+label+'的路上，在'+d[1]+'停了一下。'+d[2];
 tellMoment(text,d[3],'find');save();
 if(!automatic)return trailPage('刚才想去'+label+'。还接着走吗？');
 const line=S.energy>=45&&fullness()>=40&&resumePlan(true)?'想起来了，接着去'+label+'。':'我有点累了。「'+label+'」先记在沿途小事里，下次再去吧。';
 show(line,4600)
}

// The preview and shutter share the game camera crop, including its guard
// against clipping the top of a hat or the character's shoes.
function frame(x,y,z,w,h,top){
 const mode=D()?.frame;
 if(!mode)return null;
 if(mode===4){
  const s=D();
  w=Math.min(vw,vh*4/3,Math.max(100*z,w+s.zoom*34*z));h=w*.75;
  top=clamp(y-h*(.69+.075*s.y),Math.max(0,y+5*z-h),Math.min(vh-h,y-55*z))
 }
 if(mode===3){
  w=Math.min(vw,vh*4/3,Math.max(w,240*z));h=w*.75;
  top=clamp(y-h*.8,Math.max(0,y+5*z-h),Math.min(vh-h,y-55*z))
 }
 const center=mode===1?.32:mode===2?.68:mode===4?.5+.09*D().x:.5;
 const l=clamp(x-w*center,Math.max(0,x+29*z-w),Math.min(vw-w,x-29*z));
 return [l,top,w,h].map(n=>n*density)
}
function scenic(){
 return !!D()?.scenes&&map===town&&weatherOkay()&&!trip&&!watching&&Object.keys(scenicSpots).some(id=>pierHere(id,1.8))
}
function answer(q){
 if(!D()||typeof q!=='string'||/^我(?:喜欢|想|爱)|^(?:请)?记住/.test(q))return '';
 const s=D(),v=s.visit;
 if(/(?:贝壳册|七色贝壳|七种贝壳).*(?:几|多少|页|进度|集齐|好|完)|(?:集齐|收集了几).*(?:种贝壳|贝壳册)/.test(q)){
  const next=shellsBook.find((_,i)=>!s.pages[i]);
  return next?'贝壳册里已经有 '+counted()+' 种了。还想去'+next[2]+'找'+next[0]+'。':'七种都收齐了。我最喜欢那枚双瓣珍珠贝。'
 }
 if(/(?:请雪|邀请函|雪来做客).*(?:了吗|什么时候|进度|如何|怎么样|哪|好|到)/.test(q))
  return complete('snow')?'雪来过了。我们靠着窗子喝了茶，她带来一罐海莓酱。':
   v.read?'雪回了信，约好等送信的第二天起，挑个她散步的好天来喝茶。':v.posted?'信放进门袋了，等她回田舍读。':v.wrote?'我把麦穗信写好了，想亲自送过去。':'想在小屋的桌边给雪写封邀请函。';
 if(/(?:长期心愿|长计划|潮汐心愿|长期目标).*(?:什么|进度|如何|多少|哪)|(?:什么|哪).*(?:长期心愿|长计划|长期目标)/.test(q))
  return s.active?'我最近惦记的是「'+goals[s.active]+'」。'+progressLine(s.active)+'。':'我在想，要不要从画一本七色贝壳册开始。';
 if(/(?:给我的|留给我|你的).*(?:回礼|小礼物)|回礼.*(?:有|什么|哪|几)/.test(q)){
  const k=pending()[0];
  return k?'我给你留了'+gifts[k][1]+'。'+gifts[k][2]:'暂时没有待收的回礼。'
 }
 return ''
}

// A small notebook. Saved identifiers are always looked up in local catalogues.
// Only a quote opened during this visit may start a checkout.
let seenOffers=[];
const dateAt=at=>localDate(at).slice(5).replace('-','.')+' '+timeLabel(at);
const row=html=>html?'<div class="rippleRow">'+html+'</div>':'';
const swatch=i=>'<span aria-hidden="true" class="rippleArt" style="background-position:'+(i%3*50)+'% '+(Math.floor(i/3)*50)+'%"></span>';
const card=(icon,title,line,buttons='',sea=false)=>'<article class="rippleCard'+(sea?' rippleDeep':'')+'"><div class="rippleLead">'+
 icon+'<div><b>'+esc(title)+'</b><small>'+esc(line)+'</small></div></div>'+row(buttons)+'</article>';
const note=text=>'<p class="rippleNote">'+esc(text)+'</p>';
const b=(k,label,style='option')=>btn('ripples'+(k?'/'+k:''),label,style);
const main=(k,label)=>b(k,label,'major');
function page(title,tab,body,words='',type='ripples'){
 if(type!=='ripplePrice')seenOffers=[];
 const nav=[['','心愿'],['gift','回礼'],['snack','点心'],['trail','顺路'],['photo','取景']]
  .map(([key,text])=>b(key,text,key===tab?'picked':'option')).join('');
 const back=btn('living','她的生活')+btn('pier','小镇手账');
 const message=words?'<p class="rippleAlert" role="status">'+esc(words)+'</p>':'';
 openPanel(title,'<section class="ripple"><nav>'+nav+'</nav>'+message+body+'<footer>'+back+'</footer></section>',type)
}
function progressLine(id){
 const s=D();
 if(complete(id))return s.gifts[id].taken?'心愿实现了，礼物也送到了':'心愿实现了，还有礼物等你收';
 if(id==='shells')return '已经拓下 '+counted()+' / 7 种纹样';
 if(id==='oven')return s.recipe.at?recipeReady()||localDate(s.recipe.at)<day()?'练习材料齐了，做完 '+s.recipe.mix+' / 3 步':'材料带回来了，明天再试做':'想去烘焙坊学一班手艺';
 if(id==='snow')return s.visit.read?'雪回信了，等她有空来喝茶':s.visit.posted?'送进门袋了，等雪回家读信':s.visit.wrote?'把写好的信送到雪的田舍':'在日记桌写一封麦穗信';
 return ''
}
function menu(words=''){
 const s=D(),k=s.active,n=pending().length;
 let body=card(livingFigure(k?'write':'think'),k?'正在做 · '+goals[k]:'这阵子想做点什么呢？',
  k?'可以先做别的。翻回来时，今天画的纹样、学会的步骤都还在。':'慢慢来也没关系。想换个心愿，就给这一页夹上书签。',
  k?(complete(k)?main('gift','翻开回礼'):main(k,'接着做')):main('choose/trait','让溟月自己挑'),true);
 if(n||s.bag||s.last?.waiting)body+=row((n?main('gift','待收 '+n+' 份'):'')+
   (s.bag?b('snack','提袋回家'):'')+(s.last?.waiting?b('trail','上次的路'):''));
 for(const [id,title] of Object.entries(goals)){
  const go=complete(id)?b(id,'重看'):id===k?b(id,'进度'):main('choose/'+id,k?'换这个':'选这个');
  body+='<article class="rippleCard rippleGoal"><div class="rippleLead">'+swatch(id==='shells'?1:gifts[id][3])+
   '<div><b>'+title+'</b><small>'+progressLine(id)+'</small></div></div>'+go+'</article>'
 }
 body+=row(btn('wishlife','给自己的小心愿')+btn('letters/purse','零钱账本'));
 page('潮汐心愿','',body,words)
}
function project(id,words){
 if(id==='shells')return shellPage(words);
 if(id==='oven')return recipePage(words);
 if(id==='snow')return snowPage(words);
 menu(words)
}
function activeLink(id){
 return complete(id)?main('gift','看看这份礼物'):D().active!==id?main('choose/'+id,'先做这个'):''
}
function shellPage(words=''){
 const n=counted(),s=D(),left=Math.max(0,3-Object.values(s.pages).filter(p=>localDate(p.at)===day()).length);
 const line=n===7?'七种纹样都留下了。一页一种，全是路上见过的。':
  !weatherOkay()?'风雨天先不上岸边，等一等。':!left?'今天画了三页，等明天干透再翻一页。':'今天还可以画 '+left+' 页。去不同的地方找，每种只留第一枚。';
 let body=card(livingFigure('seashell'),'贝壳册 · '+n+' / 7',line,activeLink('shells'),true);
 body+='<div class="rippleSamples">'+shellsBook.map(([name,site,where,caption],i)=>{
  const p=s.pages[i];
  return '<article class="'+(p?'':'rippleMissing')+'">'+swatch(i)+'<b>'+name+'</b><small>'+where+'</small>'+
   (p?'<time>'+dateAt(p.at)+'</time><small>'+caption+'</small>':canCollect(i)?main('scoop/'+i,'去找找'):'<small>还没遇见</small>')+'</article>'
 }).join('')+'</div>'+row(btn('living/walk','沿途拾贝')+btn('shifts/view/3','去海滩帮忙'));
 page(goals.shells,'',body,words)
}
function recipePage(words=''){
 const s=D(),r=s.recipe,play=recipeReady()&&ready()&&pierHere('table')&&!trip;
 let controls=activeLink('oven');
 const text=complete('oven')?'第一次在家做出的点心，烤成了小扇贝。':!r.at?'学一班烘焙。交班时，师傅会留下练习用的小面团。':
  localDate(r.at)>=day()?'让面团在冰箱里慢慢发酵，明天再到日记桌试做。':'面团发酵好了，到小屋的日记桌边试着做一份。';
 if(!controls&&!play)controls=!r.at?btn('shifts/view/1','去烘焙坊学艺','major'):recipeReady()?main('cook','回小屋试做'):'';
 let body=card(swatch(7),'第一次烤海莓蛋糕',text,controls,true);
 if(r.at)body+=note(dateAt(r.at)+'　烘焙坊交班 · 已领练习材料。只用这包材料，不消耗背包里的东西。');
 if(play){
  const tools=[['bake','送进烤箱'],['stir','拌匀海莓'],['press','压成扇贝']];
  body+=card(livingFigure(['berry','inspect','smile'][r.mix]),'第 '+(r.mix+1)+' 步 · '+['填馅','整形','烤熟'][r.mix],
   ['海莓还在碗里，面团是白白的。','面团染成了浅粉色，想做成什么形状呢？','做好了漂亮的扇纹，要怎样才会香起来呢？'][r.mix],
   tools.map(([k,label])=>b('mix/'+r.mix+'-'+k,label)).join(''))
 }else if(!complete('oven'))body+=note('先拌海莓，再压成扇贝，最后送进烤箱。中途离开，回来能接着上一步做。');
 page(goals.oven,'',body,words,play?'rippleMix':'ripples')
}
function snowPage(words=''){
 const v=D().visit,why=visitReason();
 if(watching)return page(goals.snow,'',card(swatch(8),watching.task,watching.inside?
   '茶已经倒好了，合上手账，一起坐一会儿吧。':'小屋的茶桌已经摆好了。合上手账，等雪走进来吧。',
   btn('close','合上手账','major')+b('postpone','改天再约'),true));
 let controls=activeLink('snow');
 if(!controls)controls=!v.wrote?main('write','到桌前写邀请函'):!v.posted?main('post','送到雪的田舍'):!why?main('host','回小屋等雪来'):b('snow','看看回信');
 let body=card(swatch(8),'麦穗信纸',complete('snow')?'她记得靠窗的那个位子。':v.posted?why||'雪有空，回家布置茶桌，等她走过来吧。':progressLine('snow'),controls,true);
 if(v.wrote)body+=card(livingFigure('write'),dateAt(v.wrote)+'　给雪','雪，下次来我家喝茶好吗？靠窗的位置给你留着。'+(v.posted?'　·　已送到':'　·　还在信封里'));
 if(v.read)body+=card('<canvas width="100" height="100" data-actor="yuki"></canvas>',dateAt(v.read)+'　雪的回信','好呀！送信的第二天起，挑我散步的时候约我吧。我带新熬的海莓酱来。');
 body+=note('雪常在 13、17、19 点这三个小时散步。遇到雨天、请假、忙别的事，或你想先出门，就改天再约。');
 body+=row(btn('circle/person/yuki','去居民册看雪')+b('','换个心愿'));
 page(goals.snow,'',body,words)
}
function giftPage(words=''){
 const s=D();
 let body=card(livingFigure('offer'),'溟月留给你的礼物',pending().length?'收下后就能在随身物品里使用。想起它时，也可以回来重读。':'有些是亲手捡的，有些是和朋友一起做的。每一件都留着它的故事。','',true);
 for(const [id,[item,title,label,i]] of Object.entries(gifts)){
  const g=s.gifts[id];
  const line=g?label+'　·　'+dateAt(g.at)+'　'+goals[id]+(g.taken?'　·　'+dateAt(g.taken)+' 已收下':''):'完成「'+goals[id]+'」后，溟月会留一份给你。';
  body+=card(item==='jam'?itemImage(item):swatch(i),title+(g&&item==='shell'?' · 贝壳 ×1':''),line,
   !g?b(id,'看看进度'):g.taken?btn('bag','随身物品'):main('take/'+id,'收下'+title))
 }
 page('给你的回礼','gift',body,words)
}

function snackPage(words=''){
 const s=D(),t=homeTaste(),q=preference(),{free,reserve}=funds(),bag=s.bag;
 const reason=t.tired?'最近三次都是'+homeDishes[t.latest][0]+'，想换成':t.favorite?'最近惦记'+homeDishes[t.favorite][0]+'，想买':'今天想试试';
 let body=card(livingFigure(bag?'carry':'compare'),bag?'提袋里有'+content(bag.item):reason+content(q),
  bag?dateAt(bag.at)+'　'+places[bag.place].label+' · 已付 '+bag.cost+' 枚。回桌边再吃，不会重付。':
   '可用零钱 '+free+' 枚'+(reserve?'，另留 '+reserve+' 枚给朋友买礼物。':'。')+'先走到橱窗看价签，选定柜台再进去付钱。只用溟月的零钱。',
  bag?main('carry','提袋回家'):main('window/'+q,'去橱窗看'+content(q)),true);
 if(s.bagProblem)body+=note('旧提袋的记录不完整，已暂停自主购买。没有再次扣款。');
 if(!bag)body+='<div class="rippleFoods">'+food.map(item=>{
  const q=best(item);
  return b('window/'+item,itemImage(item)+'<span>'+content(item)+'<small>'+(q?q.cost+' 枚起':'暂时无货')+'</small></span>','rippleFood')
 }).join('')+'</div>';
 const cap=s.bought>=day()?'今天已买过，自主购买等明天。':'每天最多自己买一份。';
 body+=card(pierIcon(9),'闲逛时自己挑点心',cap+' 只在有口味记录、稍饿、价格不高于平日时用零钱，优先给朋友买礼物。',
  (s.bagProblem?'':s.buy?main('auto/buy/off','已开启 · 关闭'):b('auto/buy/on','已关闭 · 开启'))+btn('letters/purse','查零钱账本'));
 if(s.meal)body+=card(itemImage(s.meal.item),dateAt(s.meal.eaten)+'　'+content(s.meal.item),homeDishes[s.meal.item][1]);
 body+=row(btn('shifts','去打工攒零钱')+btn('houselife','看七日口味'));
 page('橱窗里的点心','snack',body,words)
}
function pricePage(item){
 seenOffers=offers(item);
 const bestNow=best(item),{free}=funds();
 let body=card(itemImage(item),content(item)+' · 可用 '+free+' 枚',item==='berry'?'牧场鲜果 · 饱食 +25':wares[item][3],'',true);
 for(const q of seenOffers){
  const why=marketReason(q),cheapest=q.place===bestNow?.place&&seenOffers.length>1&&!why?' · 可买的最低价':'';
  body+=card(pierIcon({shop:8,barn:6,bakery:1,tea:0}[q.place]),places[q.place].label+' · '+q.cost+' 枚',
   why||'还有 '+q.qty+' 份'+cheapest,why?'':main('pay/'+q.place+'/'+q.cost,'进店买一份 · '+q.cost+' 枚'))
 }
 body+=note('到柜台时再付钱，价格降低就少付。涨价、卖完或换市会先停下。')+row(b('snack','回去看看别的'));
 page('今天的价签','snack',body,'','ripplePrice')
}
function trailPage(words=''){
 const s=D(),l=s.last;
 let body=l?.waiting?card(livingFigure('think'),'还记得要去'+places[l.dest].label,dateAt(l.at)+'　'+detours[l.site][2],
  main('resume','继续走')+b('later','改天再去'),true):
  card(livingFigure('inspect'),'在路上多看一眼','一段小小的岔路。停下来看看，再决定要不要往前走。','',true);
 if(!l?.waiting)body+='<div class="rippleWalks">'+Object.entries(detours).map(([k,d])=>card(pierIcon({bench:5,fountain:2,farm:6}[k]),d[1]+' · '+d[0],
   '再去'+places[d[4]].label,main('stop/'+k,'走一趟'))).join('')+'</div>';
 body+=card(pierIcon(15),'自己闲逛时顺路看看','每天最多一次。只在天气好、路程短时停一停，累了就记下原计划。不会耽误约会和送信。',
  s.detours?main('auto/detours/off','已开启 · 关闭'):b('auto/detours/on','已关闭 · 开启'));
 if(l&&!l.waiting)body+=note(dateAt(l.at)+'　'+detours[l.site][2]+' 之后又接着去'+places[l.dest].label+'了。');
 body+=row(btn('living/walk','沿途拾贝')+btn('letters/day','翻翻时光轴'));
 page('沿途小事','trail',body,words)
}
function photoPage(words=''){
 const s=D(),bounds=photoBounds(),autoOK=photoOptions()?.enabled;
 const controls=['居中','偏左','偏右','远景'].map((v,i)=>b('frame/'+i,v,s.frame===i?'picked':'option')).join('');
 let body=bounds?'<div class="rippleProof"><canvas width="320" height="240" id="rippleLens" aria-label="游戏内取景预览"></canvas></div>':
  note('溟月还没有完整入镜。回到她身边，或缩小画面再试。');
 body+='<div class="rippleModes">'+controls+'</div>';
 if(bounds)body+=row(main('move/l','左移')+main('move/r','右移')+main('move/u','上移')+main('move/d','下移'))+
  row(b('move/in','拉近')+b('move/out','拉远')+btn('photolife/snap','拍下这一刻','major'));
 body+=note('只取游戏中的人物和风景。人物接近边缘时，镜头会停住。照片留在本机，最多 12 张。');
 body+=card(livingFigure('camera'),'遇见风景也随拍',autoOK?'与奇景随拍共用每天一张的名额。天气晴好、站稳且完整入镜时才拍。':
  '须同时在海岛相册开启「奇景随拍」。两个开关都打开后，在下方六处也会随拍。',
   (s.scenes?main('auto/scenes/off','已开启 · 关闭'):b('auto/scenes/on','已关闭 · 开启'))+btn('photolife','海岛相册'));
 body+='<h3>带上相机去看看</h3><div class="rippleSpots">'+Object.entries(scenicSpots).map(([id,name])=>b('scene/'+id,name)).join('')+'</div>';
 page('海岛取景','photo',body,words);
 const lens=$('rippleLens');
 if(lens&&bounds){
  const c=lens.getContext('2d',{alpha:false});c.imageSmoothingEnabled=prefs.model==='hd';
  c.drawImage(cv,...bounds,0,0,320,240)
 }
}
function adjustFrame(k){
 const s=D();
 if(s.frame!==4){
  s.x=s.frame===1?-2:s.frame===2?2:0;s.y=0;s.zoom=s.frame===3?2:0;s.frame=4
 }
 s.x=clamp(s.x+(k==='l'?-1:k==='r'?1:0),-4,4);
 s.y=clamp(s.y+(k==='u'?-1:k==='d'?1:0),-4,4);
 s.zoom=clamp(s.zoom+(k==='in'?-1:k==='out'?1:0),-2,4);
 save();photoPage()
}

const unavailable='等溟月忙完手头的事、站稳脚再试。';
function handle(k,t='',u=''){
 const s=D();if(!s||!awake())return;
 const visible=()=>!sheet.hidden&&['ripples','ripplePrice','rippleMix'].includes(sheet.dataset.open)&&
   [...sheet.querySelectorAll('[data-ui]')].some(a=>a.dataset.ui===['ripples',k,t,u].filter(Boolean).join('/'));
 switch(k){
 case 'choose':{
  if(!visible())return;
  const id=t==='trait'?chooseByTrait():t;
  if(!known(goals,id))return;
  if(watching||trip)return menu(unavailable);
  choose(id);return project(id)
 }
 case 'shells':case 'oven':case 'snow':return project(k);
 case 'scoop':{
  const i=Number(t);
  if(!Number.isInteger(i)||!canCollect(i))return shellPage();
  if(!goFor('scoop',shellsBook[i][1],{i,goal:'shells'}))shellPage(unavailable);
  return
 }
 case 'cook':
  if(!recipeReady())return recipePage();
  if(!goFor('mix','table',{goal:'oven'}))recipePage(unavailable);
  return;
 case 'mix':if(visible())mix(t);return;
 case 'write':case 'post':case 'host':{
  if(s.active!=='snow'||complete('snow'))return snowPage();
  const v=s.visit;
  if(k==='write'&&v.wrote||k==='post'&&(!v.wrote||v.posted)||k==='host'&&visitReason())return snowPage();
  if(!goFor(k,k==='post'?'roomyuki':'table',{goal:'snow'}))snowPage(unavailable);
  return
 }
 case 'postpone':if(watching&&visible())leaveGuest();return snowPage('保留邀请函，下回再一起喝茶。');
 case 'gift':return giftPage();
 case 'take':
  if(!visible()||!known(gifts,t))return;
  if(!ready()||trip||walking)return giftPage(unavailable);
  return accept(t);
 case 'snack':return snackPage();
 case 'window':
  if(!food.includes(t))return;
  if(s.bag)return snackPage('先把提袋里的那份带回家。');
  if(!goFor('window','shop',{item:t}))snackPage(unavailable);
  return;
 case 'pay':{
  const q=seenOffers.find(v=>v.place===t&&String(v.cost)===u);
  if(!q||!visible()||sheet.dataset.open!=='ripplePrice'||!pierHere('shop',.2))return;
  seenOffers=[];
  if(!ready()||trip||personalTrip||letterRoute)return snackPage(unavailable);
  return checkout(q,false)
 }
 case 'carry':
  if(!s.bag)return snackPage();
  if(!carryHome())snackPage(unavailable);
  return;
 case 'auto':
  if(!['buy','scenes','detours'].includes(t)||!visible()||!['on','off'].includes(u))return;
  if(t==='buy'&&(s.bagProblem||!whole(S.letters.pocket)||!Array.isArray(S.letters.book)))return snackPage('零钱记录需要检查，暂不启用。');
  s[t]=u==='on';save();
  return t==='buy'?snackPage():t==='detours'?trailPage():photoPage();
 case 'trail':return trailPage();
 case 'stop':
  if(!known(detours,t)||s.last?.waiting)return trailPage();
  if(!weatherOkay())return trailPage('风雨天，等放晴再出发。');
  if(!goFor('detour',t,{dest:detours[t][4]}))trailPage(unavailable);
  return;
 case 'resume':
  if(!s.last?.waiting||!visible())return;
  if(!resumePlan())trailPage(weatherOkay()?unavailable:'等风雨过去再走。');
  return;
 case 'later':
  if(s.last?.waiting){closePanel();show('把这页折好，想走时在「沿途小事」里接着走。',4600)}return;
 case 'photo':return photoPage();
 case 'frame':
  if(['0','1','2','3'].includes(t)){s.frame=+t;save()}return photoPage();
 case 'move':
  if(['l','r','u','d','in','out'].includes(t))return adjustFrame(t);
  return;
 case 'scene':
  if(known(scenicSpots,t)&&!goFor('scene',t))photoPage(unavailable);
  return;
 default:return menu()
 }
}
registerPier('ripples',{init,tick,after,action:handle,arrive,worked,busy,step,carrying,freeTime,detour,visitSeat,interrupt,frame,scenic,answer,
 cards(){return [['ripples',14,'潮汐心愿','她的长计划']]}});
})();
