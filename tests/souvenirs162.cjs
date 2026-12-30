// Isolated game context. No player profile, network, live AI or video.
const bay=require('./baytest.cjs');
async function prepare(ev){
 await ev(()=>{
  cancel();closePanel();prefs.sound=false;dispatch('sky/0');
  S.travel.next=S.nextInvite=clock()+86400000;nextStroll=now+86400000;
  window.sv=pierMods.souvenirs;
  window.openBox=(sub='box')=>dispatch('souvenirs/'+sub);
  window.sBtn=path=>sheet.querySelector('[data-ui="souvenirs/'+path+'"]');
  window.tap=path=>{const b=sBtn(path);check(b,'button '+path);b.click()};
  window.firstBtn=prefix=>{const b=sheet.querySelector('[data-ui^="souvenirs/'+prefix+'"]');check(b,'first '+prefix);b.click()};
  window.inventory=()=>S.souvenirs.box;
  window.fact=uid=>bayFacts({uid,limit:1})[0];
  window.requestShell=()=>{openBox('seek');tap('walk/sea');walkAll();tap('pick/sea')};
  window.getClose=id=>{
   const o=places[id];landAt(id);
   if(o.walk){step(25);landAt(id)}
   o.greetUntil=now+60000
  };
  check(sv&&S.souvenirs,'registered keepsake module')
 })
}


async function pickup({ev,reload,shot}){
 await prepare(ev);
 await ev(()=>{
  dispatch('bag');check(sBtn('box')&&sBtn('visits'),'bag entrances');tap('box');
  check(!inventory().length&&!S.souvenirs.autoGift,'empty by default');widthOK();
  landAt('sea');activity('sea');step(115);activity('sea');step(115);
  check(shells===2&&!inventory().length,'normal stack unchanged');landAt('fountain');
  requestShell();check(shells===2&&inventory().length===1,'one new unit reserved separately');
  const v=inventory()[0],event=fact(v.uid),summary=sv.entries()[0];
  check(event.tag==='found'&&event.actors.length===1&&event.scope==='private'&&event.site.x===hero.x&&event.site.y===hero.y,'private site proof');
  check(summary.id===v.id&&summary.name==='贝壳'&&summary.icon.includes('data-goods="shell"')&&summary.uid===v.uid,'capsule export');
  check(sv.answer('me','这枚贝壳是从哪里来的？').includes('亲手'),'local source answer');
  check(!sv.answer('momo','这枚贝壳是从哪里来的？').includes('亲手'),'not there, no source');
  dispatch('souvenirs/pick/sea');check(inventory().length===1&&shells===2,'old click cannot repeat');
  widthOK()
 });
 await shot('pick390');
 await ev(()=>{
  const v=inventory()[0];openBox('box');tap('seek');tap('walk/sea');walkAll();tap('pick/sea');
  check(inventory().length===1&&shells===2,'actual cooldown');
  landAt('window');activity('window');check(wind&&shells===1&&inventory()[0]===v,'ordinary recipe cannot consume special unit');
  step(300);landAt('sea');step(22);check(!$('souvenirHint').hidden,'returned to exact location');
  $('souvenirHint').click();check(sheet.innerText.includes('亲手')&&sheet.innerText.includes('正在这里'),'live revisit from chip');
  closePanel();step(150);check($('souvenirHint').hidden,'no repeated prompt');
  openBox('box');widthOK()
 });
 await shot('box390');
 await reload();await prepare(ev);
 await ev(()=>{
  const v=inventory()[0];check(v.id===1&&shells===1&&fact(v.uid),'reloaded coherent inventory');
  openBox();tap('open/1');tap('unpin/1');check(inventory().length===1&&shells===1,'confirm before merging');
  tap('return/1');check(!inventory().length&&shells===2,'one special returned');
  dispatch('souvenirs/return/1');check(shells===2,'no duplicate');
  openBox('visits');check(sheet.innerText.includes('亲手拾取')&&sheet.innerText.includes('归回背包'),'original and consumption trace');
  check(!sv.answer('me','贝壳币有多少？'),'money question ignored');widthOK()
 });
 await shot('visits390')
}


