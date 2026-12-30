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
  const result=await ev(`(async()=>{
   await Promise.all(Object.keys(guestFrames).map(k=>guestAtlas(k).decode()));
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
   const borders=new Map(),minsAtRain=[1,1],minsAtAll=[1,1];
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
    const [a,b,w,h]=rec,[cx,cy,reach=0]=root;let right=0,bottom=0;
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
       x+=reach;const px=Math.floor(w/2+cx*h/1000+x*co-y*si),py=Math.floor(h-cy*h/1000+x*si+y*co);
       return px>=0&&px<w&&py>=0&&py<h&&body[4*(py*w+px)+3]>=128
      }).length;
      mins[j]=Math.min(mins[j],1-hidden/points.length)
     })
    }
    for(let j=0;j<2;j++){
     minsAtAll[j]=Math.min(minsAtAll[j],mins[j]);
     if(pose===21)minsAtRain[j]=Math.min(minsAtRain[j],mins[j])
    }
    check(mins.every(v=>v>.96),'occluded lobe '+name+' '+mins);
    // Each side is mirrored about the character axis, including the zoom view.
    const fits=(center,width,height,label)=>{
     check(center-height*w/(h*2)>0&&center+height*right<width-1&&bottom*height<6,'cropped '+label+' '+name)
    };
    if(/^[0-9]/.test(name)){
     fits(85,192,pose===15?83:pose===13?101:131,'wardrobe');
     fits(201,440,pose===15?190:pose===13?228:300,'zoom');
     fits(59,140,114*guestPortraitScale(pose),'portrait')
    }else if(name.startsWith('rain')){
     fits(59,140,114/1.51,'rain portrait')
    }else if(name.startsWith('orig')){
     fits(90,200,pose===15?92:140,'street album');
     if(pose===0||pose===10)fits(59,140,114,'street portrait')
    }else if(name.startsWith('surf')){
     fits(87,200,pose===13?105:132,'water album');fits(62,140,78,'water portrait')
    }else if(name.startsWith('moment'))fits(59,140,114,'reaction portrait');
    else{fits(89,200,136,'arrival album');fits(64,140,114,'arrival portrait')}
   }
   const surfaces=Array.from({length:2},()=>{const canvas=document.createElement('canvas');canvas.width=360;canvas.height=250;return canvas.getContext('2d',{willReadFrequently:true})});
   const [body,fin]=surfaces;
   const cases=[];
   const add=(name,img,rec,pose,root)=>{
    inspectTip(name,img,rec,pose,root);
    const [a,b,w,h]=rec;
    const r=Math.min(210/h,272/w);
    body.clearRect(0,0,360,250);body.drawImage(img,a,b,w,h,150-r*w/2,220-r*h,r*w,r*h);
    const data=body.getImageData(0,0,360,250).data;
    let min=1,max=0,visible=1;
    for(let i=0;i<6;i++){
     fin.clearRect(0,0,360,250);fin.save();fin.translate(150,220);fin.scale(r,r);travelerFin(fin,w,h,pose,Math.PI*2*i/6/1.9,root);fin.restore();
     const layer=fin.getImageData(0,0,360,250).data;
     let total=0,overlap=0;
     for(let j=3;j<layer.length;j+=4){
      if(layer[j]<128)continue;
      total++;if(data[j]>128)overlap++;
     }
     check(total>50,'missing fin '+name);
     min=Math.min(min,overlap/total);max=Math.max(max,overlap/total);visible=Math.min(visible,(total-overlap)/total)
    }
    cases.push({name,min:+min.toFixed(3),max:+max.toFixed(3),visible:+visible.toFixed(3)})
   };
   for(let i=0;i<18;i++)for(let j=0;j<(i<4?24:16);j++){
    if(j===21)continue;const k=guestLayer(i,j);
    add(i+'_'+j,guestAtlas(k),guestFrames[k][i>=16?j:4*(i%4)+(j%4)],j,finRoots[k][i>=16?j:4*(i%4)+(j%4)])
   }
   for(let i=0;i<12;i++)add('orig'+i,pilgrimArt,pilgrimFrames[i],[0,1,8,10,5,15][i%6],finRoots.pilgrims[i]);
   for(let i=0;i<8;i++)add('moment'+i,momentSheet,momentBoxes[i],4+i%4,finRoots.moments[i]);
   for(let i=0;i<6;i++)add('surf'+i,surfArt,surfFrames[i],12+i%3,finRoots.surf[i]);
   if(guestFrames.roadsteps)for(let i=0;i<16;i++)if(i%8!==4)add('street'+i,guestAtlas('roadsteps'),guestFrames.roadsteps[i],roadPhases[i%8],finRoots.roadsteps[i]);
   for(let i=0;i<6;i++)add('rain'+i,guestAtlas('rainwalk'),guestFrames.rainwalk[i],21,finRoots.rainwalk[i]);
   window.finReport={sample:lobes.map(p=>p.length),lost,minsAtRain,minsAtAll};
   return cases
  })()`);
  assert.equal(result.length,362);
  const min=Math.min(...result.map(x=>x.min)),visible=Math.min(...result.map(x=>x.visible));
  for(const test of result){
   assert.ok(test.min>.1,'root disconnected in '+test.name);
   assert.ok(test.visible>.34,'fin occluded in '+test.name)
  }
  await ev(`(async()=>{
   await guestAtlas('raincanopy').decode();
   const el=document.createElement('canvas'),c=el.getContext('2d',{willReadFrequently:true});el.width=402;el.height=455;
   const draw=c.drawImage.bind(c);let fins=0,cover=0,rain=0;
   c.drawImage=function(img,...args){if([...intactFlukes.values()].some(r=>r.fin===img))fins++;
    if(img===guestAtlas('raincanopy'))cover++;
    if(img===guestAtlas('rainwalk'))rain++;
    return draw(img,...args)};
   for(const flip of [false,true]){
    for(let i=0;i<6;i++){
     c.clearRect(0,0,402,455);cover=fins=rain=0;
     if(i<4)guestPose(c,i,21,201,443,428,flip,3);else streetSprite(c,i-4,4,201,443,428,flip,3);
     check(fins===1&&cover===1&&rain===1,'one fin, one hand and one canopy');
     const pix=c.getImageData(0,0,402,455).data;
     const line=y=>{const xs=[];for(let x=0;x<402;x++)if(pix[4*(402*y+x)+3]>128)xs.push(x);return xs};
     const rim=[],head=[];
     for(let y=5;y<126;y++)rim.push(...line(y));
     for(let y=161;y<243;y++)head.push(...line(y));
     check(Math.min(...rim)<Math.min(...head)-16&&Math.max(...rim)>Math.max(...head)+12,'roof width, hat and direction '+i);
     check(Math.abs((Math.min(...rim)+Math.max(...rim))/2-201)<16,'canopy off center');
     let gap=0;for(let y=128;y<160;y++)gap=line(y).length<12&&line(y).length>=4?gap+1:0;check(gap>=16,'only pole between hat and dome '+i+' gap='+gap);
    }
    for(let i=0;i<18;i++)for(let j=0;j<(i<4?24:16);j++){
     fins=0;check(guestPose(c,i,j,201,401,239,flip,i)&&fins===1,'guest tail '+i+' '+j)
    }
    for(let i=0;i<16;i++){fins=0;streetSprite(c,i>>3,i%8,201,401,245,flip);check(fins===1,'street tail '+i)}
    for(let i=0;i<12;i++){fins=0;pilgrimSprite(c,i,201,401,243,flip);check(fins===1,'legacy tail '+i)}
    for(let i=0;i<16;i++){fins=0;momentFrame(c,i,201,401,243,flip);check(fins===(i<8?1:0),'reaction boundaries '+i)}
    for(let i=0;i<6;i++){fins=0;surfFrame(c,i,201,401,243,flip);check(fins===1,'water tail '+i)}
   }
  })()`);
  console.log('Fluke, all traveler looks, both lobes at nine positions',await ev('window.finReport'));
  console.log('PASS |',result.length,'traveler sprites × 6 swing angles, both orientations. Min overlap',min,'min visible',visible,'six separate parasols centered above hats.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
