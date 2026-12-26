const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v1310-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 await ev(`window.v=S.travel.list[0];S.travel.list=[v];v.until=utc+500000;v.look=0;v.wait=utc+60000;
 const l=places.lulu;v.x=l.cx+1;v.y=l.fy+1;place(town,l.cx-2,l.fy+2,1.17);meetPilgrim(v,l,utc);voicesOnMap.clear();
 v.born=utc-360000;v.impact=2700;resolveImpact(v);step(46)`);
 await check("v.seenBy.includes('lulu')&&voicesOnMap.has('lulu')&&v.cause==='fall'&&v.vitality===0");
 await snap('voice');
 await ev("step(30);travelList();step()");
 await check("sheet.innerText.includes('摔落重伤')&&hits.some(h=>h.o.v===v)&&!!locateTraveler(v)");
 await snap('name');
 await p.click('[data-ui^="travel/bio/"]');
 await check("sheet.dataset.open==='travelBio'&&!!sheet.querySelector('[data-ui^=\"travel/flower/\"]')&&!sheet.querySelector('[data-ui^=\"travel/chat/\"]')");
 await p.click('[data-ui^="travel/flower/"]');await ev("step(2)");
 await check("v.flowerAt&&sheet.innerText.includes('半块海莓蛋糕')&&sheet.innerText.includes('露露')");
 await check("getComputedStyle(sheet.querySelector('.shoreQuote canvas')).position==='static'");await snap('remember');
 await ev("window.at=v.flowerAt;leaveFlower(v);step(402)");
 await check("v.flowerAt===at&&sheet.dataset.open==='travelBio'&&sheet.textContent.includes('海浪')&&S.book.events.filter(e=>e.kind==='flower').length===1");
 await ev("step(95);window.rec=shoreById.get(v.id);travelAction('look',v.id);step(215)");
 await check("rec.flowerAt===at&&rec.cause==='fall'&&afloat.has(rec)&&hits.some(o=>o.o.v===rec)&&sheet.hidden");await snap('flower');
 await ev("sessionStorage.at=utc;save();paused=true");await p.reload();
 await ev("window.v=shoreBook[0];travelPanel(v.id)");
 await check("v.flowerAt&&sheet.innerText.includes('已放海花')&&residentReply('lulu','还记得'+travelName(v.id)+'吗？',0).includes('蛋糕')");
 // Produce a real 1.3.9 saved game with the old visibility bug, then upgrade in-place.
 await ev("paused=true;localStorage.clear();sessionStorage.clear()");
 await p.unroute("https://whale.invalid/**");
 const route=async root=>p.route('https://whale.invalid/**',r=>r.fulfill({path:path.join(__dirname,root,path.basename(r.request().url()))}));
 await route('../build/baseline-1.3.9');await p.reload();
 await ev(`newPilgrims();window.v=S.travel.list[0];S.travel.list=[v];v.until=utc+200000;v.born=utc-360000;v.impact=2800;resolveImpact(v);utc+=29000;now+=29000;travelTick(.05);travelList();sessionStorage.at=utc;save();paused=true`);
 await check("shoreBook[0].cause==='fall'&&!sheet.innerText.includes(travelName(v.id))");
 await p.unroute("https://whale.invalid/**");await route('../game');await p.reload();await ev("window.v=shoreBook[0];travelList()");
 await check("sheet.innerText.includes(travelName(v.id))&&sheet.innerText.includes('摔落重伤')&&afloat.has(v)");
 await ev("travelPanel(v.id);leaveFlower(v);window.time=v.flowerAt;sessionStorage.at=utc+1850000;save();paused=true");
 await p.reload();await ev("window.v=shoreBook[0];travelPanel(v.id)");
 await check("v.flowerAt&&goneToSea(v)&&!locateTraveler(v)&&sheet.innerText.includes('已随潮远去')&&sheet.innerText.includes('已放海花')");
 await ev("for(let i=0;i<99;i++)lastWave({...v,id:++S.travel.serial,flowerAt:0,cause:undefined,beach:villageEdges[0]});travelList(12);leaveFlower(shoreBook[2]);save()");
 await check("shoreBook.length===100&&sheet.textContent.includes('旧档未记载')&&JSON.parse(localStorage['whale.shore.0'])[2].flowerAt&&JSON.parse(localStorage['whale.shore.1']).length===4");
 await ev("window.last=shoreBook.at(-1);localStorage.removeItem('whale.shore.1');leaveFlower(last)");
 await check("!last.flowerAt&&sheet.innerText.includes('没能保存海花')&&!localStorage['whale.shore.1']");
 assert.deepEqual(errors,[]);console.log('PASS witnesses, loss, flower, diary, drift, 1.3.9 reproduction + recovery, expired records, multi-page write, missing page');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
