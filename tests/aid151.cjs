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


 await ev("prefs.model='hd';place(maps.shop,5,8);S.hp=0;checkCare();dispatch('auto');step(3)");
 await check("auto&&condition==='hurt'&&S.danger.calls===1&&sceneAct()===7&&!walking&&sheet.hidden");
 await ev("step(1210)");
 await check("S.hp===0&&auto&&S.danger.calls===2&&!walking&&sceneAct()===3");
 await ev("dispatch('auto');step(950)");await check("!auto&&S.hp===0&&S.danger.calls===2");
 await ev("dispatch('auto');dispatch('care/bandage');step(2)");await check("S.hp===32&&!S.danger&&sceneAct()===6");
 await ev("cancel();S.hp=0;setAuto(true);checkCare();step(2)");
 await check("condition==='hurt'&&auto&&S.danger.calls===1");
 await ev("utc+=300100;step(4)");await check("condition==='ghost'&&auto");
 await ev("window.sample=document.createElement('canvas');sample.width=1120;sample.height=560;let c=sample.getContext('2d');c.fillStyle='#273952';c.fillRect(0,0,1120,560);for(let i=0;i<4;i++){S.isle.closet=i;for(let n=0;n<8;n++){c.save();c.translate(n*140+70,i*140+133);c.scale(3.1,3.1);if(!drawReaction(c,n,0,0))throw Error('missing pose');c.restore()}}");
 require('fs').writeFileSync(path.join(__dirname,'v151-reactions.png'),Buffer.from((await ev('sample.toDataURL()')).split(',')[1],'base64'));
 assert.deepEqual(errors,[]);console.log('PASS 32 poses, call, wait, manual stop, bandage, timeout')
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
