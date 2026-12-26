const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v138-'+k+'.png')});
 await p.addInitScript(()=>{let seed=35;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);window.requestAnimationFrame=()=>0;window.calls=[];window.Harbor={hasAI:()=>!!window.online,ask:(id,s)=>calls.push({id,...JSON.parse(s)}),save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false};window.utc=Number(sessionStorage.at)||+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 await ev("window.online=configured=true;chat('momo');say('momo','沫沫是什么性别');say('momo','男的还是女的');step(2)");
 await check("calls.length===0&&historyOf('momo').slice(-2).every(([q,a])=>a.includes('女生'))&&$('line').innerText.includes('女生')");await snap('answer');
 await check("profileFact('momo','你喜欢男的还是女的？')===''&&profileFact('momo','你是男孩还是女孩？').includes('女')&&profileFact('yuki','你的职业是什么').includes('种植员')");
 await ev("say('momo','昨天捡到了什么贝壳？')");
 await check("calls.length===1&&calls[0].玩家.includes('贝壳')&&calls[0].性别==='女'&&calls[0].职业==='拾贝人'");
 await ev("receiveAI('momo','有一片像小月牙。','',21,calls[0].serial);closePanel();online=configured=false;window.v=S.travel.list[0];S.travel.list=[v]");
 await check('v.until-v.born>=305000&&v.until-v.born<=1800000');
 await ev(`window.driftStats=villageEdges.map((c,i)=>{let p=driftPath({x:c.x,y:c.y,id:i+1});return [p.length,p.every(o=>openSea(o.x,o.y)),deep(p.at(-1).x,p.at(-1).y)]});`);
 await check("driftStats.length>700&&driftStats.every(d=>d[0]>=3&&d[1]&&d[2])");
 await ev(`window.coastPoint138=villageEdges.find(c=>free(town,c.x,c.y-1)&&driftPath({x:c.x,y:c.y,id:v.id}).length>=7&&c.x>8&&c.x<85&&c.y>10);
 v.beach={x:coastPoint138.x,y:coastPoint138.y};v.until=utc-30000;v.born=v.until-300000;place(town,coastPoint138.x,coastPoint138.y-1,1.3);voicesOnMap.clear();step(24);window.rec=shoreById.get(v.id);window.xy=seaCoord(rec)`);
 await check("afloat.has(rec)&&Math.hypot(xy[0]-coastPoint138.x,xy[1]-coastPoint138.y)>1&&S.travel.landRemark===v.id&&hits.some(h=>h.o.v===rec)");
 await snap("tidal");await ev("plunge(coastPoint138.x,coastPoint138.y);step(108)");
 await check("S.swim&&S.travel.waterRemark===v.id&&hits.some(h=>h.o.v===rec)");await snap("swim");
 await ev("dryLand(coastPoint138.x,coastPoint138.y-1);utc=rec.until+1560000;step(6)");
 await check("afloat.has(rec)&&deep(...seaCoord(rec).map(Math.round))");
 await ev("utc=rec.until+1800001;step(10);travelPanel(v.id)");
 await check("!afloat.has(rec)&&!locateTraveler(rec)&&sheet.dataset.open==='travelBio'&&sheet.innerText.includes(travelName(v.id))&&sheet.innerText.includes('已随潮远去')&&shoreBook.length===1");
 await ev("sessionStorage.at=utc;save()");await p.reload();await check("shoreBook.length===1&&afloat.size===0&&goneToSea(shoreBook[0])");
 await ev("S.fullUntil=utc-7*HOUR;checkCare(false);openNotebook('wish')");await check("sheet.innerText.includes('去复活')&&!sheet.innerText.includes('一起去')");
 assert.deepEqual(errors,[]);console.log('PASS identity, follow-up, birth, currents, shore, swimming, expiration and archive reload');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
