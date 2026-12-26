const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 const ev=s=>p.evaluate(s),snap=k=>p.screenshot({path:path.join(__dirname,'v135-'+k+'.png')});
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.utc=+new Date(2026,11,20,11,0);Date.now=()=>utc});
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'../game/index.html')).href);
 await ev('Promise.all(Object.values(textures).map(i=>i.decode()))');
 await ev(`$('boarding')?.remove();for(const o of walkers)o.nextWalk=1e9;
 window.step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){now+=dt*1000;utc+=dt*1000;update(dt)}measureControls();render()};
 window.place=(m,x,y,z=1.55)=>{cancel();closePanel();map=m;hero.x=x;hero.y=y;hero.face='front';knock=rescue=null;follow();prefs.zoom=z;hintEnd=0;step()};

 prefs.night=false;utc=Math.floor(utc/1200000)*1200000;place(town,18,23);cash=1000;go('shop');step(150)`);
 const test=async expr=>{if(!await ev(expr)){console.log(await ev('[map.id,condition,S.hp,S.energy,S.swim,S.danger,hero,strokes.length,action,sheet.dataset.open,shoreCells.map(c=>c.length)]'));assert.fail(expr)}};
 await test("sheet.dataset.open==='fair'&&map===shop");await snap("shop");
 await ev("window.sum=cash;window.cost=price('plum');dispatch('goods/plum/buy');dispatch('goods/plum/buy');dispatch('fair/bag');dispatch('goods/plum/use')");
 await test("stock('plum')===1&&cash===sum-cost*2&&activeGood('plum')");
 await ev("dispatch('fair/gear');for(let i=0;i<5;i++)dispatch('goods/float/buy')");await test("stock('float')===3&&!remains('float')");
 await ev("dispatch('fair/gift');dispatch('goods/jam/buy');dispatch('fair/sell');dispatch('goods/plum/sell');dispatch('fair/order');window.order=fairDay().order;changeStock(order,4);window.start=cash;dispatch('goods/'+order+'/order');dispatch('goods/'+order+'/order')");
 await test("cash===start+bids[order][0]*bids[order][1]&&fairDay().done");
 await ev("dispatch('fair/food');utc+=1800000;dispatch('goods/cake/buy');step()");await test("!activeGood('plum')&&remains('float')===3&&sheet.innerText.includes('换市')");
 await ev("window.previousCash=cash;window.paidCake=shopCake();fairDay().bought.cake=12");
 await test("paidCake===price('cake')&&!shopCake()&&cash===previousCash-paidCake");
 await ev("place(town,23,61);chat('yuki');dispatch('goods/jam/yuki')");await test("!stock('jam')&&S.bond.yuki>=5");
 await ev("utc=Math.floor(utc/1200000)*1200000;place(shop,6,12);seaBook()");await snap("book");await test("shoreCells.every(c=>c.length>1)&&tideFinds().length===12");
 await ev("window.key=shoreCache[0].k;seekFind(0);step(480)");await test("map===town&&S.album[key]&&tideFinds().length===11");
 await ev("place(town,shoreCache[1].x,shoreCache[1].y-1);step()");await snap('beach');
 await ev("save();wake();step();utc+=600000;step()");await test("S.album[key]&&!tideFinds().length");
 await ev("place(town,7,14);S.energy=100;lift={x:7,y:11,vx:0,vy:0};releaseHold(true);step(6)");
 await test("S.swim&&!S.swim.deep&&hero.y===11");await snap('splash');
 await ev("sleepGame();utc+=60000;wake();step()");await test("S.energy===100&&S.swim");
 await ev("dispatch('ashore');step(100)");await test("!S.swim&&free(town,hero.x,hero.y)");
 await ev("place(town,16,29);S.hp=100;lift={x:16,y:29,vx:0,vy:2100,t:performance.now(),peak:9000,peakAt:performance.now()};releaseHold(true);step(31)");
 await test("S.swim?.deep&&S.hp===96");await snap('swim');
 await ev("dispatch('swimAI');step(500)");await test("!S.swim&&free(town,hero.x,hero.y)");
 await ev("place(town,13,29);S.energy=1;plunge(13,34);step(39)");await test("castRing?.id==='momo'");await snap("ring");
 await ev("step(50)");await test("!S.swim&&S.energy>=10");
 await ev("S.energy=1;plunge(40,40);step(90)");await test("!S.swim&&stock('float')===2");
 await ev("changeStock('float',-2);S.energy=2;S.hp=100;plunge(40,40);sleepGame();utc+=12000;wake();step()");
 await test("S.energy===0&&S.hp===95&&S.swim");await snap('weak');
 await ev("drag={hit:{id:'me'},at:performance.now()-700};fingers.set(1,{});step();fingers.clear()");await test("!S.swim&&free(town,hero.x,hero.y)");
 await ev("S.hp=15;S.energy=5;plunge(40,40);sleepGame();utc+=314000;wake();step()");
 await test("S.hp===0&&S.danger.until-utc<1100&&condition==='hurt'");await ev("sleepGame();utc+=1200;wake();step()");await test("condition==='ghost'&&!S.swim&&S.echo.reason==='重伤'");
 assert.deepEqual(errors,[]);console.log('PASS 1.3.5 market, use, gifts, tide, persistence, swimming, ring, offline and spirit')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
