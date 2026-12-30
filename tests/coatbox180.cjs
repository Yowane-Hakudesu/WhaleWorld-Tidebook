'use strict';
const bay=require('./baytest.cjs');
async function flow({ev,shot,page,reload}){
 const boot=()=>ev(()=>{
  cancel();closePanel();prefs.sound=false;dispatch('sky/0');closePanel();
  S.nextInvite=S.travel.next=utc+86400000;nextStroll=now+86400000;
  S.fullUntil=utc+86400000;S.hp=100;S.energy=100;
  window.spare=()=>S.coatbox;window.hooks=()=>S.porch;
  window.staffCoat=()=>pierMods.shops.status('shop');
  window.untilCoat=(fn,label,m=1450)=>{while(!fn()&&m-->0)step();check(fn(),label+' '+JSON.stringify(staffCoat()))};
  window.ct=k=>{const a=sheet.querySelector('[data-ui^="coatbox/'+k+'/"]');check(a&&!a.disabled,'button '+k);a.click()};
  window.readyShop=()=>{landAt('shop');untilCoat(()=>staffCoat().open,'lulu returns')};
  window.spendCoat=()=>{dispatch('coatbox');ct('buy');walkAll();check(personalTrip?.stage==='act'&&personalHere(personalTrip),'real counter')};
  window.journeyCoat=()=>{walkAll();untilCoat(()=>!personalTrip,'personal trip finishes',120)};
  window.chargeCount=()=>S.letters.book.filter(r=>r.text==='替换雨衣').length
 });
 await boot();await ev(()=>{
  sessionStorage.coatCash=cash;
  S.letters.pocket=0;dispatch('isle/wear/1');check(dressIndex()===1,'original still free');dispatch('isle/wear/auto');
  dispatch('living');pressUi('coatbox');widthOK();check(!spare().wish&&!personalTrip,'opt in');
  ct('wish');ct('pause');check(!spare().wish&&S.letters.pocket===0,'change wish');
  ct('wish');check(/还差 18 枚/.test(sheet.innerText),'insufficient');
  S.letters.pocket=18;dispatch('coatbox');check(!staffCoat().open&&sheet.textContent.includes('店休'),'Tuesday blocked');
  utc=+new Date(2026,11,30,10,4);S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+86400000;readyShop();
  S.letters.shopping={who:'rin',item:'stamp',paid:0};dispatch('coatbox');
  check(!sheet.querySelector('[data-ui^="coatbox/buy/"]')&&sheet.textContent.includes('礼物'),'earmark');
  S.letters.shopping=null;dispatch('coatbox');widthOK()
 });
 const load=()=>page.locator('.slickerArt img').evaluate(img=>img.decode());
 await load();await shot('raincoat-wish');
 await ev(()=>{
  const key=sheet.querySelector('[data-ui^="coatbox/buy/"]').dataset.ui;ct('pause');dispatch(key);
  check(!personalTrip&&!spare().bought,'expired choice');
  ct('wish');spendCoat();step(14);dispatch('living');step(61);check(!spare().bought&&S.letters.pocket===18,'menu pauses');
  pressUi('living/stop');closePanel();check(!personalTrip&&!spare().bought,'cancel');
  spendCoat();step(14);S.letters.pocket=17;step(54);check(!spare().bought&&S.letters.pocket===17,'money changed');
  S.letters.pocket=18;spendCoat();step(10);const clerk=places[staffCoat().staff];check(clerk,'actual counter');
  const y=clerk.y,x=clerk.x;clerk.x=0;clerk.y=0;clerk.nextWalk=now+9000;
  check(!staffCoat().open,'clerk left');
  // Complete the last frame with the clerk away, before their ordinary walking tick.
  personalTrip.progress=personalTrip.style.seconds-.04;personalTick(.1);
  check(!spare().bought&&!personalTrip&&S.letters.pocket===18,'cannot pay an empty counter');
  clerk.x=x;clerk.y=y;readyShop();
  spendCoat();window.oldCoatAction=personalTrip;step(57);check(spare().bought&&!spare().home&&S.letters.pocket===0&&chargeCount()===1,'paid');
  pierMods.coatbox.finish(oldCoatAction);check(chargeCount()===1&&cash===+sessionStorage.coatCash,'cannot settle twice');
  const rec=bayFacts({uid:spare().uid})[0];check(rec.scope==='private'&&rec.actors.includes('hero')&&rec.actors.length===2,'receipt');
  dispatch('coatbox');widthOK()
 });
 await load();await shot('raincoat-parcel');
 await reload();await boot();await ev(()=>{
  check(spare().paid===18&&!spare().home&&chargeCount()===1&&S.letters.pocket===0,'parcel retained');
  dispatch('coatbox');ct('unpack');step(6);check(walking&&!!livingPose(),'bag in hand');
  stopPersonal();dispatch('coatbox');ct('unpack');journeyCoat();
  check(map===home&&spare().home&&chargeCount()===1,'home');
  landAt('bench');dispatch('sky/2');closePanel();step(19);
  check(dressIndex()===1&&hooks().wet,'first wet coat');
  dispatch('porch');pressUi('porch/hang');journeyCoat();
  check(hooks().hung&&!hooks().wet&&!spare().hung,'first peg');
  sessionStorage.due=hooks().dry;landAt('bench');step(18);
  check(spare().swaps===1&&spare().hung&&spare().dry===+sessionStorage.due&&hooks().wet&&!hooks().hung,'spare worn and damp coat left on peg');
  dispatch('porch');pressUi('porch/hang');journeyCoat();
  check(spare().hung&&hooks().hung&&spare().dry<hooks().dry,'second wet coat');
  dispatch('coatbox');widthOK();check(livingAnswer('有几件雨衣？').includes('两件'),'local reply')
 });
 await load();await shot('raincoat-changing');
 await ev(()=>{closePanel();step(28);render()});await shot('raincoat-hooks');
 await reload();await boot();await ev(()=>{
  check(spare().hung&&hooks().hung&&spare().swaps===1,'two hooks survive');
  utc=spare().dry+1;step();dispatch('coatbox');ct('collect');journeyCoat();
  check(!spare().hung&&hooks().hung,'right hook only');
  utc=hooks().dry+10;step();dispatch('porch');pressUi('porch/take');journeyCoat();
  check(!hooks().hung&&!spare().hung&&!hooks().wet&&chargeCount()===1&&cash===+sessionStorage.coatCash,'two dry coats');
  dispatch('coatbox');widthOK()
 });
 await load();await shot('raincoat-shelf');
 await ev(()=>{
  S.coatbox={paid:0,bought:clock(),home:clock(),hung:clock(),swaps:100};pierMods.coatbox.init();
  check(!spare().home&&!spare().bought&&!spare().hung,'bad receipt cannot mint a spare')
 });
}
bay(flow,{viewport:{width:320,height:700}}).then(()=>console.log('PASS original coat, wish, shift, payment, parcel, both hangers and reload')).catch(e=>{console.error(e);process.exitCode=1});

