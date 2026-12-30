// Personal rooms, short leases, a handcraft shift, public sales and a resident's own trip.
// Every save and every clock belongs to a disposable browser context.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let state=382;Math.random=()=>((state=state*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,9,20);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=f=>page.evaluate(f);
  const shot=async name=>{
   await ev(()=>{measureControls();render();check(sheet.hidden||sheet.scrollWidth<=sheet.clientWidth+1,'panel clipped '+sheet.dataset.open)});
   if(process.env.LEASE_SHOTS){
    fs.mkdirSync(process.env.LEASE_SHOTS,{recursive:true});
    await page.screenshot({path:path.join(process.env.LEASE_SHOTS,name+'.png')})
   }
  };
  const prepare=()=>ev(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([sheet.dataset.open,map.id,clock(),healthState(),window.v?.outing,window.u?.outing,window.v&&dailyRoutes.get(v.id),$('hint').textContent]))};
   window.waitFor=(f,msg,n=5000)=>{let i=0;while(!f()&&i++<n)step();check(f(),msg)};
   window.admitOne=()=>{newPilgrims(true);const a=S.travel.list.at(-1);check(admit(a),'admit');return a};
   window.persist=()=>{sessionStorage.time=utc;save()};
   window.pressKey=(key)=>{const el=sheet.querySelector('[data-ui="'+key+'"]');check(el,'button '+key);el.click()};
   window.pick=(v,k,suffix='')=>pressKey('leases/'+k+'/'+v.id+(suffix!==''?'/'+suffix:''));
   window.openBook=(v,k='story')=>dispatch('leases/'+k+'/'+v.id);
   window.row=a=>S.leases.rows[a.id]||{};
   S.nextInvite=S.travel.next=utc+8*86400000;S.fullUntil=utc+8*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   step();return Promise.all([...Object.values(textures),...closetCache.values()].map(i=>i.decode().catch(()=>{})))
  });
  const reload=async()=>{
   await page.reload();await prepare();
   await ev(()=>{window.v=lodger(+sessionStorage.id);window.u=lodger(+sessionStorage.uid)})
  };
  await prepare();
  await ev(()=>{
   dispatch('pier');pressKey('leases');pressKey('homebook/invite');
   window.v=S.isle.locals[0];window.u=admitOne();sessionStorage.id=v.id;sessionStorage.uid=u.id;
   sessionStorage.cash=cash;
   check(!row(v).roam&&!row(v).renew&&v.savings===0&&u.savings===0,'default wallet');
   planNeighbors();v.partner=u.id;u.partner=v.id;mentorMeeting(v,u,'分享一份热汤');
   check(v.shared?.id===u.id,'two travelers met');
   dispatch('leases')
  });
  await shot('list');
  await ev(()=>{
   pick(v,'story');check(sheet.textContent.includes('心仪的工位')&&homeReply(v,'你还会什么').includes('除了'),'second skill');
   const jobs=pierMods.leases.jobOrder(v);
   check(jobs[0]===favoriteJob(v)&&new Set(jobs).size===openings.length&&homeReply(v,'还会什么').includes(maps[openings[jobs[1]][0]].name),'aptitude');
   pick(v,'meet',u.id);check(v.outing?.peer===u.id&&u.outing?.peer===v.id,'paired trip');
   check(abandonOuting(u)&&!v.outing&&!u.outing,'cancel both');
   openBook(v);pick(v,'meet',u.id);waitFor(()=>!v.outing,'meet');
   check(row(v).met===u.id&&row(u).met===v.id&&!u.outing,'corresponding memories');
   check(!bayFacts({scope:'public',kind:'lodging'}).some(a=>a.body.includes('再见面')),'private reunion');
   openBook(v);pick(v,'dress',1);check(pierMods.leases.isFestive(v),'festival');pick(v,'dress',2);check(!pierMods.leases.isFestive(v),'daily');
   pick(v,'home');check(!sheet.querySelector('[data-ui*="leases/rent/"]'),'no salary');
   pick(v,'visit');
   check(map===town&&walking&&guestHome(v)==='loft'+v.id&&guestHome(u)==='inn','no hero teleport');
   waitFor(()=>map.loft===v.id&&!walking,'inside private room');
   check(map.bg===maps.inn.bg&&map.cells!==maps.inn.cells&&map.things.some(o=>o.type==='bed'),'actual grid');
   const target=places['suite'+v.id+'item1'];go(target.id);waitFor(()=>!walking,'water');
   check(pose==='water'&&hero.face==='left'&&hero.x===target.x+2&&Math.hypot(hero.x-target.gx,hero.y-target.gy)<.1,'activity at object');
   openBook(v,'home');pick(v,'floor',0)
  });
  await shot('floor');
  await ev(()=>{
   dispatch('leases/put/'+v.id+'/0-6-8');check(!row(v).spots,'protected landing');
   pick(v,'put','0-4-10');
   check(row(v).spots[0]===134&&places['suite'+v.id+'item0'].x===4&&!free(map,4,10),'placed');
   closePanel();persist()
  });
  await reload();
  await ev(()=>{
   check(map.loft===v.id&&row(v).spots[0]===134&&!free(map,4,10)&&!row(u).spots,'layout on reload');
   check([...map.things].filter(o=>o.label).every(o=>astar(map,6,13,o.gx,o.gy)),'everything reachable');
   check(lodger(v.id)===v&&new Set(S.isle.locals.filter(inRoom)).size===1,'one occupant')
  });
  await shot('suite');
  await ev(()=>{
   go('suite'+v.id+'shelf');waitFor(()=>!walking,'display shelf');check($('guestSuite')?.dataset.spot==='3','room photo linked');closePanel();
   check(beginTrial(v,0),'trial from own room');
   waitFor(()=>v.trial.progress>1,'commute to bakery');
   check(tenantRoom(v)==='bakery'&&trialAtStation(v,v.trial,dailyRoutes.get(v.id)),'actual trial');
   waitFor(()=>v.trial.done,'first piece');check(endTrial(v,true),'hired');
   openBook(v,'craft');pick(v,'class');waitFor(()=>v.outing.progress>3,'training');persist()
  });
  await reload();
  await ev(()=>{
   check(v.outing?.task==='class'&&v.outing.progress>3&&v.outing.progress<4,'saved lesson');
   const progress=v.outing.progress;
   window.pcBackground=true;step(42);window.pcBackground=false;check(v.outing.progress===progress,'background pause');
   waitFor(()=>!v.outing,'trained');
   check(row(v).goods===1&&row(v).skills===2&&Object.keys(v.crafts).length===1,'keepsake separate');
   openBook(v,'craft')
  });
  await shot('trade');
  await ev(()=>{
   pick(v,'stand');check(!pierMods.leases.stalls().length,'no advance sales');
   waitFor(()=>pierMods.leases.stalls().length,'opened in street');
   const item=pierMods.leases.stalls()[0],money=v.savings;
   check(item.id===visitorId(v)&&item.qty===1&&item.place==='bakery'&&tenantRoom(v)==='town','sale point');
   const buyer=places.momo,old={x:buyer.x,y:buyer.y,indoors:buyer.indoors,walk:buyer.walk};
   const sell=()=>pierMods.leases.sale(item.id,buyer.id,item.good,item.price);
   check(!sell(),'remote cannot buy');
   // Isolate the transaction boundary. The queue and payer's wallet belong to shops160.
   Object.assign(buyer,{x:places.bakery.gx,y:places.bakery.gy,indoors:false,walk:null});
   check(!pierMods.leases.sale(item.id,buyer.id,item.good,item.price+1),'stale price');
   check(sell()&&!sell()&&v.savings===money+item.price&&row(v).sold===1&&!row(v).goods,'one sale');
   Object.assign(buyer,old);step(20);
   check(!v.outing&&!pierMods.leases.stalls().length&&cash===+sessionStorage.cash,'closed normally');
   check(beginOuting(u,{kind:'bloom'}),'employment');
   waitFor(()=>!u.outing,'earned');
   check(u.savings===bloomReward&&cash===+sessionStorage.cash,'independent wallet');
   openBook(u,'home');pick(u,'rent',1);
   check(houseReserved(1)===u&&u.savings===16&&!u.home,'hold and no early debit');
   check(abandonOuting(u)&&!houseReserved(1)&&u.savings===16,'hold release');
   openBook(u,'home');pick(u,'rent',1);
   waitFor(()=>u.outing.stage==='move'&&tenantRoom(u)==='town','cottage on foot');persist()
  });
  await reload();
  await ev(()=>{
   check(u.outing?.rent&&houseReserved(1)===u&&u.savings===16,'reserved after restart');
   waitFor(()=>!u.outing,'lease took effect');
   check(u.home===1&&u.bed===-1&&row(u).rent[0]===1&&u.savings===12&&homeOwner(1)===u&&innGuests().length===1,'occupancy');
   step(25);check(u.savings===12&&cash===+sessionStorage.cash,'one payment');
   check(bayFacts({kind:'lodging',scope:'public',actor:visitorId(u)}).filter(a=>a.title==='小巷亮起新灯').length===1,'true move public');
   openBook(u,'home')
  });
  await shot('home');

  await ev(()=>{
   closePanel();utc+=3*86400000;S.fullUntil=utc+8*86400000;dispatch('sky/0');step(24);
   check(u.home===1&&u.savings===12&&row(u).rent[1]<=workDay(clock()),'no automatic debit or eviction');
   openBook(u,'home');pick(u,'renew');step(8);check(u.savings===12,'no charge en route');
   waitFor(()=>!u.outing,'renewed');
   check(u.savings===8&&row(u).rent[1]===workDay(clock())+3&&u.home===1,'one extension');
   const due=row(u).rent[1];utc-=86400000;step(18);utc+=86400000;step(18);
   check(u.savings===8&&row(u).rent[1]===due,'clock rollback');
   openBook(u,'road');pick(u,'roam');closePanel();dispatch('sky/0');closePanel();
   waitFor(()=>u.outing?.kind==='sail','auto departure');
   check(!u.journey&&u.outing.auto&&u.home===1&&!u.post,'not on board yet');
   waitFor(()=>u.journey,'at harbor');
   check(u.journey.place===u.story&&row(u).nextTrip===workDay(clock())+3&&homeOwner(1)===u,'away');
   utc=u.journey.cardAt+1000;step(10);check(u.post?.place===u.story,'postcard');
   utc=u.journey.backAt+10;persist()
  });
  await reload();
  await ev(()=>{
   check(u.outing?.kind==='return'&&!u.journey&&tenantRoom(u)==='town'&&!u.reunions,'back at dock');
   waitFor(()=>u.reunions,'reunion in private room');
   step(60);check(u.reunions===1&&u.home===1&&u.savings===8,'one gift');
   check(records({kind:'postcard',actor:visitorId(u)}).length===1,'one postcard');
   openBook(u,'road');pick(u,'roam');pick(u,'home');pick(u,'back');
   check(u.home===1&&houseReserved(1)===u,'key remains until arrival');
   waitFor(()=>!u.outing,'bed confirmed');
   check(!u.home&&!row(u).rent&&!houseReserved(1)&&u.bed===1&&u.savings===8&&innGuests().length===2,'free return');
   check(cash===+sessionStorage.cash,'user wallet unchanged')
  });
  await page.setViewportSize({width:320,height:656});
  for(const tab of ['story','home','craft','road']){
   await ev('openBook(v,"'+tab+'")');await shot('thin-'+tab)
  }
  await ev(()=>{
   closePanel();openBook(u,'home');pick(u,'rent',2);waitFor(()=>!u.outing,'new lease');
   check(u.home===2&&u.savings===4,'second contract');
   openBook(u,'home');pick(u,'auto');
   check(row(u).renew,'opt in');
   closePanel();utc+=3*86400000;S.fullUntil=utc+5*86400000;dispatch('sky/0');closePanel();
   waitFor(()=>u.outing?.task==='renew','auto renewal en route');
   check(u.savings===4,'still owns earnings');waitFor(()=>!u.outing,'paid at desk');check(u.savings===0,'one auto renewal');
   utc+=3*86400000;S.fullUntil=utc+86400000;step(300);
   check(!u.outing&&u.savings===0&&homeOwner(2)===u,'no debt');
   check(!bayFacts({kind:'lodging',scope:'public'}).some(a=>/积蓄|租金|喷泉|房租|工钱/.test(a.body)),'private');
   check(beginOuting(u,{kind:'bloom'}),'earn again');waitFor(()=>!u.outing,'worked');
   const before=u.savings;openBook(u,'home');pick(u,'keep');waitFor(()=>!u.outing,'owner');
   check(homeOwner(2)===u&&u.savings===before-8&&!row(u).rent&&!row(u).renew,'permanent');
   check(cash===+sessionStorage.cash,'wallet still unchanged')
  });
  await page.setViewportSize({width:1280,height:800});await ev(()=>{closePanel();dispatch('leases')});await shot('wide');
  await page.setViewportSize({width:390,height:844});
  await ev(()=>{
   closePanel();dispatch('sky/0');closePanel();
   openBook(v,'craft');pick(v,'class');waitFor(()=>!v.outing,'second batch');
   check(row(v).goods===2,'advanced batch');step(5);
   pick(v,'stand');
   waitFor(()=>pierMods.leases.stalls().length,'open for clients');
   check(ready(), 'offer pending');
   function ready(){return pierMods.leases.pendingOffer(visitorId(v),'craft0')}
   visitNeighbor(v);waitFor(()=>map===town&&!walking,'walk to shop');
   check(Math.hypot(hero.x-places.bakery.gx,hero.y-places.bakery.gy)<7&&guestDistance(dailyRoutes.get(v.id),hero.x,hero.y)>=2,'visible route to stall')
  });
  await shot('street');
  await ev(()=>{
   for(const id of residentKeys){S.book.lives[id].pay=22;S.shops.bought[id]=0}
   openBook(v,'craft');pressKey('shops/guest/'+visitorId(v));
   const choice=sheet.querySelector('[data-ui^="shops/guestCall/"]');
   check(choice,'buyer invitation');
   const rid=choice.dataset.ui.split('/').pop(),before=S.book.lives[rid].pay,till=v.savings,seq=S.shops.seq;
   choice.click();
   check(S.shops.line.some(q=>q.kind==='guest'&&q.id===rid),'queued buyer');
   check(S.book.lives[rid].pay===before&&v.savings===till,'orders not charged upfront');
   waitFor(()=>S.shops.slips.some(r=>r.n>seq&&r.kind==='guest'&&r.id===rid&&r.label==='麦穗面包'),'actual sale',2000);
   check(Math.hypot(places[rid].x-places.bakery.gx,places[rid].y-places.bakery.gy)<4,'buyer position');
   check(v.savings>=till+3&&S.book.lives[rid].pay===before-3&&cash===+sessionStorage.cash,'balanced guest sale '+JSON.stringify({rid,got:v.savings,till,before,after:S.book.lives[rid].pay,cash,old:sessionStorage.cash,item:S.shops.slips[0]}));
   dispatch('leases');if(v.outing)abandonOuting(v);step(15);
   check(!pierMods.leases.pendingOffer(visitorId(v),'craft0')&&!S.shops.line.some(q=>q.host===visitorId(v)),'stale order release')
  });
  // Recreate a full inn and its six neighbors. Room keys must survive a reload,
  // including after a later guest's bed changes because someone moved out.
  await ev(()=>{
   closePanel();cancel();utc=atMinute(utc,23*60+10);S.fullUntil=S.nextInvite=S.travel.next=utc+86400000;
   for(const n of [1,3,4,5,6]){
    const g=admitOne();g.home=n;g.savings=40;g.shifts=2;g.bed=-1;
    S.leases.rows[g.id]={rent:[n,workDay(clock())+3]}
   }
   while(hasInnBed())admitOne();
   renumberBeds();check(S.isle.locals.length===66&&!hasInnBed(),'60 rooms plus six homes');
   step(12);
   for(const g of innGuests()){
    dispatch('leases/visit/'+g.id);cancel();
    const r=row(g);
    Object.assign(r,{sold:317,dress:2,goods:0x55555,skills:0xaaaaa,met:u.id,metDay:workDay(clock()),roam:true,nextTrip:workDay(clock())+3});
    g.roomStyle={tone:g.id%3,lamp:!!(g.id%2),display:0}
   }
   const sizes=[JSON.stringify(S.leases).length,JSON.stringify(pack()).length];
   check(sizes[0]<15000,'bounded keys '+sizes[0]);
   sessionStorage.sizes=JSON.stringify(sizes);
   const last=innGuests().at(-1);
   dispatch('leases/visit/'+last.id);waitFor(()=>map.loft===last.id&&!walking,'walk to last door');
   sessionStorage.last=last.id;persist()
  });
  await reload();
  const stats=await ev(()=>{
   const all=innGuests(),last=lodger(+sessionStorage.last),other=homeOwner(1);
   check(all.length===60&&last.bed===59&&map.loft===last.id&&S.isle.locals.filter(inRoom).length===1,'guest identity');
   const rooms=all.map(a=>maps[guestHome(a)]);
   check(new Set(rooms).size===60&&new Set(rooms.map(m=>m.cells)).size===60&&rooms.every(m=>m.bg===maps.inn.bg),'sixty separate grid maps, one backdrop');
   for(const g of all){
    const m=maps[guestHome(g)];
    check(m.loft===g.id&&tenantRoom(g)===m.id&&m.things.filter(o=>o.label).every(o=>astar(m,6,13,o.gx,o.gy)),'door and paths '+g.id)
   }
   openBook(other,'home');dispatch('leases/back/'+other.id);
   check(other.home===1&&!other.outing&&!hasInnBed(),'no displacement on full inn');
   closePanel();
   return {rooms:rooms.length,sizes:JSON.parse(sessionStorage.sizes)}
  });
  await ev(()=>{
   const last=lodger(+sessionStorage.last),m=map;
   nextNeighborChoice=1e9;
   utc=atMinute(utc,21*60+59)+56000;dispatch('sky/2');closePanel();step(19);
   const at=(x,y)=>guestDistance(dailyRoutes.get(last.id),x,y)<.06;
   check(at(7,7)&&!tenantActor(last).sleeping,'same room at dusk');
   waitFor(()=>dailyRoutes.get(last.id).steps.length,'walk to the bed',42);
   check(!tenantActor(last).sleeping&&!at(4,5),'did not sleep mid-step');
   waitFor(()=>at(4,5)&&tenantActor(last).sleeping,'sleep at bedside',42);
   check(skyDark(),'lit bedroom');
   go('suite'+last.id+'item1');waitFor(()=>!walking,'night plant');
   const fact=bayFacts({kind:'lodging',limit:1})[0];
   check(fact.place===m.id&&fact.actors.length===1&&fact.actors[0]==='hero','sleeping resident did not witness activity')
  });
  await shot('full-room');
  await ev(()=>{
   const last=lodger(+sessionStorage.last);
   utc=atMinute(utc,24*60+6*60+59)+56000;step(20);
   check(tenantActor(last).sleeping,'still resting before seven');
   waitFor(()=>dailyRoutes.get(last.id).steps.length,'walk out of bed',42);
   waitFor(()=>guestDistance(dailyRoutes.get(last.id),7,7)<.06&&!tenantActor(last).sleeping,'awake on floor',42);
   delete row(last).room;persist()
  });
  await reload();
  await ev(()=>check(map===maps.inn&&free(map,Math.round(hero.x),Math.round(hero.y))&&innGuests().length===60,'missing room safe fallback'));
  console.log('PASS full inn, six homeowners, one resident per room, leased data and world lengths',stats);
  assert.deepEqual(errors,[]);
  console.log('PASS separate rooms, protected furniture, reload, paired visits, real training and sales guards, rent and upgrade, opt-in voyages, one reunion, 320/390/1280')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
