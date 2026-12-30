// Isolated, offline Edge regression. WHALE_GAME_DIR may point at extracted APK assets.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_OWN_SHOTS;
// The desktop scripts are real. Only the local Electron bridges are replaced.
async function desktopCheck(browser){
 const pc=await browser.newPage({viewport:{width:1168,height:780}}),errors=[];
 pc.on('pageerror',e=>errors.push(e.message));
 let release,attempts=0,printAttempts=0;
 const pending=new Promise(resolve=>release=resolve);
 await pc.route('**/*',async r=>{
  const u=new URL(r.request().url()),file=path.basename(u.pathname);
  if(u.origin!=='https://whale.invalid'){errors.push('external request');return r.abort()}
  if(file==='littlethings.png'&&++attempts===1)return r.abort();
  if(file==='wishcards.png'&&++printAttempts===1)return r.abort();
  if(file==='purchases.png')await pending;
  return r.fulfill({path:path.join(root,file)})
 });
 await pc.addInitScript(()=>{
  let seed=2154;
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  window.utc=+new Date(2026,11,28,9,14);Date.now=()=>utc;window.requestAnimationFrame=()=>0;
  window.pcEvents={};
  window.whalePC={on:(id,f)=>pcEvents[id]=f,command(){},notice(){}};
  window.Harbor={load:()=>localStorage.saved||'null',save:v=>localStorage.saved=v,motion(){},hasAI:()=>false,notificationsOn:()=>true}
 });
 const capture=async name=>{
  await pc.waitForFunction(()=>!livingPose()||livingReady(livingPose()),null,{polling:40,timeout:6000});
  await pc.evaluate(()=>{measureControls();render()});
  if(shots)await pc.screenshot({path:path.join(shots,name+'.png')})
 };
 await pc.goto('https://whale.invalid/index.html',{waitUntil:'domcontentloaded'});
 await pc.evaluate(()=>{
  $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');prefs.sound=false;
  S.letters.pocket=85;S.nextInvite=S.travel.next=utc+86400000;
  window.clickUI=k=>sheet.querySelector('[data-ui="'+k+'"]').click();
  window.steps=n=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
  window.toCounter=()=>{
   const g=S.ownWish.goal;dispatch('wishlife');clickUI('wishlife/buy/'+g.item+'_'+price(g.item));
   let i=800;while(personalTrip?.stage==='walk'&&i-->0)steps(1);
   if(personalTrip?.stage!=='act'||map!==shop)throw Error('counter missing')
  }
 });
 await pc.keyboard.press('h');
 await pc.waitForFunction(()=>$('livingRetry')&&!$('livingRetry').hidden&&sheet.querySelector('[data-living=wish]')?.dataset.state==='pending',null,{polling:40,timeout:6000});
 await pc.evaluate(()=>{clickUI('wishlife');$('livingRetry').click()});release();
 await pc.waitForFunction(()=>[...sheet.querySelectorAll('[data-lifegood],[data-living]')].every(c=>c.dataset.state==='ready')&&$('livingRetry')?.hidden,null,{polling:40,timeout:6000});
 assert.equal(attempts,2);
 assert.ok(await pc.evaluate(()=>document.body.classList.contains('pc')&&sheet.dataset.open==='ownwish'&&sheet.scrollWidth<=sheet.clientWidth+1));
 await capture('pc-wish');
 await pc.setViewportSize({width:420,height:730});
 await pc.evaluate(()=>pcEvents.compact(true));
 assert.ok(await pc.evaluate(()=>sheet.scrollWidth<=sheet.clientWidth+1));
 await capture('pc-mini');
 await pc.setViewportSize({width:1168,height:780});
 await pc.evaluate(()=>{pcEvents.compact(false);toCounter();steps(7)});
 await capture('pc-counter');
 await pc.keyboard.press('a');
 assert.ok(await pc.evaluate(()=>{steps(8);return !personalTrip&&S.letters.pocket===85&&!carryingWish()}));
 assert.ok(await pc.evaluate(()=>{
  toCounter();steps(25);pcEvents.background(true);pcEvents.pulse();pcEvents.background(false);steps(15);
  return !personalTrip&&S.letters.pocket===85&&!carryingWish()
 }));
 assert.ok(await pc.evaluate(()=>{
  toCounter();steps(40);
  return carryingWish()&&personalTrip?.target==='table'&&S.letters.pocket===85-S.ownWish.goal.paid
 }));
 await capture('pc-return');
 assert.ok(await pc.evaluate(()=>{
  steps(360);return map===home&&S.ownWish.display&&Object.keys(S.ownWish.collection).length===1&&S.letters.book.length===1
 }));
 await capture('pc-desk');
 assert.ok(await pc.evaluate(()=>{
  dispatch('wishlife');clickUI('wishlife/card/'+S.ownWish.display);
  return ownCardsWaiting()===1&&sheet.dataset.open==='owncard'&&sheet.scrollWidth<=sheet.clientWidth+1
 }));
 await pc.waitForFunction(()=>$('livingRetry')&&!$('livingRetry').hidden&&sheet.querySelector('[data-lifeprint]')?.dataset.state==='error',null,{polling:40,timeout:6000});
 await pc.evaluate(()=>$('livingRetry').click());
 await pc.waitForFunction(()=>!sheet.querySelector('[aria-busy=true]')&&sheet.querySelector('[data-lifeprint]')?.dataset.state==='ready',null,{polling:40,timeout:8000});
 assert.equal(printAttempts,2);
 await capture('pc-card');
 // Background IPC can arrive before the DOM visibility event.
 assert.ok(await pc.evaluate(()=>{
  closePanel();steps(40);follow();render();
  window.Harbor.photoRead=()=> 'null';
  window.Harbor.photoWrite=()=>{throw Error('photo after background')};
  initPhotoBook();dispatch('photolife');clickUI('photolife/snap');
  if(!albumShot)return false;
  pcEvents.background(true);utc+=700;pcEvents.background(false);steps(9);render();
  return !albumShot&&livingPose()!=='camera'&&sheet.hidden&&albumRows?.length===0
 }));
 assert.deepEqual(errors,[]);await pc.close()
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:320,height:670},isMobile:true,hasTouch:true});
  const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.origin!=='https://whale.invalid'){external.push(u.origin);return r.abort()}
   return r.fulfill({path:path.join(root,path.basename(u.pathname))})
  });
  await page.addInitScript(()=>{
   let seed=154;
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.utc)||+new Date(2026,11,28,9,4);
   Date.now=()=>utc;window.requestAnimationFrame=()=>0
  });
  const prepare=()=>page.evaluate(()=>{
   $('boarding')?.remove();closePanel();dispatch('sky/0');
   window.check=(ok,msg)=>{
    if(!ok)throw Error(msg+' '+JSON.stringify({map:map.id,pos:[hero.x,hero.y],walking,trip:personalTrip?.stage,
     target:personalTrip?.target,goal:S.ownWish?.goal,hint:$('hint').textContent,condition,action,wallet:S.letters.pocket}))
   };
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.until=(f,msg='route timeout')=>{let i=1600;while(!f()&&i-->0)step();check(f(),msg)};
   window.clickUI=id=>{
    const el=sheet.querySelector('[data-ui="'+id+'"]');check(el,'missing '+id);el.click()
   };
   window.pickOwn=id=>{
    dispatch('wishlife');if(S.ownWish.goal?.item!==id)clickUI('wishlife/pick/'+id);
    check(S.ownWish.goal.item===id,'goal selection')
   };
   window.buyOwn=()=>{
    dispatch('wishlife');const id=S.ownWish.goal.item;
    clickUI('wishlife/buy/'+id+'_'+price(id));
    check(personalTrip?.target==='store'&&walking,'purchase did not start')
   };
   window.moveTime=t=>{
    utc=t;S.fullUntil=utc+3*86400000;S.nextInvite=S.travel.next=utc+86400000;
    S.energy=97;S.hp=S.mood=100;refreshBoard();checkCare(false);dispatch('sky/0')
   };
   window.movePrice=(id,test)=>{
    let s=fairSlot()+1;while(!test(price(id,s))&&s<fairSlot()+10)s++;
    check(test(price(id,s)),'could not find market slot');moveTime(s*1800000+30000)
   };
   window.oldWallet=()=>JSON.stringify([cash,cake,shells,S.held,S.goods,S.berry,S.pearl,S.fish,S.spent]);
   window.personalDebits=()=>S.letters.book.filter(e=>e.amount<0&&e.text.startsWith('给自己'));
   window.cardBalance=()=>JSON.stringify([oldWallet(),S.letters.pocket,S.letters.book,S.letters.gifts,S.mood,S.energy,S.bond]);
   window.acceptOwnCard=id=>{
    const c=S.ownWish.collection[id].card,k='wishlife/accept/'+id+'_'+c.at;
    const initial=cardBalance(),count=ownCardsWaiting(),accepted=utc;
    clickUI(k);utc+=1100;dispatch(k);
    check(c.taken===accepted&&ownCardsWaiting()===count-1&&!sheet.querySelector('[data-ui^="wishlife/accept/"]'),'accept once');
    check(initial===cardBalance()&&sheet.innerText.includes(c.text),'no reward or item mutation');
    check(records({kind:'event',actor:'me',query:'你收下了我画的「'+c.title+'」'}).length===1,'single acknowledgment in private history')
   };
   window.keepSave=()=>{sessionStorage.utc=utc;save()};
   window.autoReady=()=>{
    closePanel();if(!auto)setAuto(true);daydream.mode='plans';daydream.changeAt=now+300000;
    stopAt=ownRetry=0;S.ownWish.enabled=true
   };
   window.isNarrow=()=>check(sheet.scrollWidth<=sheet.clientWidth+1,'horizontal overflow');
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextPair=now+1e8;for(const o of walkers)o.nextWalk=1e9;
   prefs.remoteAuto=false;prefs.away=false;step()
  });
  const shot=async name=>{
   await page.waitForFunction(()=>!sheet.querySelector('[aria-busy=true]')&&[...sheet.querySelectorAll('img')].every(i=>i.naturalWidth)&&
    [...sheet.querySelectorAll('[data-lifegood],[data-living],[data-lifeprint]')].every(el=>el.dataset.state==='ready')&&
    (!S.ownWish.display||livingLoad('')==='ready'),null,{polling:40,timeout:10000});
   if(!shots)return;
   fs.mkdirSync(shots,{recursive:true});
   await page.evaluate(()=>{measureControls();render()});
   await page.screenshot({path:path.join(shots,name+'.png')})
  };
  await page.goto('https://whale.invalid/index.html');await prepare();
  await page.evaluate(()=>{
   check(!S.ownWish.enabled&&!S.letters.pocket&&!personalTrip,'initial state');
   pickOwn('chart');pickOwn('stamp');isNarrow();
   check(!sheet.querySelector('[data-ui^="wishlife/buy/"]'),'unfunded purchase');
   check(sheet.textContent.includes('跑腿')&&sheet.querySelector('[data-ui=living]'),'navigation');
   S.goods={stamp:2,ribbon:1};S.held='stamp';sessionStorage.wallet=oldWallet();
   // Simulate an existing save without any fields from this feature.
   delete S.ownWish;keepSave()
  });
  await page.reload();await prepare();
  await page.evaluate(()=>{
   check(S.ownWish.goal&&!S.ownWish.enabled&&oldWallet()===sessionStorage.wallet,'old save migration');
   cancel();closePanel();
   for(let i=0;i<2;i++){
    const b=refreshBoard(),j=b.posted.find(k=>!b.done.includes(k));
    check(takeLetter(j),'accept errand');
    check(sendLetter('job'),'collect errand');until(()=>!walking);
    check(b.job?.picked&&sendLetter('job'),'deliver errand');until(()=>!walking);
    check(!b.job&&b.pocket===10*(i+1),'errand earnings')
   }
   check(!S.letters.free&&!S.letters.volunteer&&oldWallet()===sessionStorage.wallet,'independent source of funds');
   pickOwn('stamp');isNarrow();
   check(sheet.querySelector('[data-lifegood=stamp]')&&sheet.querySelector('[data-living=wish]'),'wish artwork')
  });
  await shot('purse-320');
  await page.evaluate(()=>{
   const b=S.letters;
   b.shopping={item:'stamp',who:'rin',paid:0};
   dispatch('wishlife');check(!sheet.querySelector('[data-ui^="wishlife/buy/"]'),'reserved gift funds');
   b.pocket=150;fairDay().bought.stamp=wares.stamp[2]-1;dispatch('wishlife');
   check(sheet.textContent.includes('留给朋友')&&!startOwn(false),'last item reserved');
   b.shopping=null;fairDay().bought.stamp=0;
   buyOwn();step(3);cancel();step(5);
   check(!personalTrip&&!walking&&b.pocket===150&&!personalDebits().length,'cancel while walking');
   movePrice('stamp',v=>v<=13);buyOwn();
   const low=price('stamp');movePrice('stamp',v=>v>low);
   until(()=>!personalTrip);check(b.pocket===150&&!carryingWish()&&!personalDebits().length,'price increase');
   buyOwn();until(()=>personalTrip?.stage==='act');
   check(map===shop&&hero.x===places.store.gx&&hero.y===places.store.gy&&b.pocket===150,'no advance charge');
   fairDay().bought.stamp=wares.stamp[2];until(()=>!personalTrip);
   check(!carryingWish()&&b.pocket===150&&!personalDebits().length,'sold out during comparison');
   fairDay().bought.stamp=0;buyOwn();until(()=>personalTrip?.stage==='act');
   b.pocket=0;until(()=>!personalTrip);check(!carryingWish()&&!personalDebits().length,'balance changed during comparison');
   b.pocket=150;buyOwn();until(()=>personalTrip?.stage==='act');
   const interrupted=personalTrip;
   dispatch('wishlife');step(52);
   check(personalTrip===interrupted&&interrupted.progress===0&&!personalDebits().length,'menu pauses counter timer');
   clickUI('wishlife/pause');closePanel();finishOwn(interrupted);
   check(!personalTrip&&!personalDebits().length,'cancel during comparison');
   buyOwn();until(()=>personalTrip?.stage==='act');step(6);sleepGame();wake();
   check(!personalTrip&&!walking&&!carryingWish()&&!personalDebits().length,'no background payment');
   movePrice('stamp',v=>v>=16);buyOwn();until(()=>personalTrip?.stage==='act');
   const sale=personalTrip,old=price('stamp');movePrice('stamp',v=>v<old);
   const cost=price('stamp'),left=remains('stamp');
   until(()=>carryingWish(),'parcel receipt');
   check(personalTrip?.target==='table'&&walking&&S.letters.pocket===150-cost,'discount applied and returning');
   finishOwn(sale);check(remains('stamp')===left-1&&personalDebits().length===1&&S.letters.pocket===150-cost,'duplicate debit');
   check(oldWallet()===sessionStorage.wallet&&!S.letters.gifts&&!S.letters.shopping,'player and gifts untouched');
   sessionStorage.cost=cost;step(2);cancel();
   check(carryingWish()&&!personalTrip&&!S.ownWish.display,'paid parcel interrupted');
   moveTime(utc+86400000);keepSave()
  });
  await page.reload();await prepare();await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
   const g=S.ownWish.goal;
   check(carryingWish()&&g.item==='stamp'&&g.paid===+sessionStorage.cost&&!personalTrip,'cross-day parcel restore');
   dispatch('wishlife');isNarrow();
   check(!sheet.querySelector('[data-ui^="wishlife/pick/"],[data-ui^="wishlife/buy/"]'),'parcel cannot be exchanged')
  });
  await shot('parcel');
  await page.evaluate(()=>{
   clickUI('wishlife/home/stamp');until(()=>personalTrip?.stage==='act');
   check(map===home&&hero.x===places.table.gx&&hero.y===places.table.gy,'real table');
   check(personalTrip.style.frames.join()==='arrange,write,offer','first display action sequence');
   step(33);check(livingPose()==='offer'&&!ownCardsWaiting(),'no premature gift');
   cancel();check(!S.ownWish.display&&carryingWish()&&!ownCardsWaiting(),'interrupted arrangement');
   dispatch('wishlife');clickUI('wishlife/home/stamp');until(()=>personalTrip?.stage==='act');
   const place=personalTrip;until(()=>!personalTrip);finishOwn(place);
   const r=S.ownWish.collection.stamp;
   check(S.ownWish.display==='stamp'&&!carryingWish()&&r.paid===+sessionStorage.cost&&r.placed>r.bought,'receipt and display');
   check(ownCardsWaiting()===1&&r.card.at===r.placed&&!r.card.taken,'one signed gift');
   check(S.book.events.filter(e=>e.kind==='decor'&&e.note.includes('贝壳邮票')).length===1,'one diary event');
   check(S.book.pages[0]?.lines.some(e=>e.note.includes('贝壳邮票')),'local diary page');
   check(S.memories.filter(e=>e.id==='me'&&e.note.includes('买下贝壳邮票')).length===1,'one private memory');
   check(personalDebits().length===1&&oldWallet()===sessionStorage.wallet,'no second debit');
   const realDraw=drawTreasure,shown=[];
   try{
    drawTreasure=(c,id,...args)=>{shown.push(id);return realDraw(c,id,...args)};
    draw(places.table);paintOwnDisplay(places.book,0,0);
    check(shown.join()==='stamp','display only at home desk')
   }finally{drawTreasure=realDraw}
   step(48)
  });
  await shot('desk');
  await page.evaluate(()=>{
   pickOwn('ribbon');clickUI('wishlife/auto/on');check(S.ownWish.enabled&&!S.letters.free,'separate switches');
   moveTime(+new Date(2027,0,3,8,0));movePrice('ribbon',v=>v>wares.ribbon[1]);autoReady();
   check(!ownWishAuto()&&!personalTrip,'automatic purchase blocked by high price');
   movePrice('ribbon',v=>v<=wares.ribbon[1]);
   for(const [obj,key,value] of [[S,'energy',5],[S,'appointment',{id:'momo'}],[S.letters,'job',{i:0}],
     [S,'hp',0],[window,'pcBackground',true],[daydream,'mode','quiet']]){
    autoReady();const before=obj[key];obj[key]=value;
    check(!ownWishAuto()&&!personalTrip,'priority '+key);obj[key]=before
   }
   autoReady();check(ownWishAuto()&&personalTrip.automatic,'auto start');
   dispatch('wishlife');clickUI('wishlife/auto/off');
   check(!personalTrip&&!S.ownWish.enabled&&!walking&&personalDebits().length===1,'revoke consent');
   autoReady();check(ownWishAuto(),'restart');until(()=>personalTrip?.stage==='act');
   S.letters.job={i:0};until(()=>!personalTrip);S.letters.job=null;
   check(personalDebits().length===1,'new errand preempts automatic payment');
   S.book.pages.unshift({date:S.book.date,curated:true,prose:'今天写好的手账',lines:[]});
   autoReady();check(ownWishAuto(),'automatic purchase');until(()=>!personalTrip);
   check(S.book.pages[0].prose==='今天写好的手账','preserve curated diary');
   check(S.ownWish.collection.ribbon?.automatic&&S.ownWish.display==='ribbon'&&personalDebits().length===2,'automatic receipt');
   autoReady();check(ownOffer(S.ownWish.goal,true).reason.includes('今天')&&!ownWishAuto(),'daily cap');cancel();
   for(let i=0;i<2;i++){buyOwn();until(()=>!personalTrip)}
   check(!S.ownWish.goal&&!S.ownWish.enabled&&Object.keys(S.ownWish.collection).length===4,'collection complete');
   dispatch('wishlife');isNarrow();
   check(!sheet.querySelector('[data-ui^="wishlife/buy/"]')&&sheet.textContent.includes('首次摆上日记桌'),'receipts');
   const before=JSON.stringify(S.ownWish.collection);
   check(ownCardsWaiting()===4&&new Set(Object.values(S.ownWish.collection).map(r=>r.card.text)).size===4,'unclaimed cards do not block wishes');
   clickUI('wishlife/display/stamp');until(()=>personalTrip?.stage==='act');
   check(personalTrip.style.frames.join()==='arrange,smile','no re-gifting pose');until(()=>!personalTrip);
   check(S.ownWish.display==='stamp'&&personalDebits().length===4&&JSON.stringify(S.ownWish.collection)===before,'free re-display without a new card');
   check(oldWallet()===sessionStorage.wallet&&!S.usage.calls,'no cash, inventory or AI use');keepSave()
  });
  await page.reload();await prepare();
  await page.setViewportSize({width:320,height:670});
  const result=await page.evaluate(()=>{
   check(!S.ownWish.goal&&S.ownWish.display==='stamp'&&personalDebits().length===4,'completed save load');
   dispatch('wishlife');isNarrow();
   return {items:Object.keys(S.ownWish.collection),display:S.ownWish.display,debits:personalDebits().map(e=>e.amount),
    balance:S.letters.pocket,playerUnchanged:oldWallet()===sessionStorage.wallet}
  });
  await shot('collection-320');
  await page.evaluate(()=>{
   check(ownCardsWaiting()===4,'pending cards persisted');
   clickUI('wishlife/card/stamp');isNarrow();
   const a=S.ownWish.collection.stamp.card,b=S.ownWish.collection.ribbon.card;
   check(sheet.dataset.open==='owncard'&&sheet.textContent.includes(a.text)&&sheet.textContent.includes(when(a.at))&&
    sheet.textContent.includes(localDate(a.at))&&sheet.textContent.includes('海风杂货铺'),'gift, signature and origin');
   dispatch('wishlife/accept/ribbon_'+b.at);dispatch('wishlife/accept/stamp_'+(a.at-1));
   window.pcBackground=true;dispatch('wishlife/accept/stamp_'+a.at);window.pcBackground=false;
   check(ownCardsWaiting()===4&&!a.taken&&!b.taken,'ignore stale, hidden or mismatched acceptance')
  });
  await shot('card-320');
  await page.evaluate(()=>{acceptOwnCard('stamp');keepSave()});
  await page.reload();await prepare();
  await page.evaluate(()=>{
   dispatch('wishlife');clickUI('wishlife/card/stamp');
   check(ownCardsWaiting()===3&&sheet.textContent.includes('收下了这张画签')&&!sheet.querySelector('[data-ui^="wishlife/accept/"]'),'reread after restart')
  });
  for(const id of ['ribbon','jam','chart']){
   await page.evaluate(id=>{clickUI('wishlife/card/'+id);isNarrow()},id);
   await shot('card-'+id);
   await page.evaluate(id=>acceptOwnCard(id),id)
  }
  result.accepted=await page.evaluate(()=>{
   check(!ownCardsWaiting()&&!S.usage.calls,'no unclaimed cards or AI');
   const receipts=S.ownWish.collection;
   const n=Object.values(receipts).filter(r=>r.card.taken).length;
   delete receipts.stamp.card;S.ownWish.display='chart';keepSave();return n
  });
  assert.equal(result.accepted,4);
  await page.reload();await prepare();
  await page.evaluate(()=>{
   dispatch('wishlife');dispatch('wishlife/card/stamp');
   check(sheet.dataset.open==='ownwish'&&!sheet.querySelector('[data-ui="wishlife/card/stamp"]'),'legacy receipt has no retroactive card');
   clickUI('wishlife/display/stamp');until(()=>!personalTrip);
   check(!S.ownWish.collection.stamp.card&&!ownCardsWaiting()&&personalDebits().length===4,'displaying a legacy souvenir never creates a gift')
  });
  // Start with an empty purse. Existing street errands and the new spending
  // switch are independent. Let the real world planner choose both errands.
  result.earned=await page.evaluate(()=>{
   cancel();closePanel();moveTime(+new Date(2027,0,6,8,15));
   delete S.letters;delete S.ownWish;initLetters();initOwnWish();
   pickOwn('stamp');clickUI('wishlife/auto/on');
   check(!S.letters.volunteer&&sheet.textContent.includes('自己逛时接留言'),'spending does not grant errand consent');
   clickUI('letters');clickUI('letters/volunteer');closePanel();
   const b=S.letters;check(b.volunteer&&S.ownWish.enabled&&!b.free,'independent consent');
   for(let day=0;day<2;day++){
    if(day)moveTime(utc+86400000);
    autoReady();letterRetry=0;
    check(worldTick()&&b.job?.auto&&letterRoute?.type==='job','planner starts errand');
    until(()=>!walking);check(b.job?.picked,'auto errand collected');
    autoReady();letterRetry=0;
    check(worldTick()&&letterRoute?.type==='job','planner continues errand');
    until(()=>!walking);check(!b.job&&b.pocket===10*(day+1),'auto earnings');
    if(!day){autoReady();check(!ownWishAuto()&&!personalTrip,'wait for more savings')}
   }
   if(price('stamp')>wares.stamp[1])movePrice('stamp',p=>p<=wares.stamp[1]);
   autoReady();letterRetry=0;
   check(worldTick()&&personalTrip?.target==='store','planner spends available savings');
   until(()=>!personalTrip);
   const paid=S.ownWish.collection.stamp?.paid;
   check(paid&&b.pocket===20-paid&&personalDebits().length===1&&ownCardsWaiting()===1,'self-funded purchase');
   check(oldWallet()===sessionStorage.wallet&&!b.gifts&&!S.usage.calls,'no player or AI cost');
   return {errands:b.finished,paid,remaining:b.pocket}
  });
  // Seed a malformed state in the isolated browser store, then exercise the real boot path.
  await page.evaluate(()=>{
   cancel();sessionStorage.goodOwn=JSON.stringify(S.ownWish);
   S.ownWish='bad';keepSave()
  });
  await page.reload();await prepare();
  result.invalidStates=await page.evaluate(()=>{
   const good=JSON.parse(sessionStorage.goodOwn),before=cardBalance();
   const invalid=()=>{
    const b=S.ownWish;
    check(!b.enabled&&!b.goal.paid&&!Array.isArray(b.collection)&&typeof b.collection==='object','invalid state disables payment');
    dispatch('wishlife');isNarrow();closePanel();check(!ownWishAuto()&&!personalTrip,'invalid state has no transaction')
   };
   invalid();let count=1;
   for(const shape of [[],123,'bad',null,{...good,collection:[]},{...good,collection:'bad'}]){
    S.ownWish=shape;initOwnWish();invalid();count++
   }
   for(const paid of ['12',-1,1.5,Number.MAX_SAFE_INTEGER+1,null,{},false,12]){
    S.ownWish={...good,enabled:true,goal:{...good.goal,paid}};initOwnWish();invalid();
    check(S.ownWish.collection.stamp.card.text===good.collection.stamp.card.text,'preserve unrelated valid receipt');count++
   }
   for(const card of [[],3,{at:1},{...good.collection.stamp.card,taken:-1},{...good.collection.stamp.card,text:{}}]){
    const stamp={...good.collection.stamp,card};
    S.ownWish={...good,collection:{stamp,chart:'bad',jam:{item:'jam',paid:4},ribbon:{...stamp,paid:-2}}};
    initOwnWish();invalid();dispatch('wishlife');
    check(S.ownWish.display==='stamp'&&Object.keys(S.ownWish.collection).join()==='stamp'&&!ownCardsWaiting(),'keep the item without recreating the card');
    check(!sheet.querySelector('[data-ui^="wishlife/card/"]'),'invalid card hidden');closePanel();count++
   }
   check(before===cardBalance(),'loading invalid records must never mutate funds, stats or inventory');return count
  });
  // Restore both malformed legacy-wallet cases from an actual saved world.
  await page.evaluate(()=>{
   cancel();setAuto(false);moveTime(+new Date(2026,11,30,10,2));
   S.letters={pocket:180,shopping:{who:'lulu',item:'olditem',paid:7},free:true};
   S.ownWish={goal:{item:'stamp',paid:0,at:clock()},collection:{},enabled:true,lastDay:''};
   keepSave()
  });
  await page.reload();await prepare();
  result.walletRecovery=await page.evaluate(()=>{
   const b=S.letters,w=S.ownWish;
   check(!b.shopping&&!b.free&&!w.enabled&&b.unmatchedGift?.paid===7&&b.book.length===0&&b.pocket===180,'invalid gift must not be charged');
   dispatch('letters/purse');check(sheet.innerText.includes('原单已付 7 枚'),'paid proof');isNarrow();
   const cost=price('stamp');buyOwn();until(()=>!personalTrip);
   check(w.display==='stamp'&&b.pocket===180-cost&&b.book.length===1&&b.book[0].amount===-cost,'one real debit');
   const paid=JSON.parse(localStorage.getItem('whale.town1')).S.letters;
   check(paid.pocket===b.pocket&&paid.book.length===1&&paid.unmatchedGift.paid===7,'durable ledger');
   b.book.push(null,{at:1,amount:3,text:{}},false);
   b.shopping={item:'chart',paid:19,who:'sora',at:clock()};
   b.posted.push(null,-1,93);b.replies[88]=null;initLetters();
   check(b.book.length===1&&b.shopping.paid===19&&b.posted.length===3,'preserve valid paid parcel and valid ledger');
   for(const key of ['letters','letters/replies','letters/purse','wishlife'])dispatch(key);
   return true
  });
  assert.equal(result.balance,150+result.debits.reduce((a,b)=>a+b,0));assert.equal(result.playerUnchanged,true);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await desktopCheck(browser);
  result.desktop='hotkey, compact, delayed atlas, retry, WASD and background';
  console.log('ownwish154 passed',JSON.stringify(result))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
