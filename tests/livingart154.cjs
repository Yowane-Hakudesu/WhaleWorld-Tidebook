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
  const stats=await page.evaluate(async()=>{
   await Promise.all(Object.keys(livingRects).map(k=>livingImage(k).decode()));
   // A connected tail can still have a sliced-off lobe. Compare the full upper
   // outline with Mingyue's unobstructed third running frame, including the notch.
   const rig=guestFinRig(),[sx,sy,sw,sh]=spriteRects.mini[10];
   const tail=rig.fin.getContext('2d').getImageData(0,0,100,72).data;
   const test=document.createElement('canvas'),t=test.getContext('2d',{willReadFrequently:true});
   test.width=100;test.height=72;t.drawImage(art('mini'),sx+sw-110,sy+sh-112,100,72,0,0,100,72);
   const ref=t.getImageData(0,0,100,72).data;
   const lobes=[[],[]];
   let lost=0;
   for(let y=1;y<=25;y++)for(let x=Math.max(43,50-y);x<=94;x++){
    const k=4*(100*y+x)+3;
    if(ref[k]<150)continue;
    lobes[+(x>=67)].push([x+.5-rig.x,y+.5-rig.y]);
    if(tail[k]<ref[k]-30)lost++
   }
   const tip=(x,y)=>tail[4*(100*y+x)+3];
   const notch=tip(51,3)>200&&tip(86,7)>200&&tip(69,9)<12&&tip(66,19)>200;
   check(lobes.every(points=>points.length>=400)&&lost===0&&notch,'whole original whale fluke');
   const borders=new Map();
   function finBounds(ext){
    if(borders.has(ext))return borders.get(ext);
    const r=guestFinRig(ext),c=r.fin.getContext('2d'),{width:w,height:h}=r.fin;
    const mask=c.getImageData(0,0,w,h).data,outline=[];
    for(const lobe of lobes)for(const [x,y] of lobe){
     const i=Math.floor(y+rig.y),j=Math.floor(x+rig.x);
     check(mask[4*(w*i+ext+j)+3]>=ref[4*(100*i+j)+3]-30,'fluke cut by extended stem '+ext)
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const k=4*(y*w+x)+3;
     if(mask[k]>=128&&(mask[k+4]<128||mask[k-4]<128||mask[k+4*w]<128||mask[k-4*w]<128))outline.push([x+.5-r.x,y+.5-r.y])
    }
    borders.set(ext,outline);return outline
   }
   function inspectTip(name,img,rec,pose,root){
    const mins=[1,1];
    const [a,b,w,h,axis]=rec,[cx,cy,reach=0]=root;let right=0,bottom=0;
    test.width=w;test.height=h;t.drawImage(img,a,b,w,h,0,0,w,h);
    const body=t.getImageData(0,0,w,h).data;
    for(const beat of [-1,-.75,-.5,-.25,0,.25,.5,.75,1]){
     const [size,rest,swing]=finSwing(pose),angle=rest+beat*swing;
     const co=Math.cos(angle)*size*h/rig.h,si=Math.sin(angle)*size*h/rig.h;
     for(const [x,y] of finBounds(reach)){
      right=Math.max(right,cx/1000+(x*co-y*si)/h);bottom=Math.max(bottom,-cy/1000+(x*si+y*co)/h)
     }
     lobes.forEach((points,j)=>{
      const hidden=points.filter(([x,y])=>{
       x+=reach;const px=Math.floor(axis+cx*h/1000+x*co-y*si),py=Math.floor(h-cy*h/1000+x*si+y*co);
       return px>=0&&px<w&&py>=0&&py<h&&body[4*(py*w+px)+3]>=128
      }).length;
      mins[j]=Math.min(mins[j],1-hidden/points.length)
     })
    }

    return {name,mins,right,bottom,left:axis/h}
   }
   function inspectOverlap(img,rec,root){
    const [a,b,w,h,axis]=rec,ratio=190/h;
    const layer=()=>{const c=document.createElement('canvas');c.width=315;c.height=215;return c.getContext('2d',{willReadFrequently:true})};
    const body=layer(),fin=layer();
    body.drawImage(img,a,b,w,h,137-axis*ratio,197-h*ratio,w*ratio,h*ratio);
    const bd=body.getImageData(0,0,315,215).data;
    let low=1,high=0;
    for(const beat of [-1,-.5,0,.5,1]){
     now=400*Math.asin(beat);
     fin.clearRect(0,0,315,215);fin.save();fin.translate(137,197);fin.scale(ratio,ratio);travelerFin(fin,w,h,0,0,root);fin.restore();
     const mask=fin.getImageData(0,0,315,215).data;
     let n=0,o=0;for(let i=3;i<mask.length;i+=4)if(mask[i]>127){n++;if(bd[i]>127)o++}
     check(n>100,'missing tail');low=Math.min(low,o/n);high=Math.max(high,o/n)
    }
    return [low,high]
   }
   const time=now,all=[];
   for(let f=0;f<4;f++){
    for(const {key,i,name} of livingScenes){
     const n=4*f+i,img=livingImage(key),rec=livingRects[key][n],root=livingRoots[key][n];
     const stats=inspectTip(name+f,img,rec,0,root);stats.n=n;stats.key=key;
     [stats.low,stats.high]=inspectOverlap(img,rec,root);all.push(stats)
    }
   }
   now=time;
   return all
  });
  assert.equal(stats.length,192);
  for(const x of stats){
   assert(x.low>=.14&&x.high<.49,'bad root '+x.name);
   assert(Math.min(...x.mins)>.98,'covered tip '+x.name);
   assert(x.left<.61&&x.right<.78&&x.bottom<.03,'out of bounds '+x.name)
  }
  console.log('PASS 192 full fins, 9 angles, 5 attachment checks. Minimum lobe visibility',Math.min(...stats.flatMap(x=>x.mins)));
  await page.evaluate(async()=>{
   let imageCalls=[],tails=0;const original=CanvasRenderingContext2D.prototype.drawImage;
   const base=document.createElement('canvas'),c=base.getContext('2d');base.width=400;base.height=300;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(this===c){
     if(img instanceof HTMLImageElement)imageCalls.push(img.src.split('/').at(-1)+' '+args.slice(0,4).join(','));
     if(img instanceof HTMLCanvasElement&&[...intactFlukes.values()].some(f=>f.fin===img))tails++
    }
    return original.call(this,img,...args)
   };
   const old=ctx,oldOutfit=S.isle.closet;ctx=c;
   try{
    for(let d=0;d<4;d++){
     S.isle.closet=String(d);
     for(const {key,i,name} of livingScenes){
      for(const mirror of [false,true]){
       const rect=livingRects[key][4*d+i],target=key+'.png '+rect.slice(0,4).join(',');
       imageCalls=[];tails=0;
       livingSprite(c,name,d,190,260,210,mirror);
       check(imageCalls.length===1&&imageCalls[0]===target&&tails===1,'mirror '+name+d);
       livingMoment={name,until:now+3000};imageCalls=[];tails=0;
       actor(180,100,'me','front');check(imageCalls.includes(target)&&tails===1,'in map '+name+d);
       imageCalls=[];tails=0;check(paintLivingBust(c)&&imageCalls.includes(target)&&tails===1,'portrait '+name+d);
       prefs.model='pixel';imageCalls=[];tails=0;actor(180,100,'me','front');check(!tails&&!imageCalls.length,'unexpected HD layer in pixels '+name+d);
       prefs.model='hd'
      }
     }
    }
   }finally{CanvasRenderingContext2D.prototype.drawImage=original;ctx=old;S.isle.closet=oldOutfit;livingMoment=null}
  });
  console.log('PASS mirrors, in-map actor, matching bust and pixel fallback in 4 outfits');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
