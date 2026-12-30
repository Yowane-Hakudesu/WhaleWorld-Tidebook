// Offline notice board and apprenticeship regression. WHALE_GAME_DIR may be extracted APK assets.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_NOTICE_SHOTS;
async function testPage(browser,width,hour,test){
 const pc=width>700,errors=[],outside=[];
 const page=await browser.newPage({viewport:{width,height:pc?800:width===320?690:824},isMobile:!pc,hasTouch:!pc});
 page.on('pageerror',e=>errors.push(e.stack||e.message));
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.origin!=='https://whale.invalid'){outside.push(u.origin);return r.abort()}
  return r.fulfill({path:path.join(root,path.basename(u.pathname))})
 });
 await page.addInitScript(({hour,pc})=>{
  let seed=160;
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  window.utc=Number(sessionStorage.boardTime)||+new Date(2027,0,8,hour,4);
  Date.now=()=>utc;window.requestAnimationFrame=()=>0;
  if(pc){
   window.pcEvents={};
   window.whalePC={on:(id,f)=>pcEvents[id]=f,command(){},notice(){}};
   window.Harbor={load:()=>localStorage.saved||'null',save:v=>localStorage.saved=v,motion(){},hasAI:()=>false,notificationsOn:()=>false}
  }
 },{hour,pc});
 const prep=()=>page.evaluate(()=>{
  $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');prefs.sound=false;
  S.nextInvite=S.travel.next=utc+86400000;nextStroll=now+86400000;
  window.check=(ok,message)=>{
   if(!ok)throw Error(message+' '+JSON.stringify({map:map.id,x:hero.x,y:hero.y,at:new Date(utc).toTimeString().slice(0,8),walking,condition,
    hint:$('hint').innerText,sheet:sheet.innerText.slice(0,190),cash,active:S.notices?.items?.find(p=>p.id===S.notices.active),guest:S.isle.locals[0]?.trial,status:dailyRoutes.get(S.isle.locals[0]?.id)}))
  };
  window.steps=(n=1)=>{for(let i=0;i<n;i++){now+=200;utc+=200;update(.2)}};
  window.until=(condition,message,n=450)=>{while(!condition()&&n-->0)steps();check(condition(),message)};
  window.find=key=>sheet.querySelector('[data-ui^="notices/'+key+'"]');
  window.clickUI=key=>{const b=sheet.querySelector('[data-ui="notices/'+key+'"]');check(b,'missing '+key);b.click()};
  window.press=key=>{const b=find(key);check(b,'missing '+key);b.click()};
  window.noticeAPI=pierMods.notices;
  window.openBoard=(page='')=>dispatch('notices'+(page?'/'+page:''));
  window.posting=kind=>S.notices.items.find(p=>!p.closed&&p.kind===kind);
  window.activePost=()=>S.notices.items.find(p=>p.id===S.notices.active);
  window.readPost=kind=>clickUI('read/'+posting(kind).id);
  window.acceptPost=kind=>{readPost(kind);press('accept/')};
  window.waitVisit=(code,n=850)=>until(()=>!sheet.hidden&&sheet.dataset.open==='notices'&&find(code),code+' on arrival',n);
  window.walkVisit=(code,n)=>{press('go/');waitVisit(code,n)};
  check(noticeAPI&&S.notices&&S.notices.items.length,'notice initialization')
 });
 const ev=fn=>page.evaluate(fn);
 const reload=async()=>{
  await ev(()=>{save();sessionStorage.boardTime=utc});
  await page.reload({waitUntil:'load'});await prep()
 };
 const snap=async name=>{
  const widths=await ev(()=>{
   measureControls();render();
   return [sheet.scrollWidth,sheet.clientWidth,...Array.from(sheet.querySelectorAll('.noticeBook button')).map(b=>b.scrollWidth-b.clientWidth)]
  });
  assert.ok(widths[0]<=widths[1]+1&&Math.max(0,...widths.slice(2))<=3,name+' overflow '+widths.slice(0,6));
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   await page.screenshot({path:path.join(shots,name+'-'+width+'.png')})
  }
 };
 try{
  await page.goto('https://whale.invalid/index.html',{waitUntil:'load'});await prep();
  await test({ev,reload,snap});
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[])
 }finally{await page.close()}
}


