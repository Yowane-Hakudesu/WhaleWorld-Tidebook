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
async function tips(ev){
 const report=await ev(()=>{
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

    const i=Number(name.at(-1));
    const shift=-[.238,.230,.318,.240,.227,.255][i]-rainGrip[name.slice(0,-1)][i][0]/h+w/(2*h);
    return [name,...mins.map(n=>+n.toFixed(3)),Math.ceil((right+shift)*428/1.51),Math.ceil(bottom*428/1.51)]
   }
   const data=[];
   for(const k of ['rainwalk','rainpass','rainother','rainstill'])for(let i=0;i<6;i++){
    data.push(inspectTip(k+i,guestAtlas(k),guestFrames[k][i],21,finRoots[k][i]))
   }
   return {lost,minsAtRain,sample:lobes.map(l=>l.length),data}
 });
 console.log('tail tips',JSON.stringify(report));
 assert.equal(report.lost,0);assert(report.minsAtRain.every(n=>n>.96),'covered lobe');
 console.log('PASS two complete whale flukes, 9 swing positions, 24 bodies')
}
fixture(async({ev})=>{await setup(ev);await tips(ev)}).catch(e=>{console.error(e);process.exitCode=1});
