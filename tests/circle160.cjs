// Isolated browser origins. Real walking, stale clicks, interrupted visits,
// witnessed conversations and the town shelf all share the game scripts.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_CIRCLE_SHOTS;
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
    window.Harbor={hasAI:()=>false,save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false,motion(){}}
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
   window.C=pierMods.circle;
   window.busy=()=>residentKeys.filter(C.busy);
   window.city=()=>S.circle;
   window.check=(ok,msg)=>{
    if(!ok)throw Error(msg+' at '+when(clock())+' '+JSON.stringify([map.id,busy(),sheet.dataset.open,$('hint').innerText,city().updates.slice(0,2)]))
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
   window.townUI=(k='')=>dispatch(k?'circle/'+k:'circle');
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
  for(const tab of ['','people','person/momo','story/gift','dates','stories','news']){
   await page.evaluate(k=>{
    resize();render();townUI(k);
    check(sheet.dataset.open==='circle'&&sheet.scrollWidth<=sheet.clientWidth+1,'overflow '+k);
    const buttons=[...sheet.querySelectorAll('.circlePage button')];
    check(buttons.length>=5&&buttons.every(b=>b.scrollWidth<=b.clientWidth+1&&b.offsetHeight>=32),'labels '+k);
    const icons=[...sheet.querySelectorAll('.circlePage canvas')];
    if(k==='people')check(icons.length===8,'portraits');
    check(icons.every(c=>getComputedStyle(c).position==='static'&&c.width===256&&c.offsetWidth>=40),'portrait CSS')
   },tab);
   if(['people','dates'].includes(tab))await shot(tab+'-'+w)
  }
  await page.evaluate(()=>closePanel())
 }
 try{
  await fixture(30,17,11,true);await layout(1280);
  await fixture();await layout(320);await layout(390);
  await page.evaluate(()=>{
   check(C.chatFact('momo','你的生日是哪天？').includes('3 月 18 日'),'birthday');
   for(const id of residentKeys){
    townUI('person/'+id);
    check(sheet.querySelector('[data-ui="togs/'+id+'"]'),'clothes for '+id);
    townUI('start/hobby/'+id);
    check(C.busy(id)&&pierBusy(id),'start '+id);
    townUI('stop');closePanel();
    check(!busy().length&&!city().news.length,'cancel '+id)
   }
   check(!C.chatFact('me','你的生日呢')&&!C.chatFact('shio','沫沫的生日是哪天？'),'knowledge boundary');
   townUI('meet/sea');check(busy().length===3,'three actual invitations');
   const before=S.book.lives.momo.pay;
   step(5);check(!city().news.length,'no meeting yet');
   const progress=now;
   window.pcBackground=true;now+=80000;utc+=80000;C.tick(.1);window.pcBackground=false;
   check(!city().news.length&&now>progress,'no background result');
   townUI('join');check(walking,'walk to rendezvous');
   check(until(()=>city().updates.length>=2),'arrive together');
   check(nearbyPeople(4.8).length>=1&&S.book.lives.momo.pay===before,'attend in person');
   const n=city().news[0],p=places.sea;
   check(busy().length===3&&busy().every(id=>Math.hypot(places[id].x-p.gx,places[id].y-p.gy)<=2.31),'real location');
   check(n?.paths.hero?.seen&&n.topic==='group','hero witnessed');
   const b=S.bond.momo;townUI('join');check(S.bond.momo===b,'no second credit');
   check(bayFacts({kind:'circle'}).some(e=>e.actors.includes('hero')&&e.actors.length===4),'attendees')
  });
  await shot('gather');
  await page.evaluate(()=>{
   const n=city().news[0],a=places.momo,d=places.lulu;
   check(n.paths.momo&&!n.paths.lulu,'only near the place');
   const secret='NOT-A-REAL-PLAYER-MESSAGE';
   S.history.momo=[[secret,'private']];
   bayEvent({kind:'concern',title:'private',place:'sea',actors:['momo'],body:secret});
   C.noteTalk({a:a.id,d:d.id,live:true,hello:secret});
   check(!n.paths.lulu,'distance guard');
   for(let i=0;i<800&&Math.hypot(a.x-d.x,a.y-d.y)>3;i++){
    if(!d.walk)pierStepTo(d,a.x,a.y,2.4);step()
   }
   check(Math.hypot(a.x-d.x,a.y-d.y)<=3,'meet for real');
   streetTalk(a,d,false);check(!n.paths.lulu,'simulated chat did not spread rumor');
   streetTalk(a,d,true);
   const told=n.paths.lulu;
   check(told?.from==='momo'&&C.chatFact('lulu','小镇传闻').includes('沫沫'),'source');
   check(bayFacts({kind:'circle'}).some(e=>e.uid===told.uid&&e.source===n.uid),'source uid');
   townUI('news');check(!sheet.innerText.includes(secret)&&!JSON.stringify(city().news).includes(secret),'message isolation')
  });
  await shot('chain');
  await fixture();
  await page.evaluate(()=>{
   const r=relation('momo','shio');
   r.dispute=true;townUI('visit/momo/shio');check(!busy().length,'dispute blocks visit');
   closePanel();streetTalk(places.momo,places.shio,false);check(!r.dispute,'reconciled');
   townUI('visit/momo/shio');check(C.busy('momo'),'accepted');
   step(8);dispatch('sky/4');step(8);
   check(!city().notes.length&&!busy().length,'storm interrupt');
   dispatch('sky/0');step(10);townUI('visit/momo/shio');
   check(until(()=>city().notes.length),'walk and knock');
   check(!city().notes[0].read&&!places.shio.indoors,'absent host');
   check(!r.gift,'no gift before read')
  });
  await restart();
  await page.evaluate(()=>{
   check(!busy().length&&!city().notes[0].read,'restart before opening');
   retime(11,30,20);
   check(places.shio.indoors&&city().notes[0].read,'read at home');
   check(relation('momo','shio').gift==='贝壳相框','delivered once');
   const count=relation('momo','shio').count;step(25);
   check(relation('momo','shio').count===count,'no duplicate');
   check(C.outfit('shio')==='sleep','home wear');
   townUI('book/sea');check(city().booking.date==='2026-12-31','night booking')
  });
  await restart();
  await page.evaluate(()=>{
   check(city().booking?.site==='sea','kept booking');retime(11,31,17);
   check(until(()=>city().news.some(n=>n.topic==='group'))&&!city().booking,'booked party');
   check(JSON.stringify(city()).length<15000,'bounded snapshot')
  });
  await fixture();
  await page.evaluate(()=>{
   const old=S.book.lives.momo.pay;
   townUI('berry');
   check(until(()=>city().orders.momo?.state==='wait'),'source order');
   const n=city().news.find(n=>n.topic==='berry');
   check(n.first==='yuki'&&S.shops.line.some(v=>v.id==='momo'&&v.source===n.uid)&&S.book.lives.momo.pay===old,'order before sale');
   check(until(()=>city().orders.momo.state==='got',4400),'buyer reached actual counter');
   const sale=bayFacts({kind:'shop',actor:'momo'}).find(e=>e.source===n.uid&&e.place==='barn');
   check(sale&&sale.actors[0]==='momo'&&S.book.lives.momo.pay<old,'spend and provenance');
   check(!S.shops.line.some(q=>q.source===n.uid),'settled')
  });
  await fixture(30,19);
  await page.evaluate(()=>{
   townUI('berry');check(until(()=>city().orders.momo?.state==='wait'),'after hours');
   step(500);check(!pierMods.shops.status('barn').open&&city().orders.momo.state==='wait','wait on closed shop')
  });
  await restart();
  await page.evaluate(()=>{
   check(city().orders.momo.state==='wait'&&S.shops.line.some(q=>q.source===city().orders.momo.ref),'outstanding across restart')
  });
  await fixture(30,10);
  await page.evaluate(()=>{
   check(C.outfit('yuki')==='work','work wear');dispatch('sky/2');
   check(C.outfit('yuki')==='rain','umbrella');
   step(1140);check(!C.substitutes().length,'not too early');
   check(until(()=>C.substitutes().length,600),'relief request');
   const a=C.substitutes()[0],shop=pierMods.shops.status(a.place);
   check(shop.scheduled===a.id&&!shop.open&&shop.reason.includes('请假'),'closed when sick');
   check(until(()=>places[a.id].indoors),'sick resident walked home');
   check(C.outfit(a.id)==='sleep'&&neighborStatus(a.id)==='在家','recuperating');
   townUI();
   check(sheet.querySelector('[data-ui="shops/desk/'+a.place+'"]'),'substitute link');
   closePanel();utc=a.until+1;step(8);check(!C.sick(a.id)&&!C.substitutes().length,'rest complete')
  });
  await fixture(17,17,2);
  await page.evaluate(()=>{
   townUI('start/prepare/momo');
   check(until(()=>city().gifts.momo),'friend wrapped gift');
   check(!city().news.length&&bayFacts({kind:'gift'}).some(e=>e.scope==='private'),'surprise remains private')
  });
  await restart();
  await page.evaluate(()=>{
   retime(2,18,17);townUI('start/party/momo');
   check(busy().length===3&&C.outfit('momo')==='feast','special clothes');
   check(until(()=>city().wishes.momo),'birthday gathering');
   const n=city().news[0];check(n.topic==='party'&&n.head.includes('贝壳相框'),'real gift from friend');
   townUI('stop');townUI('start/party/momo');check(!busy().length,'annual limit')
  });
  await fixture(11,17);
  await page.evaluate(()=>{
   townUI('start/party/sora');check(busy().length===1,'quiet visitor');
   check(until(()=>city().wishes.sora),'quiet birthday');
   check(city().notes[0].to==='sora'&&!city().news.length,'birthday card at the door')
  });
  await fixture();
  await page.evaluate(()=>{
   townUI('start/hobby/momo');const names=busy();
   check(until(()=>city().news.some(n=>n.topic==='hobby')),'hobby trip');
   check(names.length===2&&city().news[0].place==='sea','shared preferences');
   const prior=relation(...names).value;
   check(prior>0&&relation(...names).scenes[0].text.includes('海螺'),'story on friendship page')
  });
  await fixture();
  await page.evaluate(()=>{
   townUI('find/cat');step(1);cancel();go('momo');until(()=>!walking);
   check(sheet.dataset.open==='chat'&&!city().stories.cat,'manual takeover');
   closePanel()
  });
  for(const k of ['cat','gift','tea','relief']){
   await page.evaluate(k=>{
    const find=()=>{
     townUI('find/'+k);check(until(()=>!walking),'approach '+k);
     check(sheet.dataset.open==='circle','contextual return '+k)
    };
    townUI('stop');closePanel();find();townUI('listen/'+k);
    const b=city().stories[k];
    check(b?.stage===1,'listen '+k);
    if(k==='cat'){townUI('soothe/'+k);check(sheet.hidden&&b.rested&&b.stage===1,'comfort without accepting')}
    townUI('accept/'+k);check(b.stage===2,'accept '+k);
    townUI('see/'+k);check(until(()=>!walking),'at location '+k);
    if(k==='gift'){
     townUI('see/gift/unknown');check(b.stage===2,'wrong choice');
     townUI('see/gift/'+b.target)
    }else townUI('see/'+k);
    check(b.stage===3,'on site '+k)
   },k);
   if(k==='gift')await restart();
   await page.evaluate(k=>{
    const b=city().stories[k];check(b.stage===3,'progress '+k);
    townUI('find/'+k);check(until(()=>!walking),'return '+k);
    townUI('report/'+k);check(b.stage===4,'reported '+k);
    const old=S.bond[b.by];townUI('report/'+k);check(S.bond[b.by]===old,'no second reward');
    check(!bayFacts({kind:'concern',scope:'public'}).length,'never broadcast private concerns');
    if(k==='relief')check(C.sick('rin'),'time off')
   },k)
  }
  await fixture(30,18);
  await page.evaluate(()=>{
   townUI('visit/lulu/yuki');check(C.busy('lulu')&&places.yuki.indoors,'home visit');
   check(until(()=>!!relation('lulu','yuki').gift)&&!city().notes.length,'gift at home');
   check(bayFacts({kind:'circle'}).some(e=>e.place==='roomyuki'&&e.actors.includes('yuki')),'both present')
  });
  await fixture(30,0);
  await page.evaluate(()=>{
   const out=new Set();
   for(let h=0;h<24;h++){
    retime(11,30,h);
    for(const [i,id] of residentKeys.entries()){
     const expected=h<6+i%3||h>=22+i%2?'睡觉':[7+i%2,12+i%2,18+i%2].includes(h)?'吃饭':h<12||h>=14&&h<17?'工作':h>=20?'在家':'散步';
     check(neighborStatus(id,clock(),true)===expected,'schedule '+id+' '+h);
     check(goingHome(places[id])===!!places[id].indoors,'actual home '+id+' '+h);
     if(!places[id].indoors)out.add(id)
    }
   }
   check(out.size===8,'everyone made it outside')
  });
  assert.deepEqual(errors,[]);
  console.log('PASS circle160: physical trips, visibility, private stories, purchases, calendar, sick leave, birthday, booking, narrow and desktop layout')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
