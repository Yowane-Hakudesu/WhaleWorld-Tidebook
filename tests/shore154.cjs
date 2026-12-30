// Screenshots are opt-in and use an isolated game origin. No live requests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game')),out=process.env.WHALE_LIVING_SHOTS;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=741;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,9,4);Date.now=()=>utc;
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(dir,path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s),shot=async name=>{if(!out)return;await ev('measureControls();render()');await page.screenshot({path:path.join(out,name+'.png')})};
  const prepare=()=>page.evaluate(async()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,reason)=>{if(!ok)throw Error(reason+' '+JSON.stringify([map.id,hero.face,action,locationName(),sheet.dataset.open,$('hint').textContent]))};
   window.waitFor=(f,msg='run',n=1800)=>{let i=0;while(!f()&&i++<n)step();check(f(),msg)};
   window.persist=()=>{sessionStorage.time=utc;save()};
   window.hit=k=>{const b=sheet.querySelector('[data-ui="'+k+'"]');check(b,'missing '+k);b.click()};
   window.readyLife=async()=>{await Promise.all([...Object.values(textures),...lifeAtlas.values()].map(i=>(i.img||i).decode()));paintLivingCards();render()};
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   await readyLife()
  });
  await prepare();
  await ev(`(async()=>{
   check(!prefs.shellWalk&&!S.ownWish.enabled&&!albumPrefs.enabled,'opt-in defaults');
   window.funds=()=>[cash,cake,S.berry,S.letters.pocket,S.held].join('/');
   window.original=funds();window.shellStart=shells;
   dispatch('people');hit('living');hit('living/walk');hit('living/walk/home');
   check(personalTrip?.target==='sea'&&walking,'route via the beach');
   waitFor(()=>personalTrip?.stage==='act','reach the shell');
   check(livingPose()==='inspect'&&map===town&&hero.x===places.sea.gx&&hero.y===places.sea.gy,'must reach the actual beach');
   step(3);await readyLife()
  })()`);
  await shot('beach-inspect');
  await ev(`step(18);check(livingPose()==='seashell'&&shells===shellStart,'no reward during animation');render()`);
  await shot('beach-shell');
  await ev(`
    dispatch('living');step(150);check(personalTrip.progress<3&&shells===shellStart,'menu must pause progress');
    hit('living/stop');closePanel();step(50);check(!walking&&!personalTrip&&shells===shellStart,'manual stop');
    dispatch('living/walk');hit('living/walk/tower');waitFor(()=>personalTrip?.stage==='act','restart');
    step(12);dispatch('living');check(sheet.querySelector('.lifePause'),'visible active trip');
    sleepGame();utc+=74000;wake();check(!personalTrip&&shells===shellStart,'no offline reward');
    check(sheet.dataset.open==='living'&&!sheet.querySelector('.lifePause'),'clear stale trip controls');
    dispatch('living/walk');hit('living/walk/tower');waitFor(()=>map===tower,'resume destination');
    check(shells===shellStart+1&&S.smallWalk.dest==='tower'&&!personalTrip&&!walking,'exact reward and onward journey');
    const earned=shells;
    check(!coastalWalk('home')&&shells===earned,'no duplicate rewards');check(funds()===original,'cash, held inventory, purse stable');
    persist()
  `);
  await page.reload();await prepare();
  await ev(`
    check(map===tower&&!coastReady()&&S.smallWalk.dest==='tower'&&shells>0,'reload at the lighthouse');
    const d=new Date(clock());d.setDate(d.getDate()+1);d.setHours(10,20,0,0);utc=+d;
    refreshHud();S.fullUntil=utc+24*HOUR;S.energy=95;S.nextInvite=S.travel.next=utc+86400000;
    check(coastReady(),'next day');
    transit(town,12,29,'right');setAuto(true);stopAt=0;daydream.mode='curious';
    check(!coastalWalk('home',true),'needs opt in');
    prefs.shellWalk=true;const block=()=>!coastalWalk('home',true)&&!personalTrip;
    dispatch('sky/'+skies.findIndex(row=>row[0]==='雷雨'));check(block(),'storms');dispatch('sky/0');
    S.appointment={};check(block(),'meeting');S.appointment=null;
    S.energy=17;check(block(),'tired');S.energy=95;
    S.letters.job={auto:true};check(block(),'errand');S.letters.job=null;
    daydream.mode='quiet';check(block(),'quiet');daydream.mode='curious';
    const was=S.fullUntil;S.fullUntil=utc+HOUR;check(block(),'hungry');S.fullUntil=was;
    window.pcBackground=true;check(block(),'background');window.pcBackground=false;
    S.swim={};check(block(),'swim');S.swim=null;
    window.oldShells=shells;
    check(lifeCanMove('shore',true)&&!gustBlocked()&&free(town,12,29),'preconditions '+JSON.stringify([auto,lifeCanMove('shore',true),gustBlocked(),free(town,12,29),weather,seaWeather(),S.mail,S.letters.shopping,healthState(),S.smallWalk,prefs.shellWalk,now,stopAt]));
    startTrip('home');check(personalTrip?.kind==='shore'&&personalTrip.automatic,'nearby automatic detour');
    waitFor(()=>personalTrip?.stage==='act');dispatch('living/walk');hit('living/shells/off');
    check(!personalTrip&&shells===oldShells&&!prefs.shellWalk,'opt out');closePanel();
    cancel();transit(town,12,29,'right');setAuto(true);stopAt=0;prefs.shellWalk=true;daydream.mode='ramble';
    startTrip('home');waitFor(()=>map===home,'auto return');check(shells===oldShells+1&&!personalTrip,'auto picked up only one');
    check(records({kind:'memory',limit:24}).some(x=>x.body.includes('海盐香')),'real local memory');
    cancel();dispatch('chat');hit('extras');hit('praise');
    check(livingPose()==='blush','praise pose');closePanel();step(32);
    for(const [question,checkWord] of [['你想买什么？','攒钱'],['你最近喜欢吃什么？','尝'],['日记桌上摆了什么？','手账'],['今天家务做完了吗？','被子'],['有几张画签？','第一件'],['照片在哪里？','海岛相册']]){
      say('me',question);
      const answer=historyOf('me').at(-1)[1];
      check(answer.includes(checkWord)&&!pending.me&&replyInfo.me.source==='她的生活','local answer '+question+' / '+answer)
    }
    for(const q of ['我喜欢吃什么','请记住我想买什么','今天去哪里','你有多少零钱','我喜欢喝汤'])check(!livingAnswer(q),'unrelated interception '+q);
    check(livingPose()==='think','thought expression');
    persist();
  `);
  console.log('PASS coast, true arrival, interruptions, resume to home and tower, daily limit, local questions and praise');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
