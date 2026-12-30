// Offline, disposable Edge worlds using the actual shared game scripts.
const bay=require('./baytest.cjs');
async function fixture(ev){
 await ev(()=>{
  cancel();closePanel();prefs.sound=false;
  window.sh=pierMods.shoals;
  window.storm=()=>S.shoals.storm;
  window.sb=key=>sheet.querySelector('[data-ui="shoals/'+key+'"]');
  window.tap=key=>{const b=sb(key);check(!!b,'missing '+key);b.click()};
  window.lookup=prefix=>sheet.querySelector('[data-ui^="shoals/'+prefix+'"]');
  window.hit=prefix=>{const b=lookup(prefix);check(!!b,'missing '+prefix);b.click()};
  window.openSh=(k='book')=>dispatch('shoals/'+k);
  window.fact=uid=>bayFacts({uid,limit:1})[0];
  window.until=(fn,tag,n=2200)=>{while(!fn()&&n-->0)step();check(!!fn(),tag+' '+JSON.stringify({task:storm(),condition,walking,x:hero.x,y:hero.y,wx:places[storm()?.worker]?.x,wy:places[storm()?.worker]?.y}))};
  window.timeAt=(t,sky)=>{
   utc=t;nourish(100);S.travel.next=S.nextInvite=utc+4*86400000;nextStroll=now+99999999;
   dispatch('sky/'+sky);step(14)
  };
  window.setShore=(i,h)=>{timeAt(+new Date(2026,11,29,h,4),0);openSh('view/'+i);if(sb('go/'+i)){tap('go/'+i);walkAll(4000)}};
  window.look=i=>{tap('start/'+i);until(()=>!sheet.hidden&&lookup('answer/'),'question '+i,110)};
  window.match=i=>{
   const b=Array.from(sheet.querySelectorAll('[data-ui^="shoals/answer/"]')).find(b=>b.dataset.ui.endsWith('/'+i));
   check(!!b,'correct identification present '+i);const key=b.dataset.ui;b.click();return key
  };
  window.chooseDay=(i=0,after=0)=>{
   for(let n=0;n<160;n++){
    const t=+new Date(2027,0,2+n,10,24),d=+new Date(2027,0,3+n,10,4);
    if(t>after&&workDay(t)%6===i&&stormSky(skies[naturalSky(t)][0])&&!stormSky(skies[naturalSky(d)][0]))return [t,d]
   }
   throw Error('no suitable local test date')
  };
  window.startStorm=i=>{const [t,d]=chooseDay(i,utc+86400000);timeAt(t,'auto');check(storm()?.beach===i&&storm().phase===0,'observe real storm');timeAt(d,'auto');until(()=>storm().phase===1,'organizer issued');openSh('repair')};
  window.assemble=()=>{hit('accept/');walkAll(4500);until(()=>lookup('build/'),'arrive with helper',2800)};
  window.finishSide=stepNo=>{hit('build/');until(()=>storm().phase===stepNo,'finish step '+stepNo,110)};
  check(sh&&S.shoals?.album.length===6,'registered shoal module')
 })
}


async function observation({ev,shot,reload}){
 await fixture(ev);
 await ev(()=>{
  dispatch('pier');check(sheet.querySelector('[data-ui="shoals"]'),'pier entrance');
  dispatch('isle/wild');check(sheet.querySelector('[data-ui="shoals"]'),'wildlife entrance');
  timeAt(+new Date(2026,11,29,6,4),0);openSh();widthOK()
 });
 await shot('book390');
 for(const [i,h] of [[0,6],[1,8],[4,9],[3,16],[2,18],[5,20]]){
  await ev(([i,h])=>{
   setShore(i,h);
   check(!!sb('start/'+i),'reachable viewpoint '+i);
   if(i===0){
    tap('start/0');step(6);cancel();step(45);check(!S.shoals.album[0].days,'manual intervention');
    openSh('view/0');tap('start/0');step(8);sleepGame();utc+=3500;check(!S.shoals.album[0].days,'app suspension');
    wake();step(18);openSh('view/0')
   }
   tap('start/'+i);step(12);check(!S.shoals.album[i].days&&sheet.hidden,'in-person duration');render()
  },[i,h]);
  await shot('view'+i);
  await ev(i=>{
   until(()=>!sheet.hidden&&lookup('answer/'),'identification '+i,80);
   const b=Array.from(sheet.querySelectorAll('[data-ui^="shoals/answer/"]')).find(b=>!b.dataset.ui.endsWith('/'+i));
   b.click();check(!S.shoals.album[i].days,'wrong response not credited');
   const key=match(i),a=S.shoals.album[i];check(a.days===1&&a.notes.length===1&&fact(a.notes[0].uid).scope==='private','weather preview is private');
   check(!bayFacts({kind:'wild',scope:'public'}).some(e=>e.body.includes('当时正在体验'))&&!S.isle.papers.some(p=>p.items.some(v=>v.text.includes('当时正在体验'))),'no private copy in either newspaper');
   dispatch(key);check(a.days===1&&a.notes.length===1&&!sb('start/'+i),'no replay');widthOK()
  },i)
 }
 await shot('whale390');
 await reload();await fixture(ev);
 await ev(()=>{
  check(S.shoals.album.every(a=>a.days===1&&a.first===a.last&&a.notes.length===1),'six receipts persist');
  openSh();widthOK()
 })
}


