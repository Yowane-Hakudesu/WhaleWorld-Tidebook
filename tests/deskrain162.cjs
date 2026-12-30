'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const fixture=require('./baytest.cjs'),out=process.env.WHALE_BAY_SHOTS;
const emit=async(ev,name)=>{if(!out)return;const src=await ev("board.toDataURL('image/png')");fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(src.slice(src.indexOf(',')+1),'base64'))};
const setup=async ev=>ev(async()=>{
 $('boarding')?.remove();cancel();dispatch('sky/2');closePanel();step(3);
 window.stage=(w,h)=>{const tile=document.createElement('canvas');tile.width=w;tile.height=h;return tile.getContext('2d',{willReadFrequently:true})};
 window.grid=(x,y,w,h,title,stamp='')=>{
  const top=62,c=stage(x*w,y*h+top);window.board=c.canvas;
  c.fillStyle='#0e364c';c.fillRect(0,0,x*w,y*h+top);c.fillStyle='#fff6de';c.font='bold 23px "Microsoft YaHei"';c.fillText(title,22,40);
  c.textAlign='right';c.font='16px "Microsoft YaHei"';c.fillStyle='#bdebe2';c.fillText(stamp,x*w-22,39);c.textAlign='left';
  return (i,label,draw,sub='')=>{
   const a=(i%x)*w,b=Math.floor(i/x)*h+top;
   c.save();c.translate(a+2,b+2);const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#b7d9e6');bg.addColorStop(1,'#f1fbe9');c.fillStyle=bg;c.fillRect(0,0,w-4,h-4);
   c.beginPath();c.rect(0,0,w-4,h-4);c.clip();draw(c,w/2,h-(sub?67:38),w,h);
   c.textAlign='center';c.font='bold 18px "Microsoft YaHei"';c.fillStyle='#143b54';c.fillText(label,w/2,h-(sub?38:14));
   c.font='15px "Microsoft YaHei"';if(sub)c.fillText(sub,w/2,h-13);c.restore()
  }
 };
 window.alpha=(c,t=96)=>{
  const {width:w,height:h}=c.canvas,s=c.getImageData(0,0,w,h).data;
  const mask=new Uint8Array(w*h),left=new Int16Array(h).fill(w),right=new Int16Array(h).fill(-1);
  let x0=w,x1=-1,y0=h,y1=-1,n=0;
  for(let i=0;i<w*h;i++)if(s[i*4+3]>=t){
   const x=i%w,y=Math.floor(i/w);mask[i]=1;n++;left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  return {w,h,x0,x1,y0,y1,left,right,n,mask}
 };
 await Promise.all([art('mini'),guestAtlas('raincanopy'),guestAtlas('rainwalk'),guestAtlas('rainpass'),guestAtlas('rainstill'),guestAtlas('rainother'),guestAtlas('roadsteps'),art('raincoat'),blinkArt].map(i=>i.decode()))
});
async function desktop({ev,page,assert,reload}){
 await page.addInitScript(()=>{
  const config={displays:[],mode:'pet',scene:'off',delivery:'none',paused:false};
  window.Harbor={load:()=>localStorage.getItem('whale.town1'),save:v=>localStorage.setItem('whale.town1',v),motion(){},notificationsOn:()=>false,hasAI:()=>false};
  window.whalePC={on(){},command(){},notice(){},buddy:{
   command:async()=>config,
   on(fn){window.takeBuddy=fn},frame(n,data){window.sampleBuddy=data},bite(){}
  }}
 });
 await reload();await setup(ev);
 await ev(async()=>{
  await Promise.all([...livingBooks.map(([key])=>livingImage(key)),...['feelings','firstaid','bedwear','rest'].map(k=>art(k))].map(i=>i.decode()));
  window.indexBuddy=0;
  window.testFigure=(mode,pose,phase=0,right=false)=>{
   takeBuddy({type:'state',value:{displays:[],mode,scene:'off',paused:false}});
   window.sampleBuddy=null;
   const before=condition;
   if(pose==='worry')condition='hurt';
   try{takeBuddy({type:'sample',prime:true,mode,pose,phase,right,scene:'off',ticket:++indexBuddy})}
   finally{condition=before}
   const v=sampleBuddy;
   check(v&&v.figure?.length===264*228*4,'invalid desk pixels '+mode+' '+pose);
   const c=stage(264,228);c.putImageData(new ImageData(new Uint8ClampedArray(v.figure.buffer),264,228),0,0);
   return {v,c}
  };
  let poles=0;
  const paint=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(img,...rest){
   if(img.src&&/rain(?:walk|pass|still|other|canopy)\.png$/.test(img.src))poles++;
   return paint.call(this,img,...rest)
  };
  window.poleCount=()=>poles
 });
 for(const mode of ['pet','cabin']){
  const report=await ev(mode=>{
   const list=['idle','sit','yawn','smile','read','cake','fold','wipe','sleep','worry','wave','nap','watch','rain'];
   S.isle.closet='auto';check(dressIndex()===1&&wetSky(),'not wearing coat');
   const add=grid(5,5,218,227,'溟月 · '+(mode==='pet'?'桌宠':'小屋')+'雨衣','桌边真实画布 · '+mode);
   const frames=[],clipped=[];
   let n=0;
   const grab=(pose,i=0,right=false)=>{
    const {v,c}=testFigure(mode,pose,i,right),b=alpha(c);
    const tag=pose==='walk'?pose+' '+(right?'右':'左')+' '+(i+1):pose;
    check(v.pose===(pose==='watch'?'rain':pose),'wrong pose '+tag+' '+v.pose);
    check(b.n>5000,'empty '+tag);if(b.x0<=0||b.x1>=263||b.y0<=0||b.y1>=227)clipped.push([tag,b.x0,b.x1,b.y0,b.y1]);
    add(n++,tag,(g,x,y)=>g.drawImage(c.canvas,x-106,y-181,212,183));
    frames.push(v.pose)
   };
   for(const right of [false,true])for(let i=0;i<4;i++){now=2222+i*168;grab('walk',i,right)}
   for(const p of list)grab(p);
   now=4620;grab('read');now=3890;grab('idle');now=3550;grab('sit');
   for(const k of ['2','4','7']){dispatch('sky/'+k);closePanel();step(2);check(dressIndex()===1,'auto coat '+k);
    for(const p of list)testFigure(mode,p);
   }
   S.isle.closet='1';dispatch('sky/0');closePanel();step();check(dressIndex()===1,'manually worn coat');
   for(const p of list)testFigure(mode,p);
   dispatch('sky/2');closePanel();step(3);check(poleCount()===0,'umbrella in desk mode');
   return {mode,frames,clipped}
  },mode);
  assert.deepEqual(report.clipped,[]);console.log('desktop',JSON.stringify(report));await emit(ev,'rain-'+mode);
 }
 const child=await page.context().browser().newPage(),errors=[];child.on('pageerror',e=>errors.push(e.message));
 try{
  await child.addInitScript(()=>{window.whaleBuddy={command(){},on(f){window.postVisual=f}}});
  await child.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='https://desk.invalid'||!/^\/(?:desk\.(?:js|css)|index\.html|cabincut\.png|seaglass\.png)$/.test(u.pathname))return route.abort();
   return route.fulfill({path:path.resolve(process.env.WHALE_DESK_DIR||path.join(__dirname,'../pc/companion'),path.basename(u.pathname))})
  });
  await child.goto('https://desk.invalid/index.html');
  for(const mode of ['pet','cabin']){
   await child.setViewportSize(mode==='pet'?{width:264,height:228}:{width:600,height:400});
   const bytes=await ev(mode=>{
    const v=testFigure(mode,mode==='pet'?'walk':'watch',1,true).v;
    const chunks=[];for(let i=0;i<v.figure.length;i+=8192)chunks.push(String.fromCharCode(...v.figure.subarray(i,i+8192)));
    return {file:btoa(chunks.join('')),night:v.night,sky:v.sky,pose:v.pose}
   },mode);
   await child.evaluate(({mode,bytes})=>{
    postVisual({type:'options',role:'figure',mode,paused:false,scene:'off',expanded:false});
    postVisual({type:'frame',pose:bytes.pose,sky:bytes.sky,night:bytes.night,pixels:Uint8Array.from(atob(bytes.file),c=>c.charCodeAt(0))})
   },{mode,bytes});
   await child.waitForFunction(mode=>{
    const cv=document.getElementById(mode==='pet'?'look':'room');
    return cv.offsetWidth&&cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.filter((x,i)=>i%4===3&&x>180).length>10000
   },mode,{polling:75});
   if(out)await child.screenshot({path:path.join(out,'desk-'+mode+'.png'),omitBackground:true})
  }
  assert.deepEqual(errors,[]);
 }finally{await child.close()}
 console.log('PASS real pet and cabin pixels across rain, thunderstorm, dark tide and manually selected coat')
}
fixture(desktop,{viewport:{width:1280,height:800},isMobile:false,hasTouch:false}).catch(e=>{console.error(e);process.exitCode=1});