async function capsule({ev,reload,shot}){
 await prepare(ev);
 await ev(()=>{
  shells=2;landAt('sea');openBox('pack');tap('choose/shell');tap('mark/shell');
  const first=inventory()[0];
  check(first.id===1&&shells===1&&fact(first.uid).tag==='marked','ordinary unit selected honestly');
  check(sv.answer('me','这枚贝壳是从哪里来的？').includes('没有留下记录'),'no invented origin');
  requestShell();const second=inventory()[0];
  check(second.id===2&&shells===1&&inventory().length===2,'same stack, different individuals');
  const [a,b]=sv.entries();check(a.name===b.name&&a.label!==b.label&&a.uid!==b.uid,'two unique labels and sources');
  a.id=80;a.actors.push('momo');check(second.id===2&&sv.entries()[0].actors.length===1,'detached exports');
  check(!sv.seal(2,'')&&!sv.seal(2,'bad/key'),'reject empty and malformed token');
  check(sv.seal(2,'demo:1')&&sv.seal(2,'demo:1'),'idempotent seal');
  check(!sv.seal(2,'demo:2')&&!sv.seal(1,'demo:1')&&!sv.release(2,'demo:3'),'exclusive lock');
  check(sv.entries().length===1&&sv.entries()[0].id===1,'locked item not selectable');
  sv.inspect(2);dispatch('souvenirs/return/2');check(!sBtn('unpin/2')&&shells===1&&inventory().length===2,'cannot spend while sealed');
  check(!sv.answer('me','第2枚贝壳从哪来的？').includes('亲手'),'sealed contents protected');
  openBox();widthOK()
 });
 await shot('sealed320');await reload();await prepare(ev);
 await ev(()=>{
  check(sv.entries().length===1&&inventory()[0].lock==='demo:1','lock survives re-open');
  check(sv.release(2,'demo:1')&&sv.release(2,'demo:1')&&sv.entries().length===2,'release once');
  check(!sv.seal(2,'demo:1')&&sv.seal(2,'demo:2')&&!sv.release(2,'demo:1'),'no token replay');
  check(sv.release(2,'demo:2')&&shells===1,'no duplication when opened again');openBox();
  check(sv.answer('me','第2枚贝壳从哪来的？').includes('亲手'),'origin available after release');
  check(sv.answer('me','第1枚贝壳从哪来的？').includes('没有留下记录'),'stack origin remains unknown');widthOK();
  const ordinary=shells;dispatch('souvenirs/mark/shell');check(shells===ordinary,'unshown actions rejected')
 });
 await shot('objects320')
}


async function friends({ev,shot}){
 await prepare(ev);
 await ev(()=>{
  shells=2;getClose('lulu');openBox('pack');tap('choose/shell');
  check(sBtn('mark/shell/lulu'),'physical neighbor offered');tap('mark/shell/lulu');
  const v=inventory()[0];check(shells===1&&fact(v.uid).actors.includes('lulu'),'co-presence witnessed');
  check(sv.answer('lulu','还记得这枚贝壳吗？').includes('系上纪念绳'),'witness answer');
  check(!sv.answer('momo','还记得这枚贝壳吗？').includes('系上纪念绳'),'other actor excluded');
  openBox('visits');tap('wave/lulu');check(sheet.innerText.includes('互相挥了挥手'),'meeting trace');
  const count=S.souvenirs.traces.length;openBox('visits');tap('wave/lulu');
  check(count===S.souvenirs.traces.length,'meeting cooldown');openBox('nearby');widthOK()
 });
 await shot('together390');
 await ev(()=>{
  const v=inventory()[0];sv.inspect(v.id);tap('offer/1');tap('gift/1/lulu');
  const motion=[hero.x,hero.y];hero.x=places.sea.gx;hero.y=places.sea.gy;
  tap('give/1/lulu');check(inventory().length===1&&shells===1,'person moved before acceptance');
  [hero.x,hero.y]=motion;getClose('momo');sv.inspect(v.id);tap('offer/1');tap('gift/1/momo');
  const before=S.bond.momo||0;tap('give/1/momo');check(!inventory().length&&shells===1&&gift&&S.bond.momo>before,'one special handed over');
  const after=S.bond.momo;dispatch('souvenirs/give/1/momo');check(shells===1&&S.bond.momo===after,'no repeated gift');
  check(sv.answer('momo','这枚贝壳是不是送给你？').includes('交给沫沫'),'recipient knows handoff');
  check(!sv.answer('momo','这枚贝壳从哪来的？').includes('露露'),'origin privacy survives transfer');
  check(!sv.answer('lulu','这枚贝壳送给你吗？').includes('沫沫'),'former witness cannot infer subsequent recipient');widthOK()
 });
 await shot('given390')
}


