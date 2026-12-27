const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:858},deviceScaleFactor:2,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v134-'+k+'.png')});
 await p.addInitScript(()=>{
  window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,1);Date.now=()=>utc;
  window.calls=[];window.Harbor={
   load:()=>localStorage.game||'null',save:v=>localStorage.game=v,notificationsOn:()=>false,
   hasAI:()=>true,ask:(id,s)=>calls.push({id,...JSON.parse(s)})
  }
 });
 await p.route('**/*',r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev(`Promise.all(Object.values(textures).map(i=>i.decode()))`);
 await ev(`window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}measureControls();render()};
 window.reply=(a,err='',n=64)=>{const c=calls.at(-1);receiveAI(c.id,typeof a==='string'?a:JSON.stringify(a),err,n,c.serial)};
 window.skip=h=>{sleepGame();utc+=h*HOUR;wake();step()};
 $('boarding')?.remove();prefs.night=false;for(const o of walkers)o.nextWalk=1e9;
 window.field=()=>{cancel();closePanel();clearWitness();map=town;hero.x=23;hero.y=61;follow();prefs.zoom=1.8;step()};
 field();S.history.yuki=[['上次','（蓝发遮住半边脸）主人，我抱紧手账本了'],['果子','海莓熟了。']];
 S.mood=0;checkCare();S.facts.me='月光';S.facts.yuki='草莓';keep('momo','你说过「橙子」');
 chat('yuki');say('yuki','你是谁？');step()`);
 const test=async expr=>{if(!await ev(expr)){console.log(await ev('[condition,hero,S.mood,auto,solace,greeting,sheet.dataset.open,action,walking,calls.at(-1)]'));assert.fail(expr)}};
 await test("!sheet.innerText.includes('主人')&&calls[0].actor==='yuki'&&calls[0].偏好==='草莓'&&!('心情' in calls[0].状态)&&!JSON.stringify(calls[0]).match(/蓝发|手账|主人|橙子|月光|崩溃/)");
 await ev("reply('（抱着手账本）主人……');step()");
 await test("!$('line').innerText.includes('主人')&&$('line').innerText.includes('雪')&&replyInfo.yuki.source==='本地对白'");
 await ev("say('yuki','去你的');reply('主人……蓝发遮住了半边脸。');step()");await test("$('line').innerText.includes('海莓')");await snap('field');
 await ev("S.cool.yuki=0;for(let o of walkers){chat(o.id);say(o.id,'你是谁？')}for(let c of calls.slice(2).reverse())receiveAI(c.id,'我是'+c.name,'',30,c.serial)");
 await test("new Set(calls.map(c=>c.actor)).size===8&&walkers.every(o=>S.history[o.id].at(-1)[1]==='我是'+o.label)");
 await ev("field();cancel();camera.pan=true;step(5)");
 await test("!auto&&walking&&condition==='sad'&&fullPose('me',hero.face,motion('me')).key===fabrics[dressIndex()][0]");
 await snap('steps');await ev("step(35)");await test("solace.stage==='choose'&&!walking");await snap('corner');
 await ev("step(470)");await test("!condition&&S.mood>0&&!auto&&calls.length===10");
 await ev("field();S.mood=0;checkCare();dispatch('auto');step(5)");
 await test("auto&&walking&&solace?.stage==='alone'");
 await ev("step(360)");await test("auto&&S.mood>0&&!condition");
 await ev("field();S.trust=1;S.mood=0;checkCare();step()");
 const [x,y]=await ev("[(ox+(hero.x+.5)*T*magnification())*sx,(oy+((hero.y+.84)*V-28)*magnification())*sy]");
 await p.touchscreen.tap(x,y);await ev("step(2)");
 await test("S.mood===6&&!condition&&petEffect?.zone==='head'&&sheet.hidden");await snap("comfort");
 await ev("step(14);pet({id:'me',zone:'head'});step()");await test("S.mood===6");
 await ev("field();hero.x=places.yuki.x;hero.y=places.yuki.y-1;places.yuki.greetUntil=0;step(15)");
 await test("Math.abs(hero.x-places.yuki.x)>=1");
 await ev("field();chat('me');say('me','我喜欢音乐');reply('主人，听听这个。');step()");await test("calls.at(-1).id==='me'&&!JSON.stringify(calls.at(-1)).includes('橙子')&&S.history.me.at(-1)[1].includes('主人')");
 assert.deepEqual(errors,[]);console.log("PASS independent histories, 8 simultaneous replies, legacy role crossover, self-care, movement, touch and separation")
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
