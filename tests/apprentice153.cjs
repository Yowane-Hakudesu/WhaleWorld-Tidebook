// An isolated local clock and archive. No model service, shared profile or remote assets.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=32;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,27,10,3);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s),shot=async name=>{await ev('render()');await page.screenshot({path:path.join(__dirname,'v153-'+name+'.png')})};
  const prepare=()=>page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([map.id,window.v?.trial,window.v&&dailyRoutes.get(v.id),$('hint').textContent]))};
   window.admitOne=()=>{newPilgrims();const g=S.travel.list.at(-1);check(admit(g),'admit');return g};
   window.persist=()=>{sessionStorage.time=utc;save()};
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   return Promise.all(Object.values(textures).map(i=>i.decode()))
  });
  await prepare();
  await ev(`
   window.v=admitOne();sessionStorage.id=v.id;
   check(!S.isle.autoTrial&&!v.trial,'default');
   dispatch('homebook/jobs/'+v.id);sheet.querySelector('[data-ui="homebook/try/'+v.id+'-0"]').click();
   check(v.trial.job===0&&!v.trial.done&&v.trial.shift===0&&v.job===-1,'choose trial');
   check(!endTrial(v,true),'no early hire');
   check(tenantRoom(v)==='inn'&&dailyRoutes.get(v.id).steps.length,'begin at inn');
   sheet.querySelector('[data-ui="homebook/watch/'+v.id+'"]').click();
   check(walking&&todo.at(-1).id==='bakery','visit bakery');
   for(let i=0;i<500&&tenantRoom(v)!=='town';i++)step();
   check(tenantRoom(v)==='town'&&!v.trial.progress,'outdoors');
   step(20);persist()
  `);
  await page.reload();await prepare();
  await ev(`
   window.v=lodger(+sessionStorage.id);step(8);
   check(tenantRoom(v)==='town'&&!v.trial.progress,'resume route');
   visitTrial(v);
   for(let i=0;i<1700&&v.trial.progress<2;i++)step();
   check(tenantRoom(v)==='bakery'&&map.id==='bakery'&&v.trial.progress>=2&&v.trial.progress<3,'actual workstation');
   check(!v.trial.done&&!v.savings&&!v.shifts,'no early pay');
   closePanel();prefs.zoom=1.25;step();window.p0=v.trial.progress;
   window.pcBackground=true;step(35);window.pcBackground=false;
   v.water={};trialTick(.1);delete v.water;
   v.unsettled=utc+5000;step(20);v.unsettled=0;
   S.danger={};trialTick(.1);delete S.danger;paused=true;trialTick(.1);paused=false;
   check(v.trial.progress===p0,'blocked progress');
   sessionStorage.p=p0;persist()
  `);
  await shot('work');
  await page.reload();await prepare();
  await ev(`
   window.v=lodger(+sessionStorage.id);utc+=1800000;step(1);
   check(v.trial.progress===+sessionStorage.p&&!v.trial.done,'no offline credit');
   dispatch('homebook/jobs/'+v.id);step(30);
   check(sheet.querySelector('[data-trial-progress]').style.width!=='0%','live progress');
   check(craftPixels.length===openings.length&&craftPixels.every(icon=>icon.length===10&&icon.every(line=>line.length===11&&[...line].every(c=>c==='.'||craftInks[c]))),'icon bounds')
  `);
  await shot('trial');
  await ev(`
   for(let i=0;i<120&&v.trial.progress<11.8;i++)step();
   check(v.trial.progress>=11.8&&!v.trial.done,'full twelve seconds');step(5);
   check(v.trial.done&&v.crafts[0]===v.trial.done&&v.job===-1&&v.shifts===0&&v.savings===0,'finished');
   check(v.landmarks.filter(a=>a.kind==='trial').length===1,'one craft record');
   check(sheet.querySelector('[data-ui="homebook/hire/'+v.id+'"]'),'offer visible')
  `);
  await shot('offer');
  await ev(`
   const original=v.crafts[0],before=cash;
   check(endTrial(v)&&!v.trial&&freeSeat(0,0)===0&&v.crafts[0]===original,'decline');
   check(beginTrial(v,0),'retry');step(130);
   check(v.trial.done&&v.crafts[0]===original,'keeps first work');
   dispatch('homebook/hire/'+v.id);check(v.job===0&&!v.trial&&v.shifts===0&&cash===before,'accept once');
   check(!endTrial(v,true)&&!beginTrial(v,2),'no duplicate or employed trial');
   utc=atMinute(utc,14*60);step(12);payday(v,utc);
   check(v.shifts===1&&v.savings===(favoriteJob(v)===0?12:10),'paid once');
   window.peopleHere=Array.from({length:7},admitOne);
   for(let i=0;i<5;i++)housingAction('hire',peopleHere[i].id+'-2-'+(i%2));
   window.w=peopleHere[5];window.u=peopleHere[6];
   check(beginTrial(w,2)&&w.trial.shift===1&&w.trial.seat===2,'combined capacity');
   check(!beginTrial(u,2)&&!trialOpen(u,2),'both full');
   housingAction('hire',u.id+'-2-1');check(u.job===-1,'ordinary hire respects trial');
   housingAction('hire',w.id+'-1-0');check(w.job===1&&!w.trial&&freeSeat(2,1)===2,'manual reassignment');
   utc=atMinute(utc,21*60);step(8);check(beginTrial(u,1),'overnight');
   check(u.trial.start===atMinute(utc,1440+480)&&!u.trial.progress,'next morning');
   utc=u.trial.end+1;step(2);check(!u.trial&&!u.crafts?.[1]&&freeSeat(1,0)===1,'no show');
   closePanel();toggleTrials();step(70);check(u.trial?.auto&&u.trial.job===favoriteJob(u),'autonomous application');
   toggleTrials();check(!S.isle.autoTrial&&u.trial.auto,'opt-out preserves request');
   check(endTrial(u)&&!u.trial,'cancel');toggleTrials();step(70);
   check(!u.trial,'daily auto limit');toggleTrials();
  `);
  const results=await ev(`(()=>{
   dispatch('sky/0');closePanel();
   const crew=openings.map((_,job)=>{
    const a=admitOne();check(beginTrial(a,job)&&a.trial.start<=utc,'afternoon '+job);return a
   });
   const moved=new Set();
   for(let i=0;i<2100&&crew.some(a=>!a.trial.done);i++){
    step();
    for(const a of crew)if(tenantRoom(a)==='town')moved.add(a.id)
   }
   for(const [job,a] of crew.entries()){
    const q=a.trial;
    check(q.done&&q.done===a.crafts[job]&&moved.has(a.id),'commute and craft '+job);
    check(a.job===-1&&!a.shifts&&!a.savings,'no wages '+job)
   }
   utc=crew[2].trial.holdUntil-1;trialTick(.1);
   check(!trialOpen(u,2)&&freeSeat(2,1)==null,'held until the next shift');
   utc++;trialTick(.1);
   check(freeSeat(2,1)===2&&crew.every((a,j)=>!a.trial&&a.crafts[j]),'pending offers expire, work stays');
   utc=atMinute(utc,21*60);step(10);
   check(beginTrial(u,6)&&u.trial.room==='inn','book at night');
   sessionStorage.overnight=u.id;
   for(const a of S.isle.locals.filter(a=>a.job===2))delete a.seat;
   sessionStorage.start=u.trial.start;persist();
   return moved.size
  })()`);
  assert.equal(results,10);
  await page.reload();await prepare();
  await ev(`
   window.u=lodger(+sessionStorage.overnight);utc=+sessionStorage.start+5*60000;step(4);
   check(u.trial&&tenantRoom(u)==='inn'&&!u.trial.progress&&dailyRoutes.get(u.id).steps.length,'no overnight teleport');
   const workers=S.isle.locals.filter(a=>a.job===2);
   check(workers.length===5&&new Set(workers.map(a=>a.shift+'-'+a.seat)).size===5,'legacy seat migration');
   for(let i=0;i<500&&tenantRoom(u)!=='town';i++)step();
   check(tenantRoom(u)==='town'&&!u.trial.progress,'booked traveler must commute')
  `);
  assert.deepEqual(errors,[]);
  console.log('PASS all 10 commutes and crafts, interruptions, migration, capacity, offer expiry, hire, payday, night booking and auto application')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
