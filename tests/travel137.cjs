const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v137-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.route("https://whale.invalid/**",r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
 await p.goto('https://whale.invalid/index.html');
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;place(town,18,23,1.6);utc+=9100;step(8)`);
 const check=async s=>assert.ok(await ev(s),s);
 await check("S.travel.list.length>=1&&S.travel.list.length<=3&&S.travel.list.every(v=>v.until-v.born>=305000&&v.until-v.born<=1800000)");
 await ev(`window.v=S.travel.list[0];S.travel.list=[v];v.x=16;v.y=23;v.look=0;v.until=utc+180000;v.wait=utc+60000;
 window.w={...v,id:++S.travel.serial,x:20,y:23,look:1,met:{},helped:[],path:[]};S.travel.list.push(w);voicesOnMap.clear();callTraveler(v,'能分我一口吃的吗？');step(10)`);
 await snap('travelers');await ev("dispatch('travel/art')");await check("sheet.querySelectorAll('canvas[data-pose]').length===12");await snap("gallery");await ev("closePanel()");await check("travelName(v.id)!==travelName(w.id)");
 await ev("voicesOnMap.clear();render();window.h=hits.find(a=>a.o.v===v);press(h.x,h.y)");
 await check("viewTravelId===v.id&&sheet.dataset.open==='travelBio'");
 await ev("window.deadline=v.until;window.before=cash;dispatch('travel/meal/'+v.id);dispatch('travel/meal/'+v.id)");
 await check("v.fed===1&&cash===before-4&&v.until===deadline");await snap("bio");
 await ev("closePanel();step(118);S.berry=1;dispatch('travel/food/'+w.id);closePanel();step(5)");
 await check("w.fed===1&&S.berry===0");
 await ev("voicesOnMap.clear();prefs.motion=false");await check("!shakeTown()");
 await ev("prefs.motion=true;shakeTown();step(14)");await check("stunned()&&knock.shake&&!shakeTown()&&helping?.id==='lulu'");await snap("fall");
 await ev("step(55)");await check("!stunned()&&!helping&&voicesOnMap.get('lulu').text.includes('扶住')");
 await ev("step(130);shakeTown();step(12)");await check("places.lulu.topple&&stunned()");await snap("street");await ev("step(98);meetPilgrim(v,places.lulu,utc);meetPilgrim(w,places.sora,utc);step(5)");
 await check("residentReply('lulu','还记得那个旅人吗',0).includes(travelName(v.id))&&w.guide==='sora'&&!w.hit&&w.happy>utc");
 await ev("step(100);v.until=utc+2950;w.until=utc+2950;step(29)");
 await check("travelPose(v)===5&&v.beach");await snap('down');
 await ev("step(45);dispatch('travel');step()");await snap('list');await check("travelState(v)==='已经离世'");
 await ev("closePanel();save();sleepGame();utc+=23000;wake();step(10)");
 await check("S.travel.count===2&&shoreBook.length===2&&S.travel.list.length===0&&shoreBook.every(o=>cell(town,o.x,o.y).kind==='sea')");
 await ev("dispatch('travel/look/'+v.id);step(10)");await snap('coast');
 await check(`[5,11].every(n=>{const c=document.createElement('canvas');c.width=c.height=150;const q=c.getContext('2d');pilgrimSprite(q,n,75,107,65);return q.getImageData(0,0,150,150).data.filter((v,i)=>i%4===3&&v>125).length>2300})`);
 await check("hits.some(o=>o.o.v?.id===v.id)&&!!locateTraveler(shoreById.get(v.id))");
 await ev("window.point=hits.find(o=>o.o.v?.id===v.id);press(point.x,point.y)");await check("sheet.dataset.open==='travelBio'&&sheet.textContent.includes('露露')&&hits.some(h=>h.o.v?.archived)");
 await ev("closePanel();for(let j=0;j<103;j++){lastWave({...v,id:++S.travel.serial})};save();shoreBook.length=0;loadTravel()");
 await check("shoreBook.length===105&&shoreById.get(v.id).fed===1&&S.travel.help.lulu.name===travelName(v.id)");
 await p.reload();await check("shoreBook.length===105&&S.travel.count===105");
 assert.deepEqual(errors,[]);console.log('PASS sensor gate, response, aid, food, death, 105 persistent entries, coast, identity and recollection')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
