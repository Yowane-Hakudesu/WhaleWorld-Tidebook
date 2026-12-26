const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s);
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.online=false;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);

 await ev("prefs.model='hd';place(home,2,7,3.8);go('bed');step(140)");
 await check("resting.o.id==='bed'&&[bedwear,awakeArt,blinkArt].every(a=>a.naturalWidth===1254&&a.naturalHeight===1254)");
 for(let i=0;i<4;i++){
  await ev("S.isle.closet="+i+";resting.side=0;resting.turned=null;resting.at=now-500;step()");
  await check("bedPose()==='sit'");
  await ev("step(18)");
  await check("bedPose()==='awake'&&bedFrame(bedPose())[0]===awakeArt");
  await ev("step(32)");
  await check("bedPose()==='back'&&bedFrame(bedPose())[0]===(dressIndex()?bedwear:restArt)");
  const frames=[];
  for(const pose of ['back','left','right']){
   if(pose!=='back')await ev("turnInBed();step(12)");
   assert.equal(await ev('bedPose()'),pose);
   frames.push(await ev("$('portrait').toDataURL()"))
  }
  assert.equal(new Set(frames).size,3);
  await ev("rigFor({key:fabrics[dressIndex()][0],n:0},true)");
 }
 await check("blinkCache.size===4");
 await ev("S.isle.closet='auto';step();rise();step(3)");
 await check("dressIndex()===2&&bedPose()==='awake'");
 await ev("step(10)");await check("bedPose()==='sit'");
 await ev("step(12)");await check("!resting&&!bedPose()");
 await ev("prefs.model='pixel';beginRest('bed');step(82);turnInBed();step(12)");
 await check("!!resting&&!paintBedPose(ctx,bedPose(),0,0,51)");
 console.log('Sleep 1.5.0 passed: 4 outfits, turn, portraits, wake, blink and pixel fallback');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