async function giftSources({ev,reload,shot}){
 await prepare(ev);
 await ev(()=>{
  const gift=(id,place)=>{
   const source=bayEvent({kind:'wish',title:'真实回礼测试',body:'手账里留下一份心愿回礼。',place,actors:['hero'],key:'long-'+id});
   S.ripples.gifts[id]={at:clock(),taken:0,place,source};
   dispatch('ripples/gift');pressUi('ripples/take/'+id);return source
  };
  const plain=gift('oven','bake');
  check(cake===1&&!inventory().length&&!!fact(plain),'default goes to ordinary inventory');
  openBox();tap('autoon');const uid=gift('shells','sea');
  check(!S.souvenirs.autoGift&&inventory().length===1&&shells===0,'one reward reserved after opt-in');
  const v=inventory()[0];check(fact(v.uid).source===uid&&fact(v.uid).tag==='wish'&&sheet.innerText.includes('纪念匣'),'gift provenance');
  dispatch('ripples/take/shells');check(inventory().length===1&&!shells,'cannot reclaim gift twice');
  newPilgrims(true);const g=S.travel.list.at(-1);check(admit(g),'admit traveler');
  window.traveler=g;const s=startDayRoute(g,clock());
  g.outing={kind:'return',place:2,progress:0,start:clock(),room:map.id};
  s.room=map.id;s.x=hero.x;s.y=hero.y;s.steps=[];s.nextRoom='';
  openBox();tap('autoon');acceptGift(g);
  check(!stock('glass')&&inventory().length===2&&!S.souvenirs.autoGift,'one traveler gift moved');
  const a=inventory()[0],receipt=fact(a.uid);
  check(receipt.actors.includes(visitorId(g))&&receipt.body.includes('青礁码头')&&receipt.body.includes(locationName()),'origin and actual delivery locations distinct');
  check(sv.answer(visitorId(g),'第2枚海玻璃的纪念物来自哪里？').includes('青礁码头'),'traveler can remember their gift');
  check(!sv.answer('momo','第2枚海玻璃的纪念物来自哪里？').includes('青礁码头'),'outsider cannot know');
  openBox();widthOK()
 });
 await shot('gifts390');await reload();await prepare(ev);
 await ev(()=>{
  check(cake===1&&!stock('glass')&&inventory().length===2&&!S.souvenirs.autoGift,'gift state after reload');
  sv.inspect(2);widthOK()
 })
}


async function tide({ev,shot}){
 await prepare(ev);
 await ev(()=>{
  const x=tideFinds()[0];check(x&&ebb(),'low tide');openBox('seek');widthOK();
  const i=shoreCache.indexOf(x),key=i+'/'+lastShore;tap('walk/'+key);walkAll();
  check(!!sBtn('tide/'+key),'arrive before pickup');utc+=11*60000;
  tap('tide/'+key);check(!inventory().length&&!stock(x.k),'high water cancels receipt');utc+=9*60000;
  const y=tideFinds()[0],j=shoreCache.indexOf(y),id=j+'/'+lastShore;openBox('seek');tap('walk/'+id);walkAll();tap('tide/'+id);
  check(inventory().length===1&&inventory()[0].item===y.k&&stock(y.k)===0,'one collectible from actual low tide');
  check(S.album[y.k]&&S.shore.taken.includes(j)&&!tideFinds().includes(y),'original atlas and taken flag');
  dispatch('souvenirs/tide/'+id);check(inventory().length===1,'duplicate rejected');widthOK();
  landAt('fountain');step(50);sv.inspect(1);firstBtn('go/');walkAll();
  check(sheet.innerText.includes('已到旧地')&&Math.hypot(hero.x-y.x,hero.y-y.y)<=1.5,'route back to true place')
 });
 await shot('tide390')
}


async function history({ev,shot}){
 await prepare(ev);
 await ev(()=>{
  const previous=pierMods.memories;
  getClose('momo');
  keep('momo','一起听到了清亮的潮声。');
  check(S.memories[0].site,'old site captured');
  const copy=structuredClone(S.memories[0]);copy.at-=3;copy.note='一条没有原文支持的记忆';
  S.memories.splice(1,0,copy);openBox('visits');
  check(sheet.innerText.includes('沫沫的旧事')&&!sheet.innerText.includes('没有原文'),'exact legacy match only');
  check(sv.answer('me','还记得这里发生什么吗？').includes('清亮的潮声'),'local scene evidence');
  check(!sv.answer('lulu','还记得这里发生什么吗？').includes('清亮的潮声'),'third party exclusion');
  landAt('sea');requestShell();const v=inventory()[0];
  const raw=records({uid:v.uid,limit:1})[0];
  const corrected='记事簿修正后的一枚贝壳。';
  pierMods.memories={...previous,
   knows:(person,f)=>person==='hero'&&f.uid===v.uid,
   read:(person,r)=>person==='hero'&&r.uid===v.uid?{...r,corrected:true,originalBody:r.body,body:JSON.stringify({...JSON.parse(r.body),body:corrected})}:null
  };
  sv.inspect(v.id);check(sheet.innerText.includes(corrected)&&!sheet.innerText.includes('亲手捡起'),'corrected proof only');
  check(sv.answer('me','第1枚贝壳从哪来的？').includes(corrected),'corrected answer');
  check(!sv.answer('momo','第1枚贝壳从哪来的？').includes(corrected),'permission before answering');
  say('me','这枚贝壳从哪来的？');check(replyInfo.me.source==='故地册','local chat path');
  pierMods.memories.read=()=>null;
  check(!sv.answer('me','第1枚贝壳从哪来的？').includes('亲手捡起'),'read refusal wins');
  if(previous)pierMods.memories=previous;else delete pierMods.memories;
  markRecord(raw,0,true);sv.inspect(v.id);
  check(!sheet.innerText.includes('亲手捡起')&&sheet.innerText.includes('暂时无法核对'),'inactive source hidden, physical item preserved');
  check(!sv.answer('me','第1枚贝壳从哪来的？').includes('亲手捡起'),'hidden facts not answered');
  check(sv.entries().length===1&&!sv.entries()[0].place,'no stale location in export');widthOK()
 });
 await shot('hidden390')
}


