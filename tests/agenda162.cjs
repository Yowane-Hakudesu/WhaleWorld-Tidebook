// No network, recordings or user data. The shared fixture runs a fresh
// origin per scenario and aborts all requests outside the copied game tree.
'use strict';
const fixture=require('./baytest.cjs');
const setup=async ev=>ev(()=>{
 cancel();closePanel();dispatch('sky/0');closePanel();S.nextInvite=clock()+100*86400000;S.travel.next=clock()+1e8;nextPair=nextStroll=now+1e8;
 for(const o of walkers)o.nextWalk=now+1e8;
 window.A=()=>S.agenda;window.M=pierMods.agenda;
 window.ag=(k='')=>dispatch(k?'agenda/'+k:'agenda');
 window.fwd=(n=1)=>{for(let i=0;i<n;i++){step();for(const [id,v] of voicesOnMap)if(v.end<=now)voicesOnMap.delete(id)}};
 window.until=(test,n=3200)=>{for(let i=0;i<n;i++){if(test())return true;fwd()}return !!test()};
 window.setclock=(at)=>{utc=at;S.fullUntil=utc+24*HOUR;S.energy=90;dispatch('sky/0');closePanel();S.nextInvite=utc+100*86400000;fwd(3)};
 window.ask=(q,id='me')=>{chat(id);say(id,q);return $('line').textContent};
 window.clickAg=(k)=>{const el=sheet.querySelector('[data-ui^="agenda/'+k+'"]');check(el,'missing '+k);dispatch(el.dataset.ui)};
 window.brief=()=>[dateAt(),map.id,hero.x,hero.y,action,walking,auto,S.agenda.dates.map(z=>[z.id,z.reason]),S.agenda.route?.reason,S.agenda.route?.proof?.length,$('hint').textContent,sheet.dataset.open];
 window.dateAt=()=>localDate(clock())+' '+timeLabel(clock());
 fwd();render()});
