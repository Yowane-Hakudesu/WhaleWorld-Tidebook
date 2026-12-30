// One disposable origin. Both releases write their own saves through the game.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let root=path.resolve(__dirname,'../build/baseline-1.5.2');
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='https://whale.invalid')return route.abort();
   return route.fulfill({path:path.join(root,path.basename(u.pathname))})
  });
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,27,10,3);
   Date.now=()=>utc;
   let seed=40;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  });
  const ev=fn=>page.evaluate(fn);
  const prepare=()=>ev(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   S.nextInvite=S.travel.next=utc+86400000;
   S.fullUntil=utc+86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   window.check=(ok,message)=>{if(!ok)throw Error(message+' · '+$('hint').textContent)};
   window.step=()=>{now+=100;utc+=100;update(.1)};
   window.runLetter=()=>{
    letterAction('start',String(S.letters.job.at));
    for(let i=0;i<2200&&walking;i++)step();
    check(!walking,'letter route timeout')
   };
   window.persist=()=>{sessionStorage.time=utc;save();check(JSON.parse(localStorage['whale.town1']).at===utc,'save')};
   return Promise.all(Object.values(textures).map(i=>i.decode()))
  });
  const reload=async()=>{await page.reload();await prepare()};
  const snapshot=()=>ev(()=>({
   letters:S.letters,mail:S.mail,cash,cake,shells,serial:S.travel.serial,
   guests:S.isle.locals.map(v=>[v.id,travelName(v.id),v.bed,v.story,v.look,v.settled,v.visits,v.job,v.shift,v.seat,v.paidDay,v.savings,v.shifts])
  }));
  await page.goto('https://whale.invalid/index.html');await prepare();
  await ev(()=>{
   check(typeof guestRoom==='undefined'&&typeof beginTrial==='undefined','expected 1.5.2 baseline');
   step();
   const b=S.letters,[i,j]=b.posted;
   letterAction('take',b.day+'_'+i);runLetter();check(b.job.picked,'old pickup');
   runLetter();check(!b.job&&b.pocket===10&&b.replies[i].count===1,'old delivery');
   letterAction('pick','shio');
   letterAction('take',b.day+'_'+j);runLetter();check(b.job.picked&&b.shopping.who==='shio','unfinished errand');
   while(S.travel.list.length<61)newPilgrims();
   for(const g of S.travel.list.slice(0,60))check(admit(g),'old admission');
   const a=S.isle.locals;
   // Leave exactly one workstation available, the third morning seat in the bakery.
   for(const [i,g] of a.entries())if(i!==2)housingAction('hire',g.id+'-'+Math.floor(i/6)+'-'+Math.floor(i/3)%2);
   loadHousing();
   check(a.length===60&&a.filter(v=>v.job>=0).length===59&&freeSeat(0,0)===2,'old capacity');
   a[1].paidDay-=3;payday(a[1],utc);
   check(a[1].shifts===3&&a[1].savings>0,'old wages');
   sessionStorage.guest=a[2].id;sessionStorage.neighbor=a[1].id;
   S.mail='yuki';say('me','请记住升级测试暗号潮汐');
   closePanel();persist()
  });
  const old=await snapshot();
  root=path.resolve(__dirname,'../game');
  await reload();
  assert.deepEqual(await snapshot(),old,'saved guests, wages, inventory, private purse, replies and pending errands');
  await ev(()=>{
   const a=S.isle.locals,v=lodger(+sessionStorage.guest),w=lodger(+sessionStorage.neighbor);
   check(!S.isle.autoTrial&&a.every(g=>!g.trial&&!g.roomStyle&&!Object.keys(g.crafts).length),'migration defaults');
   check(new Set(a.map(g=>g.id)).size===60&&a.every((g,i)=>g.bed===i)&&S.travel.list.length&&!admit(S.travel.list[0]),'full inn');
   dayTimeline();check([...sheet.querySelectorAll('details')].some(el=>!el.open&&el.textContent.includes('升级测试暗号潮汐')),'private archive');
   dispatch('room/view/'+v.id);
   check(+$('guestSuite').dataset.id===v.id&&$('guestView')&&$('guestSuite').textContent.includes('3 号房'),'new room');
   roomAction('tone',w.id+'-2');check(!w.roomStyle,'stale room action');
   roomAction('tone',v.id+'-1');
   dispatch('room/view/'+w.id);roomAction('tone',w.id+'-3');
   check(v.roomStyle.tone===1&&w.roomStyle.tone===3,'personal styles and old wages unlock');
   closePanel();check(beginTrial(v,0),'new trial');
   check(v.trial.shift===0&&v.trial.seat===2&&freeSeat(0,0)==null,'sole vacant seat');
   check(new Set(a.map(g=>{const q=g.trial||g;return [q.job,q.shift,q.seat].join('/')})).size===60,'60 unique reservations');
   for(let i=0;i<1800&&v.trial.progress<2;i++)step();
   check(v.trial.progress>=2&&!v.trial.done&&tenantRoom(v)==='bakery','in-progress work');
   sessionStorage.progress=v.trial.progress;persist()
  });
  await reload();
  await ev(()=>{
   const a=S.isle.locals,v=lodger(+sessionStorage.guest),w=lodger(+sessionStorage.neighbor);
   check(v.trial.progress===+sessionStorage.progress&&v.trial.seat===2&&v.roomStyle.tone===1&&w.roomStyle.tone===3,'reload at work');
   for(let i=0;i<1800&&!v.trial.done;i++)step();
   check(v.trial.done&&v.crafts[0]===v.trial.done&&v.landmarks.filter(r=>r.kind==='trial').length===1,'single first craft');
   dispatch('room/view/'+v.id);roomAction('shelf',v.id+'-1');
   check($('guestSuite').textContent.includes('麦穗面包')&&v.roomStyle.display===1,'trial exhibit');
   closePanel();check(endTrial(v,true)&&v.job===0&&v.seat===2&&!v.savings&&!v.shifts,'hired without extra pay');
   check(a.every(g=>g.job>=0&&!g.trial),'60 jobs');
   // Free the first bed and let a new traveler take the last one.
   loseLodging(a[0]);newPilgrims();
   const incoming=S.travel.list.at(-1);
   check(admit(incoming)&&incoming.bed===59,'replacement');
   sessionStorage.fresh=incoming.id;persist()
  });
  await reload();
  assert.deepEqual(await ev(()=>S.letters),old.letters,'letters unmodified during trial, hiring and room changes');
  await ev(()=>{
   const a=S.isle.locals,v=lodger(+sessionStorage.guest),w=lodger(+sessionStorage.neighbor),n=lodger(+sessionStorage.fresh);
   check(a.length===60&&v.bed===1&&w.bed===0&&n.bed===59,'bed renumbering');
   check(v.roomStyle.tone===1&&w.roomStyle.tone===3&&!n.roomStyle&&!n.trial&&n.job===-1,'styles follow guest IDs');
   check(v.job===0&&v.seat===2&&v.roomStyle.display===1&&v.crafts[0]&&a.every(g=>g===v||!Object.keys(g.crafts).length),'no craft leakage');
   check(a.filter(g=>g.landmarks?.some(r=>r.kind==='trial')).length===1,'no trial history leakage');
   for(const g of [v,w,n]){
    dispatch('room/view/'+g.id);roomAction('look',g.id+'-3');
    check($('guestSuite').textContent.includes((g.bed+1)+' 号房')&&$('guestSuite').textContent.includes('麦穗面包')===(g===v),'correct room exhibit')
   }
   closePanel();const b=S.letters,{i,at}=b.job;
   runLetter();letterAction('start',String(at));
   check(!b.job&&b.pocket===20&&b.replies[i].count===1&&b.finished===2&&b.shopping.who==='shio'&&S.mail==='yuki','old errand settles exactly once')
  });
  assert.deepEqual(errors,[]);
  console.log('PASS 1.5.2 -> 1.5.3 | 60 residents, 59 jobs + 1 trial, archive, guest rooms, reassigned beds, old errands')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

