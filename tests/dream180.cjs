'use strict';
const fixture=require('./baytest.cjs');
async function install(ev){
 await ev(()=>{
  prefs.sound=false;prefs.notify=false;prefs.away=false;
  S.energy=91;S.hp=100;S.fullUntil=clock()+24*HOUR;S.nextInvite=S.travel.next=clock()+10*86400000;
  cancel();closePanel();
  window.slumberTest=()=>{landAt('bed');beginRest('bed');step(12);pressUi('isle/dream');check(!sheet.hidden&&sheet.dataset.open==='dream'&&sheet.querySelector('.lunaBook'),'dream opened');widthOK()};
  window.nightItem=(k,i='')=>{
   const a=sheet.querySelector('[data-ui^="starlit/'+k+'/'+i+'"]');check(a&&!a.disabled,'control '+k+'/'+i);return a
  };
  window.stars=(k,i='')=>nightItem(k,i).click();
  window.dreamInk=()=>S.isle.nights[0].ink;
  window.solve=()=>{
   const d=S.isle.dream;
   for(const goal of [...d.spots,24,23,24]){
    const seen=new Set([d.at]),q=[[d.at]];let ok=false;
    while(q.length){
     const p=q.shift(),x=p.at(-1);
     if(x===goal){
      for(const n of p.slice(1))pressUi('isle/step/'+n);
      ok=true;break
     }
     for(const y of [x-7,x+7,x-1,x+1])if(y>=0&&y<49&&dreamNear(x,y)&&!seen.has(y)&&!d.rocks.includes(y)){seen.add(y);q.push([...p,y])}
    }
    check(ok,'every star is reachable')
   }
  };
  window.privacyState=()=>JSON.stringify([S.thought,S.book.events,S.history,records({limit:200}).map(r=>[r.uid,r.kind]),S.agenda,S.isle.papers,S.facts]);
  window.awaken=()=>{pressUi('isle/wake');step(26);check(!resting&&sheet.hidden,'wake')};
 })
}
async function scenes({ev,page,shot,reload}){
 await install(ev);
 await ev(()=>{
  dispatch('pier');pressUi('starlit');check(sheet.dataset.open==='dreamInfo'&&!S.isle.nights.length,'entry does not create a night');widthOK();closePanel();
  recordDay('我在家里叠被子。','chore');slumberTest();
  check(S.isle.nights[0].first===0&&S.isle.dream.n===1,'today influenced the scene');
  window.silentBefore=privacyState();window.pearls=S.pearl;window.origCash=cash
 });
 const art=()=>page.locator('.lunaWindow img').evaluate(x=>x.decode());
 await art();await shot('night-home');
 for(const [i,name]of ['cabin','street','whale'].entries()){
  await ev(i=>{stars('place',i);widthOK()},i);await art();
  for(let j=0;j<3;j++){
   const e=page.locator('.lunaTouch').nth(j);
   const b=await e.boundingBox();if(!b||b.width<40||b.height<40)throw Error('target size '+JSON.stringify(b));
   await e.tap();
   await ev(({i,j})=>{
    const r=nightItem('pick',1).dataset.ui;check(sheet.querySelectorAll('.lunaExcerpt button').length===2,'choice');
    stars('pick',(i+j)%2);dispatch(r);check(dreamInk()[i][j]===(i+j)%2,'cannot replay previous control');widthOK()
   },{i,j});
   if(i===0&&j===0){await art();await shot('night-first')}
  }
  await ev(()=>check(!!sheet.querySelector('.lunaEnd'),'ending'));await art();await shot('night-'+name)
 }
 await ev(()=>{
  check(privacyState()===silentBefore&&S.pearl===pearls&&cash===origCash,'dream choices are local');
  stars('path');check(sheet.querySelectorAll('.dreamMap button').length===49,'board');
  window.spotsOld=S.isle.dream.spots.slice();solve();check(privacyState()===silentBefore,'fantasy not a town fact');
  check(S.isle.dream.done&&S.pearl===pearls+1,'one pearl');
  pressUi('isle/dream');stars('path');solve();check(S.pearl===pearls+1,'same night');widthOK()
 });
 await shot('night-path');
 await ev(()=>{awaken();dispatch('starlit');check(sheet.querySelectorAll('.nightEntry').length===1,'one night');stars('read');stars('touch',0);check(!sheet.querySelector('.lunaExcerpt button'),'read only');widthOK()});
 await art();await shot('night-memory');
 await ev(()=>{window.chatBefore=privacyState();stars('ask');check(sheet.dataset.open==='chat'&&sheet.textContent.includes('我梦见了巨鲸星河'),'chat from shelf');check(privacyState()===chatBefore,'local shelf read')});
 await shot('night-talk');await ev(()=>{
  const question='我梦见明天下午三点到灯塔，梦里有鲸鱼。';
  say('me',question);
  check(sheet.textContent.includes('我梦见了巨鲸星河')&&privacyState()===chatBefore&&!$('agendaChat')?.innerText.includes('确认约定'),'no actual agenda, record or trip');
  say('momo',question);check(sheet.textContent.includes('没有进过她的梦')&&!sheet.textContent.includes('巨鲸星河')&&privacyState()===chatBefore,'town boundary');
  dispatch('starlit');sleepGame();check(sheet.hidden,'privacy on sleep');paused=false;
  sessionStorage.checkPearl=S.pearl;sessionStorage.origSpots=JSON.stringify(spotsOld)
 });
 await reload();await install(ev);
 await ev(()=>{
  slumberTest();check(dreamInk().flat().every(n=>n>=0),'cold restart');
  stars('path');check(JSON.stringify(S.isle.dream.spots)===sessionStorage.origSpots,'same map');
  solve();check(S.pearl===+sessionStorage.checkPearl,'no repeat after reload');awaken();
  const before=S.isle.dream.date;window.startDay=utc;
  utc+=86400000;S.fullUntil=utc+90*HOUR;recordDay('一起走到树下。','date');
  slumberTest();check(S.isle.nights[0].first===1,'social place');
  window.oldButton=nightItem('touch',0).dataset.ui;utc+=86400000;S.fullUntil+=86400000;
  bayEvent({kind:'voyage',title:'潜水返航',actors:['hero'],place:'grotto',body:'私人原话不进入梦境'});
  dispatch(oldButton);check(S.isle.nights[0].first===2&&!sheet.querySelector('.lunaExcerpt button'),'midnight reset without replay');
  check(!JSON.stringify(S.isle.nights).includes('私人原话')&&!JSON.stringify(S.isle.dream).includes('私人原话'),'no raw detail');
  stars('path');solve();check(S.pearl===+sessionStorage.checkPearl+1,'new day can receive pearl');
  awaken();utc=startDay;slumberTest();stars('path');solve();check(S.pearl===+sessionStorage.checkPearl+1,'rollback safe');awaken()
 });
}
async function shelf({ev,shot,page,reload}){
 await install(ev);
 await ev(()=>{
  const old=makeDream(),stamp=old.date;old.done=true;old.n=2;old.found=[1];old.at=23;old.cards[1]='旧版留下的星贝';delete S.isle.nights;
  sessionStorage.legacy=JSON.stringify(old.spots);sessionStorage.legacyDay=stamp
 });
 await reload();await install(ev);await ev(()=>{
  check(!S.isle.nights.length&&S.isle.lastStarPearl===sessionStorage.legacyDay,'migrate old reward');
  dispatch('starlit');check(sheet.textContent.includes('旧版留下的星贝'),'legacy card');closePanel();
  slumberTest();check(S.isle.dream.at===23&&JSON.stringify(S.isle.dream.spots)===sessionStorage.legacy,'old map and position');
  awaken();
  for(let i=0;i<9;i++){
   utc+=86400000;S.fullUntil=utc+9*HOUR;S.nextInvite=S.travel.next=clock()+48*HOUR;
   recordDay('天文观察','skywatch');slumberTest();stars('touch',i%3);stars('pick',i%2);awaken()
  }
  check(S.isle.nights.length===7&&S.isle.nights.every(r=>r.first===2),'rolling seven, astronomical motif');
  dispatch('starlit');widthOK();check(sheet.querySelectorAll('.nightEntry').length===7,'night shelf')
 });
 await page.locator('.nightEntry img').first().evaluate(im=>im.decode());await shot('night-library');
 await ev(()=>{stars('read');stars('touch',2);widthOK()});
 await page.locator('.lunaWindow img').evaluate(im=>im.decode());await shot('night-desktop');
 await ev(()=>{
  S.isle.nights.unshift({date:'wrong',first:0},{...S.isle.nights[0],ink:[['BAD',2,1]],motifs:[-25,309,'name']});
  S.isle.dream={date:localDate(clock()),spots:[-1],done:true,found:null,rocks:null};
  window.pcBackground=true;pierMods.starlit.hide();check(sheet.hidden,'background');window.pcBackground=false
 });
 await reload();await install(ev);await ev(()=>{
  check(S.isle.nights.length===7&&S.isle.nights[0].ink[0].join(',')==='-1,-1,1','safe normalized');
  slumberTest();stars('path');const n=S.pearl;solve();check(S.pearl===n,'damaged board cannot duplicate reward')
 })
}
(async()=>{
 await fixture(scenes,{viewport:{width:320,height:680}});
 console.log('PASS 3 scenes, 9 interactive objects, private local chat, old board, interruptions, midnight, clock change and restart');
 await fixture(shelf,{viewport:{width:1260,height:800},isMobile:false,hasTouch:false});
 console.log('PASS old dream, rolling week, malformed draft guard, desktop layout')
})().catch(e=>{console.error(e);process.exitCode=1})

