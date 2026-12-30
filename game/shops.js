// The counters share one cold room. Unattended shelves keep the old emergency
// supplies. A dispatch is only a request: nobody pays before arriving.
(() => {
'use strict';
const counters={
 barn:{name:'云朵牧舍',good:'berry',clerk:'yuki',icon:6,from:8,to:18,off:1,inside:'feed'},
 bakery:{name:'海盐烘焙坊',good:'cake',clerk:'rin',icon:1,from:8,to:20,off:3,inside:'bake'},
 shop:{name:'海风杂货铺',good:'jam',clerk:'lulu',icon:9,from:8,to:20,off:2,inside:'store'},
 tea:{name:'竹影茶屋',good:'tea',clerk:'nana',icon:0,from:10,to:20,off:4,inside:'serve'}
};
const streets=Object.keys(counters),sellable=['berry','cake','fish','plum','jam','tea'];
const fresh={berry:8,milk:5,cake:3,jam:3,tea:3},cap={berry:18,milk:12,cake:10,jam:8,tea:8};
const recipes={bakery:{berry:2,milk:1},shop:{berry:2},tea:{milk:1}};
const roomFor=good=>streets.find(k=>counters[k].good===good);
const name=k=>k==='milk'?'鲜奶':wares[k][0];
const person=id=>id==='hero'?'溟月':people[id]?.[0]||(/^wander\d+$/.test(id)?travelName(+id.slice(6)):'街坊');
const week='日一二三四五六',room=k=>k==='stall'?'广场摊位':counters[k]?.name||maps[k]?.name||'街边';
// West of the fountain, away from the old tree-covered fair. A soft
// mat preserves every old path, including saves made in this exact spot.
if(!places.plazastall){
 add(town,'plazastall','mat',13,18,2,1,'广场摊位',14,20,false);
 reserved.add(20*W+14)
}
const doorstep=k=>places[k==='stall'?'plazastall':k];
const world=()=>S.shops,life=id=>S.book.lives[id],day=()=>workDay(clock());
const integer=(x,max=1e12,back=0)=>Number.isSafeInteger(x)&&x>=0?Math.min(max,x):back;
const hh=h=>String(h).padStart(2,'0')+':00';
const when=t=>new Date(t).toTimeString().slice(0,5);
const prefix=n=>'counter-'+world().since+'-'+n;
const serial=()=>++world().seq;
const store=()=>{save();refreshHud()};
const goodDay=()=>!stormSky(seaWeather());
const known=id=>residentKeys.includes(id);
const allowed=k=>streets.includes(k);
const seat=id=>world().line.find(q=>q.id===id);
const up=()=>!paused&&!document.hidden&&!window.pcBackground;
const standing=()=>!condition&&!S.swim&&!healthState()&&!S.danger&&!lift&&!flight&&!fear()&&!stunned()&&!resting&&!walking&&!dash&&!rescue;
const checkLeave=id=>!!pierMods.circle?.sick?.(id);
const hall=k=>k==='stall'||allowed(k)||openings.some(([id])=>id===k);
const livingShop=id=>pierMods.leases?.stalls?.()?.find(o=>o.id===id&&hall(o.place));
const activeLine=new Map(),readyAt=new Map(),paid=new Map(),legs=new Map();
let nextMarket=0,nextGuest=0,firstRoute=0,tab='',detail='',toast='',lastRender='';

function init(){
 const a=S.shops||{},b=a.booth||{};
 const s=S.shops={
  since:integer(a.since,9e15,clock()),seq:integer(a.seq),stock:{},due:{},calls:{},issued:{},
  day:integer(a.day,1e6,day()),sales:integer(a.sales),gross:integer(a.gross),bought:{},keeps:{},
  sailed:integer(a.sailed,1e6),parcel:null,milk:integer(a.milk,9e15),basket:integer(a.basket,9e15),cover:allowed(a.cover)?a.cover:'',
  booth:{permit:b.permit===true,automatic:b.automatic===true,rows:{}},line:[],slips:[]
 };
 for(const k of Object.keys(fresh))s.stock[k]=integer(a.stock?.[k],cap[k],fresh[k]);
 for(const k of streets){
  s.due[k]=integer(a.due?.[k],9e15);
  const q=a.calls?.[k];
  if(known(q?.id)&&q.until>clock()&&q.until-clock()<=600000&&!relieving(q.id))s.calls[k]={id:q.id,until:q.until};
  if(a.issued?.[k]===s.day)s.issued[k]=s.day
 }
 for(const id of residentKeys){
  s.bought[id]=integer(a.bought?.[id],4);s.keeps[id]={};
  for(const k of ['jam',...openings.map((_,i)=>'craft'+i)]){
   const amount=integer(a.keeps?.[id]?.[k]);
   if(amount)s.keeps[id][k]=amount
  }
 }
 for(const k of sellable){
  const r=b.rows?.[k];
  if(!integer(r?.qty,6)||!integer(r?.price,80))continue;
  s.booth.rows[k]={qty:integer(r.qty,6),price:integer(r.price,80)};
  s.booth.permit=true
 }
 if(!s.booth.permit||!total())s.booth.automatic=false;
 if(sellable.includes(a.parcel?.good)&&integer(a.parcel.n)&&integer(a.parcel.cost,80)&&integer(a.parcel.day,1e6)){
  const q=a.parcel;
  s.parcel={n:q.n,good:q.good,cost:integer(q.cost,80),day:q.day};s.seq=Math.max(s.seq,q.n)
 }
 const ids=new Set();
 for(const q of Array.isArray(a.line)?a.line:[]){
  if(!known(q?.id)||seat(q.id)||!integer(q.n)||ids.has(q.n)||!integer(q.by,1e6)||!integer(q.cost,1000)||!hall(q.place))continue;
  if(q.kind==='desk'?roomFor(q.good)!==q.place:
     q.kind==='stall'?q.place!=='stall'||!sellable.includes(q.good):
     q.kind!=='guest'||!/^wander\d+$/.test(q.host)||!/^craft\d+$/.test(q.good))continue;
  s.line.push({n:q.n,id:q.id,by:q.by,place:q.place,good:q.good,cost:q.cost,kind:q.kind,
   source:String(q.source||'').slice(0,128),host:String(q.host||'').slice(0,32),auto:!!q.auto,stage:integer(q.stage,2)});
  ids.add(q.n);s.seq=Math.max(s.seq,q.n)
 }
 for(const r of Array.isArray(a.slips)?a.slips.slice(0,18):[]){
  if(!integer(r?.n)||!integer(r.at,9e15)||!hall(r.place)||typeof r.label!=='string')continue;
  s.slips.push({n:r.n,at:r.at,place:r.place,label:r.label.slice(0,42),id:known(r.id)?r.id:'hero',
   value:integer(r.value,1000),kind:['stall','desk','guest','buy','cover','crate','night'].includes(r.kind)?r.kind:'desk',
   uid:String(r.uid||'').slice(0,128)});
  s.seq=Math.max(s.seq,r.n)
 }
 activeLine.clear();readyAt.clear();paid.clear();legs.clear();
 tab='';detail='';lastRender='';toast='';nextMarket=0;nextGuest=now+42000;firstRoute=now+13000;
 resetDay()
}
function resetDay(){
 const s=world(),d=day();
 if(d>s.day){
  s.day=d;s.sales=0;s.gross=0;s.bought={};s.issued={};s.calls={};s.cover=''
 }
}
function receipt(kind,place,id,label,value,uid=''){
 const s=world(),r={n:serial(),at:clock(),kind,place,id,label,value,uid};
 s.slips.unshift(r);s.slips.length=Math.min(18,s.slips.length);
 return r
}
function report(place,title,body,actors,shared=false,source=''){
 return bayEvent({kind:'shop',place:place==='stall'?'plazastall':place,title,body,actors,source,scope:shared?'public':'private',key:prefix(serial())})
}
function near(k){
 const p=map===town?doorstep(k):map.id===k&&allowed(k)?places[counters[k].inside]:null;
 return !!p&&Math.hypot(hero.x-p.gx,hero.y-p.gy)<2.1
}
function goCounter(k){
 if(!hall(k)||!up())return;
 if(condition||healthState()||S.danger||S.swim)return care();
 if(lift||flight||stunned()||rescue||fear())return show('先歇一会儿，再去柜台吧。');
 if(near(k)&&standing()&&!auto)return render(k==='stall'?'stall':'desk',k);
 cancel();closePanel();follow();
 const inside=map.id===k&&allowed(k),p=inside?places[counters[k].inside]:doorstep(k);
 if(!inside&&map!==town)todo.push(places['out'+map.id]);
 todo.push({type:'shopVisit',id:k+'_desk',key:k,gx:p.gx,gy:p.gy,label:room(k)+'柜台'});
 next()
}
function arrive(o){
 if(!hall(o.key)||!near(o.key)||auto||!standing())return;
 if(o.key==='stall')hero.face='front';
 playPose('wave',1300);render(o.key==='stall'?'stall':'desk',o.key,'到柜台了。');save()
}
function duty(id){
 const t=new Date(clock()),h=t.getHours();
 for(const k of streets){
  const b=counters[k];
  if(id===b.clerk&&b.off!==t.getDay()&&h>=b.from&&h<b.to&&neighborStatus(id,clock(),true)==='工作')return k
 }
 return ''
}
function onShift(v,k){
 if(!v?.settled||openings[v.job]?.[0]!==k||!todayWork(v)||v.outing||v.journey)return false;
 if(lifting(v)||v.water||v.critical||v.impact||roadUpset(v)||v.drop||v.vitality===0)return false;
 return trialAtStation(v,v,dailyRoutes.get(v.id))
}
function usable(id){
 const o=places[id];
 return known(id)&&actorPresent(o)&&!checkLeave(id)&&!goingHome(o)&&!o.commute&&!o.topple&&!o.seek&&!(o.surprised>now)&&
  ![stroll?.a,stroll?.d,meeting?.id,rescue?.o?.id,guest?.id].includes(id)&&!pierBusy(id,'shops')
}
function occurs(k){
 const p=counters[k],t=new Date(clock());
 return t.getHours()>=p.from&&t.getHours()<p.to&&p.off!==t.getDay()
}
// Reserve the relief worker at the button click, before the next path tick.
function relieving(id){
 const t=clock();return Object.values(world().calls).some(q=>q.id===id&&q.until>t&&q.until<=t+600000)
}
function callFor(k){
 const q=world().calls[k];
 return q?.until>clock()&&q.until-clock()<=600000&&(!duty(q.id)||duty(q.id)===k)&&usable(q.id)?q.id:''
}
function atDoor(id,k){
 const o=places[id],p=places[k];
 return usable(id)&&!o.walk&&Math.hypot(o.x-p.gx+1,o.y-p.gy)<=1.3
}
function status(k){
 if(!allowed(k))return {open:false,staff:'',reason:'没有这个柜台。'};
 const b=counters[k],t=new Date(clock()),h=t.getHours(),rest=b.off===t.getDay();
 const state={open:false,staff:'',reason:'',rest,from:b.from,to:b.to,scheduled:duty(b.clerk)?b.clerk:'',relief:''};
 if(rest||h<b.from||h>=b.to){
  state.reason=rest?'周'+week[b.off]+'店休':h<b.from?hh(b.from)+'开班':'今天已打烊';
  return state
 }
 if(!world()){state.reason='准备开门';return state}
 if(world().cover===k&&near(k)&&standing()&&!auto)state.staff='hero';
 if(!state.staff){
  const v=S.isle?.locals?.find(a=>onShift(a,k));
  if(v)state.staff=visitorId(v)
 }
 if(!state.staff){
  const id=state.relief=callFor(k);
  const planned=id||state.scheduled;
  if(planned&&atDoor(planned,k))state.staff=planned;
  else state.reason=planned?checkLeave(planned)?person(planned)+'请假':person(planned)+(usable(planned)?'赶来中':'暂时离岗'):'等人替班'
 }
 if(state.staff){state.open=true;state.reason=person(state.staff)+(state.staff==='hero'||state.relief?'替班':'当值')}
 return state
}
function lit(k){return !allowed(k)||status(k).open}
function boost(k){
 const s=world();if(!s||!allowed(k))return '';
 const n=s.stock,limit=x=>cap[x]-(s.basket?(x==='berry'?2:x==='milk'?1:0):0);
 if(k==='barn'){
  const m=Math.min(2,limit('milk')-n.milk),f=Math.min(wetSky(seaWeather())?2:4,limit('berry')-n.berry);
  if(m<=0&&f<=0)return '';
  n.milk+=Math.max(m,0);n.berry+=Math.max(f,0);
  return [m>0?'鲜奶 ×'+m:'',f>0?'海莓 ×'+f:''].filter(Boolean).join('、')
 }
 const out=counters[k].good,recipe=recipes[k],amount=k==='bakery'?2:1;
 if(limit(out)-n[out]<amount||Object.keys(recipe).some(x=>n[x]<recipe[x]))return '';
 for(const [x,v] of Object.entries(recipe))n[x]-=v;
 n[out]+=amount;
 return name(out)+' ×'+amount
}
function production(k,shift){
 const s=world(),t=clock();
 if(!shift.open||s.due[k]>t||!goodDay())return;
 s.due[k]=t+({barn:95000,bakery:120000,shop:175000,tea:150000})[k];
 const output=boost(k);
 if(!output||s.issued[k]===s.day)return;
 s.issued[k]=s.day;
 report(k,room(k)+(k==='barn'?'收好鲜货':'开张备货'),person(shift.staff)+'当班时，'+room(k)+'备好'+output+'。',[shift.staff],true)
}
function quote(good){
 const place=roomFor(good);
 if(!place||!world())return;
 const qty=world().stock[good],base=good==='berry'?10:price(good);
 const n=Math.max(1,base+(qty<=2?1:qty>=6?-1:0));
 return {place,good,price:n,qty,open:status(place).open}
}

function total(){return Object.values(world().booth.rows).reduce((sum,r)=>sum+r.qty,0)}
function stallPrice(k){return Math.max(1,Math.round(resale[k]?resale[k]*1.15:price(k)*.85))}
function stallOpen(){
 return !S.danger&&!healthState()&&!condition&&world().booth.permit&&total()>0&&(world().booth.automatic||near('stall')&&standing()&&!auto)
}
function sourceFor(kind,k,host=''){
 if(kind==='desk'){
  const offer=quote(k);
  if(offer)return {...offer,qty:Math.max(0,offer.qty-1),label:name(k)}
 }else if(kind==='stall'){
  const row=world().booth.rows[k];
  if(sellable.includes(k)&&row?.qty>0)return {good:k,qty:row.qty,place:'stall',label:name(k),price:row.price,open:stallOpen()}
 }else if(kind==='guest'){
  const r=livingShop(host);
  if(r&&r.good===k&&r.price>0&&r.qty>0)return {...r,open:true}
 }
}
function edible(k){return k==='berry'||k==='fish'||wares[k]?.[4]==='food'}
function available(q){
 if(edible(q.good)&&life(q.id).stock>=99)return;
 const offer=sourceFor(q.kind,q.good,q.host);
 if(offer?.open&&offer.qty&&offer.price<=q.cost&&offer.place===q.place&&life(q.id)?.pay>=offer.price+4)return offer
}
function release(q,missed=false){
 const s=world(),i=s.line.indexOf(q);
 if(i===-1)return;
 s.line.splice(i,1);readyAt.delete(q.id);activeLine.delete(q.id);legs.delete(q.id);
 if(missed&&q.source)pierMods.circle?.missed?.(q.id,q.good,q.source)
}
function clearStall(k){
 for(const q of [...world().line])if(q.kind==='stall'&&(!k||q.good===k))release(q);
 if(!total())world().booth.automatic=false
}
function reservedOrders(kind,k,host=''){
 return world().line.filter(q=>q.kind===kind&&q.host===host&&q.good===k&&q.by>=day()).length
}
function request(id,kind,k,host='',source='',spontaneous=false){
 if(!world()||!known(id))return false;
 const p=sourceFor(kind,k,host),s=world();
 if(!p)return false;
 if(source&&typeof source!=='string')return false;
 if(!source&&(!p.open||p.qty<=reservedOrders(kind,k,host)||!usable(id)||duty(id)||busy(id)||relieving(id)||life(id).pay<p.price+4||(s.bought[id]||0)>=2))return false;
 const old=seat(id);
 if(old){
  if(source&&source===old.source&&old.good===k)return true;
  if(!source||!old.auto||old.stage)return false;
  release(old)
 }
 const q={n:serial(),id,good:k,kind,host,place:p.place,cost:p.price,source:String(source).slice(0,128),
  by:day()+(source?1:0),auto:spontaneous,stage:0};
 s.line.push(q);nextMarket=0;
 if(!spontaneous)save();
 return true
}
function ask(id,good,source=''){
 return !!roomFor(good)&&request(id,'desk',good,'',source)
}
function candidates(place){
 const door=doorstep(place),d=id=>Math.hypot(places[id].x-door.gx,places[id].y-door.gy);
 return residentKeys.filter(id=>usable(id)&&!duty(id)&&!busy(id)&&!relieving(id)&&!seat(id)&&
  !paid.has(id)&&!strollBusy(places[id])&&(world().bought[id]||0)<2)
  .sort((a,b)=>d(a)-d(b)||life(b).pay-life(a).pay)
}
function suggest(){
 const s=world();if(s.line.length>=3)return;
 const offers=[];
 if(stallOpen()&&(s.booth.automatic||!s.line.some(q=>q.kind==='stall'&&!q.auto)))for(const good of Object.keys(s.booth.rows))offers.push(['stall',good,'','stall']);
 for(const r of (pierMods.leases?.stalls?.()||[]).slice(0,8))if(hall(r.place)&&r.qty>0)offers.push(['guest',r.good,r.id,r.place]);
 const start=s.seq%streets.length;
 for(const place of streets.slice(start).concat(streets.slice(0,start)))if(status(place).open)offers.push(['desk',counters[place].good,'',place]);
 for(const [kind,k,host,p] of offers){
  for(const id of candidates(p)){
   const door=doorstep(p),o=places[id];
   if(Math.hypot(door.gx-o.x,door.gy-o.y)>55&&kind==='desk')continue;
   if(request(id,kind,k,host,'',true))return
  }
 }
}
function facing(o,p){
 const dx=p.gx-o.x,dy=p.gy-1-o.y;
 o.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'front':'back';
 o.watchSeaUntil=now+1100
}
function busy(id){return legs.has(id)||paid.has(id)}
function label(id){
 if(paid.has(id))return '收好刚买的东西';
 const leg=legs.get(id);
 if(!leg)return '';
 const place=room(leg.place);
 if(leg.role==='clerk')return atDoor(id,leg.place)?'在'+place+'当值':'赶去'+place+'值班';
 return (readyAt.has(id)?'在'+place+'排队':'去'+place+'买东西')
}
function step(o){
 const leg=legs.get(o.id);
 if(!leg||!usable(o.id)||!up()||rescue?.o===o||o.greetUntil>now||sheet.dataset.open==='chat'&&talkId===o.id)return false;
 const p=doorstep(leg.place);
 if(leg.hold&&(leg.role==='clerk'?atDoor(o.id,leg.place):nearDoor(o,p,3.35))){
  facing(o,p);return true
 }
 leg.hold=false;
 const moving=pierStepTo(o,leg.x,leg.y,leg.radius);
 if(moving==='here'){leg.hold=true;facing(o,p)}
 return true
}
function nearDoor(o,p,radius){return !o.walk&&Math.hypot(o.x-p.gx,o.y-p.gy)<=radius}
function atLine(q){
 return activeLine.get(q.id)===q&&readyAt.has(q.id)&&usable(q.id)&&nearDoor(places[q.id],doorstep(q.place),3.35)
}
function head(q){
 if(!atLine(q))return false;
 const order=a=>readyAt.get(a.id);
 return !world().line.some(a=>a.place===q.place&&a.kind===q.kind&&a.host===q.host&&a!==q&&atLine(a)&&
  (order(a)<order(q)||order(a)===order(q)&&a.n<q.n))
}
function arrangeCover(k){
 const s=world(),st=status(k);
 if(st.open||!occurs(k)||st.relief||st.scheduled&&!checkLeave(st.scheduled))return;
 if(!s.line.some(q=>q.place===k&&q.source&&day()<=q.by&&neighborStatus(q.id)==='散步'&&usable(q.id)))return;
 const id=candidates(k)[0];
 if(id)s.calls[k]={id,until:clock()+600000}
}
function activeCounter(k){
 const st=status(k);
 if(!occurs(k)||st.staff&&!known(st.staff))return;
 const id=st.relief||st.scheduled,p=places[k];
 if(!id||!usable(id)||legs.has(id)||seat(id)?.stage||paid.has(id))return;
 legs.set(id,{role:'clerk',place:k,x:p.gx-1,y:p.gy,radius:1.3,hold:atDoor(id,k)})
}
function buildLine(){
 const s=world(),group={},was=new Map(activeLine);
 activeLine.clear();
 for(const q of [...s.line]){
  if(q.by<day()||q.kind==='stall'&&!s.booth.rows[q.good]||q.kind==='guest'&&!pierMods.leases?.pendingOffer?.(q.host,q.good)){
   release(q,true);continue
  }
  if(legs.has(q.id)||paid.has(q.id)||!usable(q.id)||q.source&&neighborStatus(q.id)!=='散步'||!available(q))continue;
  const i=group[q.place]||0;
  if(i>=3)continue;
  group[q.place]=i+1;
  const p=doorstep(q.place),o=places[q.id];
  const plaza=q.kind==='stall';
  const x=p.gx+(plaza?[-2,2,0]:[2,1,-1])[i],y=p.gy+(plaza?[1,1,3]:[1,3,3])[i];
  const exact=Math.hypot(o.x-x,o.y-y)<.1||free(town,x,y)&&!strollBlocked(o,x,y)&&!!talkTile(o,x,y);
  const radius=exact?.06:1.06;
  const waiting=nearDoor(o,p,3.35)&&Math.hypot(o.x-x,o.y-y)<=radius+.01;
  legs.set(q.id,{place:q.place,x,y,radius,hold:waiting,role:'buyer'});
  activeLine.set(q.id,q);was.delete(q.id);
  if(!waiting){readyAt.delete(q.id);continue}
  if(!readyAt.has(q.id)){
   readyAt.set(q.id,now);
   if(map===town&&!voicesOnMap.has(q.id))speak(q.id,'你好，想要一份'+available(q).label+'。',2600)
  }
 }
 for(const id of was.keys())readyAt.delete(id)
}
function settle(q){
 if(!up()||!q||!head(q)||q.kind==='stall'&&q.stage!==2)return false;
 const p=available(q);if(!p)return false;
 const s=world(),l=life(q.id),k=q.good,t=p.price,where=q.place;
 if(q.kind==='stall'){
  if(!s.booth.automatic&&(!standing()||auto||!near('stall')))return false;
  if(!--s.booth.rows[k].qty)delete s.booth.rows[k];
  earn(t);s.sales++;s.gross+=t
 }else if(q.kind==='guest'){
  if(!pierMods.leases?.sale?.(q.host,q.id,k,t))return false
 }else{
  if(s.stock[k]<=1)return false;
  s.stock[k]--
 }
 l.pay-=t;
 if(edible(k))l.stock++;
 else s.keeps[q.id][k]=(s.keeps[q.id][k]||0)+1;
 l.mood=Math.min(100,l.mood+2);s.bought[q.id]=Math.min(4,(s.bought[q.id]||0)+1);
 release(q);
 if(q.kind==='stall'&&!s.booth.rows[k])clearStall(k);
 const shopName=q.kind==='guest'?p.title:room(where);
 const actors=[q.id,q.kind==='stall'?'hero':q.kind==='guest'?q.host:status(where).staff].filter(Boolean);
 const text=person(q.id)+'在'+shopName+'买到'+p.label+'，'+(edible(k)?'放进了食物袋。':'收进了自己的小盒子。');
 const uid=report(where,'柜台交货',text,actors,false,q.source);
 receipt(q.kind,where,q.id,p.label,t,uid);
 if(q.kind==='desk'&&s.cover===where&&status(where).staff==='hero'){
  earn(2);receipt('cover',where,q.id,'替班分成',2,uid);
  if(sheet.hidden)show('替班招待了'+person(q.id)+'，工钱 ＋2 枚。')
 }
 if(q.kind==='stall'){
  recordDay(person(q.id)+'从小摊带走了'+p.label+'，收到 '+t+' 枚。','goods');
  if(sheet.hidden)show('小摊卖出'+p.label+'，收到 '+t+' 枚。')
 }
 paid.set(q.id,{until:now+4000,good:k});
 if(map===town)speak(q.id,'收到啦，谢谢！',2900);
 if(q.kind==='desk')pierMods.circle?.bought?.(q.id,k,uid,q.source);
 store();return true
}
function tick(){
 if(!world()||!up()||now<nextMarket)return;
 nextMarket=now+820;
 resetDay();
 const s=world(),t=clock();
 if(s.cover&&(!near(s.cover)||!standing()||auto||!occurs(s.cover)))s.cover='';
 for(const [id,p] of paid)if(p.until<=now)paid.delete(id);
 legs.clear();
 for(const k of streets){
  if(s.calls[k]&&(s.calls[k].until<=t||s.calls[k].until>t+600000||!occurs(k)))delete s.calls[k];
  if(s.line.length)arrangeCover(k);
  if(now>=firstRoute||s.calls[k]||s.line.some(q=>q.place===k)||tab==='desk'&&detail===k&&opened())activeCounter(k);
  production(k,status(k))
 }
 if(now>=nextGuest){
  nextGuest=now+62000;
  if(sheet.hidden||opened())suggest()
 }
 buildLine();
 for(const q of [...s.line]){
  if(!head(q)||now-readyAt.get(q.id)<2600)continue;
  if(q.kind!=='stall')settle(q);
  else if(s.booth.automatic){
   if(q.stage<2){q.stage++;readyAt.set(q.id,now)}
   else settle(q)
  }
 }
 if(opened())render(tab,detail,toast,true)
}

// Deliberate transfers. Storage already excludes everything on the stall
// or inside a parcel. Closing, collecting or returning a parcel is idempotent.
const darkHours=()=>{const h=new Date(clock()).getHours();return h>=20||h<8};
const voyage=()=>day()-(new Date(clock()).getHours()<8?1:0);
const canPack=()=>darkHours()&&!world().parcel&&world().sailed<voyage();
const opened=()=>!sheet.hidden&&sheet.dataset.open==='shops';
const button=(id,text,main=false)=>btn('shops/'+id,text,main?'major':'option');
const primary=(id,text)=>button(id,text,true);
const lineButtons=(...items)=>'<div class="scActions">'+items.filter(Boolean).join('')+'</div>';
function goodsRow(k,title,body,control=''){
 const icon=wares[k]?itemImage(k):pierIcon(+k);
 return '<div class="scGood">'+icon+'<div><b>'+esc(title)+'</b><small>'+esc(body)+'</small></div>'+control+'</div>'
}
function back(message,page=tab,k=detail){
 nextMarket=0;
 if(page&&opened())render(page,k,message);
 else show(message)
}
function commit(message,page=tab,k=detail){
 playPose('work',1650);store();back(message,page,k)
}
function buy(k,cost){
 const p=quote(counters[k].good);
 if(!p.open||!near(k))return back('要在开门的柜台前才能结账。');
 if(!p.qty)return back('最后一份已经卖掉了。');
 if(cost!==String(p.price))return back('价签变了，看看新价格再决定吧。');
 if(!pay(p.price))return back('贝壳币不够，先留着吧。');
 changeStock(p.good,1);world().stock[p.good]--;
 const label=name(p.good),text='在'+room(k)+'买到一份'+label+'。';
 const uid=report(k,'选了一份鲜货',text,['hero',status(k).staff]);
 receipt('buy',k,'hero',label,p.price,uid);recordDay(text,'goods');
 commit(label+'放进了背包，花了 '+p.price+' 枚。')
}
function cover(k,kind){
 const s=world();
 if(kind==='stop'){
  if(s.cover===k)s.cover='';
  delete s.calls[k];store();return back('已交班，重新看柜台值班表。')
 }
 if(!occurs(k)||status(k).open)return back('现在没有空班。');
 if(kind==='me'){
  if(!near(k)||auto)return back('先带溟月到门前，再接下临时班。');
  s.cover=k;delete s.calls[k];
  if(!s.line.some(q=>q.place===k))nextGuest=now+5000;
  return commit('挂好营业牌了。每招待一位街坊分 2 枚，离开就交班。')
 }
 const id=candidates(k)[0];
 if(!id)return back('附近的伙伴暂时都走不开，你也能亲自替班。');
 s.calls[k]={id,until:clock()+600000};store();
 back('请'+person(id)+'赶来。本人到达后才开门，最多替班十分钟。')
}
function deliver(kind){
 const s=world(),n=s.stock,k=kind==='finish'?'bakery':'barn';
 if(!near(k))return back('到了'+room(k)+'门口再交接。');
 if(kind==='giveBack'&&s.basket){
  n.berry+=2;n.milk+=1;s.basket=0;
  return commit('原封退回，冷柜收好两颗海莓和一瓶奶。')
 }
 if(!status(k).open)return back('柜台休息中。等开门或申请替班吧。');
 if(kind==='milk'){
  if(s.milk>clock()||n.milk>=cap.milk-(s.basket?1:0))return back('奶桶还没空出来。');
  n.milk++;s.milk=clock()+45000;
  return commit('装好一瓶鲜奶，放进了冷柜。')
 }
 if(kind==='fruit'){
  if(stock('berry')<1||n.berry>=cap.berry-(s.basket?2:0))return back('没有可交付的海莓，或冷柜已经装满了。');
  changeStock('berry',-1);n.berry++;
  return commit('从随身果篮拿了一颗海莓，补进公用冷柜。')
 }
 if(kind==='take'&&!s.basket){
  if(n.berry<2||n.milk<1)return back('原料不够，牧舍还需要补货。');
  n.berry-=2;n.milk--;s.basket=clock();
  return commit('两颗海莓和一瓶鲜奶已经装箱。到烘焙坊交货吧。','cargo')
 }
 if(kind==='finish'&&s.basket){
  if(n.cake>cap.cake-2)return back('烘焙坊的架子满了。等空出两格，或把原料送回牧舍。');
  s.basket=0;n.cake+=2;changeStock('cake',1);
  const body='溟月从牧舍送来两颗海莓和一瓶奶。出炉三块蛋糕，两块摆上柜，一块留给她。';
  const uid=report(k,'跑一趟，换一块蛋糕',body,['hero',status(k).staff],true);
  receipt('crate',k,'hero','鲜奶海莓箱',0,uid);recordDay(body,'goods');
  return commit('出炉啦！柜台 ＋2 块，背包 ＋1 块。','cargo')
 }
}
function list(k,cost){
 const s=world(),b=s.booth,r=b.rows[k],v=r?.price||stallPrice(k);
 if(!b.permit||total()>=6||stock(k)<1||!near('stall'))return back('请带上存货，在摊前空出一格。');
 if(String(v)!==cost)return back('这件商品的价签变了，确认后再摆货。');
 changeStock(k,-1);if(r)r.qty++;else b.rows[k]={price:v,qty:1};
 nextGuest=Math.min(nextGuest,now+5200);commit('摆上一份'+name(k)+'。街坊拿到货后才付款。','stock')
}
function withdraw(k){
 const b=world().booth;
 if(!b.rows[k]||!near('stall'))return;
 changeStock(k,1);
 if(!--b.rows[k].qty){delete b.rows[k];clearStall(k)}
 commit('收回一份'+name(k)+'。')
}
function closeStall(){
 const b=world().booth;
 for(const [k,r] of Object.entries(b.rows))changeStock(k,r.qty);
 b.rows={};b.automatic=false;b.permit=false;clearStall();
 commit('收好摊布，没卖出的物品已全部放回背包。','stall')
}
function nightAction(mode,k){
 const s=world(),b=s.booth,q=s.parcel;
 if(mode==='box'){
  if(!canPack()||!near('stall')||!sellable.includes(k)||!b.rows[k]?.qty)return back('这件没能装箱，重新看看夜航单。');
  s.parcel={n:serial(),day:voyage(),good:k,cost:b.rows[k].price};
  if(!--b.rows[k].qty){delete b.rows[k];clearStall(k)}
  return commit('装好'+name(k)+'。送到海风杂货铺门外的夜航柜就能结账。','night')
 }
 if(!q||String(q.n)!==k)return;
 if(mode==='return'){
  s.parcel=null;changeStock(q.good,1);
  return commit('已拆箱，'+name(q.good)+'回到背包。','stall')
 }
 if(mode!=='send'||!near('shop'))return;
 s.sailed=Math.max(s.sailed,q.day);s.parcel=null;s.sales++;s.gross+=q.cost;earn(q.cost);
 const text='把一份'+name(q.good)+'寄上了夜航船。';
 const uid=report('shop','夜航寄售',text,['hero']);
 receipt('night','shop','hero',name(q.good),q.cost,uid);
 recordDay(text,'goods');commit('夜航柜已收货，收到 '+q.cost+' 枚。','tickets')
}
function tend(k,n,good){
 const b=world().booth,q=world().line.find(q=>String(q.n)===n&&q.kind==='stall');
 if(!near('stall')||auto||!q||!head(q)||!available(q)||b.automatic)return back('这笔订单已经变了，再看看摊前的队伍。');
 if(k==='hello'&&q.stage===0){
  q.stage=1;speak('me','好呀，马上就好。',2000);
  return commit(person(q.id)+'要一份'+name(q.good)+'，挑对再包。')
 }
 if(k==='wrap'&&q.stage===1){
  if(q.good!==good)return back('这份不是'+person(q.id)+'要的。放回去，看看她点了什么。');
  q.stage=2;
  return commit('扎好了纸袋，还没有扣货。把它递给'+person(q.id)+'吧。')
 }
 if(k==='hand'&&q.stage===2&&settle(q)){
  playPose('wave',1800);return back('交给'+person(q.id)+'一份'+name(q.good)+'，小票已写好。')
 }
}
function invite(kind,k,id){
 if(!known(id))return;
 const good=kind==='guest'?livingShop(k)?.good:k;
 if(!good||!request(id,kind,good,kind==='guest'?k:''))return back('现在不方便来，或柜台已经收摊了。');
 const p=seat(id);
 back(person(id)+'收到了邀请。到店后再看余量和价格。',kind==='stall'?'stall':kind,kind==='guest'?k:p.place)
}
function look(id){
 const o=places[id];
 if(!known(id)||map!==town||!actorPresent(o))return back('先回到街上再找她。');
 closePanel();camera.pan=true;camera.x=o.cx;camera.y=o.fy;$('focusBtn').hidden=false
}

function banner(i,title,line){
 return '<div class="scBand">'+pierIcon(i)+'<div><b>'+esc(title)+'</b><small>'+esc(line)+'</small></div></div>'
}
function paper(text){return '<p class="scPaper">'+esc(text)+'</p>'}
function art(k,txt){
 return '<div class="scTile">'+(k==='milk'?pierIcon(6):itemImage(k))+'<b>'+name(k)+'</b><small>'+esc(txt)+'</small></div>'
}
function queueView(place,kind,host=''){
 const s=world(),g=s.line.filter(q=>q.place===place&&q.kind===kind&&q.host===host);
 if(!g.length)return '';
 const q=g.find(head);
 const sign=o=>o===q?'柜台前':atLine(o)?'排队中':activeLine.get(o.id)===o?'赶来中':!usable(o.id)?'改天来':!available(o)?'等货或开门':'稍后到';
 const holder=g.map(o=>{
  const info=sourceFor(o.kind,o.good,o.host),label=info?.label||'手作品';
  return '<div class="scQueue"><b>'+esc(person(o.id))+'</b><span>'+esc(label)+' · '+sign(o)+'</span>'+
    (map===town&&actorPresent(places[o.id])?button('watch/'+o.id,'看她'):'')+
    (!o.source?button('withdraw/'+o.n,'撤约'):'')+'</div>'
 }).join('');
 let content='';
 if(q&&kind==='stall'){
  const item=name(q.good),v=person(q.id);
  content='<div class="scCounter"><b>'+esc(v)+'想要'+item+' · '+q.cost+' 枚</b>';
  if(s.booth.automatic)content+='<small>'+['正在招待','包好纸袋','准备交到手上'][q.stage]+'，可随时接手。</small>';
  else if(!near('stall'))content+=lineButtons(primary('go/stall','回摊位'));
  else if(q.stage===0)content+=lineButtons(primary('hello/'+q.n,'招呼'+esc(v)));
  else if(q.stage===1)content+=lineButtons(...Object.keys(s.booth.rows).map(k=>button('wrap/'+q.n+'/'+k,'包'+name(k))));
  else content+=lineButtons(primary('hand/'+q.n,'递给她，收 '+q.cost+' 枚'));
  content+='</div>'
 }
 return '<div class="scLine">'+content+holder+'</div>'
}
function counterList(){
 const s=world();
 const cards=streets.map(k=>{
  const c=counters[k],st=status(k),q=quote(c.good);
  return '<button class="scDoor'+(st.open?' scOpen':'')+'" data-ui="shops/desk/'+k+'">'+
   '<span>'+pierIcon(c.icon)+'<i>'+(st.open?'营业':st.rest?'店休':!occurs(k)?'歇业':'等人')+'</i></span>'+
   '<b>'+c.name+'</b><span>'+esc(st.reason)+'</span>'+
   '<small>'+name(c.good)+' 余'+q.qty+' · '+q.price+'枚</small></button>'
 }).join('');
 const d=new Date(clock()),count=streets.filter(k=>status(k).open).length;
 const waiting=s.line.filter(q=>q.kind==='desk');
 return banner(8,when(clock())+'　周'+week[d.getDay()]+' · '+count+' 家营业',
   darkHours()?'店里熄灯了。夜航柜还收货。':!goodDay()?'风暴暂停补货，冷柜里的存货照常卖。':count===4?'今天四家都开了门，点柜台挑一份吧。':'看门前的灯，等当班的人赶到。')+
  '<div class="scDoors">'+cards+'</div>'+
  (s.basket?lineButtons(primary('cargo','把奶和海莓送到烘焙坊')):'')+
  (s.parcel||canPack()?lineButtons(primary('night',s.parcel?'送出夜航包裹':'今晚的夜航寄售单')):'')+
  (waiting.length?'<h3>街坊去向</h3>'+streets.map(k=>queueView(k,'desk')).join(''):'')+
  paper('木牌亮灯才有现做的鲜货。就算打烊，杂货铺自助货架也有独立的补给。')+
  lineButtons(goBtn('shop','去自助货架'),btn('fair/bag','随身物品'))
}
function counter(k){
 const c=counters[k],s=world(),st=status(k),q=quote(c.good),here=near(k);
 const times=hh(c.from)+' – '+hh(c.to)+'　周'+week[c.off]+'休';
 let text='本班轮值　'+person(c.clerk)+(checkLeave(c.clerk)?'请假':st.scheduled?'当班中':'未当班');
 if(st.relief)text+='。'+person(st.relief)+'来替班';
 if(st.staff.startsWith('wander'))text+='。'+person(st.staff)+'已到店';
 const sale=!here?primary('go/'+k,'带我去'):st.open&&q.qty?primary('buy/'+k+'/'+q.price,'买一份'):'';
 const rows=goodsRow(c.good,name(c.good)+' · '+q.price+' 枚','柜上 '+q.qty+' 份　背包 '+stock(c.good)+' 份',sale);
 const choice=[];
 if(s.cover===k||s.calls[k])choice.push(button('stop/'+k,s.cover===k?'交班':'取消替班'));
 if(!st.open&&occurs(k)){
  if(!s.calls[k])choice.push(button('call/'+k,'请街坊替班'));
  if(here&&!auto)choice.push(primary('serve/'+k,'溟月来替班'))
 }
 if(st.open&&q.qty>1+reservedOrders('desk',c.good))choice.push(button('choose/'+q.good,'邀街坊来买'));
 if(k==='shop'&&(s.parcel||canPack()))choice.push(button('night','夜航柜'));
 if(k==='barn'||k==='bakery')choice.push(button('cargo','牧舍送货'));
 const recipe=recipes[k];
 const method=recipe?'每次用'+Object.entries(recipe).map(([x,n])=>name(x)+' ×'+n).join('、')+'，做出'+(k==='bakery'?'两份':'一份')+name(q.good)+'。':'细雨时收成减半。风暴中可以自己补一颗海莓或装一瓶奶。';
 return banner(c.icon,(st.open?'营业 · ':'休息 · ')+st.reason,times)+
  '<div class="scPanel"><small>'+esc(text)+'</small>'+rows+(choice.length?lineButtons(...choice):'')+'</div>'+
  queueView(k,'desk')+
  (k==='shop'&&here&&s.parcel?lineButtons(primary('send/'+s.parcel.n,'在夜航柜交货 ＋'+s.parcel.cost+' 枚')):'')+
  paper('当班人就在门前或店里，旅人须在工位上。'+method+'最后一份留给溟月，街坊会等补货。')+
  paper('缺人时可请一位街坊赶来，或亲自到店。替班时每接待一名街坊得 2 枚工钱，离开即交班。')+
  lineButtons(button('list','全部柜台'),k==='shop'?goBtn('shop','自助货架'):button('cargo','共用冷柜'))
}
function cargo(){
 const s=world(),n=s.stock,here=near('barn'),there=near('bakery'),staff=status('barn'),chef=status('bakery');
 const items=Object.keys(n).map(k=>art(k,n[k]+' / '+cap[k])).join('');
 const batch=s.basket?banner(9,'在途 · 牧舍鲜奶箱','海莓 ×2　鲜奶 ×1　可随时送达或原样退回'):
  banner(6,'牧舍 → 海盐烘焙坊','送两颗海莓和一瓶鲜奶，带走一块新鲜蛋糕。');
 const action=s.basket?
  lineButtons(there&&chef.open?primary('finish','交货并开炉'):there?primary('desk/bakery','查看烘焙坊排班'):primary('go/bakery','送到烘焙坊'),
   here?button('giveBack','退回原箱'):button('go/barn','回牧舍')) :
  lineButtons(here&&staff.open?primary('take','取一箱原料'):here?primary('desk/barn','查看牧舍排班'):primary('go/barn','去云朵牧舍'),button('desk/bakery','看烘焙坊'));
 const manage=here&&staff.open?lineButtons(
  s.milk<=clock()?button('milk','装鲜奶 ＋1'):'',
  stock('berry')?button('fruit','交出背包海莓 ×1'):''):'';
 return batch+action+'<h3>街坊共用的冷柜</h3><div class="scBins">'+items+'</div>'+
  paper(goodDay()?'牧舍有人值班时采收海莓和鲜奶。烘焙坊、杂货铺和茶屋会取用原料做鲜货。':'风暴暂停自动采收和制作。值班时仍可手工补货、装箱和交货。')+
  (manage||'')+(here&&s.milk>clock()?paper('下次装鲜奶还有 '+Math.ceil((s.milk-clock())/1000)+' 秒。'):'')+
  lineButtons(button('desk/barn','牧舍排班'),goBtn('orchard','去田里采莓'))+
  paper('收成只在前台结算。不接单就不占原料，封好的箱子留在你身边。烘焙坊要腾出两格，才能交货。')
}
function booth(){
 const s=world(),b=s.booth,here=near('stall');
 const intro=b.permit?(stallOpen()?b.automatic?'已托管 · 等街坊上门':'营业中 · 溟月看摊':total()?'暂时收牌 · 货还在':'摊位已留好 · 待摆货'):'鲸鱼广场 · 喷泉西侧';
 let html=banner(8,intro,'今日售出 '+s.sales+' 份　进账 '+s.gross+' 枚　摊上 '+total()+' / 6');
 if(!b.permit){
  html+=paper('申请免费，卖什么由你挑。把随身物品摆上去，跟来客打个招呼，选对商品包好后亲手递给她。')+
    lineButtons(here&&!auto?primary('apply','免费申请摊位'):primary('go/stall','去摊前登记'),btn('fair/bag','看看背包'))
 }else{
  const headRow=queueView('stall','stall');
  html+=headRow;
  html+=lineButtons(here&&!auto?primary('stock','摆货与撤货'):primary('go/stall','回到摊前'),
    (total()&&(here||b.automatic))?button('auto',b.automatic?'停止托管':'交给摊位托管'):'',
    stallOpen()?button('customers','邀请街坊'):'');
  if(total())html+='<div class="scBins">'+Object.entries(b.rows).map(([k,r])=>art(k,r.qty+' 份 · '+r.price+' 枚')).join('')+'</div>';
  if(!headRow&&total())html+=paper(darkHours()?'街坊都回家了。夜里也能做夜航寄售。':'客人会按作息出门。可以主动邀请，或等街坊路过。');
  html+=paper('托管只卖你摆出的货。应用在前台、街坊确实到达，才会交货。手动看摊时，离开广场就暂停。')+
    lineButtons(button('shutter','收摊，退回所有余货'))
 }
 if(s.parcel||canPack())html+=lineButtons(primary('night',s.parcel?'送去夜航柜':'今晚的夜航寄售单'));
 return html+lineButtons(button('tickets','查看小票'),button('list','看各家柜台'))
}
function shelf(){
 const s=world(),b=s.booth;
 return banner(9,'摆了 '+total()+' / 6 份','只移动选中的一件。卖出前可以收回。')+
  '<div class="scGoods">'+sellable.map(k=>{
   const r=b.rows[k],v=r?.price||stallPrice(k);
   return goodsRow(k,name(k)+' · '+v+' 枚','背包 '+stock(k)+'　摊上 '+(r?.qty||0),
    '<div class="scPut">'+(r?button('takeOff/'+k,'撤下'):'')+
    (stock(k)&&total()<6?primary('put/'+k+'/'+v,'摆上'):'')+'</div>')
  }).join('')+'</div>'+
  lineButtons(primary('stall','回摊前'),goBtn('orchard','去采海莓'))+
  paper('同一件货以首次摆上时的价签为准。贵重物、工具与救生圈不能摆摊。')
}
function nightPanel(){
 const s=world(),q=s.parcel;
 let html=banner(4,q?'夜航箱 · 已封好':'夜航寄售','20:00 至次日 08:00 接单 · 每夜一份')+
  paper('从摊上选一件，送到海风杂货铺门外的夜航柜。按原价签结算，封好的箱子白天也能交。');
 if(q){
  html+=goodsRow(q.good,name(q.good)+' ×1','到柜收 '+q.cost+' 枚')+
   lineButtons(near('shop')?primary('send/'+q.n,'投进夜航柜'):primary('go/shop','带到夜航柜'),button('unbox/'+q.n,'拆箱退回背包'))
 }else if(!canPack())html+=paper(darkHours()?'今晚的货已经送达。':'夜里八点后再来吧。');
 else if(!near('stall')||!total())html+=lineButtons(near('stall')?primary('stall','先在广场摆货'):primary('go/stall','到摊前装箱'));
 else html+=Object.entries(s.booth.rows).map(([k,r])=>goodsRow(k,name(k)+' · '+r.price+' 枚','摊上 '+r.qty+' 份',primary('box/'+k,'装箱'))).join('');
 return html+lineButtons(button('stall','回到小摊'))
}

function customs(){
 const s=world();
 const options=Object.keys(s.booth.rows).map(k=>goodsRow(k,name(k),'摊上 '+s.booth.rows[k].qty+' 份',button('pick/'+k,'选来客')));
 return banner(8,'想邀请谁来看看？','先挑一件东西，再请人来。')+options.join('')+lineButtons(button('stall','回到小摊'))
}
function picker(page,k){
 const kind=page==='guest'?'guest':page==='pick'?'stall':'desk';
 const good=kind==='guest'?livingShop(k)?.good:k,p=sourceFor(kind,good,k);
 if(!p)return paper('暂时没有可邀请的货物。')+lineButtons(button('list','看别家'),btn('leases','旅人近况'));
 const backPage=kind==='stall'?button('stall','回摊位'):kind==='guest'?btn('leases','旅人近况'):button('desk/'+p.place,'回柜台');
 const remaining=Math.max(0,p.qty-reservedOrders(kind,good,kind==='guest'?k:''));
 const choices=candidates(p.place).filter(id=>life(id).pay>=p.price+4);
 const peopleList=choices.map(id=>{
  let a=kind==='guest'?'guestCall':kind==='desk'?'request':'customer';
  const o=places[id],door=doorstep(p.place),d=Math.ceil(Math.hypot(o.x-door.gx,o.y-door.gy));
  return '<button class="scPerson" data-ui="shops/'+a+'/'+k+'/'+id+'"><b>'+esc(person(id))+'</b><small>约 '+d+' 格</small></button>'
 }).join('');
 return banner(kind==='guest'?10:8,p.title||room(p.place),p.label+' · '+p.price+' 枚　可约 '+remaining+' 份')+
  queueView(p.place,kind,kind==='guest'?k:'')+
  (peopleList&&p.open&&remaining?'<h3>请一位街坊来</h3><div class="scPicks">'+peopleList+'</div>':paper(!p.open||!remaining?'余货已有人预订、卖完了，或店主还没到。':'大家正在忙，等她们有空再来。'))+
  paper('只邀请有空、够钱又能留下饭钱的人。每人每天受邀或自己来买最多两回。进店的人会排队，缺货或关门时改期。')+
  lineButtons(backPage)
}
function tickets(id){
 const s=world(),r=id&&s.slips.find(r=>String(r.n)===id);
 const labels={guest:'旅人铺子',desk:'街坊到店',stall:'摆摊',buy:'买入',crate:'送货',cover:'帮工',night:'夜航'};
 const cost=r=>r.kind==='crate'?'蛋糕 ＋1':(r.kind==='buy'?'−':['stall','cover','night'].includes(r.kind)?'＋':'')+r.value+' 枚';
 const line=r=>r.kind==='buy'||r.kind==='crate'||r.kind==='night'?room(r.place):person(r.id)+' · '+room(r.place);
 if(r){
  const e=r.uid&&bayFacts({uid:r.uid,kind:'shop',limit:1})[0];
  return '<div class="scSlip"><b>'+labels[r.kind]+'小票　#'+r.n+'</b><small>'+localDate(r.at)+'　'+when(r.at)+'</small>'+
   '<p>'+esc(line(r))+'</p><strong>'+esc(r.label)+'　'+cost(r)+'</strong>'+
   (e?'<p>'+esc(e.body)+'</p>':'')+'<small>已结算 · 留存联</small></div>'+lineButtons(button('tickets','所有小票'))
 }
 return banner(14,'今日摆摊与寄售','售出 '+s.sales+' 份　进账 '+s.gross+' 枚　现有 '+cash+' 枚')+
  '<div class="scLedger">'+(s.slips.map(q=>'<button data-ui="shops/slip/'+q.n+'"><span><b>'+esc(q.label)+'</b>'+
   '<small>'+when(q.at)+'　'+labels[q.kind]+' · '+esc(person(q.id))+'</small></span><strong>'+cost(q)+'</strong></button>').join('')||
   paper('卖出第一件货后，这里就会多一张小票。'))+'</div>'+
  paper('保留最近 18 联。街坊到店和旅人铺子的流水不进你的钱包。')+lineButtons(button('stall','回摊位'))
}
function render(page='list',k='',message='',update=false){
 if(!world())return;
 const links={list:'营业',cargo:'送货',stall:'摆摊',tickets:'小票'};
 const section=page==='desk'||page==='choose'||page==='guest'?'list':page==='slip'?'tickets':links[page]?page:'stall';
 const title={list:'海风商街',desk:room(k),stall:'广场摆摊',night:'夜航寄售',stock:'摊前货单',cargo:'牧舍送货',tickets:'营业小票',slip:'营业小票',
  choose:'邀请街坊',guest:'旅人小铺',pick:'挑选来客',customers:'邀请街坊'}[page];
 const fill={list:counterList,desk:()=>counter(k),stall:booth,stock:shelf,night:nightPanel,cargo,customers:customs,
  choose:()=>picker(page,k),guest:()=>picker(page,k),pick:()=>picker(page,k),tickets:()=>tickets(),slip:()=>tickets(k)};
 const html='<section class="shopClock"><nav>'+Object.entries(links).map(([id,label])=>button(id,label,id===section)).join('')+
  '</nav>'+(message?'<div class="scToast" role="status">'+esc(message)+'</div>':'')+fill[page]()+
  lineButtons(btn('pier','回到小镇手账'))+'</section>';
 if(update&&lastRender===html)return;
 const pos=opened()&&tab===page&&detail===k?sheet.scrollTop:0;
 const focused=update?document.activeElement?.dataset.ui:'';
 tab=page;detail=k;toast=message;lastRender=html;
 openPanel(title,html,'shops');sheet.scrollTop=pos;
 if(focused)Array.from(sheet.querySelectorAll('[data-ui]')).find(el=>el.dataset.ui===focused)?.focus({preventScroll:true})
}
function action(k,t,u){
 if(!world())return;
 resetDay();
 if(!k||['list','cargo','stall','tickets','night'].includes(k))return render(k||'list');
 if(k==='desk'&&allowed(t)||k==='guest'&&/^wander\d+$/.test(t)||k==='slip'&&/^\d+$/.test(t))return render(k,t);
 if(k==='go')return goCounter(t);
 if(k==='watch')return look(t);
 const route=['shops',k,t,u].filter(Boolean).join('/');
 // A stale browser or accessibility activation must not execute the next
 // phase of another order, even after a refresh or a restored save.
 if(!opened()||!Array.from(sheet.querySelectorAll('button[data-ui]')).some(el=>el.dataset.ui===route))return;
 const s=world(),b=s.booth;
 if((k==='choose'&&roomFor(t))||(k==='pick'&&sellable.includes(t)))return render(k,t);
 if(k==='customers'||k==='stock')return render(k);
 if(!up()||!standing()||auto||personalTrip)return back('先接手并停稳，再处理这件事。');
 if(k==='buy'&&allowed(t))return buy(t,u);
 if(['stop','call','serve'].includes(k)&&allowed(t))return cover(t,k==='serve'?'me':k);
 if(['take','giveBack','finish','milk','fruit'].includes(k))return deliver(k);
 if(k==='withdraw'){
  const q=s.line.find(q=>String(q.n)===t&&!q.source);
  if(q){release(q);store();return back('已撤回，没扣货，也没收款。')}
  return
 }
 if(k==='request'||k==='customer'||k==='guestCall')return invite(k==='request'?'desk':k==='customer'?'stall':'guest',t,u);
 if(k==='apply'&&!b.permit&&near('stall')){
  b.permit=true;return commit('免费登记好了。先从背包选一件货。','stock')
 }
 if(k==='put'&&sellable.includes(t))return list(t,u);
 if(k==='takeOff'&&sellable.includes(t))return withdraw(t);
 if(k==='auto'&&b.permit&&total()&&(b.automatic||near('stall'))){
  b.automatic=!b.automatic;
  nextGuest=Math.min(nextGuest,now+3500);
  return commit(b.automatic?'开始托管。只卖出已摆好的物品。':'已停止托管，等你亲自来招待。')
 }
 if(k==='shutter'&&b.permit)return closeStall();
 if(['hello','wrap','hand'].includes(k))return tend(k,t,u);
 if(['box','send','unbox'].includes(k))return nightAction(k==='unbox'?'return':k,t)
}

// Overlays sit on the same door as its lit-night filter. Never mutate
// cached building sprites or the collision layer.
function sign(x,y,open){
 const trim=open?'#266765':'#744b42',fill=open?'#68ba95':'#bb8055';
 p(x-6,y-3,2,6,brown);p(x+4,y-3,2,6,brown);
 frame(x-10,y-12,20,12,fill,trim);p(x-9,y-11,18,1,'#ffe7a3');
 const rows=open?['1111111','0010010','0010010','1111111','0010010','0100010','1000010']:['0100100','0100100','1101111','0100100','0101110','0110101','0100100'];
 for(const [r,row] of rows.entries())for(let j=0;j<7;j++)if(row[j]==='1')p(x+j-7,y+r-9,1,1,cream);
 p(x+3,y-8,5,5,trim);p(x+4,y-7,3,3,open?'#ffdf79':'#79523d');
 if(open){
  oval(x+5,y-6,7,7,'#ffdd7044');patch(x+5,y-6,'#fff6bb')
 }
}
function basketIcon(x,y){
 p(x-5,y-8,11,2,brown);p(x-4,y-6,9,5,'#c6804e');p(x-3,y-5,7,1,'#ffd694');p(x-4,y-2,9,1,brown);
 p(x-2,y-11,6,3,cream);p(x-2,y-12,6,1,'#5faabd');patch(x-4,y-9,'#eb6b55');p(x-4,y-11,1,2,'#7eaa6b')
}
function after(o,x,y){
 const s=world();
 if(!s)return;
 if(map===town&&allowed(o.id)){
  const active=lit(o.id);sign(x+31,y+3,active);
  if(active&&skyDark()){
   p(x-31,y-17,12,7,'#ffcf5a80');p(x-28,y-16,6,5,'#ffdd6790')
  }
 }else if(map===town&&o.id==='plazastall'){
  const row=Object.keys(s.booth.rows),open=stallOpen();
  ctx.save();
  if(Math.abs(hero.x-o.cx)<1.3&&hero.y<=o.y&&hero.y>o.y-2)ctx.globalAlpha=.3;
  oval(x,y,22,4,'#20474a33');frame(x-19,y-8,38,10,'#258584','#285d59');
  for(let j=-2;j<3;j++)p(x+j*7-2,y-8,4,9,'#ffe8b3');
  if(s.booth.permit){
   for(const j of [-15,14]){p(x+j,y-21,2,18,brown);p(x+j+1,y-20,1,15,ochre)}
   for(let i=-3;i<=3;i++){
    const xx=x+i*5-2;
    p(xx,y-27,5,7,i%2?'#d76846':'#fff6d6');p(xx,y-21,5,2,i%2?'#b75139':'#ecc893');
    p(xx+1,y-19,3,1,i%2?'#ac5238':'#dcac73')
   }
   p(x-16,y-28,33,2,brown);p(x-15,y-28,31,1,ochre);
   frame(x-18,y-8,37,8,'#c38152',brown);p(x-16,y-8,33,2,'#ffdb8c');
   for(let i=0;i<Math.min(3,row.length);i++)cropGoods(ctx,row[i],x-16+i*11,y-17,10);
   sign(x-18,y+2,open)
  }else{
   basketIcon(x-10,y-3);frame(x,y-14,12,9,'#ffe9b9',brown);
   p(x+2,y-12,8,1,brown);p(x+2,y-10,5,1,brown);patch(x+9,y-8,'#c86448')
  }
  ctx.restore()
 }else if(map===town&&o.type==='npc'){
  const bag=paid.get(o.id),leg=legs.get(o.id);
  if(bag&&!o.topple&&bag.until>now){
   if(wares[bag.good])cropGoods(ctx,bag.good,x-16,y-12,11);
   else basketIcon(x-12,y)
  }else if(leg&&!o.walk&&!o.topple&&leg.hold){
   const col=leg.role==='clerk'?'#238675':'#ba753b';
   frame(x-3,y+1,7,4,col);p(x-1,y+2,3,1,cream)
  }
 }else if(o.type==='hero'&&(s.parcel||s.basket)&&!condition&&!S.swim&&!lift&&!flight&&!resting&&!S.held){
  basketIcon(x+(hero.face==='right'?14:-14),y-1)
 }
}
registerPier('shops',{init,action,tick,step,busy,label,after,lit,status,duty,onShift,ask,quote,arrive,boost})
})();
