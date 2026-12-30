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
  let root=path.resolve(__dirname,'../build/baseline-10509');
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(root,path.basename(u.pathname))}):r.abort()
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
   return Promise.all([...Object.values(textures)].map(i=>i.decode()))
  });
  const reload=async()=>{await page.reload();await prepare();await ev('window.v=lodger(+sessionStorage.id)')};
  await prepare();
  await ev(`
   check(typeof lanternPage==='undefined'&&typeof homeBook==='function','10509 baseline');
   for(let i=0;i<60;i++)admitOne();
   const a=S.isle.locals;
   window.v=a[12];sessionStorage.id=v.id;
   v.roomStyle={tone:2,display:3,lamp:false};v.crafts={2:utc-8000};
   v.dialog=[['你叫什么名字','我是'+travelName(v.id)]];
   v.savings=74;v.shifts=4;v.visits=6;v.line='灯还亮着。';v.rough=1;v.fed=3;
   for(const [i,item] of a.entries()){
    if(i<6){item.savings=30;continue}
    if(item!==v)housingAction('hire',item.id+'-'+Math.floor(i/6)+'-'+Math.floor(i/3)%2)
   }
   closePanel();check(beginTrial(v,2),'baseline trial');
   for(let i=0;i<2300&&v.trial.progress<4;i++)step();
   check(v.trial.progress>=4&&!v.trial.done,'in progress');
   S.letters.pocket=41;S.mail='momo';cash=235;cake=7;
   say('me','请记住灯塔升级验证');closePanel();
   map=town;const lawn=town.cells.find(o=>!o.solid&&o.x>=51&&o.x<=55&&o.y>=9&&o.y<=11);hero.x=lawn.x;hero.y=lawn.y;
   check(free(town,hero.x,hero.y),'old lawn');sessionStorage.old=JSON.stringify([travelName(v.id),v.trial,v.landmarks,v.roomStyle,v.visits,v.dialog,v.shifts,v.savings,S.mail,S.letters.pocket]);
   persist()`);
  root=path.resolve(__dirname,'../game');await reload();
  await ev(`
   check(v&&JSON.stringify([travelName(v.id),v.trial,v.landmarks,v.roomStyle,v.visits,v.dialog,v.shifts,v.savings,S.mail,S.letters.pocket])===sessionStorage.old,'same person, style, calendar, purse and route');
   check(map===town&&hero.x===places.haven1.gx&&hero.y===places.haven1.gy,'relocated to own front door');
   check(!S.isle.allowGiving&&!S.isle.allowShopping&&S.isle.allowHelp,'old save defaults');
   check(S.isle.locals.every(a=>a.journalAt&&!a.home&&!a.journey&&!a.outing),'60 notebooks');
   const personal=records({kind:'travelerDiary',actor:visitorId(v)});
   check(personal.length&&personal.length<3,'initial entry');
   sessionStorage.notes=personal.length;
   dayTimeline();check(sheet.innerHTML.includes('灯塔升级验证')&&!sheet.innerText.includes('灯塔升级验证'),'private record still in view');closePanel();
   check(!hasInnBed()&&innGuests().length===60,'60 full');
   for(let i=0;i<6;i++)check(beginOuting(S.isle.locals[i],{kind:'move',house:i+1}),'move '+i);
   waitFor(()=>v.trial.done,'continued trial');
   check(endTrial(v,true)&&v.job===2&&v.crafts[2]&&v.roomStyle.display===3,'take the job');
   waitFor(()=>lanternHomes.every((_,i)=>homeOwner(i+1)),'six doors');
   check(innGuests().length===54&&hasInnBed()&&v.bed===6&&v.savings===74,'homes free real beds');
   for(let i=0;i<6;i++)admitOne();newPilgrims(true);
   check(!admit(S.travel.list[0])&&S.isle.locals.length===66&&!hasInnBed(),'real capacity');
   check(innGuests().every((w,i)=>w.bed===i)&&lanternHomes.every((d,i)=>homeOwner(i+1).bed===-1),'no duplicate beds');
   check(v.dialog[0][0]==='你叫什么名字'&&v.roomStyle.tone===2,'no lost data');
   S.isle.allowHelp=false;persist()
  `);
  await reload();
  await ev(`
   check(lodger(v.id)===v&&v.job===2&&v.roomStyle.display===3&&v.bed===6&&v.crafts[2],'second launch');
   check(S.isle.locals.length===66&&innGuests().length===60&&lanternHomes.every((d,i)=>homeOwner(i+1).savings===18),'new cap');
   const uid=visitorId(v),before=records({kind:'travelerDiary',actor:uid}).length;
   loadHousing();loadHousing();check(records({kind:'travelerDiary',actor:uid}).length===before,'diary not reseeded');
   for(const [i,d] of lanternHomes.entries()){
    const o=places[cottageKey(i+1)],m=maps[o.id],album=places['album'+(i+1)];
    check(!!astar(town,18,23,o.gx,o.gy)&&!!astar(m,6,13,album.gx,album.gy),'entrance and keepsake '+i);
   }
   check(connectLand().size===town.cells.filter(c=>!c.solid).length,'no island split');
   check(S.letters.pocket===41&&cash===235&&cake===7,'personal finances preserved');
  `);
  console.log('PASS | 10509 -> 10510 | in-progress trial, full inn, old lawn, 6 new homes, new residents and 66 unique records');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

