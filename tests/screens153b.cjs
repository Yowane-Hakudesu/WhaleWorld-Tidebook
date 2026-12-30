// A temporary browser profile with a private clock and a local, isolated origin.
const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=708;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,10,4);Date.now=()=>utc
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(__dirname,'../game',path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s),shot=async name=>{await ev('measureControls();render()');await page.screenshot({path:path.join(__dirname,'v153b-'+name+'.png')})};
  const prepare=()=>page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,why)=>{if(!ok)throw Error(why+' '+JSON.stringify([map.id,clock(),healthState(),window.v?.outing,window.v?.journey,window.v&&dailyRoutes.get(v.id),$('hint').textContent]))};
   window.waitFor=(f,msg='run',n=3600)=>{let i=0;while(!f()&&i++<n)step();check(f(),msg)};
   window.admitOne=()=>{newPilgrims(true);const g=S.travel.list.at(-1);check(admit(g),'admit');return g};
   window.persist=()=>{sessionStorage.time=utc;save()};
   window.press=(k,t='')=>{const el=sheet.querySelector('[data-ui="lantern/'+k+'/'+v.id+t+'"]');check(el,'button '+k+t);el.click()};
   window.flushArt=()=>Promise.all([...closetCache.values()].map(i=>i.decode()));
   window.balance=()=>[cash,cake,shells,S.berry,S.goods?.stamp];
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   return Promise.all([...Object.values(textures),...closetCache.values()].map(i=>i.decode()))
  });
  const reload=async()=>{await page.reload();await prepare();await ev('window.v=lodger(+sessionStorage.id)')};
  await prepare();
  await ev(`
   window.v=admitOne();v.story=2;v.savings=156;v.wear=2;v.clothes=12;v.shifts=3;
   v.keeps={ribbon:clock(),stamp:clock(),chart:clock(),jam:clock()};v.roomStyle={tone:3,display:21,lamp:true};
   for(let i=0;i<20;i++)journalPage(v,'从海边回来，我把今天听到的一段潮声写在这里。第 '+i+' 页。');
   for(let i=0;i<6;i++)journalPage(v,passagePlaces[i][0]+'｜'+passagePlaces[i][1],clock(),'postcard');
   v.post={place:5,note:passagePlaces[5][1],at:clock()};
   planNeighbors();
   window.fits=label=>{const overflow=[...sheet.querySelectorAll('button,canvas,b,small,p,span,figure,article')].filter(el=>el.getBoundingClientRect().right>sheet.getBoundingClientRect().right+1);check(!overflow.length&&sheet.scrollWidth<=sheet.clientWidth+1,label+' overflow '+overflow[0]?.outerHTML+' '+sheet.scrollWidth+'/'+sheet.clientWidth)};
   window.tapKey=()=>press('life');guestAtlas('raincanopy');guestAtlas('rainwalk');guestAtlas('roadsteps');guestAtlas('tide0house');flushArt()`);
  for(const width of [320,360,390,768,1366]){
   await page.setViewportSize({width,height:width>700?820:width===320?638:844});
   await ev(`
    resize();measureControls();
    for(const k of ['life','closet','diary','voyage','market','move','cards']){
     dispatch('lantern/'+k+'/'+v.id);fits(k+${width});
    }
    for(const k of [0,3,4,7,9,14,15]){
     guestCloset(v,k);fits('look '+k);
     check(sheet.querySelectorAll('.expandGesture').length===(k<4?24:16),'full pose set')
    }
    guestCloset(v,2);const preview=document.querySelector('.expandGesture[data-ui$="-21"]');preview.click();
    check($('gesturePreview')&&sheet.textContent.includes('撑伞'),'rain zoom');fits('zoom');
    press('turn');check($('gesturePreview').dataset.flip==='1','turn');flushArt()`);
   if(width===390||width===1366)await shot('rainzoom-'+width);
   await ev(`
    housingAction('folk',0);fits('folk');
    streetResidences(null,0);fits('street');
    lanternRules(0);fits('options');
    newNeighbor(v.id);fits('neighbor');
    guestRoom(v.id);fits('room');
    homeBook(v);fits('homebook');
    guestDiary(v);fits('diary');
    press('diary','-1-0');fits('page 2');
    letterCase(v);fits('cards 1');press('cards','-1');fits('cards 2');
    arrivalGallery();fits('roadArt');flushArt()`);
   if(width===390)await shot('roadart');
   await ev("lanternPage(v);fits('final');flushArt()");
   if(width===390||width===1366)await shot('life-'+width);
  }
  await page.setViewportSize({width:390,height:844});
  await ev(`
   closePanel();dispatch('sky/2');window.a1=admitOne();window.a2=admitOne();
   v.clothes=12;v.wear=2;a1.look=0;a2.look=1;
   const area=[v,a1,a2];
   for(let i=0;i<area.length;i++){
    const o=area[i];const s=dailyRoutes.get(o.id)||startDayRoute(o,utc);
    Object.assign(s,{room:'town',goal:'fountain',x:13+i*4,y:23,face:'right',steps:[[14+i*4,23]]});
    check(guestAction(o,s)===21,'umbrella stays open while walking')
   }
   hero.x=16;hero.y=26;panTo(17,22);measureControls();render();flushArt()`);
  await shot('rain-town');
  await ev(`
   closePanel();dispatch('sky/0');cancel();v.home=1;renumberBeds();dailyRoutes.clear();
   utc=+new Date(2026,11,28,23,30);planNeighbors();map=maps.haven1;hero.x=6;hero.y=11;follow();dispatch('sky/6');refreshHud();
   check(tenantActor(v).sleeping&&atHome(v),'sleep on the cot');render();guestAtlas('tide0sea');flushArt()`);
  await shot('sleep-house');
  console.log('PASS | phones 320/360/390, tablet 768, desktop 1366, rain zoom, closet controls, diary pagination, street and cot');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

