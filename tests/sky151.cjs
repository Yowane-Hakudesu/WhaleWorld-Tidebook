const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v150b-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.online=false;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 const tap=v=>p.locator('[data-ui="'+v+'"]').first().evaluate(el=>el.click());

 await ev("prefs.model='hd';place(town,18,23);dispatch('days');dispatch('sky')");
 await check("sheet.querySelectorAll('.skyList button').length===9");
 await ev("window.skyAt=utc");
 for(let i=0;i<9;i++){
  await ev("dispatch('sky/"+i+"');step(3)");
  await check("weather===skies["+i+"][0]");
  await ev("place(town,places.tower.gx,places.tower.gy+1,1.1);step(12);place(town,14,29,1.2);step(4)");
  await ev("place(home,3,6);step(3)");
 }
 await ev("utc+=601000;step(15)");await check("skyTrial===-1");
 await ev("place(town,14,29);dispatch('sky/6');setAuto(true);step()");
 await check("skyPause>now&&auto");
 await ev("place(town,18,23);dispatch('sky/7');setAuto(true);step(3)");
 await check("walking&&todo[0]?.id==='home'");
 await ev("cancel();for(const o of walkers)o.nextWalk=0;step(5)");
 await check("walkers.some(o=>o.eave&&o.walk?.weather)&&!auto");
 await ev("step(350)");await check("walkers.some(o=>o.eave&&Math.hypot(o.eave.gx-o.x,o.eave.gy-o.y)<2.2)&&!auto");
 await ev("cancel();dispatch('sky/auto');step(3)");await check("!auto&&skyTrial===-1");
 await check("new Set(Array.from({length:1008},(_,i)=>naturalSky(utc+i*600000))).size===9");
 console.log("PASS 1.5.1 nine skies, rooms, expiration, shelter, listening, manual control");
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
