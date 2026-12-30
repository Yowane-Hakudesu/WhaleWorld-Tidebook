// Front door, two-way curtains and a night on the actual schedule.
const bay=require('./baytest.cjs');
bay(async({ev,shot,assert,page,reload})=>{
 const load=()=>ev(async()=>{
  window.waitUntil=(fn,reason,n=2200)=>{while(n-->0&&!fn())step();check(fn(),reason)};
  window.trip=(k)=>{
   closePanel();dispatch('porch');pressUi('porch/'+k);
   check(personalTrip?.kind==='porch'&&personalTrip.data.task===k,'personal route '+k);walkAll();
   check(personalTrip?.stage==='act','at '+k)
  };
  window.readyArt=async()=>{for(const k of ['porch','moonrise','cabinsit','keepsake','sunroom'])await livingImage(k).decode();await art('mini').decode()};
  await readyArt();S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+86400000;S.appointment=null;
  prefs.model='hd';prefs.chatter=prefs.bubbles=true;
  window.schedule=(t,k)=>{
   cancel();closePanel();utc=t;
   S.ready.sleepBonus=S.wakeGrace=0;S.fullUntil=S.travel.next=S.nextInvite=utc+86400000;
   S.energy=54;S.sleptNight=0;S.hp=98;S.mood=77;S.needsFriend=false;S.appointment=null;checkCare(false);
   dispatch('sky/'+k);setAuto(true);checkRoutineAt=0;check(planSleep(),'night');
   waitUntil(()=>resting?.o===places.bed,'never at bed');check(S.slumber?.kind==='夜眠'&&resting.scheduled,'sleep type')
  }
 });
 await load();
 await ev(async()=>{
  cancel();S.isle.closet='auto';dispatch('sky/2');step(12);
  check(S.porch.wet>0&&dressIndex()===1,'coat got wet');
  dispatch('days');check(sheet.innerText.includes('接到雨滴')&&!sheet.innerText.includes('伞'),'rain language');
  pressUi('days/weather');walkAll();
  check(dayScene?.kind==='rain'&&livingPose()==='palms','listening');
  const id=dayScene.id;
  check(townCostumes.mode(id)==='rain'&&townCostumes.pick(id,'left','rain')===31,'resident catches rain');
  await art(coatBooks[id]).decode();step(2);
  check(!closetCache.has('raincanopy'),'unexpected umbrella');
  render()
 });
 await shot('catchrain');
 await ev(()=>{
  cancel();go('home');walkAll();step(3);
  check(map===home&&livingPose()==='shake','shake at door');
  check(!S.porch.hung&&S.porch.wet,'not hung automatically');render()
 });
 await shot('wetdoor');
 await ev(()=>{
  dispatch('living');pressUi('porch');widthOK();pressUi('porch/hang');walkAll();
  check(livingPose()==='hanger'&&personalHere(personalTrip),'hang pose');
  step(14);cancel();step(50);check(S.porch.wet&&!S.porch.hung&&!S.porch.count,'interrupted');
  trip('hang');step(25);sleepGame();wake();check(!personalTrip&&S.porch.wet>0&&!S.porch.hung,'resume cancelled');
  trip('hang');step(44);
  check(!S.porch.wet&&S.porch.hung>0&&S.porch.count===1,'hook occupied once');
  check(livingAnswer('雨衣晾干了吗').includes('衣柜旁晾着'),'real answer');
  dispatch('porch/hang');check(!personalTrip&&S.porch.count===1,'no replay');
  closePanel();render()
 });
 await shot('hanger');await reload();await load();
 await ev(()=>{
  check(map===home&&S.porch.hung>0&&!S.porch.wet,'restored hook');
  trip('close');step(12);check(livingPose()==='curtain'&&!S.porch.closed,'partial curtain');
  step(24);check(S.porch.closed&&S.porch.count===2&&livingAnswer('窗帘合上了吗').includes('拉上'),'closed');
  check(!wind,'no accidental wind chime');render()
 });
 await shot('curtains');await reload();await load();
 await ev(()=>{
  check(S.porch.closed,'restore closed');
  utc=S.porch.dry-1;dispatch('porch');check(!sheet.querySelector('[data-ui="porch/take"]'),'not dry yet');utc++;dispatch('porch');pressUi('porch/take');walkAll();step(35);
  check(!S.porch.hung&&S.porch.wash&&S.porch.count===3,'collected');
  trip('open');step(45);check(!S.porch.closed&&S.porch.count===4,'open');
  check(bayFacts({kind:'room',scope:'public'}).length===0,'private chores');
  S.isle.closet='1';dispatch('sky/4');go('outhome');walkAll();step(14);check(map===town&&S.porch.wet,'manually selected');
  trip('hang');check(dressIndex()===1,'removes hood first');step(12);check(dressIndex()===0,'changes at shelf');
  step(32);check(S.isle.closet==='auto'&&S.porch.hung&&!S.porch.wet,'one and only coat');
  go('outhome');walkAll();step(12);check(!S.porch.hung&&S.porch.wet&&dressIndex()===1,'picked up on departure');
  go('bench');walkAll();step(11);check(resting?.o===places.bench,'bench');
  render()
 });
 await shot('kickleft');
 await ev("step(4);render()");await shot('kickright');
 await ev("cancel();dispatch('porch')");
 for(const width of [320,390,1250]){await page.setViewportSize({width,height:800});await ev("widthOK()");if(width===390)await shot('porch')}
 await page.setViewportSize({width:320,height:720});
 await ev(()=>{
  closePanel();schedule(+new Date(2026,11,30,1,7),0);
  const before=S.slumber.until;
  const b=$('restBar').getBoundingClientRect();check(b.x>=0&&b.right<=innerWidth,'rest bar');
  step(75);check(bedPose()==='drink'&&S.slumber.until===before,'drink without rescheduling');
  pressUi('porch/snooze');dispatch('porch/snooze');
  check(S.slumber.until===before+300000&&S.slumber.extra===before,'five minute snooze once');
  step(3);render()
 });
 await shot('nightwater');const due=await ev("S.slumber.until");
 await reload();await load();
 await ev(d=>{
  check(S.slumber?.until===d&&resting.scheduled&&!$('restBar').querySelector('[data-ui="porch/snooze"]'),'snooze remains');
  dispatch('sky/4');waitUntil(()=>bedPose()==='startle','thunder after reload',110);check(bedPose()==='startle'&&S.slumber.until===d,'thunder');
  check(bayFacts({kind:'sleep'}).length===2,'no replay')
 },due);
 await shot('thunder');
 await ev(()=>{
  step(60);check(['left','right','back'].includes(bedPose()),'back asleep');
  utc=S.slumber.until-1700;waitUntil(()=>!resting,'alarm',70);
  check(S.porch.late&&livingPose()==='alarm'&&!S.slumber&&S.energy===100,'late wake once');
  check(bayFacts({kind:'sleep'}).length===3,'one night');
  check(livingAnswer('上次睡过头了吗').includes(localDate(clock())),'wake answer')
 });
 await shot('wake-late');
 console.log('PASS pair rain, dry time, walk and cancel, manual coat, 3 widths, private events, late wake, night water, thunder and a restarted schedule')
}).catch(e=>{console.error(e);process.exitCode=1})
