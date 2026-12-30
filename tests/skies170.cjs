// Independent synthetic-clock browser tests. No real account, player save,
// external service, recording or publication is used by this file.
'use strict';
const fixture=require('./baytest.cjs');
const setup=async ev=>ev(()=>{
 cancel();closePanel();dispatch('sky/0');closePanel();S.nextInvite=clock()+100*86400000;S.travel.next=clock()+1e8;nextPair=nextStroll=now+1e8;
 for(const o of walkers)o.nextWalk=now+1e8;
 window.K=()=>S.skies;window.M=pierMods.skies;
 window.skyPage=(k='')=>dispatch(k?'skies/'+k:'skies');
 window.fwd=(n=1)=>{for(let i=0;i<n;i++){step();for(const [id,v] of voicesOnMap)if(v.end<=now)voicesOnMap.delete(id)}};
 window.until=(test,n=3200)=>{for(let i=0;i<n;i++){if(test())return true;fwd()}return !!test()};
 window.setclock=(at,kind='0')=>{utc=at;S.fullUntil=utc+24*HOUR;S.energy=90;dispatch('sky/'+kind);closePanel();S.nextInvite=utc+100*86400000;fwd(3)};
 window.pressSky=(k)=>{const el=sheet.querySelector('[data-ui^="skies/'+k+'"]');check(el,'missing '+k);dispatch(el.dataset.ui)};
 window.brief=()=>[localDate(clock())+' '+timeLabel(clock()),map.id,hero.x,hero.y,action,walking,auto,$('hint').textContent,sheet.dataset.open];

 window.chooseSky=id=>{
  const b=sheet.querySelector('[data-ui^="skies/choose/"][data-ui$="/'+id+'"]');check(b,'choice '+id);dispatch(b.dataset.ui)
 };
 window.sceneWalk=()=>{
  const q=M.season(),spot=['wishing','dock','berry','table'][q];
  skyPage();pressSky('take/');check(M.holding()&&(walking||pierHere(spot)),'launch');
  check(until(()=>!!$('skScene'))&&pierHere(spot,.22),'arrive '+spot);widthOK()
 };
 window.focusSky=()=>{
  check($('skFind')&&pierHere('tower'),'no observation');
  for(let i=0;i<36&&!$('skGuide').textContent.includes('刻线里');i++)chooseSky(Number($('skGuide').textContent.includes('右边')));
  check($('skGuide').textContent.includes('刻线里'),'cannot align')
 };
 fwd();render()});
