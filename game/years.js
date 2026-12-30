// The yearbook is a private view over dated receipts, never a second journal.
// Read only typed bay facts and the player's three older event templates.
(()=>{
 'use strict';
 const groups={inn:'安家',polar:'极夜',song:'合奏',move:'搬家',build:'共建',sky:'观星',coast:'潮迹',season:'四季',storm:'修缮',trial:'体验',edit:'修订'};
 const honors=[['inn','第一位安家旅人'],['polar','第一次自然极夜'],['song','第一场合奏'],['move','第一次搬家'],['build','第一项公共工程'],['sky','第一回观星'],['coast','第一枚潮迹拓印'],['season','第一次季节活动'],['storm','第一次风暴修缮']];
 const projects=[['dock','补好栈桥'],['bench','修一座小花园'],['fountain','挂起星灯'],['inn','搭起迎客棚']];
 const names=new Set([...travelerNames,...shoreNames]);
 const homes=new Set(lanternHomes.map(v=>v[0]));
 const visible=()=>!sheet.hidden&&sheet.dataset.open==='yearBook';
 const two=n=>String(n).padStart(2,'0');
 const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
 const stampTime=t=>{const d=new Date(t);return two(d.getHours())+':'+two(d.getMinutes())};
 const todayKey=()=>dayKey(clock());
 function validDate(raw){
  if(typeof raw!=='string'||!/^(?:19[7-9]\d|[2-9]\d{3})-\d\d-\d\d$/.test(raw)||raw>todayKey())return false;
  const n=+new Date(raw+'T12:00:00');
  return Number.isFinite(n)&&dayKey(n)===raw
 }
 const validTime=t=>Number.isSafeInteger(t)&&t>0&&t<=clock()&&t<253402300800000;
 const trim=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
 const travelId=id=>typeof id==='string'&&/^wander[1-9]\d{0,14}$/.test(id)?id:'';
 const version=()=>pierMods.memories?.revision?.()??0;
 const pageSize=7,batchSize=80;
 let loaded=null,scan=null,serial=0,renderId=0,refs=[],nextWatch=0,nextSky=0,nightKey='',activeProof=null;
 let cursor={mode:'month',date:'',day:'',type:'all',page:0};
 function init(){
  stop();loaded=null;activeProof=null;refs=[];nextWatch=nextSky=0;nightKey='';
  if(visible())open('month',todayKey())
 }
 function invalidate(){
  const resume=visible()?{scroll:sheet.scrollTop,proof:activeProof?.uid}:null;
  stop();loaded=null;activeProof=null;refs=[];
  if(resume)begin(0,resume)
 }
 function observe(){
  if(now<nextSky)return;
  nextSky=now+3000;
  if(map!==town||paused||document.hidden||window.pcBackground||S.slumber||resting||condition||S.swim||!sheet.hidden||$('boarding'))return;
  if(seaWeather()!=='鲸歌极夜'||skyTrial>=0)return;
  const key=todayKey();
  if(key===nightKey)return;
  // Unique per local date, including reloads. A trial can never earn it.
  const uid=bayEvent({kind:'aurora',place:'town',key:key.replace(/-/g,''),title:'鲸歌极夜',
   body:'在镇上看见鲸歌极夜，海面亮起了细碎的星光。',actors:['me'],scope:'private'});
  if(uid){nightKey=key;loaded=null}
 }
 function tick(){
  observe();
  if(!visible()){
   if(scan)stop();
   if(refs.length||loaded){refs=[];activeProof=null;loaded=null}
   return
  }
  if(scan||!loaded)return;
  try{if(version()!==loaded.version||todayKey()!==loaded.date||clock()<loaded.at)return invalidate()}catch{return unavailable()}
  if(now>=nextWatch){
   nextWatch=now+4200;
   if(document.activeElement?.closest?.('.yearPick'))return;
   try{if(heads()!==loaded.heads)invalidate()}catch{unavailable()}
  }
 }
 function owner(raw){
  if(!raw||raw.hidden)return null;
  const api=pierMods.memories;
  const effective=api?.read?api.read('owner',{...raw}):raw;
  return effective&&!effective.hidden&&effective.uid===raw.uid&&effective.kind===raw.kind&&typeof effective.body==='string'?effective:null
 }
 function typed(raw){
  if(!raw||typeof raw.body!=='string'||raw.body.length>4800)return;
  let event;
  try{event=JSON.parse(raw.body)}catch{return}
  if(!event||!Array.isArray(event.actors)||!['public','private'].includes(event.scope)||typeof event.title!=='string'||typeof event.body!=='string')return;
  return event
 }
 // Job announcements were also called "movein". Match the recorded action
 // itself; never mistake a hire, a planned move, a letter or a score for one.
 function act(line,who='',marked=''){
  let m=/^([\u3400-\u9fff]{1,6}?)(?:得到了救治，)?住进星灯旅舍。$/.exec(line);
  if(m&&names.has(m[1]))return {kind:'inn',person:travelId(who),name:m[1],title:m[1]+'在鲸湾安家',note:line};
  m=/^([\u3400-\u9fff]{1,6})搬进了([\u3400-\u9fff]{1,12})。$/.exec(line);
  if(m&&names.has(m[1])&&homes.has(m[2]))return {kind:'move',person:travelId(who),name:m[1],title:m[1]+'搬进'+m[2],note:line};
  m=/^([\u3400-\u9fff]{1,6})从([\u3400-\u9fff]{1,12})搬回星灯旅舍。$/.exec(line);
  if(m&&names.has(m[1])&&homes.has(m[2]))return {kind:'move',person:travelId(who),name:m[1],title:m[1]+'搬回旅舍',note:line};
  m=/^和([^《》\n]{1,12})合奏了《([^《》\n]{1,32})》。$/.exec(line);
  if(m){
   const partner=residentKeys.find(k=>people[k]?.[0]===m[1]&&tideSongs[k]?.[0]===m[2]);
   if(partner&&(!marked||marked===partner))return {kind:'song',person:partner,title:'与'+m[1]+'的合奏',note:line}
  }
 }
 function evidence(row){
  if(!row||typeof row.uid!=='string'||!row.uid||row.uid.length>240||row.uid.startsWith('btl.')||typeof row.body!=='string')return;
  if(row.kind==='event'){
   if(row.actor!=='me'||row.body.length>250)return;
   const stamp=/^y1-(inn|move|song|replay)-([a-z0-9]{1,24})-/.exec(row.uid);
   const cut=row.body.lastIndexOf(' · ');
   if(cut<0||cut>42)return;
   const repeat=stamp?.[1]==='replay',kind=repeat?'song':stamp?.[1];
   const line=row.body.slice(cut+3),who=stamp&&kind!=='song'?'wander'+stamp[2]:'';
   const meta=act(line,who,kind==='song'?stamp[2]:'');
   if(!meta||stamp&&kind!==meta.kind)return;
   return {...meta,role:'event',place:row.body.slice(0,cut),repeat,scope:'private'}
  }
  if(row.kind!=='bay')return;
  const e=typed(row);
  if(!e)return;
  const pub=e.scope==='public',note=trim(e.body,540),title=trim(e.title,80);
  if(!title||!note)return;
  const place=trim(maps[e.place]?.name||places[e.place]?.label,48);
  const core={title,note,role:e.kind,place,scope:e.scope};
  if(pub&&['movein','song','lodging'].includes(e.kind)){
   const a=act(note,e.actors.find(travelId));
   if(!a||e.kind==='song'&&a.kind!=='song'||e.kind==='lodging'&&a.kind!=='move'||e.kind==='movein'&&a.kind==='song')return;
   return {...core,...a}
  }
  if(pub&&e.kind==='construction'){
   const site=projects.find(([key])=>key===e.place);
   if(site&&(row.uid==='bay:construction:'+site[0]||note.includes('工程完工了。')))return {...core,kind:'build',work:site[0]}
  }
  if(pub&&e.kind==='weather'){
   if(title==='鲸歌极夜 · 自然天气')return {...core,kind:'polar',title:'灯塔记录了自然极夜'};
   if(title==='鲸歌极夜 · 天气体验')return {...core,kind:'trial',title:'体验鲸歌极夜'}
  }
  if(!pub&&e.kind==='aurora'&&/^bay:aurora:\d{8}$/.test(row.uid)&&e.actors.includes('me'))return {...core,kind:'polar'};
  if(!pub&&e.kind==='skywatch'){
   const sky=/^bay:skywatch:seen-\d{4}-\d\d-\d\d-(?:full|eclipse|meteor|whale)-[a-z0-9]+-(natural|polar|trial|trialpolar)$/.exec(row.uid);
   if(sky)return {...core,kind:sky[1].startsWith('trial')?'trial':'sky',polar:sky[1]==='polar'}
  }
  if(!pub&&e.kind==='solstice'&&/^bay:solstice:done-\d{4}-\d\d-\d\d-[0-3]-(real|fast)$/.test(row.uid))return {...core,kind:'season',practice:row.uid.endsWith('-fast')};
  if(!pub&&e.kind==='coast'&&/^bay:coast:shelf(?:cave|wood|scope|lamp|isle|mist)$/.test(row.uid)&&e.actors.includes('me'))return {...core,kind:'coast'};
  if(pub&&e.kind==='storm'&&/^bay:storm:shore-\d{4}-\d\d-\d\d-finish$/.test(row.uid))return {...core,kind:'storm'}
 }
 function project(raw,meta){
  const row=owner(raw);
  if(!row)return null;
  let data=meta;
  if(row.body!==raw.body){
   data=evidence(row);
   if(!data){
    const e=row.kind==='bay'?typed(row):null;
    if(row.kind==='bay'&&(!e||e.kind!==meta.role))return null;
    // The owner replaced a statement. Do not infer a milestone from an
    // obsolete verb or display the former text, name or date.
    data={kind:'edit',title:'修订过的足迹',note:trim(e?e.body:row.body,540),role:meta.role,scope:'private',place:''}
   }
  }
  if(!data.note)return null;
  return {...data,corrected:!!row.corrected||row.body!==raw.body||raw.stamp!==row.stamp,uid:row.uid,stamp:row.stamp}
 }
 // Pair aliases one-to-one. Two travelers can share both a name and a
 // millisecond, and repeated concerts have distinct source receipts.
 function collect(job,raw){
  if(job.ids.has(raw.uid))return;
  job.ids.add(raw.uid);
  // Even an unreadable or redacted body can have a known receipt ID.
  const inn=/^y1-inn-([1-9]\d{0,14})-/.exec(raw.uid);
  if(inn)job.travelers.add('wander'+inn[1]);
  const work=/^bay:construction:(dock|bench|fountain|inn)$/.exec(raw.uid);
  if(work)job.works.add(work[1]);
  const meta=evidence(raw);
  if(!meta)return;
  const x=project(raw,meta),stamp=raw.stamp;
  if(meta.kind==='inn'){
   if(meta.person)job.travelers.add(meta.person);
   job.admits.push({name:meta.name,stamp,visible:!!x})
  }
  if(meta.work)job.works.add(meta.work);
  let bin,match;
  if(!meta.repeat&&['inn','song','move'].includes(meta.kind)){
   const key=meta.kind+'|'+meta.note;
   bin=job.links.get(key);
   if(!bin)job.links.set(key,bin=[]);
   let distance=8001;
   if(meta.role!=='event')for(const b of bin){
    const d=Math.abs(b.stamp-stamp);
    if(d>=distance||b.roles.has(meta.role)||b.person&&meta.person&&b.person!==meta.person)continue;
    match=b;distance=d
   }
  }else if(meta.kind==='polar'||meta.kind==='trial'&&meta.role==='weather'){
   const key=meta.kind+'|'+dayKey(stamp);
   bin=job.links.get(key);
   if(!bin)job.links.set(key,bin=[]);
   match=bin[0]
  }
  if(!match){
   match={refs:[],roles:new Set(),source:null,person:'',stamp,rank:job.list.length,concealed:false};
   job.list.push(match);bin?.push(match)
  }
  match.refs.push(raw.uid);match.roles.add(meta.role);
  if(meta.person)match.person=meta.person;
  if(!x){match.concealed=true;return}
  const old=match.source;
  if(!old||x.corrected&&!old.corrected||
    x.corrected===old.corrected&&(x.role==='event'&&old.role!=='event'||x.kind==='polar'&&x.stamp<old.stamp))match.source=x
 }

 // Only two historical save fields contain a verifiable event date. These
 // references are read-only. They neither write old rows nor infer a day from
 // a balance, a song score, an address or an undated newspaper.
 function legacy(which,id){
  if(which==='inn'){
   const v=S.isle?.locals?.find(v=>v?.id===id);
   if(!v||!Number.isSafeInteger(id)||id<=0||!validTime(v.settled))return;
   const name=travelName(id);
   if(!names.has(name))return;
   return {stamp:v.settled,kind:'inn',title:name+'在鲸湾安家',note:name+'在星灯旅舍办好了入住登记。',person:'wander'+id,name,place:'星灯旅舍',archive:which,id,scope:'private'}
  }
  if(which==='build'){
   const item=S.projects?.jobs?.[id],key=projects[id];
   if(!item||!key||!validTime(item.done))return;
   return {stamp:item.done,kind:'build',title:key[1],note:'工程登记中保留了「'+key[1]+'」的完工时间。',place:places[key[0]]?.label||'公共工地',archive:which,id,scope:'private'}
  }
 }
 function snapshots(job,out){
  const seen=new Set();
  for(const v of S.isle?.locals||[]){
   const x=legacy('inn',v?.id);
   if(!x||seen.has(v.id)||job.travelers.has(x.person))continue;
   seen.add(v.id);
   if(job.admits.some(a=>a.name===x.name&&(!a.visible||!a.stamp||Math.abs(a.stamp-x.stamp)<60000)))continue;
   out.push({...x,rank:-seen.size,refs:[]})
  }
  for(let i=0;i<projects.length;i++)if(!job.works.has(projects[i][0])){
   const x=legacy('build',i);if(x)out.push({...x,rank:-100-i,refs:[]})
  }
 }
 function finish(job){
  const out=[];let undated=0;
  for(const b of job.list){
   const x=b.source;if(!x||b.concealed)continue;
   if(!validTime(x.stamp)){if(!x.stamp)undated++;continue}
   out.push({...x,refs:b.refs,person:x.corrected?x.person:x.person||b.person,rank:b.rank})
  }
  snapshots(job,out);
  const registry=new Map();
  for(const x of out){
   x.day=dayKey(x.stamp);
   if(x.name&&!x.corrected&&travelId(x.person)){
    if(!registry.has(x.name))registry.set(x.name,new Set());
    registry.get(x.name).add(x.person)
   }
  }
  for(const x of out)if(!x.corrected&&travelId(x.person)&&registry.get(x.name)?.size>1)x.number=x.person.slice(6);
  out.sort((a,b)=>b.stamp-a.stamp||a.rank-b.rank);
  const first=Object.create(null);
  for(const x of out){
   first[x.kind]=x;
   if(x.polar)first.polar=x
  }
  loaded={out,first,undated,heads:job.start,version:job.revision,at:clock(),date:todayKey()};
  nextWatch=now+4200;scan=null;
  if(job.resume?.proof){
   const x=out.find(item=>item.uid===job.resume.proof);
   if(x)return inspect(x)
  }
  showBook();
  if(job.resume?.scroll)sheet.scrollTop=job.resume.scroll
 }
 // Neither the 100-row Android bridge ceiling nor Gazette's latest-300 window
 // is a lifetime cap. Scan short batches only while this book is open. A head
 // change forces a fresh snapshot so concurrent inserts cannot displace a row.
 const kinds=['event','bay'];
 function read(spec){
  const rows=records(spec,true);
  if(!Array.isArray(rows))throw Error('archive unavailable');
  return rows
 }
 function heads(){
  return JSON.stringify(kinds.map(kind=>read({kind,limit:1})[0]?.uid||''))
 }
 function stop(){
  if(scan)clearTimeout(scan.timer);
  scan=null;serial++
 }
 function unavailable(){
  stop();loaded=null;activeProof=null;refs=[];
  openPanel('鲸湾编年史','<section class="yrEmpty">'+art(0)+'<b>这一页暂时读不到</b><p>本机档案还没准备好。稍后可以从这里重试。</p>'+
   nav('retry','重新读取',true)+'</section>','yearBook')
 }
 function pump(job){
  if(!visible()||scan!==job||serial!==job.id){if(scan===job)stop();return}
  try{
   for(let round=0;round<2;round++){
    const rows=read({kind:kinds[job.book],offset:job.offset,limit:batchSize});
    const before=job.ids.size;
    for(const row of rows)if(row?.kind===kinds[job.book])collect(job,row);
    if(rows.length===batchSize&&before===job.ids.size)throw Error('stale page');
    job.offset+=rows.length;
    if(rows.length<batchSize){job.offset=0;job.book++}
    if(job.book===kinds.length){
     if(job.revision!==version()||job.start!==heads()){
      if(job.retry>=3)return unavailable();
      return begin(job.retry+1,job.resume)
     }
     return finish(job)
    }
   }
   const label=$('yrProgress');
   if(label)label.textContent='正在核对手账 · 已读 '+job.ids.size+' 条';
   job.timer=setTimeout(()=>pump(job),12)
  }catch{unavailable()}
 }
 function begin(retry=0,resume=null){
  stop();loaded=null;refs=[];activeProof=null;
  openPanel('鲸湾编年史','<section class="yrEmpty">'+art(0)+'<b id="yrProgress" role="status">翻看原始档案…</b><p>按本地日期整理。离开这一页就会暂停。</p></section>','yearBook');
  try{
   const job=scan={id:serial,retry,resume,book:0,offset:0,ids:new Set(),list:[],links:new Map(),travelers:new Set(),admits:[],works:new Set(),start:heads(),revision:version()};
   pump(job)
  }catch{unavailable()}
 }
 function open(mode='month',date=todayKey(),day=''){
  cursor={mode,date:validDate(date)?date:todayKey(),day:validDate(day)?day:'',type:'all',page:0};
  begin()
 }
 function current(id){
  if(!visible()||!loaded||!id)return;
  const m=/^(\d+)-(\d+)$/.exec(id);
  if(!m||+m[1]!==renderId)return;
  return refs[+m[2]]
 }
 function resolve(x){
  if(!x)return;
  if(x.archive){
   const fresh=legacy(x.archive,x.id);
   if(!fresh||fresh.stamp!==x.stamp||fresh.note!==x.note)return;
   return fresh
  }
  let source;
  for(const uid of x.refs){
   const row=read({uid,limit:1})[0];
   if(!row||row.uid!==uid)return;
   const meta=evidence(row),checked=meta&&project(row,meta);
   if(!checked)return;
   if(x.uid===uid)source=checked
  }
  if(!source||source.kind!==x.kind||source.stamp!==x.stamp||source.title!==x.title||source.note!==x.note)return;
  return source
 }
 function inspect(x,delegate=false){
  if(!x)return;
  try{
   const receipt=resolve(x);
   if(!receipt||loaded?.version!==version())return invalidate();
   if(delegate&&receipt.uid&&pierMods.memories?.open){
    const ok=pierMods.memories.open(receipt.uid);
    if(ok!==false)return
   }
   activeProof=x;refs=[];renderId++;
   const source=x.archive?x.archive==='inn'?'旧档 · 旅舍登记':'旧档 · 工程登记':x.role==='event'?'溟月的足迹':x.scope==='public'?'小镇公开记录':'私人手账';
   const time=x.day+'　'+stampTime(x.stamp);
   const place=receipt.place&&receipt.place!=='小镇'?'<span>'+esc(receipt.place)+'</span>':'';
   const chronicle=receipt.uid&&pierMods.memories?.open?nav('original','在档案中定位',true):'';
   const date=validDate(x.day)?nav('day/'+x.day,'回看当天'):'';
   const person=x.person&&travelId(x.person)&&!x.corrected?'旅人登记号　'+String(x.person).slice(6):'';
   const back=nav('back','回到编年史');
   openPanel('编年史 · 记录出处','<section class="yrReceipt">'+art(2)+'<strong>'+esc(source)+'</strong><h3>'+esc(receipt.title)+'</h3>'+
    '<div class="yrProofDate"><time>'+time+'</time>'+place+'</div><p>'+esc(receipt.note)+'</p>'+
    (person?'<small>'+person+'</small>':'')+
    (x.corrected?'<small>这条记录已修订。这里只展示当前生效的内容。</small>':'')+
    (x.archive?'<small>旧档保留了这项登记的日期，未找到对应的档案原文。</small>':'')+
    '</section><div class="yrNav">'+chronicle+date+back+'</div>','yearBook')
  }catch{unavailable()}
 }

 const art=i=>'<span class="yrArt yrArt'+i+'" aria-hidden="true"></span>';
 const nav=(key,label,selected=false)=>btn('years/'+key,label,selected?'major':'option');
 const link=x=>'years/source/'+renderId+'-'+(refs.push(x)-1);
 const isFirst=x=>loaded.first[x.kind]===x&&x.kind!=='trial'&&x.kind!=='edit'||x.polar&&loaded.first.polar===x;
 function header(mode,title,label,icon){
  return '<header class="yrHead">'+art(icon)+'<div><strong>'+title+'</strong><small>'+label+'</small></div></header>'+
   '<nav class="yrNav" aria-label="回顾范围">'+[['year','按年'],['month','按月'],['honors','里程碑']].map(([k,t])=>nav('tab/'+k,t,k===mode)).join('')+'</nav>'
 }
 function controls(year,month,annual){
  const months=day=>day.slice(0,7);
  const back=dayKey(+new Date(year-(annual?1:0),month-(annual?1:2),1));
  const next=dayKey(+new Date(year+(annual?1:0),month+(annual?-1:0),1));
  const label=annual?'年':'月';
  return '<div class="yrPager">'+(validDate(back)?nav('at/'+back,'‹ 上一'+label):'<span></span>')+
   '<form class="yearPick" id="yearPick">'+
   '<input aria-label="跳到月份" required type="month" min="1970-01" max="'+months(todayKey())+'" value="'+months(cursor.date)+'"><button class="yrJump" type="submit">去</button></form>'+
   (validDate(next)?nav('at/'+next,'下一'+label+' ›'):nav('today','今天'))+'</div>'
 }
 function field(key,label,count,enabled,active,first,current){
  const cls='yrBox'+(active?' chosen':'')+(first?' gilt':'')+(current?' now':'');
  const summary=label+'，'+count+' 条记录'+(first?'，有里程碑':'');
  return '<button type="button" class="'+cls+'" aria-label="'+summary+'"'+
   (enabled?' data-ui="years/'+key+'"':' disabled')+'><b>'+label+'</b>'+
   (count?'<em>'+count+'</em>':'')+'</button>'
 }
 function calendar(items,year,month,annual){
  const per=annual?7:10,counts=new Map(),first=new Set(),today=todayKey().slice(0,per);
  for(const x of items){
   const k=x.day.slice(0,per);
   counts.set(k,(counts.get(k)||0)+1);
   if(isFirst(x))first.add(k)
  }
  let html='';
  if(annual){
   for(let i=1;i<=12;i++){
    const key=year+'-'+two(i);
    html+=field('month/'+key+'-01',i+'月',counts.get(key)||0,key<=today,false,first.has(key),today===key)
   }
  }else{
   const start=new Date(year,month-1,1).getDay(),last=new Date(year,month,0).getDate();
   html=[...'日一二三四五六'].map(w=>'<span>'+w+'</span>').join('')+'<i></i>'.repeat(start);
   for(let i=1;i<=last;i++){
    const key=year+'-'+two(month)+'-'+two(i),n=counts.get(key)||0;
    html+=field('select/'+key,String(i),n,!!n,cursor.day===key,first.has(key),today===key)
   }
  }
  return '<div class="'+(annual?'yrMonths':'yrDays')+'">'+html+'</div>'+
   '<div class="yrGuide"><i></i>金角标为里程碑　'+(annual?'点月份翻开月历':'点有数字的小格查看当天')+'</div>'
 }
 function tabs(all){
  const counts=Object.create(null);
  for(const e of all)counts[e.kind]=(counts[e.kind]||0)+1;
  return '<nav class="yrTypes" aria-label="筛选记录">'+[['all','全部'],...Object.entries(groups)].filter(([t])=>t==='all'||counts[t]).map(([t,label])=>
   '<button class="yrType" aria-pressed="'+(t===cursor.type)+'" data-ui="years/type/'+t+'">'+label+' '+(t==='all'?all.length:counts[t])+'</button>').join('')+'</nav>'
 }
 function list(items){
  const max=Math.max(1,Math.ceil(items.length/pageSize));
  cursor.page=Math.min(max-1,Math.max(0,cursor.page));
  let html='',date='';
  const start=cursor.page*pageSize;
  for(const x of items.slice(start,start+pageSize)){
   if(x.day!==date){
    date=x.day;
    html+='<div class="yrDate"><b>'+date+'</b><span>'+['日','一','二','三','四','五','六'][new Date(x.stamp).getDay()].replace(/^/,'星期')+'</span></div>'
   }
   const first=isFirst(x),ribbon=first?art(2):'';
   html+='<article class="yrLine" data-year-kind="'+x.kind+'"><div class="yrLineHead"><span>'+groups[x.kind]+(x.practice?' · 加速':'')+'</span>'+
    (x.corrected?'<i>已修订</i>':x.number?'<i>旅人 '+x.number+' 号</i>':x.archive?'<i>旧档登记</i>':'')+'<time>'+stampTime(x.stamp)+'</time></div>'+
    '<button data-ui="'+link(x)+'" class="yrLineLink">'+ribbon+'<b>'+esc(x.title)+'</b><span>出处 ›</span></button>'+
    '<p>'+esc(x.note)+'</p></article>'
  }
  return html+(max>1?'<div class="yrPager">'+(start?nav('page/'+(cursor.page-1),'较新'):'<span></span>')+
   '<strong>'+(cursor.page+1)+' / '+max+'</strong>'+(cursor.page+1<max?nav('page/'+(cursor.page+1),'更早'):'<span></span>')+'</div>':'')
 }
 function medals(){
  const progress=honors.filter(([k])=>loaded.first[k]).length;
  const board=honors.map(([k,title])=>{
   const x=loaded.first[k];
   if(!x)return '<div class="yrWait"><i></i><b>'+title+'</b><small>还没有记录</small></div>';
   return '<button class="yrMedal" data-ui="'+link(x)+'" data-year-first="'+k+'">'+art(2)+
    '<div><small>'+x.day+'　'+stampTime(x.stamp)+(x.corrected?' · 已修订':x.archive?' · 旧档登记':'')+'</small>'+
    '<strong>'+title+'</strong><p>'+esc(x.title)+(x.number?' · '+x.number+' 号':'')+'</p></div><span>›</span></button>'
  }).join('');
  return header('honors','鲸湾里程碑','已留印记 '+progress+' / '+honors.length,3)+
   '<p class="yrHint">从全部有效记录里寻找最早的一次。试用天气不计入自然极夜。</p><div class="yrMedals">'+board+'</div>'
 }
 function describe(items,annual){
  if(!items.length)return '';
  const count=Object.create(null);
  for(const x of items)count[x.kind]=(count[x.kind]||0)+1;
  const labels={inn:'次旅人入住',move:'次搬家',song:'场合奏',polar:'天自然极夜',build:'项公共工程',sky:'次观星',coast:'枚潮迹拓印',season:'次季节活动',storm:'次风暴修缮',trial:'次天气体验',edit:'条修订记录'};
  const line=Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>n+' '+labels[k]).join('、');
  return '<div class="yrStory">'+art(1)+'<p>'+(annual?'这一年':'这个月')+'的手账里有'+line+'。</p></div>'
 }
 function period(){
  const {date,mode}=cursor,annual=mode==='year',prefix=date.slice(0,annual?4:7);
  const year=+date.slice(0,4),month=+date.slice(5,7);
  const all=loaded.out.filter(x=>x.day.startsWith(prefix)),days=new Set(all.map(x=>x.day));
  const title=year+' 年'+(annual?'':' '+month+' 月');
  const target=cursor.day?all.filter(x=>x.day===cursor.day):all;
  if(!target.some(x=>x.kind===cursor.type))cursor.type='all';
  const items=cursor.type==='all'?target:target.filter(x=>x.kind===cursor.type);
  const latest=loaded.out[0];
  return header(mode,title,days.size+' 天有记录 · '+all.length+' 件往事',annual?0:1)+controls(year,month,annual)+
   calendar(all,year,month,annual)+describe(all,annual)+
   '<section class="yrEntries" id="yrEntries">'+
   (cursor.day?'<div class="yrChosen"><strong>'+cursor.day+'</strong>'+nav('clear','查看整月')+'</div>':'')+
   (items.length?tabs(target)+list(items):'<div class="yrEmpty">'+art(0)+'<b>这段时间还没有印记</b><p>安顿一位旅人，或完成第一场合奏，鲸湾就会有新的往事。</p>'+
    (latest?nav('day/'+latest.day,'翻到最近一条',true):btn('pier','打开小镇手账'))+'</div>')+
   '</section>'
 }
 function showBook(jump=false){
  if(!loaded)return begin();
  if(!validDate(cursor.date))cursor.date=todayKey();
  activeProof=null;refs=[];renderId++;
  const html=cursor.mode==='honors'?medals():period();
  const foot='<footer class="yrFoot">只供你回顾。日期取自本机的有效记录，不收录私聊、梦境或时间胶囊。'+
   (loaded.undated?'另有 '+loaded.undated+' 条旧记录没有日期。':'')+'</footer>'+
   '<div class="yrNav">'+nav('retry','重新核对')+btn('pier','小镇手账')+'</div>';
  openPanel('鲸湾编年史','<section class="yearPaper">'+html+foot+'</section>','yearBook');
  const picker=$('yearPick');
  if(picker)picker.onsubmit=e=>{
   e.preventDefault();
   const date=picker.elements[0].value+'-01';
   if(validDate(date))change('month',date)
  };
  if(jump&&$('yrEntries')){
   const head=sheet.querySelector('.sheetHead');
   sheet.scrollTop=Math.max(0,$('yrEntries').getBoundingClientRect().top-sheet.getBoundingClientRect().top-(head?.offsetHeight||60)-7)
  }
 }
 function change(mode,date,day=''){
  cursor={mode,date,day,type:'all',page:0};showBook(!!day)
 }
 function action(k,t){
  if(!k)return open();
  if(k==='day'&&validDate(t))return visible()&&loaded?change('month',t,t):open('month',t,t);
  if(!visible())return;
  if(k==='retry')return begin();
  if(!loaded)return;
  try{if(version()!==loaded.version)return invalidate()}catch{return unavailable()}
  if(k==='tab'&&['year','month','honors'].includes(t))return change(t,cursor.date);
  if(k==='at'&&validDate(t))return change(cursor.mode,t);
  if(k==='today')return change(cursor.mode,todayKey());
  if(k==='month'&&validDate(t))return change('month',t);
  if(k==='select'&&validDate(t)&&t.slice(0,7)===cursor.date.slice(0,7))return change('month',t,cursor.day===t?'':t);
  if(k==='clear')return change(cursor.mode,cursor.date);
  if(k==='source')return inspect(current(t));
  if(k==='original')return inspect(activeProof,true);
  if(k==='back')return showBook(cursor.mode!=='honors');
  if(k==='type'&&(t==='all'||Object.prototype.hasOwnProperty.call(groups,t))){cursor.type=t;cursor.page=0;return showBook(true)}
  if(k==='page'&&/^\d{1,6}$/.test(t)){cursor.page=+t;return showBook(true)}
 }
 registerPier('years',{init,tick,action,invalidate,cards:()=>[['years',14,'鲸湾编年史','月历与里程碑']]})
})()