async function hiring({ev,reload,snap}){
 await ev(()=>{
  dispatch('pier');check(sheet.querySelector('[data-ui="notices"]'),'town entrance');openBoard()
 });
 await snap('board');
 await ev(()=>{
  press('checkin');check(S.isle.locals.length===1&&posting('hire'),'free admission');
  const v=S.isle.locals[0];check(v.job===-1,'no automatic assignment');press('accept/');
  check(noticeAPI.reserved(v),'reserved for interview');walkVisit('meet/');press('meet/');
  const locals=S.isle.locals,full=Array.from({length:6},(_,i)=>({id:501+i,job:0,seat:i%3,shift:i<3?0:1}));
  locals.push(...full);const p=activePost();dispatch('notices/book/'+p.id+'/0');
  check(!v.trial&&p.phase===2&&!trialOpen(v,0),'seat vanished before click');
  openBoard('mine');check(!find('book/'+p.id+'/0'),'no option for full job');locals.splice(1);openBoard('mine')
 });
 await snap('interview');
 await ev(()=>{
  const p=activePost(),v=lodger(p.i);
  clickUI('book/'+p.id+'/0');check(v.trial&&!v.trial.done&&v.job<0,'only reservation');
  cancel();closePanel();steps(560);
  check(v.trial.progress===0&&v.job<0&&!v.savings,'guest alone cannot advance trial');
  openBoard('mine');press('go/');
  until(()=>v.trial.progress>=2,'begin at workstation',800);check(!v.trial.done,'not hired on arrival');
  closePanel();save()
 });
 await reload();
 await ev(()=>{
  const p=activePost(),v=lodger(p.i);
  check(noticeAPI.reserved(v)&&v.trial.progress>=2&&v.job<0,'trial persisted with active post');
  openBoard('mine');if(find('go/'))press('go/');
  waitVisit('hire/');check(v.trial.done&&v.job<0&&v.crafts[0],'work sample only')
 });
 await snap('trial');
 await ev(()=>{
  const p=activePost(),v=lodger(p.i);window.priorCash=cash;
  press('hire/');check(v.job===0&&v.noticeClock&&!v.savings&&!p.punch,'no wage on assignment');
  dispatch('notices/handoff/'+p.id);
  check(!p.closed,'no early handoff');waitVisit('handoff/');
  check(p.punch&&!v.savings,'first attendance is separate from pay');
  S.flour=1;S.berry=1;
  if(find('oven/'))press('oven/');waitVisit('bake/');
  press('bake/');check(S.notices.bread&&S.berry===0&&S.flour===0,'real bread ingredients');
  if(find('go/'))press('go/');waitVisit('share/');
  press('share/');check(p.closed&&p.shared&&p.receipt&&!S.notices.bread&&!activePost(),'one signed handover');
  const news=bayFacts({uid:p.receipt})[0];
  check(news?.scope==='public'&&news.body.includes('面包')&&!/工资|贝壳币/.test(news.body),'public facts, no financial claims');
  dispatch('notices/share/'+p.id);check(!v.savings&&cash===priorCash&&!activePost(),'stale handoff click')
 });
 await snap('closure');
 await ev(()=>{
  const p=S.notices.items.find(q=>q.kind==='hire'),v=lodger(p.i);
  sheet.querySelector('[data-ui="gazette"]').click();
  check(sheet.dataset.open==='gazette'&&sheet.innerText.includes('分了一份海莓面包'),'handover appeared in real newspaper');
  const wage=v.job===favoriteJob(v)?12:10,day=workDay(utc),shiftEnd=atMinute(utc,840);
  payday(v,shiftEnd-1);check(!v.savings,'no pay before end');payday(v,shiftEnd);payday(v,shiftEnd+1);
  check(v.savings===wage&&v.shifts===1&&v.paidDay===day,'one real completed shift paid once');
  payday(v,shiftEnd+7*86400000);check(v.savings===wage&&v.shifts===1,'no offline phantom wages');
  const old={id:88,story:1,job:0,shift:0,seat:1,paidDay:day-1,savings:0,shifts:1};
  payday(old,shiftEnd);check(old.shifts===2&&old.savings>0,'legacy job still follows normal payday');
  v.job=1;payday(v,shiftEnd+8*86400000);check(!v.noticeClock&&v.shifts===2,'reassignment restores normal rule')
 })
}


