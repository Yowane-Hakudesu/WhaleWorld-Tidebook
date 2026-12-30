const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin!=='https://whale.invalid')return r.abort();return r.fulfill({path:path.resolve(__dirname,'../game',path.basename(url.pathname))})});
 await page.addInitScript(()=>{
  let seed=32;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,27,23,20);Date.now=()=>utc;
  window.calls=[];window.Harbor={hasAI:()=>true,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};
 });
 await page.goto('https://whale.invalid/index.html');
 const ev=s=>page.evaluate(s);
 const prepare=()=>ev(`$('boarding')?.remove();cancel();closePanel();dispatch('sky/0');S.fullUntil=utc+86400000;S.nextInvite=S.travel.next=utc+86400000;
  window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
  window.check=(x,msg)=>{if(!x)throw Error(msg)};
  nextChat=nextPair=nextStroll=1e9;step();Promise.all(Object.values(textures).map(i=>i.decode()))`);
 await prepare();
 await ev(`for(let i=0;i<60;i++){newPilgrims();check(admit(S.travel.list.at(-1)),'admit'+i)}
  window.a=S.isle.locals;window.v=a[0];window.w=a[1];homeEvent(w,'第二位住客的私密测试记号');step();
  for(const prompt of ['你从哪里来？','工作怎么样？','谁帮过你？','有什么作品？','你住在哪？','你的心愿是什么？','你的积蓄呢？'])roadSay(v,prompt);
  check(!calls.length&&v.dialog.length===7,'local questions');
  roadSay(v,'今天打算怎么过呢？');
  check(calls.length===1&&calls[0].id==='traveler'&&calls[0].旅途手账.来处===oldTrades[v.story][0]&&!JSON.stringify(calls[0]).includes('私密测试记号'),'privacy');
  roadReceive(calls[0].serial,'今晚先拆一件行李。','',18);closePanel();
  for(let i=0;i<60;i++)check(beginTrial(a[i],Math.floor(i/6)),'booking '+i);
  check(new Set(a.map(v=>[v.trial.job,v.trial.seat,v.trial.shift].join('/'))).size===60,'slots');
  for(let k=0;k<10;k++){housingAction('folk',k);check(!sheet.querySelector('[data-ui="homebook/invite"]')&&sheet.scrollWidth<=sheet.clientWidth+1,'floor'+k)}
  closePanel();save()`);
 console.log('60 reservations + 10 floors, 7 local questions and 1 isolated mock prompt, saved characters',await ev('localStorage.game.length'));
 await page.reload();await prepare();
 const result=await ev(`(()=>{
  const a=S.isle.locals;check(a.every(g=>g.trial&&!g.trial.done&&tenantRoom(g)==='inn'),'night');
  utc=atMinute(utc,1440+485);S.fullUntil=utc+86400000;S.travel.next=S.nextInvite=utc+86400000;step(2100);
  const morning=a.filter(g=>g.trial?.done);check(morning.length===30,'morning '+morning.length);
  for(const g of morning)check(endTrial(g,true),'hire');
  utc=atMinute(utc,14*60+5);step(2100);
  const pm=a.filter(g=>g.trial?.done);check(pm.length===30,'afternoon '+pm.length);
  for(const g of pm)check(endTrial(g,true),'hire later');
  check(a.every(g=>g.job>=0&&g.crafts[g.job]&&g.shifts===1-g.shift),'jobs and wages');
  const lengths=[JSON.stringify(pack()).length];
  for(const v of a){
   v.roomStyle={tone:1,lamp:true,display:v.job+1};
   v.crafts=Object.fromEntries(openings.map((_,index)=>[index,utc]));
   v.landmarks=Array.from({length:8},(_,i)=>({at:utc-i,line:'在星灯旅舍与新来的朋友一起分享热汤。'.repeat(2),kind:'friend'}));
   v.dialog=Array.from({length:8},()=>['很久以前我没有来过这个海湾。'.repeat(2),'我在秋天第一次来这里。'.repeat(6)])
  }
  save();lengths.push(JSON.stringify(pack()).length);
  check(localStorage.game.length===lengths[1]&&lengths[1]<600000,'save capacity');
  for(const g of a)g.dialog=Array.from({length:8},()=>['问'.repeat(240),'答'.repeat(600)]);
  lengths.push(JSON.stringify(pack()).length);
  return lengths
 })()`);
 console.log('PASS 30 morning + 30 afternoon commutes, accepted and paid correctly; pack character lengths (play, populated, extreme simulated chats)',result);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
