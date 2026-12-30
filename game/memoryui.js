// Only short local handles travel through data-ui. Opening, saving or
// forwarding an entry looks the underlying row up again before every action.
(() => {
 'use strict';
 const m=pierMods.memories,button=(key,label,style)=>btn('memories/'+key,label,style);
 let day='',filter=0,page=0,handles=[],selected='',back=[],draft=null,prior=null;
 const labels=['全部','相遇','对话','足迹','日记'];
 const today=()=>localDate(clock());
 const active=()=>!sheet.hidden&&sheet.dataset.open==='memories';
 const dayValue=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today()&&+new Date(d+'T00:00:00')>0&&localDate(+new Date(d+'T00:00:00'))===d?d:today();
 function reset(){day='';page=filter=0;handles=[];back=[];draft=prior=null;selected=''}
 function dateAt(d,n=0){
  const t=new Date(d+'T00:00:00');return +new Date(t.getFullYear(),t.getMonth(),t.getDate()+n)
 }
 const dates=(stamp,long=false)=>stamp?(long?localDate(stamp)+'　':'')+when(stamp):'未标日期';
 const icon=n=>'<i aria-hidden="true" class="memoryIcon at'+n+'"><img alt="" src="relics.png"></i>';
 const row=uid=>m.read('owner',m.raw(uid));
 const excerpt=(s,n)=>short(s,n)+(s.length>n?'…':'');
 const note=text=>text?'<p class="memoryNote">'+esc(text)+'</p>':'';
 const blank=(title,line)=>'<div class="memoryEmpty">'+icon(0)+'<b>'+esc(title)+'</b><span>'+esc(line)+'</span></div>';
 const band=(n,title,line)=>'<header class="memoryBand">'+icon(n)+'<div><b>'+esc(title)+'</b><small>'+esc(line)+'</small></div></header>';
 const body=html=>'<section class="memoryLeaf">'+html+'</section>';
 function showPage(title,html){
  openPanel(title,body(html),'memories')
 }
 function group(r){
  if(r.kind==='chat')return 2;
  if(['diary','note','travelerDiary','postcard'].includes(r.kind))return 4;
  if(r.kind==='town'||r.kind==='memory'&&r.actor!=='me')return 1;
  if(r.kind==='bay'){
   const e=bayDecode(r);
   if(e?.actors.length>1||e?.witnesses.length)return 1
  }
  return 3
 }
 function heading(r){
  const e=r.kind==='bay'&&bayDecode(r),who=m.name(r.actor);
  if(e){
   const n=({whisper:9,witness:8,relay:11,gift:6,circle:5,notice:10,agenda:1,souvenir:7,dive:7,dream:15})[e.kind];
   return [n??(e.scope==='public'?10:0),e.title]
  }
  if(r.kind==='event'&&/醒来|睡醒|起床/.test(r.body))return [4,'醒来的时候'];
  return ({chat:[3,'和'+who+'的对话'],memory:[7,who+'记得的事'],event:[1,'溟月的足迹'],diary:[2,'溟月的日记'],note:[12,'小本子'],town:[10,'街头闲谈'],postcard:[9,who+'的明信片'],travelerDiary:[2,who+'的手记']})[r.kind]||[0,'海岛印记']
 }
 function chip(r,index){
  const [n,title]=heading(r),s=m.words(r);
  const hidden=r.kind==='chat'||r.kind==='memory'&&s.startsWith('你说过「')||r.kind==='bay'&&bayDecode(r)?.kind==='whisper';
  const caption=hidden?'展开原话与来历':excerpt(s,54);
  return '<button data-ui="memories/open/'+index+'" class="memoryClip">'+icon(n)+'<span><time>'+dates(r.stamp)+(r.corrected?'　已核对':'')+(r.star?'　★':'')+'</time><b>'+esc(title)+'</b><small>'+esc(caption)+'</small></span><strong>›</strong></button>'
 }
 function browse(d=today(),i=0,k=0,msg=''){
  day=dayValue(d);page=Math.max(0,i|0);filter=labels[k]?k:0;selected='';back=[];draft=null;prior=null;
  const since=dateAt(day),until=dateAt(day,1),list=[];
  const spec={byDate:true,since,until};
  if(!filter)list.push(...m.rows({...spec,offset:page*10,limit:11}));
  else{
   const seen=new Set();
   for(let off=0;list.length<page*10+11;off+=80){
    const part=m.rows({...spec,offset:off,limit:80});
    if(!part.length||seen.has(part[0].uid))break;
    seen.add(part[0].uid);list.push(...part.filter(r=>group(r)===filter));if(part.length<80)break
   }
   list.splice(0,page*10)
  }
  handles=list.slice(0,10).map(r=>r.uid);
  const wd='日一二三四五六'[new Date(since).getDay()];
  showPage('潮汐时光轴',band(1,day+' · 周'+wd,'翻回这一天，看看谁和你在一起。')+
   '<div class="memoryDates">'+button('date/'+localDate(dateAt(day,-1)),'前一天')+
   '<input id="memoryDate" aria-label="选择日期" type="date" max="'+today()+'" value="'+day+'">'+
   (day===today()?button('date/'+today(),'今天'):button('date/'+localDate(until),'后一天'))+'</div>'+
   '<nav class="memoryTabs">'+labels.map((v,j)=>button('group/'+j,v,filter===j?'picked':'option')).join('')+'</nav>'+
   '<div class="row">'+button('shell','写贝壳信','major')+button('scene','记下眼前')+button('sent','捎话记录')+'</div>'+
   note(msg)+'<div class="memoryDays">'+(list.length?list.slice(0,10).map(chip).join(''):blank('这一页还空着','可以试试另一天，或把眼前的小事记下来。'))+'</div>'+
   '<div class="row">'+(page?button('page/'+(page-1),'较新'):'')+(list.length>10?button('page/'+(page+1),'更早'):'')+
   (day!==today()?button('date/'+today(),'回到今天'):'')+'</div>'+

   '<div class="row">'+btn('archive/chat','搜对话')+btn('archive/event','搜足迹')+btn('years/day/'+day,'编年史')+btn('souvenirs','纪念匣')+btn('pier','小镇手账')+'</div>');
  $('memoryDate').onchange=e=>{if(e.target.value)browse(e.target.value)}
 }
 function fullText(r){
  if(r.kind==='chat'){
   const [q,a]=m.talk(r);
   return (q?'<p><small>你</small>'+esc(q)+'</p>':'')+(a?'<p><small>'+esc(m.name(r.actor))+'</small>'+esc(a)+'</p>':'')
  }
  return '<p>'+esc(m.words(r))+'</p>'
 }
 function reach(r){
  const e=bayDecode(r);
  if(!e){
   if(r.kind==='town')return '公开街谈';
   if(r.kind==='chat')return '私下交谈 · 你与'+m.name(r.actor);
   return r.kind==='memory'&&r.actor!=='me'&&m.knows('hero',r)?'亲历 · 溟月和'+m.name(r.actor):'私人记录 · '+m.name(r.actor)
  }
  const group=ids=>[...new Set(ids.map(m.actor).filter(m.known))].map(m.name).join('、');
  const where=maps[e.place]?.name||places[e.place]?.label||'潮汐小镇';
  return [where,e.scope==='public'?'公开见闻':'仅限当事人',e.actors.length?'参与 · '+group(e.actors):'',
   e.witnesses.length?'目击 · '+group(e.witnesses):''].filter(Boolean).join('\n')
 }
 function detail(uid,msg=''){
  const r=row(uid);if(!r)return false;
  selected=r.uid;draft=null;
  const e=bayDecode(r),[n,title]=heading(r);
  let passage='';
  if(e?.kind==='relay'||e?.kind==='whisper'){
   const path=m.chain(uid),source=m.homeTruth(uid);
   passage=source?'<div class="memoryCard"><b>捎话经过</b><p>'+esc(path.map(v=>m.name(v.actors.at(-1))).join(' → '))+'</p>'+
    (path.length>1?'<details><summary>传递的原话</summary><p>'+esc(source.body)+'</p></details>':'')+
    button('send',path.length===1?'当面告诉朋友':'请她接着捎话','major')+'</div>':note('无法核对原始便条，不能继续传递。')
  }
  const old=r.corrected?'<details class="memoryOriginal"><summary>保留的原文 · '+dates(r.originalStamp,true)+'</summary>'+fullText({...r,body:r.originalBody})+'</details>':'';
  const ref=e?.source||r.source||'',source=ref&&ref!==uid&&row(ref);
  const id=m.revisionOf(uid);
  showPage('这件事的来历',band(n,title,dates(r.stamp,true)+(r.corrected?' · 已核对':''))+note(msg)+
   '<article class="memoryCard">'+fullText(r)+'<div class="memoryScope">'+esc(reach(r))+'</div>'+old+'</article>'+passage+
   '<div class="row">'+(m.correctable(r)?button('edit','核对日期和文字'):'')+(id?button('history/0','修改记录'):'')+
   (source?button('source',r.source?'核对原对话':'追到上一条'):'')+'</div>'+
   '<div class="row">'+button('back',back.length?'返回下一条':prior?'回到档案':'回到时光轴','major')+(r.stamp?button('date/'+localDate(r.stamp),'这一天'):'')+'</div>');
  return true
 }
 function open(uid){
  if(!row(uid))return false;
  reset();day=today();return detail(uid)
 }
 function edit(uid,undo=false){
  const r=row(uid);if(!r||!m.correctable(r))return missing();
  const v=m.revisionOf(uid);if(v===null)return missing();
  const original=m.raw(uid),time=r.stamp||clock();
  draft={uid,expected:v,undo,day:localDate(time),time:when(time),stamp:r.stamp};
  const form=undo?'<article class="memoryCard"><small>还原为 · '+dates(original.stamp,true)+'</small>'+fullText(original)+'</article>':
   '<label>发生日期和时间</label><div class="memoryWhen"><input id="correctDate" type="date" aria-label="更正日期" value="'+draft.day+'" max="'+today()+'"><input id="correctTime" type="time" aria-label="更正时间" value="'+draft.time+'"></div>'+
   '<div class="row">'+button('ago/2','前天')+button('ago/1','昨天')+button('ago/0','今天')+'</div>'+
   '<label for="correctText">'+(r.kind==='chat'?'核对后的说法':'核对后的内容')+'</label>'+
   '<textarea id="correctText" rows="4" maxlength="600">'+esc(m.words(r))+'</textarea>';
  showPage(undo?'恢复原始记录':'核对往事',band(undo?13:12,heading(r)[1],dates(r.stamp,true))+
   '<article class="memoryEditor">'+form+'<small id="memoryHint" role="status">'+
   (undo?'保留所有修改记录。':'原文可随时查阅。修改只用于回忆，不改变已发生的交易、约定或公开稿件。')+'</small></article>'+
   '<div class="row">'+button('commit',undo?'确认恢复':'保存核对结果','major')+button('detail','先不改')+'</div>')
 }
 function commit(){
  const d=draft,msg=$('memoryHint');if(!d||d.uid!==selected||!msg)return;
  let stamp=d.stamp,text='';
  if(!d.undo){
   const date=$('correctDate').value,time=$('correctTime').value;text=$('correctText').value.trim();
   if(!text||text.length>600){msg.textContent='请保留 1 至 600 个字。';return}
   if(date!==d.day||time!==d.time){
    stamp=+new Date(date+'T'+time+':00');
    if(!Number.isSafeInteger(stamp)||stamp<=0||stamp>clock()||localDate(stamp)!==date||when(stamp)!==time){msg.textContent='请选择已经发生的日期和时间。';return}
   }
  }
  if(!m.amend(d.uid,d.expected,text,stamp,d.undo)){
   msg.textContent='没有保存。请检查内容是否有变化，或重新打开这条记录。';return
  }
  draft=null;detail(d.uid,d.undo?'已经恢复原始记录。':'已核对。原文和修改记录都保留在这里。')
 }
 function history(i){
  const r=row(selected);if(!r)return missing();
  const edits=m.revisions(selected,i*8);
  showPage('修改记录',band(13,heading(r)[1],'从最近一次修改开始，原始记录始终保留。')+
   edits.slice(0,8).map(e=>'<article class="memoryCard"><small>'+dates(e.time,true)+' · '+(e.undo?'恢复原文':'改为 '+dates(e.stamp,true))+'</small>'+(!e.undo?'<p>'+esc(e.text)+'</p>':'')+'</article>').join('')+
   '<div class="row">'+(i?button('history/'+(i-1),'较新'):'')+(edits.length>8?button('history/'+(i+1),'更早'):'')+(r.corrected?button('undo','恢复原文'):'')+button('detail','回到详情')+'</div>')
 }
 function shell(isScene=false){
  draft={compose:true,isScene};
  const crowd=m.nearby().map(m.name);
  showPage(isScene?'记下眼前':'写贝壳信',band(isScene?8:9,isScene?'朝身边的人挥挥手':'只记下你想说的那一句',locationName())+
   '<article class="memoryEditor">'+(isScene?'<p>'+esc(crowd.length?'在身边 · '+crowd.join('、'):'还没有停在身边的朋友。走近一点再试。')+'</p>':
   '<label for="shellText">想留给以后听的话</label><textarea rows="4" id="shellText" maxlength="96" placeholder="那天在退潮的沙滩上……"></textarea>')+
   '<small role="status" id="memoryHint">'+(isScene?'只记下挥手时仍然在场的人。':'先收在自己手里。你可以等见面时再决定要告诉谁。这封信不登报，也不随日记送去在线服务。')+'</small></article>'+
   '<div class="row">'+button('write',isScene?'挥手留念':'收进贝壳','major')+button('list','返回')+'</div>')
 }
 function write(){
  const d=draft;if(!d?.compose||!$('memoryHint'))return;
  const uid=m.remember($('shellText')?.value,d.isScene);
  if(!uid){$('memoryHint').textContent=d.isScene?'等她和朋友都停在一起再试。':'请输入一句话，等溟月安全停下后再保存。';return}
  if(d.isScene){playPose('wave',2100);for(const id of m.nearby())if(residentKeys.includes(id))emote(id,1)}
  back=[];prior=null;draft=null;day=today();page=filter=0;detail(uid)
 }
 function send(uid,id){
  const r=row(uid),root=m.homeTruth(uid),path=m.chain(uid);
  if(!r||!root||!path.length)return missing();
  const speak=m.name(path.at(-1).actors.at(-1)),list=m.canTell(uid);
  const target=list.includes(id)?id:'';
  draft={uid,to:target,expected:m.revisionOf(root.uid),list};
  showPage('当面捎话',band(11,speak+'手里的贝壳','每次只传给一位在场的朋友。')+
   '<article class="memoryCard"><small>只告诉对方这句话</small><p>'+esc(root.body)+'</p></article>'+
   (target?note('请'+speak+'亲口告诉'+m.name(target)+'。对方以后还可以记起这句话。'):
    list.length?'<div class="row">'+list.map((x,i)=>button('to/'+i,'告诉'+esc(m.name(x)))).join('')+'</div>':
    blank('等合适的时候吧','请走近还没听过这句话的朋友。接力捎话时，上一位收信人也要在身边。'))+
   '<div class="row">'+(target?button('tell','确认当面传话','major'):'')+button('detail','先收好')+'</div>')
 }
 function sent(n=0){
  const a=m.rows({kind:'bay',query:'"kind":"whisper"',offset:10*n,limit:11});
  const b=m.rows({kind:'bay',query:'"kind":"relay"',offset:10*n,limit:11});
  const list=a.slice(0,10).concat(b.slice(0,10)).sort((x,y)=>y.stamp-x.stamp);
  handles=list.map(r=>r.uid);selected='';draft=null;prior={sent:n};back=[];
  showPage('捎话记录',band(9,'从一枚贝壳开始','点开传话记录，能看到它经过了谁。')+
   (list.length?list.map(chip).join(''):blank('尚未写信','留一句话，见面时再传给朋友。'))+
   '<div class="row">'+(n?button('sent/'+(n-1),'较新'):'')+(a.length>10||b.length>10?button('sent/'+(n+1),'更早'):'')+
   button('shell','写贝壳信')+button('list','回到手账')+'</div>')
 }
 function missing(){browse(day,page,filter,'这条记录暂时不可用。')}
 // Date corrections propose a specific source. A sentence by itself cannot
 // change a past event, an appointment, someone's wallet or the calendar.
 function offer(id,q){
  const t=q.replace(/[，。,.！!、~～\s的了那件事]/g,'');
  const dates=['今天','昨天','前天','大前天'];
  const match=t.match(/^(?:(?:你|我)?(?:记错|说错|写错|搞错|更正|纠正)(?:一下)?)?(?:不是(大?前天|昨天|今天)(?:而|应该)?是(大?前天|昨天|今天)|(?:应该)?是?(大?前天|昨天|今天)(?:而非|不是)(大?前天|昨天|今天))$/);
  if(!match)return false;
  const [old,desired]=[match[1]||match[4],match[2]||match[3]];
  if(old===desired)return false;
  const since=dateAt(today(),-dates.indexOf(old)),until=dateAt(localDate(since),1);
  const dayOf=localDate(dateAt(today(),-dates.indexOf(desired)));
  reset();day=localDate(since);
  const list=[];
  for(let i=0;i<6&&list.length<8;i++){
   const batch=m.rows({since,until,byDate:true,offset:i*60,limit:60},id);
   list.push(...batch.filter(r=>m.correctable(r)&&r.kind!=='town'&&
     !(r.kind==='memory'&&r.body.startsWith('你说过「'))&&
     (r.kind!=='bay'||bayDecode(r)?.actors?.includes(m.actor(id)))));
   if(batch.length<60)break
  }
  handles=list.slice(0,8).map(r=>r.uid);
  prior={picking:id,dayOf};
  showPage('一起核对日期',band(12,old+' → '+desired,'待核对的日期是 '+dayOf+'。')+
   note('你指的是哪一件？选好后还可以改，确认前不会保存。')+
   (handles.length?list.slice(0,8).map((r,i)=>chip(r,i).replace('memories/open/','memories/pick/')).join(''):
    blank('没找到合适的记录','可以打开当天的手账，手动选中一条往事。'))+
   '<div class="row">'+button('date/'+day,'查看当天')+btn('chat/'+id,'先不改')+'</div>');
  return true
 }
 function action(k,t){
  const n=Number.isInteger(+t)&&+t>=0&&+t<100000?+t:0;
  if(!k)return browse();
  if(k==='date')return browse(t);
  if(k==='ledger'&&sheet.dataset.open==='ledger'&&ledgerView?.rows[n]){
   const r=ledgerView.rows[n];reset();prior=ledgerView;day=r.stamp?localDate(r.stamp):today();return detail(r.uid)||missing()
  }
  if(!active())return;
  if(k==='list')return browse(day,page,filter);
  if(k==='page')return browse(day,n,filter);
  if(k==='group')return browse(day,0,n);
  if(k==='open')return detail(handles[n])||missing();
  if(k==='pick'&&prior?.picking){
   const r=row(handles[n]),target=prior.dayOf,speaker=prior.picking;
   if(!r||!m.knows(speaker,r)||!m.correctable(r))return missing();
   prior=null;selected=r.uid;edit(selected);
   if($('correctDate'))$('correctDate').value=target;
   return
  }
  if(k==='shell'||k==='scene')return shell(k==='scene');
  if(k==='write')return write();
  if(k==='sent')return sent(n);
  if(!selected||!row(selected))return missing();
  if(k==='back'){
   if(back.length)return detail(back.pop())||missing();
   if(prior?.sent!=null)return sent(prior.sent);
   if(prior)return ledger(prior.kind,prior.actor,prior.page,prior.query,prior.star);
   return browse(day,page,filter)
  }
  if(k==='detail')return detail(selected);
  if(k==='source'){
   const original=row(selected),uid=bayDecode(original)?.source||original?.source;
   if(!uid||!row(uid)||back.includes(uid)||uid===selected||back.length>=24)return;
   back.push(selected);return detail(uid)
  }
  if(k==='edit'||k==='undo')return edit(selected,k==='undo');
  if(k==='ago'&&n<=2&&$('correctDate')){$('correctDate').value=localDate(dateAt(today(),-n));return}
  if(k==='commit')return commit();
  if(k==='history')return history(n);
  if(k==='send')return send(selected);
  if(k==='to'&&draft?.uid===selected&&draft.list?.[n])return send(selected,draft.list[n]);
  if(k==='tell'&&draft?.uid===selected&&draft.to){
   const d=draft;draft=null;
   const uid=m.tell(selected,d.to,d.expected);
   if(!uid)return detail(selected,'传话没有送出。请核对内容和身边的人。');
   return detail(uid,'已当面交给'+m.name(d.to)+'。')
  }
 }
 Object.assign(m,{open,action,reset,offer})
})();