async function lostAndThanks({ev,reload,snap}){
 await ev(()=>{
  const secret=bayEvent({kind:'notice',title:'隐私标题一二三',body:'隐私正文四五六',scope:'private',actors:['hero']});
  openBoard('write');clickUI('choose/thanks');check(!sheet.innerText.includes('隐私'),'only public sources');
  dispatch('notices/publish/thanks/'+secret);check(!posting('thanks'),'reject unknown private id');
  openBoard();readPost('lost');const p=posting('lost');press('tag/');dispatch('notices/tag/'+p.id+'/0');
  check(p.tags.length===1,'one preset, no duplicate');
  press('accept/');const k=[0,1,2,0][p.i];dispatch('notices/find/'+p.id+'/'+k);check(!p.picked,'reject remote pick');
  walkVisit('find/');clickUI('find/'+p.id+'/'+((k+1)%3));check(!p.picked,'search uses choices')
 });
 await snap('search');
 await ev(()=>{
  const p=activePost();clickUI('find/'+p.id+'/'+[0,1,2,0][p.i]);check(p.picked&&!p.closed,'held in pouch');closePanel()
 });
 await reload();
 await ev(()=>{
  openBoard('mine');const p=activePost();
  check(p.picked&&p.tags.length===1,'lost item and replies persisted');
  if(find('go/'))press('go/');waitVisit('give/');
  const id=['lulu','momo','shio','yuki'][p.i],b=S.bond[id]||0;
  press('give/');check(p.returned&&p.closed&&p.receipt&&(S.bond[id]||0)>b,'resident signed');
  const after=S.bond[id];dispatch('notices/give/'+p.id);check(S.bond[id]===after,'cannot deliver twice');
  const q=posting('thanks');check(q.origin===p.receipt,'thanks points to real case');
  openBoard();acceptPost('thanks');if(find('go/'))press('go/');waitVisit('seal/');press('seal/');
  check(q.receipt&&!activePost()&&bayFacts({uid:q.receipt})[0].source===p.receipt,'physical stamp, source preserved');
  check(!sheet.innerText.includes('隐私'),'no private records in confirmation')
 });
 await snap('thanks');
 await ev(()=>{
  const id=bayEvent({kind:'construction',title:'试验用的真实公开工程',body:'确认张贴前的预览。',actors:['hero'],scope:'public'});
  openBoard('write');clickUI('choose/thanks');check(!sheet.innerText.includes('隐私'),'no private previews');
  const match=Array.from(sheet.querySelectorAll('.nbChoice')).find(x=>x.innerText.includes('试验用的真实公开工程'));
  check(match,'public option');match.click();check(!posting('thanks'),'no silent publish');press('publish/');
  const p=posting('thanks');check(p.mine&&p.origin===id&&p.uid,'user gratitude tied to selected source');
  press('retire/');press('drop/');check(p.release&&!p.receipt,'withdraw without public success')
 })
}


