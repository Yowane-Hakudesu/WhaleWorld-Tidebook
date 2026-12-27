const {chromium}=require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.earlyLoads=0;
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
    const result=draw.apply(this,args);
    if(this.canvas.id==='portrait')window.portraitDrawn=true;
    return result
   };
   const ImageClass=window.Image;
   window.Image=class extends ImageClass{
    constructor(...args){
     super(...args);
     this.addEventListener('load',()=>{if(typeof window.drawReaction==='undefined')window.earlyLoads++})
    }
   }
  });
  await page.route('**/firstaid.js',async route=>{
   await new Promise(resolve=>setTimeout(resolve,1400));await route.continue()
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,'../game/index.html')).href);
  await page.waitForFunction(()=>castReady&&window.portraitDrawn);
  assert.ok(await page.evaluate(()=>window.earlyLoads>0));
  assert.deepEqual(errors,[]);
  console.log('PASS early image events, delayed pose script and portrait');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
