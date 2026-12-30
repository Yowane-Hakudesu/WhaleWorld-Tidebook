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
   dispatch('homebook/invite');window.v=S.isle.locals[0];sessionStorage.id=v.id;
   check(v.settled&&!v.journey&&!v.outing&&!v.thanked&&!S.isle.allowShopping&&!S.isle.allowGiving,'starting point');
   check(!!v.journalAt&&records({actor:visitorId(v),kind:'travelerDiary'}).length===1,'first page');
   window.before=balance();press('life');check(!beginOuting(v,{kind:'thanks'}),'no free purchases');
   press('bloom');check(v.outing&&!v.trial&&v.outing.kind==='bloom'&&!beginTrial(v,2),'job lock');
   step(12);check(tenantRoom(v)==='inn'&&!v.outing.progress&&!v.savings,'still walking');
   waitFor(()=>v.outing.progress>=3,'stall');check(tenantRoom(v)==='town'&&guestDistance(dailyRoutes.get(v.id),places.stall.gx,places.stall.gy)<.01,'at actual stall');
   window.was=v.outing.progress;window.pcBackground=true;step(30);window.pcBackground=false;
   check(v.outing.progress===was,'no background progress');
   persist();flushArt()`);
  await shot('bloom');
  await reload();
  await ev(`
   check(v.outing.progress>=3&&!v.savings,'restore');
   utc+=360000;step();check(v.outing.progress<4&&!v.savings,'no offline wages');
   waitFor(()=>!v.outing,'first pay');
   check(v.savings===16&&bloomCount(v)===1,'once');
   window.base=balance();window.left=remains('cake');window.cost=price('cake');
   lanternPage(v);press('thanks');step(14);check(v.outing&&!v.outing.paid&&v.savings===16&&cake===base[1],'no remote purchase');
   waitFor(()=>v.outing?.paid,'at bakery');
   check(tenantRoom(v)==='bakery'&&v.savings===16-cost&&remains('cake')===left-1&&cake===base[1]&&!abandonOuting(v),'cake reserved');
   sessionStorage.cake=cake;sessionStorage.savings=v.savings;sessionStorage.cash=cash;persist()`);
  await reload();
  await ev(`
   check(v.outing.paid&&v.savings===+sessionStorage.savings,'save after paying');
   map=maps.tea;hero.x=6;hero.y=10;step(3);
   check(cake===+sessionStorage.cake,'different room');
   waitFor(()=>!v.outing,'deliver after change of rooms');
   check(v.thanked&&tenantRoom(v)==='tea'&&cake===+sessionStorage.cake+1&&v.savings===+sessionStorage.savings&&cash===+sessionStorage.cash,'gift');
   check(!beginOuting(v,{kind:'thanks'}),'one cake');
   check(lanternFact(v,'你报恩了吗').includes('交给'),'personal recollection');
   step(70);check(cake===+sessionStorage.cake+1,'no duplicate handover');
   lanternPage(v);press('bloom');waitFor(()=>!v.outing,'second pay');
   check(!beginOuting(v,{kind:'bloom'})&&bloomCount(v)===2,'cap');
   v.savings+=32;window.origin=guestCoat(v);window.money=v.savings;lanternPage(v);press('market');press('buy','-0');
   check(guestCoat(v)===origin&&v.savings===money,'no early wardrobe');
   waitFor(()=>v.outing.paid,'buy clothes');
   check(guestCoat(v)===2&&v.savings===money-v.outing.paid&&tenantRoom(v)==='shop','changed in store');
   waitFor(()=>!v.outing,'bring clothes home');
   check(atHome(v)&&!beginOuting(v,{kind:'shop',item:'meadow'}),'home and duplicate blocked');
   guestCloset(v,2);check(sheet.querySelectorAll('figure').length===24,'poses');flushArt()`);
  await shot('closet');
  await ev(`
   press('closet','-'+origin);press('wear','-'+origin);
   check(guestCoat(v)===origin,'use original');press('closet','-2');press('wear','-2');
   check(guestCoat(v)===2,'return to purchase');
   window.rib=stock('ribbon');window.left=remains('ribbon');marketPage(v);press('buy','-2');waitFor(()=>!v.outing,'store gift');
   check(v.keeps.ribbon&&v.roomStyle.display===20&&stock('ribbon')===rib&&remains('ribbon')===left-1,'shelf and shared inventory');
   guestRoom(v.id);roomAction('look',v.id+'-3');check(sheet.textContent.includes('海棠发带'),'on shelf');
   check(cash===+sessionStorage.cash&&cake===+sessionStorage.cake+1,'separate wallet');
   flushArt()`);
  await shot('shelf');
  await ev(`
   window.u=admitOne();v.savings=70;u.savings=50;
   check(beginOuting(v,{kind:'move',house:1}),'new house');
   check(!beginOuting(u,{kind:'move',house:1}),'reserved');
   step(4);check(abandonOuting(v)&&!v.home&&v.savings===70&&!houseReserved(1),'cancel without charge');
   guestRoom(v.id);press('life');press('move');press('key','-1');
   waitFor(()=>v.outing.stage==='move'&&tenantRoom(v)==='town','unpacked');
   check(!v.home&&v.savings===70&&innGuests().length===2,'still owns bed');sessionStorage.uid=u.id;persist()`);
  await reload();
  await ev(`
   window.u=lodger(+sessionStorage.uid);
   check(houseReserved(1)===v&&v.outing.room==='town'&&!v.home&&v.bed===0,'reserved after load');
   waitFor(()=>!v.outing,'house door');
   check(atHome(v)&&tenantRoom(v)==='haven1'&&v.home===1&&innGuests().length===1&&u.bed===0&&v.bed===-1&&v.savings===58,'paid only on arrival');
   check(v.roomStyle.display===20&&v.wear===2&&homeOwner(1)===v,'same person');
   housingAction('folk',0);sheet.querySelector('[data-ui="lantern/street/0"]').click();
   check(sheet.querySelectorAll('.laneHome').length===6&&sheet.textContent.includes(travelName(v.id)),'six homes and directory');
   check(!beginOuting(u,{kind:'move',house:1}),'occupied');
   check(homeReply(v,'你住在哪里').includes('茉莉窗')&&homeReply(v,'你的衣服').includes('麦田'),'updated facts');flushArt()`);
  await shot('lane');
  await ev(`
   go('album1');waitFor(()=>map.id==='haven1'&&sheet.dataset.open==='guestRoom','visit in person');
   check(roomViewState(v).inside&&sheet.textContent.includes('茉莉窗'),'home display');closePanel();follow();render()`);
  await shot('home');
  await ev(`
   check(beginOuting(v,{kind:'move',house:6}),'move again');waitFor(()=>!v.outing,'new move');
   check(!homeOwner(1)&&v.home===6&&v.savings===46&&!v.journey&&u.bed===0,'swap');
   check(beginTrial(v,0),'trial in cottage');check(!beginOuting(v,{kind:'move',house:1}),'no conflicting tasks');
   waitFor(()=>v.trial.done,'trial after move');check(endTrial(v,true),'hire');
   check(guestHome(v)==='haven6'&&v.job===0,'not back at inn');
   guestDiary(v);check(sheet.querySelectorAll('.herLine').length===6,'diary paging');
   const node=sheet.querySelector('.herLine button');node.click();
   check(records({kind:'travelerDiary',actor:visitorId(v),star:1}).length===1&&!records({kind:'travelerDiary',actor:visitorId(u),star:1}).length,'favorite isolated');flushArt()`);
  await shot('diary');
  await ev(`
   persist();check(records({kind:'travelerDiary',actor:visitorId(v)}).some(x=>x.body.includes('蛋糕')),'gratitude retained');
   check(homeReply(v,'最近写日记了吗').includes('最近写下'),'diary recall')`);
  await reload();
  await ev("check(v.home===6&&v.thanked&&v.job===0&&v.wear===2&&v.keeps.ribbon&&records({kind:'travelerDiary',actor:visitorId(v),star:1}).length===1,'reopen')");
  console.log('PASS | stall, paid return gift, independent spending, wardrobe, display, moving, job and diary persistence');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

