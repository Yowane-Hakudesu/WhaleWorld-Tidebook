const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await page.addInitScript(()=>{
  window.requestAnimationFrame=()=>0;let seed=40;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  window.utc=Number(sessionStorage.clock)||+new Date(2026,11,27,10,3);Date.now=()=>utc;
 });
 await page.route('https://whale.invalid/**',r=>r.fulfill({path:path.resolve(__dirname,'../game',path.basename(r.request().url()))}));
 await page.goto('https://whale.invalid/index.html');
 const ev=s=>page.evaluate(s),shot=async name=>{await ev('render()');await page.screenshot({path:path.join(__dirname,'v152-'+name+'.png')})};
 const setup=async()=>await ev(`$('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
  window.step=(n=1)=>{for(let i=0;i<n;i++){now+=95;utc+=95;update(.095)}};
  window.walkAll=()=>{let limit=2200;while(walking&&limit-->0)step();if(limit<=0)throw Error('route timeout')};
  window.debugJob=()=>[map.id,hero.x,hero.y,action,condition,letterRoute?.target,todo.map(o=>o.id),$('hint').textContent,S.letters.job];
  window.check=s=>{if(!s)throw Error(JSON.stringify(debugJob()))};
  window.active=()=>{const j=S.letters.job;letterAction('start',String(j.at));walkAll()};
  window.hideTalk=()=>{closePanel();sideTalk=null;nextPair=now+1e8;S.travel.next=clock()+1e8;for(const o of walkers)o.nextWalk=1e9};hideTalk();step();
  Promise.all(Object.values(textures).map(i=>i.decode()))`);
 await setup();
 await ev("dispatch('tasks');sheet.querySelector('[data-ui=letters]').click()");await shot('board');
 assert.ok(await ev("sheet.querySelectorAll('.postCard').length===3&&sheet.scrollWidth<=sheet.clientWidth+1"));
 await ev("sheet.querySelector('.postCard .major').click()");await shot('taken');
 await ev("window.wallet=cash;window.token=S.letters.job.at;letterAction('start',String(token));step(2);cancel();check(!letterRoute&&!S.letters.job.picked&&!S.letters.pocket);active();check(S.letters.job.picked&&cash===wallet);sessionStorage.clock=utc;save()");
 await page.reload();await setup();
 await ev("check(S.letters.job.picked);window.token=S.letters.job.at;active();check(!S.letters.job&&S.letters.pocket===10);letterAction('start',String(token));check(S.letters.pocket===10);boardPanel()");
 await shot('delivered');
 await ev(`window.wallet=cash;window.did=[];
  for(let i=0;i<8;i++){
   cancel();hideTalk();map=town;hero.x=18;hero.y=23;
   Object.assign(S.letters,{posted:[i],done:[],job:null});
   letterAction('take',S.letters.day+'_'+i);active();check(S.letters.job.picked);
   active();check(!S.letters.job);did.push(i);S.energy=95
  }
  check(cash===wallet&&S.letters.pocket===90);
  dispatch("letters/purse")`);
 await shot('purse');
 await ev("dispatch('letters/replies');check(sheet.querySelectorAll('.replyGrid button').length===8);check(Object.values(S.letters.replies).reduce((s,n)=>s+n.count,0)===9)");await shot('replies');
 await ev(`letterAction('pick','shio');window.money=S.letters.pocket;window.left=remains('chart');
  letterAction('gift');check(walking);fairDay().bought.chart=wares.chart[2];walkAll();check(S.letters.pocket===money&&!S.letters.shopping.paid);
  fairDay().bought.chart=0;letterAction('gift');walkAll();
  check(S.letters.shopping.paid===price('chart')&&remains('chart')===left-1&&S.letters.pocket===money-price('chart')&&cash===wallet);
  letterAction('gift');walkAll();check(!S.letters.shopping&&S.letters.gifts===1&&cash===wallet);
  letterAction('gift');check(S.letters.gifts===1);
  say('me','请记住私人暗号小贝壳');storeEntries([chatEntry('me','私人暗号','<script>secret</script>',utc)]);dayTimeline();check(sheet.innerHTML.includes('私人暗号小贝壳'));
  check(sheet.innerText.indexOf('私人暗号')<0&&!sheet.querySelector('script'));
  `);
 await shot('timeline');
 await ev(`readPress();check(!sheet.innerHTML.includes('私人暗号'));check(sheet.querySelector('.pressStrip'))`);
 await shot('paper');
 await ev("pairPanel('momo_lulu');check(sheet.querySelector('.postMoment'))");await shot('pair');
 await ev(`window.day0=S.letters.day;utc+=86400000;S.fullUntil=utc+86400000;check(refreshBoard().day!==day0);
  letterAction('take',day0+'_0');check(!S.letters.job);
  window.i=S.letters.posted[0];letterAction('take',S.letters.day+'_'+i);
  window.bal=S.letters.pocket;utc+=86400000;S.fullUntil=utc+86400000;refreshBoard();check(S.letters.job.i===i&&!S.letters.posted.includes(i));
  letterAction('cancel',String(S.letters.job.at));check(!S.letters.job&&S.letters.pocket===bal);
  S.hp=4;checkCare(false);letterAction('take',S.letters.day+'_'+S.letters.posted[0]);check(!sendLetter('job'));
  S.hp=100;checkCare(false);closePanel();boardPanel();
  const daytime=utc;utc=+new Date(2026,11,29,23,55);check(sleepDue(clock(),true)?.kind==="夜眠"&&errandPause());utc=daytime;
  S.energy=9;letterAction('delegate',String(S.letters.job.at));check(!walking&&auto&&S.letters.job.auto&&!letterRoute);
  S.energy=90;S.appointment={id:"lulu",at:clock(),due:clock()+30000};check(errandPause().includes("赴约"));S.appointment=null;S.nextInvite=clock()+1e7;cancel();boardPanel();letterAction('delegate',String(S.letters.job.at));check(auto&&walking);
  walkAll();check(S.letters.job.picked);step(74);walkAll();
  check(!S.letters.job&&S.letters.pocket===bal+10);
  check(letterReply('me','零花钱有多少？').includes(String(S.letters.pocket)));
  check(letterContext('rin').every(x=>x.includes('凛')));
  S.letters.free=true;daydream.mode='plans';stopAt=letterRetry=0;check(letterAuto());const remaining=S.letters.pocket;letterAction('free');check(!letterRoute&&!walking&&auto&&!S.letters.shopping.paid&&remaining===S.letters.pocket);`);
 await ev(`check(!S.letters.volunteer);letterAction('volunteer');closePanel();daydream.mode='plans';stopAt=letterRetry=0;
  check(letterAuto()&&S.letters.job.chosen);walkAll();check(S.letters.job.picked);letterAction('volunteer');
  check(!S.letters.job.auto&&S.letters.job.picked);cancel();closePanel();step(8);letterPin();check(!$('letterPin').hidden)`);
 await shot('pin');await page.locator('#letterPin').click();await ev('walkAll();check(!S.letters.job);S.letters.volunteer=true;check(!chooseLetter())');
 await page.setViewportSize({width:320,height:655});
 for(const dest of ['letters','letters/replies','letters/purse','letters/day','letters/pair/momo_lulu']){
  await ev("dispatch('"+dest+"')");
  if(dest==='letters')await shot('narrow');
  if(!await ev('sheet.scrollWidth<=sheet.clientWidth+1'))throw Error(dest+JSON.stringify(await ev("[sheet.scrollWidth,sheet.clientWidth,[...sheet.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>sheet.getBoundingClientRect().right+1).map(e=>[e.nodeName,e.className,e.clientWidth]).slice(0,9)]")))
 }
 assert.deepEqual(errors,[]);console.log('PASS 8 routes, persistence, manual interruption, stock, privacy, daily rollover, unsafe state, auto and gift');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
