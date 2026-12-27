// Run with node tests/companion.cjs. Drive the same clock as the live update loop.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:858},deviceScaleFactor:2,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v11-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;Date.now=()=>+new Date(2026,11,20,10,0);let n=654;Math.random=()=>((n=n*16807%2147483647)/2147483647)});
 await p.route('**/*',r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 const total=await ev(`Object.entries(spriteRects).reduce((n,[id,r])=>{
  for(const [x,y,w,h] of r)if(x<0||y<0||w<10||h<10||x+w>textures[id].naturalWidth||y+h>textures[id].naturalHeight)throw Error(id);
  return n+r.length
 },0)`);
 assert.equal(total,198+48+16+16+32);
 assert(await ev("spriteRects.feelings.length===16&&spriteRects.firstaid.length===16"));
 assert(await ev('spriteRects.dawn.length===16&&spriteRects.greeting.length===16'));
 assert(await ev('spriteRects.wisp.length===9'));
 await ev(`window.advance=n=>{for(let i=0;i<n;i++){now+=100;update(.1)}measureControls();render()};
 window.place=(x,y)=>{cancel();closePanel();map=town;hero.x=x;hero.y=y;hero.face='front';follow();advance(1)};
 place(23,61);hero.face='right';advance(1)`);
 await snap('farm');
 await ev("dispatch('settings');dispatch('design/yuki')");await snap('yuki');
 await ev("dispatch('design/me')");await snap('ming');
 await ev("roster();");await snap('roster');
 for(const id of await ev('allPeople')){
  const emotions=await ev(`[0,1,2,3].map(k=>{emote('${id}',k);chat('${id}');return document.querySelector('.dialogue canvas').toDataURL().length})`);
  assert.equal(new Set(emotions).size,4,id);
  await ev(`emote('${id}',0)`)
 }
 await ev("chat('yuki');dispatch('praise');advance(1)");await snap('talk');
 await ev("closePanel();dispatch('set/model/pixel');closePanel();advance(1)");await snap('pixel');
 await ev("dispatch('set/model/hd');dispatch('set/stroll/ramble');dispatch('set/stroll/plans');closePanel();save()");
 assert(await ev("!('stroll' in pack().prefs)"));
 await ev(`paused=true;const old=pack();delete old.prefs.stroll;delete old.prefs.chatter;old.cash=710;old.prefs.model='pixel';localStorage.setItem('whale.town1',JSON.stringify(old))`);
 await p.reload();
 assert(await ev("cash===710&&!('stroll' in prefs)&&prefs.chatter&&prefs.model==='pixel'"));
 await ev(`dispatch('set/model/hd');closePanel();hero.x=14;hero.y=29;follow();dispatch('auto');window.advance=n=>{for(let i=0;i<n;i++){now+=100;update(.1)}measureControls();render()};advance(65)`);
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 assert(await ev('hero.x===14&&hero.y===29&&!walking&&poseName()==="坐着看海"'));
 await ev("advance(97)");await snap("shore");
 assert(await ev('hero.x===14&&hero.y===29&&!walking&&S.history.me.length===1&&speechTargets.some(v=>v.id==="me")'));
 await ev("(()=>{const b=speechTargets.find(v=>v.id==='me');press((b.left+5)/sx,(b.y+5)/sy)})()");assert(await ev("sheet.dataset.open==='chat'&&$('line').textContent===daydream.lastLine"));await ev("closePanel()");
 const result=await ev(`(()=>{
  daydream.changeAt=now+310000;let distance=0,starts=[],poses=new Set(),was=false;
  for(let i=163;i<=3000;i++){
   now+=100;update(.1);
   if(walking&&!was)starts.push(i/10);
   was=walking;distance=Math.max(distance,Math.hypot(hero.x-14,hero.y-29));if(poseName())poses.add(poseName());
   if(map!==town)throw Error('Unexpected trip')
  }
  return {starts,distance,poses:[...poses],talks:S.history.me.length}
 })()`);console.log(result);
 assert(result.starts.length>=2&&result.starts.length<8&&result.starts[0]>=35&&result.distance<=6&&result.talks>=2);
 await ev("dispatch('auto');dispatch('toggle/chatter');closePanel();dispatch('auto');advance(260);dispatch('auto')");
 assert(await ev("!auto&&!walking&&!prefs.chatter&&S.history.me.length==="+result.talks));
 assert(await ev(`(()=>{for(let i=0;i<800;i++){now+=500;tickResidents(.5);
   if(walkers.some(o=>Math.abs(o.gx-(o.walk?.x??o.x))!==2||!free(town,o.gx,o.gy)))return false
  }return true})()`),'All residents keep a clear conversation spot');
 assert.deepEqual(errors,[]);console.log('PASS',total,'art frames');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
