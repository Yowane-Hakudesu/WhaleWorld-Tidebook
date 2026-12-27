const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.utc=Number(sessionStorage.clock)||+new Date(2026,11,27,10,3);
   Date.now=()=>utc;
   let n=42;Math.random=()=>((n=n*16807%2147483647)/2147483647)
  });
  await page.route('https://whale.invalid/**',r=>r.fulfill({path:path.resolve(__dirname,'../game',path.basename(r.request().url()))}));
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s);
  const setup=()=>ev(`
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');closePanel();
   nextPair=now+1e8;S.travel.next=clock()+1e8;
   for(const o of walkers)o.nextWalk=1e9;
   window.step=(n=1,full=false)=>{
    for(let i=0;i<n;i++){
     const prev=walkers.map(o=>[o.cx,o.fy]);
     now+=95;utc+=95;if(full)update(.095);else tickResidents(.095);
     for(const [j,o] of walkers.entries()){
      if(o.indoors)continue;
      if(stroll?.plans[o.id]&&residentFacing(o)!==o.face)throw Error('heading flicker '+o.id);
      if(Math.abs(o.gx-(o.walk?.x??o.x))!==2||!free(town,o.gx,o.gy))throw Error('blocked conversation '+o.id);
      if(Math.hypot(o.cx-prev[j][0],o.fy-prev[j][1])>.25)throw Error('jump '+o.id);
      if(free(town,o.x,o.y)||o.walk&&free(town,o.walk.x,o.walk.y))throw Error('lost tile '+o.id)
     }
    }
   };step();window.pair=()=>relation('momo','lulu');true`);
  await setup();
  await ev("dispatch('letters/pair/momo_lulu')");
  assert.ok(await ev("sheet.querySelector('[data-ui=\"letters/stroll/momo_lulu\"]')!==null&&sheet.scrollWidth<=sheet.clientWidth+1"));
  await ev("sheet.querySelector('[data-ui=\"letters/stroll/momo_lulu\"]').click();step(6)");
  assert.ok(await ev('stroll&&sheet.hidden&&!pair().count&&places.lulu.walk!==null'));
  await ev("todo=[places.lulu];step();todo=[];step(9)");
  assert.ok(await ev('!stroll&&!pair().count&&!pair().scenes'));
  await ev("inviteStroll('momo_lulu');step(3);window.goodWeather=weather;weather='雷雨';step();weather=goodWeather");
  assert.ok(await ev('!stroll&&!pair().count'));
  await ev("inviteStroll('momo_lulu');step(3);sessionStorage.clock=utc;save()");
  await page.reload();await setup();
  assert.ok(await ev('!stroll&&!pair().count'));
  await ev("inviteStroll('momo_lulu');step(5,true);pairPanel('momo_lulu');dispatch('letters/stroll/watch')");
  assert.ok(await ev('sheet.hidden&&camera.pan&&camera.x===places.sea.gx'));
  const result=await ev(`
    for(let i=0;i<400&&!pair().count;i++)step(1,true);
    [pair(),places.momo.x,places.lulu.x,places.momo.y,places.lulu.y,stroll?.until>now,sideTalk?.live,$('hint').textContent]`);
  console.log('meeting',result);
  assert.equal(result[0].count,1);assert.equal(result[0].scenes.length,1);
  assert.equal(Math.abs(result[1]-result[2]),2);assert.equal(result[3],result[4]);
  assert.ok(result[5]&&result[6]);
  assert.ok(await ev("S.book.talks[0].a==='momo'&&islandEdition().items.some(e=>e.text===pair().news)&&letterContext('lulu').includes(pair().news)"));
  await ev("step(140,true);inviteStroll('momo_lulu');sessionStorage.clock=utc;save()");
  assert.ok(await ev('!stroll&&pair().count===1'));
  await page.reload();await setup();
  assert.ok(await ev("pair().count===1&&pair().strollHost==='momo'&&!!strollReason('momo','lulu')"));
  const automatic=await ev(`
    nextStroll=now;step();window.selected=[stroll.a,stroll.d];
    for(let i=0;i<1500&&stroll&&!stroll.until;i++)step();
    [selected,relation(...selected).news,!!stroll?.until]`);
  console.log('automatic',automatic);assert.ok(automatic[2]);
  await ev("step(140);nextStroll=now;step();utc=+new Date(2026,11,27,23,10);step()");
  assert.ok(await ev('!stroll&&walkers.every(o=>o.indoors)'));
  assert.deepEqual(errors,[]);console.log('stroll152 OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