async function cleanup({ev,shot,reload}){
 await fixture(ev);
 await ev(()=>{
  const [t,d]=chooseDay(0);
  timeAt(d-86400000,7);check(!storm(),'preview alone does not damage a sign');
  timeAt(t,'auto');const r=storm();check(r?.phase===0&&r.beach===0&&fact(r.uid).kind==='storm','actual storm');
  landAt('sea');openSh('repair');check(!lookup('accept/'),'wait until next day');
  timeAt(t+12*60000,'auto');check(r.phase===0,'no same-day recruitment');
  timeAt(d,'auto');until(()=>r.phase===1,'next-day bulletin');
  dispatch('notices');check(sheet.querySelector('[data-ui="shoals/repair"]'),'notice board referral');
  pressUi('shoals/repair');check(lookup('accept/'),'join after posting');widthOK()
 });
 await shot('volunteer390');
 await ev(()=>{
  const r=storm();window.prior=[cash,S.projects.wood,S.letters.pocket];
  hit('accept/');cancel();closePanel();step(32);
  check(r.phase===2,'interrupted route kept acceptance');landAt('fountain');step(30);
  check(!sh.busy(r.worker),'freed helper after cancellation');
  openSh('repair');assemble();check(sh.busy(r.worker),'onsite helper');
  const key=lookup('build/').dataset.ui;hit('build/');step(8);cancel();step(44);
  check(r.phase===2&&!r.clean,'interrupted work not credited');
  openSh('repair');if(lookup('accept/'))assemble();finishSide(3);
  check(r.clean&&fact(r.clean).actors.includes(r.worker),'real helper in receipt');
  dispatch(key);check(r.phase===3&&!r.finish,'reject duplicate salvage');
  check(JSON.stringify(prior)===JSON.stringify([cash,S.projects.wood,S.letters.pocket]),'isolated materials, no costs');
  closePanel();render()
 });
 await shot('wood390');
 await reload();await fixture(ev);
 await ev(()=>{
  const r=storm();check(r.phase===3&&r.clean&&!sh.busy(r.worker),'salvage saved, no phantom reservation');
  openSh('repair');assemble();const prior=[cash,S.projects.wood,S.letters.pocket];
  finishSide(4);
  check(!sh.busy(r.worker)&&fact(r.finish).source===r.clean&&fact(r.clean).source===r.post&&fact(r.post).source===r.uid,'confirmed chain');
  check(S.shoals.archive.length===1&&S.shoals.repaired[r.beach],'physical restored sign');
  check(JSON.stringify(prior)===JSON.stringify([cash,S.projects.wood,S.letters.pocket]),'no monetary changes');
  dispatch('shoals/build/3/'+r.at);step(60);check(S.shoals.archive.length===1,'one receipt');widthOK()
 });
 await shot('complete390');await ev(()=>{closePanel();render()});await shot('fixed390')
}


