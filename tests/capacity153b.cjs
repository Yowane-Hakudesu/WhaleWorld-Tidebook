// A temporary browser profile with a private clock and a local, isolated origin.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.Harbor={hasAI:()=>false,notificationsOn:()=>false,save:s=>localStorage.saved=s,load:()=>localStorage.saved||'null'};
   let seed=708;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,10,4);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s),shot=async name=>{await ev('measureControls();render()');await page.screenshot({path:path.join(__dirname,'v153b-'+name+'.png')})};
  const prepare=()=>page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([map.id,clock(),healthState(),window.v?.outing,window.v?.journey,window.v&&dailyRoutes.get(v.id),$('hint').textContent]))};
   window.waitFor=(f,msg='run',n=3600)=>{let i=0;while(!f()&&i++<n)step();check(f(),msg)};
   window.admitOne=()=>{newPilgrims(true);const g=S.travel.list.at(-1);check(admit(g),'admit');return g};
   window.persist=()=>{sessionStorage.time=utc;save()};
   window.press=(k,t='')=>{const el=sheet.querySelector('[data-ui="lantern/'+k+'/'+v.id+t+'"]');check(el,'button '+k+t);el.click()};
   window.flushArt=()=>Promise.all([...closetCache.values()].map(i=>i.decode()));
   window.balance=()=>[cash,cake,shells,S.berry,S.goods?.stamp];
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   return Promise.all([...Object.values(textures),...closetCache.values()].map(i=>i.decode()))
  });
  const reload=async()=>{await page.reload();await prepare();await ev('window.v=lodger(+sessionStorage.id)')};
  await prepare();

  await ev(`
   window.v=admitOne();sessionStorage.id=v.id;v.savings=48;
   S.isle.allowHelp=false;
   for(let i=1;i<beds;i++)admitOne();
   newPilgrims(true);window.w=S.travel.list.at(-1);
   check(!hasInnBed()&&beginOuting(v,{kind:'aid',target:w.id}),'food even when full');
   waitFor(()=>!v.outing,'supply only');
   check(w.umbrella&&w.fed===1&&w.aidFrom===v.id&&!w.settled,'no overbooking');
   check(!beginOuting(v,{kind:'aid',target:w.id}),'no endless bread');
   check(beginOuting(v,{kind:'move',house:1}),'open a bed');waitFor(()=>!v.outing,'room');
   check(hasInnBed(),'space for new guest');
   const helper=S.isle.locals[1];
   check(beginOuting(helper,{kind:'aid',target:w.id})&&helper.outing.stage==='guide','escort only');
   waitFor(()=>w.settled,'resumed escort');check(w.fed===1&&w.guideId===helper.id&&w.aidFrom===v.id,'original food and guide');
   check(homeReply(w,'谁带你到旅舍').includes(travelName(helper.id))&&homeReply(w,'谁帮过你').includes(travelName(v.id)),'two people remembered');
   for(let i=2;i<=6;i++)S.isle.locals[i].home=i;
   renumberBeds();
   while(hasInnBed())admitOne();check(S.isle.locals.length===66,'66');
   const rows=[];
   for(const [n,g] of S.isle.locals.entries()){
    Object.assign(g,{roomStyle:{tone:3,lamp:true,display:23},wear:3,clothes:12,keeps:Object.fromEntries(shelfGoods.map(k=>[k,utc])),
     crafts:Object.fromEntries(openings.map((_,index)=>[index,utc])),thanked:utc,entryDay:workDay(utc),lastItem:'jam',aidTo:2,blooms:2,bloomDay:workDay(utc),reunions:12,
     post:{at:utc,place:4,note:passagePlaces[4][1]},
     landmarks:Array.from({length:8},(_,i)=>({at:utc-i,line:'安家后在街上遇见了帮我认路的那位姑娘，我们决定改天一起搓面团。'.repeat(2),kind:'friend'})),
     dialog:Array.from({length:8},(_,i)=>[('问'+n+'-'+i).padEnd(240,'话'),('答'+n+'-'+i).padEnd(600,'潮')])});
    for(const [q,a] of g.dialog)rows.push(chatEntry(visitorId(g),q,a,utc))
   }
   check(storeEntries(rows),'write simulated personal chats');
   persist();sessionStorage.usual=localStorage.saved.length;
   for(const id of Object.keys(people))S.history[id]=Array.from({length:15},(_,i)=>[('记'+i).padEnd(420,'流'),('述'+i).padEnd(480,'海')]);
   cash=923;
   const lone=lodger(v.id);lone.dialog[0][1]='尚未入档的原文';
   const draft=JSON.parse(guestSnapshot(JSON.stringify(pack()))).S.isle.locals.find(a=>a.id===v.id);
   check(!draft.olderChatIds&&draft.dialog[0][1]==='尚未入档的原文','never compact unverified text');
   lone.dialog[0][1]='答0-0'.padEnd(600,'潮');persist();
   const compact=JSON.parse(localStorage.saved).S.isle.locals.find(a=>a.olderChatIds);
   check(compact&&compact.dialog.length===2&&compact.olderChatIds.length===6,'two recent messages kept');
   check(S.isle.locals.every(a=>a.dialog.length===8&&!a.olderChatIds),'live state untouched')
  `);
  console.log('66 full bedrooms, 660 crafts and 528 simulated maximum chat pairs',await ev('[+sessionStorage.usual,JSON.stringify(pack()).length,localStorage.saved.length]'));
  await reload();
  await ev(`
   check(S.isle.locals.length===66,'loaded 66');
   check(cash===923&&S.history.me.length===15&&localStorage.saved.length<=600000,'no silent loss on overflow');
   for(const [i,g] of S.isle.locals.entries()){
    check(g.roomStyle.display===23&&g.clothes===12&&g.entryDay&&g.keeps.ribbon&&g.post.place===4,'home '+i);
    check(g.dialog?.length===8&&g.dialog[0][0].startsWith('问'+i+'-0')&&g.dialog[7][1].startsWith('答'+i+'-7'),'chat '+i);
    check(records({kind:'chat',actor:visitorId(g),limit:8}).length===8,'archive '+i)
   }
  `);
  await ev("cash=924;persist()");await reload();
  await ev("check(cash===924&&S.isle.locals.every(a=>a.dialog.length===8&&!a.olderChatIds),'repeated compressed save')");
  console.log('PASS | full inn, no duplicate supplies, stress snapshot and archived conversations');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

