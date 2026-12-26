const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v140-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 const tap=v=>p.locator('[data-ui="'+v+'"]').first().evaluate(el=>el.click());

 await ev("window.isle=k=>dispatch('isle/'+k);window.first=S.travel.list[0];place(town,18,23,1.25);tasks()");
 await tap('isle');await snap('home');await check("sheet.querySelectorAll('.islet').length===8");
 await tap('isle/cloth');await snap('closet');
 for(const f of [1,2,3]){
  await ev("isle('wear/"+f+"');closePanel();step(2)");await check("dressIndex()==="+f+"&&fullPose('me','left',motion('me')).key===fabrics["+f+"][0]")
 }
 await ev("isle('wear/auto');weather='小雨'");await check("dressIndex()===1");
 await ev("cash=200;isle('decor')");await snap('store');
 await ev("isle('buy/2');isle('buy/2');isle('place/2')");await snap('layout');
 await check("cash===191");
 await ev("isle('pick/2-6-12')");await check("!places.deco2");
 await ev("isle('pick/2-4-8');isle('pick/0-9-9');save();wake()");
 await check("places.deco2.x===4&&!free(home,4,8)&&!!astar(home,6,13,2,6)");
 await ev("place(home,6,11,1);go('deco2');step(50)");await check("S.ready.furn2>clock()");await snap('room');
 await ev("place(home,6,11);setAuto(true);stopAt=0;S.isle.nextUse=0;window.chose=autoFurnish()");
 await check("chose&&walking&&todo[0].id==='deco0'");await ev("step(48);cancel()");
 await check("S.ready.furn0>clock()");
 await ev("isle('remove/2');go('bed');step(60);isle('dream')");
 await check("sheet.dataset.open==='dream'&&free(home,4,8)");await snap('dream');
 await ev(`window.oldPearl=S.pearl;window.d=S.isle.dream;
 for(const goal of [...d.spots,24,23,24]){
  const seen=new Set([d.at]),q=[[d.at]];
  while(q.length){const p=q.shift(),x=p.at(-1);if(x===goal){p.slice(1).forEach(n=>isle('step/'+n));break}
  for(const y of [x-7,x+7,x-1,x+1])if(y>=0&&y<49&&dreamNear(x,y)&&!seen.has(y)&&!d.rocks.includes(y)){seen.add(y);q.push([...p,y])}}
 }`);
 await check("d.done&&S.pearl===oldPearl+1");
 await ev("isle('wake');step(40);place(town,18,23);window.r=relation('yuki','nana');r.count=1;streetTalk(places.yuki,places.nana,false)");
 await check("r.gift&&r.giver==='yuki'");
 await ev("r.count=3;streetTalk(places.yuki,places.nana,false);isle('links')");
 await check("r.dispute");await snap('social');
 await ev("sheet.querySelector('[data-ui^=\"isle/heal/\"]').click()");await check("!r.dispute");
 await ev("closePanel();window.v=S.travel.list[0];v.x=20;v.y=23;v.until=utc+120000;v.rough=1;v.dialog=[['你好','早上好']];v.fed=1;v.unsettled=0;isle('job/'+v.id);isle('hire/'+v.id+'-0')");
 await check("lodger(v.id)===v&&!S.travel.list.includes(v)&&tenantRoom(v)==='bakery'");
 await snap('lodger');
 await ev("save();utc+=300000;wake();step();window.v=lodger(v.id);place(maps.bakery,6,10);roadChat(v.id);roadSay(v,'住在哪？')");
 await check("v.dialog.length===2&&v.dialog.at(-1)[1].includes('星灯旅舍')&&hits.some(h=>h.o.type==='lodger')");
 await ev("utc+=9*3600000;place(maps.inn,6,10);isle('drop/'+v.id);isle('drop/'+v.id)");
 await check("v.visits===1&&tenantRoom(v)==='inn'&&hits.some(h=>h.o.type==='lodger')");
 await ev("place(town,18,23);isle('wild')");await snap('wild');
 await check("new Set(wildActors.map(x=>x.i)).size===4");
 await ev("isle('track/0');step(250);window.cat=wildActors.find(o=>o.i===0&&nearbyWild(o));S.fish=1;watchWild(cat);isle('treat/'+cat.key)");
 await check("S.fish===0&&S.isle.seen[0].love===3");
 await ev("isle('press')");await snap('news');await check("sheet.textContent.includes('星灯旅舍')&&!sheet.textContent.includes('早上好')");
 await ev("isle('traits')");await snap('traits');await check("S.isle.traits.care>0");
 await p.setViewportSize({width:320,height:640});
 for(const k of ['','cloth','folk','decor','press','wild','links','traits','dream']){await ev("isle('"+k+"')");await check('sheet.scrollWidth<=sheet.clientWidth+1')}
 assert.deepEqual(errors,[]);console.log('PASS 1.4 island life, trust, 3 wardrobes, navigation, memory dreams, neighbors, jobs, wildlife, journals');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
