const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=12;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,27,10,3);Date.now=()=>utc;
  });
  await page.route('https://whale.invalid/**',r=>r.fulfill({path:path.resolve(__dirname,'../game',path.basename(r.request().url()))}));
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s);
  const setup=()=>ev(`$('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=95;utc+=95;update(.095)}};
   window.check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([sheet.dataset.open,sheet.scrollWidth,sheet.clientWidth,window.v?.trial]))};
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;nextChat=nextPair=nextStroll=1e9;
   step();Promise.all(Object.values(textures).map(i=>i.decode()))`);
  const shot=async(name)=>{await ev("render();check(sheet.hidden||sheet.scrollWidth<=sheet.clientWidth+1,'overflow')");await page.screenshot({path:path.join(__dirname,'v153-'+name+'.png')})};
  const click=key=>page.locator('#sheet [data-ui="'+key+'"]').first().click({timeout:3500});
  await setup();
  await ev("window.bal=cash;window.expectedVisit=S.travel.next;dispatch('tasks')");await shot('tasks');await click('isle/folk');await shot('invite');
  await click('homebook/invite');
  const id=await ev("window.v=S.isle.locals[0];check(S.travel.next===expectedVisit,'preserve arrival');check(v&&v.job===-1&&!v.trial&&S.isle.autoTrial===false,'admitted');v.id");
  await shot('neighbor');
  await click('homebook/view/'+id);await shot('book');
  await click('homebook/jobs/'+id);await shot('jobs');
  const j=await ev('favoriteJob(v)');
  await click('homebook/try/'+id+'-'+j);await shot('ticket');
  await ev("check(v.trial.job===favoriteJob(v),'wish');window.b0=v.trial.start;homeAction('try',v.id+'-9');check(v.trial.start===b0&&v.trial.job===favoriteJob(v),'no replacement');step(5)");
  await click('homebook/watch/'+id);
  await ev(`for(let i=0;i<3000&&(!v.trial.done||walking);i++)step();
   check(v.trial.done&&map.id===openings[v.trial.job][0]&&cash===bal,'visit finished');homeBook(v)`);
  await shot('craft');
  await click('homebook/hire/'+id);
  await ev(`check(!v.trial&&v.job===favoriteJob(v)&&v.shifts===0&&v.savings===0&&cash===bal,'hire');
   const oldJob=v.job;dispatch('homebook/hire/'+v.id);check(v.job===oldJob&&v.shifts===0,'no rehire');
   window.archiveLines=records({kind:'memory',actor:visitorId(v),limit:100});check(archiveLines.some(r=>r.body.includes('完成了试工')),'archive');
   for(let i=0;i<6;i++){
    const who={...v,story:i};check(homeReply(who,'从哪里来？').includes(oldTrades[i][0])&&homeReply(who,'你的心愿是什么？').includes(openings[favoriteJob(who)][1]),'profile')
   }
   roadChat(v.id);roadSay(v,'你有什么作品？');check(v.dialog.at(-1)[1].includes(craftNames[v.job]),'local answer');
   dispatch('homebook/invite');check(S.isle.locals.length===1,'invite once');
   closePanel();sessionStorage.time=utc;sessionStorage.vid=v.id;save()`);
  await page.reload();await setup();
  await ev(`window.v=lodger(+sessionStorage.vid);check(v.crafts[v.job]&&v.landmarks.length>=3,'migration');
   const nowAt=clock();utc+=4*86400000;payday(v,utc);const money=v.savings;check(money===52,'shift wages');
   payday(v,nowAt);payday(v,utc);check(v.savings===money,'rollback');
   utc=nowAt;newPilgrims();window.v2=S.travel.list.at(-1);admit(v2);check(!v2.crafts?.[v.job]&&!v2.shared,'profiles separated');
   v.partner=v2.id;dailyRoutes.set(v.id,{room:'inn',x:2,y:7,steps:[]});dailyRoutes.set(v2.id,{room:'inn',x:4,y:8,steps:[]});
   mentorMeeting(v,v2,'请教怎么认路');check(v.shared?.id===v2.id&&v2.shared?.id===v.id,'joint memory');
   for(let i=0;i<11;i++)homeEvent(v,'独立测试记号'+i);
   check(v.landmarks.length===8&&!homeContext(v2).近况.some(x=>x.includes('测试记号')),'cap and privacy');
   readPress();check(!sheet.innerText.includes('独立测试记号'),'paper privacy');
   closePanel();check(beginTrial(v2,9),'pre-departure trial');loseLodging(v2);
   check(!v2.trial&&freeSeat(9,0)===0,'departure releases reservation')`);
  await page.setViewportSize({width:320,height:656});
  for(const [k,action] of [['list','isle/folk'],['near','isle/tenant/'+id],['home','homebook/view/'+id],['more','homebook/jobs/'+id],['room','room/view/'+id]]){
   await ev("dispatch('"+action+"')");await shot('thin-'+k)
  }
  assert.deepEqual(errors,[]);
  console.log('PASS invitation, job UI, physical visit, pay, personal stories, archive, pair memory, privacy, reload, 320 and 390px');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
