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
async function routes(ev){
 const report=await ev(async()=>{
  S.travel.next=clock()+900000;
  newPilgrims(true);const v=S.travel.list.at(-1);check(admit(v),'admission');
  newPilgrims(true);const w=S.travel.list.at(-1);
  const lane=(()=>{
   for(let y=8;y<55;y++)for(let x=8;x<60;x++)if([0,1,2,3,4].every(k=>free(town,x+k,y)))return {x,y}
  })();
  check(lane,'no walking lane');
  const s={...lane,room:'town',steps:[],goal:'fountain',rest:0,at:clock()};
  dailyRoutes.set(v.id,s);
  Object.assign(w,{...lane,umbrella:true,wait:0});
  const c=stage(172,110),original=ctx,paint=c.drawImage.bind(c),record=[];
  c.drawImage=(img,...args)=>{
   if(img.src)record.push([img.src.split('/').at(-1),args.slice(0,4).join(),c.getTransform().a<0]);
   return paint(img,...args)
  };
  const sample=(i,key,right=null)=>{
   record.length=0;c.clearRect(0,0,172,110);ctx=c;
   try{
    if(i<4)walkingGuest(v,86,96);
    else drawTraveler({v:w,pose:travelPose(w),height:42},86,96)
   }finally{ctx=original}
   if(key){
    const [body,dome]=record;
    check(body&&dome&&body[0]===key+'.png'&&body[1]===guestFrames[key][i].join()&&dome[0]==='raincanopy.png'&&
     (right==null||body[2]===right)&&body[2]===dome[2],'map rain '+i+' '+key+' '+JSON.stringify(record));
    const b=alpha(c);
    check(b.y0>1&&b.y1<108&&b.x0>1&&b.x1<170&&b.n>420,'map clipping')
   }else check(!record.find(a=>/^rain/.test(a[0])),'unexpected umbrella '+i+' '+JSON.stringify(record))
  };
  let strides=0,stops=0,icons=0;
  const add=grid(6,2,173,180,'旅人册 · 站在伞下','140 像素头像 / 55 像素地图');
  await Promise.all([pilgrimArt,surfArt,momentSheet,guestAtlas('harborwear')].map(i=>i.decode()));
  for(let i=0;i<6;i++){
   const a=i<4?s:w,actor=i<4?v:w;
   actor.look=i%2;
   if(i<4){v.wear=i;v.clothes=12;check(guestAction(v)===21&&activeLook(v)===i,'wrong clothing '+i)}
   else check(extraRoadPose(w)===4,'wrong street pose');
   for(const right of [false,true]){
    Object.assign(a,{x:lane.x+(right?0:4),y:lane.y});
    const path=[1,2,3,4].map(k=>[a.x+(right?k:-k),a.y]);
    a[i<4?'steps':'path']=path;
    for(let n=0;n<4;n++){
     now=672*(20+i*2+Number(right))+n*168+37;
     const x=a.x;
     if(i<4)stepResidents(.12);else travelTick(.12);
     check((right?a.x>x:a.x<x)&&path.length,'no visible progress');
     sample(i,['rainwalk','rainpass','rainother','rainpass'][n],right);
     strides++
    }
    // Conversation, companion and rescue pauses can all leave a route queued.
    now+=115;sample(i,'rainstill');stops++;
    path.length=0;sample(i,'rainstill');stops++;
    if(!right)continue;
    openPanel('旅人册',travelIcon(actor),'rain-test');travelIcons();
    const ic=sheet.querySelector('canvas[data-traveler]'),g=ic.getContext('2d'),log=[],draw=g.drawImage.bind(g);
    g.drawImage=(img,...args)=>{if(img.src)log.push(img.src.split('/').at(-1));return draw(img,...args)};
    travelIcons();const b=alpha(g);
    check(log.join()==='rainstill.png,raincanopy.png'&&b.x0>0&&b.x1<139&&b.y0>0&&b.y1<139,'portrait '+i+' '+log);
    const label=i<4?lookTitle(i):i===4?'抱碗旅人':'顶盆旅人';
    add(i,label,(d,x,y)=>d.drawImage(ic,x-70,y-136,140,140));
    add(i+6,label,(d,x,y)=>{d.imageSmoothingEnabled=false;d.drawImage(c.canvas,49,37,74,60,x-74,y-119,148,120)});
    icons++;closePanel()
   }
  }
  // Entering an inn or receiving help must give actions precedence over rain.
  v.outing={kind:'aid',target:w.id,stage:'walk'};s.room='inn';sample(3,null);
  s.room='town';sample(3,'rainstill');v.outing.stage='umbrella';sample(3,null);
  delete v.outing;
  for(const a of [v,w]){
   const i=a===v?3:5;
   a.water={at:clock(),route:[[a.x+1,a.y]]};sample(i,null);
   delete a.water;a.dryAt=clock();sample(i,null);delete a.dryAt;
   a.unsettled=clock()+1500;sample(i,null);delete a.unsettled
  }
  dispatch('sky/0');closePanel();
  check(!wetSky(seaWeather())&&extraRoadPose(w)===5,'fold umbrella on clear day');
  sample(3,null);sample(5,null);
  return {strides,stops,icons}
 });
 assert.deepEqual(report,{strides:48,stops:24,icons:6});await emit(ev,'rain-icons');
 console.log('PASS 48 real walking, 24 idle, 6 portrait, indoors, rescue, shore and clear-day cases')
}
fixture(async({ev})=>{await setup(ev);await routes(ev)}).catch(e=>{console.error(e);process.exitCode=1});
