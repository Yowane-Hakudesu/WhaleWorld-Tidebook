// Regression tests using disposable Edge worlds. No profile data or network requests.
const bay=require('./baytest.cjs');
async function desktop({ev,reload,page}){
 await page.addInitScript(()=>{
  window.reviewCallbacks=Object.create(null);
  window.whalePC={on(k,f){reviewCallbacks[k]=f},command(){},notice(){}};
  window.Harbor={load:()=>localStorage.reviewSave||'null',save:v=>localStorage.reviewSave=v,motion(){},hasAI:()=>false,notificationsOn:()=>true};
  window.reviewStep=1;Object.defineProperty(performance,'now',{value(){return window.reviewStep}})
 });
 await reload();
 const result=await ev(()=>{
  prefs.sound=false;prefs.notify=true;cancel();closePanel();dispatch('sky/0');landAt('sea');
  const tap=(verb,i=0)=>{
   const b=sheet.querySelector('[data-ui^="projects/'+verb+'/'+i+'/"]');
   check(b,'missing '+verb+' at '+i);b.click()
  };
  const s=S.projects,wood0=s.wood;dispatch('projects/view/0');tap('salvage');step(5);
  check(s.wood===wood0&&sheet.hidden,'salvage started');
  reviewCallbacks.background(true);
  for(let i=0;i<6;i++){utc+=1000;reviewStep+=1000;reviewCallbacks.pulse()}
  const wood1=s.wood,backgroundPanel=sheet.dataset.open;
  check(wood1===wood0&&sheet.hidden,'background salvaged wood');
  reviewCallbacks.background(false);
  closePanel();landAt('sea');dispatch('projects/view/0');tap('salvage');step(5);cancel();step(45);
  const wood2=s.wood;
  check(wood2===wood0&&sheet.hidden,'manual takeover salvaged wood');
  const begin=()=>{landAt('sea');dispatch('projects/view/0');tap('salvage');step(5)};
  begin();reviewCallbacks.background(true);reviewCallbacks.background(false);step(45);
  check(s.wood===wood0&&sheet.hidden,'brief hide salvaged wood');
  begin();Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;
  document.dispatchEvent(new Event('visibilitychange'));step(45);
  check(S.projects.wood===wood0&&sheet.hidden,'hidden document salvaged wood');
  begin();step(40);check(S.projects.wood===wood0+2,'foreground salvage did not recover');
  return {wood0,wood1,backgroundPanel,wood2}
 });
 console.log('PASS manual takeover, tray pulses, brief hide, tab visibility, retry',JSON.stringify(result))
}
async function rollback({ev}){
 const result=await ev(()=>{
  const NativeDate=Date;window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[utc]))}};
  prefs.sound=false;cancel();closePanel();dispatch('sky/0');landAt('dock');
  const s=S.projects,j=s.jobs[0];s.wood=3;cash=64;
  const tap=(verb)=>{
   const b=sheet.querySelector('[data-ui^="projects/'+verb+'/0/"]');
   check(!!b,'missing '+verb);b.click()
  };
  dispatch('projects/view/0');tap('wood');for(let i=0;i<4&&j.cash<16;i++)tap('fund');
  const cash0=cash,materials=[j.cash,j.wood].join();
  tap('build');step(5);cancel();step(85);
  check(!j.done&&materials===[j.cash,j.wood].join()&&cash===cash0,'cancelled project changed state');
  check(!bayFacts({kind:'construction'}).length,'cancelled project was public');
  dispatch('projects/view/0');tap('build');step(85);
  check(j.done&&bayFacts({kind:'construction'}).length===1,'complete once');
  const claimed=[],start=S.fish;S.fullUntil=utc+3*86400000;
  const replay=sheet.querySelector('[data-ui^="projects/prize/0/"]').dataset.ui;
  utc-=86400000;dispatch(replay);
  check(!j.prize&&S.fish===start,'benefit before completion date');utc+=86400000;
  for(const offset of [0,-1,1,1]){
   utc+=offset*86400000;dispatch('projects/view/0');
   const button=sheet.querySelector('[data-ui^="projects/prize/0/"]');if(button)button.click();
   claimed.push([localDate(clock()),j.prize,S.fish-start])
  }
  check(claimed.map(a=>a[2]).join()==='1,1,1,2','duplicate or lost date benefit '+JSON.stringify(claimed));
  return claimed
 });
 console.log('PASS interrupted build and one daily benefit across calendar rollback',JSON.stringify(result))
}

