// One material layer per pose plus the original two-lobed fluke, pivoting
// behind the belt. Swimming cells were drawn horizontally, not rotated.
const diveArt=(()=>{
 'use strict';
 const poses=[
 [68,7,202,305,134,220],[382,7,202,305,133,220],[689,7,195,304,129,219],[995,7,196,303,135,216],
 [25,338,276,233,154,189],[332,338,276,269,149,188],[644,339,260,275,144,192],[946,340,292,263,166,190],
 [68,629,192,300,128,215],[372,630,207,299,135,218],[684,629,197,294,131,214],[974,658,243,258,169,196],
 [65,945,196,298,130,217],[374,945,196,297,131,215],[689,942,232,298,123,200],[1000,943,194,298,127,214]];
 const labels=['试穿','准备好了','走向码头','检查气瓶','伸展','拨水','屈膝','蹬腿','仰望','打招呼','拍照','近看','看表','惊喜','上浮','上岸'];
 const items=[
 [60,9,218,295],[363,33,233,269],[638,41,284,233],[969,20,260,300],
 [55,343,224,260],[342,329,266,276],[654,329,247,274],[958,363,282,226],
 [19,659,301,186],[328,677,293,196],[627,644,305,226],[938,686,311,189],
 [26,960,283,216],[320,973,295,217],[632,952,294,237],[985,922,234,295]];
 const sprite={fish:12,turtle:13,jelly:15,dolphin:8,crab:14,whale:10};
 let sheetImage,goods,view,place='';
 const moving=()=>prefs.motion&&!reducedSky.matches;
 function load(file){const im=new Image();im.src=file+'.png';return im}
 function kit(){
  if(!sheetImage||failed(sheetImage))sheetImage=load('divekit');
  if(!goods||failed(goods))goods=load('divesouls');
  return [sheetImage,goods,art('mini')]
 }
 function failed(img){return !!img?.complete&&!img.naturalWidth}
 function prep(id){
  if(id!==place||!view||failed(view)){view=load('dive'+id);place=id}
  return [...kit(),view]
 }
 function release(){view=null;place=''}
 function ready(id){return id===place&&!!view?.naturalWidth&&!!sheetImage?.naturalWidth&&!!goods?.naturalWidth&&!!art('mini')?.naturalWidth}
 function inspect(q){
  const list=q?prep(q):kit();
  if(list.some(failed))return -1;
  return +list.every(i=>i.naturalWidth)
 }
 function diver(c,n,x,y,size,flip=false,t=0){
  if(!sheetImage?.naturalWidth)return;
  const [a,b,w,h,tx,ty]=poses[n],swim=n>=4&&n<=7;
  const k=size/305,down=n===11;
  // Align the helmet and belt, not the two moving toes.
  c.save();c.translate(x,y);c.scale(flip?-k:k,k);
  c.translate(swim?-[126,124,124,141][n-4]:-w/2,swim?-146:-h/2);
  const rig=guestFinRig(swim?65:down?26:n===14?21:15);
  if(rig){
   c.save();c.translate(tx,ty);
   const beat=moving()?Math.sin(t/(swim?206:550)):0;
   c.rotate((swim?[-.48,-.55,-.425,-.615][n-4]:down?-.25:n===14?-.04:.095)+beat*(swim?.09:.10));
   const z=swim?1.24:1.35;
   c.scale(z,z);c.drawImage(rig.fin,-rig.x,-rig.y);c.restore()
  }
  c.drawImage(sheetImage,a,b,w,h,0,0,w,h);
  c.restore()
 }
 function icon(i){
  const [a,b,w,h]=items[i],s=Math.max(w,h);
  return '<i class="depthIcon" aria-hidden="true"><img alt="" src="divesouls.png" style="width:'+126300/s+'%;height:'+124600/s+'%;left:'+((s-w)*50-a*100)/s+'%;top:'+((s-h)*50-b*100)/s+'%;clip-path:inset('+b*100/1246+'% '+(1263-a-w)*100/1263+'% '+(1246-b-h)*100/1246+'% '+a*100/1263+'%)"></i>'
 }
 function card(el,n,flip=false,t=0){
  const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const size=Math.min(el.height*.94,el.width*.66);
  diver(c,n,el.width*(flip?.58:.42),el.height*.5,size,flip,t)
 }
 function artPiece(c,i,x,y,size,flip=false){
  const [a,b,w,h]=items[i],k=size/Math.max(w,h);
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(goods,a,b,w,h,-w*k/2,-h*k/2,w*k,h*k);c.restore()
 }
 function item(q){return sprite[q]}
 function trail(c,a,t){
  for(let j=0;j<24;j++){
   const x=(j*113.24+Math.cos(t/1300+j*37)*10)%911,y=610-(j*61+t*.013)%645;
   c.beginPath();c.arc(x,y,1.8+Math.sin(j*6.1),0,2*Math.PI);c.fillStyle='#efffff77';c.fill()
  }
  for(let i=0;i<5;i++){
   const f=(t/1850+i/5)%1,x=a.x+(a.flip?-22:22)+f*Math.sin(f*6+t/530)*13,y=a.y-20-f*144;
   c.strokeStyle='rgba(207,255,252,'+(1-f)*.75+')';
   c.lineWidth=1.5;c.beginPath();c.arc(x,y,3+f*5,0,2*Math.PI);c.stroke()
  }
 }
 function ring(c,x,y,r,color,f=1){
  c.beginPath();c.arc(x,y,r,-Math.PI/2,(2*f-.5)*Math.PI);
  c.strokeStyle=color;c.stroke()
 }
 function draw(c,a,best,clean=false){
  const t=moving()?a.time:0;
  if(!ready(a.id))return;
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(view,0,0,900,600);
  if(t)trail(c,a,t);
  c.lineWidth=3;
  for(const [i,o] of a.things.entries()){
   const choice=i===a.selected||i===best,known=a.seen.has(i);
   const size=o.size;
   const r=Math.max(52,size*.56);
   let n=o.icon;
   if((n===8||n===10)&&t%880>=440)n++;
   if(!clean&&choice){
    c.fillStyle='#0d32494d';c.beginPath();c.arc(o.x,o.y,r,0,7);c.fill();
    c.lineWidth=4;ring(c,o.x,o.y,r,'#fff5bf99');
    if(a.scan?.i===i){
     c.lineWidth=7;ring(c,o.x,o.y,r,'#fff4a4',a.scan.p)
    }
   }
   c.save();
   if(o.kind==='jelly'||!o.kind){c.shadowColor='#fffcd4';c.shadowBlur=14}
   artPiece(c,n,o.x,o.y,size,o.rev);c.restore();
   if(!clean){
    const x=o.x+r*.67,y=o.y-r*.83;
    c.beginPath();c.arc(x,y,15,0,7);c.fillStyle=known?'#20816f':'#123853';c.fill();
    c.lineWidth=2;ring(c,x,y,15,known?'#8dfae6':'#ffe29a');
    c.textAlign='center';c.font='bold 21px "Microsoft YaHei",sans-serif';c.fillStyle='#fffce1';
    c.fillText(known?'✓':String(i+1),x,y+7)
   }
  }
  if(!clean&&!a.returning){
   const bx=94,by=56+Math.sin(t/870)*4;
   c.strokeStyle='#eedba7';c.lineWidth=3;c.beginPath();c.moveTo(bx,-2);c.lineTo(bx,by);c.stroke();
   artPiece(c,3,bx,by,66)
  }
  const z=4+Math.floor(t/151)%4;
  const bob=moving()?Math.sin(t/463)*3:0;
  const pose=a.returning?14:a.snap?10:a.scan?(a.scan.i===3?11:8):a.hintUntil>a.time?a.pose:a.aim?z:a.seconds<=16?12:1;
  diver(c,pose,a.x,a.y+bob,pose>=4&&pose<=7?156:142,pose===14?!a.flip:a.flip,t);
  if(!clean&&!a.returning){
   const k=a.aim;
   if(k&&k.i==null){
    c.lineWidth=2.4;ring(c,k.x,k.y,9+(t%1000)/90,'#fffbd8');
    c.fillStyle='#fffbd8';c.beginPath();c.arc(k.x,k.y,4,0,7);c.fill()
   }

  }
  c.restore()
 }
 return {inspect,ready,prep,release,card,labels,icon,item,draw,diver,moving}
})();
