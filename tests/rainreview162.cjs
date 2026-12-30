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
async function umbrella(ev){
 const rows=await ev(()=>{
  const add=grid(4,6,310,346,'旅人撑伞 · 脚步和握把','站定  /  迈步  /  收步  /  换步');
  const keys=['rainstill','rainwalk','rainpass','rainother'];
  let rows=[];
  for(let i=0;i<6;i++){
   const label=i<4?lookTitle(i):i===4?'抱碗旅人':'顶盆旅人';
   for(let k=0;k<keys.length;k++){
    const key=keys[k];now=2250+168*k;
    add(i*4+k,label+' · '+['站定','迈步','收步','换步'][k],(c,x,y)=>rainWalker(c,i,x,y,288,false,3,key));
    const v=stage(402,455);rainWalker(v,i,201,443,428,false,3,key);
    const data=alpha(v);rows.push([i,k,data.x0,data.x1,data.y0,data.y1])
   }
  }
  return rows
 });console.log(JSON.stringify(rows));await emit(ev,'gait24')
}
async function seams(ev){
 const stats=await ev(()=>{
  const keys=['rainwalk','rainpass','rainother','rainstill'],grips=[];
  const W=486,H=456,X=243,Y=443,T=428;
  const layer=(i,key,flip,type)=>{
   const c=stage(W,H),d=c.drawImage.bind(c),s=c.stroke.bind(c),sequence=[];
   c.drawImage=(img,...rest)=>{
    const cmd=img===guestAtlas(key)?'body':img===guestAtlas('raincanopy')?'dome':'tail';
    sequence.push(cmd);
    if(cmd===type||type==='complete')d(img,...rest)
   };
   c.stroke=()=>{sequence.push('pole');if(type==='pole'||type==='complete')s()};
   check(rainWalker(c,i,X,Y,T,flip,3,key),'missing frame');
   check(sequence.join()==='pole,pole,tail,body,dome','layer order '+sequence.join());
   return {...alpha(c,110),src:c.getImageData(0,0,W,H).data}
  };
  let minGap=100,minL=999,minR=999,minGrip=999,minJoin=999,overlap=0,minSeam=100,maxDomeCenter=0,minLine=99,minRim=999,minVisible=999,maxSide=0,legacy=99;
  const rows=[];
  for(let i=0;i<6;i++){
   for(const key of keys)for(const flip of [false,true]){
    const [body,pole,dome,tail,image]=['body','pole','dome','tail','complete'].map(t=>layer(i,key,flip,t));
    const gap=body.y0-dome.y1-1;let grip=0,join=0,seam=0,hatL=W,hatR=-1,hatGap=999,painted=0;
    const cap=body.y0+.41*(body.y1-body.y0);
    for(let n=0;n<W*H;n++){
     if(n>=W*cap&&body.mask[n]&&pole.mask[n])grip++;
     if(n<W*cap&&body.src[n*4+3]===255&&pole.mask[n]){
      for(let k=0;k<3;k++)if(body.src[n*4+k]!==image.src[n*4+k]){painted++;break}
     }
     if(dome.mask[n]&&pole.mask[n])join++;
     if(tail.mask[n]&&body.mask[n])seam++;
    }
    for(let y=body.y0;y<cap;y++){
     hatL=Math.min(hatL,body.left[y]);hatR=Math.max(hatR,body.right[y]);
     if(pole.right[y]!==-1)hatGap=Math.min(hatGap,flip?pole.left[y]-body.right[y]-1:body.left[y]-pole.right[y]-1)
    }
    const l=hatL-dome.x0,r=dome.x1-hatR;
    for(let y=dome.y1+1;y<body.y0;y++)minLine=Math.min(minLine,pole.right[y]-pole.left[y]+1);
    minGap=Math.min(minGap,gap);minL=Math.min(minL,l);minR=Math.min(minR,r);
    minGrip=Math.min(minGrip,grip);minJoin=Math.min(minJoin,join);minSeam=Math.min(minSeam,100*seam/tail.n);
    minVisible=Math.min(minVisible,100*(1-seam/tail.n));overlap+=painted;
    maxDomeCenter=Math.max(maxDomeCenter,Math.abs((dome.x0+dome.x1)/2-X));
    let rimL=W,rimR=-1,hairL=W,hairR=-1,air=0;
    for(let y=5;y<126;y++){rimL=Math.min(rimL,image.left[y]);rimR=Math.max(rimR,image.right[y])}
    for(let y=161;y<243;y++){hairL=Math.min(hairL,image.left[y]);hairR=Math.max(hairR,image.right[y])}
    for(let y=128;y<160;y++){let n=0;for(let x=0;x<W;x++)n+=image.mask[y*W+x];air=n>=4&&n<12?air+1:0}
    legacy=Math.min(legacy,air);minRim=Math.min(minRim,hairL-rimL,rimR-hairR);
    maxSide=Math.max(maxSide,image.x1-X,X-image.x0);
    if(!flip)rows.push([i,key,hatGap,grip,join,Math.max(image.x1-X,X-image.x0),Math.round(seam/tail.n*100)]);
   }
  }
  return {minGap,minL,minR,maxDomeCenter,minGrip,minJoin,minSeam,minVisible,overlap,minLine,minRim,maxSide,legacy,rows}
 });
 console.log('seams',JSON.stringify(stats));
 assert.equal(stats.overlap,0,'pole in front of face');
 assert(stats.minGap>=16&&stats.minL>16&&stats.minR>16&&stats.maxDomeCenter<16&&stats.minRim>16,'centered outside hat');
 assert(stats.minGrip>20&&stats.minJoin>60&&stats.minLine>=4&&stats.legacy>=16,'solid handle, post and roof');
 assert(stats.minSeam>10&&stats.minVisible>34,'fin attachment');
 console.log('PASS 6 traveler designs × 4 poses × 2 directions, visible shaft, front fingers, canopy and whale fin')
}
fixture(async({ev})=>{await setup(ev);await umbrella(ev);await seams(ev)}).catch(e=>{console.error(e);process.exitCode=1});
