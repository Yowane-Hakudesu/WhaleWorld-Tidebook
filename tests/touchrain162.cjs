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
async function touch({ev,page,shot}){
 await setup(ev);
 const idx=await ev(()=>{
  newPilgrims(true);const g=S.travel.list.at(-1);check(admit(g),'admit fixture');
  window.rainId=g.id;window.previewLog=[];
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
   if(this.canvas.id==='gesturePreview'&&img.src)previewLog.push([img.src.split('/').at(-1),args.slice(0,4),this.getTransform().a<0]);
   return draw.call(this,img,...args)
  };
  dispatch('lantern/closet/'+g.id+'-0');widthOK();return g.id
 });
 const input=await page.context().newCDPSession(page);
 const swipe=async()=>{
  const y=await ev(()=>{sheet.scrollTop=0;return Math.floor(sheet.getBoundingClientRect().bottom)-46});
  const send=(type,py)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:py?[{x:156,y:py}]:[]});
  await send('touchStart',y);
  for(let n=1;n<=8;n++){await send('touchMove',y-n*18);await page.waitForTimeout(22)}
  await send('touchEnd');
  await page.waitForFunction(()=>sheet.scrollTop>55,null,{polling:50});
  // A touchend can be followed by native inertia. A tap during the
  // fling stops scrolling without activating the button underneath.
  await page.waitForFunction(()=>{
   const e=sheet,t=performance.now();
   if(e._restAt==null||e._lastTop!==e.scrollTop){e._lastTop=e.scrollTop;e._restAt=t;return false}
   return t-e._restAt>=220
  },null,{polling:50});
  await ev(()=>check(!$('gesturePreview'),'swipe opened gesture'))
 };
 const cmd=key=>'[data-ui="lantern/'+key+'"]';
 const tap=async key=>{
  const loc=page.locator(cmd(key)).first();
  await loc.scrollIntoViewIfNeeded();await loc.tap()
 };
 const ready=()=>page.waitForFunction(()=>$('gesturePreview')?.dataset.artState==='ready',null,{polling:70});
 const verify=async(i,key,flip=false,at=0)=>ev(({i,key,flip,at})=>{
  const el=$('gesturePreview');check(el&&+el.dataset.design===i&&+el.dataset.slot===21,'wrong gesture');
  now=at+200*672;previewLog=[];paintPreview(true);widthOK();
  const toggles=[...$('rainTools').querySelectorAll('[aria-pressed="true"]')];
  check(toggles.length===1&&toggles[0].classList.contains('major'),'selection');
  const [b,d]=previewLog;check(previewLog.length===2&&b[0]===key+'.png'&&b[1].join()===guestFrames[key][i].join()&&b[2]===flip&&
   d[0]==='raincanopy.png'&&d[2]===flip,'wrong frame '+key+' '+JSON.stringify(previewLog));
  const a=alpha(el.getContext('2d'));check(a.n>10000&&a.x0>2&&a.x1<el.width-3&&a.y0>2&&a.y1<el.height-3,'clip');
  check(getComputedStyle(el).touchAction==='pan-y'||getComputedStyle(el).pointerEvents==='none','blocked pan')
 },{i,key,flip,at});
 for(const i of [0,1,2,3,4,5]){
  const id=i<4?idx:0;
  if(i<4){
   if(i)await ev(i=>dispatch('lantern/closet/'+rainId+'-'+i),i);
   await page.waitForFunction(()=>sheet.querySelectorAll('canvas[data-look][data-art-state="ready"]').length===24,null,{polling:60});
   await ev(()=>{widthOK();check(sheet.scrollHeight>sheet.clientHeight&&sheet.querySelectorAll('.gestureGrid canvas').length===24,'incomplete gallery')});
   if(i===0||i===3)await swipe();
   await tap('pose/'+idx+'-'+i+'-21')
  }else{
   await ev(()=>dispatch('lantern/streetArt'));if(i===4)await swipe();await tap('rainView/'+(i-4))
  }
  await ready();await verify(i,'rainwalk');await tap('rainGait/1');await ready();
  for(let n=0;n<4;n++)await verify(i,['rainwalk','rainpass','rainother','rainpass'][n],false,n*168+35);
  await tap('turn/'+id);await verify(i,'rainother',true,373);
  if(i===2||i===5){await ev(()=>$('gesturePreview').scrollIntoView({block:'center'}));await shot('rain-mobile-'+i)}
  await tap('rainGait/2');await ready();await verify(i,'rainstill',true);
  await tap('rainGait/0');await ready();await verify(i,'rainwalk',true);
  if(i<4)await tap('closet/'+idx+'-'+i);else await tap('streetArt');
  await ev(()=>{widthOK();check(!$('gesturePreview')&&!$('rainTools'),'stale preview')})
 }
 await ev(()=>{
  dispatch('sky/0');closePanel();now+=60001;foldCloset();
  for(const k of ['rainwalk','rainpass','rainstill','rainother','raincanopy'])check(!closetCache.has(k),'art not released '+k)
 });
 await ev(()=>dispatch('lantern/streetArt'));await tap('rainView/1');await tap('rainGait/1');await ready();await verify(5,'rainother',false,366);
 await input.detach();
 console.log('PASS scroll, 320 px touch, 4 wardrobe and 2 street outfits, mirrored gait previews, release and re-open')
}
fixture(touch,{viewport:{width:320,height:640},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1});
