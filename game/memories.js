// The archive is append-only. An amendment names a stable row, never its
// position on a page. Its text cannot change the author, scope or game state.
(() => {
 'use strict';
 let edits,relays,serial=0;
 const concealed=new Set();
 function raw(uid){
  if(typeof uid!=='string'||!uid||concealed.has(uid))return;
  const r=records({uid,active:true,limit:1})[0];
  return r?.uid===uid&&!r.hidden?r:undefined
 }
 const actor=id=>id==='me'?'hero':id;
 const known=id=>id==='hero'||residentKeys.includes(id)||typeof id==='string'&&/^wander\d+$/.test(id);
 const name=id=>id==='hero'||id==='me'?'溟月':residentKeys.includes(id)?people[id][0]:known(id)?travelName(+id.slice(6)):'街坊';
 const stampOK=t=>Number.isSafeInteger(t)&&t>=0&&t<8.64e15;
 const supported=new Set(['chat','event','memory','town','diary','note','travelerDiary','postcard','bay']);
 const flat=(s,n)=>String(s||'').replace(/[\x00-\x1f]/g,' ').trim().slice(0,n);
 function init(){
  concealed.clear();edits=relays=null;serial++;pierMods.memories.reset?.()
 }
 function invalidate(r){
  if(r?.uid)r.hidden?concealed.add(r.uid):concealed.delete(r.uid);
  if(!r||r.kind==='amend')edits=null;
  relays=null;serial++
 }
 function written(batch){
  for(const r of batch){
   if(r.kind==='amend')edits=null;
   if(r.kind==='bay'&&r.body.includes('"kind":"relay"'))relays=null
  }
  serial++
 }
 function scan(q){
  const list=[],seen=new Set();
  for(let offset=0;;offset+=80){
   const rows=records({...q,active:true,limit:80,offset},true);
   // Fail closed if an older/partial bridge ignores both filter and page.
   for(const r of rows){
    if(seen.has(r.uid)||q.kind&&r.kind!==q.kind)throw Error('Unexpected archive page');
    seen.add(r.uid);if(!r.hidden)list.push(r)
   }
   if(rows.length<80)return list
  }
 }
 function index(){
  if(edits)return edits;
  const map=new Map();
  for(const item of scan({kind:'amend'})){
   if(map.has(item.actor))continue;
   let d;try{d=JSON.parse(item.body)}catch{}
   if(!d||!supported.has(d.kind)||!stampOK(d.stamp)||typeof d.author!=='string'||typeof d.undo!=='boolean'||
      typeof d.text!=='string'||d.text.length>600||!d.undo&&!d.text.trim())continue;
   map.set(item.actor,{...d,id:item.uid,time:item.stamp})
  }
  return edits=map
 }
 function revisionOf(uid){
  try{return index().get(uid)?.id||''}catch{return null}
 }
 function talk(r){
  try{const a=JSON.parse(r.body);if(Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'))return a}catch{}
  return ['','']
 }
 function words(r){
  if(r.kind==='chat'){const [q,a]=talk(r);return q||a}
  return r.kind==='bay'?bayDecode(r)?.body||'':r.body
 }
 function valid(row){
  if(typeof row?.uid!=='string'||!row.uid||typeof row.body!=='string'||typeof row.actor!=='string'||
     !stampOK(row.stamp)||row.hidden||row.kind==='amend')return false;
  if(row.kind==='chat')return talk(row).some(Boolean);
  if(row.kind==='bay')return !!bayDecode(row);
  return true
 }
 function evidenceOf(id,row){
  return row.kind==='memory'&&!row.body.startsWith('你说过「')&&S.memories.some(m=>m.id===id&&(m.site||m.withHero===true)&&m.at===row.stamp&&m.note===row.body)
 }
 function relayed(){
  if(relays)return relays;
  const byUid=new Map();
  for(const r of scan({kind:'bay',query:'"kind":"relay"'})){
   const e=bayDecode(r);
   if(e?.kind==='relay'&&e.source&&e.actors.length===2&&e.actors.every(known)&&e.scope!=='public')byUid.set(r.uid,e)
  }
  return relays=byUid
 }
 function trail(fact){
  if(!fact?.uid||!['relay','whisper'].includes(fact.kind))return [];
  const chain=[],seen=new Set();let r=fact;
  while(r?.kind==='relay'&&chain.length<24&&!seen.has(r.uid)){
   if(concealed.has(r.uid)||r.scope==='public'||r.actors.length!==2)return [];
   seen.add(r.uid);chain.unshift(r);r=bayDecode(raw(r.source))
  }
  if(!r||r.kind!=='whisper'||r.scope==='public'||r.actors.length!==1||r.actors[0]!=='hero'||concealed.has(r.uid))return [];
  const received=new Set(['hero']);
  let speaker='hero';
  for(const hop of chain){
   const [a,b]=hop.actors;
   if(a!==speaker||!known(b)||received.has(b))return [];
   received.add(b);speaker=b
  }
  return [r,...chain]
 }
 function heardBy(id,root){
  if(id==='hero')return true;
  for(const f of relayed().values())if(f.actors[1]===id&&trail(f)[0]?.uid===root.uid)return true;
  return false
 }
 function knows(who,f){
  const id=actor(who);
  if(!f||f.hidden||concealed.has(f.uid)||f.kind==='amend')return false;
  if(id==='owner')return true;
  if(!known(id))return false;
  const e=f.kind==='bay'?bayDecode(f):Array.isArray(f.actors)&&Array.isArray(f.witnesses)?f:null;
  if(e){
   if(e.kind==='relay')return (id==='hero'||e.actors.includes(id))&&trail(e).length>1;
   if(e.kind==='whisper')return trail(e).length===1&&heardBy(id,e);
   if(e.scope==='public'){
    // An edited copy of an unsigned old clipping must not grant knowledge.
    const old=!e.actors.length&&['date','music','movein'].includes(e.kind);
    const source=old&&(f.corrected||f.kind!=='bay')?bayDecode(raw(e.uid)):e;
    return id==='hero'||publicClipping(e)&&publicClipping(source)
   }
   return e.actors.some(x=>actor(x)===id)||e.witnesses.some(x=>actor(x)===id)
  }
  if(!supported.has(f.kind)||f.kind==='bay')return false;
  if(f.kind==='town')return f.actor==='street';
  if(actor(f.actor)===id)return true;
  return id==='hero'&&evidenceOf(f.actor,f)
 }
 function apply(row,d){
  if(!d||d.undo||d.kind!==row.kind||d.author!==row.actor)return {...row};
  let body=d.text;
  if(row.kind==='chat'){
   // The reply belongs to the original prompt. Never invent a reply to the
   // corrected one or use the obsolete answer as model context.
   const [q,a]=talk(row);
   body=JSON.stringify(q?[d.text,q===d.text?a:'']:['',d.text])
  }
  if(row.kind==='bay'){
   const e=bayDecode(row);if(!e)return null;
   const data=JSON.parse(row.body);data.body=d.text;body=JSON.stringify(data)
  }
  return {...row,stamp:d.stamp,body,corrected:true,originalBody:row.body,originalStamp:row.stamp,amendment:d.id,amendedAt:d.time}
 }
 function read(id,row){
  try{
   if(!valid(row)||!knows(id,row))return null;
   const original=row.corrected?raw(row.uid):row;
   if(!original||!knows(id,original))return null;
   if(original.kind==='memory'&&original.uid.startsWith('quote:')){
    const source=original.uid.slice(6),chat=raw(source);
    if(chat?.kind!=='chat'||chat.actor!==original.actor||!valid(chat))return null;
    const linked=apply(chat,index().get(source));
    return {...original,source,...(linked.corrected?{
     body:'你说过「'+short(words(linked),58)+'」',stamp:linked.stamp,corrected:true,
     originalBody:original.body,originalStamp:original.stamp,amendment:linked.amendment
    }:{})}
   }
   const d=index().get(original.uid);
   // A player's annotations on a public clipping stay in the player's
   // notebook. The printed article and its other readers retain the source.
   if(d&&actor(id)!=='hero'&&id!=='owner'&&(original.kind==='town'||original.kind==='bay'&&bayDecode(original)?.scope==='public'))return {...original};
   return apply(original,d)
  }catch{return null}
 }
 function correctable(r){
  if(!valid(r)||!supported.has(r.kind)||!words(r)||r.kind==='memory'&&r.uid.startsWith('quote:'))return false;
  return r.kind!=='bay'||!['relay','weather','market'].includes(bayDecode(r)?.kind)
 }
 function amend(uid,expected,text,stamp,undo=false){
  const row=raw(uid),last=revisionOf(uid);
  if(!correctable(row)||row.uid!==uid||last===null||last!==expected||undo&&!last)return false;
  const current=read('owner',row);if(!current)return false;
  const body=String(text||'').trim();
  if(!undo&&(!body||body.length>600||!stampOK(stamp)||!stamp&&current.stamp||stamp>Math.max(clock(),row.stamp)||
    body===words(current)&&stamp===current.stamp))return false;
  const d={author:row.actor,kind:row.kind,previous:last,stamp:undo?row.stamp:stamp,text:undo?'':body,undo:!!undo};
  const receipt=entry('amend',uid,JSON.stringify(d));
  if(!storeEntries([receipt]))return false;
  edits=null;
  if(revisionOf(uid)!==receipt.uid)return false;
  // Keep the lightweight preference in step only when this was its source.
  if(row.kind==='chat'){
   const a=words(current),next=undo?words(row):body;
   if(a.startsWith('我喜欢')&&S.facts[row.actor]===a.slice(3)){
    if(/^我喜欢.{1,35}$/.test(next)&&priority(next))S.facts[row.actor]=next.slice(3);
    else delete S.facts[row.actor]
   }
  }
  save();return true
 }
 function revisions(uid,offset=0){
  if(!read('owner',raw(uid)))return [];
  return records({kind:'amend',actor:uid,active:true,limit:9,offset}).flatMap(row=>{
   try{const a=JSON.parse(row.body);return [{...a,id:row.uid,time:row.stamp}]}catch{return []}
  })
 }
 // Merge only the small amendment index into paged original queries.
 // A backdated or newly matched item must enter a page even when its source
 // row is far outside the time/search window. Keep the original SQL fast path.
 function rows(q,id='owner'){
  try{
   const map=index(),match=(r)=>r&&(!q.kind||q.kind===r.kind)&&(!q.actor||q.actor===r.actor)&&
    (!q.uid||q.uid===r.uid)&&(!q.star||r.star)&&(!q.timeline||!['postcard','travelerDiary'].includes(r.kind))&&
    (!q.since||r.stamp>=q.since&&r.stamp<q.until)&&(!q.query||r.body.toLowerCase().includes(q.query.toLowerCase()));
   const opt={...q,active:true},skip=q.offset||0,n=q.limit||13;
   if(!map.size)return records(opt,true).filter(r=>valid(r)&&knows(id,r));
   const out=[],changed=new Set();
   for(const [uid,d]of map){
    if(!d.undo&&d.kind==='chat'&&(!q.kind||q.kind==='memory')&&(!q.actor||q.actor===d.author)){
     const quote=read(id,raw('quote:'+uid));
     if(quote?.corrected){changed.add(quote.uid);if(match(quote))out.push(quote)}
    }
    if(d.undo||q.kind&&q.kind!==d.kind||q.actor&&q.actor!==d.author||q.uid&&q.uid!==uid||
       q.since&&(d.stamp<q.since||d.stamp>=q.until))continue;
    const r=read(id,raw(uid));if(!r?.corrected)continue;
    changed.add(uid);if(match(r))out.push(r)
   }
   const count=out.length,seen=new Set();
   for(let off=0;out.length<count+skip+n;off+=80){
    const slice=records({...opt,offset:off,limit:80},true);
    for(const src of slice){
     if(seen.has(src.uid))return [];
     seen.add(src.uid);
     if(changed.has(src.uid))continue;
     const r=read(id,src);if(match(r))out.push(r)
    }
    if(slice.length<80||q.uid)break
   }
   const score=r=>(r.star||0)*3+4*q.keys.filter(k=>r.body.toLowerCase().includes(k.toLowerCase())).length;
   if(q.keys)out.sort((a,b)=>score(b)-score(a)||+!!b.corrected-+!!a.corrected||b.stamp-a.stamp);
   else if(q.byDate||q.timeline)out.sort((a,b)=>b.stamp-a.stamp);
   return out.slice(skip,skip+n)
  }catch{return []}
 }
 function repairs(id,kind){
  try{
   const out=[];
   for(const [uid,d] of index()){
    if(d.undo||d.author!==id||d.kind!==kind)continue;
    const row=read(id,raw(uid));if(row?.corrected)out.push(row)
   }
   return out
  }catch{return []}
 }
 function transcript(id,pairs){
  const changes=repairs(id,'chat');
  if(!changes.length)return pairs;
  return pairs.map(pair=>{
   const x=changes.find(v=>v.originalBody===JSON.stringify(pair));
   return x?talk(x):pair
  })
 }
 function cleanNote(id,m){
  if(!m||m.id!==id||typeof m.note!=='string')return '';
  if(m.source){
   const ref=raw(m.source),r=ref?.kind==='chat'&&ref.actor===id?read(id,ref):null;
   return r?'你说过「'+short(words(r),58)+'」':''
  }
  const row=repairs(id,'memory').find(v=>v.originalStamp===m.at&&v.originalBody===m.note);
  if(row)return row.body;
  if(!m.note.startsWith('你说过「'))return m.note;
  for(const v of repairs(id,'chat')){
   const a=talk({body:v.originalBody})[0];
   if(a&&m.note==='你说过「'+short(a,58)+'」')return '你说过「'+short(words(v),58)+'」'
  }
  return m.note
 }
 function recallLocal(id,n){
  // No resident's private note enters a different role's conversation.
  return S.memories.filter(m=>m.id===id||id==='me'&&m.withHero===true&&residentKeys.includes(m.id)&&!m.note.startsWith('你说过「')).map(m=>cleanNote(m.id,m)).filter(s=>s&&(id==='me'||!crossedRole(id,s))).slice(0,n).map(s=>short(s,78))
 }
 function preference(id){
  const old=S.facts[id]||'';
  if(!old)return '';
  for(const r of repairs(id,'chat')){
   if(talk({body:r.originalBody})[0]==='我喜欢'+old){
    const a=words(r);return /^我喜欢.{1,35}$/.test(a)?a.slice(3):''
   }
  }
  return old
 }
 function chain(uid){return trail(bayDecode(raw(uid)))}
 function homeTruth(uid){
  const p=chain(uid);
  if(!p.length)return null;
  return bayDecode(read('owner',raw(p[0].uid)))
 }
 function nearby(){
  if(!pierReady()||walking||dash||resting||document.hidden||window.pcBackground||!S.isle||S.danger)return [];
  return pierMods.souvenirs.neighbors()
 }
 function remember(line,publicScene=false){
  if(!pierReady()||document.hidden||window.pcBackground||walking||resting)return '';
  const t=flat(line,96);if(!t&&!publicScene)return '';
  const peopleHere=publicScene?nearby():[];
  if(publicScene&&!peopleHere.length)return '';
  return bayEvent({kind:publicScene?'witness':'whisper',actors:['hero'],witnesses:peopleHere,
   title:publicScene?'在'+locationName()+'挥挥手':'贝壳里的话',place:map.id,
   body:publicScene?'溟月在'+locationName()+'朝'+peopleHere.map(name).join('、')+'挥了挥手。':t})
 }
 function canTell(uid){
  const path=chain(uid);if(!path.length||path.length>=24)return [];
  const speaker=path.at(-1).actors.at(-1),here=nearby();
  if(speaker!=='hero'&&!here.includes(speaker))return [];
  return here.filter(id=>!heardBy(id,path[0]))
 }
 function tell(uid,id,expected){
  const path=chain(uid),first=path[0];
  if(!first||revisionOf(first.uid)!==expected||!canTell(uid).includes(id))return '';
  const speaker=path.at(-1).actors.at(-1);
  const linked=bayEvent({kind:'relay',place:map.id,title:'当面捎话',actors:[speaker,id],source:uid,
   body:name(speaker)+'把贝壳里的话告诉了'+name(id)+'。'});
  if(linked){relays=null;emote(id,1);save()}
  return linked
 }
 function knownRoutes(id){
  const person=actor(id),out=[],found=new Set();
  for(const e of relayed().values()){
   if(person!=='hero'&&e.actors[1]!==person)continue;
   const path=trail(e),source=path[0];
   if(!source||found.has(source.uid))continue;
   const text=bayDecode(read(person,raw(source.uid)))?.body;if(!text)continue;
   found.add(source.uid);out.push({source,e,path,text});if(out.length>=5)break
  }
  return out
 }
 function answer(id,q){
  if(/^(?:我喜欢|我最爱|记住|请记住)/.test(q))return '';
  if(/捎话|贝壳里的话|谁转告|谁告诉你的|谁跟你说的/.test(q)){
   let seen=[];try{seen=knownRoutes(id)}catch{}
   const keys=lookupKeys(q),item=seen.find(v=>keys.some(k=>v.text.includes(k)))||seen[0];
   if(!item)return '没有能核对的捎话，我先不猜。';
   const {e,text}=item;
   return (actor(id)==='hero'?'我在场，'+name(e.actors[0])+'告诉了'+name(e.actors[1]):name(e.actors[0])+'当面告诉了我')+'「'+text+'」。'
  }
  if(/(哪里|谁|看到|看见|记得|挥手).*(挥手|招手)|(挥手|招手).*(哪里|谁|看到|看见)/.test(q)){
   const f=bayFacts({kind:'witness',limit:12}).find(e=>knows(id,e));
   if(!f)return '还没有记下亲眼见过的招手。';
   const v=bayDecode(read(id,raw(f.uid)));
   return v?(actor(id)==='hero'?'我记得。':'我在场。')+v.body:'那天的事暂时核对不了。'
  }
  if(/记得|上次|记错|改过|纠正|我喜欢什么|偏好|生日/.test(q)){
   const keys=lookupKeys(q),r=repairs(id,'chat').find(v=>keys.some(k=>words(v).includes(k))||/改过|更正|纠正/.test(q));
   if(r)return '按后来核对过的记录，'+(r.stamp?localDate(r.stamp)+'，':'')+'「'+short(words(r),164)+'」。'
  }
  return ''
 }
 function context(id,q){
  // Deliberately omit private shell messages. These are answered locally.
  const keys=lookupKeys(q);
  if(!keys.length)return [];
  const out=[];
  for(const e of bayFacts({limit:36})){
   if(!['witness','circle','construction','shift','agenda'].includes(e.kind)||!knows(id,e))continue;
   const fact=bayDecode(read(id,raw(e.uid)));
   if(!fact||!keys.some(k=>(fact.title+fact.body).includes(k)))continue;
   const role=fact.actors.map(actor).includes(actor(id))?'亲历':fact.witnesses.map(actor).includes(actor(id))?'目击':'公开见闻';
   out.push(localDate(fact.stamp)+' '+role+' '+short(fact.body,82));
   if(out.length===2)break
  }
  return out
 }
 const api={init,raw,read,knows,rows,written,invalidate,revisions,revisionOf,amend,
  correctable,words,talk,transcript,cleanNote,preference,recall:recallLocal,answer,context,known,name,actor,
  homeTruth,nearby,remember,chain,canTell,tell,revision:()=>serial,
  cards:()=>[['memories',15,'潮汐时光轴','回顾与核对往事']]};
 registerPier('memories',api)
})();
