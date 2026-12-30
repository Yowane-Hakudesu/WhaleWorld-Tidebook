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
   window.v=admitOne();sessionStorage.id=v.id;S.isle.allowHelp=false;
   v.home=1;v.savings=41;v.clothes=12;v.wear=3;renumberBeds();
   const s=startDayRoute(v,clock());Object.assign(s,{room:'town',x:18,y:23,goal:'fountain'});
   guestDiary(v);press('write');check(v.outing?.kind==='journal','request');
   step(22);check(!v.outing.progress&&tenantRoom(v)==='town','must return');
   press('stop');check(!v.outing&&!v.entryDay,'canceled');
   guestDiary(v);press('write');waitFor(()=>v.outing.progress>=1,'return to house');
   check(atHome(v)&&!v.entryDay&&guestAction(v)===19,'actually writing');
   sessionStorage.ink=v.outing.progress;window.pcBackground=true;step(50);window.pcBackground=false;
   check(v.outing.progress===+sessionStorage.ink,'no hidden progress');persist()
  `);
  await reload();
  await ev(`
   check(v.outing.progress===+sessionStorage.ink,'continued journal');
   dispatch('sky/2');map=maps.haven1;hero.x=6;hero.y=11;follow();refreshHud();
   guestAtlas('tide0errands');guestAtlas('raincanopy');step(12);flushArt()
  `);
  await shot('journal-house');
  await ev(`
   const list=()=>records({kind:'travelerDiary',actor:visitorId(v),limit:100});
   const was=list().length;waitFor(()=>!v.outing,'finish page');
   check(writtenToday(v)&&list().length===was+1&&list()[0].body.includes('细雨')&&v.savings===41,'daily weather page');
   check(!beginOuting(v,{kind:'journal'}),'one per local day');
   guestDiary(v);sheet.querySelector('.herLine button').click();
   check(list()[0].star===1&&sheet.textContent.includes('已珍藏'),'marked');
   window.z=admitOne();journalPage(z,'细雨隔着海面的另一份私密日记。');
   for(let i=0;i<30;i++)journalPage(v,'鲸湾的普通日子 '+i);
   check(homeReply(v,'找找细雨那页日记').includes('细雨敲着窗')&&!homeReply(v,'找找细雨那页日记').includes('私密'),'personal long-term');
   check(homeReply(v,'翻翻你珍藏的日记').includes('细雨敲着窗'),'star recall');
   check(homeReply(v,'最近的日记').includes('29'),'newest');
   guestDiary(v,0,1);flushArt()
  `);
  await shot('journal-page');
  await ev(`
   closePanel();utc=+new Date(2026,11,29,20,12);S.fullUntil=utc+3*86400000;S.travel.next=S.nextInvite=utc+86400000;
   nextNeighborChoice=now+1250;dailyRoutes.clear();planNeighbors();step(22);
   check(v.outing?.kind==='journal'&&v.outing.auto,'evening entry');
   waitFor(()=>writtenToday(v),'today');
   step(440);check(writtenToday(z)&&!v.outing&&!z.outing,'inn entry');
   check(!closetCache.has('raincanopy'),'idle sheet released');
   window.stepBack=v.entryDay;
   utc-=86400000;step(220);
   check(v.entryDay===stepBack&&!v.outing&&!beginOuting(v,{kind:'journal'}),'clock rewind');
   check(records({kind:'travelerDiary',actor:visitorId(v),star:true}).length===1,'still marked');
   for(let i=1;i<=6;i++){
    const o=journalSeat({home:i});
    check(free(maps[o.room],o.x,o.y)&&astar(maps[o.room],6,13,o.x,o.y)?.length,'accessible desk '+i)
   }
   persist()
  `);
  await reload();
  await ev("check(homeReply(v,'你珍藏的日记').includes('细雨敲着窗')&&writtenToday(v),'second reload')");
  console.log('PASS | diary at real home, weather and personal lookup, 6 writing spots, manual/automatic, cancellation, background, restart, clock rewind, image release');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