async function shiftAndBuild({ev,snap}){
 await ev(()=>{
  openBoard('write');clickUI('choose/shift');clickUI('preview/shift/1');
  const before=cash,pocket=S.letters.pocket;press('publish/');
  press('accept/');const p=activePost();check(p.i===1&&p.kind==='shift','bakery hiring notice');
  const use=path=>{const b=sheet.querySelector('[data-ui^="'+path+'"]');check(b,'missing '+path);b.click()};
  const privateId=bayEvent({kind:'shift',place:'bakery',title:'私人记录',body:'无效',scope:'private',actors:['hero']});
  check(!noticeAPI.credit('shift','bakery',privateId)&&!S.notices.bread&&!p.closed,'private credits rejected');
  use('shifts/view/1');use('shifts/start/1');until(()=>S.shifts.ticket?.i===1,'bakery work',800);
  const ticket=S.shifts.ticket;
  const choose=key=>use('shifts/act/'+ticket.uid+'_'+ticket.rev+'/'+key);
  for(let i=0;i<3+ticket.rand%3;i++)choose('flour');
  for(let i=0;i<2+ticket.rand%2;i++)choose('fruit');
  choose('knead');closePanel();openBoard('mine');use('shifts/resume');
  until(()=>sheet.querySelector('[data-ui$="/take"]'),'resume bake');
  for(let i=0;i<9+ticket.rand%4;i++)choose('low');
  const last=sheet.querySelector('[data-ui$="/take"]').dataset.ui;choose('take');
  check(!S.shifts.ticket&&p.closed&&p.source&&S.notices.bread?.uid===p.source,'real bakery receipt, one bread');
  check(cash===before+16&&S.letters.pocket===pocket+3,'one payout from original shift');
  dispatch(last);check(!noticeAPI.credit('shift','bakery',p.source)&&cash===before+16&&S.letters.pocket===pocket+3,'no replay');
  openBoard('past');clickUI('read/'+p.id);check(sheet.innerText.includes('原始记录'),'source visible')
 });
 await snap('receipt');
 await ev(()=>{
  openBoard();acceptPost('project');
  const p=activePost(),prior=cash;
  check(p.i===0&&!S.projects.jobs[0].done,'project available');
  const j=S.projects.jobs[0];j.cash=16;j.wood=3;
  sheet.querySelector('[data-ui="projects/view/0"]').click();
  const action=sheet.querySelector('[data-ui^="projects/build/"]');check(action,'join real project');action.click();
  until(()=>j.done&&p.closed,'in-person construction',850);
  check(cash===prior&&bayFacts({uid:p.source})[0].kind==='construction','no automatic donation or second reward');
  check(!noticeAPI.credit('project','dock',p.source),'no project replay');
  openBoard('past')
 });
 await snap('archive')
}


async function invitationAndLetter({ev,snap}){
 await ev(()=>{
  openBoard();acceptPost('invite');const p=activePost();
  const id=['momo','lulu','shio','bubble'][p.i];
  dispatch('notices/join/'+p.id);check(!p.closed,'remote meeting rejected');
  press('go/');check(noticeAPI.busy(id),'resident walk reserved');
  cancel();closePanel();steps(6);check(!noticeAPI.busy(id)&&!p.closed,'manual intervention frees resident');
  openBoard('mine');walkVisit('join/',850);press('join/');
  check(p.closed&&p.receipt&&!noticeAPI.busy(id),'actual meeting')
 });
 await snap('invitation');
 await ev(()=>{
  openBoard();acceptPost('letter');const p=activePost(),b=S.letters,prior=b.pocket,oldCash=cash;
  check(b.job?.i===p.i,'one original job');press('go/');
  until(()=>b.job?.picked,'physical collection',800);
  openBoard('mine');press('go/');until(()=>p.closed&&!b.job,'physical handover and letter reply',800);
  check(b.pocket===prior+10&&cash===oldCash&&p.receipt,'one original errand reward');
  openBoard('past');clickUI('read/'+p.id);check(!find('go/'),'no handover replay')
 });
 await snap('reply')
}


