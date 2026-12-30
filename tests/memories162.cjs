'use strict';
const fixture=require('./baytest.cjs');
const setup=ev=>ev(()=>{
 cancel();closePanel();prefs.sound=false;
 window.Mem=pierMods.memories;
 S.travel.next=S.nextInvite=clock()+86400000;nextStroll=nextPair=now+900000;
 for(const o of walkers)o.nextWalk=now+100000;
 window.bookBtn=k=>pressUi('memories/'+k);
 window.shelfAt=(id)=>{
  landAt(id);const o=places[id];
  if(o.walk){step(15);landAt(id)}
  o.greetUntil=now+180000;check(Mem.nearby().includes(id),'not nearby '+id+' '+Mem.nearby())
 };
 window.dec=(n,h=9)=>+new Date(2026,11,n,h,32,15,333);
 window.stampRow=(uid)=>Mem.read('owner',Mem.raw(uid));
 step();render()
});
async function amend({ev,shot,reload,page}){
 await setup(ev);
 await ev(()=>{
  window.previousCash=cash;
  const r=chatEntry('me','我喜欢咸杏子','小杏子。',dec(29,9));window.savedUid=r.uid;
  sessionStorage.picked=r.uid;
  const later=chatEntry('momo','我喜欢咸杏子','同一刻同一句。',dec(29,9));
  window.otherUid=later.uid;
  const data=[r,later];
  for(let i=0;i<180;i++)data.push(entry('event','me','漫步过街角 '+i,dec(28,7)+i));
  check(storeEntries(data),'write original');
  S.facts.me='咸杏子';S.history.me=[['我喜欢咸杏子','小杏子。']];
  keep('me','你说过「我喜欢咸杏子」');
  S.book.pins.unshift({...S.memories[0]});
  dispatch('pier');pressUi('memories');bookBtn('group/2');widthOK();
  check(!sheet.innerText.includes('咸杏子'),'conversation preview privacy')
 });
 await page.locator('[data-ui="memories/open/1"]').tap();
 await ev(()=>{
  check(sheet.innerText.includes('小杏子。')&&sheet.innerText.includes('私下交谈'),'exact chat');
  bookBtn('edit');bookBtn('ago/2');$('correctText').value='我喜欢白桃冰';widthOK()
 });
 await shot('mem-check');
 await ev(()=>{
  bookBtn('commit');const r=stampRow(savedUid);
  check(r.corrected&&r.uid===savedUid&&r.originalStamp===dec(29,9)&&localDate(r.stamp)==='2026-12-27','corrected time');
  check(!Mem.amend(savedUid,'','陈旧页面不应覆盖',r.stamp),'stale attempt');
  check(Mem.raw(savedUid).body.includes('咸杏子')&&Mem.raw(savedUid).stamp===dec(29,9),'untouched source');
  check(!Mem.rows({byDate:true,since:+new Date(2026,11,29),until:+new Date(2026,11,30)}).some(x=>x.uid===savedUid),'left old date');
  const peer=stampRow(otherUid);check(!peer.corrected&&peer.body.includes('咸杏子'),'same time, other author');
  check(!Mem.read('momo',Mem.raw(savedUid))&&!Mem.read('wander42',r),'guard chat');
  check(Mem.rows({byDate:true,since:+new Date(2026,11,27),until:+new Date(2026,11,28)})[0].uid===savedUid,'entered new date');
  check(Mem.rows({kind:'chat',actor:'me',query:'白桃'}).length===1&&!Mem.rows({kind:'chat',actor:'me',query:'杏子'}).length,'corrected search');
  check(!records({byDate:true,limit:100}).some(v=>v.kind==='amend'),'no raw patch on date');
  check(longContext('me','我喜欢什么').join().includes('白桃')&&pastAnswer('me','还记得我喜欢什么').includes('白桃'),'archive reply');
  const model=JSON.stringify([recall('me'),bestMemory('me','喜欢'),Mem.transcript('me',historyOf('me')),Mem.preference('me')]);
  check(!model.includes('杏子')&&model.includes('白桃'),'secondary caches '+model);
  check(cash===previousCash,'no spending');
  bookBtn('date/2026-12-27');widthOK()
 });
 await shot('mem-date');
 await reload();await setup(ev);
 await ev(()=>{
  const id=sessionStorage.picked,m=Mem;
  check(stampRow(id).body.includes('白桃'),'reload');
  chat('me');say('me','你还记得我喜欢什么吗？');check(replyInfo.me.source==='潮汐时光轴'&&$('line').textContent.includes('白桃'),'local answer');
  m.open(id);bookBtn('history/0');check(sheet.innerText.includes('我喜欢白桃冰'),'revision log');widthOK()
 });
 await shot('mem-history');
 await ev(()=>{
  const id=sessionStorage.picked;
  bookBtn('undo');bookBtn('commit');
  check(!stampRow(id).corrected&&stampRow(id).body.includes('咸杏子'),'restored original');
  check(Mem.revisions(id).length===2&&Mem.preference('me')==='咸杏子','both revisions kept');
  dispatch('memories/date/2026-12-28');
  for(let i=1;i<18;i++)bookBtn('page/'+i);
  check(sheet.innerText.includes('漫步过街角 0'),'18 pages');
  bookBtn('open/9');check(sheet.innerText.includes('漫步过街角 0'),'exact across page');
  bookBtn('edit');$('correctText').value='海港路的晚风 <img src=x onerror="alert()">';$('correctDate').value='2027-05-02';bookBtn('commit');
  check($('memoryHint')?.textContent.includes('已经发生'),'future refused');
  bookBtn('ago/2');bookBtn('commit');
  check(!sheet.querySelector('img[src="x"]')&&sheet.innerText.includes('<img'),'no interpreted markup');
  ledger('event','',0,'海港路');check(ledgerView.rows.length===1,'ledger overlay');
  bookBtn('ledger/0');bookBtn('back');check(sheet.dataset.open==='ledger'&&ledgerView.query==='海港路','exact back');
  const hidden=Mem.raw(id);
  check(markRecord(hidden,0,true),'hide source');
  check(!Mem.read('owner',hidden)&&!Mem.open(id)&&Mem.revisions(id).length===0,'hidden source');
  check(!Mem.amend(id,Mem.revisionOf(id),'不能还原',dec(28)),'no stale write')
 })
}
async function relay({ev,reload,shot}){
 await setup(ev);
 await ev(()=>{
  shelfAt('momo');dispatch('memories');bookBtn('shell');
  $('shellText').value='港口的蓝螺号等风来了再吹。';bookBtn('write');
  const r=bayFacts({kind:'whisper'})[0];sessionStorage.root=r.uid;
  check(r.scope==='private'&&!r.witnesses.length&&Mem.knows('me',r)&&!Mem.knows('momo',r),'receiver before');
  check(!Mem.canTell(r.uid).includes('yuki'),'no distant recipient');
  bookBtn('send');const ix=Mem.canTell(r.uid).indexOf('momo');bookBtn('to/'+ix);widthOK()
 });
 await shot('mem-confirm');
 await ev(()=>{
  const root=sessionStorage.root;
  const old=hero.x;hero.x=1;bookBtn('tell');hero.x=old;
  check(!Mem.knows('momo',Mem.raw(root))&&!bayFacts({kind:'relay'}).length,'receiving range on confirmation');
  bookBtn('send');bookBtn('to/'+Mem.canTell(root).indexOf('momo'));bookBtn('tell');
  const r=bayFacts({kind:'relay'})[0];sessionStorage.relay=r.uid;
  check(Mem.knows('momo',Mem.raw(root))&&!Mem.knows('yuki',Mem.raw(root))&&!Mem.tell(root,'momo',''),'consent, no duplicate');
  check(!Mem.context('momo','蓝螺号').join().includes('蓝螺号'),'private relay not a model hint');
  check(!bayFacts({scope:'public'}).some(x=>x.uid===r.uid||x.uid===root),'not printed');
  bookBtn('source');check(sheet.innerText.includes('蓝螺号'),'original link');bookBtn('back');
  check(sheet.innerText.includes('溟月 → 沫沫'),'first hand');
  chat('momo');say('momo','贝壳里的话是什么？');check($('line').textContent.includes('蓝螺号'),'heard at handoff');
  chat('yuki');say('yuki','贝壳里的话是什么？');check(!$('line').textContent.includes('蓝螺号'),'did not hear');
  dispatch('memories');bookBtn('scene');bookBtn('write');
  const sight=bayFacts({kind:'witness'})[0];
  check(sight.witnesses.includes('momo')&&Mem.knows('momo',sight)&&!Mem.knows('yuki',sight),'witness geometry')
 });
 await shot('mem-witness');
 await reload();await setup(ev);
 await ev(()=>{
  const root=sessionStorage.root,p=sessionStorage.relay;
  check(Mem.knows('momo',Mem.raw(root)),'heard after restart');
  shelfAt('momo');
  // Put a second listener in the same empty, talkable street square.
  const q=places.lulu;
  const pt=around(town,hero.x,hero.y).find(([x,y])=>free(town,x,y)&&talkTile(q,x,y));
  check(pt,'space');q.indoors=false;q.walk=null;q.cx=q.x=pt[0];q.fy=q.y=pt[1];q.greetUntil=now+6e4;
  check(Mem.canTell(p).includes('lulu'),'relay candidate');
  const next=Mem.tell(p,'lulu','');check(next&&Mem.chain(next).length===3&&Mem.knows('lulu',Mem.raw(root)),'second hop');
  check(Mem.answer('lulu','谁告诉你的？').includes('沫沫'),'actual speaker');
  check(!Mem.knows('wander10',Mem.raw(root))&&!Mem.canTell(next).includes('momo'),'no forward loop');
  check(Mem.amend(root,'','在潮池里数星星。',clock()-1500),'corrected original');
  check(Mem.answer('lulu','谁告诉你的？').includes('星星'),'source correction');
  check(markRecord(Mem.raw(p),0,true)&&!Mem.knows('lulu',Mem.raw(root))&&!Mem.chain(next).length,'broken chain');
  check(!Mem.answer('lulu','贝壳里的话').includes('星星'),'hidden means no stale word')
 })
}
async function isolation({ev,page,reload,shot}){
 await page.addInitScript(()=>{
  window.sent=[];window.whalePC={on(){},command(){},notice(){}};
  window.Harbor={save:s=>localStorage.probe=s,load:()=>localStorage.probe||localStorage['whale.town1']||'null',motion(){},notificationsOn:()=>false,hasAI:()=>!!window.mocked,
   ask:(id,s)=>sent.push({id,...JSON.parse(s)})};
 });
 await reload();await setup(ev);
 await ev(()=>{
  shelfAt('momo');
  const root=Mem.remember('只说给沫沫听的砂糖色海鸥');
  check(Mem.tell(root,'momo',''),'recipient');
  keep('yuki','田野里跳舞的燕子');keep('me','小屋里的午后月光');
  chat('momo');say('momo','你听到贝壳里的话了吗？');
  check($('line').innerText.includes('砂糖色海鸥'),'local delivery');
  check(!JSON.stringify(S.history).includes('砂糖色海鸥'),'local read never re-archived');
  chat('me');say('me','我喜欢烤梨塔');const r=records({kind:'chat',actor:'me'})[0];
  check(r&&Mem.raw('quote:'+r.uid)?.body.includes('烤梨塔'),'explicit source');
  S.book.pins.unshift({...S.memories.find(v=>v.source===r.uid)});
  check(Mem.amend(r.uid,'','我喜欢蜜桃奶酥',dec(28)),'correction');
  check(!Mem.rows({kind:'memory',actor:'me',query:'烤梨塔'}).length&&Mem.rows({kind:'memory',actor:'me',query:'蜜桃奶酥'}).length===1,'derived quote follows only matching source');
  check(Mem.open('quote:'+r.uid)&&sheet.innerText.includes('核对原对话'),'quote source navigation');
  bookBtn('source');check(sheet.innerText.includes('和溟月的对话'),'back to chat');
  const pub=bayEvent({kind:'shift',title:'今天交班',body:'公开报纸上的排班',actors:['hero'],scope:'public'});
  check(Mem.amend(pub,'','只在自己手账上写的夹注',clock()-1000),'public amendment');
  check(!Mem.read('momo',Mem.raw(pub)).corrected&&Mem.read('hero',Mem.raw(pub)).corrected,'public annotations');
  window.mocked=true;chat('momo');say('momo','砂糖色是什么颜色？');
  const x=JSON.stringify(sent.at(-1));check(sent.at(-1)?.id==='momo'&&!/海鸥|午后月光|跳舞的燕子|夹注|烤梨|蜜桃奶酥/.test(x),'other role '+x);
  chat('me');say('me','想听一听你会喜欢的点心');
  const y=JSON.stringify(sent.at(-1));check(sent.at(-1)?.id==='me'&&y.includes('蜜桃奶酥')&&!/海鸥|烤梨塔|跳舞的燕子/.test(y),'hero '+y);
  check(sent.length===2,'local-only lookup quota');
 });
 await reload();await setup(ev);
 await ev(()=>{
  window.mocked=true;
  const id=sessionStorage.id=entry('event','me','我们在灯塔下数潮声。',dec(28)).uid;
  check(storeEntries([{...entry('event','me','我们在灯塔下数潮声。',dec(28)),uid:id}]),'yesterday');
  chat('me');say('me','你记错了，是前天，不是昨天。');widthOK();
  check(sheet.innerText.includes('昨天 → 前天')&&!sent.length&&!stampRow(id).corrected,'proposal not a write');
 });
 await shot('mem-suggest');
 await ev(()=>{
  const el=[...sheet.querySelectorAll('.memoryClip')].find(b=>b.innerText.includes('数潮声'));check(el,'specific source');el.click();
  check($('correctDate').value==='2026-12-27','edit candidate');
  bookBtn('commit');check(localDate(stampRow(sessionStorage.id).stamp)==='2026-12-27','confirmed');
  bookBtn('date/2026-12-27');widthOK()
 });
 await shot('mem-pc');
 await ev(()=>{
  const malformed=entry('chat','me','[]'),broken=entry('bay','me','{"kind":4}'),bad=entry('amend',sessionStorage.id,'{}');
  check(storeEntries([malformed,broken,bad]),'inject damaged test rows');
  check(!Mem.read('owner',malformed)&&!Mem.read('owner',broken)&&!Mem.amend(malformed.uid,'','猜',clock()),'unsupported');
  check(stampRow(sessionStorage.id).corrected,'invalid amendment does not cancel previous');
  ledger('chat','me');longContext('me','记得吗');pastAnswer('me','还记得吗');
  const old=window.Harbor.chronicleRead;
  window.Harbor.chronicleRead=()=>'{bad';Mem.invalidate();
  let strict=false;try{records({kind:'chat'},true)}catch{strict=true}
  check(strict&&!Mem.read('owner',Mem.raw(sessionStorage.id))&&!Mem.rows({kind:'event'}).length,'strict, fail closed');
  window.Harbor.chronicleRead=old;Mem.invalidate();
  check(stampRow(sessionStorage.id).corrected,'recovered');
  window.Harbor.chronicleAdd=()=>false;check(!Mem.amend(sessionStorage.id,Mem.revisionOf(sessionStorage.id),'不能吞掉原文',dec(28)),'reject failure');
  check(stampRow(sessionStorage.id).body.includes('数潮声'),'write failure preserves existing')
 })
}
(async()=>{await fixture(amend,{viewport:{width:320,height:706}});console.log('PASS amend');await fixture(relay);console.log('PASS relay');await fixture(isolation,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false});console.log('PASS correction proposal, malformed archive and mock request scopes')})().catch(e=>{console.error(e);process.exitCode=1})
