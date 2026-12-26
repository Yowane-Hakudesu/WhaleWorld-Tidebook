const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v132-'+k+'.png')});
 const dev=await p.context().newCDPSession(p);
 const touch=(type,coords)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],i)=>({x,y,id:i+1}))});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,23,50);Date.now=()=>utc});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};
 place(town,18,23);dispatch('auto');step(580)`);
 console.log(await ev('[map.id,hero.x,hero.y,restName?.name,auto,S.slumber]'));
 assert(await ev("map===home&&resting.scheduled&&S.slumber.kind==='夜眠'"));
 await snap('bed');await ev("sleepGame();utc+=3600000;wake();step(10)");
 assert(await ev("resting?.scheduled&&auto&&map===home"));
 await ev("utc=S.slumber.until;step(34)");assert(await ev("!S.slumber&&!resting&&auto&&S.energy===100"));
 await ev("place(home,2,7);utc=rhythm().noon;S.energy=30;dispatch('auto');step(310)");
 assert(await ev("S.slumber?.kind==='午睡'"));
 await ev("dispatch('rise');step(300)");assert(await ev("!S.slumber&&!resting&&auto&&S.wakeGrace>clock()"));
 await ev("place(town,18,23);prefs.night=false;chat('me');step()");await snap('chat');
 await ev("closePanel();step()");
 const hold=async()=>{
  const [x,y]=await ev("[(ox+(hero.x+.5)*T*magnification())*sx,(oy+((hero.y+.84)*V-25)*magnification())*sy]");
  await touch('touchStart',[[x,y]]);await p.waitForTimeout(525);await ev("step(6)");
  assert(await ev("!!lift"));return [x,y]
 };
 let [x,y]=await hold();
 await touch('touchStart',[[x,y],[x+80,y]]);await touch('touchEnd',[]);await ev("step(5)");
 assert(await ev("!lift&&!flight&&hero.x===18&&S.hp===100"));
 [x,y]=await hold();await touch('touchMove',[[x+85,y]]);await p.waitForTimeout(200);await ev("step(5)");await snap('hold');
 await touch('touchEnd',[]);await ev('step(10)');assert(await ev("!lift&&!flight&&hero.x>18&&S.hp===100&&S.strain===undefined"));
 await ev("place(town,18,23);window.preFallMood=S.mood");[x,y]=await hold();
 await touch('touchMove',[[x+28,y]]);await touch('touchMove',[[x+137,y]]);await touch('touchEnd',[]);await ev("step(17)");
 console.log('landing',await ev("[hero.x,hero.y,S.hp,S.mood,S.trust,S.strain]"));
 assert(await ev("S.hp<100&&S.mood===preFallMood-26&&S.trust<60&&pressure()>0&&!flight&&free(map,hero.x,hero.y)"));await snap('ouch');
 await ev("step(100);place(home,5,11,1.7);S.bond.momo=25;say('me','你这个废物');closePanel();step(49)");
 assert(await ev("fear()&&guest?.id==='momo'"));await snap('guest');
 await ev("say('me','你这个蠢货');closePanel();step(40)");
 assert(await ev("startled.freeze&&S.hp>0&&condition!=='ghost'"));await snap('freeze');
 await ev("step(96)");assert(await ev("guest.replied&&S.bond.momo===27"));await snap('talk');
 await ev("step(460);place(town,23,61,1.7);S.mood=80;S.strain=0;S.cryUntil=0;S.upsetUntil=0;setAuto(true);meetFriend('yuki');step(53)");await snap('friends');
 assert(await ev("voicesOnMap.has('me')&&voicesOnMap.has('yuki')"));
 await ev("place(town,18,23);sprint(27,23);window.framesSeen=new Set;for(let i=0;i<16;i++){step(1,.04);framesSeen.add(fullPose('me',hero.face,motion('me')).n)}");await snap('run');
 assert(await ev('framesSeen.size===4'));
 await ev("place(home,2,7);S.energy=100;S.ready={};S.sleepSide=0;S.wakeGrace=0;utc=+new Date(2026,11,21,21,0);S.fullUntil=utc+86400000;dispatch('auto');sleepGame();utc+=4*3600000;wake();step(2)");
 assert(await ev("resting?.scheduled&&S.slumber.kind==='夜眠'"));
 await ev("S.fullUntil=utc-1;step(12)");
 assert(await ev("condition==='faint'&&!auto&&!resting&&!S.slumber"));
 assert.deepEqual(errors,[]);console.log('PASS 1.3.2')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
