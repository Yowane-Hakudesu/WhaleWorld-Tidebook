// Offline counter and market regression. WHALE_GAME_DIR may be extracted APK assets.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const shots=process.env.WHALE_SHOP_SHOTS;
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
  window.utc=Number(sessionStorage.shopTime)||+new Date(2027,0,8,hour,4);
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
    hint:$('hint').innerText,sheet:sheet.innerText.slice(0,190),cash,orders:S.shops?.line}))
  };
  window.steps=(n=1)=>{for(let i=0;i<n;i++){now+=200;utc+=200;update(.2)}};
  window.until=(condition,message,n=450)=>{while(!condition()&&n-->0)steps();check(condition(),message)};
  window.find=key=>sheet.querySelector('[data-ui^="shops/'+key+'"]');
  window.clickUI=key=>{const b=sheet.querySelector('[data-ui="shops/'+key+'"]');check(b,'missing '+key);b.click()};
  window.press=key=>{const b=find(key);check(b,'missing '+key);b.click()};
  window.openShops=(page='')=>dispatch('shops'+(page?'/'+page:''));
  window.visitCounter=place=>{clickUI('go/'+place);until(()=>!walking&&sheet.dataset.open==='shops','route '+place)};
  window.marketAPI=pierMods.shops;
  check(marketAPI&&S.shops&&S.shops.line.length<=8,'shop initialization')
 });
 const ev=fn=>page.evaluate(fn);
 const reload=async()=>{
  await ev(()=>{save();sessionStorage.shopTime=utc});
  await page.reload({waitUntil:'load'});await prep()
 };
 const snap=async name=>{
  const widths=await ev(()=>{
   measureControls();render();
   return [sheet.scrollWidth,sheet.clientWidth,...Array.from(sheet.querySelectorAll('.shopClock button')).map(b=>b.scrollWidth-b.clientWidth)]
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
async function counters({ev,reload,snap}){
 await ev(()=>{
  dispatch('pier');check(sheet.querySelector('[data-ui="shops"]'),'town entrance');openShops();
  const api=marketAPI;
  check(!api.lit('shop')&&!api.status('barn').open,'no remote staff');
  check(api.duty('yuki')==='barn'&&api.duty('lulu')==='shop','morning rota');
  const b=S.shops.stock;
  check(!S.shops.booth.automatic&&b.berry===8&&b.milk===5,'initial inventory');
  steps(3);check(!api.status('shop').open,'assignment alone is not arrival');
  until(()=>['shop','bakery','barn','tea'].every(k=>api.status(k).open),'four physical shifts');steps(6);
  check(['shop','bakery','barn','tea'].every(k=>api.lit(k)),'sign matches light');
  check(b.berry===8&&b.milk===5&&b.jam===4&&b.cake===5&&b.tea===4,'recipe and harvest');
  check(bayFacts({kind:'shop',scope:'public'}).length===4,'public production records')
 });
 await snap('fresh');
 await ev(()=>{
  clickUI('desk/barn');clickUI('go/barn');steps(3);cancel();
  check(!S.shops.basket&&!walking&&cash===20,'nothing taken en route');
  openShops('desk/barn');visitCounter('barn');
  const n=S.shops.stock,old=n.berry,api=marketAPI;
  check(api.status('barn').staff==='yuki','right post');
  const quoted=find('buy/barn').dataset.ui,pre=cash;
  n.berry=1;dispatch(quoted);check(cash===pre&&n.berry===1,'changed price rejected');
  n.berry=old;openShops('desk/barn');
  const amount=api.quote('berry').price;
  press('buy/barn');check(cash===pre-amount&&stock('berry')===1&&n.berry===old-1,'buyer exchange');
  clickUI('cargo');clickUI('fruit');check(!stock('berry')&&n.berry===old,'voluntary top-up');
  const milk=n.milk;
  clickUI('milk');dispatch('shops/milk');check(n.milk===milk+1,'milk cooldown');
  clickUI('take');dispatch('shops/take');
  check(S.shops.basket&&n.milk===milk&&n.berry===old-2,'reserved cargo')
 });
 await reload();
 await ev(()=>{
  check(S.shops.basket&&S.shops.stock.berry===6,'cargo persisted');
  openShops('cargo');visitCounter('bakery');
  until(()=>marketAPI.status('bakery').open,'bakery staffed after reopen');
  openShops('cargo');
  const n=S.shops.stock,old=n.cake;
  clickUI('finish');dispatch('shops/finish');
  check(!S.shops.basket&&n.cake===old+2&&cake===1&&S.shops.slips.filter(x=>x.kind==='crate').length===1,'one delivery');
  const s=S.shops,d=s.stock;
  dispatch('sky/7');check(stormSky(seaWeather()),'storm');
  for(const k of Object.keys(s.due))s.due[k]=0;
  const before=JSON.stringify(d);steps(15);
  check(JSON.stringify(d)===before,'storm delays automatic supplies');
  d.milk=0;check(!marketAPI.boost('bakery')&&d.cake===old+2,'missing milk');
  d.milk=1;d.berry=2;d.cake=7;
  check(marketAPI.boost('bakery')&&d.milk===0&&d.berry===0&&d.cake===9,'measured batch');
  const stockAtFair=remains('cake');d.cake=0;
  check(remains('cake')===stockAtFair&&shopCake()&&cake===2,'separate care supply');
  openShops('cargo')
 });
 await snap('cold-room')
}
async function stall({ev,reload,snap}){
 await ev(()=>{
  check(free(town,13,18)&&free(town,14,18),'stall preserves old paths');
  S.berry=2;cake=1;openShops('stall');visitCounter('stall');
  check(hero.x===14&&hero.y===20&&cash===20,'physical free permit');
  clickUI('apply');press('put/berry');press('put/cake');
  check(S.berry===1&&cake===0&&!S.shops.booth.automatic,'items escrowed')
 });
 await snap('stock');
 await ev(()=>{
  clickUI('stall');clickUI('customers');clickUI('pick/berry');clickUI('customer/berry/momo');
  const q=S.shops.line[0];window.startPay=S.book.lives.momo.pay;
  check(q.id==='momo'&&cash===20&&!find('hello'),'nothing paid from afar');
  until(()=>find('hello/'+q.n),'front of line');
  clickUI('customers');clickUI('pick/cake');clickUI('customer/cake/shio');
  until(()=>sheet.innerText.includes('排队中'),'second customer takes position');
  check(find('hello/'+q.n)&&cash===20&&S.shops.booth.rows.cake.qty===1,'queue order and escrow')
 });
 await snap('two-buyers');
 await ev(()=>{
  const q=S.shops.line.find(o=>o.id==='momo'),second=S.shops.line.find(o=>o.id==='shio');
  clickUI('withdraw/'+second.n);
  check(!S.shops.line.some(o=>o.id==='shio')&&cash===20&&S.shops.booth.rows.cake.qty===1,'withdraw before payment');
  clickUI('hello/'+q.n);
  clickUI('wrap/'+q.n+'/cake');
  check(q.stage===1&&S.shops.booth.rows.cake.qty===1&&cash===20,'wrong item kept');
  clickUI('wrap/'+q.n+'/berry');check(q.stage===2&&cash===20,'wrapped not paid');
  sessionStorage.due=q.cost;sessionStorage.pay=startPay;sessionStorage.order=q.n
 });
 await reload();
 await ev(()=>{
  openShops('stall');
  const id=sessionStorage.order;
  check(S.shops.line.some(q=>String(q.n)===id&&q.stage===2)&&cash===20,'pending order restored');
  check(!find('hand/'),'buyer must return in person');
  until(()=>find('hand/'+id),'customer returned');
  const elapsed=now;
  while(now<elapsed+6000)steps()
 });
 await snap('queue');
 await ev(()=>{closePanel();steps(14)});
 await snap('customers');
 await ev(()=>{
  openShops('stall');
  const n=sessionStorage.order,cost=+sessionStorage.due,required=+sessionStorage.pay;
  clickUI('hand/'+n);dispatch('shops/hand/'+n);
  check(!S.shops.booth.rows.berry&&cash===20+cost&&S.book.lives.momo.pay===required-cost,'handoff once');
  check(S.shops.sales===1&&S.shops.gross===cost&&S.shops.slips[0].kind==='stall','one till slip');
  const uid=S.shops.slips[0].uid;
  check(uid&&bayFacts({uid})[0]?.scope==='private'&&!bayFacts({scope:'public'}).some(e=>e.uid===uid),'private sale');
  clickUI('tickets');press('slip/');check(sheet.innerText.includes('沫沫'),'buyer on receipt')
 });
 await snap('receipt');
 await ev(()=>{
  openShops('stall');clickUI('customers');clickUI('pick/cake');
  press('customer/cake/');clickUI('auto');
  const before=cash,orders=JSON.stringify(S.shops.line),cost=S.shops.booth.rows.cake.price;
  sleepGame();utc+=35000;steps(7);
  check(cash===before&&JSON.stringify(S.shops.line)===orders,'no settlement while suspended');
  wake();closePanel();go('bench');steps(3);cancel();
  until(()=>!S.shops.booth.rows.cake,'handoff at attended stall');
  check(cash===before+cost&&S.shops.sales===2&&!S.shops.booth.automatic,'only listed items');
  openShops('stall');if(find('go/stall'))visitCounter('stall');
  clickUI('stock');press('put/berry');clickUI('stall');clickUI('shutter');dispatch('shops/shutter');
  check(S.berry===1&&!S.shops.booth.permit&&Object.keys(S.shops.booth.rows).length===0,'refund once')
 })
}
async function relief({ev,reload,snap}){
 await ev(()=>{
  check(S.circle?.rest,'sick-leave integration');
  S.circle.rest.lulu={start:utc,until:utc+15*60000,cause:'调休',place:'shop'};
  openShops('desk/shop');steps(2);
  const s=S.shops,n=marketAPI;
  check(n.duty('lulu')==='shop'&&!n.lit('shop')&&n.status('shop').reason.includes('请假'),'absence closes scheduled counter');
  clickUI('call/shop');
  const substitute=s.calls.shop.id;check(!n.lit('shop'),'call is not physical presence');
  until(()=>n.lit('shop'),'substitute arrived');
  check(n.status('shop').staff===substitute,'actual substitute');
  clickUI('stop/shop');check(!n.lit('shop'),'substitute left');
  visitCounter('shop');clickUI('serve/shop');
  check(n.status('shop').staff==='hero','hero volunteers in person');
  s.stock.jam=2;s.due.shop=utc+600000;S.book.lives.momo.pay=50;
  const amt=n.quote('jam').price,start=cash;
  openShops('desk/shop');clickUI('choose/jam');
  clickUI('request/jam/momo');
  check(S.book.lives.momo.pay===50&&s.stock.jam===2,'no charge before arrival');
  until(()=>s.slips.some(r=>r.kind==='cover'),'sale on relief shift');
  check(s.keeps.momo.jam===1&&S.book.lives.momo.pay===50-amt&&s.stock.jam===1&&cash===start+2,'gift and money conserved '+[s.keeps.momo.jam,S.book.lives.momo.pay,amt,s.stock.jam,cash]);
  check(!n.ask('shio','jam')&&!find('choose/jam'),'final unit protected');
  closePanel();go('farm');steps(8);
  check(!s.cover&&!n.lit('shop'),'walking away closes relief');
  cancel();openShops('tickets')
 });
 await snap('relief');
 await reload();
 await ev(()=>check(S.shops.keeps.momo.jam===1&&S.shops.slips.some(r=>r.kind==='cover'),'personal inventory persisted'))
}
async function night({ev,reload,snap}){
 await ev(()=>{
  check(document.body.classList.contains('pc'),'desktop fixture');
  check(!marketAPI.lit('shop')&&!marketAPI.status('bakery').open,'night closing');
  S.berry=1;openShops('stall');visitCounter('stall');clickUI('apply');press('put/berry');
  clickUI('stall');clickUI('night');clickUI('box/berry');
  check(!S.berry&&!S.shops.booth.rows.berry&&S.shops.parcel&&cash===20,'night parcel held')
 });
 await snap('overnight');
 await ev(()=>{utc=+new Date(2027,0,9,0,10)});
 await reload();
 await ev(()=>{
  const q=S.shops.parcel;
  check(q&&cash===20,'parcel survived midnight');
  openShops('night');visitCounter('shop');clickUI('send/'+q.n);dispatch('shops/send/'+q.n);
  check(!S.shops.parcel&&cash===20+q.cost&&S.shops.sales===1,'single locker sale');
  openShops('stall');check(!find('night'),'same night cannot order twice');
  openShops()
 });
 await snap('desktop');
 await ev(()=>{
  const n=marketAPI;
  utc=+new Date(2027,0,12,10,10);S.fullUntil=utc+86400000;steps(6);
  check(n.status('shop').rest&&!n.lit('shop'),'weekly rest');
  const lifeBefore=S.book.lives.lulu.pay;
  const v={id:9988,job:0,shift:0,seat:0,settled:utc-1e5};
  S.isle.locals.push(v);
  check(!n.onShift(v,'bakery'),'not a roster-only clerk');
  const route={room:'bakery',x:3,y:7,steps:[]};
  dailyRoutes.set(v.id,route);
  check(n.onShift(v,'bakery')&&n.status('bakery').staff==='wander9988','actual traveler arrival');
  v.journey={};check(!n.onShift(v,'bakery'),'journey cannot cover');
  delete v.journey;route.steps.push([4,7]);check(!n.onShift(v,'bakery'),'in transit cannot cover');
  dailyRoutes.delete(v.id);S.isle.locals.pop();
  check(lifeBefore===S.book.lives.lulu.pay,'no pay on inspection');
  delete S.shops;n.init();
  check(S.shops.stock.cake===3&&!S.shops.booth.automatic&&!S.shops.line.length,'legacy load');
  S.shops={line:[{},null,{id:'me'}],stock:{berry:-1,cake:'broken'},booth:{automatic:'yes',rows:{pearl:{qty:1}}}};
  n.init();check(!S.shops.booth.automatic&&S.shops.stock.berry===8&&S.shops.stock.cake===3&&!S.shops.line.length,'damaged data')
 })
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
  await testPage(b,390,10,relief);console.log('PASS leave, substitute, in-person cover, inventory and commission');
  await testPage(b,390,10,counters);console.log('PASS staffed counters, routes, quotes, weather, cargo, care');
  await testPage(b,320,10,stall);console.log('PASS escrow, queue, handoff, private slips, foreground auto');
  await testPage(b,1168,23,night);console.log('PASS night locker, midnight reload, day off, real post, legacy saves')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