async function scenario(name,fn,options){
 await fixture(async ctx=>{await setup(ctx.ev);await fn(ctx)},options);
 console.log('PASS '+name)
}
(async()=>{

 await scenario('local calendar, accelerated seasons, smooth light and clock independence',async({ev,shot,reload})=>{
  await ev(()=>{
   const at=(h,m=0,s=0)=>+new Date(2026,11,29,h,m,s);
   check(Array.from({length:12},(_,m)=>M.season(+new Date(2027,m,15))).join()==='3,3,0,0,0,1,1,1,2,2,2,3','quarters');
   check(M.isNight(at(5,59))&&!M.isNight(at(6))&&!M.isNight(at(18,59))&&M.isNight(at(19)),'old night');
   const f=M.light(at(12,15));check(f.sun>.99&&Math.abs(f.azimuth)<.01&&f.night<.001,'noon overhead');
   check(M.light(at(7)).azimuth<-.8&&M.light(at(17)).azimuth>.8&&M.light(at(18,30)).dusk>.99&&M.light(at(23)).night===1,'phase');
   let old=M.light(at(0));
   for(let min=1;min<1440;min++){
    const next=M.light(at(0,min));
    for(const k of ['sun','night','dusk','azimuth'])check(Number.isFinite(next[k])&&Math.abs(next[k]-old[k])<.04,'light jump '+min+' '+k);
    old=next
   }
   const before=()=>JSON.stringify([clock(),fullness(),S.fullUntil,S.hp,S.energy,S.ready,S.danger,S.slumber,rhythm(),naturalSky(),cash]);
   const prior=before();skyPage();pressSky('mode/fast');
   check(K().fast&&M.season()===3&&M.season(clock()+1199999)===3&&M.season(clock()+1200000)===0&&M.season(clock()+4800000)===3,'accelerated');
   pressSky('mode/next');check(M.season()===0,'flip');
   skyPage('dial');for(const k of ['dawn','noon','night','moon'])pressSky(k);
   check(before()===prior&&!walking&&!K().views.length&&M.season()===0,'preview changed state');widthOK()
  });
  await shot('sky-dial');
  await reload();await setup(ev);
  await ev(()=>{
   check(K().fast&&M.season()===0,'lost accelerated selection');
   setclock(clock()+1200000);check(M.season()===1,'offline season did not advance');
   skyPage();pressSky('mode/real');check(!K().fast&&M.season()===3,'real');
   skyPage('dial');pressSky('fx/off');render();check(!K().effects&&M.beam()===undefined,'low power');
   pressSky('fx/on');render();check(K().effects,'reactivate')
  })
 });

 await scenario('spring wreath, weather interruption, no duplicated credit',async({ev,shot})=>{
  await ev(()=>{
   setclock(+new Date(2027,2,15,9));skyPage();pressSky('take/');fwd(4);cancel();check(!M.holding()&&!walking&&!K().done.length,'cancel');
   skyPage();pressSky('take/');fwd(6);dispatch('sky/2');closePanel();fwd();
   check(!M.holding()&&!walking&&!K().done.length,'weather change');
   dispatch('sky/0');closePanel();sceneWalk()
  });
  await shot('sky-spring');
  await ev(()=>{
   const q=[...sheet.querySelectorAll('.skChain>span')].map(el=>Number(el.className.match(/p(\d)/)[1]));
   const money=cash,moodNow=S.mood;
   chooseSky((q[0]+1)%3);check(!K().done.length&&sheet.innerText.includes('这一朵'),'wrong color');
   for(const i of q)chooseSky(i);
   const action=sheet.querySelector('[data-ui^="skies/finish/"]').dataset.ui;
   dispatch(action);dispatch(action);check(K().done.length===1&&K().done[0].q===0&&K().first[0]&&S.mood>=moodNow&&!M.holding(),'spring');
   skyPage();check(!sheet.querySelector('[data-ui^="skies/take/"]'),'same season duplicate');
   pressSky('mode/fast');for(let i=0;i<4;i++)pressSky('mode/next');
   check(!sheet.querySelector('[data-ui^="skies/take/"]')&&cash===money&&!walking,'farm via mode');closePanel();fwd(4)
  });
  await shot('sky-wreath')
 });

 await scenario('summer daytime palette persists until an actual evening at the dock',async({ev,reload,shot})=>{
  await ev(()=>{
   setclock(+new Date(2027,5,22,14,17));sceneWalk();chooseSky(3);chooseSky(1);pressSky('finish/');
   check(K().fire?.a===3&&K().fire.b===1&&!K().done.length&&!M.holding(),'day launch');
   closePanel();cancel()
  });
  await reload();await setup(ev);
  await ev(()=>{
   check(K().fire?.a===3&&!K().done.length,'stored palette');
   const at=+new Date(2027,5,22,19,30);
   setclock(at);sceneWalk();pressSky('finish/');fwd(8);
   check(!K().fire&&K().done[0]?.q===1&&pierHere('dock')&&K().done[0].note.includes('薄荷绿'),'evening palette')
  });
  await shot('sky-fire')
 });


 await scenario('autumn fruit and winter cocoa use the real inventory and care meters',async({ev,shot})=>{
  await ev(()=>{
   setclock(+new Date(2027,8,15,16,30));sceneWalk();
   const n=S.berry,c=cash;
   chooseSky(5);chooseSky(3);chooseSky(0);chooseSky(0);
   check(!K().done.length&&S.berry===n,'premature harvest');
   chooseSky(1);pressSky('finish/');
   check(S.berry===n+2&&cash===c&&K().first[2]&&pierHere('berry'),'harvest');fwd(4)
  });
  await shot('sky-harvest');
  await ev(()=>{
   setclock(+new Date(2027,11,14,17));S.fullUntil=clock()+12*HOUR;
   const money=cash,prior=fullness();sceneWalk();
   const msg=sheet.querySelector('#skScene small').textContent,order=['鲸尾杯','月牙杯','星花杯'].findIndex(name=>msg.includes(name));
   chooseSky((order+1)%3);pressSky('finish/');check(M.holding()&&K().done.length===1&&fullness()<=prior,'wrong mug');
   chooseSky(order);const slider=$('skHeat');slider.value=msg.match(/甜度 (\d)/)[1];slider.dispatchEvent(new Event('input'));
   pressSky('finish/');
   check(fullness()>=prior+9&&K().first[3]&&pierHere('table')&&cash===money,'cocoa');
   const facts=bayFacts({kind:'solstice'});
   check(facts.length===2&&facts.every(x=>x.scope==='private'&&!x.witnesses.length&&x.uid.endsWith('-real')),'public activity');
   skyPage('book');widthOK()
  });
  await shot('sky-keepsakes')
 });

 await scenario('forecast previews are inert, all four actual observations require alignment and save provenance',async({ev,shot,reload})=>{
  await ev(()=>{
   skyPage('stars');check(sheet.innerText.includes('不代表现实天文预报'),'forecast disclaimer');
   const previews=[...sheet.querySelectorAll('[data-ui^="skies/peek/"]')].slice(1).map(v=>v.dataset.ui);
   check(previews.length===8,'night list');
   for(const p of previews){dispatch(p);check($('skDome')&&!$('skFind')&&!walking&&!K().views.length,'preview executed');skyPage('stars')}
   dispatch('skies/see/'+atMinute(clock(),720));check(!M.holding()&&!walking,'forged direct action');
   closePanel();setclock(+new Date(2026,11,29,19,40),'6');
   skyPage('stars');pressSky('see/');check(until(()=>!!$('skFind')),'polar view');
   pressSky('finish/');check(!K().views.length&&M.holding(),'unaligned');
   focusSky();dispatch('sky/4');closePanel();fwd();
   check(!K().views.length&&!M.holding(),'weather after focus');
   dispatch('sky/6');closePanel();skyPage('stars');pressSky('see/');check(until(()=>!!$('skFind')),'try again');focusSky();widthOK()
  });
  await shot('sky-view-whale');
  await ev(()=>{
   pressSky('finish/');const v=K().views[0];
   check(v?.q===3&&v.sky==='trialpolar'&&v.source==='bay:skywatch:seen-2026-12-29-whale-me-trialpolar','polar receipt');
   setclock(+new Date(2026,11,30,2));skyPage('stars');
   check(!sheet.querySelector('[data-ui^="skies/see/"]'),'duplicate after midnight');closePanel()
  });
  for(const [d,k] of [[30,'meteor'],[32,'full'],[33,'eclipse']]){
   await ev(d=>{
    setclock(+new Date(2026,11,d,20,3));skyPage('stars');pressSky('see/');
    check(until(()=>!!$('skFind'))&&pierHere('tower'),'walk to tower');
    focusSky();widthOK()
   },d);
   await shot('sky-view-'+k);
   await ev(k=>{
    const n=K().views.length,btn=sheet.querySelector('[data-ui^="skies/finish/"]').dataset.ui;dispatch(btn);dispatch(btn);
    check(K().views.length===n+1&&K().views[0].source.endsWith('-'+k+'-me-trial'),'bad observation '+k)
   },k)
  }
  await reload();await setup(ev);
  await ev(()=>{
   check(K().first.slice(4).every(Boolean)&&K().views.length===4&&!M.holding(),'collection');
   const records=bayFacts({kind:'skywatch'});check(records.length===4&&records.every(z=>z.scope==='private'&&z.actors.join()==='hero'),'public record');
   skyPage('book');widthOK()
  });
  await shot('sky-cards')
 });

 await scenario('valid invitation needs both people, independent travel and a private observation chain',async({ev,shot,reload})=>{
  await ev(()=>{
   chat('yuki');say('yuki','你好呀');closePanel();skyPage('stars');pressSky('friends/');
   check(!sheet.querySelector('[data-ui$="/lulu"][data-ui^="skies/ask/"]'),'dinner');
   const offer=sheet.querySelector('[data-ui^="skies/ask/"][data-ui$="/yuki"]');
   check(offer,'not familiar');dispatch(offer.dataset.ui);check(!K().invite&&!M.holding(),'premature consent');
   const cmd=sheet.querySelector('[data-ui^="skies/yes/"]').dataset.ui;dispatch(cmd);dispatch(cmd);
   const z=K().invite;check(z?.who==='yuki'&&M.clashes(z.due)&&!M.due()&&!walking,'no appointment');
   check(bayFacts({kind:'skyinvite'}).length===1,'repeat invite');widthOK()
  });
  await shot('sky-yuki-letter');await reload();await setup(ev);
  await ev(()=>{
   const z=K().invite;check(z?.who==='yuki'&&z.source,'lost invitation');
   setclock(z.due,'auto');fwd(50);
   check(M.due()&&!walking&&seaWeather()==='晴','no automatic departure');
   const o=places.yuki;window.prevPoint=[o.x,o.y,hero.x,hero.y];
   skyPage('stars');pressSky('pair/');
   check(M.holding()&&M.busy('yuki')&&walking&&prevPoint.join()===[o.x,o.y,hero.x,hero.y].join(),'teleport');
   check(until(()=>pierHere('tower'))&&M.holding()&&!$('skFind')&&!K().views.length,'premature observation');
   check(Math.hypot(o.x-prevPoint[0],o.y-prevPoint[1])>.1&&Math.hypot(o.x-hero.x,o.y-hero.y)>3,'friend did not walk');
   check(until(()=>!!$('skFind'))&&Math.hypot(o.x-hero.x,o.y-hero.y)<=2.13,'friend missing');
   focusSky();widthOK()
  });
  await shot('sky-yuki-lens');
  await ev(()=>{
   const z=K().invite,b=S.bond.yuki;
   pressSky('finish/');check(!M.holding()&&!M.busy('yuki')&&!K().invite&&S.bond.yuki>=b+2,'friend release');
   const fact=bayFacts({kind:'skywatch'})[0];
   check(fact?.uid==='bay:skywatch:seen-2026-12-29-whale-yuki-natural'&&fact.source===z.source&&fact.actors.includes('yuki')&&
       fact.scope==='private'&&!fact.witnesses.length&&!bayFacts({scope:'public',kind:'skywatch'}).length,'privacy');
   skyPage('stars');check(!sheet.querySelector('[data-ui^="skies/see/"]'),'double reward');closePanel()
  });
  await shot('sky-yuki-real')
 });

 await scenario('draft expiry, leave, safety, calendar overlap and late rebooking',async({ev,reload})=>{
  await ev(()=>{
   prefs.away=false;chat('yuki');say('yuki','你好');closePanel();skyPage('stars');pressSky('friends/');pressSky('ask/');
   utc+=301000;pressSky('yes/');check(!K().invite,'stale consent');
   skyPage('stars');pressSky('friends/');pressSky('ask/');
   S.circle.rest.yuki={start:clock(),until:clock()+3*86400000};
   pressSky('yes/');check(!K().invite,'ill at confirmation');delete S.circle.rest.yuki;
   skyPage('stars');pressSky('friends/');pressSky('ask/');pressSky('yes/');
   const d=K().invite;check(d?.who==='yuki','no accepted invite');
   closePanel();setclock(d.due,'auto');fwd(45);
   const old=S.agenda;S.agenda={...(old||{}),dates:[{due:d.due}]};
   try{skyPage('stars');pressSky('pair/');check(!M.holding()&&!walking&&K().invite===d,'older promise')}
   finally{S.agenda=old}
   closePanel();const e=S.energy;S.energy=8;skyPage('stars');pressSky('pair/');
   check(!M.holding()&&K().invite===d&&!K().views.length,'tired');S.energy=e;
   skyPage('stars');pressSky('pair/');fwd(8);check(M.holding(),'launch');
   sleepGame();check(!M.holding()&&!walking&&!K().views.length&&K().invite,'pause');wake();
   utc=d.end+1000;S.fullUntil=utc+23*HOUR
  });
  await reload();await setup(ev);
  await ev(()=>{
   const d=K().invite;skyPage('stars');
   check(d&&!M.due()&&!K().views.length&&!sheet.querySelector('[data-ui^="skies/pair/"]'),'offline credit');
   pressSky('friends/');pressSky('ask/');check(K().invite===d,'premature move');
   pressSky('yes/');check(K().invite.due>=d.end&&K().invite.who==='yuki','rebook');
   pressSky('drop/');check(!!K().invite,'premature cancel');pressSky('clear/');
   check(!K().invite&&!M.holding()&&!K().views.length&&bayFacts({kind:'skyinvite'}).every(z=>z.scope==='private'),'cancel')
  })
 });

 await scenario('after-dinner agreement opens one home only, walks and returns',async({ev})=>{
  await ev(()=>{
   for(const id of residentKeys){chat(id);say(id,'你好呀');closePanel()}
   skyPage('stars');pressSky('friends/');
   const invitations=sheet.querySelectorAll('[data-ui^="skies/ask/"]');
   check(invitations.length===8,'permanent scheduling exclusion');
   dispatch([...invitations].find(v=>v.dataset.ui.endsWith('/lulu')).dataset.ui);pressSky('yes/');
   const d=K().invite,o=places.lulu;check(new Date(d.due).getHours()===20&&d.who==='lulu','meal clash');
   closePanel();setclock(d.due,'auto');fwd(15);
   check(neighborStatus('lulu')==='在家'&&o.indoors&&!M.busy('lulu'),'premature departure');
   skyPage('stars');pressSky('pair/');
   check(neighborStatus('lulu')==='散步'&&neighborStatus('lulu',clock(),true)==='在家'&&neighborStatus('yuki')==='在家','global routine changed');
   check(o.indoors&&until(()=>!o.indoors,60),'door');
   const door=places.roomlulu;
   check(Math.hypot(o.x-door.gx,o.y-door.gy)<8,'not near cottage');
   check(until(()=>!!$('skFind'))&&Math.hypot(o.x-hero.x,o.y-hero.y)<=2.13,'late walk');
   focusSky();pressSky('finish/');
   check(K().views[0]?.who==='lulu'&&neighborStatus('lulu')==='在家'&&!M.lateWalk('lulu'),'late release');
   check(until(()=>o.indoors,1800),'did not return')
  })
 });

 await scenario('legacy and malformed save, calendar fairness and private state bounds',async({ev,reload})=>{
  await ev(()=>{
   delete S.skies;M.init();check(K().v===1&&K().effects&&!K().fast&&K().first.length===8,'legacy');
   const t=clock(),d={q:2,at:t,note:'<img onerror="bad">',source:'javascript:bad'};
   S.skies={v:1,fast:true,effects:1,start:8,anchor:t+90000,fire:{at:t,a:9,b:1},done:[d,d,{},null,8],
    views:[{q:3,at:t,noon:t,who:'me',sky:'natural'}],invite:{at:t,who:'__proto__',due:t,end:t+300000,noon:atMinute(t,720)},
    first:{1:d,2:d,8:true}};
   M.init();skyPage('book');
   check(!K().fast&&!K().fire&&!K().invite&&K().done.length===1&&!K().done[0].source&&!K().views.length&&
    K().first.filter(Boolean).length===1&&!sheet.querySelector('.skPage img'),'malformed import');
   const stale=K().done.length;dispatch('skies/finish/1-1');dispatch('skies/mode/next');check(K().done.length===stale&&!K().fast,'hidden action');
   closePanel();const n=clock();
   S.skies.done=Array.from({length:55},(_,i)=>({q:i%4,at:n-i*86400000,note:'行程'}));
   M.init();check(K().done.length===24,'ledger bound');
   skyPage('dial');pressSky('fx/off');closePanel();save()
  });
  await reload();await setup(ev);
  await ev(()=>{
   check(!K().effects&&K().done.length===24&&!M.holding()&&!walking,'low power restore');
   setclock(+new Date(2027,5,1,12));skyPage();pressSky('mode/fast');pressSky('take/');fwd(3);
   check(M.holding(),'fast launch');utc+=1200000;fwd(2);
   check(!M.holding()&&!walking&&!K().fire,'outdated season');
   const old=map.shelfIndex;
   try{map.shelfIndex=0;skyPage();pressSky('take/');check(!M.holding()&&!walking,'hidden map takeover')}
   finally{if(old===undefined)delete map.shelfIndex;else map.shelfIndex=old}
  })
 });

 await scenario('320px mobile controls, touch, nine skies and reduced motion',async({page,ev,shot})=>{
  await page.setViewportSize({width:320,height:620});await page.emulateMedia({reducedMotion:'reduce'});
  await ev("resize();dispatch('days');widthOK()");
  await page.locator('#sheet [data-ui="skies"]').first().tap();
  await ev("widthOK();check(!!sheet.querySelector('.skPage'),'mobile')");
  await shot('sky-mobile');
  await page.locator('#sheet [data-ui="skies/stars"]').first().tap();
  await page.locator('#sheet [data-ui^="skies/peek/"]').first().tap();
  await ev("widthOK();check(!!$('skDome')&&!K().views.length,'preview')");
  await shot('sky-mobile-map');
  await ev(()=>{
   for(const k of ['stars','book','dial','']){skyPage(k);widthOK()}
   for(const target of ['days','sky','pier']){dispatch(target);check(!!sheet.querySelector('[data-ui="skies"]'),'link '+target);widthOK()}
   closePanel();
   for(let i=0;i<9;i++){
    dispatch('sky/'+i);closePanel();fwd(2);render();check(seaWeather()===skies[i][0],'weather '+i)
   }
   check(!K().done.length&&!K().views.length,'automatic outcome')
  })
 });


 await scenario('mapped shadows, twilight, window light and all weather effects',async({ev,shot})=>{
  await ev(()=>{
   window.observeSky=(h,m=0)=>{
    setclock(+new Date(2027,2,21,h,m));fwd(9);
    const original=ctx.fill,slopes=[];
    try{
     ctx.fill=function(path,...rest){
      if(path instanceof Path2D&&Math.abs(this.getTransform().c)>.25)slopes.push(this.getTransform().c);
      return original.call(this,path,...rest)
     };
     $('hint').hidden=true;render()
    }finally{ctx.fill=original}
    return {slope:slopes[0]||0,beam:M.beam()}
   };
   const morning=observeSky(8);check(morning.slope>1&&morning.beam===0,'eastern sun')
  });
  await shot('sky-morning');
  await ev("check(observeSky(16,20).slope< -1,'western sun')");
  await shot('sky-afternoon');
  await ev("check(Math.abs(observeSky(18,30).beam-.5)<.004,'continuous dusk')");
  await shot('sky-sunset');
  await ev(()=>{
   const night=observeSky(21);check(night.beam>.99&&!night.slope,'night');
   for(const v of [true,false]){
    prefs.night=v;render();check((M.beam()>.9)===v,'night preference')
   }
   prefs.night=true;render()
  });
  await shot('sky-night');
  await ev(()=>{
   for(const model of ['pixel','hd']){
    prefs.model=model;resize();
    for(const i of [0,1,2,3,4,5,6,7,8]){
     dispatch('sky/'+i);closePanel();fwd(8);render();
     check(seaWeather()===skies[i][0]&&!M.holding(),'event changed weather')
    }
   }
  })
 });

 await scenario('desktop calendar and tray suspension',async({page,ev,reload,shot})=>{
  await page.addInitScript(()=>{
   window.notifyOn=true;window.pcHooks={};
   window.whalePC={command(){},notice(){},on:(e,f)=>pcHooks[e]=f};
   window.Harbor={hasAI:()=>false,save:v=>localStorage.testPack=v,load:()=>localStorage.testPack||'null',
    notificationsOn:()=>notifyOn,notifications:v=>window.notifyOn=v,motion(){},photoRead:i=>'null',photoWrite:(i,s)=>true}
  });
  await reload();await setup(ev);
  await ev(()=>{
   check(document.body.classList.contains('pc')&&prefs.notify,'PC setup');
   setclock(+new Date(2027,0,2,20,18));skyPage('stars');widthOK()
  });
  await shot('sky-pc-calendar');
  await page.locator('#sheet [data-ui^="skies/see/"]').first().click();
  await ev(()=>{
   check(walking&&M.holding(),'PC departure');fwd(3);pcHooks.background(true);
   check(!M.holding()&&!walking&&!K().views.length,'tray journey');pcHooks.pulse();pcHooks.background(false);
   skyPage('stars');pressSky('see/');check(until(()=>!!$('skFind'))&&pierHere('tower'),'PC lens');widthOK()
  });
  await shot('sky-pc-scope');
  await ev(()=>{
   focusSky();const stale=sheet.querySelector('[data-ui^="skies/finish/"]').dataset.ui;
   pcHooks.background(true);pcHooks.pulse();pcHooks.background(false);dispatch(stale);
   check(!M.holding()&&!K().views.length&&!$('skFind'),'background credit');
   skyPage('dial');pressSky('night');widthOK()
  });
  await shot('sky-pc-dusk')
 },{viewport:{width:1280,height:850},isMobile:false,hasTouch:false});
})().catch(e=>{console.error(e);process.exitCode=1});
