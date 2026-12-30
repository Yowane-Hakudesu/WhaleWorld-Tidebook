// Edge mobile regression with the same virtual origin and file-name gate as Android.
// Override WHALE_GAME_DIR to use extracted APK assets; WHALE_ANDROID_MAIN is its matching Java file.
// WHALE_CLOSET_SHOTS optionally collects static 360 px previews. No network or player profile.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const game=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game'));
const java=fs.readFileSync(process.env.WHALE_ANDROID_MAIN||path.join(__dirname,'../android/Main.java'),'utf8');
const origin=java.match(/\bORIGIN\s*=\s*"([^"]+)"/)?.[1];
const pattern=java.match(/(?:\bASSET_FILE\s*=\s*(?:java\.util\.regex\.)?Pattern\.compile|\bf\.matches)\s*\(\s*("[^"]+")/);
assert.equal(origin,'https://whale.invalid/');
assert.ok(pattern,'Update the Android route fixture if its asset gate changes');
const allowed=new RegExp('^(?:'+JSON.parse(pattern[1])+')$');
const shots=process.env.WHALE_CLOSET_SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const denied=new Set(),seen=new Set(),errors=[];
 let release;
 const gate=new Promise(ok=>{release=ok});
 let delayed=false,fault=false,failures=0;
 try{
  const page=await browser.newPage({viewport:{width:360,height:792},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
   const url=route.request().url();
   if(!url.startsWith(origin))return route.abort();
   const file=url.slice(origin.length);
   const empty=()=>route.fulfill({contentType:'text/plain',body:'',headers:{'cache-control':'no-store'}});
   if(!allowed.test(file)){denied.add(file);return empty()}
   if(file==='tide1sea.png'){delayed=true;await gate}
   if(file==='tide2care.png'&&fault){failures++;return empty()}
   seen.add(file);
   return route.fulfill({path:path.join(game,file),headers:{'cache-control':'no-store'}})
  });
  await page.addInitScript(()=>{
   let seed=708;
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   Date.now=()=>+new Date(2026,11,28,7,57);
   // Observe the real draw calls for the current clear/paint pass. Don't load any art here.
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,clear=proto.clearRect;
   const frames=new WeakMap();
   const target=el=>el.id==='gesturePreview'||el.hasAttribute('data-gesture');
   proto.clearRect=function(...args){
    if(target(this.canvas))frames.set(this.canvas,[]);
    return clear.apply(this,args)
   };
   proto.drawImage=function(image,...args){
    const out=draw.call(this,image,...args),el=this.canvas;
    if(target(el)&&image instanceof HTMLImageElement){
     if(!frames.has(el))frames.set(el,[]);
     frames.get(el).push({file:image.src.split('/').pop(),rect:args.slice(0,4),right:this.getTransform().a<0})
    }
    return out
   };
   // Independent outfit and pose mapping. Comparing thumbnails to guestPose alone would
   // accept the same incorrect standing fallback in both places.
   window.inspectWardrobe=(el,look,n,right=false)=>{
    const group=Math.floor(look/4);
    const key=look>=16?(look===16?'foamstep':'marigold'):n===21?'rainwalk':n<4?['harborwear','workshop','workbench','coastwork'][group]:
     'tide'+group+['','care','trail','sea','errands','house'][Math.floor(n/4)];
    const i=look>=16?n:n===21?look:4*(look%4)+(n%4),expected=guestFrames[key][i],file=key+'.png';
    const framesNow=frames.get(el)||[],body=framesNow[0];
    const ok=body?.file===file&&body.right===right&&JSON.stringify(body.rect)===JSON.stringify(expected)
     &&framesNow.length===(n===21?2:1)&&(n!==21||framesNow[1].file==='raincanopy.png'&&framesNow[1].right===right);
    return {n,ok:!!ok,file,actual:body?.file,state:el.dataset.artState}
   };
   window.readGrid=look=>Array.from(document.querySelectorAll('.gestureGrid canvas'),(el,n)=>{
    const v=inspectWardrobe(el,look,n);
    if(+el.dataset.look!==look||+el.dataset.gesture!==n)v.ok=false;
    return v
   })
  });
  await page.goto(origin+'index.html');
  const id=await page.evaluate(()=>{
   $('boarding')?.remove();cancel();closePanel();
   S.isle.allowHelp=false;S.travel.next=clock()+86400000;
   newPilgrims(true);
   const v=S.travel.list.at(-1);
   if(!admit(v))throw Error('fixture admission failed');
   v.look=v.wear=1;
   return v.id
  });
  const tap=key=>page.locator('[data-ui="'+key+'"]').first().tap();
  const choose=i=>tap('lantern/closet/'+id+'-'+i);
  const zoom=(i,n)=>tap('lantern/pose/'+id+'-'+i+'-'+n);
  const shot=async name=>{
   if(shots)await page.screenshot({path:path.join(shots,'closet-'+name+'.png')})
  };
  await tap('tasks');await tap('isle/folk');await tap('isle/tenant/'+id);await tap('lantern/closet/'+id);
  const mismatches=[];
  let thumbs=0,large=0;
  for(const look of [1,0,13,4,8,2,3,5,6,7,9,10,11,12,14,15,16,17]){
   const count=look<4?24:16;
   if(look===8)fault=true;
   await choose(look);
   if((look===4||look===8)&&allowed.test('tide0care.png')){
    // Keep one swimming sheet in flight. Separately fail a care sheet until a manual retry.
    const n=look===4?13:6,state=look===4?'pending':'error';
    await page.waitForFunction(({look,n,state})=>readGrid(look)[n]?.state===state,{look,n,state});
    assert.equal(await page.evaluate(({look,n})=>readGrid(look)[n].actual,{look,n}),undefined,'wrong thumbnail while '+state);
    await zoom(look,n);
    await page.waitForFunction(state=>$('gesturePreview')?.dataset.artState===state,state);
    assert.equal(await page.evaluate(({look,n})=>inspectWardrobe($('gesturePreview'),look,n).actual,{look,n}),undefined,'wrong preview while '+state);
    if(state==='pending'){
     assert.equal(delayed,true);release()
    }else{
     assert.ok(failures>=2,'failed sheet should be retried on opening zoom');
     fault=false;await page.locator('#retryGesture').tap()
    }
    await page.waitForFunction(({look,n})=>{
     const el=$('gesturePreview');
     return el?.dataset.artState==='ready'&&inspectWardrobe(el,look,n).ok
    },{look,n});
    assert.equal(await page.locator('#retryGesture').isVisible(),false);
    await choose(look)
   }
   await page.waitForFunction(({look,count,legacy})=>{
    const grid=readGrid(look);
    return grid.length===count&&grid.every(v=>v.ok||legacy&&v.file.startsWith('tide')&&v.actual)
   },{look,count,legacy:!allowed.test('tide0care.png')});
   const grid=await page.evaluate(i=>readGrid(i),look);
   const bad=grid.filter(x=>!x.ok);
   if([0,1,13,16,17].includes(look)){
    await page.evaluate(()=>{
     const header=sheet.querySelector('.sheetHead'),grid=sheet.querySelector('.gestureGrid');
     sheet.scrollTop+=grid.getBoundingClientRect().top-header.getBoundingClientRect().bottom-8
    });
    await shot(look)
   }
   if(bad.length){
    mismatches.push({look,wrong:bad.length,first:bad[0]});continue
   }
   thumbs+=count;
   // Open the actual zoom button and turn the character with touch.
   const n=look===1?19:look===0?15:look===13?6:4;
   await zoom(look,n);
   await page.waitForFunction(({look,n})=>{
    const el=$('gesturePreview');
    return el&&inspectWardrobe(el,look,n).ok
   },{look,n});
   if([0,1,13,16,17].includes(look))await shot('zoom-'+look);
   await tap('lantern/turn/'+id);
   assert.equal(await page.evaluate(({look,n})=>inspectWardrobe($('gesturePreview'),look,n,true).ok,{look,n}),true,'turn '+look);
   await choose(look);
   // Follow next/previous controls for the whole outfit, including wraparound.
   const checks=await page.evaluate(({id,look,count})=>{
    const wrong=[];
    for(let n=0;n<=count;n++){
     const slot=n%count;
     sheet.querySelector('[data-ui="lantern/pose/'+id+'-'+look+'-'+slot+'"]').click();
     const el=$('gesturePreview');
     if(!el||+el.dataset.design!==look||+el.dataset.slot!==slot||!inspectWardrobe(el,look,slot).ok)wrong.push(slot)
    }
    return wrong
   },{id,look,count});
   assert.deepEqual(checks,[],'zoom crop mismatch in outfit '+look);
   large+=count;
   await choose(look)
  }
  if(mismatches.length){
   console.log('Blocked',Array.from(denied).sort());
   console.log('Wrong per outfit',mismatches.map(m=>m.look+'='+m.wrong).join(', '),mismatches[0].first)
  }
  assert.equal(mismatches.reduce((a,m)=>a+m.wrong,0),0,'wrong wardrobe thumbnails');
  assert.equal(thumbs,320);assert.equal(large,320);
  assert.equal(Array.from(seen).filter(k=>/^tide[0-3].*\.png$/.test(k)).length,14);
  assert.deepEqual(Array.from(denied),[]);assert.deepEqual(errors,[]);
  console.log('PASS Android file gate and mobile wardrobe. 18 outfits, 320 thumbnails and 320 zoom crops, 18 turns, delayed load and retry.')
 }finally{release();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

