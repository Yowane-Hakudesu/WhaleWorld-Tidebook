// Run against a local game copy only. No platform bridge, outside traffic or real profile.
const baytest=require('./baytest.cjs');
baytest(async({ev,shot,reload,page,assert})=>{
 const setup=()=>ev(()=>{
  window.siteIds=['shelfcave','shelfwood','shelfscope','shelflamp','shelfisle','shelfmist'];
  window.pageAt=i=>S.shelves.pages[i];
  window.deco=(i,t)=>places['sh'+i+t];
  window.doStep=(key,walk=false)=>{
   pressUi('shelves/'+key);
   if(walk)walkAll();
   step();
   if(!sheet.hidden)widthOK()
  };
  window.inside=i=>check(map===maps[siteIds[i]]&&$('swimBar').hidden,'expected dry '+siteIds[i]);
  window.toSite=i=>{
   const id=siteIds[i],o=places[id];
   check(onStage(o),'bad gate '+i);
   check(!sheet.hidden&&sheet.dataset.open==='shelfSite','missing entrance');
   doStep('in/'+i);inside(i);render();
   check($('shelfPin').textContent&&!$('shelfPin').hidden,'no wayfinder');
   check(pageAt(i).seen,'missing seen')
  };
  window.gate=i=>{
   dispatch('shelves/page/'+i);doStep('walk/'+i,true);toSite(i)
  };
  window.direct=i=>{
   landAt(siteIds[i]);dispatch('shelves/page/'+i);toSite(i)
  };
  window.onStage=o=>map.id===o.map&&hero.x===o.gx&&hero.y===o.gy;
  window.toPoint=(i,t)=>{
   if(sheet.hidden)dispatch('shelves/local');
   doStep('walk/'+i+'/'+t,true);inside(i);
   check(onStage(deco(i,t)),'missing point '+i+t)
  };
  window.collect=(i,t)=>{
   toPoint(i,t);doStep('take/'+i+'/'+t);
   check(pageAt(i).found,'not collected '+i+t)
  };
  window.leave=i=>{
   if(sheet.hidden)dispatch('shelves/local');
   doStep('out/'+i,true);check(onStage(places[siteIds[i]]),'exit '+i);
   check($('shelfPin').hidden&&S.shelves.trip===null,'stale pin '+i)
  };
  window.shelter=()=>{closePanel();cancel();Object.assign(prefs,{sound:false,pace:1.6,chat:false,away:false,motion:true,notify:false});S.fullUntil=clock()+48*3600000;S.hp=S.energy=S.mood=100;S.travel.next=clock()+86400000};
  window.atClock=(h,m,s=0)=>{const t=new Date(clock());t.setHours(h,m,s,0);utc=+t;step(2)};
  window.hereSafe=()=>check(free(map,Math.round(hero.x),Math.round(hero.y))&&!walking&&!todo.length&&!dash&&!flight&&!lift&&!S.swim&&!condition,'expected dry feet');
 });
 await setup();
 const art=()=>page.waitForFunction(()=>{
  const c=document.querySelector('canvas[data-shelf-scene]');
  return !c||c.getContext('2d').getImageData(40,151,1,1).data[3]>240
 },null,{polling:50,timeout:6700});
 await ev(()=>{
  shelter();dispatch('sky/0');
  check(ebb()&&tideFinds().length===12,'old shore');
  check(siteIds.every((id,i)=>maps[id].shelfIndex===i&&!!places['out'+id]),'missing map');
  check(siteIds.every(id=>free(maps[places[id].map],places[id].gx,places[id].gy)),'gate blocked');
  dispatch('atlasSea');pressUi('shelves');widthOK();
  check(sheet.querySelectorAll('.shelfPage').length===6,'missing atlas');
  for(let i=0;i<6;i++)dispatch('shelves/in/'+i);
  check(S.shelves.pages.every(p=>!p.seen),'teleport');
 });
 await art();await shot('shelves-atlas');
 await ev(()=>{pressUi('atlasSea');check(sheet.dataset.open==='seaBook','return to ebb');pressUi('shelves');doStep('page/0')});
 await shot('shelves-page');
 const before=await ev('cash');
 for(const i of [0,1,2,3,4,5]){
  await ev(i=>{
   shelter();
   if([0,4].includes(i)&&!ebb())atClock(11,1);
   if(i===2||i===5){
    dispatch('sky/0');dispatch('shelves/page/'+i);doStep('walk/'+i,true);
    check(onStage(places[siteIds[i]]),'gate arrival');
    dispatch('shelves/in/'+i);check(!pageAt(i).seen,'entered too soon');
    doStep('trial/'+i);
    dispatch('shelves/page/'+i);toSite(i)
   }else gate(i);
   const o=deco(i,'a');
   check(free(map,o.gx,o.gy)&&astar(map,hero.x,hero.y,o.gx,o.gy),'unreachable first clue');
   dispatch('shelves/local');
   dispatch('shelves/take/'+i+'/a');check(!pageAt(i).found,'remote collection');
   closePanel();render();
   check(hits.some(h=>h.o===o),'first point untappable '+i);
   check(hits.some(h=>h.o===places['out'+map.id]),'exit untappable '+i)
  },i);
  await shot('shelves-map'+i);
  await ev(i=>{
   if(i===5)check(!free(map,10,9)&&!free(map,13,6)&&!free(map,16,4),'fog open');
   collect(i,'a');
   dispatch('shelves/take/'+i+'/b');dispatch('shelves/move/'+i+'/0');
   check(!pageAt(i).done,'remote terminal');
   if(i===4){
    check(pageAt(i).n===0,'island mask');
    for(const [j,t] of [...'pqr'].entries()){
     collect(i,t);dispatch('shelves/take/'+i+'/'+t);
     check(pageAt(i).n===(1<<(j+1))-1,'island stone '+t)
    }
   }
   if(i===5){
    check(free(map,10,9)&&!free(map,13,6),'first lamp');
    collect(i,'p');check(free(map,13,6)&&!free(map,16,4),'second lamp');
    collect(i,'q');check(free(map,16,4),'third lamp')
   }
   toPoint(i,'b');widthOK()
  },i);
  await shot('shelves-puzzle'+i);
  await ev(i=>{
   const p=pageAt(i),move=x=>doStep('move/'+i+'/'+x);
   if(i===0){
    const j=Math.floor(p.found/1200000);move((j+1)%3);check(!p.n,'wrong note');
    for(const k of [0,2,1,0])move((j+k)%3)
   }else if(i===1||i===3){
    move(2);doStep('hint/'+i);doStep('reset/'+i);check(p.n===0,'reset failed');
    for(const k of i===1?[0,4,7]:[0,1,2,3])move(k)
   }else if(i===2){
    const n=Math.floor(p.found/86400000)%3;move(0);check(!p.n,'wrong star');
    for(const k of [[6,18,9],[16,7,14],[2,16,19]][n])move(k)
   }else doStep('take/'+i+'/b');
   check(p.done,'failed puzzle '+i);
   const done=p.done;
   dispatch('shelves/take/'+i+'/b');dispatch('shelves/move/'+i+'/2');
   check(done===p.done,'duplicate puzzle');
   leave(i)
  },i);
  console.log('map, walking and puzzle passed',i)
 }
 await ev(()=>{
  check(bayFacts({kind:'coast',scope:'private'}).length===6,'journal');
  dispatch('shelves/prints');widthOK();
  check(sheet.querySelectorAll('.shelfStamp').length===6,'missing prints')
 });
 await shot('shelves-prints');
 console.log('all six complete',before,await ev('cash'));

 assert.equal(await ev('cash'),before,'shelf trips charged the wallet');
 // Existing doors, automatic target queues and the original tide hunt must be
 // reachable from *each* new map. No exit is allowed to consume its next leg.
 await ev(()=>{
  shelter();atClock(12,1);
  for(const i of [0,1,2,3,4,5]){
   if(i===2||i===5)dispatch('sky/'+(i===2?6:8));
   direct(i);go(i%2?'scope':'bed');walkAll();step();
   check(map===(i%2?tower:home),'lost old route '+i);
   check(!S.shelves.trip&&!todo.length&&!path.length&&$('shelfPin').hidden,'stale route '+i);
   shelter()
  }
  for(const i of [0,1,2,3,4,5]){
   if(i===2||i===5)dispatch('sky/'+(i===2?6:8));
   if(!ebb())atClock(13,1);
   const idx=i*2,o=tideFinds().find(x=>x===shoreCache[idx]);
   check(o,'missing old find '+idx);const n=stock(o.k);
   direct(i);seekFind(idx);walkAll();
   check(map===town&&hero.x===o.x&&hero.y===o.y&&stock(o.k)===n+1,'missed old find '+i);
   check(pageAt([0,3,1,2,5,4][o.site]).clue,'missing clue '+i)
  }
  check(!S.shelves.trip&&S.shelves.pages.every(p=>p.clue),'stale hunt');
 });
 console.log('six old door exits, six old shore links and six discovery clues passed');
 const complete=await ev('JSON.stringify(pack())');
 await reload();await setup();
 await ev(()=>{
  check(S.shelves.pages.every(p=>p.clue&&p.done),'lost journal');
  check(bayFacts({kind:'coast',scope:'private'}).length===6,'duplicate evidence');
  shelter();atClock(13,8,25);dispatch('sky/0');direct(0);
  const hp=S.hp;
  check(free(map,9,10),'missing ebb');
  atClock(13,8,31);step(6);
  check($('shelfPin').classList.contains('urgent'),'no 90 second warning');
  go('sh0b');walkAll();closePanel();hereSafe();
  check(onStage(deco(0,'b')),'did not reach tidal shelf');
  atClock(13,9,57);step(6);
  check($('shelfPin').textContent.includes('回岸'),'no final warning');
  check(S.hp===hp,'premature injury')
 });
 await shot('shelves-warning');
 await ev(()=>{
  const hp=S.hp;
  openPanel('手账草稿','<textarea id="shelfDraft">未发出的留言</textarea>','testDraft');
  atClock(13,10);
  check($('shelfDraft')?.value==='未发出的留言','evacuation cleared a draft');closePanel();hereSafe();check(onStage(places.shelfcave)&&!S.shelves.trip,'flooded hero stuck');
  check(hp===S.hp,'injury from changing tide');
  direct(4);inside(4);check(!free(map,10,10),'island still walkable at high tide');
  dispatch('shelves/walk/4/b');check(!walking,'hidden path accepted');
  hereSafe();atClock(13,20);inside(4);check(free(map,10,10),'island not exposed');
  // Dry departure point remains dry even when an unfinished path crossed the sea.
  go('sh4b');step();check(walking,'route did not start');atClock(13,30);
  inside(4);hereSafe();check(!free(map,10,10)&&!S.shelves.trip,'high tide left a route');
  atClock(13,40);go('sh4q');walkAll();closePanel();inside(4);
  // Skipping a whole tide cycle must evacuate even if the following tide is also low.
  atClock(14,2);check(onStage(places.shelfisle),'skipped whole cycle');hereSafe();
  // A dash and a throw ending on the exact high water frame cannot inflict collision damage.
  direct(0);sprint(8,12);check(dash,'test requires dash');atClock(14,10);
  inside(0);hereSafe();check(S.hp===hp,'dash into a changed cell');
  atClock(14,20);
  flight={x:hero.x,y:hero.y,ex:9,ey:10,at:now,span:70,hurt:32,dir:1,wasAuto:false};
  atClock(14,30);check(onStage(places.shelfcave)&&S.hp===hp,'throw into a changed cell');hereSafe();
  direct(0);atClock(14,40);
  lift={x:10,y:9,vx:0,vy:0,swing:0,wasAuto:false};atClock(14,50);
  check(onStage(places.shelfcave)&&S.hp===hp,'held across a tide');hereSafe()
 });
 console.log('high tide, urgent warnings, dry shore, skipped cycle, dash, flight and lift passed');
 await ev(()=>{
  shelter();atClock(15,1);dispatch('sky/0');direct(4);
  go('sh4q');walkAll();closePanel();hereSafe();save()
 });
 await reload();await setup();
 await ev(()=>{
  inside(4);check(onStage(deco(4,'q')),'lost valid low water location');hereSafe();
  utc+=1200000
 });
 await reload();await setup();
 await ev(()=>{
  check(onStage(places.shelfisle),'resumed beyond deadline');hereSafe();
  direct(0);go('sh0b');walkAll();closePanel();
  sleepGame();utc+=11*60000;wake();step();
  check(onStage(places.shelfcave),'paused through a rising tide');hereSafe();
  // Explicit safety path for a damaged traveler from a permanent map.
  direct(1);S.hp=7;checkCare();check(S.danger,'expected aid window');
  const until=S.danger.until;
  dispatch('shelves/local');doStep('safe/1');check(onStage(places.shelfwood),'no aid');
  check(S.hp===7&&S.danger?.until===until,'aid altered the injury');
  S.hp=100;checkCare(false);hereSafe();
  for(const i of [0,4,5]){
   if(i===5)dispatch('sky/8');
   direct(i);dispatch('shelves/local');doStep('safe/'+i);
   check(onStage(places[siteIds[i]])&&!S.shelves.trip,'emergency exit '+i);hereSafe()
  }
 });
 console.log('save/reload and pause, manual escort and intact injury clock passed');
 await ev(()=>{
  shelter();dispatch('sky/0');atClock(17,1);
  // Preserve already-completed evidence while replaying interrupted puzzles on a test fixture.
  window.fresh=i=>S.shelves.pages[i]={seen:0,found:0,done:0,n:0,clue:0};
  fresh(5);dispatch('sky/8');direct(5);collect(5,'a');collect(5,'p');check(map.level===2);
  dispatch('sky/0');step();hereSafe();
  check(onStage(places.shelfmist)&&!pageAt(5).n,'old lamp remained lit');
  dispatch('sky/8');direct(5);check(!free(map,10,9),'old path still lit');
  collect(5,'a');collect(5,'p');utc=skyUntil;step();hereSafe();
  check(onStage(places.shelfmist)&&!S.shelves.trip,'expired red road');
  fresh(2);dispatch('sky/0');atClock(19,0);
  direct(2);collect(2,'a');toPoint(2,'b');
  const p=pageAt(2),j=Math.floor(p.found/86400000)%3;
  doStep('move/2/'+[6,16,2][j]);check(p.n===1,'missing first star');
  utc=+new Date(2026,11,30,6,2);dispatch('sky/0');step(6);dispatch('shelves/local');
  dispatch('shelves/move/2/'+[18,7,16][j]);
  check(p.n===1&&!sheet.querySelector('.shelfStars'),'observed at noon');
  doStep('trial/2');check(sheet.querySelector('.shelfStars'),'missing observatory after sky trial');
  dispatch('shelves/page/1');dispatch('shelves/move/2/'+[18,7,16][j]);check(p.n===1,'wrong page');
  dispatch('shelves/local');dispatch('shelves/move/2/99');check(p.n===1,'invalid index');
  doStep('move/2/'+[18,7,16][j]);check(p.n===2,'night resume');
  leave(2)
 });
 console.log('red mist closure, fresh buoys, trial expiry, natural night and interrupted star chart passed');
 await ev(saved=>{
  const base=JSON.parse(saved);
  window.restoreFixture=(data)=>{localStorage.setItem('whale.town1',JSON.stringify(data));wake();step()};
  delete base.S.shelves;
  const original={...base,map:'home',x:6,y:12};
  restoreFixture(original);
  check(map===home&&hero.x===6&&hero.y===12&&S.shelves.pages.length===6&&S.shelves.pages.every(p=>!p.seen&&!p.done),'old home changed');
  const corrupt={...base,map:'shelfwood',x:9,y:3,S:{...base.S,shelves:{v:-3,trip:{i:1,until:-1},pages:[{found:123,n:4},'bad',{n:3,found:23},[],{n:800,done:-8}]}}};
  restoreFixture(corrupt);
  inside(1);hereSafe();check(!pageAt(0).n&&!pageAt(2).n&&!pageAt(4).done,'bad counters retained');
  restoreFixture({...base,map:'shelfcave',x:-200,y:200});
  check(onStage(places.shelfcave),'bad cave location');hereSafe();
  restoreFixture({...base,map:'shelfmist',x:6,y:12});
  check(onStage(places.shelfmist),'stranded fog');hereSafe();
  restoreFixture({...base,map:'shelflamp',x:2,y:2,S:{...base.S,swim:{x:-1,y:999}}});
  check(onStage(places.tower)&&!S.swim,'bad swimmer');hereSafe();
  restoreFixture(JSON.parse(saved));check(S.shelves.pages.every(p=>p.done&&p.clue),'restore completed journal')
 },complete);
 console.log('legacy home, invalid counters, occupied or invalid coordinates and mist without a voyage passed');

 // Corrupt overlapping swimmer/shelf saves should keep a valid old ocean
 // coordinate, not put the swimmer on a dry floor or reset its timer.
 await ev(saved=>{
  shelter();dispatch('sky/0');
  const base=JSON.parse(saved),[x,y]=Array.from(waterTiles,n=>[n%W,Math.floor(n/W)]).find(([x,y])=>deep(x,y));
  const at=clock(),next=at+1000;
  restoreFixture({...base,map:'shelfcave',x,y,S:{...base.S,swim:{at,next,x,y,deep:true}}});
  check(map===town&&S.swim?.x===x&&S.swim?.y===y&&S.swim.next===next,'swimmer was reset');
  base.S.swim=null;restoreFixture(base);shelter();atClock(10,1)
 },complete);
 console.log('interrupted water session preserved');
 await ev(()=>{
  shelter();dispatch('sky/auto');
  const start=Math.floor(utc/600000)*600000;
  let spot=start;
  for(;spot<start+300*600000&&naturalSky(spot)!==8;spot+=600000){}
  check(naturalSky(spot)===8,'fixture has no natural red sky');
  utc=spot+300;step();S.fullUntil=utc+48*3600000;direct(5);
  const end=S.shelves.trip.until;check(end>=spot+600000,'short natural route');
  go('sh5b');walkAll();check(onStage(deco(5,'b')),'completed mist route no longer accessible');
  utc=end;step();check(onStage(places.shelfmist),'did not leave natural fog');
  shelter();dispatch('sky/0');atClock(13,11);direct(0);closePanel();render();
  check(!hits.some(h=>h.o===deco(0,'b'))&&!astar(map,6,12,15,6),'covered marker still active');
 });
 await shot('shelves-high-water');
 await ev(()=>leave(0));
 console.log('natural mist, high water collision and hidden marker passed');
 await page.setViewportSize({width:320,height:640});
 await ev(()=>{
  resize();dispatch('shelves');widthOK();
  for(let i=0;i<6;i++){dispatch('shelves/page/'+i);widthOK()}
  dispatch('shelves');widthOK()
 });
 await art();await shot('shelves-small');
 // Exercise the actual touch hitboxes against the scaled canvas.
 await ev(()=>{
  shelter();direct(1);prefs.zoom=1;closePanel();step();measureControls();render();
  window.screenOf=id=>{
   const o=places[id],b=cv.getBoundingClientRect();
   const hit=hits.find(h=>h.o===o);
   check(hit,'missing hit '+id);return [hit.x*sx+b.left,hit.y*sy+b.top]
  }
 });
 const tap=async id=>{
  const [x,y]=await ev('screenOf("'+id+'")');await page.touchscreen.tap(x,y);await ev('step();walkAll();step();render()')
 };
 await tap('sh1a');await ev(()=>{
  check(onStage(deco(1,'a'))&&sheet.dataset.open==='shelfSite','touching pinecone');widthOK();closePanel();step();render()
 });
 await tap('outshelfwood');await ev(()=>{
  check(onStage(places.shelfwood),'touching exit');
  closePanel();step();render()
 });
 // Test the desktop layout through the same local fixture, with a fake
 // preload that cannot send notifications, contact a model, or persist data
 // outside the isolated browser origin.
 await page.setViewportSize({width:1280,height:760});
 await page.addInitScript(()=>{
  window.whalePC={on(){},command(){},notice(){throw Error('no desktop notifications in fixture')},ai:async()=>({})};
  window.Harbor={load:()=>localStorage.getItem('whale.town1'),save:v=>localStorage.setItem('whale.town1',v),motion(){},notificationsOn:()=>false,hasAI:()=>false}
 });
 await reload();await setup();
 await ev(()=>{
  shelter();resize();check(document.body.classList.contains('pc'),'missing desktop shell');
  dispatch('shelves');widthOK()
 });
 await art();await shot('shelves-desktop');
 await ev(()=>{
  closePanel();shelter();direct(3);
  check(map.id==='shelflamp','missing basement');
  prefs.zoom=.55;resize();render();prefs.zoom=3.8;follow();render();prefs.zoom=1;resize();render()
 });
 await shot('shelves-basement-pc');
 await ev(()=>{S.shelves.pages[3].done=0;S.shelves.pages[3].n=0;toPoint(3,'b');widthOK()});
 await shot('shelves-prism-pc');
 await ev(()=>{
  for(const k of [0,1,2,3])doStep('move/3/'+k);
  leave(3);
  check(map===tower,'basement must return to tower');
  dispatch('shelves/prints');widthOK()
 });
 console.log('mobile 320px, real touch entry/exit, PC browser shell, zoom and 6 prints passed');
}).catch(e=>{console.error(e);process.exitCode=1});
