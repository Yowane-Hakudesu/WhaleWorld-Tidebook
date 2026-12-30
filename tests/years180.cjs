// Local Edge fixture only. No platform account, remote model, notifications or user storage.
const bay=require('./baytest.cjs');
bay(async({ev,page,reload,shot,assert})=>{
 const ready=async()=>{
  await page.waitForFunction(()=>sheet.dataset.open==='yearBook'&&!$('yrProgress'),null,{polling:35,timeout:20000});
  await ev(()=>{widthOK();check(!sheet.innerText.includes('这一页暂时读不到'),'unexpected archive outage')})
 };
 const setup=()=>ev(()=>{
  cancel();closePanel();Object.assign(prefs,{sound:false,notify:false,away:false,remoteAuto:false});
  S.fullUntil=clock()+96*3600000;S.nextInvite=S.travel.next=clock()+480000000;
  window.see=(k)=>{pressUi('years/'+k);widthOK()};
  window.evidenceFor=kind=>sheet.querySelector('[data-year-first="'+kind+'"]');
  window.annualWait=(f,msg)=>{for(let i=0;i<5500&&!f();i++)step();check(f(),msg)};
  window.flags=()=>Array.from(sheet.querySelectorAll('.yrLine'),el=>el.dataset.yearKind);
  window.moveGuest=()=>{
   newPilgrims(true);
   const v=S.travel.list.at(-1);check(admit(v),'admit');return v
  }
 });
 await setup();
 await ev(()=>{
  dispatch('pier');pressUi('years');
 });
 await ready();
 await ev(()=>{check(sheet.querySelector('.yrEmpty'),'expected a blank book');closePanel()});
 await ev(()=>{
  // Real settlement, invitation, move receipt, concert award and work site.
  dispatch('sky/0');const u=moveGuest();window.firstGuest=u;
  check(records({kind:'event',limit:5}).some(r=>r.uid.startsWith('y1-inn-'+u.id+'-')),'missing receipt id');
  u.savings=homeFee;u.shifts=1;check(beginOuting(u,{kind:'move',house:1}),'begin home');closePanel();
  annualWait(()=>!u.outing,'traveler did not reach home');check(u.home===1,'move failed');
  const id=residentKeys.find(songPartner);dispatch('song/start/'+id);
  check(concert?.game,'concert start');finishDuet();check(S.together.scores[id]>0,'concert result');closePanel();
  const j=S.projects.jobs[1],limits=pierMods.projects.plans[1];
  j.cash=limits[5];j.wood=limits[4];dispatch('projects/view/1');
  const build=Array.from(sheet.querySelectorAll('[data-ui]')).find(b=>b.dataset.ui.startsWith('projects/build/1/'));
  check(build,'missing work action');build.click();walkAll();step(108);check(j.done,'no construction receipt');closePanel();
  dispatch('sky/6');dispatch('gazette');closePanel();step(45);
  check(records({kind:'bay',query:'鲸歌极夜',limit:10}).map(bayDecode).every(x=>x?.kind!=='aurora'),'trial was published as a real night');
  dispatch('years')
 });
 await ready();
 await ev(()=>{
  see('tab/honors');check(!evidenceFor('polar'),'weather trial became a first');
  for(const kind of ['inn','move','song','build'])check(evidenceFor(kind),'missing first '+kind);
  check(evidenceFor('inn').innerText.includes(travelName(firstGuest.id)),'wrong person');
  evidenceFor('move').click();widthOK();check(sheet.innerText.includes('旅人登记号'),'lost id');
  see('back');see('tab/month');
  const f=flags();for(const k of ['inn','move','song','build'])check(f.filter(g=>g===k).length===1,'duplicate receipt '+k);
  closePanel();dispatch('sky/auto');
  const start=Math.floor(clock()/600000)*600000;
  let t=start;
  while(t<start+720*600000&&naturalSky(t)!==6)t+=600000;
  check(naturalSky(t)===6,'no natural whale night in fixture');
  utc=t+3000;S.fullUntil=clock()+96*3600000;
  step(50);check(map===town&&!paused,'need to be outside');step(80);
  const aurora=()=>records({kind:'bay',query:'鲸歌极夜',limit:100}).map(bayDecode).filter(x=>x?.kind==='aurora');
  check(aurora().length===1,'missing natural whale night');
  dispatch('years')
 });
 await ready();
 await ev(()=>{
  see('tab/honors');check(evidenceFor('polar'),'missing natural first');
  evidenceFor('polar').click();check(!sheet.innerText.includes('天气体验'),'incorrect source');see('back')
 });
 await shot('annual-firsts');
 await ev(()=>{see('tab/year');check(sheet.querySelectorAll('.yrMonths .yrBox').length===12,'missing months')});
 await shot('annual-year');
 await ev(()=>{see('tab/month');check(sheet.querySelectorAll('.yrDays .yrBox').length>=28,'missing days')});
 await shot('annual-month');
 const original=await ev(()=>({journal:localStorage.chronicle,stamp:clock(),state:JSON.stringify(pack())}));
 await reload();await setup();
 await ev(()=>{
  step(56);const a=records({kind:'bay',query:'鲸歌极夜',limit:100}).map(bayDecode).filter(x=>x?.kind==='aurora');
  check(a.length===1,'duplicated observation on reload');
  dispatch('letters/day');pressUi('years/day/'+localDate(clock()))
 });
 await ready();
 await ev(()=>{check(sheet.querySelector('.yrChosen'),'not returned to current date');see('tab/honors');check(evidenceFor('build'),'lost work after restart')});
 await ev(()=>{
  closePanel();dispatch('sky/0');
  const id=Object.keys(S.together.scores)[0];
  S.reassure.song=clock()+60000;S.together.promise='';
  const trust=S.trust,bond=S.bond[id],stories=S.book.events.length,papers=records({kind:'bay',query:'"kind":"song"',limit:100}).length;
  dispatch('song/start/'+id);check(concert?.game,'replay');concert.wrong=4;finishDuet();closePanel();
  check(records({kind:'event',limit:10}).some(r=>r.uid.startsWith('y1-replay-'+id+'-')),'missing replay');
  check(trust===S.trust&&bond===S.bond[id]&&stories===S.book.events.length&&papers===records({kind:'bay',query:'"kind":"song"',limit:100}).length,'replay had other rewards');
  dispatch('years')
 });
 await ready();await ev(()=>check(flags().filter(f=>f==='song').length===2,'same-day replay was dropped'));
 console.log('PASS admission, real walk, completed concert, project, natural/trial weather, aliases, date link and reload');

 await ev(snapshot=>{
  window.refRows=JSON.parse(snapshot.journal);
  window.firstIn=refRows.find(r=>r.uid.startsWith('y1-inn-'));
  window.firstMove=refRows.find(r=>r.uid.startsWith('y1-move-'));
  window.firstSong=refRows.find(r=>r.uid.startsWith('y1-song-'));
  window.firstProject=refRows.find(r=>r.uid==='bay:construction:bench');
  window.nameAtFirst=travelName(+firstIn.uid.split('-')[2]);
  window.originalRead=records;
  window.memTest={rev:0,seen:[],opens:[],fixes:new Map(),queries:[]};
  window.previousMemory=pierMods.memories;
  pierMods.memories={...previousMemory,
   revision:()=>memTest.rev,
   read:(reader,r)=>{
    check(reader==='owner','unexpected reader');memTest.seen.push(r.uid);
    if(!memTest.fixes.has(r.uid))return r;
    const x=memTest.fixes.get(r.uid);
    return x?{...r,originalBody:r.body,originalStamp:r.stamp,...x,corrected:true}:null
   },
   open:(uid)=>{memTest.opens.push(uid);return false}
  };
  records=(spec,strict)=>{
   if(strict){
    memTest.queries.push({...spec});
    check(spec.limit<=100&&(!spec.kind||spec.kind==='event'||spec.kind==='bay'||spec.kind==='amend'),'unexpected query kind');
    if(memTest.outage)throw Error('controlled I/O failure')
   }
   return originalRead(spec,strict)
  };
  window.revise=()=>{memTest.rev++;step()};
  window.writeFixture=rows=>{localStorage.chronicle=JSON.stringify(rows);dispatch('years')};
  window.at=(y,m,d,h=12,min=0)=>+new Date(y,m-1,d,h,min);
  window.fact=(uid,kind,title,body,stamp,scope='private',actors=['me'],place='town')=>({kind:'bay',uid,actor:actors[0]||'town',stamp,body:JSON.stringify({kind,title,body,scope,actors,witnesses:[],place,source:''}),hidden:0,star:0});
  check(firstIn&&firstMove&&firstSong&&firstProject,'receipt classification');
  window.synthetic=[
   {uid:'oldChat',kind:'chat',actor:'me',stamp:firstIn.stamp,body:'["PRIVATE_CHAT","secret"]'},
   {uid:'guestBook',kind:'travelerDiary',actor:'wander1',stamp:firstIn.stamp,body:'PRIVATE_DIARY'},
   {uid:'otherBook',kind:'event',actor:'momo',stamp:firstIn.stamp,body:'PRIVATE_OTHER · 舟禾住进星灯旅舍。'},
   {uid:'otherNote',kind:'event',actor:'me',stamp:firstIn.stamp,body:'鲸鱼广场 · 你说过「PRIVATE_MESSAGE 住进星灯旅舍。」'},
   {uid:'btl.123',kind:'event',actor:'me',stamp:firstIn.stamp,body:'PRIVATE_SEALED · 舟禾住进星灯旅舍。'},
   fact('dream-1','dream','PRIVATE_DREAM','舟禾住进星灯旅舍。',firstIn.stamp),
   fact('bottle-1','capsule','PRIVATE_CAPSULE','舟禾住进星灯旅舍。',firstIn.stamp),
   fact('inn-ordinary','lodging','PRIVATE_LEASE','私人收支',firstIn.stamp),
   fact('false-move','movein','新邻居','今天试工，不是已搬家。PRIVATE_JOB',firstIn.stamp,'public'),
   fact('hidden','coast','PRIVATE_HIDDEN','不会显示',firstIn.stamp),
   {uid:'ill-formed',kind:'bay',actor:'me',body:'{',stamp:firstIn.stamp}
  ];
  memTest.fixes.set(firstIn.uid,{stamp:at(2025,12,31,23,59),body:'鲸鱼广场 · 蓝穗住进星灯旅舍。'});
  memTest.fixes.set(firstMove.uid,null);memTest.fixes.set(firstProject.uid,null);
  memTest.rev++;
  writeFixture(refRows.concat(synthetic))
 },original);
 await ready();
 await ev(()=>{
  see('tab/honors');
  const card=evidenceFor('inn');
  check(card&&card.innerText.includes('2025-12-31')&&card.innerText.includes('蓝穗'),'edited receipt not applied');
  check(!evidenceFor('move')&&!evidenceFor('build'),'suppressed original leaked from public alias or save');
  check(!sheet.innerText.includes('PRIVATE_'),'private material');
  card.click();widthOK();check(!sheet.innerText.includes(nameAtFirst)&&sheet.innerText.includes('已修订'),'old body leaked');
  see('original');check(memTest.opens.at(-1)===firstIn.uid,'wrong linked UID');
  check(!memTest.seen.some(uid=>synthetic.some(r=>r.uid===uid)),'unrelated records entered projection');
 });
 await shot('annual-correction');
 await ev(()=>{
  memTest.fixes.set(firstIn.uid,null);revise()
 });
 await ready();
 await ev(()=>{
  check(!evidenceFor('inn')&&!sheet.innerText.includes('蓝穗'),'removed record left an alias');
  memTest.fixes.set(firstSong.uid,{body:'这是对原来那件事的修订。<img src=x onerror="window.yearAttack=true">'});revise()
 });
 await ready();
 await ev(()=>{
  check(!evidenceFor('song'),'edited event still counted as a duet');
  see('tab/month');check(!sheet.querySelector('.yrLine img')&&!window.yearAttack,'unescaped correction');
  check(flags().includes('edit'),'edited statement absent');
  const el=sheet.querySelector('[data-year-kind="edit"] button');
  memTest.fixes.set(firstSong.uid,null);
  el.click();check(!sheet.innerText.includes('修订。'),'stale tap opened a removed statement')
 });
 await ready();
 await ev(()=>{
  check(!flags().includes('edit')&&!flags().includes('song'),'removed song was retained');
  memTest.fixes.clear();memTest.rev++;
  // No usable archive. Old settlement/project timestamps are direct evidence.
  writeFixture([{...firstSong,uid:'legacy-undated',stamp:0},...synthetic])
 });
 await ready();
 await ev(()=>{
  see('tab/honors');check(evidenceFor('inn')&&evidenceFor('build')&&!evidenceFor('move')&&!evidenceFor('song')&&!evidenceFor('polar'),'unwarranted legacy claims');
  evidenceFor('inn').click();check(sheet.innerText.includes('旧档')&&!sheet.querySelector('[data-ui="years/original"]'),'legacy source');
  see('back');memTest.outage=true;see('retry');check(sheet.innerText.includes('读不到')&&!sheet.querySelector('.yrMedal'),'fallback while storage unavailable');
  memTest.outage=false;see('retry')
 });
 await ready();
 console.log('PASS owner-only correction, revocation, private exclusions, stale proof, dated old save and failed-read recovery');
 await ev(()=>{
  const first=at(2024,2,29,23,59);
  const evidence=[
   {...firstIn,uid:'y1-inn-880-a',stamp:first},
   {...firstIn,uid:'y1-inn-881-b',stamp:first},
   {...firstIn,uid:'y1-inn-882-c',stamp:first+60000},
   // Attached newspaper receipts must not merge simultaneous names.
   fact('ann-1','movein','新邻居',nameAtFirst+'住进星灯旅舍。',first,'public',[]),
   fact('ann-2','movein','新邻居',nameAtFirst+'住进星灯旅舍。',first,'public',[]),
   fact('bay:storm:shore-2024-02-27-finish','storm','海莓牧场 · 路牌修好了','街坊们收好工具。',first,'public',['hero']),
   fact('bay:storm:shore-2024-02-27-post','storm','有人开始修缮','路牌还没修好。',first,'public',['hero']),
   fact('bay:coast:shelfmist','coast','赤雾浮路 · 一抹绯红','收起海岸拓印',first),
   fact('bay:skywatch:seen-2024-02-29-whale-me-polar','skywatch','极夜观测','亲自看过鲸歌极夜',first),
   fact('bay:skywatch:seen-2024-02-28-whale-me-trialpolar','skywatch','极夜体验','体验观测',first-86400000),
   fact('bay:solstice:done-2024-02-29-3-fast','solstice','冬季活动','冬日热饮',first),
   {...firstSong,uid:'legacy-old',stamp:at(2024,2,1)},
   ...synthetic
  ];
  window.fixtureRows=evidence;
  writeFixture(evidence)
 });
 await ready();
 await ev(()=>{
  see('tab/honors');
  for(const k of ['coast','sky','storm','season','song','inn','polar'])check(evidenceFor(k),'missing '+k);
  check(evidenceFor('polar').innerText.includes('2024-02-29'),'trial promoted');
  check(evidenceFor('storm').innerText.includes('2024-02-29'),'storm used posting day');
  evidenceFor('inn').click();check(sheet.innerText.includes('880'),'wrong first after simultaneous admissions');
  see('day/2024-02-29');check(flags().length===6&&flags().filter(k=>k==='inn').length===2,'same day aliases '+JSON.stringify(flags()));
  check(sheet.querySelectorAll('.yrDays .yrBox').length===29,'not a leap month');
  see('type/inn');check(flags().length===2&&!sheet.innerText.includes('PRIVATE_'),'category filter');
  see('clear');see('at/2024-03-01');check(flags().length===1,'next local midnight was grouped with February');
  dispatch('years/at/2024-02-30');check(sheet.innerText.includes('3 月'),'invalid calendar date');
  see('tab/year');check(sheet.innerText.includes('9 件往事'),'wrong annual count '+sheet.innerText.slice(0,80));
  see('month/2024-02-01');see('select/2024-02-29')
 });
 await shot('annual-leap');
 console.log('PASS same-stamp identities and aliases, leap day, local midnight, calendar and sky, storm, season and coast evidence');

 await ev(()=>{
  check(sheet.innerText.includes('旅人 880 号')&&sheet.innerText.includes('旅人 881 号'),'ambiguous names');
  const stamp=at(2023,6,18,8);
  window.largeRows=Array.from({length:1024},(_,i)=>({
   uid:'other-'+i,kind:'event',actor:'me',stamp:stamp+i,body:'鲸鱼广场 · 到了鲸鱼小屋。',star:0,hidden:0
  }));
  for(let i=0;i<417;i++)largeRows.push({...firstSong,uid:'bulk-walk-'+i,stamp:stamp+60000*i});
  for(let i=0;i<460;i++)largeRows.push(fact('shopjunk-'+i,'market','每刻报价','PRIVATE_JUNK',stamp));
  largeRows.push(fact('bay:storm:shore-2022-07-27-finish','storm','海莓牧场 · 路牌修好了','十年前的完工票据',at(2022,7,27),'public',['hero']));
  const probe=records;
  window.withInsert=(spec,strict)=>{
   if(!memTest.inserted&&spec.kind==='event'&&spec.offset===80){
    memTest.inserted=true;
    storeEntries([{...firstSong,uid:'batch/latest:unsafe/uid#source',stamp:stamp+60000*436}])
   }
   return probe(spec,strict)
  };
  records=withInsert;memTest.queries.length=0;
  writeFixture(largeRows)
 });
 await ready();
 await ev(()=>{
  check(memTest.inserted,'insertion hook missed');
  check(memTest.queries.some(q=>q.kind==='event'&&q.offset>1300)&&memTest.queries.some(q=>q.kind==='bay'&&q.offset>300),'archive was truncated');
  $('yearPick').elements[0].value='2023-06';$('yearPick').requestSubmit();see('select/2023-06-18');check(sheet.innerText.includes('418 件往事')&&flags().length===7&&!sheet.innerText.includes('PRIVATE_JUNK'),'incomplete concurrent archive');
  const source=sheet.querySelector('.yrLineLink').dataset.ui;
  check(!source.includes('unsafe')&&!sheet.innerHTML.includes('batch/latest'),'uid in markup');
  dispatch(source);see('original');check(memTest.opens.at(-1)==='batch/latest:unsafe/uid#source','opaque uid routing');
  see('back');see('page/1');dispatch(source);check(!sheet.querySelector('.yrReceipt'),'old page button');
  for(let i=2;i<=59;i++){
   see('page/'+i);check(flags().length===(i===59?5:7),'page '+i);
  }
  const oldest=sheet.querySelectorAll('.yrLineLink');oldest[oldest.length-1].click();
  see('original');check(memTest.opens.at(-1)==='bulk-walk-0','oldest day receipt missing');
  see('back');see('tab/honors');check(evidenceFor('storm').innerText.includes('2022-07-27'),'older bay receipt missing');
  const stored=localStorage.chronicle;
  dispatch('years');check($('yrProgress'),'expected sliced scan');dispatch('pier');step();
  window.dismissedArchive=stored;
  window.turnElapsed=false;setTimeout(()=>window.turnElapsed=true,70)
 });
 await page.waitForFunction(()=>window.turnElapsed,null,{polling:30});
 await ev(()=>{
  check(sheet.dataset.open==='pier'&&dismissedArchive===localStorage.chronicle,'scan continued or wrote after close');
  dispatch('years');check($('yrProgress'),'expected asynchronous scan');
  memTest.fixes.set('bulk-walk-0',null);memTest.rev++;
 });
 await ready();
 await ev(()=>{
  $('yearPick').elements[0].value='2023-06';$('yearPick').requestSubmit();see('select/2023-06-18');
  check(sheet.innerText.includes('417 件往事'),'correction during scan not picked up');
  const rev=memTest.rev;
  records=originalRead;
  if(previousMemory)pierMods.memories=previousMemory;else delete pierMods.memories;
  check(rev>0);dispatch('sky/0');writeFixture(fixtureRows);
 });
 await ready();
 console.log('PASS 1900+ rows, concurrent append and revocation, 60 event pages, opaque ID and close mid-scan');
 await page.setViewportSize({width:320,height:640});
 const touch=async selector=>{
  const spot=await ev(sel=>{
   const b=sheet.querySelector(sel);check(!!b,'touch selector '+sel);
   const r=b.getBoundingClientRect();
   if(r.top<sheet.getBoundingClientRect().top+75||r.bottom>innerHeight-10){
    sheet.scrollTop+=r.top-(sheet.getBoundingClientRect().top+135)
   }
   const q=b.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;
   check(b.contains(document.elementFromPoint(x,y)),'covered '+sel);
   return [x,y]
  },selector);
  await page.touchscreen.tap(...spot)
 };
 await ev(()=>{
  resize();render();dispatch('years/day/2024-02-01');see('clear');
  widthOK();check(sheet.querySelector('.yrDays').scrollWidth<=sheet.clientWidth,'calendar overflow')
 });
 await shot('annual-small');
 await touch('[data-ui="years/select/2024-02-29"]');
 await ev(()=>{check(flags().length===6,'touch day');widthOK()});
 await touch('.yrLineLink');
 await ev(()=>{check(sheet.querySelector('.yrReceipt'),'touch source');widthOK()});
 await shot('annual-source');
 await ev(()=>{
  see('back');see('tab/honors');widthOK();see('tab/year');widthOK();see('tab/month');
  const picker=$('yearPick');picker.elements[0].value='2024-03';picker.requestSubmit();
  check(sheet.innerText.includes('3 月')&&flags().length===1,'month input');
  // Restore the isolated fixture to genuine play before activating a fake PC bridge.
  localStorage.chronicle=JSON.stringify(refRows);closePanel()
 });
 await page.setViewportSize({width:1280,height:760});
 await page.addInitScript(()=>{
  window.whalePC={on(){},command(){},notice(){throw Error('notifications disabled')},ai:async()=>({})};
  window.Harbor={load:()=>localStorage.getItem('whale.town1'),save:v=>localStorage.setItem('whale.town1',v),motion(){},notificationsOn:()=>false,hasAI:()=>false};
 });
 await reload();await setup();
 await ev(()=>{resize();check(document.body.classList.contains('pc'));dispatch('years')});
 await ready();
 await shot('annual-desktop');
 await ev(()=>{see('tab/year');widthOK();see('tab/honors');widthOK();evidenceFor('inn').click();widthOK()});
 await shot('annual-desktop-proof');
 console.log('PASS 320px touch, 390px month/year, month picker and 1280px browser desktop bridge');
}).catch(e=>{console.error(e);process.exitCode=1});
