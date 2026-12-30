// Screenshots are opt-in and use an isolated game origin. No live requests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.WHALE_GAME_DIR||path.join(__dirname,'../game')),out=process.env.WHALE_LIVING_SHOTS;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   let seed=741;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   window.utc=Number(sessionStorage.time)||+new Date(2026,11,28,9,4);Date.now=()=>utc;
  });
  await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   return u.origin==='https://whale.invalid'?r.fulfill({path:path.join(dir,path.basename(u.pathname))}):r.abort()
  });
  await page.goto('https://whale.invalid/index.html');
  const ev=s=>page.evaluate(s),shot=async name=>{if(!out)return;await ev('measureControls();render()');await page.screenshot({path:path.join(out,name+'.png')})};
  const prepare=()=>page.evaluate(async()=>{
   $('boarding')?.remove();cancel();closePanel();dispatch('sky/0');
   window.step=(n=1)=>{for(let i=0;i<n;i++){now+=100;utc+=100;update(.1)}};
   window.check=(ok,reason)=>{if(!ok)throw Error(reason+' '+JSON.stringify([map.id,hero.face,action,locationName(),sheet.dataset.open,$('hint').textContent]))};
   window.waitFor=(f,msg='run',n=1800)=>{let i=0;while(!f()&&i++<n)step();check(f(),msg)};
   window.persist=()=>{sessionStorage.time=utc;save()};
   window.hit=k=>{const b=sheet.querySelector('[data-ui="'+k+'"]');check(b,'missing '+k);b.click()};
   window.readyLife=async()=>{await Promise.all([...Object.values(textures),...lifeAtlas.values()].map(i=>(i.img||i).decode()));paintLivingCards();render()};
   S.nextInvite=S.travel.next=utc+86400000;S.fullUntil=utc+3*86400000;
   nextChat=nextPair=nextStroll=1e9;
   for(const o of walkers)o.nextWalk=1e9;
   await readyLife()
  });
  await prepare();
  for(const w of [320,360,390,432]){
   await page.setViewportSize({width:w,height:Math.round(w*2.2)});
   await page.evaluate(async()=>{
    resize();dispatch('tasks');hit('living');await readyLife();
    check(sheet.dataset.open==='living','home');
    check(sheet.scrollWidth<=sheet.clientWidth+1,'overflow at hub '+innerWidth)
   });
   if(w===320||w===390)await shot('living-'+w);
   await ev("hit('living/poses');readyLife()");
   await ev("check(sheet.scrollWidth<=sheet.clientWidth+1,'gallery overflow');check(sheet.querySelectorAll('[data-living]').length===48,'pose count')");
   if(w===360)await shot('book-360');
   await ev("closePanel();dispatch('people');hit('living');hit('living/walk');readyLife()");
   await ev("check(sheet.scrollWidth<=sheet.clientWidth+1,'walk overflow '+innerWidth);closePanel()");
  }
  await page.setViewportSize({width:390,height:844});
  await ev("resize();livingGallery(0);readyLife()");
  const plans=await page.evaluate(()=>livingScenes);
  const metrics=await page.evaluate(()=>{
   let cells=0,zooms=0,flips=0;
   const bodyCounts=new Set(),result=[];
   const old=CanvasRenderingContext2D.prototype.drawImage;
   let frames=[],tails=0;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(this.canvas.matches('[data-living]')){
     if(img instanceof HTMLImageElement)frames.push([this.canvas.dataset.living,img.src.split('/').at(-1),...args.slice(0,4)]);
     else if(img instanceof HTMLCanvasElement&&[...intactFlukes.values()].some(r=>r.fin===img))tails++;
    }
    return old.call(this,img,...args)
   };
   function verify(el,d,n,flip=false){
    const {name,key,i}=livingScenes[n],dest=[name,key+'.png',...livingRects[key][4*d+i].slice(0,4)],img=frames.shift();
    check(el?.dataset.state==='ready'&&+el.dataset.dress===d&&el.dataset.living===name&&+el.dataset.flip===+flip,'pose attributes '+d+' '+n);
    check(JSON.stringify(dest)===JSON.stringify(img),'wrong body layer '+dest+' '+img);
    const {width:w,height:h}=el,buf=el.getContext('2d').getImageData(0,0,w,h).data;
    const a=(x,y)=>buf[(y*w+x)*4+3];
    for(let j=0;j<h;j++)check(a(0,j)<40&&a(w-1,j)<40,'left/right crop '+name+' '+d);
    for(let j=0;j<w;j++)check(a(j,0)<40&&a(j,h-1)<40,'top/bottom crop '+name+' '+d);
    return img.join(':')
   }
   try{
    const dressBefore=S.isle.closet;
    for(let d=0;d<4;d++){
     tails=0;frames=[];
     livingGallery(d);const cards=[...sheet.querySelectorAll('[data-living]')];
     check(tails===48&&frames.length===48,'one whole tail per cell '+tails);
     cards.forEach((el,n)=>{bodyCounts.add(verify(el,d,n));cells++});
     for(let n=0;n<48;n++){
      tails=0;frames=[];studyLife(d,n,false);
      check(tails===1,'one tail');verify($('lifeStudy'),d,n);zooms++;
      tails=0;frames=[];hit('living/look/'+d+'-'+n+'-1');
      check(tails===1,'one mirrored tail');verify($('lifeStudy'),d,n,true);flips++
     }
    }
    check(S.isle.closet===dressBefore,'preview changed wardrobe');
    return {cells,zooms,flips,unique:bodyCounts.size}
   }finally{CanvasRenderingContext2D.prototype.drawImage=old}
  });
  assert.deepEqual(metrics,{cells:192,zooms:192,flips:192,unique:192});
  console.log('PASS actual image layers',JSON.stringify(metrics));
  if(out){
   for(const d of [0,1,2,3]){
    const image=await page.evaluate(d=>{
     const c=document.createElement('canvas'),ctx=c.getContext('2d');
     c.width=1080;c.height=60+Math.ceil(livingScenes.length/6)*171;
     ctx.fillStyle='#f6f0dd';ctx.fillRect(0,0,c.width,c.height);
     ctx.fillStyle='#204961';ctx.font='bold 25px "Microsoft YaHei",sans-serif';
     ctx.fillText('溟月 · '+fabrics[d][1],18,36);
     ctx.font='bold 18px "Microsoft YaHei",sans-serif';ctx.textAlign='right';
     ctx.fillText('她的生活　 /　'+(d+1)+'　',1068,34);
     ctx.textAlign='center';
     livingScenes.forEach(({name,label},i)=>{
      const x=(i%6)*180,y=Math.floor(i/6)*171+51;
      ctx.fillStyle=['#e1f3ed','#f8e5c2','#f8e5c2','#dbe8f4','#dbe8f4','#e1f3ed'][Math.floor(i/6)%6];
      ctx.beginPath();ctx.roundRect(x+5,y,170,164,12);ctx.fill();
      livingSprite(ctx,name,d,x+80,y+132,125);
      ctx.fillStyle='#17445a';ctx.fillText(label,x+90,y+154);
     });
     return c.toDataURL()
    },d);
    fs.writeFileSync(path.join(out,'poses-'+d+'.png'),Buffer.from(image.split(',')[1],'base64'))
   }
  }
  await ev("livingGallery(0);sheet.scrollTop=sheet.scrollHeight;hit('living/look/0-35');hit('living/back/0');check(sheet.scrollTop>40,'lost scroll');studyLife(2,25,false);render()");
  await shot('bag-study');await ev("closePanel();livingPanel();hit('living/walk');readyLife()");await shot('walk');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
