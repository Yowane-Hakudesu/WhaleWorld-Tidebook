const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const desktop of [false,true]){
   const page=await browser.newPage({viewport:desktop?{width:1320,height:820}:{width:390,height:844},isMobile:!desktop,hasTouch:!desktop});
   const ev=s=>page.evaluate(s),check=async s=>assert.ok(await ev(s),s),shot=async n=>{
    await ev('measureControls();render()');
    await page.screenshot({path:path.join(__dirname,'v153-room-'+n+'.png')});
   };
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.addInitScript(pc=>{
    let seed=33;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
    window.utc=+new Date(2026,11,21,10,0);Date.now=()=>utc;window.requestAnimationFrame=()=>0;
    if(pc){
     window.whalePC={on(){},command(){},notice(){}};
     window.Harbor={hasAI:()=>false,save:v=>localStorage.game=v,load:()=>localStorage.game||'null',notificationsOn:()=>false,motion(){}}
    }
   },desktop);
   await page.route('https://whale.invalid/**',r=>r.fulfill({path:path.join(__dirname,'../game',path.basename(r.request().url()))}));
   await page.goto('https://whale.invalid/index.html');
   await ev(`$('boarding')?.remove();cancel();closePanel();dispatch('sky/0');newPilgrims();window.v=S.travel.list[0];v.story=5;
    window.vid=v.id;housingAction('shelter',v.id);planNeighbors();
    window.roomOpen=()=>dispatch('room/view/'+v.id);
    window.fits=()=>sheet.scrollWidth<=sheet.clientWidth+1;
    window.scene=()=>$('guestView').toDataURL();
    window.clickAt=(k,i)=>sheet.querySelector('[data-ui="room/'+k+'/'+v.id+'-'+i+'"]').click();
    window.coins=[cash,v.savings];roomOpen();
    Promise.all([pilgrimArt.decode(),...Object.values(textures).map(i=>i.decode())])`);
   await check("fits()&&roomViewState(v).inside&&$('guestView')&&!v.roomStyle");
   if(desktop){await shot('desktop');await page.close();assert.deepEqual(errors,[]);continue}
   await shot('day');await ev("window.original=scene();window.lastNotes=v.landmarks?.length||0;roomAction('tone',vid+'-3');roomAction('shelf',vid+'-1')");
   await check("!v.roomStyle&&original===scene()");
   await page.locator('.roomPin').nth(1).tap({timeout:3000});
   await check("$('guestSuite').dataset.spot==='1'");
   await ev("clickAt('lamp',0);clickAt('tone',1);clickAt('look',2)");
   await check("original!==scene()&&v.roomStyle.tone===1&&v.roomStyle.lamp&&v.landmarks.length===lastNotes+1&&cash===coins[0]&&v.savings===coins[1]");
   await ev(`for(let n=0;n<6;n++){v.story=n;roomOpen()}
    v.story=5;v.shifts=3;v.crafts=Object.fromEntries(openings.map((e,j)=>[j,clock()-j*8000]));roomOpen();
    clickAt('tone',3);for(let n=1;n<=10;n++)clickAt('shelf',n);
    clickAt('shelf',5);save();closePanel();wake();v=lodger(vid);roomOpen()`);
   await check("v.roomStyle.tone===3&&v.roomStyle.display===5&&v.roomStyle.lamp&&v.landmarks.length===lastNotes+1&&fits()");
   await ev("utc=+new Date(2026,11,21,23,10);dispatch('sky/6');planNeighbors();roomOpen();clickAt('look',3)");
   await check('roomViewState(v).sleeping&&sheet.textContent.includes(craftNames[4])');
   await shot('night');
   await page.setViewportSize({width:320,height:656});
   await ev("dailyRoutes.get(vid).room='bakery';refreshGuestRoom()");
   await check("fits()&&!roomViewState(v).inside&&sheet.textContent.includes('外出')");
   await shot('narrow');
   await ev("newPilgrims();window.u=S.travel.list[0];admit(u);guestRoom(u.id);roomAction('tone',v.id+'-2')");
   await check("!u.roomStyle&&v.roomStyle.tone===3&&cash===coins[0]&&v.savings===coins[1]&&fits()");
   await page.close();assert.deepEqual(errors,[])
  }
  console.log('PASS rooms: 6 origins, 10 crafts, 4 palettes, daylight/night/away, hit targets, persistence, personal records, no spending and responsive layouts')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