async function interruptions({ev,snap}){
 await ev(()=>{
  openBoard();press('checkin');const v=S.isle.locals[0];
  press('accept/');walkVisit('meet/');press('meet/');
  const p=activePost();clickUI('book/'+p.id+'/0');cancel();openBoard('mine');press('retire/');
  check(!!v.trial,'first tap only asks');press('drop/');
  check(!v.trial&&p.release&&!noticeAPI.reserved(v)&&v.job<0&&freeSeat(0,0)===0,'withdraw frees seat');
  openBoard('write');clickUI('choose/hire');press('preview/');press('publish/');press('accept/');
  if(find('go/'))press('go/');waitVisit('meet/');press('meet/');const p2=activePost();
  clickUI('book/'+p2.id+'/0');waitVisit('hire/');closePanel();
  utc+=195000;steps(5);check(v.trial?.done&&!trialAtStation(v,v.trial,dailyRoutes.get(v.id)),'trial finished but worker has left');
  openBoard('mine');walkVisit('hire/');press('hire/');
  check(!v.savings&&!v.noticeClock.at&&!p2.punch,'not clocked on hire');
  press('retire/');press('drop/');
  check(p2.release&&!v.noticeClock&&v.job===0&&!v.savings,'keeps accepted position, reverts payroll');
  const end=atMinute(utc,840);payday(v,end);
  check(!v.savings&&!v.shifts,'no pay for unsigned notice shift');
  payday(v,end+86400000);check(v.savings>0&&v.shifts===1,'future shifts have original policy');
  openBoard('past')
 });
 await snap('withdraw')
}
async function alternateHire({ev}){
 await ev(()=>{
  openBoard();press('checkin');press('accept/');const p=activePost(),v=lodger(p.i);
  walkVisit('meet/');press('meet/');clickUI('book/'+p.id+'/0');cancel();
  housingAction('hire',v.id+'-2-1');steps(5);
  check(v.job===2&&v.shift===1&&!v.trial&&!v.noticeClock&&p.release&&!p.receipt&&!activePost(),'alternate hire invalidated reservation');
  check(!v.savings,'alternate job no advance salary');
  payday(v,atMinute(utc,1200));check(v.shifts===1&&v.savings>0,'alternate job keeps ordinary pay')
 })
}
async function variants({ev}){
 await ev(()=>{
  for(const kind of ['invite','lost'])for(const i of [2,0,1,3]){
   openBoard('write');clickUI('choose/'+kind);
   const p0=S.notices.items.find(p=>p.kind===kind&&p.i===i&&!p.closed);
   if(p0)clickUI('read/'+p0.id);
   else{clickUI('preview/'+kind+'/'+i);press('publish/')}
   press('accept/');const p=activePost();check(p.kind===kind&&p.i===i,'picked expected post');
   if(kind==='invite'){
    until(()=>find('go/')||find('join/'),'free appointment '+i,450);
    if(find('go/'))walkVisit('join/',850);press('join/')
   }else{
    if(find('go/'))walkVisit('find/',850);clickUI('find/'+p.id+'/'+[0,1,2,0][i]);
    if(i===3){
     press('retire/');press('locker/');waitVisit('drop/');press('drop/');
     check(p.release&&p.returned&&!p.receipt,'pouch cancellation requires physical deposit');continue
    }
    if(find('go/'))walkVisit('give/',850);press('give/')
   }
   check(p.closed&&p.receipt&&!activePost(),'actual case '+kind+' '+i);
   openBoard('write');clickUI('choose/'+kind);check(!find('preview/'+kind+'/'+i),'no same-day farming')
  }
  openBoard('past');check(S.notices.items.filter(p=>p.closed).length<=6&&sheet.querySelectorAll('.nbPin').length<=6,'bounded archive');
  check(JSON.stringify(S.notices).length<15000,'bounded main save')
 })
}
async function night({ev,snap}){
 await ev(()=>{
  S.notices={active:4,bread:{at:-1,uid:9},items:[{},[],null,{id:4,kind:'lost',i:99,at:clock(),accepted:1}]};
  noticeAPI.init();check(!activePost()&&!S.notices.bread&&posting('lost'),'safe damaged-state migration');
  delete S.notices;noticeAPI.init();openBoard();press('checkin');press('accept/');
  const p=activePost(),v=lodger(p.i);
  check(!find('go/')&&!find('meet/')&&v.job<0,'nighttime interview deferred');
  const next=atMinute(utc,1440+545);utc=next;noticeAPI.init();openBoard('mine');
  check(activePost().id===p.id&&find('go/'),'overnight active appointment preserved');
  press('go/');waitVisit('meet/');press('meet/');check(activePost().phase===2,'daytime appointment resumes')
 });
 await snap('morning')
}

