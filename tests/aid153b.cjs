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
   housingAction('folk',0);sheet.querySelector('[data-ui="lantern/rules/0"]').click();
   check(S.isle.allowHelp&&S.isle.allowGiving===false&&S.isle.allowShopping===false,'non-spending defaults');
   sheet.querySelector('[data-ui="lantern/toggle/0-allowHelp"]').click();
   check(!S.isle.allowHelp,'no surprise visits');
   lanternPage(v);press('call');
   window.w=S.travel.list.at(-1);sessionStorage.road=w.id;
   check(w&&roadAlive(w)&&!w.settled&&w.fed===0,'called to town');
   press('aid','-'+w.id);
   check(companionOf(w)===v&&!beginOuting(u,{kind:'aid',target:w.id}),'only one helper');
   waitFor(()=>v.outing.stage==='meet','supplies from inn');
   check(!w.aidFrom&&!w.umbrella&&!w.fed,'no distance food');
   waitFor(()=>v.outing?.stage==='umbrella','food');
   check(w.aidFrom===v.id&&w.fed===1&&guestDistance(w,dailyRoutes.get(v.id).x,dailyRoutes.get(v.id).y)<2.1,'sharing in person');
   waitFor(()=>v.outing.stage==='walk','umbrella');
   check(w.umbrella&&w.path.length&&!w.settled,'walking together');
   dispatch('sky/2');step(45);guestAtlas('rainwalk');guestAtlas('raincanopy');sessionStorage.walked=JSON.stringify([w.x,w.y]);persist();flushArt()
  `);
  await ev("window.lead=dailyRoutes.get(v.id);panTo((w.x+lead.x)/2,(w.y+lead.y)/2);closePanel();check(Math.abs(w.x-lead.x)>2.27||Math.abs(w.y-lead.y)>3.85,'room for two umbrellas')");await shot('escort');
  await reload();
  await ev(`
   window.w=streetGuest(+sessionStorage.road);
   check(w&&JSON.stringify([w.x,w.y])===sessionStorage.walked&&v.outing.stage==='walk','both positions');
   map=home;hero.x=6;hero.y=12;
   waitFor(()=>v.outing.atGate&&v.outing.progress>0,'move aside at the door',1800);
   check(guestDistance(w,places.inn.gx,places.inn.gy)<.21&&guestDistance(dailyRoutes.get(v.id),w.x,w.y)>2.7,'gate spacing');
   waitFor(()=>!!w.settled,'walk in the world',1800);
   check(!v.outing&&v.aidTo===w.id&&w.aidFrom===v.id&&w.umbrella&&w.fed===1&&w.bed===2,'shelter');
   check(homeReply(w,'谁帮过你').includes(travelName(v.id))&&homeReply(v,'你帮了谁').includes(travelName(w.id)),'two recollections');
   check(records({kind:'travelerDiary',actor:visitorId(w)}).some(r=>r.body.includes(travelName(v.id))),'named in diary');
   check(S.travel.list.length===0&&!v.savings,'no player supplies');
   window.u=lodger(+sessionStorage.uid);
   newPilgrims(true);window.visitor=S.travel.list[0];check(beginOuting(v,{kind:'aid',target:visitor.id}),'second aid');
   housingAction('shelter',visitor.id);step(8);check(!v.outing&&!visitor.aidFrom&&visitor.settled&&S.isle.locals.filter(a=>a.id===visitor.id).length===1,'manual care wins');
   closePanel();S.isle.allowHelp=true;nextNeighborChoice=now;newPilgrims(true);window.r=S.travel.list.at(-1);step(10);
   check(companionOf(r),'voluntary rescue');
   waitFor(()=>r.settled,'automatic walk',2000);
   check(r.fed===1&&r.umbrella&&r.aidFrom,'real automatic help')
  `);
  await ev(`
   closePanel();S.isle.allowHelp=false;window.c=cash;window.a=cake;window.p=v.savings=60;
   step(300);check(v.savings===p&&!v.thanked&&!v.clothes,'opt in only');
   S.isle.allowGiving=true;S.isle.allowShopping=true;nextNeighborChoice=now;step(12);
   check(v.outing?.kind==='thanks'&&v.outing.auto,'gift first');
   waitFor(()=>!!v.thanked,'automatic thanks');
   step(450);check(cash===c&&cake===a+1&&v.savings<p&&!v.clothes,'one daily purchase');
   utc+=86400000;S.fullUntil=utc+86400000;S.travel.next=S.nextInvite=utc+86400000;nextNeighborChoice=now;
   step(12);check(v.outing?.kind==='shop'&&v.outing.auto,'own choice tomorrow');
   waitFor(()=>!v.outing,'shopping');
   check(v.wear>=2&&v.clothes&&cash===c,'changed on own');
   S.isle.allowShopping=false;window.item='chart';window.before=v.savings;
   check(beginOuting(v,{kind:'shop',item}),'walking for gift');
   fairDay().bought.chart=wares.chart[2];waitFor(()=>!v.outing,'sold out');
   check(v.savings===before&&!v.keeps?.chart,'sold out no charge');
   fairDay().bought.chart=0;check(beginOuting(v,{kind:'shop',item}),'price change');
   v.outing.quote=2;waitFor(()=>!v.outing,'higher price');
   check(v.savings===before&&!v.keeps?.chart,'no overpay')
  `);
  console.log('PASS | shelter, one helper, walking escort off-map and reload, automatic help, daily autonomous shopping, price and stock races');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

