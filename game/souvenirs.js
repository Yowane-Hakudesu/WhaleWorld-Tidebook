// The keepsake box owns physical units. Ordinary recipes, emergency care,
// market sales and gifts continue to use the unreserved stack unchanged.
(() => {
'use strict';
const limit=24,traceLimit=44;
const keeps=['shell','pearl','glass','star','bottle','stamp','ribbon','chart','jam','cake','berry'];
const sites=['sea','dig','shellbay'];
const patterns={
 shell:['缺口贝壳','两片贝瓣合起来，缺口正好透进一道光。'],
 pearl:['海水珍珠','捧在手心里，像握着一小滴月亮。'],
 glass:['海玻璃','海水把棱角磨得好圆。'],
 star:['星砂','这么小一粒，也有自己的星芒。'],
 bottle:['漂流瓶','瓶口还留着一点潮水的气味。'],
 ribbon:['海棠发带','让海风在发梢绕个小结。'],
 chart:['星砂海图','指尖也能沿着墨线走很远。'],
 stamp:['贝壳邮票','这一角还没有被邮戳盖住。'],
 jam:['果酱小罐','玻璃罐里装着一整个晴天。'],
 cake:['海莓蛋糕','给今天留下一小块甜味。'],
 berry:['海莓','手指上还沾着果子的颜色。']
};
const sourceTitles={found:'亲手拾取',tide:'退潮寻宝',marked:'背包留念',guest:'旅人赠礼',wish:'心愿回礼',
 visit:'故地合记',gift:'当面赠出',back:'归回背包'};
const state=()=>S.souvenirs;
const validTime=n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000;
const token=k=>typeof k==='string'&&/^[A-Za-z0-9._:-]{1,160}$/.test(k);
const actor=k=>k==='me'?'hero':k;
const known=k=>k==='hero'||residentKeys.includes(k)||/^wander[1-9]\d{0,8}$/.test(k)&&+k.slice(6)<=S.travel.serial;
const who=k=>k==='hero'?'溟月':residentKeys.includes(k)?people[k][0]:known(k)?travelName(+k.slice(6)):'朋友';
const stamp=t=>localDate(t)+' '+when(t);
const nTag=id=>'第 '+id+' 枚';
const stack=k=>keeps.includes(k)?quantity(k):0;
const label=k=>catalog[k][0];
const get=id=>state()?.box?.find(x=>x.id===+id);
const trace=uid=>state()?.traces?.find(x=>x.uid===uid);
const visible=()=>!document.hidden&&!paused&&!window.pcBackground;
const canStand=()=>visible()&&pierReady()&&!walking&&!dash&&!S.echo&&!resting&&!aiming;
const ready=()=>canStand()&&!auto;
const visibleBox=()=>!sheet.hidden&&sheet.dataset.open==='souvenirs';
const haveRoom=()=>state().box.length<limit;
const band=(i,h,t)=>'<div class="svBand">'+pierIcon(i)+'<div><b>'+esc(h)+'</b><small>'+esc(t)+'</small></div></div>';
const atNow=()=>({map:map.id,x:Math.round(hero.x),y:Math.round(hero.y),label:locationName()});
const validSite=o=>typeof o?.map==='string'&&Object.prototype.hasOwnProperty.call(maps,o.map)&&Number.isInteger(o.x)&&Number.isInteger(o.y)&&
 o.x>=0&&o.y>=0&&o.x<maps[o.map].w&&o.y<maps[o.map].h;
const range=o=>o.map===map.id?Math.hypot(hero.x-o.x,hero.y-o.y):Infinity;
let next=0,popup=null,checking='',waitFrom=0,quietUntil=0,scanAfter=0,sourceAt=0;
const blocked=new Map();
function adjust(k,n){
 const v=stack(k);
 if(!keeps.includes(k)||!Number.isSafeInteger(v)||v<0||!Number.isSafeInteger(v+n)||v+n<0||Math.abs(n)!==1)return false;
 if(k==='shell')shells+=n;else changeStock(k,n);
 if(S.held===k&&!stack(k))delete S.held;
 return true
}
function init(){
 const old=S.souvenirs||{};
 const d=S.souvenirs={last:validTime(old.last)?old.last:0,box:[],traces:[],lastMeet:validTime(old.lastMeet)?old.lastMeet:0,autoGift:old.autoGift===true,remind:old.remind!==false};
 for(const a of Array.isArray(old.box)?old.box.slice(0,limit):[]){
  if(!a||!validTime(a.id)||!keeps.includes(a.item)||!validTime(a.at)||!token(a.uid)||get(a.id)||d.box.some(b=>b.uid===a.uid))continue;
  const v={id:a.id,item:a.item,uid:a.uid,at:a.at};
  if(token(a.lock))v.lock=a.lock;
  else if(a.lock)v.lock='unavailable';
  if(Array.isArray(a.opened))v.opened=a.opened.filter(token).slice(-10);
  d.last=Math.max(d.last,a.id);d.box.push(v)
 }
 for(const r of Array.isArray(old.traces)?old.traces.slice(0,traceLimit):[]){
  if(!token(r?.uid)||trace(r.uid)||!validTime(r.at)||!validSite(r))continue;
  const row={uid:r.uid,map:r.map,x:r.x,y:r.y,at:r.at,away:!!r.away,seen:validTime(r.seen)?r.seen:0};
  if(r.legacy)row.legacy=true;
  if(typeof r.label==='string')row.label=r.label.slice(0,42);
  d.traces.push(row)
 }
 next=0;quietUntil=0;checking='';waitFrom=0;popup=null;scanAfter=now+2400;sourceAt=0;blocked.clear();
 let node=$('souvenirHint');
 if(!node){
  node=document.createElement('button');node.id='souvenirHint';node.dataset.ui='souvenirs/here';
  $('phone').appendChild(node)
 }
 node.hidden=true
}
// Browser preview parses the archive on each records() call. Batch recent
// rows for one render only. Native backends already have indexed UID lookups.
function pageRows(list){
 if(native?.chronicleRead||list.length<4)return;
 return new Map(records({kind:'bay',active:true,limit:96}).map(r=>[r.uid,r]))
}
function readable(id,uid,recent){
 if(!token(uid)||state()?.box.some(v=>v.lock&&v.uid===uid))return;
 const person=actor(id);
 if(!known(person))return;
 const row=recent?.get(uid)||records({uid,active:true,limit:1})[0];
 if(!row||row.hidden||row.uid!==uid||!validTime(row.stamp)||row.stamp>clock())return;
 const api=pierMods.memories;
 const original=row.kind==='bay'?bayDecode(row):null;
 if(!original&&row.kind!=='memory')return;
 // Re-evaluate ownership on every open. Do not cache the unredacted text.
 if(api?.knows&&!api.knows(person,original||row))return;
 if(!api?.knows&&person!=='hero'&&!(original?original.actors.includes(person):row.actor===person))return;
 if(original?.scope!=='public'&&original&&!original.actors.includes(person)&&!original.witnesses.includes(person))return;
 const view=api?.read?api.read(person,row):row;
 if(!view||view.hidden||typeof view.body!=='string'||!view.body)return;
 if(!original){
  if(!residentKeys.includes(row.actor)||/^你说过「/.test(view.body))return;
  return {uid,kind:'memory',title:who(row.actor)+'的旧事',actors:['hero',row.actor],stamp:view.stamp,
   body:view.body,corrected:!!view.corrected}
 }
 const result=bayDecode(view);
 if(!result&&!view.corrected)return;
 const f=result||{...original,title:'修订后的记录',body:view.body};
 if(!['souvenir','notice','shift','construction','wish'].includes(f.kind))return;
 return {...f,uid,stamp:view.stamp,corrected:!!view.corrected,actors:original.actors.filter(known)}
}
function putTrace(uid,site,t,legacy=false){
 if(!state()||!token(uid)||trace(uid)||!validSite(site)||!validTime(t))return;
 const d=state(),r={uid,at:t,map:site.map,x:site.x,y:site.y,label:site.label.slice(0,42),away:range(site)>4,seen:0};
 if(legacy)r.legacy=true;
 d.traces.unshift(r);d.traces.sort((a,b)=>b.at-a.at);
 if(d.traces.length>traceLimit){
  // While an item is in the box, its original place remains available.
  let i=d.traces.length-1;
  while(i>=0&&d.box.some(b=>b.uid===d.traces[i].uid))i--;
  d.traces.splice(i>=0?i:d.traces.length-1,1)
 }
 return r
}
function remember(uid){
 if(!state()||!visible()||!token(uid)||S.echo||S.swim)return false;
 const f=readable('hero',uid);
 if(!f?.actors.includes('hero')||!['notice','shift'].includes(f.kind)||clock()-f.stamp>2500)return false;
 return !!putTrace(uid,atNow(),f.stamp)
}
// Earlier local saves kept a location separately from the archive row.
// Import only a unique exact match. No made-up site from a resident's home.
function importVisits(){
 if(!Array.isArray(S.memories)||sourceAt&&sourceAt===S.memories[0]?.at)return;
 sourceAt=S.memories[0]?.at||0;
 for(const m of S.memories.filter(m=>m?.site&&residentKeys.includes(m.id)&&validTime(m.at)&&
  typeof m.note==='string'&&!m.note.startsWith('你说过「')).slice(0,6).reverse()){
  const s=m.site,p={map:s.map,x:Math.round(s.x),y:Math.round(s.y),label:s.label};
  if(!validSite(p)||typeof s.label!=='string'||!Number.isFinite(s.x)||!Number.isFinite(s.y))continue;
  const rows=records({kind:'memory',actor:m.id,since:m.at,until:m.at+1,active:true,limit:6}).filter(r=>r.body===m.note&&r.stamp===m.at);
  if(rows.length===1&&readable('hero',rows[0].uid))putTrace(rows[0].uid,p,m.at,true)
 }
}
function evidence(tag,h,line,people,extra={}){
 const site=atNow(),t=clock();
 if(!validSite(site)||!sourceTitles[tag])return '';
 const f={kind:'souvenir',tag,title:h,body:line,place:site.map,site,
  actors:['hero',...new Set(people.filter(id=>id!=='hero'&&known(id)))],witnesses:[],scope:'private',source:'',...extra};
 const row=entry('bay','hero',JSON.stringify(f),t);
 if(!storeEntries([row]))return '';
 putTrace(row.uid,site,t);return row.uid
}
function near(id){
 if(!known(id)||id==='hero'||!recipient(id))return false;
 if(residentKeys.includes(id)){
  if(S.cool[id]>clock())return false;
  const o=isHost(id)?places['host'+id]:map===home&&guest?.id===id?guest:places[id];
  return !!o&&!o.walk&&Math.hypot((o.cx??o.x)-hero.x,(o.fy??o.y)-hero.y)<=3.35
 }
 const v=travelById(+id.slice(6)),s=v?.settled?dailyRoutes.get(v.id):v;
 if(!v||!s||!roadAlive(v)||v.critical||v.water||v.journey||roadUpset(v)||lifting(v))return false;
 if(v.settled&&(!inRoom(v)||s.steps?.length||s.nextRoom))return false;
 return Math.hypot(hero.x-s.x,hero.y-s.y)<=2.75
}
function neighbors(){
 const ids=[...residentKeys,...S.isle.locals.filter(inRoom).map(visitorId),...S.travel.list.filter(roadAlive).map(visitorId)];
 return ids.filter(near).slice(0,8)
}

// Reserve a single unit only after the inventory gain or "mark this one"
// confirmation. An ordinary stack has no retroactive acquisition history.
function preserve(k,tag,line,people=[],source=''){
 const d=state(),n=stack(k);
 if(!haveRoom()||!keeps.includes(k)||!Number.isSafeInteger(n)||n<1||!validTime(d.last+1))return;
 const id=d.last+1,t=clock();
 const uid=evidence(tag,label(k)+' · '+nTag(id),line,people,{item:k,number:id,source:token(source)?source:''});
 if(!uid||!adjust(k,-1))return;
 const v={id,item:k,at:t,uid};d.last=id;d.box.unshift(v);
 return v
}
// Called by original, successful gift transfers. It never pays the giver,
// changes a wish or grants an additional item. This opt-in is one shot.
function incoming(k,origin,v=null,source=''){
 if(!state()?.autoGift||!visible()||!keeps.includes(k)||!stack(k)||S.echo||S.swim)return false;
 let line,people=[];
 if(origin==='guest'){
  if(!v||lodger(v.id)!==v||!inRoom(v)||!v.outing||v.outing.preserved||!['return','thanks'].includes(v.outing.kind))return false;
  const s=dailyRoutes.get(v.id);
  if(!s||Math.hypot(s.x-hero.x,s.y-hero.y)>2.01)return false;
  const from=v.outing.kind==='return'?passagePlaces[v.outing.place]:null;
  if(k!==(from?.[2]||'cake'))return false;
  v.outing.preserved=true;
  people=[visitorId(v)];
  line=who(people[0])+(from?'从'+from[0]+'回来，':'')+'在'+locationName()+'把一份'+label(k)+'交到溟月手里。'
 }else if(origin==='wish'&&token(source)){
  const g=Object.entries(S.ripples?.gifts||{}).find(([,r])=>r?.source===source&&r.taken&&Math.abs(r.taken-clock())<=1500);
  if(!g||g[1].preserved||({shells:'shell',oven:'cake',snow:'jam'})[g[0]]!==k)return false;
  g[1].preserved=true;
  line='在'+locationName()+'收下了溟月用心留给你的'+(k==='shell'?'双瓣珍珠贝':label(k))+'。'
 }else return false;
 state().autoGift=false;
 return !!preserve(k,origin,line,people,source)
}
function info(v,recent){
 const f=readable('hero',v.uid,recent);
 return {id:v.id,item:v.item,name:label(v.item),label:label(v.item)+' · '+nTag(v.id),icon:itemImage(v.item),
  uid:v.uid,at:v.at,place:f?.site?.label||'',actors:f?.actors?.slice()||[]}
}
function entries(){
 const list=(state()?.box||[]).filter(v=>!v.lock),recent=pageRows(list);
 return list.map(v=>info(v,recent))
}
// The capsule owner commits the combined save. A token can identify only
// one item and cannot silently reseal an item after it has been released.
function seal(id,key){
 const v=get(id);
 if(!v||!token(key)||key==='unavailable')return false;
 if(v.lock)return v.lock===key;
 if(state().box.some(r=>r.lock===key||r.opened?.includes(key)))return false;
 v.lock=key;return true
}
function release(id,key){
 const v=get(id);
 if(!v||!token(key)||key==='unavailable')return false;
 if(!v.lock)return v.opened?.includes(key)||false;
 if(v.lock!==key)return false;
 delete v.lock;v.opened=[...(v.opened||[]),key].slice(-10);return true
}
function tell(v,id,uid){
 const line=id?'这枚'+label(v.item)+'，以后就由'+who(id)+'替我收着啦。':
  '把'+label(v.item)+'放回普通背包。刻下的那一天，留在故地册里。';
 S.thought=line;playPose(id?'wave':'write',1800);
 if(id){
  const t=recipient(id),favorite=wares[v.item]?.[5]?.split(' ').includes(id);
  const bel='收到啦，我会好好收着这份'+label(v.item)+'。';
  if(t?.v){
   easeTraveler(t.v);t.v.happy=clock()+5500;t.v.line=bel;
   if(wares[v.item]?.[4]==='food'||v.item==='berry')t.v.fed=(t.v.fed||0)+1
  }else{
   if(id==='momo'&&v.item==='shell')gift=true;
   bond(id,favorite?7:2)
  }
  speak(id,bel,3900)
 }
 save();refreshHud();viewTrace(uid,line)
}
function remove(v,id=''){
 if(!ready()||!v||v.lock||v!==get(v.id))return collection('先等溟月停下来，或检查这件物品还在不在。');
 if(id&&!near(id))return inspect(v.id,'对方走远了。等她停稳后再送吧。');
 if(!id&&(!Number.isSafeInteger(stack(v.item))||stack(v.item)<0||!Number.isSafeInteger(stack(v.item)+1)))
  return inspect(v.id,'背包数目有变化，物品仍然保留在这里。');
 const place=locationName(),title=label(v.item)+' · '+nTag(v.id);
 const line=id?'溟月在'+place+'把'+title+'亲手交给'+who(id)+'。':'溟月在'+place+'解开了'+title+'的纪念绳，放回普通背包。';
 const uid=evidence(id?'gift':'back',title,line,id?[id]:[],{item:v.item,number:v.id,source:v.uid});
 if(!uid)return inspect(v.id,'这次没有存下记录，物品还在匣里。');
 if(!id)adjust(v.item,1);
 state().box.splice(state().box.indexOf(v),1);tell(v,id,uid)
}
function mark(k,id){
 if(!ready()||!keeps.includes(k)||stack(k)<1||!haveRoom()||id&&!near(id))return packPage('身边的人或背包有了变化，先确认一下。');
 const line='溟月'+(id?'和'+who(id):'')+'在'+locationName()+'给背包里的一件'+label(k)+'系上纪念绳。原来在哪里得到的，没有留下记录。';
 const v=preserve(k,'marked',line,id?[id]:[]);
 if(!v)return packPage('没有存下记录，东西还在普通背包里。');
 if(id)speak(id,'把这一天记在绳结里吧。',3700);
 playPose('write',2000);save();inspect(v.id,'普通背包取出一件，在这里留下了真正的纪念。')
}
function memory(id){
 if(!ready()||!near(id))return visits('请和想留念的朋友靠近一些。');
 const last=state().lastMeet;
 if(last&&clock()<last+60000)return visits('刚刚才留过一页。等一分钟再来吧。');
 const line='溟月和'+who(id)+'在'+locationName()+'互相挥了挥手，留下一页共同的回忆。';
 const uid=evidence('visit','在'+locationName()+'遇见'+who(id),line,[id]);
 if(!uid)return visits('没有留下这一次的记录。');
 state().lastMeet=clock();playPose('wave',2100);speak(id,'下次路过这里，也许会想起今天。',4200);
 save();viewTrace(uid,'新的回忆已经写好。')
}
function pick(id){
 if(!ready()||!haveRoom()||!sites.includes(id)||!pierHere(id,.5))return hunts('先到采集点，给纪念匣留一个空格。');
 const k=id==='sea'?'shell':'pearl',n=stack(k);
 activity(id);
 if(stack(k)!==n+1)return hunts('这里才找过，等下一次海浪吧。');
 const line='溟月在'+locationName()+'亲手'+(k==='shell'?'捡起一枚带缺口的贝壳。':'挖到一枚海水珍珠。');
 caught(k,'found',line)
}
function find(i,cycle){
 const all=tideFinds(),o=shoreCache[i];
 if(!ready()||!haveRoom()||!all.includes(o)||cycle!==lastShore||map!==town||o.x!==hero.x||o.y!==hero.y)return hunts('地点或潮水有变化，请选这一潮的闪光。');
 const n=stack(o.k);
 huntTarget=o;
 if(!findOnArrival()||stack(o.k)!==n+1)return hunts('没找到那一件，看看潮汐图鉴吧。');
 caught(o.k,'tide','退潮时，溟月在'+beaches[o.site][0]+'的沙地拾起了'+label(o.k)+'。')
}
function caught(k,tag,line){
 const v=preserve(k,tag,line);
 if(!v){save();return hunts('东西已经拾到，记事簿暂时无法写入，先放进普通背包。')}
 save();refreshHud();inspect(v.id,'收好啦。'+patterns[k][1])
}

// The location index contains only coordinates, time and source IDs.
// A removed or redacted source cannot be recreated from this index.
function resolved(r,person='hero',recent){
 if(!r)return;
 const f=readable(person,r.uid,recent);
 if(!f||f.stamp!==r.at)return;
 if(f.kind==='souvenir'&&(!validSite(f.site)||f.site.map!==r.map||f.site.x!==r.x||f.site.y!==r.y))return;
 if((f.kind==='memory')!==!!r.legacy)return;
 return f
}
function sceneName(r,f){
 return f?.site?.label||r.label||maps[r.map]?.name||'小镇'
}
function silence(){
 const node=$('souvenirHint');if(node)node.hidden=true;
 popup=null;checking='';waitFrom=0
}
function showHint(r,f){
 const node=$('souvenirHint');
 if(!node)return;
 r.seen=clock();quietUntil=now+90000;checking='';
 for(const a of state().traces)if(range(a)<=3.4)a.away=false;
 const title=f.kind==='souvenir'&&keeps.includes(f.item)?label(f.item)+' · '+nTag(f.number):'留在这里的事';
 node.innerHTML=pierIcon(14)+'<span><b>'+esc(sceneName(r,f))+' · 忽然想起</b><small>'+esc(localDate(r.at)+'　'+title)+'</small></span><i>›</i>';
 node.hidden=false;popup={uid:r.uid,until:now+8500};save()
}
function tick(){
 const d=state();if(!d||now<next)return;
 next=now+360;
 if(!visible()||S.echo||!d.remind){if(popup||checking)silence();return}
 if(now>=scanAfter){scanAfter=now+16000;importVisits()}
 for(const r of d.traces)if(!r.away&&range(r)>4)r.away=true;
 if(!sheet.hidden||!ready()||dayScene||personalTrip||camera.pan||!$('echoNote').hidden){
  if(popup||checking)silence();return
 }
 if(popup){
  const r=trace(popup.uid);
  if(!r||now>=popup.until||range(r)>3.4)silence();
  return
 }
 if(now<quietUntil)return;
 const t=clock(),day=localDate(t);
 const r=d.traces.find(r=>r.away&&range(r)<=2.2&&t-r.at>=30000&&(!r.seen||localDate(r.seen)<day)&&!(blocked.get(r.uid)>now));
 if(!r){checking='';return}
 if(checking!==r.uid){checking=r.uid;waitFrom=now;return}
 if(now-waitFrom<1100)return;
 const f=resolved(r);
 if(!f){
  if(blocked.size>=traceLimit)blocked.clear();
  blocked.set(r.uid,now+60000);checking='';return
 }
 showHint(r,f)
}
function areaNames(){
 const labels=[...Object.values(maps).map(m=>m.name),...beaches.map(r=>r[0]),...state().traces.map(r=>r.label)];
 return [...new Set(labels.filter(s=>s&&s.length>1))].sort((a,b)=>b.length-a.length)
}
function answer(person,q){
 if(!state()||typeof q!=='string'||/贝壳币|金额|存款|余额|工钱|工资/.test(q))return '';
 const id=actor(person),here=/这里|这儿|脚下|这个地方/.test(q);
 const aboutPlace=/故地回忆|故地册|这里.*(记得|回忆|往事|发生|想起|遇见|见过)|(?:还记得|想起|上次来).{0,10}(?:这里|这儿|这个地方)/.test(q);
 const aboutItem=/纪念匣|纪念绳|纪念物|物品往事|第\s*\d+\s*枚|(?:那|这)(?:一)?枚(?:海水)?(?:贝壳|珍珠|邮票)|(?:捡|拾|哪|送).{0,6}(?:那枚|这枚|纪念的)(?:贝壳|珍珠)/.test(q);
 if(!aboutPlace&&!aboutItem)return '';
 if(!known(id))return '';
 if(id==='hero'&&/纪念匣.*(?:几件|有多少|几枚)/.test(q)){
  const n=state().box.filter(v=>!v.lock).length;
  return '我的纪念匣里有 '+n+' 件现在能取用的东西。普通背包和封存的物品另算。'
 }
 const missing=id==='hero'?'这件事没有我能核对的记录，我不想把别的经历记成它。':'这件事我没有亲历的记录，说不准呢。';
 const number=q.match(/第\s*(\d+)\s*(?:枚|件)?/);
 const key=keeps.find(k=>q.includes(label(k)))||(q.includes('贝壳')?'shell':q.includes('珍珠')?'pearl':'');
 const named=areaNames().find(k=>q.includes(k));
 const personHint=[...residentKeys,...S.isle.locals.map(visitorId)].find(k=>q.includes(who(k)));
 const origin=/哪里来|从哪|哪儿来|捡|拾|怎么得到|来源|哪来的/.test(q);
 const held=number&&origin?get(number[1]):null;
 const list=state().traces.filter(r=>(!held||held.uid===r.uid)&&(!here||range(r)<=2.75)).sort((a,b)=>b.at-a.at);
 const recent=pageRows(list);
 let rank=0,result='';
 for(const r of list){
  const f=resolved(r,id,recent);if(!f)continue;
  if(personHint&&!f.actors.includes(personHint))continue;
  if(aboutItem&&(!f.item||key&&f.item!==key||number&&f.number!==+number[1]))continue;
  if(named&&sceneName(r,f)!==named)continue;
  const first=['found','marked','tide','guest','wish'].includes(f.tag);
  if(origin&&aboutItem&&!first)continue;
  if(/你送给我|送给你|给过你/.test(q)&&id!=='hero'&&f.tag!=='gift')continue;
  const score=1+Number(first&&origin)+Number(here)+Number(key&&key===f.item);
  if(score<=rank)continue;
  rank=score;
  const date=stamp(f.stamp);
  result=date+'，'+(f.corrected?'按修订过的记录，':'')+short(f.body,150);
  if(aboutPlace&&!f.body.includes(sceneName(r,f)))result+=' 当时的位置是'+sceneName(r,f)+'。';
  if(aboutItem||here)break
 }
 return result||missing
}
function guide(uid){
 const r=trace(uid),f=resolved(r);
 if(!f)return visits('这条往事暂时读不到。');
 if(range(r)<=1.4)return viewTrace(uid,'已经在记录里的地方。');
 const m=maps[r.map];
 // Never disclose or route into a newly allocated private residence.
 if(m.loft||m.lantern)return viewTrace(uid,'住处可能已经易主。请先征得现在主人的同意。');
 let point=null;
 for(const [x,y] of [[r.x,r.y],...around(m,r.x,r.y)]){
  if(free(m,x,y)){point={map:m.id,gx:x,gy:y};break}
 }
 if(!point)return viewTrace(uid,'原处暂时不能落脚。过一会儿再来吧。');
 pierGuide('souvenirs',point,{uid},'重回'+sceneName(r,f))
}
function visitSite(site,cycle){
 if(!haveRoom())return hunts('匣子已经装满。先腾出一个位置吧。');
 if(sites.includes(site))return pierGuide('souvenirs',site,{site},'去'+places[site].label);
 const all=tideFinds(),o=shoreCache[+site];
 if(!all.includes(o)||cycle!==lastShore)return hunts('刚才那一潮已退去，等新一轮的闪光吧。');
 pierGuide('souvenirs',{map:'town',gx:o.x,gy:o.y},{index:+site,cycle},'去找'+label(o.k))
}
function arrive(stop){
 if(!pierHere(stop,.35)||!ready())return;
 const {uid,site,index,cycle}=stop.data||{};
 if(uid){
  const r=trace(uid),f=resolved(r);
  if(!r||!f||range(r)>2)return visits('原始记录或位置变了，暂时无法重温。');
  if(r.away&&clock()-r.at>=30000){r.seen=clock();r.away=false;quietUntil=now+90000;save()}
  return viewTrace(uid,'已到旧地。')
 }
 if(site&&sites.includes(site)&&pierHere(site,.35))return atSite(site);
 const all=tideFinds(),o=shoreCache[index];
 if(all.includes(o)&&cycle===lastShore&&o.x===hero.x&&o.y===hero.y)return atSite(index,cycle);
 hunts('海潮变了。没有自动拿取任何东西。')
}

const button=(path,msg,main=false)=>btn('souvenirs/'+path,esc(msg),main?'major':'option');
const row=(...actions)=>'<div class="svActions">'+actions.filter(Boolean).join('')+'</div>';
const text=t=>'<p>'+esc(t)+'</p>';
const small=t=>'<small>'+esc(t)+'</small>';
const image=k=>'<span class="svImage">'+itemImage(k)+'</span>';
function panel(tab,title,body,message=''){
 silence();
 const nav=[['box','匣中'],['seek','海边'],['pack','留念'],['visits','故地']];
 const html='<section class="svBook"><nav>'+nav.map(([k,t])=>button(k,t,tab===k)).join('')+'</nav>'+
  (message?'<p class="svMessage" role="status">'+esc(message)+'</p>':'')+body+
  row(btn('bag','随身背包'),btn('pier','小镇手账'))+'</section>';
 openPanel(title,html,'souvenirs')
}
function collection(msg=''){
 const d=state(),recent=pageRows(d.box);
 const list=d.box.map(v=>{
  const f=v.lock?null:readable('hero',v.uid,recent);
  const line=v.lock?'封存中':f?sourceTitles[f.tag]+' · '+sceneName(trace(v.uid)||{},f):'来源暂不可查';
  return '<button class="svTile" data-ui="souvenirs/open/'+v.id+'">'+(v.lock?pierIcon(14):image(v.item))+'<b>'+esc(v.lock?'时间胶囊':label(v.item))+
   '</b><em>'+nTag(v.id)+'</em>'+small(line)+'</button>'
 }).join('');
 const spare=d.box.length%2?'<button class="svTile svSpare" data-ui="souvenirs/seek">'+pierIcon(5)+'<b>再去海边</b>'+small('给下一枚留个位置')+'</button>':'';
 const intro=d.box.length?'<div class="svGrid">'+list+spare+'</div>':
  '<div class="svEmpty">'+image('shell')+'<div><b>想留住哪一枚？</b>'+small('去月牙海滩亲手挑一枚，或给背包里的一件物品系上纪念绳。')+'</div></div>';
 panel('box','纪念匣',band(14,'海边的收藏 · '+d.box.length+' / '+limit,'每一枚独立存放。普通买卖、送礼和做饭都不会动用匣中物。')+
  intro+row(button('seek','去海边挑一枚',true),button('pack','从背包留一件'))+
  (pierMods.capsule?row(btn('capsule','时间胶囊')):'')+
  '<h3>下一份礼物</h3>'+
  text(d.autoGift?'收到下一份旅人赠礼或心愿回礼时，单独收好这一件，随后恢复放进背包。':'旅人赠礼和心愿回礼照常放进背包。你也可以提前留一个位置。')+
  row(button(d.autoGift?'autooff':'autoon',d.autoGift?'取消单独收存':'只把下一份收进纪念匣'))+
  small('匣满时仍放进普通背包。封存期间不能送出，也不能放回普通堆叠。'),msg)
}
function receipt(r,f){
 if(!f)return text('这条来源暂时无法核对。没有记录的部分会留白。');
 const attendees=f.actors.map(who).join('、'),origin=f.source&&readable('hero',f.source);
 return '<article class="svProof"><header><strong>'+esc(sourceTitles[f.tag]||'当时的记录')+'</strong><time>'+stamp(f.stamp)+'</time></header>'+
  '<b>'+esc(sceneName(r||{},f))+'</b>'+small('记录里的参与者　'+attendees)+
  text(f.body)+(f.corrected?small('已按修订后的记录显示。'):'')+
  '<details><summary>来源凭据</summary>'+small('记录号　'+f.uid)+
  (origin?small('对应记录　'+stamp(origin.stamp)+' · '+origin.title)+text(origin.body)+small('记录号　'+origin.uid):'')+'</details></article>'
}
function inspect(id,msg=''){
 const v=get(id);if(!v)return collection('这件物品已经离开纪念匣。');
 const r=trace(v.uid),f=v.lock?null:readable('hero',v.uid);
 const title=(v.lock?'已封存':label(v.item))+' · '+nTag(v.id);
 const locked='正在封存，只有开启原来的时间胶囊后才能取用。';
 const ordinary='普通背包另有 '+stack(v.item)+' 件。取回时会解除这件物品的独立编号。';
 const body='<div class="svFeature">'+(v.lock?pierIcon(14):image(v.item))+'<div><b>'+esc(title)+'</b>'+
  small(v.lock?locked:ordinary)+'</div></div>'+
  (v.lock?'':receipt(r,f)+(f&&r?row(button('go/'+v.uid,'回到留念的地方',true),button('read/'+v.uid,'看看故地册')):'')+
  row(button('offer/'+v.id,'当面送给朋友'),button('unpin/'+v.id,'放回普通背包')))+(pierMods.capsule?.fromItem?.(v)||'')+row(button('box','回到匣中'));
 panel('box',title,body,msg)
}
function removal(v,id=''){
 if(!v||v.lock)return collection('这件物品暂时不能取出。');
 const title=label(v.item)+' · '+nTag(v.id);
 if(id&&!near(id))return inspect(v.id,'等她走到身边再送。');
 const msg=id?'这件纪念物将交给'+who(id)+'保管，普通背包数量不变。送出后无法收回。':
  '这枚纪念物会回到普通背包，和同类物品一起使用。单独编号不再有效，往事仍可在故地册回看。';
 panel('box',id?'确认赠出':'解开纪念绳',band(4,title,msg)+
  row(button('open/'+v.id,'先留着',true),button(id?'give/'+v.id+'/'+id:'return/'+v.id,id?'亲手送给'+who(id):'确认放回')))
}
function offer(v){
 if(!v||v.lock)return collection();
 const ids=neighbors();
 panel('box','当面送出',band(4,label(v.item)+' · '+nTag(v.id),'先选一位就在身边的朋友，再确认送出。')+
  (ids.length?row(...ids.map(id=>button('gift/'+v.id+'/'+id,who(id)))):
   text('附近暂时没有停稳的朋友。走到对方身边，再打开纪念匣。'))+
  row(button('open/'+v.id,'先留着'),btn('people','去找街坊')))
}
function packPage(msg=''){
 const items=keeps.filter(k=>stack(k)>0);
 const list=items.map(k=>'<button class="svList" data-ui="souvenirs/choose/'+k+'">'+image(k)+
  '<span><b>'+esc(label(k))+'</b>'+small('普通背包 · '+stack(k)+' 件')+'</span><em>留一件</em></button>').join('');
 panel('pack','从背包留念',band(4,'系上纪念绳','只记录这次留念的时间、地点和在场朋友。不会把今天当作当初拾取的日子。')+
  (list||text('背包里还没有合适的东西。可以先去海边看看。'))+
  row(button('seek','去海边'),button('visits','给相遇留一页')),msg)
}
function choose(k){
 if(!keeps.includes(k)||!stack(k)||!haveRoom())return packPage('请检查背包数量和纪念匣空位。');
 const ids=neighbors();
 panel('pack','给'+label(k)+'系上纪念绳',band(14,locationName(),'确认后从普通背包移出一件。')+
  '<div class="svFeature">'+image(k)+'<div><b>'+esc(label(k))+'</b>'+small('普通背包　'+stack(k)+' → '+(stack(k)-1))+'</div></div>'+
  row(button('mark/'+k,'自己留念',true))+
  (ids.length?'<h3>或请在场的朋友一起留念</h3>'+row(...ids.map(id=>button('mark/'+k+'/'+id,'和'+who(id)+'一起'))):'')+
  row(button('pack','先不留')))
}
function hunts(msg=''){
 const list=sites.map((s,i)=>{
  const k=i?'pearl':'shell',t=places[s],cd=Math.ceil(((S.ready[s]||0)-clock())/1000);
  return '<button class="svList" data-ui="souvenirs/walk/'+s+'">'+image(k)+'<span><b>'+['月牙海滩','沉船湾沙滩','沉船湾南岸'][i]+
   '</b>'+small(label(k)+(cd>0?' · '+cd+' 秒后再找':' · '+t.label))+'</span><em>带路</em></button>'
 }).join('');
 const items=tideFinds(),take=items.map(o=>'<button class="svList" data-ui="souvenirs/walk/'+shoreCache.indexOf(o)+'/'+lastShore+'">'+
  image(o.k)+'<span><b>'+esc(label(o.k))+'</b>'+small(beaches[o.site][0])+'</span><em>带路</em></button>').join('');
 panel('seek','去海边挑一枚',band(5,'和溟月去海边','到了现场再决定要不要拾取。共用原来的冷却、潮汐和图鉴。')+
  list+'<h3>这一潮的闪光</h3>'+(take||text(ebb()?'潮水留下的小物已经拾完了。':'正在涨潮，退潮后再来找找。'))+
  row(btn('atlasSea','潮汐图鉴')),msg)
}
function atSite(site,cycle){
 const common=sites.includes(site),k=common?(site==='sea'?'shell':'pearl'):shoreCache[site].k;
 const action=common?'pick/'+site:'tide/'+site+'/'+cycle;
 panel('seek','到了，低头找一找',band(5,locationName(),'成功拾到后只保留这一件，普通背包不会另外增加。')+
  '<div class="svFeature">'+image(k)+'<div><b>'+esc(label(k))+'</b>'+small(patterns[k][1])+'</div></div>'+
  row(button(action,'亲手拾取并收好',true),button('seek','先不拾')))
}

function visits(msg='',page=0,local=false){
 importVisits();
 const d=state(),ids=neighbors(),all=d.traces.filter(r=>(!local||range(r)<=3)&&!d.box.some(v=>v.uid===r.uid&&v.lock)).sort((a,b)=>b.at-a.at);
 const n=Math.min(Math.max(0,page|0),Math.max(0,Math.ceil(all.length/6)-1));
 const visible=all.slice(n*6,n*6+6),recent=pageRows(visible);
 const list=visible.map(r=>{
  const f=resolved(r,'hero',recent);if(!f)return '';
  const title=keeps.includes(f.item)?label(f.item)+' · '+nTag(f.number):f.title;
  const place=sceneName(r,f);
  return '<button class="svList svTrace" data-ui="souvenirs/read/'+f.uid+'">'+(keeps.includes(f.item)?image(f.item):pierIcon(14))+
   '<span><b>'+esc(title)+'</b>'+small(place+' · '+localDate(f.stamp))+
   small((sourceTitles[f.tag]||'旧事')+' · '+f.actors.map(who).join('、'))+'</span><em>'+(r.seen?'想起过':range(r)<=3?'在这里':'回看')+'</em></button>'
 }).join('');
 const key=local?'nearby':'visits';
 panel('visits','故地册',band(15,local?'就在身边':'走过的地方','离开后再回来，静静站一会儿。这里只保留能核对的往事。')+
  row(button('visits','全部',!local),button('nearby','身边',local),button(d.remind?'mute':'unmute',d.remind?'关闭路过提醒':'开启路过提醒'))+
  (ids.length?'<h3>现在和谁留一页？</h3>'+row(...ids.map(id=>button('wave/'+id,'和'+who(id)+'挥手'))):'')+
  (list||text(local?'附近还没有可以确认的记录。':'这一页暂时没有可以读到的记录。'))+
  row(n?button(key+'/'+(n-1),'上一页'):'',all.length>(n+1)*6?button(key+'/'+(n+1),'下一页'):'')+
  small('这里留最近的足迹和匣中物的来处。同一页每天至多主动提醒一次。'),msg)
}
function viewTrace(uid,msg=''){
 const r=trace(uid),f=resolved(r);
 if(!f)return visits('找不到可核对的原始记录，或当前无权读取。');
 const v=state().box.find(a=>a.uid===uid);
 if(v?.lock)return inspect(v.id);
 const near=range(r)<=2;
 const line=near?'正在这里':r.seen?'上次想起 · '+stamp(r.seen):'留在故地册';
 panel('visits','那天，在'+esc(sceneName(r,f)),band(15,f.title,line)+receipt(r,f)+
  row(!near?button('go/'+uid,'去那里看看',true):'',v?button('open/'+v.id,'匣中的这一件'):'',button('visits','回故地册')),msg)
}
function action(k,t,u){
 if(!state())return;
 if(!k||k==='box')return collection();
 if(k==='seek')return hunts();
 if(k==='pack')return packPage();
 if(k==='visits'||k==='nearby')return visits('',+t||0,k==='nearby');
 if(k==='open')return inspect(t);
 if(k==='read')return viewTrace(t);
 if(k==='choose')return choose(t);
 if(k==='here'){
  const uid=popup?.uid,r=trace(uid);silence();
  if(r&&range(r)<=3.4&&ready())return viewTrace(uid);
  return
 }
 if(!visibleBox())return;
 const key=['souvenirs',k,t,u].filter(x=>x!==undefined).join('/');
 if(!Array.from(sheet.querySelectorAll('[data-ui]')).some(el=>!el.disabled&&el.dataset.ui===key))return;
 if(k==='go')return guide(t);
 if(k==='walk')return visitSite(t,+u);
 if(k==='pick')return pick(t);
 if(k==='tide')return find(+t,+u);
 if(k==='mark')return mark(t,u);
 if(k==='offer')return offer(get(t));
 if(k==='unpin')return removal(get(t));
 if(k==='gift')return removal(get(t),u);
 if(k==='return')return remove(get(t));
 if(k==='give')return remove(get(t),u);
 if(k==='wave')return memory(t);
 if(k==='autoon'||k==='autooff'){
  state().autoGift=k==='autoon';save();
  return collection(state().autoGift?'下一份礼物将单独收存。':'礼物会照常放进背包。')
 }
 if(k==='mute'||k==='unmute'){
  state().remind=k==='unmute';save();
  return visits(state().remind?'经过故地时可以想起旧事。':'已经关闭路过提醒，故地册仍可手动查看。')
 }
}
function bagLink(k){
 const d=state();if(!d||k&&!keeps.includes(k))return '';
 const count=d.box.filter(v=>!k||v.item===k).length;
 return row(button(k&&stack(k)?'choose/'+k:'box',k&&stack(k)?'单独留一件':'纪念匣 · '+count+' 件'),button('visits','故地册'))
}
registerPier('souvenirs',{init,tick,action,arrive,entries,inspect,neighbors,seal,release,answer,remember,incoming,bagLink,
 cards(){return [['souvenirs',14,'纪念匣','物品往事与故地']]}})
})();