async function rescueAndTime({ev,reload}){
 await ev(()=>{
  newPilgrims(true);const v=S.travel.list.at(-1);
  Object.assign(v,{critical:true,vitality:1,until:utc+600000,water:true});
  const funds=cash;openBoard();clickUI('checkin/'+v.id);
  check(lodger(v.id)===v&&v.rescued&&v.vitality===100&&!v.water&&cash===funds&&v.job<0,'free rescue uses original route');
  press('accept/');walkVisit('meet/');press('meet/');const p=activePost();
  clickUI('book/'+p.id+'/1');waitVisit('hire/');press('hire/');waitVisit('handoff/');
  check(p.punch&&!v.savings,'one signed shift, not yet paid');
  closePanel();save()
 });
 await reload();
 await ev(()=>{
  const p=activePost(),v=lodger(p.i),first=workDay(utc),wage=v.job===favoriteJob(v)?12:10;
  check(v.noticeClock.at===p.punch&&v.shifts===0,'clock persisted separately from earnings');
  const late=atMinute(utc,3*1440+840);
  payday(v,late);payday(v,late);
  check(v.savings===wage&&v.shifts===1&&v.paidDay===first+3,'one genuine earlier shift across skipped days');
  utc=atMinute(utc,4*1440+600);
  // The fixture skips four days to exercise payroll. Keep the hero fed through the jump.
  nourish(100);S.travel.next=S.nextInvite=utc+86400000;steps(4);
  openBoard('mine');check(!find('handoff/')&&!find('share/'),'old punch not valid today');
  check(v.shifts===1&&v.savings===wage&&p.punch===v.noticeClock.at,'no retroactive pay');
  if(find('go/'))press('go/');waitVisit('handoff/');
  check(workDay(p.punch)===workDay(utc),'repeat attendance on new shift');
  press('handoff/');check(p.receipt&&!p.shared,'optional bread, genuine handover');
  payday(v,atMinute(utc,840));check(v.savings===wage*2&&v.shifts===2,'new actual shift eligible once')
 })
}

(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
  await testPage(b,390,10,hiring);console.log('PASS interview, reserved seats, escort, trial, payroll, bread, press');
  await testPage(b,320,17,lostAndThanks);console.log('PASS lost item, return, reply, privacy, gratitude, withdrawal');
  await testPage(b,1168,10,shiftAndBuild);console.log('PASS real baking and construction, reward once, source links');
  await testPage(b,390,17,invitationAndLetter);console.log('PASS rendezvous and real street letter');
  await testPage(b,390,17,variants);console.log('PASS four appointment sites, four lost objects and locker');
  await testPage(b,390,10,interruptions);console.log('PASS cancellation while reserved and after accepting a position');
  await testPage(b,390,10,alternateHire);console.log('PASS reassignment through legacy housing');
  await testPage(b,1280,23,night);console.log('PASS night appointment, rollover, damaged and older states');
  await testPage(b,390,10,rescueAndTime);console.log('PASS free rescue, retained attendance, missed time and no-bread handover');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
