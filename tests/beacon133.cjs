const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v133-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};
 prefs.night=false;Math.random=()=>.999;place(home,6,10);
 S.hp=10;checkCare();window.dead=S.danger.until;utc+=299000;step();`);
 const test=async expr=>{if(!await ev(expr)){console.log(await ev('[map.id,condition,S.hp,S.mood,S.echo,S.danger,auto,walking,hero,solace,greeting,S.thought,sheet.dataset.open,S.memories.slice(0,3)]'));assert.fail(expr)}};
 await test("!condition&&dead===S.danger.until");
 await ev("S.hp=11;checkCare()");await test('!S.danger');
 await ev("S.hp=9;checkCare();save();sleepGame();utc+=300050;wake();step()");
 await test("condition==='ghost'&&S.echo.reason==='重伤'&&!S.danger");
 await ev("route(0,0);step(65)");await test("hero.x===0&&hero.y===0");
 await ev("go('lulu');step(420)");await test("!S.echo.heard&&!walking&&map===town");
 await ev("window.money=cash;window.gems=S.pearl;dispatch('auto');for(let i=0;i<200&&!S.echo.heard;i++)step(5);step(55)");
 await test('S.echo?.heard&&S.echo.guide==="shio"');await snap('light');
 await ev("save();sleepGame();wake();for(let i=0;i<180&&S.echo;i++)step(5)");
 await test("!S.echo&&map===tower&&auto&&cash===money&&S.pearl===gems&&S.revival===1&&S.mood===9&&recovering()");
 await ev("cancel();utc+=90000;step(10)");await test("S.mood===34");
 await ev("save();wake();step();utc+=90010;step(10)");await test("S.mood===59&&!troubled()&&!S.convalescence");
 await ev("place(town,18,23);S.bond.lulu=5;S.hp=5;sprint(18,16);step(15)");
 await test("condition==='hurt'&&rescue?.o.id==='lulu'");await ev("step(85)");
 await test("S.hp===32&&!condition&&!S.danger&&voicesOnMap.get('lulu')?.text.includes('冲刺')");await snap('help');
 await ev("place(town,18,23);S.hp=5;setAuto(true);sprint(18,16,true);step(100)");
 await test("S.hp===32&&auto&&voicesOnMap.get('lulu')?.text.includes('不用那么急')");
 // The farm now has a duty roster. Aim for Yuki's current approach square.
 await ev("place(town,places.yuki.gx,places.yuki.gy);S.hp=0;injured('throw');checkCare();step(50)");
 await test("S.danger?.asked.yuki==='call'&&condition==='hurt'&&!rescue");
 await ev("Math.random=()=>.01;step(140)");await test("condition==='hurt'&&!rescue");
 await ev("S.bond.yuki=2;step(100)");await test("S.hp===32&&!condition&&voicesOnMap.get('yuki')?.text.includes('轻轻放下')");
 await ev("S.hp=0;checkCare();step(26);tend('bandage');step(75)");await test("!rescue&&S.hp===32");
 await ev("chat('yuki');dispatch('extras');step()");await test("sheet.innerText.includes('击掌')&&sheet.innerText.includes('说说心事')");await snap('social');
 for(const act of ['five','sit','tell']){
  await ev("dispatch('social/yuki/"+act+"');step(15)");await test("greeting?.act==='"+act+"'");
 }
 await ev("place(town,18,23);utc+=20000;S.hp=90;S.mood=45;S.berry=cake=0;dispatch('auto');chat('me');say('me','你这个废物');closePanel();step(100)");
 await test("solace?.stage==='choose'");await snap('quiet');
 await ev("for(let i=0;i<240&&!greeting;i++)step(5);step(55)");
 await test("greeting?.act==='tell'&&S.memories.some(m=>m.note.includes('回答'))");await snap('confide');
 await ev("S.mood=0;checkCare();step(1000)");await test("!condition&&S.mood>0");
 await ev("place(home,6,10);S.hp=10;S.mood=80;checkCare();setAuto(true);step(1100)");
 await test("S.hp===10&&S.danger.calls===2&&auto&&!walking&&map===home&&hero.x===6&&hero.y===10");
 await ev("place(home,6,10);S.hp=0;setAuto(true);checkCare();sleepGame();utc+=300005;wake();step()");
 await test("auto&&condition==='ghost'&&S.echo.friend!=='shio'");
 await ev("for(let i=0;i<420&&S.echo;i++)step(5)");
 await test("!S.echo&&map===tower&&auto&&S.revival===2");
 await ev("place(home,6,10);S.convalescence=null;S.mood=15;S.supportAfter=0;S.berry=1;S.fullUntil=clock()+6*HOUR;S.needsFriend=false;dispatch('auto');step(385)");
 await test("S.berry===0&&S.mood>=19&&S.memories.some(m=>m.note.includes('甜的'))");
 assert.deepEqual(errors,[]);console.log('PASS 1.3.3 critical health, offline, guide, lamp, convalescence, aid, social, distress')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