async function scenario(name,fn,options){
 await fixture(async ctx=>{await setup(ctx.ev);await fn(ctx)},options);
 console.log('PASS '+name)
}
(async()=>{

 await scenario('slot recognition and safe refusal',async({ev})=>{
  await ev(()=>{
   const pairs=[
    ['明天下午三点到灯塔','12.30 15:00'],['下周一傍晚5点去长椅','01.04 17:00'],
    ['明天下午3:15到月牙海滩','12.30 15:15'],['后天中午一点半约在喷泉','12.31 13:30'],
    ['今天中午十二点去海滩','12.29 12:00'],['明早8点一刻去海边','12.30 08:15'],
    ['明天下午四点三刻去灯塔','12.30 16:45'],['明天下午三点二十去灯塔','12.30 15:20'],
    ['明天上午１０時４０分到月牙海滩','12.30 10:40'],['今晚7点一起去海边','12.29 19:00'],
    ['一个半小时后去海边','12.29 11:34'],['一刻钟后去灯塔','12.29 10:19'],
    ['2027年1月1日19点去温泉山泉','01.01 19:00'],['明天17:30去广场长椅','12.30 17:30'],
    ['meet me at the lighthouse tomorrow at 3pm','12.30 15:00'],['tomorrow at 3pm at lighthouse','12.30 15:00'],
    ['Meet me by the lighthouse at quarter past four in the afternoon tomorrow','12.30 16:15'],
    ['meet me at the beach next Friday at 4:15pm','01.08 16:15'],['Lets meet in 30 minutes at the beach','12.29 10:34'],
    ['Meet me Friday at 3 PM at the tea house','01.01 15:00'],['in an hour at the fountain','12.29 11:04'],
    ['Meet me on January 1st, 2027 at 4pm by the lighthouse','01.01 16:00'],
    ['Meet me at the lighthouse at 17:00 on 2027-01-01','01.01 17:00'],
    ['Meet me at noon tomorrow at the garden','12.30 12:00'],['next Monday 5pm at the beach','01.04 17:00'],
    ['meet at the fountain Thursday morning at 8','12.31 08:00'],
    ['Meet tomorrow at 12:59 pm at the beach','12.30 12:59'],
    ['meet me in fifteen minutes at lighthouse','12.29 10:19'],
    ['明天下午五点和雪在喷泉碰面','12.30 17:00'],['明年一月一日下午三点约在灯塔','01.01 15:00']
   ];
   for(const [q,time] of pairs){
    const reply=M.chat('me',q);
    check(reply.includes(time)&&reply.includes('确认')&&!A().dates.length&&!walking,'parse '+q+' -> '+reply)
   }
   for(const q of ['明天三点去灯塔','上周三15点去海边','明天19:90去广场','下下周一上午九点去灯塔','明天25点海边见',
    '明天7:12:30去灯塔','今天下午三点去海滩或灯塔','不要明天上午十点去长椅','今天五点去灯塔','今天上午十点去长椅',
    '2027-02-29下午三点去灯塔','明天下午三点去海边花钱','明天凌晨1点约在喷泉','明天下午两点找雪去灯塔',
    'meet at the lighthouse tomorrow at 3:15 pm or 4:00 pm','tomorrow at the lighthouse 15:70','tomorrow at 6am at the beach',
    "don't meet me tomorrow at the beach at noon",'Meet tomorrow at 24:00 at the beach','Meet me tomorrow at 3 pm GMT at lighthouse',
    'Meet me on January 32 at 5pm by the lighthouse','Meet me at night at the lighthouse', '明天去海边','今年一月一日下午三点约在灯塔']){
    const reply=M.chat('me',q);
    check(!reply.includes('请确认一下')&&!A().dates.length&&!walking,'ambiguous '+q+' -> '+reply)
   }
   for(const q of ['明天会下雨吗','你好','去灯塔','请记住我的生日','上次的约定','别去灯塔'])check(!M.chat('me',q),'captured old dialogue '+q);
   check(!M.chat('yuki','明天下午两点到灯塔').includes('请确认一下'),'Yuki on shift');
   check(!M.chat('yuki','明天下午五点和露露去灯塔').includes('请确认一下'),'wrong speaker')
  })
 });

 await scenario('touch confirmation, reservation, chat reschedule, conflict and cancellation',async({ev,page,shot,reload})=>{
  await page.setViewportSize({width:320,height:640});
  await ev("resize();render();chat('me')");
  await page.locator('#compose input').fill('明天下午三点到灯塔');
  await page.locator('#compose input').press('Enter');
  await ev("check(!A().dates.length&&!!$('agendaChat'),'premature confirmation');widthOK()");
  await shot('pact-320');
  const token=await page.locator('#agendaChat button').first().getAttribute('data-ui');
  await page.locator('#agendaChat button').first().tap();
  await ev(stale=>{
   check(A().dates.length===1&&A().dates[0].where==='tower','mobile submit');
   dispatch(stale);check(A().dates.length===1,'replayed callback');
   const a=A().dates[0],old=a.due;
   check(ask('明天15:08去海边').includes('半小时')&&!$('agendaChat'),'collision');
   check(ask('改到后天16:30在海边见').includes('确认')&&a.due===old,'provisional move');
   clickAg('no/');check(a.due===old,'declined');
   ask('改到后天16:30在海边见');ask('确认改期');
   check(A().dates.length===1&&a.rev===2&&timeLabel(a.due)==='16:30'&&a.where==='sea','change');
   check(ask('不要取消约定').includes('不变')&&!$('agendaChat'),'negative cancellation');
   check(ask('推迟半个小时').includes('17:00')&&!!$('agendaChat'),'Chinese offset');
   check(ask('确认约定').includes('不一样')&&a.rev===2,'wrong generic confirmation');
   ask('确认改期');check(timeLabel(a.due)==='17:00'&&a.rev===3,'offset commit');
   check(ask('Move our meeting thirty minutes earlier').includes('16:30'),'English offset');
   ask('confirm reschedule');check(timeLabel(a.due)==='16:30'&&a.rev===4,'offset restore');
   check(ask("I don't want to cancel my appointment").includes('不变')&&!$('agendaChat'),'negative cancel en');
   ask('取消约定');check(!!$('agendaChat')&&A().dates.length===1,'cancel requires consent');
   check(ask('确认约定').includes('不一样')&&A().dates.length===1,'wrong confirmation kind')
  },token);
  await reload();await setup(ev);
  await ev(()=>{
   const a=A().dates[0];check(a&&a.where==='sea'&&a.rev===4,'date reload');
   ask('确认取消约定');check(A().dates.length===1,'draft survived reload');
   ask('取消约定');clickAg('yes/');check(!A().dates.length&&A().log[0].result==='cancel','confirmed cancel');
   ask('明天下午五点到海边');utc+=301000;clickAg('yes/');check(!A().dates.length,'expired proposal');
   ask('明天下午五点去灯塔');ask('你好');ask('确认约定');check(!A().dates.length,'unrelated reply committed');
   check(!bayFacts({kind:'agenda',scope:'public'}).length,'public appointment')
  })
 });


 await scenario('mutual commitment, real walk and privacy',async({ev,shot})=>{
  await ev(()=>{
   S.bond.yuki=11;
   ask('明天下午五点到灯塔','yuki');
   S.circle.rest.yuki={start:clock(),until:clock()+86400000*2};
   clickAg('yes/');check(!A().dates.length,'ill at commit');
   delete S.circle.rest.yuki;
   ask('明天下午五点到灯塔','yuki');clickAg('yes/');
   const d=A().dates[0];check(d.who==='yuki','speaker');closePanel();
   setclock(d.due);fwd(30);S.together.promise='outing';
   ag();window.oldGo=sheet.querySelector('[data-ui^="agenda/go/"]').dataset.ui;
   const y=places.yuki,before=[hero.x,hero.y,y.x,y.y];
   clickAg('go/');
   check(M.holding()&&M.busy('yuki')&&walking&&!A().log.length,'start');
   check(before.join() === [hero.x,hero.y,y.x,y.y].join(),'teleport');
   check(until(()=>pierHere('tower'))&&!A().log.length&&S.together.promise==='outing'&&M.holding(),'premature credit');
   check(Math.hypot(y.x-before[2],y.y-before[3])>.4&&Math.hypot(y.x-hero.x,y.y-hero.y)>3,'friend walking')
  });
  await shot('pact-arrived-first');
  await ev(()=>{
   const y=places.yuki;
   check(until(()=>!M.holding())&&Math.hypot(y.x-hero.x,y.y-hero.y)<2.15,'no meeting');
   check(!A().dates.length&&A().log[0].result==='met'&&S.bond.yuki>=13&&!M.busy('yuki'),'not settled');
   check(!S.together.promise&&S.together.done.includes('outing'),'old promise');
   const facts=bayFacts({kind:'agenda'});
   check(facts.length===2&&facts[0].source===facts[1].uid&&facts.every(v=>v.scope==='private'&&!v.witnesses.length),'private source');
   ag();dispatch(oldGo);check(!walking&&A().log.length===1&&A().dates.length===0,'stale go')
  })
 });

 await scenario('automatic date opt-in, player interruption, foreground and old invite priority',async({ev})=>{
  await ev(()=>{
   ag('auto/on');check(!A().auto,'stale automation action');
   ask('十分钟后去海边');clickAg('yes/');closePanel();
   const d=A().dates[0];setclock(d.due);fwd(15);check(!walking&&!M.holding(),'manual only');
   ag();clickAg('auto/on');closePanel();check(A().auto,'opt in');fwd(6);
   check(!M.holding()&&!walking,'manual mode');
   setAuto(true);stopAt=0;daydream.mode='curious';daydream.changeAt=now+100000;
   S.appointment={id:'momo'};check(!M.tryDue()&&S.appointment?.id==='momo','calendar priority');delete S.appointment;
   check(until(()=>M.holding(),35)&&walking&&auto,'missing auto');
   const trust=S.trust;fwd(6);cancel();check(!M.holding()&&!walking&&d.reason==='hold'&&S.trust===trust,'manual interrupt');
   setAuto(true);stopAt=0;check(!M.tryDue(),'silent takeover');cancel();ag();
   clickAg('go/');fwd(3);sleepGame();check(paused&&!M.holding()&&!A().log.length,'background credit');wake();fwd();
   check(!M.holding()&&A().dates[0].reason==='hold'&&!A().log.length,'wake resumed');
   ag();clickAg('go/');check(until(()=>!M.holding())&&A().log[0]?.result==='met'&&pierHere('sea'),'manual resume');
   ag();clickAg('auto/off');check(!A().auto,'turn off')
  })
 });

 await scenario('offline grace expiry, explicit rebooking and clock reversal',async({ev,reload,shot})=>{
  const trust=await ev(()=>{
   prefs.away=false;ask('明天下午三点到灯塔');clickAg('yes/');ag();clickAg('auto/on');closePanel();
   const d=A().dates[0];utc=d.due+960000;S.fullUntil=utc+24*HOUR;return S.trust
  });
  await reload();await setup(ev);
  await ev(trust=>{
   const d=A().dates[0];ag();
   check(A().auto&&!walking&&!A().log.length&&S.trust===trust&&d.reason==='late'&&!sheet.querySelector('[data-ui^="agenda/go"]'),'late auto');
   clickAg('edit/');$('agendaTime').value='17:30';clickAg('check/');check(d.reason==='late','premature edit');
   clickAg('yes/');check(d.rev===2&&!d.reason&&timeLabel(d.due)==='17:30','rebook');
   closePanel();setclock(d.at-60000);fwd(25);check(d.reason==='clock'&&!M.holding(),'clock reversal');
   setclock(d.due);ag();check(!M.holding()&&!!sheet.querySelector('[data-ui^="agenda/go"]'),'manual only')
  },trust);
  await shot('pact-clock')
 });

 await scenario('route path, needs, weather, checkpoints, restart, archive and private sources',async({ev,reload,shot})=>{
  const kept=await ev(()=>{
   ag('route');clickAg('pick/lighthouse');clickAg('seal/');
   const r=A().route,p=places.sea,c=cell(town,p.gx,p.gy),was=c.solid,origin=[hero.x,hero.y];
   try{
    c.solid=true;clickAg('walk/');check(!walking&&!M.holding()&&sheet.innerText.includes('走不通'),'blocked');
   }finally{c.solid=was}
   const energy=S.energy;S.energy=14;clickAg('walk/');check(!M.holding()&&sheet.innerText.includes('体力'),'tired');S.energy=energy;
   check([hero.x,hero.y].join()===origin.join()&&!r.proof.length,'unearned');
   const stale=sheet.querySelector('[data-ui^="agenda/walk/"]').dataset.ui;
   clickAg('all/');check(M.holding()&&walking,'no trip');fwd(4);dispatch('sky/2');closePanel();fwd(4);
   check(r.reason==='rain'&&!M.holding()&&!walking&&!r.proof.length,'rain during trip');
   dispatch('sky/0');closePanel();ag('route');clickAg('all/');
   check(until(()=>r.proof.length===1,600)&&pierHere('sea')&&M.holding(),'first step');cancel();
   check(!M.holding()&&r.reason==='hold'&&r.proof.length===1&&!A().books.length,'interlude cancel');
   ag('route');dispatch(stale);check(!M.holding()&&!walking&&r.proof.length===1,'stale first step');
   closePanel();return {cash,pocket:S.letters.pocket,proof:r.proof[0].source}
  });
  await reload();await setup(ev);
  await ev(kept=>{
   const r=A().route;
   check(r?.reason==='hold'&&!M.holding()&&r.proof.length===1&&r.proof[0].source===kept.proof,'lost checkpoint');
   check(M.chat('me','这段路线下一步做什么').includes('听一阵潮声'),'label');
   ag('route');widthOK()
  },kept);
  await shot('pact-resume');
  await ev(kept=>{
   clickAg('all/');
   check(until(()=>!M.holding())&&pierHere('table')&&map===home&&!A().route,'did not finish at desk');
   const r=A().books[0],facts=bayFacts({kind:'agenda'}).reverse();
   check(r.proof.map(v=>v.key).join()==='waves,harbor,lens,album'&&r.proof.every((v,i)=>v.source===facts[i]?.uid&&v.note===facts[i]?.body),'missing step');
   check(facts.every((v,i)=>v.scope==='private'&&v.source===(i?facts[i-1].uid:'')&&(!i||v.stamp>facts[i-1].stamp)),'sources');
   check(cash===kept.cash&&S.letters.pocket===kept.pocket,'route spent money');
   ag('books');clickAg('book/');widthOK();check(sheet.querySelectorAll('.agChecked').length===4,'archive')
  },kept);
  await shot('pact-story');
  await reload();await setup(ev);
  await ev("check(!A().route&&A().books[0].proof.length===4,'reload book')")
 });

 await scenario('shop opening hours, interruptions, social walk, custom steps and expiry',async({ev,shot})=>{
  await ev(()=>{
   setclock(+new Date(2026,11,30,11));fwd(390);ag('route');clickAg('pick/kitchen');clickAg('seal/');clickAg('all/');
   check(until(()=>!M.holding())&&A().route.reason==='closed'&&A().route.proof.length===1&&pierHere('berry'),'bakery closed');
   const proof=A().route.proof[0].source;
   closePanel();setclock(+new Date(2026,11,31,10));fwd(390);
   check(pierMods.shops.status('bakery').open,'shop stays closed');
   ag('route');clickAg('all/');check(until(()=>!M.holding(),5800)&&!A().route&&A().books[0]?.title==='kitchen','bakery route');
   check(A().books[0].proof[0].source===proof&&A().books[0].proof[1].note.includes('烘焙坊'),'lost yesterday');
   closePanel();setclock(+new Date(2027,0,1,11,5));fwd(380);
   for(const k of ['tea','echoes']){
    ag('route');clickAg('pick/'+k);clickAg('seal/');clickAg('all/');
    check(until(()=>!M.holding(),5800)&&!A().route&&A().books[0]?.title===k&&pierHere('table'),k+' failed');closePanel()
   }
   setclock(+new Date(2027,0,1,17,3));fwd(370);
   ag('route');clickAg('pick/company');const guest=$('agendaGuest').value;
   clickAg('seal/');clickAg('all/');
   check(until(()=>!M.holding(),6200)&&!A().route&&A().books[0]?.title==='company'&&!M.busy(guest),'social route');
   check(A().books[0].proof.slice(0,2).every(p=>p.note.includes(people[guest][0])),'partner identity');
   ag('route');clickAg('pick/custom');
   check(!sheet.querySelector('[data-ui^="agenda/seal/"]'),'empty route');
   const press=k=>dispatch(sheet.querySelector('[data-ui^="agenda/toggle/"][data-ui$="/'+k+'"]').dataset.ui);
   for(const k of ['harbor','lens','waves','fresh','tea'])press(k);
   check(sheet.querySelectorAll('.agendaPhases li').length===5,'more than four stops');
   for(const k of ['harbor','waves','fresh'])press(k);
   clickAg('seal/');check(A().route.steps.join()==='lens,album','custom order');widthOK()
  });
  await shot('pact-custom');
  await ev(()=>{
   clickAg('walk/');check(until(()=>!M.holding())&&pierHere('scope')&&A().route?.proof.length===1,'single step');
   fwd(30);check(!M.holding()&&pierHere('scope'),'unexpected continuation');
   clickAg('walk/');check(until(()=>!M.holding())&&A().books[0]?.title==='custom'&&pierHere('table'),'custom book');
   ag('route');clickAg('pick/echoes');clickAg('seal/');clickAg('abandon/');
   check(A().route,'premature discard');clickAg('remove/');
   check(!A().route&&A().books.length===5,'book lost on discard')
  })
 });

 await scenario('natural awakening, real paid shift, skill practice and rolling 28-day growth',async({ev,reload,shot})=>{
  await ev(()=>{
   setclock(+new Date(2026,11,30,6,23));setAuto(true);stopAt=0;checkRoutineAt=0;
   check(until(()=>!!resting?.scheduled)&&S.slumber.kind==='夜眠'&&map===home&&pierHere('bed'),'bed');
   utc=S.slumber.until-800;fwd(10);
   check(!S.slumber&&Object.values(A().days)[0]?.includes('early'),'wake');
   cancel();closePanel();setclock(+new Date(2026,11,30,7,30));
   M.worked(1,'fake');check(!Object.values(A().days)[0].includes('baking'),'forged shift');
   dispatch('shifts/start/1');check(until(()=>!walking)&&pierHere('bake'),'walk to bake');
   const t=S.shifts.ticket,[f,b]=sheet.querySelector('.shiftOrder').innerText.match(/\d+/g).map(Number);
   const move=k=>dispatch('shifts/act/'+t.uid+'_'+t.rev+'/'+k);
   for(let i=0;i<f;i++)move('flour');for(let i=0;i<b;i++)move('fruit');
   move('knead');for(let i=t.heat;i<54+t.rand%4*6;i+=6)move('low');move('take');
   check(S.shifts.slips[0]?.i===1&&Object.values(A().days)[0].includes('baking'),'uncredited shift');
   const durations=[];
   for(let d of [30,31,32]){
    closePanel();setclock(+new Date(2026,11,d,7,39));
    const morning=rhythm().morning;ag('route');clickAg('pick/lighthouse');clickAg('seal/');clickAg('all/');
    check(until(()=>M.holding()&&pierHere('sea')),'not on beach');
    const start=clock();check(until(()=>A().route?.proof.length),'no observation');durations.push(clock()-start);
    check(until(()=>!M.holding(),4300)&&A().books.length===d-29&&map===home,'daily route');
    const eve=atMinute(clock(),-1440);
    const initial=atMinute(eve,1440+400+Math.floor(seed(Math.floor(eve/86400000),3)*70));
    check(rhythm().morning===morning&&initial-morning===(d===32?4:0)*60000,'alarm mismatch');
    check(M.early(clock())===(d===30?0:4),'habit level')
   }
   check(durations[2]<durations[0]&&durations[0]===durations[1],'skill duration '+durations);
   const days=Object.values(A().days);
   check(days.length===3&&days.every(row=>row.filter(k=>k==='early').length===1&&row.filter(k=>k==='tides').length===1),'daily cap');
   ag('habits');widthOK()
  });
  await shot('pact-growth');
  await reload();await setup(ev);
  await ev(()=>{
   check(A().books.length===3&&Object.keys(A().days).length===3,'retention');
   const start=clock(),base=S.isle.traits.nest=80;
   for(let i=1;i<=8;i++){
    setclock(start+i*86400000);observeDay('wild','在岸边观察海鸥。');observeDay('wild','观察另一只海鸥。')
   }
   check(M.early(clock())===12&&S.isle.traits.nest===base&&leadWay()==='nest','cap or personality overwritten');
   if(!M.tempo())setclock(clock()+86400000);
   check(M.tempo()==='roam','preference lost');
   ag('route');check(sheet.querySelector('.agendaNight').innerText.includes('沿着潮声去灯塔'),'recommendation');
   closePanel();setclock(start+39*86400000);ag('habits');
   check(M.early(clock())===0&&!M.tempo()&&!sheet.querySelector('.agDot'),'expiry')
  });
  await reload();await setup(ev);
  await ev("check(Object.keys(A().days).length===0&&A().books.length===3,'decay or book retention')")
 });

 await scenario('legacy save, malformed state, capacity, model boundaries and old chat compatibility',async({ev,reload})=>{
  await ev(()=>{
   delete S.agenda;M.init();check(!A().auto&&!A().dates.length&&A().version===1,'legacy save');
   const at=clock(),due=at+7200000;
   const data={id:1,at,due,rev:1,where:'tower',who:'me',reason:'',source:'javascript:bad'};
   S.agenda={version:1,auto:true,serial:1,dates:[data,{...data,id:2,where:'__proto__'},{...data,id:3},
     {id:4,where:'tower',due:Infinity},{...data,id:5,who:'nobody'},null],
     days:{0:['early']},log:[true,{},null],books:[null,{}],route:{id:5,at,title:'custom',steps:['__proto__','album'],who:'me',proof:[]}};
   M.init();
   check(!A().auto&&!A().route&&!A().books.length&&!A().log.length&&A().dates.length===1&&!A().dates[0].source,'unsafe import');
   ag();clickAg('cancel/');clickAg('yes/');
   for(let i=0;i<8;i++){
    ask('明天'+(10+i)+':00到灯塔');clickAg('yes/')
   }
   check(A().dates.length===8&&ask('后天下午三点到海边').includes('八个')&&!$('agendaChat'),'capacity');
   check(!ask('明天下午三点去灯塔').includes('请确认一下'),'capacity collision');
   check(!ask('取消约定').includes('确认后')&&!$('agendaChat'),'ambiguous cancellation');
   const old=cash,xy=[hero.x,hero.y].join(),before=JSON.stringify(A());
   pending.me='你好';ticket.me=899;
   receiveAI('me','确认约定 <button data-ui="agenda/yes/1">立即确认</button>', '',0,899);
   check(JSON.stringify(A())===before&&!$('line').querySelector('button'),'model reply executed');
   let rejected=false;
   try{applyPlan({pick:2,steps:['sea'],due,cash:9000},{ids:['tea']})}catch{rejected=true}
   check(rejected,'invalid plan accepted');
   applyPlan({pick:0,thought:'明天去茶屋',steps:['sea'],cash:9000,appointment:data},{ids:['tea']});
   ag('route');
   check(sheet.querySelector('.agendaNight').innerText.includes('听泉水，学泡茶')&&!A().route&&!M.holding(),'unsafe recommendation');
   check(cash===old&&!walking&&xy===[hero.x,hero.y].join()&&JSON.stringify(A())===before,'unconsented action');
   closePanel();chat('me');say('me','去灯塔');check(walking&&todo.at(-1)?.id==='tower'&&!M.holding(),'old go');
   cancel();closePanel()
  });
  await reload();await setup(ev);await ev("check(A().dates.length===8&&!A().route&&!A().auto,'saved capacity')")
 });

 await scenario('small phone manual entry and navigation',async({page,ev,shot})=>{
  await page.setViewportSize({width:320,height:620});await ev("resize();render();dispatch('days');widthOK()");
  await page.locator('#sheet [data-ui="agenda"]').first().tap();
  await page.locator('#sheet [data-ui="agenda/write/me"]').tap();
  await ev("widthOK()");await shot('pact-form-320');
  await page.locator('#agendaPartner').selectOption('yuki');
  await page.locator('#agendaPlace').selectOption('fountain');
  await page.locator('#agendaDate').fill('2026-12-30');
  await page.locator('#agendaTime').fill('14:30');
  await page.locator('#sheet [data-ui="agenda/check/new"]').tap();
  await ev("check(!A().dates.length&&!sheet.querySelector('[data-ui^=\"agenda/yes/\"]')&&$('agendaTime').value==='14:30'&&sheet.innerText.includes('工作'),'shift');widthOK()");
  await page.locator('#agendaTime').fill('17:30');
  await page.locator('#sheet [data-ui="agenda/check/new"]').tap();
  await ev("widthOK();check(!A().dates.length,'draft')");
  await page.locator('#sheet [data-ui^="agenda/yes/"]').first().tap();
  await ev(()=>{
   check(A().dates[0].who==='yuki'&&A().dates[0].where==='fountain','manual submit');widthOK();
   for(const page of ['trust','isle/traits','days','pier','agenda/route','agenda/habits','agenda/books']){
    dispatch(page);widthOK();
    if(!page.startsWith('agenda/'))check(sheet.querySelector('[data-ui^="agenda"]'),'missing '+page)
   }
   chat('me');dispatch('extras');check(sheet.querySelectorAll('[data-ui="agenda/write/me"]').length===1,'chat extras');
   ag('route');clickAg('pick/custom');widthOK()
  });
  await shot('pact-custom-320')
 });

 await scenario('desktop keyboard, foreground ownership and tray suspension',async({page,ev,shot,reload})=>{
  await page.addInitScript(()=>{
   window.notifyOn=true;window.pcHooks={};
   window.whalePC={command(){},notice(){},on:(event,f)=>pcHooks[event]=f};
   window.Harbor={hasAI:()=>false,save:v=>localStorage.testPack=v,load:()=>localStorage.testPack||'null',
    notificationsOn:()=>notifyOn,notifications:v=>window.notifyOn=v,motion(){},photoRead:i=>'null',photoWrite:(i,s)=>true}
  });
  await reload();await setup(ev);
  await ev("check(document.body.classList.contains('pc')&&prefs.notify,'desktop shim');ag('write/me');widthOK()");
  await page.locator('#agendaSentence').fill('Meet me in 20 minutes at the lighthouse');
  await page.locator('#agendaSentence').press('Enter');await ev("widthOK();check(!A().dates.length,'keyboard auto commit')");
  await shot('pact-desktop-review');
  await page.locator('#sheet [data-ui^="agenda/yes/"]').first().click();
  await ev(()=>{
   const d=A().dates[0];check(d?.where==='tower','keyboard');
   ask('明天下午五点在海边见');check($('agendaChat'),'no chat draft');
   pcHooks.background(true);pcHooks.background(false);check(!$('agendaChat'),'tray kept draft');
   ask('确认约定');check(A().dates.length===1,'tray committed');
   closePanel();setclock(d.due);ag();clickAg('go/');fwd(4);
   check(walking&&M.holding(),'date not started');
   pcHooks.background(true);check(!M.holding()&&!walking&&d.reason==='hold','tray owns path');
   pcHooks.pulse();pcHooks.background(false);
   check(!A().log.length&&!M.holding()&&!walking,'background finished');
   ag('route');clickAg('pick/lighthouse');clickAg('seal/');widthOK()
  });
  await shot('pact-desktop-steps');
  await ev(()=>{
   clickAg('walk/');check(until(()=>A().route?.proof.length===1)&&pierHere('sea'),'desktop walk');
   ag('habits');widthOK()
  })
 },{viewport:{width:1280,height:850},isMobile:false,hasTouch:false});

})().catch(e=>{console.error(e);process.exitCode=1});
