// Isolated clock and browser storage. Never reads a player's profile or calls an online service.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true});
  const errors=[],origin='https://whale.invalid',ev=s=>page.evaluate(s);
  page.on('pageerror',e=>errors.push(e.stack));
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.cardDraws=new WeakMap();
   const drawImage=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...a){
    if(window.captureAtlas&&this.canvas.id==='view'&&img instanceof HTMLImageElement&&img.src.endsWith('/'+captureAtlas))wakeSources.push(a.slice(0,4).join());
    if(this.canvas.dataset?.living&&img instanceof HTMLImageElement){
     cardDraws.set(this.canvas,{file:new URL(img.src).pathname.slice(1),source:a.slice(0,4)})
    }
    return drawImage.call(this,img,...a)
   };
   let seed=912;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,8,2);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin===origin?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  const shot=async name=>{
   if(!process.env.WHALE_HOME_SHOTS)return;
   await ev('measureControls();update(0);render()');
   await page.screenshot({path:path.join(process.env.WHALE_HOME_SHOTS,name+'.png')})
  };
  const cards=async meal=>{
   await page.waitForFunction(()=>[...sheet.querySelectorAll('[data-living]')].every(c=>c.dataset.state!=='pending'),null,{polling:50,timeout:8000});
   await page.evaluate(food=>{
    for(const name of ['fold','wipe',food]){
     const c=sheet.querySelector('[data-living="'+name+'"]'),row=livingIndex[name],stamp=cardDraws.get(c);
     check(c?.dataset.state==='ready'&&stamp?.file===row.key+'.png','actual atlas '+name);
     const rect=livingRects[row.key][+c.dataset.dress*4+row.i];
     check(stamp.source.join()===rect.slice(0,4).join(),'actual frame '+name)
    }
   },meal)
  };
  const prepare=async()=>{
   assert.deepEqual(errors,[]);
   await page.evaluate(()=>{
    $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
    S.nextInvite=S.travel.next=utc+86400000;nextChat=nextPair=nextStroll=1e9;
    prefs.away=prefs.chatter=prefs.remoteAuto=false;
    for(const o of walkers)o.nextWalk=1e9;
    window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
    window.check=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify([map.id,hero.x,hero.y,S.mood,wind,!!resting,personalTrip?.stage,S.homeLife,healthState(),$('hint').textContent]))};
    window.waitUntil=(fn,msg,n=1100)=>{while(!fn()&&n-->0)step();check(fn(),msg)};
    window.saveTime=()=>{sessionStorage.time=utc;save()};
    window.press=k=>{const el=sheet.querySelector('[data-ui="'+k+'"]');check(el,'button '+k);el.click()};
    window.openLife=()=>{$('tasks').click();press('living');press('houselife');check(sheet.dataset.open==='houselife','house panel')};
    window.beginChore=id=>{openLife();press('houselife/do/'+id);check(personalTrip?.target===id&&sheet.hidden,'start '+id)};
    window.atChore=id=>{
     waitUntil(()=>personalTrip?.stage==='act','reach '+id);
     const o=places[id];check(map===home&&hero.x===o.gx&&hero.y===o.gy&&!walking&&!path.length&&!todo.length,'physical '+id);
     return personalTrip
    };
    window.propImage=id=>{
     const c=document.createElement('canvas'),old=ctx;c.width=256;c.height=128;
     try{ctx=c.getContext('2d');draw(places[id]);return c.toDataURL()}finally{ctx=old}
    };
    window.eaten=()=>S.homeLife.recent.map(v=>v.id);
    window.clearBubble=height=>{
     measureControls();render();
     const b=speechTargets.find(row=>row.id==='me'),z=magnification(),feet=(oy+(hero.y+.84)*V*z)*sy;
     check(b&&(b.y+b.bh<=feet-height*z*sy||b.y>=feet),'speech clear of actor '+height)
    };
    window.fits=()=>{
     const box=sheet.getBoundingClientRect();check(sheet.scrollWidth<=sheet.clientWidth+1,'panel overflow');
     for(const el of sheet.querySelectorAll('button,article,canvas,b,p,small')){
      const b=el.getBoundingClientRect();
      if(b.width)check(b.left>=Math.max(box.left,0)-1&&b.right<=Math.min(box.right,innerWidth)+1,'offscreen '+el.outerHTML.slice(0,80))
     }
    };
    return Promise.all(Object.values(textures).map(i=>i.decode()))
   })
  };
  const reload=async()=>{await page.reload();await prepare()};
  await page.goto(origin+'/index.html');await prepare();
  await ev(`
   check(!eaten().length&&S.homeLife.bed===-1&&S.homeLife.window===-1,'fresh state');
   const old=pack();delete old.S.homeLife;localStorage.setItem('whale.town1',JSON.stringify(old));
  `);
  await reload();
  await ev(`
   check(!eaten().length&&S.homeLife.bed===-1&&S.homeLife.window===-1,'legacy save');
   openLife();check(sheet.scrollWidth<=sheet.clientWidth+1,'phone layout')
  `);
  await cards('taste');await shot('panel');
  for(const [width,height] of [[320,640],[390,844],[360,780]]){
   await page.setViewportSize({width,height});
   await ev('resize();fits()');if(width===320)await shot('small')
  }
  await ev(`
   closePanel();
   window.day0=workDay(clock());S.mood=60;shells=2;window.budget=[cash,cake,shells,S.letters.pocket].join();
   beginChore('bed');check(map===town&&walking&&path.length,'walk from town');
   step(2);cancel();step(4);
   check(!personalTrip&&S.homeLife.bed<day0&&S.mood===60,'cancel while walking');
   beginChore('bed');window.bedTrip=atChore('bed');
   check(!resting&&S.homeLife.bed<day0&&S.mood===60&&livingPose()==='rub','arrive is not a reward');
   check(bedTrip.style.frames.includes('rub')&&bedTrip.style.frames.includes('fold'),'morning motion');
   window.beforeBed=propImage('bed');step(21);check(livingPose()==='fold','fold pose')
  `);
  await shot('fold');
  await ev(`
   waitUntil(()=>!personalTrip,'finish bed');
   check(propImage('bed')!==beforeBed&&S.homeLife.bed===day0&&S.mood===63,'one reward, changed quilt');
   check(S.book.events.some(e=>e.note.includes('叠')),'recorded day');
   check(!finishChore(bedTrip)&&S.mood===63,'stale finish');
   dispatch('houselife/do/bed');check(!personalTrip,'no duplicate');
   dispatch('sky/2');closePanel();refreshHud();
   beginChore('window');const wipe=atChore('window');
   check(wipe.style.pose==='wipe'&&wipe.style.line.includes('雨'),'rain action');
   window.beforePane=propImage('window');step(11);check(livingPose()==='wipe','wipe pose');cancel();step(40);
   check(S.homeLife.window<day0&&S.mood===63&&!wind&&!resting,'cancel halfway');
   beginChore('window');atChore('window');step(12);sleepGame();step(48);wake();dispatch('sky/2');
   check(!personalTrip&&S.homeLife.window<day0&&S.mood===63&&!wind,'sleep interrupts without reward');
   beginChore('window');atChore('window');step(14);clearBubble(55)
  `);
  await shot('wipe');
  const days=await ev(`
   waitUntil(()=>!personalTrip,'finish window');
   check(propImage('window')!==beforePane&&S.homeLife.window===day0&&S.mood===63,'second chore, no extra reward');
   check(!wind&&!S.counts.window&&[cash,cake,shells,S.letters.pocket].join()===budget,'chime, mission, wallets untouched');
   check(!resting&&!S.slumber,'not sleeping');
   saveTime();[S.homeLife.bed,S.homeLife.window]
  `);
  await shot('room');
  await reload();
  assert.deepEqual(await ev('[S.homeLife.bed,S.homeLife.window]'),days);
  await ev(`
   openLife();check(!sheet.querySelector('[data-ui^="houselife/do/"]'),'still complete');
   press('living');check(sheet.querySelector('[data-ui="houselife"]'),'back to life');closePanel();
   check(S.mood===63,'no reward on load');
   check(homeLifeSummary().includes("收拾好了"),"finished summary")
  `);
  console.log('PASS phone layouts 320/360/390, real UI and atlas cells, legacy save, walking, interruption, daily reward, room props and reload');
  await ev(`
   utc=+new Date(2026,11,29,8,12);S.fullUntil=utc+22*HOUR;S.energy=91;S.mood=66;wind=true;chooseWish();
   S.nextInvite=S.travel.next=utc+86400000;dispatch('sky/2');
   step(125);check(!auto&&!homeLifeAuto(),'manual mode');
   setAuto(true);stopAt=0;
   window.pcBackground=true;check(!homeLifeAuto(),'tray');window.pcBackground=false;
   S.fullUntil=utc+4*HOUR;check(!homeLifeAuto(),'too hungry');openLife();check(sheet.querySelector('article button').dataset.ui==='care','hungry shows care first');closePanel();S.fullUntil=utc+22*HOUR;
   S.energy=10;check(!homeLifeAuto(),'too tired');S.energy=91;
   openLife();check(!homeLifeAuto(),'in menu');closePanel();
   waitUntil(()=>personalTrip?.kind==='chore','autonomous chore');
   check(personalTrip.target==='window'&&personalTrip.automatic,'rain morning picks window');
   atChore('window');waitUntil(()=>!personalTrip,'auto done');
   check(S.homeLife.window===workDay(clock())&&S.homeLife.bed<workDay(clock())&&S.mood===69&&wind&&shells===2,'automatic reward');
   now+=360000;stopAt=0;check(!homeLifeAuto(),'only one automatic chore');
   cancel();utc=+new Date(2026,11,29,20,38);dispatch('sky/0');S.fullUntil=utc+12*HOUR;
   beginChore('bed');const nightBed=atChore('bed');
   check(nightBed.style.line.includes('睡前')&&!nightBed.style.frames.includes('rub'),'night variation');
   step(9);openLife();const elapsed=nightBed.progress;step(54);check(nightBed.progress===elapsed,'menu freezes actions');
   press('houselife/stop');check(!personalTrip&&S.homeLife.bed<workDay(clock()),'stop button');
   closePanel();beginChore('bed');atChore('bed');waitUntil(()=>!personalTrip,'night manual');
   check(S.mood===69&&S.homeLife.bed===workDay(clock()),'manual all day, bonus shared');
   cancel();go('bed');waitUntil(()=>resting?.o===places.bed,'normal bed still works');step(30);
   const occupied=propImage('bed'),made=S.homeLife.bed;S.homeLife.bed=-1;
   check(propImage('bed')===occupied,'no folded blanket over sleeper');S.homeLife.bed=made;cancel()
  `);
  console.log('PASS foreground, hunger and rest gates, weather, manual night, stop and normal sleep');
  await ev(`
   closePanel();cancel();S.fullUntil=utc+8*HOUR;S.berry=6;cake=4;
   check(!eaten().length&&!preferredSnack(),'neutral initially');
   openLife();press('care');press('care/berry');
   check(eaten().join()==='berry'&&S.berry===5&&!preferredSnack()&&livingPose()==='berry','care meal');
   dispatch('bag');press('pocket/view/berry');press('pocket/eat/berry');closePanel();
   check(eaten().join()==='berry,berry'&&preferredSnack()==='berry'&&S.berry===4,'repeated food');
   openLife();check(sheet.textContent.includes('最近偏爱海莓')&&sheet.textContent.includes('有 2 次'),'explains preference');
   press('pocket/view/berry');check(sheet.dataset.open==='inspect','food detail');closePanel();
   check(snack()&&S.berry===3&&cake===4&&homeTaste().tired&&preferredSnack()==='cake','three of a kind');
   step(6);openLife();check(sheet.textContent.includes('想换个口味'),'variety feedback');
   check(sheet.scrollWidth<=sheet.clientWidth+1,'no horizontal overflow');
   sheet.scrollTop=sheet.scrollHeight
  `);
  await cards('berry');await shot('taste');
  await page.setViewportSize({width:320,height:640});await ev('resize();fits();sheet.scrollTop=sheet.scrollHeight');
  await shot('small-taste');await page.setViewportSize({width:360,height:780});
  await ev(`
   closePanel();check(snack()&&cake===3&&eaten().join()==='berry,berry,berry,cake','alternate snack');
   check(preferredSnack()==='berry','recent favorite');
   S.fullUntil=utc+4*HOUR;check(!preferredSnack()&&snack()&&cake===2&&S.berry===3,'hungry takes larger portion');
   S.fullUntil=utc-500;checkCare(false);check(healthState()==='faint'&&!preferredSnack(),'fainted');
   care();press('care/cake');
   check(!healthState()&&cake===1&&eaten().at(-1)==='cake','urgent feed');
   check(homeTaste().favorite==='cake'&&preferredSnack()==='berry','tie goes to latest and variety still applies');
   const before=eaten().join();cash=0;S.goods={soupCup:1,tea:2,soda:1,plum:1};S.fullUntil=utc+HOUR;
   dispatch('goods/soda/use');closePanel();care();dispatch('care/meal');closePanel();
   check(eaten().join()===before&&S.goods.soda===1,'denied purchases and drinks leave no history');
   S.fullUntil=utc+10*HOUR;
   for(const id of ['soupCup','tea','plum','soda']){
    const previous=eaten();dispatch('goods/'+id+'/use');closePanel();
    check(eaten().join()===previous.concat(id).slice(-8).join()&&livingPose()===mealPose(id),'one taste per use '+id)
   }
   const ids=eaten().join();dispatch('goods/tea/use');closePanel();
   check(eaten().join()===ids&&S.goods.tea===1,'already active');
   S.aid=1;care();press('care/parcel');check(eaten().at(-1)==='parcel'&&livingPose()==='bento','friend lunch');
   cake=S.berry=cash=0;care();press('care/porridge');check(eaten().at(-1)==='porridge'&&livingPose()==='soup','porridge');
   cash=6;care();press('care/meal');check(cash===1&&eaten().at(-1)==='meal','paid soup');
   check(eaten().length===8,'history cap');
   const prior=eaten().join();cash=100;dispatch('fair/food');waitUntil(()=>sheet.dataset.open==='fair'&&map===shop,'reach shop');
   press('goods/cake/buy');check(cake===1&&eaten().join()===prior,'buying is not eating');
   press('fair/sell');press('goods/cake/sell');check(cake===0&&eaten().join()===prior,'selling is not eating');
   press('fair/food');press('goods/cake/buy');press('goods/cake/buy');closePanel();
   dispatch('goods/cake/use');closePanel();
   check(cake===1&&eaten().join()===prior.split(',').slice(1).concat('cake').join(),'cake item records once');
   go('picnic');waitUntil(()=>!walking,'picnic');
   check(!cake&&eaten().slice(-2).join()==='cake,cake'&&S.counts.picnic,'shared picnic');
   for(const tide of [true,false]){
    const id=walkers.find(o=>!(S.cool[o.id]>clock())).id;
    S.appointment={id,tide,at:clock(),due:clock()+50000};
    const previous=eaten();dispatch('days');press('days/invite');waitUntil(()=>!S.appointment,'friend invitation');
    check(dayScene?.kind==='invite'&&eaten().join()===(tide?previous:previous.slice(1).concat('snack')).join(),'only an actual shared snack counts');
    step(130)
   }
   closePanel();saveTime()
  `);
  const meals=await ev('eaten()');await reload();
  assert.deepEqual(await ev('eaten()'),meals);
  await ev(`
   const h=S.homeLife,day=workDay(clock());
   h.recent=[{id:'berry',day:day-7},null,{id:'constructor',day},{id:'<img>',day},{id:'cake',day:day+1},{id:'tea',day}];
   h.bed='today';h.window=1e10;initHomeLife();
   check(eaten().join()==='tea'&&S.homeLife.bed===-1&&S.homeLife.window===-1,'sanitize save');
   utc+=7*24*HOUR;check(!homeTaste().total&&!homeTaste().favorite,'seven day expiry')
  `);
  console.log('PASS eating, preference, variety, rescue, rejected uses, shop, picnic, invitations, persistence, malformed saves and expiry');
  // Use the real bed and scheduler. Advance the isolated wall clock only after
  // the character has reached the bed, so the existing sleep logic still owns waking.
  const wakeArt=async(name,tag=name)=>{
   await page.evaluate(async pose=>{
    const row=livingIndex[pose];
    check(row&&livingPose()===pose&&livingMoment?.waking,'wake pose '+pose);
    await livingImage(row.key).decode();step(3);
    window.captureAtlas=row.key+'.png';window.wakeSources=[];render();window.captureAtlas='';
    const rect=livingRects[row.key][dressIndex()*4+row.i].slice(0,4).join();
    check(wakeSources.includes(rect),'wake map frame '+pose);clearBubble(40);
    check(stopAt-now<=6000,'no extra idle time')
   },name);
   await shot('wake-'+tag)
  };
  await page.evaluate(()=>{
   window.sleepAt=(when,weatherIndex=0,kind='',energy=62)=>{
    cancel();closePanel();utc=when;S.fullUntil=utc+24*HOUR;S.energy=energy;S.hp=96;S.mood=64;
    S.ready.sleepBonus=S.wakeGrace=0;S.nextInvite=S.travel.next=utc+86400000;
    S.needsFriend=false;S.appointment=null;checkCare(false);dispatch('sky/'+weatherIndex);
    if(kind){
     setAuto(true);checkRoutineAt=0;check(planSleep(),'schedule '+kind)
    }else go('bed');
    waitUntil(()=>resting?.o===places.bed,'bed at '+new Date(when));
    check(kind?S.slumber?.kind===kind&&resting.scheduled:!resting.scheduled,'sleep type '+kind)
   };
   window.riseButton=()=>$('restBar').querySelector('[data-ui="rise"]').click();
   window.awake=()=>waitUntil(()=>!resting,'wake',300);
   window.wakeStats=()=>[S.energy,S.hp,S.mood,S.fullUntil,cash,cake,shells,S.letters.pocket,S.usage.calls].join();
   window.wakeMsg=()=>voicesOnMap.get('me')?.text;
   prefs.chatter=prefs.bubbles=true;
   sleepAt(+new Date(2026,11,30,8,15));step(190);window.afterRest=wakeStats();awake();
   check(wakeStats()===afterRest&&wakeMsg()?.includes('头发'),'ordinary rest response without additional bonus')
  });
  await wakeArt('bedhair','short');
  await ev(`
   go('table');check(walking&&!livingPose(),'take over immediately');
   sleepAt(+new Date(2026,11,30,14,25));step(190);
   speak('me','今天约好要去码头。',4800);awake();check(wakeMsg()==='今天约好要去码头。','pending voice preserved');
   check(livingPose()==='rub','afternoon rub');
   sleepAt(+new Date(2026,11,30,16,20));step(190);playPose('wave',2500);awake();
   check(!livingPose()&&pose==='wave'&&poseEnd>now,'manual action wins');
   sleepAt(+new Date(2026,11,30,20,32));step(16);
   const prior=wakeStats();riseButton();const voice=wakeMsg();awake();
   check(prior===wakeStats()&&!S.wakeGrace&&wakeMsg()===voice&&voice.includes('尾巴'),'manual rise keeps previous response')
  `);
  await wakeArt('drink');
  await ev(`
   sleepAt(+new Date(2026,11,30,23,42),4,'夜眠',20);step(26);
   const oldMood=S.mood;riseButton();const grace=S.wakeGrace,voice=wakeMsg();riseButton();awake();
   check(S.mood===oldMood-2&&morningFace.grumpy&&morningFace.end>now&&sceneAct()===1,'one original grumpy reaction');
   check(!S.slumber&&S.wakeGrace===grace&&grace-utc>29*60000&&wakeMsg()===voice&&voice.includes('梦'),'called sleep rules and voice')
  `);
  await wakeArt('startle');
  await ev(`
   sleepAt(+new Date(2026,11,31,23,42),0,'夜眠');step(56);
   utc=S.slumber.until-1800;awake();
   check(S.energy===100&&!S.slumber&&S.wakeGrace-utc>4*60000&&S.wakeGrace-utc<=5*60000&&
    wakeMsg()==='睡饱啦，开窗听听今天的海风。','natural morning schedule unchanged')
  `);
  await wakeArt('bedhair');
  await ev(`
   sleepAt(rhythm(+new Date(2027,0,1,12)).noon+2000,0,'午睡',24);step(56);
   utc=S.slumber.until-1800;awake();
   check(S.energy>=70&&!S.slumber&&wakeMsg()==='这一觉真舒服。','natural nap schedule unchanged')
  `);
  await wakeArt('pillow');
  await ev(`
   sleepAt(+new Date(2027,0,1,16));step(40);cancel();check(!resting&&!livingMoment,'interrupted rest');
   sleepAt(+new Date(2027,0,1,17));step(40);S.fullUntil=utc-100;step(8);
   check(!resting&&!livingMoment&&healthState()==='faint','care before gesture');
   sleepAt(+new Date(2027,0,1,23,45),0,'夜眠');step(56);const due=S.slumber.until;sleepGame();utc=due+1000;wake();
   check(!resting&&!livingMoment&&!S.slumber&&S.energy===100,'offline wake cannot replay an animation')
  `);
  console.log('PASS bed wake, interruption, manual action, active voice, sleepy mood, night drink, thunder, nap, schedule, care and offline resume');
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
