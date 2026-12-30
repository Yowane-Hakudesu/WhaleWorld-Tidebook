// Shared headless fixture. Only serves the selected local game tree.
const {chromium}=require('playwright-core'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const game=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game')),out=process.env.WHALE_BAY_SHOTS;
module.exports=async(test,options={})=>{
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,...options});
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
  page.setDefaultTimeout(16000);
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.utc=+sessionStorage.testTime||+new Date(2026,11,29,10,4);
   Date.now=()=>utc;let n=52;Math.random=()=>((n=n*16807%2147483647)/2147483647)
  });
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='https://whale.invalid'||!/^\/[a-z0-9]+\.(js|css|png|html)$/.test(url.pathname))return route.abort();
   return route.fulfill({path:path.join(game,path.basename(url.pathname))})
  });
  const ev=(code,args)=>page.evaluate(code,args);
  const prepare=()=>ev(()=>{
   $('boarding')?.remove();
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.landAt=(id)=>{
    cancel();closePanel();const o=places[id];map=maps[o.map];
    hero.x=o.gx;hero.y=o.gy;follow();step()
   };
   window.check=(ok,msg='test failed')=>{if(!ok)throw Error(msg+' '+JSON.stringify([map.id,hero.x,hero.y,action,sheet.dataset.open,$('hint').textContent,sheet.innerText.slice(0,124)]))};
   window.pressUi=a=>{const node=Array.from(document.querySelectorAll('[data-ui]')).find(n=>n.dataset.ui===a&&!n.disabled);check(!!node,'button '+a);node.click()};
   window.walkAll=(n=3500)=>{for(let i=0;i<n&&walking;i++)step();check(!walking,'route did not end')};
   window.widthOK=()=>check(sheet.scrollWidth<=sheet.clientWidth+1,'overflow '+sheet.scrollWidth+' / '+sheet.clientWidth);
   render()
  });
  await page.goto('https://whale.invalid/index.html');await prepare();
  const reload=async()=>{await ev('save();sessionStorage.testTime=utc');await page.reload();await prepare()};
  const shot=async name=>{if(!out)return;fs.mkdirSync(out,{recursive:true});await ev('measureControls();render()');await page.screenshot({path:path.join(out,name+'.png')})};
  await test({ev,shot,reload,page,assert,errors});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
};
