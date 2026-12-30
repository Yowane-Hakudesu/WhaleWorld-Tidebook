// The WebView stores the archive in SQLite. The browser preview uses the same row format.
let ledgerView=null,archiveSerial=0;
const ledgerSession=Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
function entry(kind,actor,body,stamp=clock(),star=0){
 return {uid:ledgerSession+'-'+(++archiveSerial),kind,actor,body,stamp,star,hidden:0}
}
// Only reference immutable archive rows that match this actor's entire cache.
// Keep the last two replies inline, including when SQLite is unavailable.
const verifiedGuestChats=new WeakMap();
function chatPrefix(actor,live,lines){
 if(!Array.isArray(live)||!Array.isArray(lines)||lines.length<3)return;
 const text=JSON.stringify(lines),cached=verifiedGuestChats.get(live);
 if(cached?.actor===actor&&cached.text===text)return cached.ids;
 const rows=records({kind:'chat',actor,limit:lines.length}).reverse();
 if(rows.length!==lines.length||rows.some((r,i)=>typeof r?.uid!=='string'||!r.uid||r.kind!=='chat'||r.actor!==actor||r.body!==JSON.stringify(lines[i])))return;
 const ids=rows.slice(0,-2).map(r=>r.uid);
 verifiedGuestChats.set(live,{actor,text,ids});return ids
}
function guestSnapshot(raw){
 if(!S.chronicle||!S.isle?.locals?.length)return raw;
 const copy=JSON.parse(raw),data=copy.S;
 let size=raw.length;
 const bySize=data.isle.locals.map(v=>[v,JSON.stringify(v.dialog||[]).length]).sort((a,b)=>b[1]-a[1]);
 for(const [v,bytes] of bySize){
  if(size<535000||bytes<800)break;
  if(v.olderChatIds||v.dialog?.length>8)continue;
  const ids=chatPrefix(visitorId(v),lodger(v.id)?.dialog,v.dialog);
  if(!ids)continue;
  v.olderChatIds=ids;v.dialog=v.dialog.slice(-2);
  size-=bytes-JSON.stringify(v.dialog).length-JSON.stringify(ids).length-18
 }
 const compact=size<raw.length?JSON.stringify(copy):raw;
 if(compact.length<=600000)return compact;
 // callTraveler also put the same reply in the speech bubble.
 for(const v of data.isle.locals){
  if(typeof v.line==='string'&&v.line.length>20&&v.line===v.dialog?.at?.(-1)?.[1]){
   delete v.line;v.inlineReply=true
  }
 }
 const lean=JSON.stringify(copy);
 if(lean.length<=600000)return lean;
 size=lean.length;
 for(const id of Object.keys(people)){
  if(size<535000)break;
  const lines=data.history?.[id];
  if(data.historyIds?.[id]||!Array.isArray(lines)||lines.length>15)continue;
  const ids=chatPrefix(id,S.history[id],lines);
  if(!ids)continue;
  const recent=lines.slice(-2),gain=JSON.stringify(lines).length-JSON.stringify(recent).length-JSON.stringify(ids).length-32;
  if(gain<=0)continue;
  (data.historyIds??={})[id]=ids;data.history[id]=recent;size-=gain
 }
 return size<lean.length?JSON.stringify(copy):lean
}
function olderReplies(actor,ids){
 try{
  const rows=records({kind:'chat',actor,limit:100});
  const byId=new Map(rows.filter(r=>r.kind==='chat'&&r.actor===actor).map(r=>[r.uid,r.body]));
  const earlier=ids.map(id=>JSON.parse(byId.get(id)));
  if(earlier.every(line=>Array.isArray(line)&&line.length===2&&line.every(s=>typeof s==='string')))return earlier
 }catch{}
 // Preserve the links for another load, even if a new message arrives.
 show('部分旧对话暂时读不到，先显示最近几句。',5000)
}
function restoreGuestChats(v){
 if(v.inlineReply===true){
  const answer=v.dialog?.at?.(-1)?.[1];
  if(v.line==null&&typeof answer==='string')v.line=answer;
  delete v.inlineReply
 }
 // historyIds can only exist in a snapshot with lodgers. Process once per wake.
 if(v===S.isle?.locals?.[0]&&S.historyIds){
  for(const id of Object.keys(people)){
   const ids=S.historyIds[id],lines=S.history?.[id];
   if(!Array.isArray(ids)||!Array.isArray(lines))continue;
   const earlier=olderReplies(id,ids);
   if(!earlier)continue;
   S.history[id]=earlier.concat(lines).slice(-15);delete S.historyIds[id]
  }
  if(!Object.keys(S.historyIds).length)delete S.historyIds
 }
 if(!Array.isArray(v.olderChatIds))return;
 const earlier=olderReplies(visitorId(v),v.olderChatIds);
 if(!earlier)return;
 v.dialog=earlier.concat(v.dialog||[]).slice(-8);
 delete v.olderChatIds
}
function storeEntries(rows){
 if(!rows.length)return true;
 try{
  if(native?.chronicleAdd){
   if(!native.chronicleAdd(JSON.stringify(rows)))throw Error();
  }else{
   const all=JSON.parse(localStorage.chronicle||'[]');
   const seen=new Set(all.map(r=>r.uid));
   localStorage.chronicle=JSON.stringify(all.concat(rows.filter(r=>!seen.has(r.uid))))
  }
  pierMods.memories?.written?.(rows);return true
 }catch{show('记录写入失败，请检查本机剩余空间。',6500);return false}
}
function records(spec,strict=false){
 try{
  if(native?.chronicleRead){
   const data=JSON.parse(native.chronicleRead(JSON.stringify(spec)));
   if(!Array.isArray(data))throw Error('Unreadable archive');
   return data
  }
  const rows=JSON.parse(localStorage.chronicle||'[]').reverse().filter(r=>
   (!spec.uid||spec.uid===r.uid)&&(!(spec.timeline||spec.byDate)||r.kind!=='amend')&&(!spec.timeline||(r.kind!=='travelerDiary'&&r.kind!=='postcard'))&&(!spec.kind||r.kind===spec.kind)&&(!spec.actor||r.actor===spec.actor)&&(!spec.star||r.star)&&
   (!spec.active||!r.hidden)&&(!spec.query||r.body.toLowerCase().includes(spec.query.toLowerCase()))&&
   (!spec.since||r.stamp>=spec.since&&r.stamp<spec.until));
  if(spec.byDate)rows.sort((a,b)=>b.stamp-a.stamp);
  if(spec.keys){
   const score=r=>r.star*3+4*spec.keys.filter(k=>r.body.toLowerCase().includes(k)).length;
   rows.sort((a,b)=>score(b)-score(a))
  }
  const start=spec.offset||0;
  return rows.slice(start,start+(spec.limit||13))
 }catch(error){if(strict)throw error;show('历史记录暂时无法读取。');return []}
}
function markRecord(r,star,hidden=false){
 try{
  if(native?.chronicleMark){
   if(!native.chronicleMark(r.uid,star,hidden))throw Error();
  }else{
   const all=JSON.parse(localStorage.chronicle||'[]');
   Object.assign(all.find(x=>x.uid===r.uid),{star,hidden:+hidden});
   localStorage.chronicle=JSON.stringify(all)
  }
  pierMods.memories?.invalidate?.({...r,hidden});return true
 }catch{show('标记未保存，请检查设备空间。');return false}
}
function priority(q){
 if(/^(?:你|还)?(?:记不记得|记得吗|还记得)/.test(q))return 0;
 if(/请记住|一定要记|务必记|要记住|记牢|别忘|不要忘|记好了|^记住|很重要|最重要|永远记|帮我记|记下来/.test(q))return 2;
 return /我叫|我姓|我的名字|我喜欢|我最爱|我讨厌|生日|纪念日|过敏|约好|约定|答应我|以后叫我|下次一起/.test(q)&&!/[吗呢？?]|什么/.test(q)?1:0
}
function chatEntry(id,q,r,stamp){
 return entry('chat',id,JSON.stringify([q,r]),stamp,priority(q))
}
function migrateArchive(){
 if(S.chronicle)return;
 const rows=[];
 for(const id of allPeople)for(const [q,r] of historyOf(id))rows.push(chatEntry(id,q,r,0));
 for(const v of [...S.travel.list,...S.isle.locals])for(const [q,r] of v.dialog||[])rows.push(chatEntry(visitorId(v),q,r,0));
 for(const m of [...S.memories].reverse())rows.push(entry('memory',m.id,m.note,m.at));
 for(const p of [...S.book.pages].reverse())rows.push(entry('diary','me',p.date+'　'+(p.prose||p.lines.map(e=>e.note).join(' '))+p.end,p.at));
 for(const t of [...S.book.talks].reverse())rows.push(townEntry(t));
 const past=new Set();
 for(const e of [...S.book.pages.flatMap(p=>p.lines),...S.book.events]){
  const key=e.at+e.note;
  if(!past.has(key))rows.push(entry('event','me',e.site+' · '+e.note,e.at));
  past.add(key)
 }
 for(const line of [...logs].reverse())if(!rows.some(r=>r.kind==='event'&&r.body.endsWith(line)))rows.push(entry('event','me',line,0));
 rows.sort((a,b)=>a.stamp-b.stamp).forEach((row,i)=>row.uid='legacy-'+i);
 if(storeEntries(rows))S.chronicle=1
}
function townEntry(t){
 return entry('town','street',people[t.a][0]+'　'+t.hello+'\n'+people[t.d][0]+'　'+t.reply,t.at)
}
function lookupKeys(q){
 const clean=q.toLowerCase().replace(/你还记得|记不记得|还记得|记得|知道|告诉过你|是什么|什么|多少|怎么|以前|之前|上次|我的|那个|[\s？?。，！呀嘛吗呢啊]/g,' ');
 const keys=new Set(clean.match(/[a-z0-9]+/g)||[]);
 if(/生辰|生日|几月几号/.test(q))['生日','生辰'].forEach(x=>keys.add(x));
 if(/小猫|猫咪|猫猫/.test(q))['猫咪','小猫','猫猫'].forEach(x=>keys.add(x));
 if(/名字|叫啥|我叫|称呼/.test(q))['我叫','叫我','名字'].forEach(x=>keys.add(x));
 if(/喜欢|爱吃|最爱/.test(q))['喜欢','最爱'].forEach(x=>keys.add(x));
 for(const part of clean.split(' '))for(let i=0;i<part.length-1;i++)keys.add(part.slice(i,i+2));
 return [...keys].slice(0,18)
}
function longContext(actor,q){
 const keys=lookupKeys(q);
 const hits=pierMods.memories.rows({kind:'chat',actor,active:true,keys,limit:10},actor);
 const marked=pierMods.memories.rows({kind:'chat',actor,active:true,star:true,limit:4},actor);
 const out=[],seen=new Set();
 for(const row of [...marked.slice(0,2),...hits,...marked]){
  const [ask,answer]=pierMods.memories.talk(row);
  if(!ask&&!row.star||seen.has(ask||answer)||!row.star&&!keys.some(k=>row.body.toLowerCase().includes(k)))continue;
  seen.add(ask||answer);
  out.push((row.star?'★ ':'')+short(ask,row.star?420:130)+(row.star&&ask?'':' → '+short(answer,90)));
  if(out.length>=6)break
 }
 return out
}
function lifeContext(actor,q){
 const keys=lookupKeys(q);
 if(!keys.length)return [];
 const pick=kind=>pierMods.memories.rows({kind,actor,active:true,keys,limit:5},actor)
  .filter(r=>!r.body.startsWith('你说过「')&&keys.some(k=>r.body.toLowerCase().includes(k)));
 const facts=pick('memory');
 if(actor==='me')facts.push(...pick('event'));
 return [...new Set(facts.map(r=>short(r.body,105)))].slice(0,3)
}
function pastAnswer(id,q){
 if(!/记得|上次说|我叫什|我的.{0,12}(是什么|几月|多少)|还记不记/.test(q))return '';
 const keys=lookupKeys(q);
 const rows=pierMods.memories.rows({kind:'chat',actor:id,active:true,keys,limit:32},id);
 const candidates=rows.map(x=>pierMods.memories.talk(x)[0]).filter(a=>a&&!/[?？]|记得|什么/.test(a));
 const r=candidates.find(a=>keys.some(k=>a.toLowerCase().includes(k)))||
  (/说过什么|让你记|记住了什么/.test(q)?candidates[0]:'');
 return r?'你那时说「'+r+'」。':''
}
function ledgerTitle(id){return people[id]?.[0]||(id.startsWith('wander')?travelName(+id.slice(6)):'街坊')}
const sections={chat:'聊天',memory:'记忆',event:'足迹',diary:'日记',note:'小本子',town:'街谈'};
function ledger(kind='chat',actor='',page=0,query='',star=false){
 const rows=pierMods.memories.rows({kind,actor,offset:page*12,query,star});
 ledgerView={kind,actor,page,query,star,rows};
 const tabs=Object.entries(sections).map(([key,label])=>btn('archive/'+key,label,key===kind?'major':'option')).join('');
 const items=rows.slice(0,12).map((r,i)=>{
  const name=ledgerTitle(r.actor);
  let body=esc(r.body);
  if(kind==='chat'){
   const [q,a]=pierMods.memories.talk(r);
   body=(q?'<p>你　'+esc(q)+'</p>':'')+(a?'<p>'+esc(name)+'　'+esc(a)+'</p>':r.corrected?'<small>当时的回复随原话保存。</small>':'')
  }
  return '<article class="dayCard"><small>'+(r.stamp?localDate(r.stamp)+'　'+when(r.stamp):'旧存档 · 时间未知')+(kind==='memory'?' · '+name:'')+'</small>'+body+
    '<div class="row">'+(kind==='chat'?btn('shelf/star/'+i,r.star?'★ 已标记':'☆ 记住'):'')+btn('memories/ledger/'+i,r.corrected?'已核对 · 看原话':'查看与核对')+'</div>'+'</article>'
 }).join('');
 const back=actor?(actor.startsWith('wander')?btn('travel/bio/'+actor.slice(6),'回到生平'):btn('chat/'+actor,'回到聊天')):'';
 openPanel((actor?ledgerTitle(actor)+' · ':'')+'时光档案','<div class="row">'+tabs+btn('memories','按日回顾')+'</div><form id="ledgerSearch"><input maxlength="80" placeholder="查找原话或小事" value="'+esc(query)+'"><button>搜索</button></form><div class="row">'+back+
 (kind==='chat'?btn('shelf/only',star?'全部对话':'★ 重点'):'')+(page?btn('shelf/prev','上一页'):'')+(rows.length>12?btn('shelf/next','下一页'):'')+'</div>'+ (items||'<p class="paper">这一页还没有记录。</p>'),'ledger');
 $('ledgerSearch').onsubmit=e=>{e.preventDefault();ledger(kind,actor,0,e.target.elements[0].value.trim(),star)}
}
function shelfAction(k,t){
 const {kind,actor,page,query,star,rows}=ledgerView;
 const row=rows[+t];
 if(row&&k==='star')markRecord(row,row.star?0:2);

 ledger(kind,actor,k==='only'?0:Math.max(0,page+(k==='next'?1:k==='prev'?-1:0)),query,k==='only'?!star:star)
}
function tripIntent(q,goKeys){
 const phrase=q.trim().replace(/[！!。~～吧呀啦啊\s]+$/g,'');
 if(/[吗么呢？?]|何时|什么|多久|几时|几点|哪里|为何|为啥|怎么|会不会|是不是|能不能|要不要|可不可以|别|不|没|如果|等会|以后|昨天|明天|说|记住|梦到|想起|[，,。]/.test(phrase))return '';
 const action=phrase.replace(/^(溟月|小鱼)?(请你|麻烦你|请)?(我们|咱们|你)?(现在|快点|快|一起|直接)?/,'');
 for(const [label,id] of goKeys){
  const verbs=['去','去趟','去一下','带我去','带我到','走去','我们去','出发去','找','去找','去看看','到'];
  if(verbs.some(v=>action===v+label))return id
 }
 return Object.entries({'睡觉':'bed','上床':'bed','上床睡觉':'bed','回家睡觉':'bed','回家睡':'bed','去睡':'bed','去睡觉':'bed','泡温泉':'bath','去泡温泉':'bath','泡汤':'bath','回家':'home','捡贝壳':'sea','去捡贝壳':'sea','钓鱼':'spot','挂风铃':'window'}).find(([k])=>k===action)?.[1]||''
}
