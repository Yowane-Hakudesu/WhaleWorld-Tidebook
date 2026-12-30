// Isolated Edge worlds exercise real routes, interrupted steps and paid parcels.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_RIPPLE_SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const errors=[];
 let page;
 async function fixture(day=30,hour=17,month=11,pc=false){
  if(page)await page.context().close();
  page=await browser.newPage({viewport:pc?{width:1280,height:850}:{width:390,height:844},isMobile:!pc,hasTouch:!pc});
  page.on('pageerror',e=>{errors.push(String(e));console.error(e.stack)});
  await page.addInitScript(([month,day,hour,pc])=>{
   window.requestAnimationFrame=()=>0;
   window.utc=Number(sessionStorage.clock)||+new Date(2026,month,day,hour,4);
   Date.now=()=>utc;
   let n=42;Math.random=()=>((n=n*16807%2147483647)/2147483647);
   if(pc){
    window.whalePC={command(){},on(){},notice(){}};
    window.Harbor={hasAI:()=>false,save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false,motion(){},photoRead:i=>localStorage.getItem("whale.album1."+i)||"null",photoWrite:(i,s)=>{localStorage.setItem("whale.album1."+i,s);return true}}
   }
  },[month,day,hour,pc]);
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(dir,path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  await setup()
 }
 async function setup(){
  await page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');closePanel();
   nextPair=nextStroll=now+1e8;S.travel.next=clock()+1e8;
   for(const o of walkers)o.nextWalk=now+1e8;
   window.C=pierMods.ripples;
   window.busy=()=>residentKeys.filter(C.busy);
   window.R=()=>S.ripples;
   window.rr=()=>[map.id,Math.round(hero.x),Math.round(hero.y),busy(),sheet.dataset.open,$('hint').innerText,condition,weather,walking,action,todo.at(-1)?.type,auto,now/1000];
   window.finishWalk=()=>{step();if(walking)check(until(()=>!walking),'walk not finished');step(30)};
   window.check=(ok,msg)=>{
    if(!ok)throw Error(msg+' at '+when(clock())+' '+JSON.stringify(rr()))
   };
   window.step=(n=1)=>{
    for(let i=0;i<n;i++){
     now+=95;utc+=95;update(.095);
     for(const v of walkers){
      if(v.indoors)continue;
      if(v.walk&&free(town,v.walk.x,v.walk.y)||free(town,v.x,v.y))throw Error('tile released too soon '+v.id)
     }
     for(const [id,v]of voicesOnMap)if(v.end<=now)voicesOnMap.delete(id)
    }
   };
   window.until=(f,max=2600)=>{
    for(let i=0;i<max;i++){if(f())return true;step()}
    return !!f()
   };
   window.rip=(k='')=>dispatch(k?'ripples/'+k:'ripples');
   window.retime=(m,d,h)=>{utc=+new Date(2026,m,d,h,4);S.fullUntil=utc+86400000;dispatch('sky/0');closePanel();step(8)};
   step();render()
  })
 }
 async function restart(){
  await page.evaluate(()=>{sessionStorage.clock=String(utc);save()});
  await page.reload();await setup()
 }
 async function shot(name){
  if(!shots)return;
  await page.evaluate(()=>{measureControls();render()});
  await page.screenshot({path:path.join(shots,name+'.png')})
 }

 async function layout(w){
  await page.setViewportSize({width:w,height:w===320?640:850});
  for(const k of ['','shells','oven','snow','snack','trail','gift','photo']){
   await page.evaluate(tab=>{
    resize();render();rip(tab);
    check(sheet.dataset.open==='ripples'&&sheet.scrollWidth<=sheet.clientWidth+1,'overflow '+tab);
    for(const el of sheet.querySelectorAll('.ripple button')){
     const rect=el.getBoundingClientRect(),s=sheet.getBoundingClientRect();
     check(rect.width>=40&&rect.height>=39&&rect.x>=s.x-1&&rect.right<=s.right+1,'small or clipped '+el.dataset.ui);
     check(el.scrollWidth<=el.clientWidth+1,'content overflow '+el.dataset.ui)
    }
   },k);
   await shot('ripples-'+w+'-'+(k||'book'))
  }
 }
 try{
  await fixture(30,10);
  await layout(320);await layout(390);
  await page.locator('[data-ui="ripples"]').first().tap();
  await page.locator('[data-ui="ripples/choose/shells"]').tap();
  await page.locator('[data-ui="ripples/scoop/0"]').tap();
  await page.evaluate(()=>{
   check(walking&&R().active==='shells'&&!R().buy&&!R().scenes&&!R().detours,'first day');
   step(2);cancel();step(75);
   check(!R().pages[0],'cancelled walk credited');
   dispatch('sky/2');closePanel();rip('shells');rip('scoop/0');
   check(!walking&&!R().pages[0],'rain allowed');
   dispatch('sky/0');closePanel();
   for(let i=0;i<3;i++){
    rip('shells');rip('scoop/'+i);finishWalk();
    check(R().pages[i]?.source,'missing specimen '+i)
   }
   rip('shells');rip('scoop/3');check(!walking&&!R().pages[3],'fourth sketch');
   rip();rip('choose/oven');rip('scoop/4');check(!walking&&!R().pages[4]&&R().active==='oven','stale goal')
  });
  await restart();
  await page.evaluate(()=>{
   check(Object.keys(R().pages).length===3&&R().active==='oven','bookmark');
   retime(11,31,10);rip();rip('choose/shells');
   for(let i=3;i<6;i++){
    rip('shells');rip('scoop/'+i);finishWalk();
    check(R().pages[i]?.source,'missing specimen '+i)
   }
   check(!R().gifts.shells,'premature gift');
   retime(11,29,10);rip('scoop/6');check(!walking&&!R().pages[6],'rollback');
   retime(11,32,10);rip('shells');rip('scoop/6');finishWalk();rip('shells');
   check(R().gifts.shells&&Object.keys(R().pages).length===7&&livingAnswer('七种贝壳集齐了吗').includes('收齐'),'seventh stamp');
   check(bayFacts({kind:'wish',scope:'public'}).length===0,'private story leak')
  });
  await shot('seven-specimens');
  const count=await page.evaluate(()=>{
   const n=shells,at=R().gifts.shells.at;
   rip('gift');rip('take/shells');rip('take/shells');
   check(shells===n+1&&R().gifts.shells.at===at&&R().gifts.shells.taken,'duplicate shell');
   return shells
  });
  await restart();
  assert.equal(await page.evaluate(()=>{rip('gift');rip('take/shells');return shells}),count);
  console.log('PASS 320/390 phone taps, seven real sites, daily cap and clock rollback, swaps, private one-time shell');
  await fixture(30,11);
  await page.evaluate(()=>{
   rip();rip('choose/oven');rip('cook');check(!walking&&!R().recipe.at,'no shift');
   dispatch('shifts/start/1');finishWalk();
   const t=S.shifts.ticket;
   check(t?.i===1&&pierHere('bake'),'bakery shift');
   const [n,m]=sheet.querySelector('.shiftOrder').innerText.match(/\d+/g).map(Number);
   const doStep=k=>dispatch('shifts/act/'+t.uid+'_'+t.rev+'/'+k);
   for(let i=0;i<n;i++)doStep('flour');
   for(let i=0;i<m;i++)doStep('fruit');
   doStep('knead');
   const target=54+t.rand%4*6;
   for(let i=t.heat;i<target;i+=6)doStep('low');
   doStep('take');
   check(R().recipe.at&&R().recipe.source&&S.letters.pocket===3,'paid apprenticeship');
   rip('oven');rip('cook');check(!walking&&R().recipe.mix===0,'recipe matured early');
   retime(11,31,10);rip('oven');rip('cook');finishWalk();
   check(sheet.dataset.open==='rippleMix'&&pierHere('table'),'mix at home');
   rip('mix/0-bake');check(R().recipe.mix===0,'wrong recipe');
   rip('mix/0-stir');rip('mix/0-stir');check(R().recipe.mix===1,'stale recipe')
  });
  await shot('first-dessert');
  await restart();
  await page.evaluate(()=>{
   const n=cake;
   check(R().recipe.mix===1,'lost mix');rip('oven');rip('cook');finishWalk();rip('mix/1-press');rip('mix/2-bake');
   check(R().gifts.oven?.source&&cake===n,'recipe');
   rip('gift');rip('take/oven');rip('take/oven');check(cake===n+1,'cake gift');
   const f=bayFacts({uid:R().gifts.oven.source})[0];
   check(f?.source===R().recipe.source&&bayFacts({uid:f.source})[0]?.kind==='shift','trace source')
  });
  console.log('PASS real bakery shift, rested overnight, retry recipe, resume midway, trace parcel to shift slip');
  await fixture(30,10);
  await page.evaluate(()=>{
   rip();rip('choose/snow');rip('write');finishWalk();check(R().visit.wrote&&pierHere('table'),'write');
   rip('snow');rip('post');finishWalk();check(R().visit.posted&&pierHere('roomyuki')&&!R().visit.read,'post');
   retime(11,30,12);check(until(()=>R().visit.read),'mail not read');
   rip('snow');rip('host');check(!walking,'same day');
  });
  await restart();
  await page.evaluate(()=>{
   check(R().visit.reply,'reply lost');
   retime(11,31,17);step(350);
   const visitor=places.yuki;
   rip('snow');rip('host');finishWalk();
   check(pierHere('table')&&C.busy('yuki')&&!guest,'host desk '+sheet.innerText);
   const x=visitor.x,y=visitor.y;
   check(until(()=>Math.hypot(visitor.x-x,visitor.y-y)>3),'guest did not walk');
   check(!R().gifts.snow,'door is not meal');
   check(until(()=>guest?.ripples&&guest.talkTime>3),'guest not seated');
   check(!R().gifts.snow&&guest.talkTime<8.5,'early gift')
  });
  await page.evaluate(async()=>{await art('quaywork').decode()});
  await shot('tea-at-home');
  await page.evaluate(()=>{
   check(until(()=>R().gifts.snow&&!guest),'no gift after tea');
   const n=stock('jam');rip('gift');rip('take/snow');rip('take/snow');
   check(stock('jam')===n+1&&!C.busy('yuki'),'jam or guest release');
   check(livingAnswer('请雪来做客了吗').includes('海莓酱'),'unknown visit');
  });
  console.log('PASS table letter, doorstep, home reply, overnight invitation, full walk and tea, private jam receipt');

  await fixture(30,10);
  const memo=await page.evaluate(()=>{
   const p=S.letters,n=cash,c=price('cake'),bakery=pierMods.shops.quote('cake');
   check(!bakery.open&&!R().buy&&!C.freeTime(),'closed counter');
   p.pocket=0;rip('snack');rip('window/cake');finishWalk();
   check(sheet.dataset.open==='ripplePrice'&&!sheet.querySelector('[data-ui^="ripples/pay/"]'),'zero balance');
   p.pocket=c+price('jam')-1;p.shopping={who:'yuki',item:'jam',paid:0,at:clock()};
   rip('window/cake');finishWalk();
   check(!sheet.querySelector('[data-ui^="ripples/pay/"]'),'reserved coins');
   p.shopping=null;p.pocket=c;
   rip('window/cake');finishWalk();
   const buy=sheet.querySelector('[data-ui^="ripples/pay/shop/"]').dataset.ui;
   const t=utc;utc+=1800000;dispatch(buy);
   check(!walking&&p.pocket===c&&!R().bag,'stale quote');
   utc=t;rip('window/cake');finishWalk();dispatch(buy);step();cancel();step(90);
   check(!R().bag&&p.pocket===c&&remains('cake')===12,'cancel before debit');
   rip('window/cake');finishWalk();dispatch(buy);dispatch(buy);
   check(until(()=>R().bag),'bag paid');
   check(cash===n&&p.pocket===0&&R().bag.cost===c&&remains('cake')===11,'exact cash or quantity');
   check(C.carrying()&&/carry|bag/.test(livingPose()),'bag animation');step(6);
   const source=R().bag.source;
   sleepGame();utc+=20000;wake();
   check(R().bag?.source===source&&!R().meal&&!walking&&p.pocket===0,'background settlement');
   return {n,c,source}
  });
  await restart();
  await page.evaluate(({n,c,source})=>{
   const b=S.letters;
   check(b.pocket===0&&R().bag.source===source&&!R().meal,'paid bag lost');
   S.fullUntil=clock()+5*HOUR;
   rip('snack');rip('carry');finishWalk();
   check(R().meal?.source===source&&!R().bag&&S.letters.pocket===0&&cash===n,'repeat debit');
   check(homeTaste().latest==='cake'&&fullness()>70&&pierHere('table'),'meal');
   rip('snack');rip('carry');check(!walking&&b.book.filter(x=>x.amount===-c).length===1,'double meal')
  },memo);
  console.log('PASS empty and reserved pockets, stale price, cancelled order, one debit, bag pose, suspend/reload and eat');
  await fixture(31,11);
  await page.evaluate(()=>{
   const shop=pierMods.shops;
   S.letters.pocket=60;check(until(()=>shop.quote('cake').open,1100),'bakery never opened');
   S.shops.stock.cake=7;
   rip('snack');rip('window/cake');finishWalk();
   check(sheet.dataset.open==='ripplePrice'&&/烘焙坊/.test(sheet.innerText)&&
    sheet.querySelectorAll('[data-ui^="ripples/pay/"]').length===2,'compare offers');
  });
  await shot('two-counters');
  await page.evaluate(()=>{
   const b=S.letters,n=b.pocket,v=cash,q=pierMods.shops.quote('cake');
   check(q.price<price('cake'),'shop not cheaper');
   const pay=sheet.querySelector('[data-ui^="ripples/pay/bakery/"]').dataset.ui;
   dispatch(pay);step(18);S.shops.stock.cake=1;finishWalk();
   check(!R().bag&&b.pocket===n&&S.shops.stock.cake===1,'price hike');
   S.shops.stock.cake=7;
   rip('snack');rip('window/cake');finishWalk();dispatch(pay);step(18);S.shops.stock.cake=0;finishWalk();
   check(!R().bag&&b.pocket===n&&S.shops.stock.cake===0,'sold out');
   S.shops.stock.cake=7;
   rip('snack');rip('window/cake');finishWalk();dispatch(pay);
   check(until(()=>R().bag),'specialist payment');
   check(R().bag.place==='bakery'&&b.pocket===n-q.price&&S.shops.stock.cake===6&&cash===v,'stock and debit');
   finishWalk();check(R().meal?.place==='bakery'&&!R().bag,'brought home')
  });
  console.log('PASS competing prices, repriced and sold-out stock, cheaper staffed counter');
  await fixture(31,11);
  await page.evaluate(()=>{
   const n=cash;
   S.letters.pocket=35;S.fullUntil=clock()+12*HOUR;
   rememberTaste('cake');rememberTaste('cake');step(220);
   setAuto(true);daydream.mode='curious';daydream.changeAt=now+200000;
   check(!C.freeTime()&&!R().buy,'default spending');
   rip('snack');rip('auto/buy/on');closePanel();
   check(R().buy&&C.freeTime(),'opt-in');
   check(until(()=>R().meal),'no self shopping');
   check(R().meal.automatic&&R().meal.item==='cake'&&homeTaste().tired&&tasteWish()==='berry','taste rotation');
   check(S.letters.pocket===35-R().meal.cost&&cash===n,'used player money');
   S.fullUntil=clock()+12*HOUR;stopAt=now+1e6;step(280);
   check(!C.freeTime(),'second purchase on same day');
   cancel();rip('snack');rip('auto/buy/off');
   check(!R().buy,'did not turn off');
   closePanel();S.letters.pocket=15;S.letters.book=null;R().buy=true;
  });
  await restart();
  await page.evaluate(()=>{
   check(!R().buy&&S.letters.pocket===15&&Array.isArray(S.letters.book),'incomplete ledger reauthorized');
   S.ripples={active:'toString',buy:true,bag:{item:'cake',cost:-1},pages:{99:{at:clock()}},meal:{at:'bad'},gifts:{x:{at:2}},frame:27};
   C.init();
   check(!R().active&&!R().buy&&!R().bag&&R().bagProblem&&!R().frame&&!Object.keys(R().pages).length,'malformed old save');
   delete S.ripples;C.init();
   check(!R().buy&&!R().detours&&!R().scenes&&!R().gifts.oven&&!R().bag,'old save opt-in')
  });
  console.log('PASS opt-in only, tasted food, one a day, incomplete ledger, malformed saves');

  await fixture(30,10);
  await page.evaluate(()=>{
   rip('trail');rip('stop/fountain');finishWalk();
   check(R().last?.site==='fountain'&&R().last.waiting&&!auto&&pierHere('fountain'),'manual stop');
   rip('later');check(sheet.hidden&&!walking,'postponed');
  });
  await restart();
  await page.evaluate(()=>{
   check(!auto&&!walking&&R().last.waiting,'stale destination executed');
   dispatch('sky/2');closePanel();rip('trail');rip('resume');
   check(!walking&&R().last.waiting,'rain resumed');
   dispatch('sky/0');closePanel();rip('trail');rip('resume');
   check(walking&&todo.at(-1).id==='tower'&&!R().last.waiting,'failed to resume');
   finishWalk();check(map===tower,'tower goal');
   for(const k of ['farm','bench']){
    rip('trail');rip('stop/'+k);finishWalk();
    check(pierHere(k)&&R().last.waiting&&R().last.site===k,'manual '+k);
    rip('resume');finishWalk();check(!R().last.waiting,'resume '+k);
    closePanel()
   }
  });
  console.log('PASS fountain, farm and bench, postponed bookmark, no stale walk after reload');
  await fixture(30,10);
  await page.evaluate(()=>{
   rip('trail');rip('auto/detours/on');closePanel();setAuto(true);
   daydream.mode='curious';daydream.changeAt=now+100000;
   S.mail='nana';check(!C.detour('tower'),'letter detour');S.mail='';
   S.appointment={};check(!C.detour('tower'),'appointment detour');S.appointment=null;
   check(!C.detour('bed'),'sleep detour');
   startTrip('tower');
   check(todo.at(-1)?.page==='ripples','detour not selected');
   check(until(()=>R().last),'missing detour outcome');
   check(auto&&!R().last.waiting&&walking&&todo.at(-1).id==='tower','automatic resume');
   finishWalk();
   check(map===tower&&!C.detour('home'),'repeat automatic detour')
  });
  await fixture(30,10);
  await page.evaluate(()=>{
   rip('trail');rip('auto/detours/on');closePanel();setAuto(true);daydream.mode='curious';daydream.changeAt=now+100000;
   S.energy=38;startTrip('tower');check(until(()=>R().last),'tired trip');
   check(R().last.waiting&&!walking,'tired walk not deferred');
   cancel();rip('trail');rip('resume');check(walking&&todo.at(-1).id==='tower','manual resume next time')
  });
  console.log('PASS on-route check, and existing auto plan continues or waits if tired');
  await fixture(31,11);
  await page.evaluate(()=>{
   rip('photo');check($('rippleLens')&&!R().frame&&!R().scenes&&!albumPrefs.enabled,'initial camera controls');
   const original=photoBounds();
   for(const mode of [1,2,3,0]){
    rip('frame/'+mode);check(R().frame===mode&&photoBounds(),'new frame '+mode);
    if(mode===1)check(photoBounds()[0]>=original[0],'left composition');
    if(mode===2)check(photoBounds()[0]<=original[0],'right composition');
    if(mode===3)check(photoBounds()[2]>=original[2],'wide composition')
   }
   for(const k of ['in','in','l','l','l','l','d','d','d','d','r','u','out']){
    rip('move/'+k);
    const [l,t,w,h]=photoBounds().map(n=>n/density),z=magnification(),x=ox+(hero.x+.5)*T*z,y=oy+(hero.y+.84)*V*z;
    check(l>=-.01&&t>=-.01&&w+l<=vw+.01&&t+h<=vh+.01&&x-l>=29*z-.01&&x+29*z<=l+w+.01&&y+5*z<=t+h+.01&&y-55*z>=t-.01,'photo clipped '+k)
   }
   rip('auto/scenes/on');check(!C.scenic()&&R().scenes&&!albumPrefs.enabled,'auto camera consent');
   rip('scene/sea');finishWalk();render();rip('photo');
   check(C.scenic()&&pierHere('sea')&&$('rippleLens'),'arrival and preview');
   closePanel();step(55);render();check(photoLoad()&&!albumRows.length,'unintended camera');
   dispatch('photolife');dispatch('photolife/auto');closePanel();step(60);render();
   check(photoLoad()&&albumRows.length===1&&albumRows[0].card.auto,'shared photo allowance');
   for(const id of ['tower','spring','pier','berry','reef']){
    rip('photo');rip('scene/'+id);finishWalk();closePanel();step(50);render();
    check(C.scenic()&&pierHere(id)&&photoLoad()&&albumRows.length===1,'scenic quota '+id)
   }
   rip('photo');rip('frame/2');dispatch('photolife/snap');check(albumShot,'manual camera')
  });
  await page.evaluate(async()=>{await Promise.all([livingImage('tidephoto').decode(),art('mini').decode()])});
  await page.evaluate(()=>{
   step(7);render();check(photoLoad()&&albumRows.length===2&&!albumRows[0].card.auto,'manual photo');
   check(!JSON.stringify(pack()).includes(albumRows[0].card.jpg.slice(0,100)),'photo in world save')
  });
  await shot('island-camera');
  await restart();await page.evaluate(()=>check(R().frame===2&&R().scenes&&photoLoad()&&albumRows.length===2,'photo prefs lost'));
  console.log('PASS camera controls, safe crop, six real scenic points, shared quota and local shutter');
  await fixture(31,11);
  await page.evaluate(()=>{
   const n=cash;
   S.letters.pocket=45;S.fullUntil=clock()+12*HOUR;
   for(let i=0;i<3;i++)rememberTaste('cake');
   step(480);check(pierMods.shops.quote('berry').open&&tasteWish()==='berry','farm or fatigue');
   rip('snack');rip('auto/buy/on');closePanel();
   setAuto(true);daydream.mode='curious';daydream.changeAt=now+200000;
   check(C.freeTime()&&until(()=>R().meal),'alternative auto meal');
   check(R().meal.automatic&&R().meal.item==='berry'&&R().meal.place==='barn'&&
    homeTaste().latest==='berry'&&!homeTaste().tired&&S.letters.pocket===45-R().meal.cost&&cash===n,'ignored new preference')
  });
  await fixture(30,11);
  await page.evaluate(()=>{
   prefs.pace=2;
   const n=shells;
   rip();rip('choose/shells');
   dispatch('living/walk');dispatch('living/walk/tower');
   check(until(()=>map===tower&&!walking),'legacy shore walk');
   check(R().pages[0]?.at&&S.smallWalk?.dest==='tower'&&shells===n+1,'fast coastal credit or duplicate');
   rip('shells');rip('scoop/0');check(!walking&&shells===n+1,'stale pickup')
  });
  await fixture(31,17);
  await page.evaluate(()=>{
   R().active='snow';R().visit={wrote:clock()-2*86400000,posted:clock()-86000000,read:clock()-82000000};
   step(210);rip('snow');rip('host');finishWalk();
   check(C.busy('yuki')&&pierHere('table'),'first host');
   step(70);rip('snow');rip('postpone');closePanel();step(30);
   check(!guest&&!R().gifts.snow&&!C.busy('yuki')&&R().visit.posted,'postponed tea counted')
  });
  console.log('PASS automatic change to fresh farm berries, fast legacy shore walk and interrupted tea');
  await fixture(31,10,11,true);
  await layout(1280);
  await page.locator('[data-ui="ripples"]').first().click();
  await page.locator('[data-ui="ripples/choose/shells"]').click();
  await page.locator('[data-ui="ripples/scoop/0"]').click();
  await page.evaluate(()=>{
   finishWalk();check(R().pages[0]?.at&&R().active==='shells','desktop tap');rip('shells')
  });
  await shot('desktop-book');
  console.log('PASS PC bridge mock and native-sized click controls');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
