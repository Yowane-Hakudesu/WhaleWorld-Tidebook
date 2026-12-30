// Street life. Keep routes transient like strolls. Only a knock, a real meeting,
// an observed conversation or in-person help leaves a lasting record.
(()=>{
'use strict';
const ids=residentKeys, person=id=>ids.includes(id), name=id=>people[id][0];
const dayMs=86400000;
const dates={
 momo:['03-18','摄影','sea','月牙海滩','拍下海螺里的倒影','贝壳相框'],
 lulu:['04-21','绘画','fountain','喷泉边','画一张野花明信片','压花卡'],
 shio:['01-09','读书','tower','灯塔前','翻一页鲸歌谱','浪纹书签',true],
 rin:['09-16','读书','post','邮局前','对着老地图读邮路','首日封'],
 yuki:['10-02','绘画','berry','海莓田','画一页果派食谱','麦穗小像'],
 nana:['02-12','摄影','spring','山泉边','拍下泉水里的云','青瓷留影'],
 bubble:['07-25','钓鱼','pier','海钓台','试一试彩色浮漂','彩绘鱼漂'],
 sora:['12-11','钓鱼','reef','旧船边','听鱼线在风里轻响','星形线轴',true]
};
const names=list=>list.map(name).join('、');
const facts=()=>S.circle;
const activeSite=k=>k==='tea'?'竹影茶屋门前':k==='sea'?'月牙海滩':places[k]?.label||'街角';
const birthday=id=>person(id)&&(lastDay||localDate(clock())).slice(5)===dates[id][0];
const tag=(icon,t)=>'<div class="circleTitle">'+pierIcon(icon)+'<b>'+t+'</b></div>';
const face=id=>'<canvas data-actor="'+id+'"></canvas>';
const dateLabel=date=>Number(date.slice(-5,-3))+' 月 '+Number(date.slice(-2))+' 日';
const at=t=>(localDate(t)===localDate(clock())?'今天':dateLabel(localDate(t)))+' '+when(t);
const life=id=>S.book.lives[id];
const emotion=(id,n)=>{life(id).mood=clamp(life(id).mood+n,0,100)};
const job=id=>pierMods.shops?.duty?.(id)||'';
const near=(x,y,r)=>map===town&&Math.hypot(hero.x-x,hero.y-y)<=r;
const validTime=t=>Number.isSafeInteger(t)&&t>0;
const fresh=(t,age)=>validTime(t)&&clock()>=t&&clock()-t<age;
const ringList=(list,obj,max)=>{list.unshift(obj);list.length=Math.min(max,list.length)};
const safe=()=>!paused&&!document.hidden&&!window.pcBackground&&!healthState()&&!S.danger&&!S.swim&&!stunned()&&!lift&&!flight&&!rescue&&!fear()&&!helping&&!dayScene&&!meeting;
let trip=null,guide=null,nextCheck=0,nextOuting=0,lastDay='',lastWeather=0;
function calendar(){
 const t=new Date(clock()),nowDay=workDay(clock());
 return ids.map(id=>{
  const [month,n]=dates[id][0].split('-').map(Number);
  let d=new Date(t.getFullYear(),month-1,n,12);
  if(workDay(d)<nowDay)d.setFullYear(d.getFullYear()+1);
  return {id,date:localDate(+d),inDays:workDay(d)-nowDay}
 }).sort((a,b)=>a.inDays-b.inDays)
}
function init(){
 trip=guide=null;nextCheck=0;snooze=0;nextOuting=now+50000;lastWeather=now;lastDay='';
 const old=facts();
 if(!old||typeof old!=='object'||Array.isArray(old))S.circle={};
 const s=facts();
 for(const key of ['notes','news','updates'])if(!Array.isArray(s[key]))s[key]=[];
 for(const key of ['rest','gifts','wishes','rain','stories','orders'])
  if(!s[key]||typeof s[key]!=='object'||Array.isArray(s[key]))s[key]={};
 if(!['sea','tea','berry'].includes(s.booking?.site)||!/^\d{4}-\d{2}-\d{2}$/.test(s.booking.date))delete s.booking;
 s.notes=s.notes.filter(n=>n&&person(n.from)&&person(n.to)&&validTime(n.at)).slice(0,6);
 s.news=s.news.filter(n=>n&&typeof n.uid==='string'&&validTime(n.stamp)&&person(n.first)&&typeof n.head==='string'&&n.paths?.[n.first]).slice(0,5);
 s.updates=s.updates.filter(u=>u&&validTime(u.at)&&typeof u.line==='string').slice(0,7);
 if(!Number.isSafeInteger(s.turn))s.turn=0;
 for(const id of ids){
  if(!Number.isFinite(s.rain[id]))s.rain[id]=0;
  if(!validTime(s.rest[id]?.until)||!validTime(s.rest[id]?.start))delete s.rest[id];
  if(!person(s.gifts[id]?.friend)||s.gifts[id].item!==dates[id][5])delete s.gifts[id];
 }
 refreshDay()
}
function refreshDay(){
 const s=facts(),d=localDate(clock());
 if(d===lastDay)return;
 lastDay=d;
 if(d!==s.date){s.date=d;s.rain={};s.rainRest=false}
 for(const {id,date} of calendar()){
  if(s.gifts[id]?.day!==date)delete s.gifts[id];
  if(!fresh(s.orders[id]?.at,2*dayMs))delete s.orders[id]
 }
 for(const key of Object.keys(stories)){
  const a=s.stories[key];
  if(!a||![1,2,3,4].includes(a.stage)||!person(a.by)||!person(a.target)||
     (a.stage===1||a.stage===4)&&a.date!==d)delete s.stories[key]
 }
}
function event(place,title,body,actors,source='',witnesses=[]){
 return bayEvent({kind:'circle',place,title,body,actors,source,witnesses,scope:'public'})
}
function updateLine(line){
 ringList(facts().updates,{at:clock(),line},7)
}
function memory(a,b,text,score=3){
 const r=relation(a,b);
 r.value=clamp(r.value+score,-50,100);r.count++;r.at=clock();r.news=text;
 pairNote(a,b,text)
}
function sick(id,t=clock()){
 const r=facts()?.rest?.[id];
 return !!r&&r.start<=t&&t<r.until
}
function busy(id){return !!trip&&trip.ids.includes(id)}
function label(id){
 if(!person(id))return '';
 if(sick(id))return places[id].indoors?'在家休息':'请假回家';
 if(!busy(id))return '';
 return trip.end?trip.name:trip.knock?'在门口敲门':'去'+trip.where
}
function outfit(id){
 if(!person(id))return '';
 const o=places[id];
 if(o.indoors){
  if(sick(id)||neighborStatus(id)==='睡觉'||neighborStatus(id)==='在家')return 'sleep';
  return ''
 }
 if(wetSky()&&!o.topple&&guest?.id!==id)return 'rain';
 if(busy(id)&&trip.kind==='party'||birthday(id)&&!dates[id][6]&&!job(id))return 'feast';
 if(!busy(id)&&!sick(id)&&neighborStatus(id)==='散步'&&eventNow()===2)return 'feast';
 if(!busy(id)&&!sick(id)&&(job(id)||neighborStatus(id)==='工作'))return 'work';
 return ''
}
// A private conversation can never be promoted into a headline. Only these
// authored public activities can seed the chain, with positions rechecked.
function witnesses(o,actors){
 const seen=(a,b)=>{
  const d=Math.hypot(a.cx-b.cx,a.fy-b.fy);
  if(d>4.2)return false;
  for(let i=1;i<Math.ceil(d);i++){
   const x=Math.round(a.cx+(b.cx-a.cx)*i/Math.ceil(d)),y=Math.round(a.fy+(b.fy-a.fy)*i/Math.ceil(d));
   if(cell(town,x,y)?.solid&&!(x===a.x&&y===a.y)&&!(x===b.x&&y===b.y))return false
  }
  return true
 };
 const list=streetResidents().filter(v=>!actors.includes(v.id)&&!v.topple&&seen(o,v)).map(v=>v.id);
 if(map===town&&nearbyPeople(4.2).includes(o))list.push('hero');
 return list
}
function order(id,n){
 if(n.topic!=='berry'||id==='yuki'||!person(id)||facts().orders[id]?.source===n.uid)return;
 const source=n.paths[id].uid;
 if(pierMods.shops?.ask?.(id,'berry',source)){
  facts().orders[id]={source:n.uid,ref:source,at:clock(),state:'wait'};
  updateLine(name(id)+'听说了海莓，记下去牧场的路。')
 }
}
function purchased(id,good,uid,ref,ok=true){
 const v=facts()?.orders?.[id];
 if(good!=='berry'||!v||v.ref!==ref||v.state!=='wait')return;
 v.state=ok?'got':'later';v.at=clock();
 updateLine(name(id)+(ok?'买到了听说的那一篮海莓。':'没赶上这回的海莓，留到下回吧。'))
}
function announce(topic,place,head,actors){
 const first=actors[0],heard=witnesses(places[first],actors),stamp=clock();
 const uid=event(place,'街头见闻',head,actors,'',heard);
 if(!uid)return;
 const n={uid,head,topic,place,first,stamp,paths:{}};
 for(const id of [...actors,...heard])n.paths[id]={stamp,uid,from:'',seen:heard.includes(id)};
 ringList(facts().news,n,5);
 for(const id of actors)order(id,n)
}
function relay(from,to){
 const n=facts().news.find(t=>fresh(t.stamp,2*dayMs)&&t.paths[from]&&!t.paths[to]);
 if(!n)return false;
 const uid=event('town','街角转述',name(from)+'把这件事告诉了'+name(to)+'。'+n.head,[from,to],n.paths[from].uid);
 if(!uid)return false;
 n.paths[to]={stamp:clock(),uid,from};
 order(to,n);
 speak(from,'对了，'+n.head,5300,8500);
 return true
}
function noteTalk(item){
 if(!item?.live||!person(item.a)||!person(item.d)||item.a===item.d||map!==town)return;
 const {a,d,hello,reply}=item,A=places[a],D=places[d];
 if(!actorPresent(A)||!actorPresent(D)||Math.hypot(A.cx-D.cx,A.fy-D.fy)>3.7)return;
 if((a==='yuki'&&hello===townLines.yuki[0]||d==='yuki'&&reply===townLines.yuki[0])&&!relation(a,d).dispute){
  announce('berry','town','雪说，今天的海莓格外甜。',['yuki',a==='yuki'?d:a])
 }else if(!relation(a,d).dispute)relay(a,d)||relay(d,a)
}
function chatFact(id,q){
 if(!person(id))return '';
 if(/你.*生日|生日.*(几|日|何|哪|什|怎么过|想要)/.test(q)&&!ids.some(k=>k!==id&&q.includes(name(k))))
  return '我的生日是'+dateLabel(dates[id][0])+'。'+(dates[id][6]?'安静过就好，一张小纸条就很开心了。':'我想和朋友们聚一聚。');
 if(/听说了什么|听到什么消息|小镇传闻|街头见闻|街坊传闻|最近.*(?:传闻|新鲜事)/.test(q)){
  const n=facts()?.news.find(v=>fresh(v.stamp,2*dayMs)&&v.paths[id]);
  if(!n)return '这两天没听到能确定的新鲜事。';
  const h=n.paths[id];
  return at(h.stamp)+'，'+(person(h.from)?name(h.from)+'告诉我':'我也在场')+'。'+n.head
 }
 return ''
}

// A friend's score can change whom they invite. Cold relations need a real
// reconciliation first. A solitary sketchbook trip still works on a quiet day.
function occupied(id){
 const o=places[id];
 return pierBusy(id,'circle')||!actorPresent(o)||goingHome(o)||o.commute||o.topple||o.seek||o.surprised>now||
  o.greetUntil>now||todo.some(t=>t.id===id)||letterRoute?.target===id||sick(id)||job(id)||
  walkers.some(v=>v.seek?.id===id)||S.travel.list.some(v=>v.talking===id&&v.wait>clock())||
  sheet.dataset.open==='chat'&&talkId===id||dayRoute?.id===id||meeting?.id===id||rescue?.o===o
}
function freeResident(id){
 const l=life(id);
 return !occupied(id)&&!places[id].walk&&!voicesOnMap.has(id)&&l.energy>=22&&l.food>=20&&l.mood>=38
}
function friends(id,live=true,site=''){
 const target=places[site]||places[id];
 const score=peer=>{
  const o=places[peer],r=relation(id,peer);
  return r.value+(dates[id][1]===dates[peer][1]?17:0)-(r.at>clock()-180000?9:0)-
   Math.hypot(o.x-target.gx,o.y-target.gy)*.13
 };
 return ids.filter(peer=>peer!==id&&(!live||freeResident(peer))&&!relation(id,peer).dispute&&relation(id,peer).value>=0)
  .sort((a,b)=>score(b)-score(a))
}
function visitFriends(id){
 const full=facts().notes.filter(n=>!n.read).length>=6;
 return friends(id,false).filter(d=>neighborStatus(d)!=='睡觉'&&!sick(d)&&
  (!full||places[d].indoors)&&!facts().notes.some(n=>n.from===id&&n.to===d&&!n.read))
}
function depart(kind,guests,site,where,title,manual,extra={}){
 if(trip||!safe()||map!==town||stormSky()||!guests.length||!guests.every(freeResident))return false;
 if(wetSky()&&kind!=='visit'&&kind!=='quiet')return false;
 const start=clock();
 trip={kind,ids:guests,site,where,name:title,manual,start,limit:start+230000,radius:guests.length>1?2.3:1.6,...extra};
 if(manual){
  closePanel();watch(false);
  show(names(guests)+'出发了。去'+where+'，可以在街坊小聚里跟过去。',5500)
 }
 return true
}
function prepare(id,manual){
 const item=calendar().find(b=>b.id===id);
 if(!item||item.inDays===0||facts().gifts[id]?.day===item.date)return false;
 const friend=friends(id,true,'studio')[0];
 return friend&&depart('wrap',[friend],'studio','珊瑚工房门前','包装礼物',manual,{to:id,day:item.date})
}
function celebrate(id,manual){
 if(!birthday(id)||facts().wishes[id]===localDate(clock()))return false;
 const gift=facts().gifts[id],pals=friends(id,true,'sea');
 if(gift&&pals.includes(gift.friend))pals.unshift(...pals.splice(pals.indexOf(gift.friend),1));
 if(dates[id][6])return !!pals.length&&neighborStatus(id)!=='睡觉'&&
  depart('quiet',[pals[0]],'room'+id,neighborsBook[id][1],'悄悄送祝福',manual,{to:id});
 return freeResident(id)&&pals.length>=2&&depart('party',[id,...pals.slice(0,2)],'sea','月牙海滩','过生日',manual)
}
function gather(site,manual){
 const o=places[site],pool=ids.filter(freeResident);
 const distance=id=>Math.hypot(places[id].x-o.gx,places[id].y-o.gy);
 const host=pool.sort((a,b)=>distance(a)-distance(b))[0];
 if(!host)return false;
 const pals=friends(host,true,site);
 for(const a of pals){
  const b=pals.find(v=>v!==a&&!relation(v,a).dispute&&relation(v,a).value>=0);
  if(b)return depart('group',[host,a,b],site,activeSite(site),site==='tea'?'交换茶谱':'听潮小聚',manual)
 }
 return false
}
function start(kind,id,manual=true,to=''){
 switch(kind){
 case 'visit':{
  const options=visitFriends(id),target=to||options[0];
  return options.includes(target)&&depart('visit',[id],'room'+target,neighborsBook[target][1],'带礼物串门',manual,{to:target})
 }
 case 'hobby':{
  const [,hobby,site,where]=dates[id],other=friends(id,true,site).find(d=>dates[d][1]===hobby||relation(id,d).value>=5);
  return depart('hobby',other?[id,other]:[id],site,where,hobby,manual)
 }
 case 'prepare':return prepare(id,manual);
 case 'party':return celebrate(id,manual);
 case 'sea':case 'tea':return gather(kind,manual);
 case 'berry':return !relation('momo','yuki').dispute&&relation('momo','yuki').value>=0&&depart('berry',['yuki','momo'],'farm','小菜园','聊聊海莓',manual)
 }
}
function automatic(){
 if(!safe()||map!==town||!sheet.hidden||stroll||stormSky()||lift||guest||resting)return;
 const s=facts(),b=calendar()[0];
 if(!b.inDays&&celebrate(b.id,false))return;
 if(b.inDays<=7&&b.inDays&&prepare(b.id,false))return;
 if(s.booking)return;
 const n=s.turn++%8,choices=ids.slice(n).concat(ids.slice(0,n)).filter(id=>freeResident(id)&&neighborStatus(id)==='散步');
 if(!choices.length)return;
 if(n%4===0&&gather(n===0?'sea':'tea',false))return;
 if(n%4===2&&!fresh(s.orders.momo?.at,dayMs)&&start('berry','yuki',false))return;
 for(const id of choices){
  if(n%2===1&&start('visit',id,false))return;
  if(start('hobby',id,false))return
 }
}
function stop(message=''){
 const t=trip;
 if(!t)return;
 trip=null;nextOuting=now+85000;
 for(const id of t.ids){
  const o=places[id];
  if(!actorPresent(o)||goingHome(o)||o.topple||o.seek||pierBusy(id,'circle')||facts().orders[id]?.state==='wait')continue;
  if(Math.hypot(o.homeX-o.x,o.homeY-o.y)>3){
   o.aidHome=true;strollReturns.set(o,{x:o.homeX,y:o.homeY})
  }
 }
 if(message&&t.manual&&!t.end&&!healthState()&&sheet.hidden&&map===town)show(message,4000)
}
function stillValid(t){
 return map===town&&safe()&&!stormSky()&&(!wetSky()||t.kind==='visit'||t.kind==='quiet')&&
  t.start<=clock()&&t.limit>clock()&&!t.ids.some(occupied)&&
  (t.kind!=='party'||birthday(t.ids[0]))&&(t.kind!=='quiet'||birthday(t.to))&&
  (t.kind!=='wrap'||calendar().some(e=>e.id===t.to&&e.date===t.day))
}
function step(o){
 if(!busy(o.id)||!safe()||map!==town||occupied(o.id))return false;
 const t=trip,p=places[t.site];
 if(t.end||!sheet.hidden||t.knock)return true;
 const state=pierStepTo(o,p.gx,p.gy,t.radius);
 if(state==='here')o.face=t.site.startsWith('room')?'back':o.x<p.gx?'right':o.x>p.gx?'left':'front';
 return true
}
function giveAtDoor(t){
 const s=facts(),a=t.ids[0],d=t.to,host=places[d].indoors&&guest?.id!==d,quiet=t.kind==='quiet';
 const gift=quiet?(s.gifts[d]?.friend===a?s.gifts[d].item:'生日卡'):dates[a][5];
 const line=name(a)+'带着'+gift+'去'+neighborsBook[d][1]+(quiet?'送上生日祝福':'串门')+
  (host?'，在门口见到了'+name(d)+'。':'，主人外出，留了张纸条。');
 if(host){
  deliver(a,d,gift,line);
  speak(a,quiet?'生日快乐。我把心意放在这里啦。':'给你留的，喜欢吗？')
 }else{
  if(s.notes.length>=6){
   const read=s.notes.findIndex(n=>n.read);
   if(read<0)return '门袋装满了，'+name(a)+'带着礼物改天再来。';
   s.notes.splice(read,1)
  }
  ringList(s.notes,{from:a,to:d,at:clock(),gift},6);
  speak(a,'不在家呀。在门袋里留一张纸条吧。')
 }
 if(quiet)s.wishes[d]=localDate(clock());
 event(t.site,quiet?'门边的祝福':'敲门声',line,host?[a,d]:[a]);
 return line
}
function deliver(a,d,gift,line){
 memory(a,d,line,5);
 const r=relation(a,d);r.gift=gift;r.giver=a;emotion(d,4);emotion(a,2)
}
function readNotes(){
 for(const n of facts().notes){
  const id=n.to;
  if(n.read||!places[id].indoors||guest?.id===id||neighborStatus(id)==='睡觉')continue;
  n.read=clock();
  const line=name(id)+'回屋读到了'+name(n.from)+'的纸条，收下了'+n.gift+'。';
  deliver(n.from,id,n.gift,line);
  event('room'+id,'开门收信',line,[id,n.from]);updateLine(line);
  if(isHost(id))speak(id,'门袋里多了一份'+n.gift+'，还有小纸条！');
  save()
 }
}
function finish(t){
 const s=facts(),[a,b,c]=t.ids,site=t.site;
 t.end=clock()+(t.ids.length>=3?65000:19000);
 let line,first='',reply='';
 if(t.booking&&t.booking===s.booking)delete s.booking;
 if(t.kind==='wrap'){
  const gift=dates[t.to][5];
  s.gifts[t.to]={friend:a,day:t.day,item:gift,at:clock()};
  line=name(a)+'在珊瑚工房包好了一份生日礼物。';
  first='把彩带末端也剪成小小的鱼尾吧。';
  // A wrapped gift is a surprise. Only the maker gets to remember its contents.
  bayEvent({kind:'gift',place:site,title:'生日准备',body:line,actors:[a]})
 }else if(t.kind==='visit'||t.kind==='quiet'){
  line=giveAtDoor(t)
 }else{
  if(t.kind==='hobby'){
   line=names(t.ids)+'在'+t.where+dates[a][4]+'。';
   first=({摄影:'再等一朵云飘过来……好了！',绘画:'这抹蓝跟海的颜色好像。',读书:'这一行，我想再读一遍。',钓鱼:'鱼漂在动，嘘。'})[dates[a][1]];
   reply='下回换个地方，一起去吧。'
  }else if(t.kind==='party'){
   s.wishes[a]=localDate(clock());
   const gift=s.gifts[a],present=gift&&t.ids.includes(gift.friend);
   line=names(t.ids)+'在月牙海滩为'+name(a)+'庆生'+(present?'，送上了'+gift.item:'')+'。';
   if(present)Object.assign(relation(a,gift.friend),{gift:gift.item,giver:gift.friend});
   first='愿望许好啦，明年也要一起听潮。';reply='生日快乐！'
  }else if(t.kind==='berry'){
   line='雪在小菜园告诉沫沫，今天的海莓格外甜。';
   first=townLines.yuki[0];reply='等下班了，我也想去牧场看看。'
  }else{
   line=names(t.ids)+'在'+t.where+(site==='tea'?'交换了花茶配方。':'听完了一首潮汐的歌。');
   first=site==='tea'?'先放一点橘皮，再泡薄荷。':'三朵浪花，刚好一人一朵。';
   reply=site==='tea'?'闻起来，像清晨的花园！':'还有一朵，留给路过的朋友。'
  }
  for(const [i,id] of t.ids.entries()){
   for(const peer of t.ids.slice(i+1))memory(id,peer,line,t.kind==='party'?5:3);
   emotion(id,2);emote(id,1)
  }
  announce(t.kind,site,line,t.ids)
 }
 if(first)speak(a,first);
 if(reply&&b)speak(b,reply,5100,2300);
 if(c)speak(c,t.kind==='party'?'下回还来这里！':'一起坐坐吗？',4700,4900);
 updateLine(line);
 if(t.manual)show(line,4900);
 if(t.follow&&near(places[site].gx,places[site].gy,4.5)&&!walking)join();
 save()
}
function stepTrip(){
 const t=trip;if(!t)return;
 if(t.end){
  if(clock()>=t.end||map!==town||!safe()||t.ids.some(occupied)||stormSky())stop();
  return
 }
 if(!stillValid(t))return stop('街坊另有安排，这回没碰上，等有空再约吧。');
 if(!sheet.hidden)return;
 const p=places[t.site];
 if(!t.ids.every(id=>{const o=places[id];return !o.walk&&Math.hypot(o.x-p.gx,o.y-p.gy)<=t.radius+.001}))return;
 if(t.kind==='visit'||t.kind==='quiet'){
  if(!t.knock){t.knock=clock()+2200;speak(t.ids[0],'叩叩，'+name(t.to)+'在家吗？',2100);return}
  if(t.knock>clock())return
 }
 finish(t)
}

// Illness follows foreground exposure only. No invented rainy hours while away.
// The same interval makes the real timetable and the counter sign change.
function substitutes(){
 return ids.filter(id=>sick(id)&&job(id)).map(id=>({id,place:job(id),until:facts().rest[id].until}))
}
function leave(id,cause){
 if(sick(id))return false;
 const place=job(id)||'room'+id,start=clock(),until=start+(cause==='调休'?12:18)*60000;
 facts().rest[id]={start,until,cause,place};
 const line=name(id)+'请假到 '+when(until)+'，'+(job(id)?places[place].label+'需要帮班。':'回家休息。');
 event(place,'今日请假',line,[id]);updateLine(line);
 if(map===town&&actorPresent(places[id]))speak(id,'我想回屋歇一歇。');
 return true
}
function weatherTick(){
 const s=facts(),elapsed=clamp(now-lastWeather,0,1500);lastWeather=now;
 const candidates=[];
 for(const id of ids){
  const o=places[id],v=s.rest[id];
  if(v&&clock()>=v.until&&!v.ended){
   v.ended=true;
   if(o.indoors)life(id).energy=Math.min(100,life(id).energy+12);
   updateLine(name(id)+'的假期结束了。')
  }
  if(s.rainRest||sick(id)||!actorPresent(o)||goingHome(o))continue;
  s.rain[id]=Math.round(clamp((s.rain[id]||0)+(wetSky()?elapsed:-elapsed*2),0,180000));
  if(life(id).energy>16&&s.rain[id]<120000)continue;
  const clerk=job(id)&&pierMods.shops?.status?.(job(id))?.staff===id;
  if(o.topple||o.walk||o.greetUntil>now||pierBusy(id,clerk?'shops':'')||o.seek||todo.includes(o)||meeting?.id===id||rescue?.o===o)continue;
  candidates.push(id)
 }
 if(!candidates.length||!safe()||!sheet.hidden)return;
 const a=candidates.sort((a,b)=>Number(!!job(b))-Number(!!job(a))||life(a).energy-life(b).energy)[0];
 s.rainRest=true;leave(a,life(a).energy<=16?'疲劳':'淋雨');save()
}
function tick(){
 if(paused||document.hidden||window.pcBackground||!facts()||now<nextCheck)return;
 if(guide&&guide.route!==todo)guide=null;
 nextCheck=now+480;refreshDay();weatherTick();readNotes();
 const s=facts();
 if(trip){stepTrip();return}
 if(s.booking&&s.booking.date<=s.date&&safe()&&sheet.hidden&&map===town&&!stroll&&!wetSky()&&now>=snooze){
  snooze=now+15000;
  if(start(s.booking.site,'',false)){
   trip.manual=true;trip.booking=s.booking;
   show(names(trip.ids)+'赴约去了，在街坊小聚里可以跟去。',5600);return
  }
 }
 if(now>=nextOuting){nextOuting=now+37000;automatic()}
}
let snooze=0;
// Walk to a harmless rendezvous. Unlike a shop or a harvest target this stop
// never invokes the activity underfoot. The normal cancel() discards the stop.
function move(x,y,title,purpose,key=''){
 if(!safe())return show('先安顿好眼前的事，再动身吧。');
 const options=[];
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const a=Math.round(x)+dx,b=Math.round(y)+dy;
  if(Math.hypot(a-x,b-y)<=2.45&&free(town,a,b))options.push({a,b,d:Math.hypot(a-x,b-y)})
 }
 const dest=options.sort((a,b)=>a.d-b.d)[0];
 if(!dest)return show('这边暂时挤不进去，稍后再来。');
 cancel();closePanel();follow();
 if(map!==town)todo.push(places['out'+map.id]);
 todo.push({type:'circleStop',id:'circleStop',map:'town',gx:dest.a,gy:dest.b,label:title,purpose,key});
 next()
}
function arrive(o){
 if(map!==town||!safe()||!near(o.gx,o.gy,1.1))return;
 if(o.purpose==='story'&&stories[o.key])return storyView(o.key);
 if(o.purpose==='group'&&trip&&o.key===trip.start)return join();
 show('这里已经散场了，回街坊小聚看看。')
}
function watch(site=true){
 if(!trip||map!==town)return;
 const p=site?places[trip.site]:places[trip.ids[0]];
 closePanel();camera.pan=true;camera.x=site?p.gx:p.cx;camera.y=site?p.gy:p.fy;$('focusBtn').hidden=false
}
function join(){
 const t=trip;
 if(!t||t.ids.length<3||t.joined||!safe()||t.end&&clock()>=t.end)return;
 const p=places[t.site];
 if(!near(p.gx,p.gy,4.5))return move(p.gx,p.gy,t.where,'group',t.start);
 if(!t.end){closePanel();t.follow=true;show('先在这里等一等，等大家都到了就能一起玩。');return}
 if(t.ids.some(id=>!actorPresent(places[id])||Math.hypot(places[id].x-p.gx,places[id].y-p.gy)>2.4))return;
 t.joined=true;cancel();closePanel();follow();
 for(const id of t.ids)bond(id,1);
 mood(3);playPose('wave',2600);speak('me',t.kind==='party'?'生日快乐！':'也给我留个位子吧。');
 speak(t.ids[1],'等你半天啦！',4000,1900);
 const line='溟月和'+names(t.ids)+'在'+t.where+(t.kind==='party'?'一起庆生。':t.site==='tea'?'交换了花茶配方。':'一起听潮。');
 recordDay(line,'friend');event(t.site,'多一个位子',line,['hero',...t.ids]);updateLine(line);save()
}
// The four private concerns only reveal details in person. No dialogue, desk
// note, model output or player text is copied into the public event stream.
const stories={
 cat:{by:'momo',icon:5,title:'石板路上的脚印',request:'橘子今天没来蹭我的篮子。你能确认一下它安不安全吗？',
  site:'fountain',where:'喷泉附近',task:'在石板路找橘猫',do:'蹲下看看橘子',got:'看见橘子安稳地晒太阳',reply:'在暖石板上呀，知道它平安我就放心了。'},
 tea:{by:'nana',icon:0,title:'茶屋的空椅子',request:'我想让清静的午后热闹一点。店门口贴一张花茶小聚的海报怎么样？',
  site:'tea',where:'竹影茶屋门前',task:'去茶屋贴海报',do:'贴上小聚海报',got:'挂好花茶小聚的海报',reply:'我去留几把椅子。谢谢你，下回一起来！'},
 gift:{by:'lulu',icon:1,title:'彩带里藏什么',request:'想亲手做一份生日礼物。帮我到工房挑个合心意的图样好吗？',
  site:'studio',where:'珊瑚工房门前',task:'去挑生日图样',do:'挑图样',got:'挑好了生日图样',reply:'一看就是用心选的。礼盒的彩带交给我吧！'},
 relief:{by:'rin',icon:4,title:'空出来的一下午',request:'脚步慢得快赶不上钟声了。帮我去邮局填张调休单吧，我想睡一会儿。',
  site:'post',where:'蓝鸥邮局门前',task:'去邮局办调休',do:'在门旁填调休单',got:'取回了调休单',reply:'终于能歇一歇了。谢谢你来回跑这一趟。'}
};
function storyInfo(k){
 const data=stories[k],s=facts().stories[k];
 if(s)return s;
 const target=calendar().find(e=>e.id!==data.by).id;
 return {stage:0,by:data.by,target,date:localDate(clock())}
}
function destination(k){
 if(k==='cat'){
  const cat=wildActors.find(o=>o.i===0);
  if(cat)return {x:cat.cx,y:cat.fy,where:'橘猫身边'}
 }
 const o=places[stories[k].site];
 return {x:o.gx,y:o.gy,where:stories[k].where}
}
function atSite(k){
 const d=destination(k);
 return near(d.x,d.y,k==='cat'?3.7:2.6)&&(k!=='cat'||wildActors.some(o=>o.i===0))
}
function canTalk(id){
 return localFriend(id)&&!walking&&!dash&&!(S.cool[id]>clock())&&neighborStatus(id)!=='睡觉'
}
function findSpeaker(k){
 const id=storyInfo(k).by;
 if(!safe())return;
 if(canTalk(id))return storyView(k);
 go(id);
 if(walking&&todo.some(o=>o.id===id))guide={id,k,route:todo}
}
function resumeStory(id){
 if(!guide||guide.id!==id||guide.route!==todo||walking||todo.length)return false;
 const {k}=guide;guide=null;
 if(!safe()||!canTalk(id))return false;
 storyView(k);return true
}
function storyAction(k,cmd,answer){
 if(!Object.keys(stories).includes(k)||!safe())return;
 const s=facts(),b=storyInfo(k),a=b.by,r=stories[k];
 if(b.stage===4)return storyView(k);
 if(cmd==='see'&&b.stage===2){
  if(!atSite(k)){
   const d=destination(k);return move(d.x,d.y,d.where,'story',k)
  }
  if(k==='gift'&&answer!==b.target)return storyView(k,'图样还不太对，看看对方平时喜欢做什么。');
  if(k==='cat'){
   const cat=wildActors.find(o=>o.i===0);
   cat.rest=now+9000;playPose('gather',2100)
  }else playPose('write',2200);
  b.stage=3;
  recordDay(r.got+'，还要当面告诉'+name(a)+'。','help')
 }else{
  if(!canTalk(a))return findSpeaker(k);
  if(cmd==='listen'&&b.stage===0){
   b.stage=1;s.stories[k]=b;emotion(a,2);bond(a,1);emote(a,1);
   recordDay('留了一会儿，听'+name(a)+'把烦恼说完。','friend')
  }else if(cmd==='soothe'&&b.stage===1&&!b.rested){
   b.rested=clock();emotion(a,1);cancel();closePanel();playPose('sit',5200);
   if(map===town)places[a].greetUntil=now+5500;
   speak(a,'你肯听我说完，就已经好很多了。',5100);
   recordDay('听'+name(a)+'说完，陪她坐了一会儿。','friend');save();return
  }else if(cmd==='accept'&&b.stage===1){
   b.stage=2;recordDay('答应'+name(a)+'，'+r.task+'。','help')
  }else if(cmd==='report'&&b.stage===3){
   if(k==='relief'&&(sick(a)||pierBusy(a,job(a)?'shops':'')))return storyView(k,'等她忙完手头的事再交调休单。');
   b.stage=4;b.date=localDate(clock());b.done=clock();
   emotion(a,6);bond(a,3);emote(a,1);mood(2);playPose('wave',2200);
   if(k==='relief')leave(a,'调休');
   if(k==='gift'&&!s.gifts[b.target])s.gifts[b.target]={friend:a,item:dates[b.target][5],day:calendar().find(e=>e.id===b.target).date,at:clock()};
   if(k==='tea'&&!s.booking)s.booking={date:b.date,site:'tea'};
   const line=r.got+'，当面告诉了'+name(a)+'。';
   recordDay(line,'help');
   bayEvent({kind:'concern',place:map.id,title:r.title,actors:['hero',a],body:line})
  }else return storyView(k)
 }
 save();storyView(k)
}

// A compact page per subject. Only the player at the speaker's side sees the
// details of their concern. Public life and private errands stay separate.
const menu=[['','街角'],['people','街坊'],['stories','心事'],['dates','生日'],['news','见闻']];
const button=(path,text,major=false)=>btn('circle/'+path,text,major?'major':'option');
const row=(...items)=>'<div class="circleRow">'+items.join('')+'</div>';
const card=text=>'<article class="circleCard">'+text+'</article>';
const lead=(title,text)=>'<div class="circleBand"><b>'+title+'</b><p>'+text+'</p></div>';
const portrait=(id,text)=>'<div class="circleFace">'+face(id)+'<div><b>'+name(id)+'</b><small>'+text+'</small></div></div>';
const suffix=id=>sick(id)?'休假至 '+when(facts().rest[id].until):label(id)||pierMods.shops?.label?.(id)||(strollReturns.has(places[id])?'散步归来':neighborStatus(id));
const actionName=id=>dates[id][1]==='钓鱼'?'钓鱼':dates[id][1]==='读书'?'读书':'去'+dates[id][1];
function open(tab,content){
 const nav=menu.map(([k,l])=>btn(k?'circle/'+k:'circle',l,k===tab?'picked':'option')).join('');
 openPanel('街坊小聚','<div class="circlePage"><nav>'+nav+'</nav>'+content+
  '<footer>'+btn('pier','小镇手账')+btn('isle/links','街坊往来')+'</footer></div>','circle')
}
function current(){
 const t=trip;
 if(!t)return '';
 const status=t.end?'在一起了':t.knock?'敲门等候':'正在路上';
 return card('<div class="circleGroup">'+t.ids.map(face).join('')+'</div><b>'+t.name+' · '+status+'</b><p>'+
  names(t.ids)+' · '+t.where+'</p>'+row(button('watch','看会场'),button('follow','跟着她'),
  t.ids.length<3?'':t.joined?'已加入':t.follow?'已经等在现场':button('join','去加入',true),button('stop','结束邀约')) )
}
function booking(){
 const b=facts().booking;
 if(!b||trip?.booking)return '';
 return card(tag(14,'已约 · '+(b.site==='berry'?'雪和沫沫聊海莓':activeSite(b.site)))+'<p>'+dateLabel(b.date)+'起，街坊有空、天气合适时在镇上碰面。错过可顺延。</p>'+row(button('unbook','取消预约')))
}
function homeView(note=''){
 const s=facts(),b=calendar()[0],todayId=b.inDays===0?b.id:null;
 const sickList=ids.filter(id=>sick(id));
 const avail=ids.filter(freeResident);
 const important=todayId?card(tag(1,'今天是'+name(todayId)+'的生日')+
  '<p>'+(dates[todayId][6]?'她想安静过一天。':'可以约朋友去海边庆生。')+'</p>'+row(button('dates','翻开生日簿',true))):'';
 const appointments=s.booking?'':row(button('book/sea','约下次听潮'),button('book/tea','约下次聊茶'));
 const condition=map!==town?'回到镇上，再约人出去走走。':wetSky()?'等雨过后再相约。':avail.length<3?'有人还在忙，先约下一次吧。':'三人一聚，也能带溟月一起去。';
 const meeting=trip?current():card(tag(0,'约朋友出来坐坐')+'<p>'+condition+'</p>'+
  (avail.length>=3&&map===town&&!wetSky()?row(button('meet/sea','海边听潮',true),button('meet/tea','茶屋聊茶')):'')+appointments);
 const time=when(clock());
 open('',(note?lead('稍候再约',esc(note)):'')+
  (!trip&&!note?lead(time+'　'+(avail.length?avail.length+' 位街坊有空':'各自在忙'),
   avail.length?names(avail.slice(0,4))+(avail.length>4?'等':'')+'可以出门。':'趁这会儿，翻翻大家的生日和见闻。'):'')+
  important+meeting+booking()+
  (sickList.length?'<h3>有人请假</h3>'+sickList.map(leaveCard).join(''):'')+
  (!trip?card(tag(6,'雪的海莓')+'<p>请雪和沫沫在菜园碰面。听说海莓甜，沫沫会惦记着去牧场。</p>'+
   row(button('berry','现在约两人聊聊'),s.booking?'':button('book/berry','约下班后'),button('news','她们听说了什么'))):'')+
  '<h3>街角近况</h3>'+(s.updates.slice(0,4).map(u=>'<div class="circleLog"><time>'+at(u.at)+'</time>'+esc(u.line)+'</div>').join('')||
  '<p>有人敲门、出发或如约相见，都能在这里看到。</p>')+row(button('people','选一位街坊'),button('','再看一眼')))
}
function leaveCard(id){
 const a=facts().rest[id],desk=job(id)||a.place;
 return card(portrait(id,'休息到 '+when(a.until)+' · '+(places[id].indoors?'已经回屋':'暂离岗位'))+
  row(btn(['shop','bakery','tea','barn'].includes(desk)?'shops/desk/'+desk:'shops','查看排班与替班'),button('person/'+id,'近况')))
}
function peopleView(){
 const notes=facts().notes;
 open('people','<div class="circleGrid">'+ids.map(id=>'<button class="circlePerson" data-ui="circle/person/'+id+'">'+
  face(id)+'<b>'+name(id)+' · '+dates[id][1]+'</b><small>'+esc(suffix(id))+'</small></button>').join('')+'</div>'+
  '<h3>门边的纸条</h3>'+(notes.map(n=>'<div class="circleLog"><time>'+at(n.at)+'</time>'+name(n.from)+' → '+
  name(n.to)+'　'+(n.read?'已收下'+esc(n.gift):'等回家再读')+'</div>').join('')||'<p>带礼物敲门，主人不在时会留纸条。回屋后才读得到。</p>'))
}
function personView(id){
 const [,hobby,,where,action]=dates[id],pals=friends(id,false),target=visitFriends(id).slice(0,3);
 const peer=pals[0],day=calendar().find(d=>d.id===id);
 const habits=card(tag(15,'闲时喜欢'+hobby)+'<p>去'+where+action+'。有相同爱好的街坊，更容易结伴。</p>'+
  row(button('start/hobby/'+id,actionName(id),true),button('dates','生日簿')));
 const friendsList=card(tag(10,'带礼物敲敲门')+'<p>挑一位朋友。关系亲近、爱好相投，更常走动。</p>'+
  (target.length?row(...target.map(d=>button('visit/'+id+'/'+d,name(d)+(places[d].indoors?'在家':'外出')))):'<p>等朋友醒来、收了纸条再去吧。</p>'));
 const notes=facts().orders[id];
 const head=portrait(id,neighborsBook[id][0]+' · '+dateLabel(day.date)+'生日')+'<p>'+esc(suffix(id))+'　'+neighborsBook[id][1]+'</p>';
 open('people',card(head+row(goBtn(id,'去找她'),btn('talkHand/'+id,'说说话'),btn('togs/'+id,'看看衣装')))+
  (sick(id)?leaveCard(id):'')+(busy(id)?current():'')+habits+friendsList+
  (peer?card(portrait(peer,linkName(relation(id,peer))+' · '+dates[peer][1])+
   row(btn('letters/pair/'+id+'_'+peer,'看看共同经历'),btn('isle/links','所有关系'))):'')+
  (notes?'<div class="circleLog"><time>'+at(notes.at)+'</time>'+({wait:'惦记着去买海莓',got:'在牧场买到了海莓',later:'这次没赶上'})[notes.state]+'</div>':''))
}
function dateView(){
 const rows=calendar().map(({id,date,inDays})=>{
  const b=facts(),done=b.wishes[id]===date,g=b.gifts[id];
  const state=done?'已经送上祝福':g?'朋友已准备好生日礼物':dates[id][6]?'想安静过一天':'喜欢热闹';
  const action=done?'':inDays===0?button('start/party/'+id,dates[id][6]?'悄悄送祝福':'约大家庆生',true):g?'':button('start/prepare/'+id,'请朋友准备礼物');
  return card(portrait(id,dateLabel(date)+'　'+(inDays===0?'就是今天':inDays===1?'明天':'还有 '+inDays+' 天'))+
   '<p>'+state+'</p>'+row(action,button('person/'+id,'去看看')))
 });
 open('dates',lead('生日簿','每年同一天。朋友会提前一周准备，也可以先请她们去工房。只在生日当天庆祝。')+rows.join(''))
}
function newsView(){
 const items=facts().news.map(n=>{
  const path=Object.entries(n.paths).filter(([id,h])=>(person(id)||id==='hero')&&validTime(h?.stamp)).sort((a,b)=>a[1].stamp-b[1].stamp);
  return card(tag(n.topic==='berry'?6:12,esc(n.head))+'<small>'+at(n.stamp)+'　'+esc(activeSite(n.place))+'</small>'+
   path.map(([id,h])=>'<div class="circleLog"><time>'+when(h.stamp)+'</time>'+
    (person(h.from)?name(h.from)+' → ':h.seen?'在场 · ':'亲历 · ')+(id==='hero'?'溟月':name(id))+'</div>').join(''))
 });
 open('news',lead('谁告诉你的？','从亲历者开始，只沿着现场目击和当面交谈传开。私聊、悄悄话和心事不会上墙。')+
  row(button('berry','约雪聊海莓'),btn('gazette','看日报'))+(items.join('')||'<p>街上还没有新消息。先去小聚或找朋友一起出门。</p>'))
}
function storiesView(){
 open('stories',lead('留点时间，听她说','走到她身边，听完可以陪她坐一会儿，或答应帮个忙。接下的事过夜也保留。')+
  Object.entries(stories).map(([k,r])=>{
   const s=storyInfo(k),status=['去看看','已经听她说过','已经答应','等着回话','今天已办好'][s.stage];
   return card(tag(r.icon,r.title)+portrait(s.by,status)+row(button('story/'+k,s.stage===4?'回看':'听听她的心事',s.stage!==4)))
  }).join(''))
}
function storyView(k,hint=''){
 const r=stories[k],b=storyInfo(k),a=b.by;
 const stage=b.stage,here=canTalk(a),place=places[a].indoors?neighborsBook[a][1]:'街上';
 let text=stage?r.request:(here?'她像是有话要说，陪她一会儿吧。':'当面问候，才知道她在想什么。');
 let buttons='',progress='';
 if(!stage||stage===1){
  if(neighborStatus(a)==='睡觉')text='她已经睡了，白天再来吧。';
  else if(S.cool[a]>clock())text='她想安静一下，等会儿再来。';
  else if(!here)buttons=button('find/'+k,'去找'+name(a),true);
  else if(!stage)buttons=button('listen/'+k,'我在听',true);
  else buttons=button('accept/'+k,'我来帮忙',true)+(b.rested?'':button('soothe/'+k,'陪她坐一会儿'))
 }else if(stage===2){
  progress='接下来 · '+r.task;
  if(k==='gift')progress+='。要送给'+name(b.target)+'，她平时爱'+dates[b.target][1]+'。';
  if(!atSite(k))buttons=button('see/'+k,r.task,true);
  else if(k==='gift'){
   const i=ids.indexOf(b.target);
   buttons=[ids[(i+3)%8],b.target,ids[(i+5)%8]].sort((a,b)=>ids.indexOf(a)-ids.indexOf(b))
    .map(id=>button('see/gift/'+id,dates[id][5])).join('')
  }else buttons=button('see/'+k,r.do,true)
 }else if(stage===3){
  progress=r.got+'，回去告诉'+name(a)+'吧。';
  buttons=here?button('report/'+k,'当面告诉她',true):button('find/'+k,'去找'+name(a),true)
 }else{
  text=r.reply;progress='办好了 · '+at(b.done)
 }
 open('stories',card(tag(r.icon,r.title)+portrait(a,place+' · '+suffix(a))+'<blockquote>'+text+'</blockquote>'+
  (progress?'<p>'+progress+'</p>':'')+(hint?'<small>'+hint+'</small>':'')+row(buttons))+
  row(button('stories','其他心事'),button('person/'+a,'她的近况')))
}

function ask(kind,id='',to=''){
 if(trip)return homeView();
 if(map!==town)return homeView('回到镇上的街道再试试。');
 if(!safe())return homeView('先把手头的事安顿好，再邀朋友。');
 if(stormSky()||wetSky()&&!['visit','quiet'].includes(kind))return homeView('风雨过后再出门吧。');
 if(id&&!person(id)||to&&!person(to)||!['visit','hobby','party','prepare','berry','tea','sea'].includes(kind))return;
 if(kind==='berry'&&(relation('momo','yuki').dispute||relation('momo','yuki').value<0))return homeView('沫沫和雪还有点别扭。先去街坊往来帮忙捎句话吧。');
 if(start(kind,id,true,to))return;
 const guests=kind==='berry'?['yuki','momo']:kind==='visit'||kind==='hobby'?[id]:[];
 const busyOne=guests.find(k=>!freeResident(k));
 homeView(busyOne?name(busyOne)+'正在'+suffix(busyOne)+'，过一会儿再约吧。':'有朋友在当班、休息或另有安排，稍后再试试。')
}
function action(k='',t='',u=''){
 refreshDay();
 switch(k){
 case 'people':return peopleView();
 case 'person':if(person(t))return personView(t);return;
 case 'dates':return dateView();
 case 'news':return newsView();
 case 'stories':return storiesView();
 case 'story':if(Object.keys(stories).includes(t))return storyView(t);return;
 case 'find':if(Object.keys(stories).includes(t))return findSpeaker(t);return;
 case 'listen':case 'soothe':case 'accept':case 'see':case 'report':return storyAction(t,k,u);
 case 'watch':return watch();
 case 'follow':return watch(false);
 case 'join':return join();
 case 'stop':if(trip?.booking)delete facts().booking;stop();save();return homeView();
 case 'book':{
  if(!['tea','sea','berry'].includes(t)||facts().booking)return;
  const d=new Date(clock());
  if(d.getHours()>=20)d.setDate(d.getDate()+1);
  facts().booking={site:t,date:localDate(+d)};snooze=0;save();return homeView()
 }
 case 'unbook':delete facts().booking;save();return homeView();
 case 'meet':return ['tea','sea'].includes(t)?ask(t):undefined;
 case 'berry':return ask('berry');
 case 'visit':return person(t)&&person(u)?ask('visit',t,u):undefined;
 case 'start':return person(u)&&['hobby','prepare','party'].includes(t)?ask(t,u):undefined;
 default:return homeView()
 }
}
// Small pixel objects accompany the existing actors. Do not paint over the
// face or tail. A note stays on a real door until its addressee returns.
function after(o,x,y){
 if(map!==town||!facts())return;
 const s=facts();
 if(typeof o.id==='string'&&o.id.startsWith('room')&&s.notes.some(n=>!n.read&&o.id==='room'+n.to)){
  p(x+12,y-10,13,9,'#593c35');p(x+13,y-9,11,7,'#fff2ba');
  for(let i=0;i<5;i++){p(x+13+i,y-9+Math.floor(i*.65),1,1,'#d99c54');p(x+23-i,y-9+Math.floor(i*.65),1,1,'#d99c54')}
  p(x+17,y-6,3,3,'#cf5456')
 }
 if(o.id==='tea'&&s.stories.tea?.stage>=3){
  p(x-23,y-17,13,16,'#725231');p(x-22,y-16,11,13,'#fff3cf');p(x-20,y-14,7,2,'#4c887f');
  p(x-20,y-10,6,4,'#bd7349');p(x-14,y-9,2,2,'#d8975a')
 }
 if(o.type==='wild'&&o.i===0&&o===wildActors.find(v=>v.i===0)&&s.stories.cat?.stage===2){
  const b=Math.round(Math.sin(now/285)*1.7);
  p(x-2,y-26+b,4,5,'#6d4533');p(x-1,y-26+b,2,4,'#ffe095');p(x-1,y-20+b,2,2,'#ffc85d')
 }
 if(o.type!=='npc'||!busy(o.id)||o.topple)return;
 const t=trip;
 if(t.kind==='visit'||t.kind==='quiet'||t.kind==='wrap'){
  if(t.end&&t.kind!=='wrap')return;
  const a=x+(o.face==='left'?-15:6);
  p(a,y-13,10,10,'#753f36');p(a+1,y-12,8,8,'#e37e55');p(a,y-13,10,2,'#fab267');
  p(a+4,y-13,2,10,'#ffeaa0');p(a+1,y-15,3,2,'#ffcf70');p(a+6,y-15,3,2,'#ffcf70')
 }else if(t.end&&t.kind==='hobby'){
  const h=dates[t.ids[0]][1],a=x-6;
  if(h==='摄影'){
   p(a+2,y-14,5,3,'#3b687b');p(a,y-12,13,8,'#193752');p(a+1,y-11,11,2,'#89cabe');
   p(a+5,y-11,6,6,'#577ea2');p(a+6,y-10,4,4,'#173655');p(a+6,y-10,2,1,'#e5fffd')
  }else if(h==='钓鱼'){
   const side=o.face==='left'?-1:1;
   for(let i=0;i<15;i++)p(x+(6+i)*side,y-9-i,2,2,'#94552d');
   p(x+21*side,y-23,1,21,'#fff8c0');p(x+21*side-1,y-4,3,5,'#e67542');p(x+21*side-1,y-3,3,1,'#ffdc87')
  }else{
   p(a-1,y-13,15,10,'#9b623c');p(a,y-12,13,8,'#fff2c9');p(x,y-12,1,8,'#dbc287');
   if(h==='绘画'){p(a+2,y-10,3,3,'#d48667');p(a+8,y-8,4,2,'#659787')}
   else for(let i=0;i<3;i++){p(a+1,y-11+i*2,4,1,'#d4a074');p(a+8,y-11+i*2,4,1,'#c6a080')}
  }
 }
}
registerPier('circle',{init,tick,step,action,after,arrive,resumeStory,busy,label,sick,substitutes,outfit,noteTalk,chatFact,
 bought:purchased,missed:(id,good,source)=>purchased(id,good,'',source,false)})
})();
