const {chromium}=require('playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Hold the later script until a genuine early image event, even when
  // parallel launches make the preload scanner run far ahead of the parser.
  let release;
  const firstImage=new Promise(resolve=>{release=resolve});
  await page.exposeFunction('onEarlyImage',()=>release());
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
     this.addEventListener('load',()=>{if(typeof window.drawReaction==='undefined'&&++window.earlyLoads===1)window.onEarlyImage()})
    }
   }
  });
  await page.route('**/firstaid.js',async route=>{
   let deadline;
   try{await Promise.race([firstImage,new Promise(resolve=>{deadline=setTimeout(resolve,12000)})])}
   finally{clearTimeout(deadline)}
   await route.continue()
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,'../game/index.html')).href);
  await page.waitForFunction(()=>castReady&&window.portraitDrawn);
  assert.ok(await page.evaluate(()=>window.earlyLoads>0));
  assert.deepEqual(errors,[]);
  console.log('PASS early image events, delayed pose script and portrait');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
