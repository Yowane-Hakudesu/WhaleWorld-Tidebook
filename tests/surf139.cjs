const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v139-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 const recovered=await ev("S.travel.list[0].id");
 await ev(`window.v=S.travel.list[0];S.travel.list=[v];v.until=utc+450000;v.look=0;v.wait=utc+60000;voicesOnMap.clear();
 window.bank=villageEdges.find(c=>c.x>10&&c.x<80&&c.y>15&&c.y<70&&free(town,c.x,c.y-1)&&free(town,c.x-2,c.y-2)&&free(town,c.x,c.y-2)&&swimmable(c.x,c.y+4)&&swimRoute(null,null,c.x,c.y+4).length>=5);
 place(town,bank.x-2,bank.y-2,1.65);v.x=bank.x;v.y=bank.y-2;step(2);
 window.drop139=(x,y,vx=0,vy=0,allow=true)=>{const t=performance.now();letGoTraveler({passenger:v,x,y,vx,vy,prior:{...camera},t,peak:18000,peakAt:t},allow);step(11)}
 `);
 await check("!!bank&&surfArt.naturalWidth===1536");
 const [x,y,dy]=await ev("(()=>{const h=hits.find(h=>h.o.v===v);return [h.x*sx,h.y*sy,V*magnification()*sy]})()");
 await p.mouse.move(x,y);await p.mouse.down();await ev("drag.at-=600;step(2)");await check("lift?.passenger===v");
 await p.mouse.move(x,y+dy*3);await ev("lift.t-=350");await p.mouse.up();await ev("step(4)");
 await check("v.water&&surfPose(v)===0&&!v.impact");await snap('splash');
 await ev("drop139(18,23,0,2500,false)");await check("v.water&&roadAlive(v)");
 await ev("drop139(18,23)");await check("!v.water&&surfPose(v)===2&&free(town,v.x,v.y)");
 await ev("v.look=1;drop139(bank.x,bank.y+1,0,2000);step(36)");
 await check("surfPose(v)===1&&v.water&&v.splashes===2&&!v.impact");await snap('swim');
 await ev("sessionStorage.at=utc;sleepGame()");await p.reload();await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');await ev("$('boarding')?.remove();window.v=S.travel.list[0];window.step=(n=1)=>{for(let i=0;i<n;i++){now+=50;utc+=50;update(.05)}measureControls();render()};utc+=18000;step(4)");
 await check("v.id==="+recovered+"&&!v.water&&free(town,v.x,v.y)&&v.splashes===2");
 await ev("pilgrimGallery();sheet.scrollTop=0");await check("sheet.querySelectorAll('[data-surf]').length===6");await snap('gallery');
 await ev("closePanel();v.x=16;v.y=23;hero.x=18;hero.y=23;follow();step(1);window.fling139=(speed)=>{const t=performance.now();letGoTraveler({passenger:v,x:16,y:23,vx:speed,vy:0,prior:{...camera},t,peak:23000,peakAt:t},true);step(11)};fling139(1050)");
 await check("v.vitality>0&&v.vitality<100&&roadAlive(v)");
 await ev("v.born=utc-360000;fling139(2700);travelList();step(75)");
 await check("v.cause==='fall'&&v.vitality===0&&hits.some(h=>h.o.v===v)&&sheet.textContent.includes(travelName(v.id))&&!!locateTraveler(v)");
 await ev("utc+=24000;step(10);travelAction('look',v.id);step(3)");
 await check("shoreById.get(v.id).cause==='fall'&&sheet.hidden&&hits.some(h=>h.o.v===shoreById.get(v.id))");
 await ev("closePanel();S.mood=92;S.energy=90;S.quests={};S.mail='';S.book.plan.next=utc+500000;dispatch('auto');step(4);settings();document.querySelector('.tempoCard').closest('details').open=true;sheet.scrollTop=document.querySelector('.tempoCard').offsetTop-142");
 await check("auto&&daydream.mode==='quiet'&&!sheet.querySelector('[data-ui^=\"set/stroll\"]')&&sheet.innerText.includes('先在你身边')");await snap('tempo');
 await ev("closePanel();window.decide139=()=>{daydream.changeAt=0;chooseTempo()};weather='晴';S.energy=45;decide139()");
 await check("daydream.mode==='ramble'");await ev("S.energy=95;decide139()");await check("daydream.mode==='curious'");
 await ev("S.energy=18;decide139()");await check("daydream.mode==='quiet'");
 await ev("S.energy=95;S.book.plan.next=utc-1;decide139()");await check("daydream.mode==='plans'&&calls.length===0");
 await ev("dispatch('auto');step(2)");await check("!auto&&!walking");
 for(const version of ['1.3.7','1.3.8','1.3.9']){
  const old=path.join(__dirname,'../build/baseline-'+version);
  if(!require('fs').existsSync(old))throw Error('Extract assets from '+version+' into '+old);
  await ev("paused=true;localStorage.clear();sessionStorage.clear()");
  await p.route('https://whale.invalid/**',r=>r.fulfill({path:path.join(old,path.basename(r.request().url()))}),{});
  await p.reload();
  await ev(`newPilgrims();const oldV=S.travel.list[0];oldV.until=utc+900000;
   for(let i=0;i<98;i++)lastWave({...oldV,id:++S.travel.serial,until:utc-45000,beach:villageEdges[0]});
   cash=4123;prefs.stroll='ramble';prefs.remoteAuto=false;save();paused=true`);
  await p.unroute('https://whale.invalid/**');await p.route('https://whale.invalid/**',r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
  await p.reload();await ev("travelList()");
  console.log(await ev("[shoreProblem,cash,shoreBook.length,S.travel.count,prefs.stroll,prefs.remoteAuto,sheet.querySelectorAll('[data-traveler]').length,S.travel.list.length]"));await check("!shoreProblem&&cash===4123&&shoreBook.length===98&&S.travel.count===98&&!('stroll' in prefs)&&!prefs.remoteAuto&&sheet.querySelectorAll('[data-traveler]').length===S.travel.list.length+8");
  await ev("localStorage.removeItem('whale.shore.1');paused=true");await p.reload();
  await check("shoreProblem&&S.travel.count===98&&!lastWave({})");
  console.log('PASS upgrade',version,'98 records, missing page guard');
 }
 assert.deepEqual(errors,[]);console.log('PASS water, rescue, toss, swim restore, restored records, adaptive tempo and takeover');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
