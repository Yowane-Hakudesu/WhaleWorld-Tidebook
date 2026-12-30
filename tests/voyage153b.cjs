// A temporary browser profile with a private clock and a local, isolated origin.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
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
   window.v=admitOne();window.u=admitOne();sessionStorage.id=v.id;sessionStorage.uid=u.id;
   v.savings=72;v.story=0;assignJob(v,0,0,0);step(3);lanternPage(v);press('voyage');press('voyage','-3-0');flushArt()
  `);
  await shot('sailing');
  await ev(`
   window.wallet=[cash,cake,shells,stock('stamp')];sessionStorage.wallet=JSON.stringify(wallet);press('sail','-3-0');
   check(v.outing?.kind==='sail'&&!v.journey&&v.job===0,'must walk to pier');
   waitFor(()=>v.journey,'vessel');
   check(!inRoom(v)&&!dailyRoutes.has(v.id)&&v.journey.place===3&&!v.post&&v.bed===0&&v.job===0,'away');
   check(!guestFree(v)&&!beginTrial(v,6)&&!beginOuting(v,{kind:'move',house:1}),'away guard');
   roadChat(v.id);check(sheet.dataset.open==='pocketvoyage'&&!$('roadForm'),'mail while away');
   check(!freeSeat(0,0)||freeSeat(0,0)!==0,'job reserved');
   utc=v.journey.cardAt-1000;step(4);check(!v.post,'not sent early');persist()`);
  await reload();
  await ev(`
   check(!v.post&&!inRoom(v),'before postcard');
   step(10);waitFor(()=>v.post,'postcard',20);
   check(v.post.place===3&&records({actor:visitorId(v),kind:'postcard'}).length===1,'one card');
   voyagePage(v);check(sheet.querySelector('[data-place="3"]')&&sheet.textContent.includes('浪')||sheet.textContent.includes('海面'),'address');flushArt()`);
  await shot('postcard');
  await ev(`utc=v.journey.backAt+9000;persist()`);
  await reload();
  await ev(`
   window.wallet=JSON.parse(sessionStorage.wallet);window.u=lodger(+sessionStorage.uid);
   check(v.outing?.kind==='return'&&!v.journey&&tenantRoom(v)==='town'&&Math.hypot(places.dock.gx-v.outing.x,places.dock.gy-v.outing.y)<.01,'return to real dock');
   check(!v.reunions&&shells===wallet[2]&&records({actor:visitorId(v),kind:'postcard'}).length===1,'no virtual gifts');
   map=maps.haven3;hero.x=6;hero.y=12;waitFor(()=>v.reunions,'meet in cottage');
   check(v.reunions===1&&!v.outing&&shells===wallet[2]+1&&inRoom(v),'personal return');step(14);
   check(v.reunions===1&&shells===wallet[2]+1,'just once');
   check(!u.post&&!u.journey&&records({actor:visitorId(u),kind:'postcard'}).length===0,'mail by identity');
   closePanel();check(beginOuting(v,{kind:'sail',place:0,duration:3}),'long sail');
   waitFor(()=>v.journey,'long departure');window.saved=v.savings;
   sessionStorage.saved=saved;utc=v.journey.backAt+1;S.fullUntil=utc+86400000;persist()`);
  await reload();
  await ev(`
   check(v.outing.kind==='return'&&v.savings===+sessionStorage.saved&&v.shifts===0,'unpaid away');
   check(v.post.place===0&&records({actor:visitorId(v),kind:'postcard'}).length===2,'two voyages');
   check(stock('stamp')===JSON.parse(sessionStorage.wallet)[3],'no automatic gift');
   waitFor(()=>v.reunions===2,'2nd reunion');check(stock('stamp')===JSON.parse(sessionStorage.wallet)[3]+1&&v.job===0,'stamp');
   letterCase(v);check(sheet.querySelectorAll('.postalCard').length===2,'mailbox');
   for(let i=0;i<6;i++){
    voyagePage(v,i);check(sheet.querySelector('[data-place="'+i+'"]'),'place '+i);
   }
   check(guestHome(v)==='inn'&&v.bed===0,'room reserved')
  `);
  console.log('PASS | walk to harbor, reserve job, short and 3-day voyage, catch-up without salary, postcards and two gifts in person');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

