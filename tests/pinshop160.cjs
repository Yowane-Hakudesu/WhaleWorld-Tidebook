// The shop must really have somebody on duty. The paid star is not a coin sink on reload.
require('./baytest.cjs')(async({ev,assert,page,shot,reload})=>{
 await ev(()=>{
  cancel();closePanel();dispatch('sky/0');prefs.sound=false;
  S.nextInvite=S.travel.next=utc+86400000;nextStroll=now+86400000;
  S.letters.pocket=20;window.startCash=cash;
  window.hairStaff=()=>pierMods.shops.status('shop');
  window.until=(fn,label,max=1300)=>{while(!fn()&&max-->0)step();check(fn(),label+' '+JSON.stringify(hairStaff()))};
  dispatch('letters/purse');pressUi('pinshop');widthOK();
  check(!hairStaff().open&&/店休/.test(sheet.innerText),'leisure day');
  dispatch('pinshop/buy');check(!personalTrip&&!S.starcase.paid,'no shop on Tuesday');closePanel();
  utc=+new Date(2026,11,30,10,4);S.nextInvite=S.travel.next=utc+86400000;
  S.fullUntil=utc+86400000;S.hp=100;S.energy=100;
  landAt('shop');until(()=>hairStaff().open,'return to duty');
  const o=places[hairStaff().staff];check(o.id==='lulu'&&!o.walk,'actual shift');
  hero.x=o.x;hero.y=o.y-1;o.greetUntil=0;
  until(()=>!!o.walk,'make room',50);check(!hairStaff().open,'no phantom staff');
  const hx=hero.x;until(()=>!o.walk&&Math.abs(o.x-hx)>=1,'not standing on customer',80);
  landAt('home');until(()=>hairStaff().open,'return to till',220);
  const b=S.letters;b.shopping={who:'yuki',item:'cake',paid:0};b.pocket=12;
  dispatch('pinshop/buy');check(!personalTrip&&/礼物留/.test(sheet.innerText)&&b.pocket===12,'gift reservation');
  b.shopping=null;dispatch('pinshop');widthOK()
 });
 await page.waitForFunction(()=>sheet.querySelector('[data-living]')?.dataset.state==='ready',null,{polling:60});
 for(const width of [320,390,1240]){
  await page.setViewportSize({width,height:width===320?690:810});
  await ev('resize();render();widthOK()');if(width===320)await shot('starcase320')
 }
 await page.setViewportSize({width:390,height:820});
 await ev(()=>{
  pressUi('pinshop/buy');check(personalTrip?.target==='store','real route');walkAll();check(personalTrip?.stage==='act','at till');
  step(11);dispatch('living');check(!/undefined/.test(sheet.innerText),'trip title');step(58);
  check(personalTrip.progress<2&&!S.starcase.bought&&S.letters.pocket===12,'no menu debit');
  pressUi('living/stop');closePanel();check(!personalTrip&&S.letters.pocket===12,'interrupt');
  dispatch('pinshop/buy');walkAll();step(12);
  S.letters.pocket=11;step(50);check(!S.starcase.bought&&S.letters.pocket===11,'re-check amount');
  S.letters.pocket=12;dispatch('pinshop/buy');walkAll();window.sale=personalTrip;step(55);
  check(S.starcase.bought&&S.letters.pocket===0&&cash===startCash,'one purchase');
  pierMods.pinshop.finish(sale);dispatch('pinshop/buy');
  check(!personalTrip&&S.letters.book.filter(x=>x.amount===-12).length===1&&cash===startCash,'stale purchase');
  const e=bayFacts({uid:S.starcase.uid})[0];check(e.scope==='private'&&e.actors.join(',')==='hero,lulu','sale record');
  dispatch('isle/cloth');pressUi('pinshop');pressUi('pinshop/try');walkAll();
  check(personalHere(personalTrip)&&map===home&&personalTrip.target==='shelf','wardrobe');
  const frames=new Set();for(let n=0;n<62;n++){frames.add(livingPose());step()}
  check([...frames].join(' ')==='unpin mirror pinfit pinshy','four poses')
 });
 await shot('starfit');
 await ev('step(27);check(S.starcase.tries===1&&cash===startCash&&S.letters.pocket===0,"fit free")');
 await reload();
 await ev(()=>{
  check(S.starcase.tries===1&&S.starcase.paid===12&&livingAnswer('发卡多少钱？').includes('12 枚'),'reload');
  dispatch('pinshop');widthOK();check(sheet.innerText.includes('试戴 1 次'),'in box');
  dispatch('pinshop/buy');check(!personalTrip&&S.letters.pocket===0,'no repeat on reload');
  check(!startPersonal('pinshop','store',true,{}),'manual only')
 });
 await shot('starbought');
 console.log('PASS shop attendance, yielding, reserve, stop/pause, debit once, private receipt, wardrobe, 320/390/1240, reload')
}).catch(e=>{console.error(e);process.exitCode=1});