async function diving({ev,shot,reload}){
 await fixture(ev);
 await ev(()=>{
  const t=+new Date(2026,11,29,10,4);timeAt(t,'auto');
  const a=S.shoals.album[0],make=(key,extra)=>bayEvent({kind:'dive',place:'reef',scope:'private',actors:['hero'],title:'珊瑚园',body:'潜水时看见了银蓝鱼群。',key,...extra});
  const old=make('test-expired');step(68);
  check(!sh.dive('fish','reef',old),'stale');
  const k=make('test-reef'),wrong=make('test-actor',{actors:['momo']}),other=make('test-kind',{kind:'help'});
  check(!sh.dive('fish','reef',other)&&!sh.dive('fish','reef',wrong)&&!sh.dive('fish','grotto',k)&&!sh.dive('shark','reef',k)&&!sh.dive('whale','reef',k)&&!sh.dive('fish','toString',k)&&!sh.dive('fish','reef','noSuchReceipt'),'bad receipts');
  check(sh.dive('fish','reef',k)&&!sh.dive('fish','reef',k),'single valid dive');
  check(!sh.dive('fish','reef',make('test-repeat')),'one dive per species per day');
  check(a.days===1&&a.notes.length===1&&a.notes[0].uid===k&&fact(k).scope==='private','private original retained');
  openSh('view/0');tap('go/0');walkAll();check(sb('start/0'),'real coast');look(0);match(0);
  check(a.days===1&&a.notes.length===2&&fact(a.notes[0].uid).scope==='public','two methods in one day');
  check(bayFacts({kind:'wild',scope:'public'}).filter(e=>e.body.includes('银蓝鱼群')).length===1,'one original per natural sighting');widthOK();
 });
 await shot('reef320');
 await reload();await fixture(ev);
 await ev(()=>{
  for(let n=1;n<8;n++){
   utc+=86400000;
   const k=bayEvent({kind:'dive',place:'wreck',actors:['hero'],title:'沉船',body:'银蓝鱼群在破旧的船舷边。',key:'test-daily-'+n});
   check(sh.dive('fish','wreck',k),'fresh receipt '+n)
  }
  check(S.shoals.album[0].days===8&&S.shoals.album[0].notes.length===4,'bounded recent cards');
  openSh('view/0');widthOK();openSh();widthOK()
 })
}


async function coastWorks({ev,shot}){
 await fixture(ev);
 for(let i=0;i<6;i++){
  await ev(i=>{
   startStorm(i);assemble();
   if(i===1){
    hit('build/');step(12);dispatch('sky/7');step(45);
    check(storm().phase===2&&!sh.busy(storm().worker),'unsafe weather suspends work');
    dispatch('sky/auto');step(16);openSh('repair');if(lookup('accept/'))assemble()
   }
   finishSide(3);finishSide(4);
   check(S.shoals.archive.length===i+1&&S.shoals.repaired[i]&&fact(storm().finish)?.scope==='public','completed coast '+i);
   widthOK();closePanel();render()
  },i);
  await shot('shoreRepair'+i)
 }
}
async function desktop({page,ev,shot,reload}){
 await page.addInitScript(()=>{
  window.whalePC={on(){},command(){},notice(){}};
  window.Harbor={load:()=>localStorage.saved||'null',save:v=>localStorage.saved=v,motion(){},hasAI:()=>false,notificationsOn:()=>false}
 });
 await reload();await fixture(ev);
 await ev(()=>{
  setShore(0,6);closePanel();render();
  const clickFish=()=>{for(let x=15;x<19;x+=.22)for(let y=32;y<35;y+=.22)if(sh.touch(x,y))return true;return false};
  check(clickFish()&&sb('start/0'),'tap a live animal');widthOK();
  timeAt(+new Date(2026,11,29,6,14),7);closePanel();
  check(!clickFish(),'animals hide in storm');
  timeAt(+new Date(2026,11,29,12,14),6);openSh('view/2');
  check(sb('go/2'),'jellyfish under polar night');openSh('view/5');check(sb('go/5'),'whale under polar night');
  openSh();widthOK()
 });
 await shot('shoals1280')
}


(async()=>{
 await bay(observation);console.log('PASS six shoreline routes, timed sightings, interruptions, identification, reload');
 await bay(cleanup);console.log('PASS natural storm, next-day post, physical helper, interrupted salvage, saved wood, repaired sign');
 await bay(diving,{viewport:{width:320,height:690}});console.log('PASS private dive receipts, real coast, same-day indexing and 320 px layout');
 await bay(coastWorks);console.log('PASS six actual repair routes, dangerous weather, six public chains');
 await bay(desktop,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false});console.log('PASS desktop map touch, extreme weather and polar night');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
