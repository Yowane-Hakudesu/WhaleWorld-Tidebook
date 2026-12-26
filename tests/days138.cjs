const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v138-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);

 await ev(`window.v=S.travel.list[0];S.travel.list=[v];Object.assign(v,{x:16,y:23,look:0,path:[],until:utc+900000,wait:utc+600000});voicesOnMap.clear();v.line='能分我一口吃的吗？';step(8);window.aim=()=>{const h=hits.find(a=>a.o.v===v);return [h.x*sx,h.y*sy]}`);
 const grab=async()=>{const [x,y]=await ev('aim()');await p.mouse.move(x,y);await p.mouse.down();await ev("drag.at-=550;step(6)");await check('lift?.passenger===v');return [x,y]};
 const [x,y]=await grab();await p.mouse.move(x-20,y+55);await ev("lift.t-=320");await p.mouse.up();await ev("step(8)");
 await check('!lift&&!roadAir&&!roadUpset(v)&&!cell(town,v.x,v.y).solid');
 await grab();await ev("lift.peakAt=lift.t=performance.now();lift.peak=15000;lift.vx=-1140;releaseHold(true);resetFingers();step(16)");await p.mouse.up();
 await check('!lift&&!roadAir&&roadUpset(v)&&v.rough===1&&v.line.includes("摔疼了")&&!cell(town,v.x,v.y).solid');await snap('road');
 await ev("dispatch('travel/chat/'+v.id)");await p.fill('#roadForm input','你叫什么名字？');await p.press('#roadForm input','Enter');
 await check('v.dialog[0][1].includes(travelName(v.id))');await ev("roadSay(v,'你还好吗？');step(4)");await snap('chat');await ev("roadSay(v,'对不起，我会轻一点。')");await check('v.fright<2');
 await ev(`window.online=true;configured=true;window.w={...v,id:++S.travel.serial,look:1,dialog:[],x:20,y:23};S.travel.list.push(w);roadSay(v,'要吃点心吗？');roadChat(w.id);roadSay(w,'你好');receiveAI('traveler','我刚刚到。','',11,calls.at(-1).serial);receiveAI('traveler','好呀。','',10,calls.at(-2).serial)`);
 await check("w.dialog.length===1&&v.dialog.at(-1)[1]==='好呀。'&&w.dialog[0][1]==='我刚刚到。'");
 await ev("online=configured=false;place(town,18,23,1.35);voicesOnMap.clear();for(const o of walkers)o.greetUntil=0;v.talking=w.talking=null;v.wait=w.wait=utc+60000;nextPair=now;step(150)");
 console.log(await ev("JSON.stringify([S.book.talks[0],walkers.filter(o=>o.seek).map(o=>o.id)])"));
 await check("S.book.talks.length>0&&!!sideTalk");
 await ev("window.pair={...sideTalk};panTo(places[pair.a].cx,places[pair.a].fy);step(10)");await snap('street');
 await ev("hero.x=places[pair.a].gx;hero.y=places[pair.a].gy;dispatch('book/join');step(5)");await check("S.book.events.some(e=>e.note.includes('一起聊'))");
 await ev("place(town,18,23,1.15);dispatch('book/town')");await snap('town');await ev("dispatch('book/town/yuki')");await snap('resident');
 await ev("closePanel();utc=atMinute(utc,20*60+15);v.until=w.until=utc+600000;step(2);cake=1;go('hostlulu');step(470);prefs.zoom=1.55;step(2)");
 await check("map.host==='lulu'&&localFriend('lulu')");
 await ev("dispatch('social/lulu/share');step(27)");await check("!cake&&!!offering");await snap('house');await ev("step(70);writePage();dispatch('book/pages')");await snap('diary');
 await ev("dispatch('book/page/0');closePanel();online=configured=prefs.remoteAuto=true;setAuto(true);usage().after=0;curateDiary()");
 await check("calls.at(-1).id==='diary'");
 await ev(`receiveAI('diary','{"events":[0,999,1,0],"end":1}','',27,calls.at(-1).serial);configured=online=false;setAuto(false);save()`);
 await check("S.book.pages[0].curated&&S.book.pages[0].lines.length===2&&S.book.pins.length===1");
 await p.reload();await ev("settings()");await check("sheet.textContent.includes('由GPT-6.3 Astra 辅助制作')&&S.book.pins.length===1&&S.travel.list.some(t=>t.dialog?.length===4)&&S.book.pages[0].curated&&S.book.talks.length>=1");
 await ev("closePanel();setAuto(true);stopAt=daydream.changeAt=0;S.book.plan.next=utc-1;S.appointment=null;chooseTempo()");
 await check('actWish()&&walking');
 assert.deepEqual(errors,[]);console.log('PASS traveler hold, landing, toss, local + online chat isolation, residents, visit, share, diary, pins, save, credit, wishes');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
