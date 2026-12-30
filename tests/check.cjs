const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>{if(errors.length<4)console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(6000);
 // These routes meet street residents, before they go home for the night.
 await p.addInitScript(()=>{const base=+new Date(2026,11,20,11,1);Date.now=()=>base+performance.now()});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await p.waitForTimeout(400);const ev=s=>p.evaluate(s),tap=async id=>p.locator('[data-ui="'+id+'"]').first().tap();
 assert.deepEqual(errors,[]);
 const screen=async name=>p.screenshot({path:path.join(__dirname,'web-'+name+'.png')});
 const nav=await ev(`Object.values(maps).map(m=>{
  let x=m===town?18:6,y=m===town?23:12;
  const reach=new Set([y*m.w+x]),queue=[[x,y]];
  for(let i=0;i<queue.length;i++){
   let [a,b]=queue[i];
   for(let [u,v]of around(m,a,b)){
    if(!free(m,u,b)||!free(m,a,v))throw Error('corner');
    if(!reach.has(v*m.w+u)){reach.add(v*m.w+u);queue.push([u,v])}
   }
  }
  if(m.cells.some(c=>!c.solid&&!reach.has(c.y*m.w+c.x)))throw Error('isolated '+m.id);
  // Tide gates and fog lamps change which tiles can be walked on. Prove
  // both the closed state and the path at each unlocked level, including
  // the last clue. The live map remains untouched.
  function checkTargets(world){
   for(const o of world.things.filter(o=>o.id)){
    const blocked=o.type==='shelfPoint'&&o.rank>world.level;
    const path=astar(world,x,y,o.gx,o.gy);
    if(blocked&&path)throw Error('gate bypass '+o.id);
    if(!blocked&&!path)throw Error('unreachable '+o.id+' level '+world.level)
   }
  }
  checkTargets(m);
  if(Number.isInteger(m.shelfIndex)){
   const cap=Math.max(0,...m.points.map(p=>p.rank));
   for(let level=0;level<=cap;level++){
    const cells=m.cells.map(c=>({...c,solid:!!c.occupied||c.rank===undefined||c.rank>level}));
    const world={...m,cells,level};
    checkTargets(world);
    for(const c of cells)if(!c.solid&&!astar(world,x,y,c.x,c.y))throw Error('isolated '+m.id+' level '+level)
   }
  }
  return [m.id,reach.size]
 })`);
 console.log('reachable',nav,nav.reduce((s,[k,v])=>s+v,0));
 await tap('settings');await tap('set/model/hd');await tap('set/pace/1.65');await tap('close');await p.waitForTimeout(200);
 await tap('dash');await p.touchscreen.tap(195,317);await p.waitForFunction('knock&&knock.hard');await p.waitForTimeout(430);await screen('fall');
 await p.waitForFunction('!knock');await tap('chat');await tap('extras');await tap('praise');await screen('chat');await tap('close');
 await ev(`window.finish=id=>{go(id);let n=0;while(walking&&n++<8){const o=todo[0];if(!path.length&&Math.hypot(hero.x-o.gx,hero.y-o.gy)>.5)throw Error('failed '+id);hero.x=o.gx;hero.y=o.gy;path=[];arrive()}if(walking)throw Error('loop');if(!places[id]||Math.hypot(hero.x-places[id].gx,hero.y-places[id].gy)>.5&&map.id!==id&&places[id].type!=='exit')throw Error('wrong end '+id)}`);
 await ev("finish('sea');finish('window');tasks();claim(0);claim(0)");
 assert(await ev("cash===65&&wind&&S.claimed.window&&!S.todayPaid.window"));
 await ev(`finish('berry');finish('millwork');finish('bake');claim(2);finish('mail');finish(S.mail);claim(1);finish('reef');finish('dig');finish('exhibit');claim(3);finish('serve');finish('feed');finish('picnic');claim(4);closePanel();`);
 console.log('economy',await ev('[cash,S.earned,S.spent,S.claimed]'));
 assert(await ev('Object.keys(S.claimed).length===5&&cash===20+S.earned-S.spent'));
 await ev("finish('spot');fishing.mid=50;fishing.at=now;dispatch('hook');closePanel();finish('sell');finish('music');fishing.mid=50;fishing.at=now;dispatch('hook');closePanel();finish('stall');dispatch('buy/rod/85');closePanel()");
 assert(await ev('S.tools.rod&&S.counts.music===1&&S.fish===0'));
 await ev("finish('jetty1');dispatch('ride/jetty2');closePanel();finish('bath');");await p.waitForTimeout(180);await screen('spa');
 await ev("finish('outspa');atlas()");await screen('atlas');await tap('close');await tap('tasks');await screen('tasks');await tap('close');await tap('people');await screen('people');await tap('close');
 await ev("finish('rin');say('rin','真可爱');closePanel();finish('momo');closePanel();finish('lulu');closePanel();claim(9);closePanel();finish('home');save()");
 assert(await ev('S.todayPaid.chat&&S.history.rin.length===1'));
 const before=await ev('cash');
 await p.reload();await p.waitForTimeout(220);
 assert(await ev('map===home&&wind&&prefs.model==="hd"&&S.tools.rod&&S.todayPaid.chat'));
 assert.equal(before,await ev('cash'));
 await ev(`let old=pack();old.at-=14400000;localStorage.setItem('whale.town1',JSON.stringify(old));wake()`);
 let money=await ev('cash');assert(money>before);await ev('wake()');assert.equal(money,await ev('cash'));
 await ev(`for(let i=0;i<360;i++){now+=270;tickResidents(.27)}`);console.log('walkers',await ev('walkers.map(o=>[o.id,o.cycle,o.gx,o.gy])'));
 assert(await ev('walkers.every(o=>free(town,o.gx,o.gy))'));
 await p.setViewportSize({width:320,height:620});await tap('settings');await screen('narrow');await tap('close');
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
