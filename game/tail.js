// Rig coordinates in the lower-right 110 x 100 of each original sprite.
// A cut follows the outline of the clothing and hair, through transparent pixels.
// The tail and the rest of the body partition ONE frame. Never draw another fin.
const finSeams={
 mini:[
  [21,72,41,65,61,53,50,42,54,16,72,23,86,10],
  [0,68,21,56,35,59,47,59,34,33,48,15,67,23,92,13],
  [17,72,39,63,56,51,46,39,51,17,73,26,88,13],
  [15,68,33,61,49,50,40,40,43,20,62,27,76,15],
  [23,63,47,50,58,36,48,25,56,13,74,15,88,0],
  [14,64,34,57,49,42,39,31,51,23,55,11,69,17,84,4],
  [17,63,42,55,55,44,45,32,50,15,70,23,85,10],
  [8,61,30,55,43,43,34,31,40,12,61,19,75,9],
  [41,56,34,45,20,42,32,33,32,23,47,18,41,1,54,-17,94,-17],
  [4,47,22,38,27,28,23,24,31,12,40,8,49,-10,61,-14,99,-14],
  [23,54,17,49,8,46,27,31,34,14,43,-12,92,-12],
  [1,44,20,28,20,9,36,1,52,-14,99,-12],
  [14,62,32,55,50,43,39,28,46,10,68,22,86,12],
  [3,63,25,57,39,44,29,34,31,15,55,21,67,13],
  [25,68,38,58,50,45,40,35,43,18,61,24,81,19],
  [2,62,23,54,37,44,27,31,31,16,48,24,76,16]
 ],
 raincoat:[
  [34,66,58,59,65,44,71,21,92,31,101,18],[21,60,47,54,61,27,77,32,96,19],
  [34,66,66,59,71,43,63,36,69,25,88,31,101,22],[32,64,58,57,67,46,62,39,67,24,86,32,102,21],
  [35,60,58,45,71,15,88,19,105,6],[30,66,57,53,69,24,89,27,103,15],
  [32,59,60,46,67,27,77,12,91,20,106,9],[30,65,58,54,71,20,88,29,101,21],
  [53,64,28,51,43,39,50,29,60,15,67,-2,108,-3],[20,51,44,34,58,24,65,-3,109,-3],
  [41,62,29,51,45,38,57,25,65,1,108,1],[15,50,43,30,57,22,63,-1,110,0],
  [34,64,63,56,70,24,91,31,105,20],[38,68,42,54,64,51,63,38,68,28,86,36,105,24],
  [42,68,48,51,66,49,62,35,69,28,86,36,108,24],[35,68,43,52,63,50,60,37,64,31,79,35,103,27]
 ],
 nightcap:[
  [42,81,37,63,55,65,68,51,62,32,84,38,104,28],[24,77,18,56,52,56,59,31,80,37,99,27],
  [40,84,35,59,54,68,58,37,74,38,96,28],[40,84,35,59,54,68,58,37,74,38,96,28],
  [31,70,31,46,55,55,67,24,88,30,99,18],[37,77,30,55,56,57,62,23,86,29,101,17],
  [34,76,32,59,57,63,65,29,86,35,103,23],[32,77,29,53,54,60,64,25,86,30,105,22],
  [51,64,48,55,38,52,35,42,53,23,63,8,70,-5,108,-6],[24,54,12,35,35,34,53,21,63,13,70,-5,110,-5],
  [39,61,36,52,30,51,30,39,53,24,63,0,110,0],[19,55,6,27,48,26,63,12,68,-6,110,-6],
  [36,80,37,56,56,60,54,38,58,29,80,37,99,21],[30,83,29,57,51,62,53,36,58,31,83,39,101,26],
  [37,81,35,55,54,60,59,29,81,36,101,24],[33,84,29,60,50,62,46,49,49,32,73,39,103,27]
 ],
 yukata:[
  [25,79,24,65,33,70,40,66,42,55,56,60,63,22,83,32,107,20],[15,73,12,41,42,56,58,21,82,28,101,18],
  [33,75,33,48,42,54,57,63,69,22,88,36,102,24],[37,73,33,46,55,60,62,21,84,31,103,20],
  [39,76,40,59,45,59,49,49,61,48,67,14,95,17,108,7],[35,76,32,54,47,63,52,56,60,45,69,20,94,30,105,18],
  [38,70,28,39,55,54,70,13,93,22,104,8],[34,76,31,54,43,61,50,61,55,51,60,44,69,21,91,31,102,18],
  [32,62,9,47,11,41,30,52,42,37,57,28,66,3,110,2],[19,54,7,39,25,37,31,40,40,30,55,20,61,-1,106,-1],
  [22,62,9,45,15,34,22,42,37,27,51,23,63,3,110,4],[7,51,0,35,12,30,21,40,35,26,53,23,60,0,108,0],
  [41,77,31,48,56,57,65,29,73,23,84,34,105,24],[35,84,31,51,52,56,57,21,77,34,102,26],
  [38,79,30,41,50,57,55,19,80,30,99,24],[38,78,32,44,50,59,53,25,74,35,97,29]
 ]
};
function tailAngle(){
 const [speed,range,rest]=({joy:[200,.31,.05],calm:[490,.16,.06],scared:[59,.105,.19],sad:[820,.08,.35]})[tailMood()];
 return rest+range*Math.sin(now/speed)+(walking?.075*Math.cos(hero.step*Math.PI):0)
}
const rigCache=new Map();
// Correct the contour once per pose. Transfer isolated edge pixels to their
// parent layer, preserving both the original ink and the source alpha.
function cleanRig(body,fin,w,h){
 const width=Math.min(w,150),height=Math.min(h,152),x=w-width,y=h-height;
 const a=body.getImageData(x,y,width,height),b=fin.getImageData(x,y,width,height);
 const size=width*height,labels=new Uint8Array(size),q=new Int32Array(size);
 for(let i=0;i<size;i++){
  const j=i*4;
  if(a.data[j+3]+b.data[j+3]<12)continue;
  // Warm skin, ribbons and clothing never belong to the blue fluke.
  labels[i]=b.data[j+3]>a.data[j+3]&&b.data[j]<b.data[j+2]?2:1
 }
 for(let i=0;i<size;i++){
  const k=labels[i];if(k!==1&&k!==2)continue;
  let n=1;q[0]=i;labels[i]+=2;
  for(let j=0;j<n;j++){
   const u=q[j];
   for(let v=u-width;v<=u+width;v+=width)for(let p=v-1;p<=v+1;p++){
    if(labels[p]===k&&Math.abs(p%width-u%width)<=1){labels[p]+=2;q[n++]=p}
   }
  }
  if(n<(k===2?450:115))for(let j=0;j<n;j++)labels[q[j]]=k===1?4:3
 }
 for(let i=0;i<size;i++){
  const j=i*4,base=labels[i]===4?b.data:a.data,other=base===a.data?b.data:a.data;
  if(other[j+3]>base[j+3])for(let c=0;c<3;c++)base[j+c]=other[j+c];
  base[j+3]+=other[j+3];other[j+3]=0
 }
 body.putImageData(a,x,y);fin.putImageData(b,x,y)
}
function rigFor(f){
 const k=f.key+f.n;if(rigCache.has(k))return rigCache.get(k);
 const [sx,sy,w,h,axis]=spriteRects[f.key][f.n],s=finSeams[f.key][f.n];
 const px=w-110,py=h-100;
 const layer=()=>{
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d');c.drawImage(art(f.key),sx,sy,w,h,0,0,w,h);return c
 };
 const body=layer(),fin=layer(),mask=new Path2D();
 mask.moveTo(px+s[0],h+1);
 for(let i=0;i<s.length;i+=2)mask.lineTo(px+s[i],py+s[i+1]);
 mask.lineTo(w+1,py+s.at(-1));mask.lineTo(w+1,h+1);mask.closePath();
 body.globalCompositeOperation='destination-out';body.fill(mask);
 fin.globalCompositeOperation='destination-in';fin.fill(mask);
 try{cleanRig(body,fin,w,h)}catch(error){if(error.name!=='SecurityError')throw error}
 const r={w,h,axis,body:body.canvas,fin:fin.canvas,x:px+s[0]+6,y:py+s[1]-(f.n>=8&&f.n<12?12:3)};
 rigCache.set(k,r);return r
}
function wearScene(x,y,h,n=0,flip=false,style=''){
 const key=fabrics[dressIndex()][0];
 if(prefs.model!=='hd'||!art(key).naturalWidth)return false;
 renderOutfit({key,n,h,flip,style,lift:0},x,y);return true
}
function renderOutfit(f,x,y,surface=ctx){
 const ctx=surface;
 const {w,h,body,fin,axis,x:tx,y:ty}=rigFor(f),ratio=f.h/h;
 const idle=!walking&&!dash,breath=idle?Math.sin(now/570)*.015:0;
 const mood=f.mood||(f.style==='ouch'?'sad':tailMood()),pose=f.style?'':motion('me').poseNow;
 const wake=morningFace&&now<morningFace.end&&idle;
 const jump=idle&&pose==='jump'?5*Math.abs(Math.sin((poseEnd-now)/1450*Math.PI)):0;
 const bounce=idle&&S.moods.me===1&&reactionUntil.me>now?Math.abs(Math.sin(now/135))*1.6:0;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.translate(x,y-f.lift-jump-bounce);
 ctx.scale(f.flip?-ratio:ratio,ratio);
 if(f.style==='side')ctx.rotate(-.19);
 if(f.style==='soak')ctx.rotate(Math.sin(now/700)*.04);
 if(wake)ctx.rotate(.04*Math.sin(now/340));
 if(fear())ctx.translate(Math.sin(now/32),0);
 if(idle&&['work','water','gather'].includes(pose))ctx.rotate(-.15*Math.sin(now/220));
 if(idle&&['listen','sit','rest','brood'].includes(pose))ctx.scale(1,.93);
 ctx.translate(-axis,-h);
 const theta=f.style==='sleep'||f.style==='side'?.09*Math.sin(now/940):tailAngle();
 ctx.save();ctx.translate(tx-2-Math.abs(theta)*6,ty);ctx.rotate(theta);
 ctx.drawImage(fin,-tx,-ty);ctx.restore();
 // Ground the feet while the torso, shoulders and hair rise together.
 const rise=breath*h;
 ctx.drawImage(body,0,-rise,w,h+rise);
 if(f.n===0||f.n===3){
  const cy=([152,143,147,147][dressIndex()]||148)-rise*.5;
  const blink=['sleep','side','soak'].includes(f.style)||f.style!=='portrait'&&now%3860<118||wake&&morningFace.end-now>2800;
  if(blink||mood==='scared'||mood==='sad'||mood==='joy'&&f.n===0&&reactionUntil.me>now){
   for(const side of [-1,1]){
    const ex=w/2+side*26;
    ctx.save();ctx.translate(ex,cy);
    if(blink||mood==='joy'){
     ctx.beginPath();ctx.ellipse(0,1,17,15,0,0,Math.PI*2);ctx.fillStyle='#ffdfd3';ctx.fill();
     ctx.beginPath();ctx.moveTo(-13,0);ctx.quadraticCurveTo(0,blink?9:-14,13,0);
     ctx.strokeStyle='#33233d';ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke()
    }else{
     ctx.beginPath();ctx.moveTo(side*13,-14);ctx.quadraticCurveTo(0,-20,-side*10,-21);
     ctx.strokeStyle='#3d385f';ctx.lineWidth=3;ctx.lineCap='round';ctx.stroke();
     ctx.fillStyle='#91dbf5';ctx.beginPath();ctx.ellipse(9*side,16+Math.sin(now/170)*2,4,6,0,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
   }
   if(!blink&&(mood==='sad'||mood==='scared')){
    ctx.save();ctx.translate(w/2,cy+17);
    ctx.fillStyle='#ffdfd3';ctx.beginPath();ctx.ellipse(0,0,10,8,0,0,Math.PI*2);ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#984c62';ctx.beginPath();
    if(mood==='sad'){ctx.moveTo(-6,2);ctx.quadraticCurveTo(0,-4,6,2)}
    else{ctx.ellipse(0,0,4,5,0,0,Math.PI*2);ctx.fillStyle='#a95564';ctx.fill()}
    ctx.stroke();ctx.restore()
   }
  }
 }
 ctx.restore()
}
