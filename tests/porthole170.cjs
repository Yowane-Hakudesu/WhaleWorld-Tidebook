'use strict';
// Same CSS class as the native window. The renderer runs on isolated test data.
const bay=require('./baytest.cjs');
async function widescreen({ev,page,shot}){
 const sizes=[[1280,790],[1024,680],[800,600],[950,505],[620,745],[385,710],[1680,925]];
 await ev(async()=>{
  prefs.sound=false;document.body.classList.add('pc','rail');closePanel();cancel();
  S.hp=S.energy=100;S.fullUntil=clock()+86400000;S.travel.next=S.nextInvite=clock()+86400000;
  dispatch('sky/0');closePanel();landAt('dock');
  dispatch('dive');widthOK();pressUi('dive/site/3');pressUi('dive/gear/3/air');
  await Promise.all(diveArt.prep('jellies').map(x=>x.decode()));
  pressUi('dive/go/3/air');step(3);check(sheet.dataset.open==='diveplay','diveplay');
  window.wideCheck=key=>{
   const node=sheet.querySelector(key),r=node.getBoundingClientRect(),s=sheet.getBoundingClientRect(),w=innerWidth;
   widthOK();
   if(w>580)check(document.elementFromPoint(4,innerHeight-10)===$('phone'),'backdrop must shield map');
   check(r.width>=Math.min(420,w*.68),'miniature on '+w+' '+r.width);
   check(Math.abs(r.width/r.height-1.5)<.02,'aspect '+w);
   check(s.left>=-.5&&s.top>=36&&s.bottom<=innerHeight+.5&&s.right<=w+.5,'inside viewport '+JSON.stringify(s));
   check(Math.abs(s.left+s.right-w)<2,'centered '+w);
   check(r.right<=s.right+1&&r.left>=s.left-1,'visible scene '+w);
   check(getComputedStyle(sheet).overflowY==='auto'||getComputedStyle(sheet).overflowY==='scroll','scroll accessible');
   if(key==='#deepSea'){
    const bg=getComputedStyle(sheet).backgroundImage;
    check(bg.includes('gradient')&&bg.includes('17, 39, 68'),'dark water contrast '+bg);
    check(sheet.querySelector('.depthActions').getBoundingClientRect().width>=204,'return row')
   }else{
    const marks=[...sheet.querySelectorAll('.lunaTouch')].map(e=>e.getBoundingClientRect());
    check(marks.every(m=>m.width>=40&&m.left>=r.left-2&&m.right<=r.right+2),'dream targets');
    for(const a of marks)for(const b of marks)if(a!==b){
     check(a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top,'overlap')
    }
   }
   return [w,Math.round(r.width),Math.round(r.height),sheet.scrollHeight,sheet.clientHeight]
  }
 });
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  console.log('sea',await ev(()=>{document.body.classList.toggle('rail',innerWidth!==1024);step(2);return wideCheck('#deepSea')}));
  if(width===1280||width===800)await shot('pcsea'+width)
 }
 await ev(()=>{
  sheet.querySelector('[data-ui^="dive/surface/"]').click();step(45);check(sheet.dataset.open==='dive','returned');
  closePanel();dispatch('pier');check(sheet.clientWidth<500,'restore journal');
  closePanel();cancel()
 });
 if(!await ev(()=>!!pierMods.starlit))return;
 await ev(()=>{landAt('bed');beginRest('bed');step(12);dispatch('isle/dream')});
 for(const [width,height]of sizes){
  await page.setViewportSize({width,height});
  await ev(async()=>{
   document.body.classList.toggle('rail',innerWidth!==1024);
   for(let i=0;i<3;i++){
    sheet.querySelector('[data-ui^="starlit/place/'+i+'/"]').click();
    await sheet.querySelector('.lunaWindow img').decode();wideCheck('.lunaWindow')
   }
  });
  console.log('night',await ev(()=>wideCheck('.lunaWindow')));
  if(width===800||width===1280)await shot('pcdream'+width)
 }
 await page.locator('.lunaTouch').nth(1).click();await page.locator('[data-ui^="starlit/pick/1/"]').click();
 await ev(()=>{check(S.isle.nights[0].ink[2][1]===1,'real click');pressUi('isle/wake');step(24);check(sheet.hidden&&!resting,'wake')})
}
bay(widescreen,{viewport:{width:1280,height:790},isMobile:false,hasTouch:false}).then(()=>console.log('PASS scene width, aspect, contrast and journal restore')).catch(e=>{console.error(e);process.exitCode=1})