async function absent({ev}){
 const result=await ev(()=>{
  prefs.sound=false;cancel();closePanel();map=home;hero.x=6;hero.y=9;
  const who='momo',o=places[who],life=S.book.lives[who],site=places.dock;
  S.bond[who]=99;S.strain=35;S.strainAt=utc;S.needsFriend=true;S.visitAfter=0;
  Object.assign(o,{x:site.gx,y:site.gy,indoors:false,walk:null,topple:null});life.pay=30;
  check(!pierBusy(who)&&actorPresent(o)&&bestFriend()===who,'available');
  guestTick(.1);
  check(guest?.id===who&&!actorPresent(o),'real house visit');
  pierMods.projects.init();const j=S.projects.jobs[0];j.wood=1;
  pierMods.projects.tick(.1);
  check(!j.neighbors[who]&&life.pay===30,'double location charged');
  map=town;guestTick(.1);check(!guest&&actorPresent(o),'visit ended');
  now+=4000;pierMods.projects.tick(.1);
  check(j.neighbors[who]===3&&life.pay===27,'real donation failed');
  now+=4000;pierMods.projects.tick(.1);
  check(j.neighbors[who]===3&&life.pay===27,'duplicate donation');
  return {paid:j.neighbors[who],pay:life.pay}
 });
 console.log('PASS present donors only, exactly once',JSON.stringify(result))
}
async function pierDate({ev}){
 const result=await ev(()=>{
  prefs.sound=false;S.nextInvite=S.travel.next=S.fullUntil=utc+4*86400000;
  const dateNews=()=>bayFacts({kind:'date',scope:'public'}).map(f=>[f.body,f.place,f.actors]);
  const start=()=>{landAt('sea');dispatch('days');pressUi('days/weather');check(walking&&dayRoute?.kind==='storm','ready at dock')};
  dispatch('sky/3');start();const startCash=cash;dispatch('sky/0');walkAll();
  const changed=[cash-startCash,S.weatherDone,dateNews()];
  check(cash===startCash&&!dateNews().length&&S.weatherDone!==islandSlot(),'weather changed but paid');
  cancel();utc+=600000;dispatch('sky/3');start();const before=cash;walkAll();
  const trial=[cash-before,S.weatherDone,dateNews(),islandEdition().items.map(a=>a.text)];
  check(cash===before+35&&!dateNews().length&&!trial[3].some(s=>s.includes('缆绳')),'trial leaked or unpaid');
  check(records({kind:'event',limit:30}).filter(r=>r.body.includes('缆绳')).length===1,'duplicate personal log');
  cancel();utc+=600000;dispatch('sky/auto');for(let i=0;i<100&&naturalSky()!==3;i++)utc+=600000;
  check(seaWeather()==='大风','real wind');start();const before2=cash;walkAll();
  const real=[cash-before2,S.weatherDone,dateNews(),islandEdition().items.map(a=>a.text)];
  check(real[0]===35&&real[2].length===1&&real[2][0][1]==='dock'&&real[2][0][2].join()==='hero','missing byline');
  check(![real[2][0][0],...real[3]].some(s=>/35|贝壳币/.test(s)),'private earnings in news');
  check(records({kind:'event',limit:30}).filter(r=>r.body.includes('缆绳')&&r.body.includes('35')).length===2,'private work not saved');
  dispatch('gazette');check(sheet.innerText.includes('缆绳')&&!sheet.innerText.includes('挣了 35'),'gazette leak');
  dispatch('isle/press/0');check(sheet.innerText.includes('缆绳')&&!sheet.innerText.includes('挣了 35'),'old paper leak');
  const paid=cash;utc-=600000;dispatch('sky/3');dispatch('days');check(!sheet.querySelector('[data-ui="days/weather"]'),'stale award shown');
  dispatch('days/weather');step(4);check(cash===paid&&!walking,'paid after rollback');
  return {changed:changed[0],trial:trial[0],real:real[0],papers:real[2].length}
 });
 console.log('PASS dock award, weather retarget, trial, rollback and privacy in both papers',JSON.stringify(result))
}
async function townPress({ev}){
 const result=await ev(()=>{
  prefs.sound=false;cancel();closePanel();dispatch('sky/0');
  const wait=(f,msg)=>{let n=5000;while(!f()&&n--)step();check(f(),msg)};
  const news=()=>bayFacts({scope:'public'}).filter(x=>['movein','lodging'].includes(x.kind)).map(x=>[x.kind,x.body,x.place,x.actors]);
  newPilgrims(true);const u=S.travel.list.at(-1);u.critical=true;
  check(admit(u)&&u.rescued,'urgent shelter');const admitted=news();
  S.nextInvite=S.travel.next=S.fullUntil=utc+4*86400000;step();
  check(beginOuting(u,{kind:'bloom'}),'employment');wait(()=>!u.outing,'earned');
  check(u.savings===bloomReward,'independent wallet');
  dispatch('leases/home/'+u.id);pressUi('leases/rent/'+u.id+'/1');wait(()=>!u.outing,'moved');
  check(u.savings===bloomReward-4&&u.home===1,'paid exactly one rent');
  const moved=news();
  check(admitted.length===1&&admitted[0][2]==='inn'&&admitted[0][3].join()===visitorId(u)&&!admitted[0][1].includes('救治'),'public shelter');
  check(records({kind:'event',limit:50}).some(r=>r.body.includes('救治')),'lost private care');
  check(moved.length===2&&moved[0][2]===guestHome(u)&&moved[0][3].join()===visitorId(u),'duplicate move or wrong address');
  check(beginTrial(u,0),'bakery trial');wait(()=>u.trial?.done,'true shift');
  check(news()[0][2]==='bakery'&&news()[0][3].join()===visitorId(u),'trial lacks byline');
  check(endTrial(u,true)&&u.job===0,'assignment');
  const placed=news()[0];
  check(placed[2]==='bakery'&&placed[3].join()===visitorId(u),'assignment lacks byline');
  const paper=islandEdition().items.map(a=>a.text);
  check(!paper.some(s=>/救治|房租|积蓄/.test(s))&&paper.filter(s=>s.includes('搬进')).length===1,'old press privacy');
  dispatch('gazette');check(!/救治|房租|积蓄/.test(sheet.innerText),'new press privacy');
  return {admission:admitted[0][2],move:moved[0][2],work:placed[2]}
 });
 console.log('PASS private care, single move, signed trial and assignment',JSON.stringify(result))
}
async function appointments({ev}){
 const result=await ev(()=>{
  prefs.sound=false;cancel();closePanel();dispatch('sky/0');
  const news=()=>bayFacts({kind:'date',scope:'public'}).map(f=>[f.body,f.place,f.actors]);
  inviteFriend();dispatch('days');pressUi('days/skip');const skipped=news();
  closePanel();S.bond.yuki=999;S.inviteTurn=0;inviteFriend();check(S.appointment?.id==='yuki','invite');
  utc=S.appointment.due+121000;nextIsland=0;islandTick();
  check(!S.appointment,'missed');const missed=news();
  check(!missed.length&&!skipped.length&&!islandEdition().items.some(e=>e.kind==='date'),'appointment declined or missed became news');
  check(S.book.events.some(e=>e.note.includes('这次没去'))&&S.book.events.some(e=>e.note.includes('错过了')),'private journal lost');
  closePanel();landAt('sea');S.inviteTurn=0;inviteFriend();const id=S.appointment.id,o=places[id];
  Object.assign(o,{indoors:false,nextWalk:1e9,walk:null,topple:null});
  dispatch('days');pressUi('days/invite');check(walking,'real route');
  o.indoors=true;walkAll();check(!news().length&&S.appointment?.id===id,'met absent resident');
  o.indoors=false;dispatch('days');pressUi('days/invite');walkAll();
  const arrived=news()[0];
  check(!S.appointment&&arrived?.[2]?.includes('hero')&&arrived[2].includes(id),'no public meeting');
  check(records({kind:'event',limit:30}).filter(r=>r.body.includes(arrived[0])).length===1,'duplicate private meeting');
  return {skipped:skipped.length,missed:missed.length,met:news().length}
 });
 console.log('PASS invitation declined, missed, interrupted and rejoined',JSON.stringify(result))
}
async function handovers({ev}){
 const result=await ev(()=>{
  prefs.sound=false;cancel();closePanel();dispatch('sky/0');
  utc=+new Date(2026,11,29,17,3);S.nextInvite=S.travel.next=S.fullUntil=utc+86400000;nextStroll=now+86400000;step(3);
  const find=k=>sheet.querySelector('[data-ui^="notices/'+k+'"]');
  const press=k=>{const b=find(k);check(b,'missing '+k);b.click()};
  const wait=(fn,msg)=>{let n=2800;while(!fn()&&n--)step();check(fn(),msg)};
  const accept=kind=>{
   dispatch('notices');const p=S.notices.items.find(q=>q.kind===kind&&!q.closed);
   check(p,'missing '+kind);pressUi('notices/read/'+p.id);press('accept/');return p
  };
  const next=k=>{if(find('go/'))press('go/');wait(()=>!sheet.hidden&&sheet.dataset.open==='notices'&&find(k),'missing '+k)};
  const p=accept('lost');next('find/');pressUi('notices/find/'+p.id+'/'+[0,1,2,0][p.i]);
  next('give/');const returned=map.id;press('give/');
  check(p.returned&&p.closed&&p.receipt,'real return');
  const ret=bayFacts({uid:p.receipt})[0],q=accept('letter'),pocket=S.letters.pocket;
  press('go/');wait(()=>S.letters.job?.picked,'collection');
  dispatch('notices/mine');press('go/');wait(()=>!S.letters.job,'handover');const delivered=map.id;
  wait(()=>q.closed,'reply');const letter=bayFacts({uid:q.receipt})[0];
  check(q.receipt&&S.letters.pocket===pocket+10,'single letter');
  check(ret?.place===returned&&ret.actors.includes('hero'),'return filed at clue location');
  check(letter?.place===delivered&&letter.actors.includes('hero')&&S.letters.replies[q.i].where===delivered,'letter filed under resident id');
  return {returned,delivered}
 });
 console.log('PASS physical return and street-letter handovers use the signed location',JSON.stringify(result))
}

(async()=>{
 await bay(desktop,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false});
 await bay(rollback);
 await bay(absent);
 await bay(pierDate);
 await bay(townPress);
 await bay(appointments);
 await bay(handovers);
})().catch(e=>{console.error(e.stack);process.exitCode=1})
