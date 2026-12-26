const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v136-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;utc=+new Date(2026,11,20,11,0);place(town,23,61,2);dispatch('wisp');step()`);
 const test=async expr=>{if(!await ev(expr)){console.log(await ev('[map.id,condition,weather,hero,dayScene,dayRoute,auto,walking,solace,S.appointment,sheet.dataset.open,S.memories.slice(0,3)]'));assert.fail(expr)}};
 await test("sheet.dataset.open==='wisp'&&textures.wisp.naturalWidth===1254");await snap("gallery");
 await ev("closePanel();socialize('yuki','five');step(70);window.memoryAt=S.memories[0].at;save();sleepGame();wake();step(20)");
 await test("S.memories.some(m=>m.at===memoryAt&&m.site.label==='海莓牧场')");
 await ev("place(town,18,23,2);S.hp=8;checkCare();utc+=300001;checkCare();step(15)");
 await test("condition==='ghost'&&$('echoNote').hidden");await snap("call");
 await ev("place(town,19,61,2);drift(23,61);step(8)");await snap('glide');
 await ev("step(20)");await test("!$('echoNote').hidden&&$('echoNote').innerText.includes('击了掌')");await snap('memory');
 await ev("dispatch('days/archive');step()");await test("sheet.innerText.includes('击了掌')");
 await ev("closePanel();go('yuki');step(58)");await test("S.echo.heard&&ghostFace()===7");await snap("light");
 await ev("care();step()");await snap("care");await ev("closePanel();go('scope');step(510)");
 await test("!condition&&!S.echo&&S.revival===1&&map===tower");
 await ev("utc+=240000;step(15);place(town,18,23);S.appointment=null;S.nextInvite=clock()-1;S.bond.lulu=9;S.inviteTurn=0;step(10);dispatch('days')");
 await test("S.appointment.id==='lulu'&&sheet.innerText.includes('蛋糕')");await snap('invite');
 await ev("dispatch('days/later');step(10)");await test("S.appointment.move===1");
 await ev("utc=S.appointment.due+5000;dispatch('days/invite');step(85)");
 await test("!S.appointment&&S.lastOuting.includes('晚了一点')&&dayScene?.kind==='invite'");await snap('meal');
 await ev("place(town,18,23);S.bond.momo=50;S.inviteTurn=0;inviteFriend();dispatch('auto');step(290)");
 await test("auto&&!S.appointment&&S.lastOuting.includes('潮水')");
 await ev("place(town,18,23);window.hour=+new Date(2026,11,20,12,0);utc=hour+610000;step(18);dispatch('days/weather');step(95)");
 await test("dayScene?.kind==='rain'&&S.weatherDone===islandSlot()");await snap('rain');
 await ev("place(town,18,23);utc=hour+1210000;step(15);dispatch('days/weather');step(42)");await snap("fog");
 await ev("step(180)");await test("S.weatherDone===islandSlot()&&dayScene?.kind==='fog'");
 await ev("place(town,22,32);utc=hour+1810000;step(15);window.coins=cash;dispatch('days/weather');step(54)");await snap("storm");
 await test("cash===coins+35&&S.weatherDone===islandSlot()");
 await ev("dispatch('days/weather');step(60)");await test("cash===coins+35");
 await ev("place(town,18,23);S.energy=17;inviteFriend();setAuto(true);step(190)");
 await test("S.appointment?.move===1&&S.appointment.wait>clock()&&auto");
 await ev("save();sleepGame();wake();step(10)");await test("S.appointment?.move===1");
 assert.deepEqual(errors,[]);console.log('PASS 1.3.6 nine poses, saved memory, guide, light, dates, rain, fog, storm')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