async function desktop({ev,page,reload,shot}){
 await page.addInitScript(()=>{
  window.whalePC={on(){},command(){},notice(){}};
  window.Harbor={load:()=>localStorage.saved||'null',save:v=>localStorage.saved=v,motion(){},hasAI:()=>false,notificationsOn:()=>false}
 });
 await reload();await prepare(ev);
 await ev(()=>{
  S.pearl=3;landAt('fountain');dispatch('pocket/view/pearl');tap('choose/pearl');tap('mark/pearl');
  check(S.pearl===2&&inventory().length===1,'bag detail');
  landAt('craft');activity('craft');check(!S.pearl&&inventory().length===1,'recipe consumes ordinary units only');
  openBox('visits');tap('mute');landAt('fountain');step(355);
  check($('souvenirHint').hidden,'no unsolicited reminder while off');
  openBox('visits');tap('unmute');closePanel();landAt('craft');step(20);landAt('fountain');step(20);
  check(!$('souvenirHint').hidden,'new reminder after genuine return')
 });
 await shot('reminderpc');
 await ev(()=>{
  $('souvenirHint').click();check(sheet.dataset.open==='souvenirs','desktop panel');widthOK();
  closePanel();const before=inventory().length;
  const original=storeEntries;storeEntries=()=>false;shells=1;openBox('pack');tap('choose/shell');tap('mark/shell');
  check(shells===1&&inventory().length===before,'writer failure does not lose stock');
  sv.inspect(1);tap('unpin/1');tap('return/1');check(!S.pearl&&inventory().length===before,'writer failure does not duplicate');storeEntries=original;
  openBox('visits');widthOK()
 });
 await shot('refspc')
}
async function limits({ev}){
 await prepare(ev);
 await ev(()=>{
  const oldState=S.souvenirs;delete S.souvenirs;sv.init();check(!inventory().length&&!S.souvenirs.autoGift,'old saves safe');
  S.souvenirs={last:-1,box:[null,{item:'notreal',id:4},{id:1,item:'shell',uid:'<script>',at:utc}],traces:[null,{label:'x',map:'__proto__'}]};
  sv.init();check(!inventory().length&&!S.souvenirs.traces.length,'malformed entries ignored');
  shells=25;
  for(let i=0;i<24;i++){openBox('pack');tap('choose/shell');tap('mark/shell');utc++}
  check(inventory().length===24&&new Set(inventory().map(v=>v.uid)).size===24&&shells===1,'box limit and unique source IDs');
  openBox('pack');tap('choose/shell');check(!sBtn('mark/shell')&&shells===1,'full box rejects extra');
  for(let i=0;i<42;i++){
   const uid=bayEvent({kind:'shift',title:'测试班次',body:'已经收工',actors:['hero'],scope:'public',place:'barn'});sv.remember(uid);utc++
  }
  check(S.souvenirs.traces.length===44&&inventory().every(v=>S.souvenirs.traces.some(r=>r.uid===v.uid)),'retain all owned sources while pruning old scenes');
  check(JSON.stringify(S.souvenirs).length<15000,'bounded index');
  openBox();widthOK()
 })
}


(async()=>{
 await bay(pickup);console.log('PASS live pickup, ordinary stack, return to scene, reload and consumption');
 await bay(capsule,{viewport:{width:320,height:690}});console.log('PASS duplicate SKU, idempotent capsule, ordinary quantity and re-open');
 await bay(friends);console.log('PASS real witness and recipient, cancellation, gift privacy');
 await bay(tide);console.log('PASS low tide, real archive, high tide cancellation, physical return');
 await bay(giftSources);console.log('PASS opt-in wish and traveler gifts, source chain, re-open');
 await bay(history);console.log('PASS exact legacy sites, corrected and hidden records, chat');
 await bay(desktop,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false});console.log('PASS desktop, reminders, recipe, write failures');
 await bay(limits,{viewport:{width:320,height:690}});console.log('PASS old saves, bad rows, capacity and pruning');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
