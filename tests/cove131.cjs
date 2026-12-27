const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:382,height:816},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v131-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,1);Date.now=()=>utc});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await ev("Promise.all(Object.values(textures).map(i=>i.decode()))");
 await ev(`$('boarding')?.remove();prefs.night=false;for(const o of walkers)o.nextWalk=1e8;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.9)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};
 place(home,2,7);S.hp=74;S.energy=10;go('bed');step(21)`);
 assert(await ev("resting?.o===places.bed&&S.hp===74"));
 await snap('sit');await ev("step(23)");await snap('pull');
 await ev("resting.side=0;step(69)");await snap('sleep');
 assert(await ev("S.hp===88&&S.energy===70"));
 await p.locator('[data-ui=turn]').tap();await ev("step(13)");await snap('left');
 assert(await ev("resting.side===1"));await ev("dispatch('turn');step(15)");await snap('right');
 await ev("dispatch('rise');step(28)");assert(await ev("!resting&&$('restBar').hidden"));
 await ev("place(maps.spa,6,8,2.4);S.hp=70;go('bath');step(23)");await snap('enter');
 await ev("step(80)");await snap('bath');assert(await ev("S.hp===84&&resting.o.id==='bath'"));
 await ev("go('outspa');step(65)");assert(await ev("map===town&&!resting"));
 await ev("place(town,18,23);S.hp=100;S.mood=90;Math.random=()=>0; sprint(18,16);step(10)");await snap('fall');
 const hp=await ev('S.hp');console.log('short impact',100-hp);assert(hp>70&&hp<94);
 await ev("step(85);place(town,18,23);S.hp=7;S.mood=90;sprint(18,16);step(13)");
 assert(await ev("condition==='hurt'&&rescue&&S.hp===0"));await ev("step(25)");await snap('help');
 await ev("step(62)");await snap('aided');assert(await ev("S.hp===32&&!condition&&S.bleedUntil===0"));
 await ev(`window.lane=null;
 for(let y=5;y<120&&!lane;y++)for(let x=4;x<93&&!lane;x++)if(free(town,x,y)&&!free(town,x+1,y)&&Array.from({length:24},(_,i)=>free(town,x-i,y)).every(Boolean))lane={x,y};
 if(!lane)throw Error('no straightaway');
 place(town,lane.x-23,lane.y,.7);S.hp=100;Math.random=()=>.99;sprint(lane.x+8,lane.y);step(4);window.v=dash.speed;step(4)`);
 assert(await ev("dash.speed>v&&dash.left+dash.run>27.99"));
 await ev("step(43)");console.log('long impact',await ev('[lane,S.hp,condition]'));
 assert(await ev("S.hp===0&&condition==='hurt'&&impactDamage(24,.1)<impactDamage(24,1)"));
 await ev("tend('bandage');place(maps.spa,6,7);S.mood=75;S.ready={};say('me','我今天很难过');step()");
 assert(await ev("S.mood===75&&!troubled()"));
 await ev("say('me','你这个废物');step();closePanel();go('bath');step(100)");await snap('upset');
 assert(await ev("S.mood===53&&troubled()&&effort(24)===18&&sensing().感受==='委屈'"));
 await ev("cancel();save();wake();window.oldTime=S.upsetUntil;step();say('me','对不起');step()");
 assert(await ev("troubled()&&S.upsetUntil<oldTime"));
 await ev("place(home,2,8);S.energy=7;S.withdraw=false;S.ready={};dispatch('auto');stopAt=now;step(40)");
 assert(await ev("resting?.o.id==='bed'&&auto"));await ev("dispatch('auto');step();S.hp=83;S.ready={};say('me','去泡温泉');step(3)");
 assert(await ev("walking&&todo.some(o=>o.id==='bath')"));
 await ev("place(home,2,6);prefs.model='pixel';go('bed');step(90)");await snap('pixel');
 await ev("S.fullUntil=clock()-300;step(15)");assert(await ev("!resting&&condition==='faint'&&$('restBar').hidden"));
 assert.deepEqual(errors,[]);console.log('PASS rest, poses, bath, acceleration, injury, aid, emotions, interruption')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
