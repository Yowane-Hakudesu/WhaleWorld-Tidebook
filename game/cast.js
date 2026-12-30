// A frame always contains a whole figure. Align the centre of the head over
// the path and the soles with the ground, including for asymmetric costumes.
const costumes={
 me:['mingyue',0,46],momo:['momolulu',0,43],lulu:['momolulu',12,42],
 shio:['shiorin',0,46],rin:['shiorin',12,44],yuki:['yukinana',0,44],
 nana:['yukinana',12,46],bubble:['bubblesora',0,40],sora:['bubblesora',12,44]
};
spriteRects.turn=[[68,0,550,887,272],[684,0,435,887,158],[1173,0,554,887,248]];
// Source bounds and foot axis of the compact cast.
spriteRects.mini=[
 [42,0,270,315,136],[345,0,262,315,109],[645,0,265,315,134],[946,0,284,315,140],
 [35,316,267,309,131],[342,316,268,309,131],[651,316,266,309,131],[963,316,271,309,132],
 [33,626,273,307,120],[340,626,272,307,120],[647,626,273,307,120],[960,626,271,307,120],
 [33,934,265,320,129],[342,934,268,320,130],[652,934,261,320,130],[963,934,268,320,131]
];
spriteRects.round=[0,1,2,3,4,5,6,7,8].map(i=>[418*(i%3),i<3?0:i<6?373:746,418,i<6?373:508,210]);
spriteRects.tea=Array.from({length:8},(_,i)=>[Math.floor(i%4*443.5),i<4?0:444,443,443,222]);
const textures={};
let castReady=false;
function art(name){
 if(!textures[name]){
   const image=textures[name]=new Image();
   image.onload=()=>{
    // Image events can precede the later pose scripts and the initial save load.
    if(!castReady)return;
    for(const el of document.querySelectorAll('[data-actor]'))drawBust(el,el.dataset.actor);
    if($('samples'))paintSamples();
    if(name==='mini')paintLivingCards()
   };
   image.src=name+'.png'
 }
 return textures[name]
}
function loadCast(){
 for(const key of Object.keys(spriteRects))art(key)
}
function fullPose(id,face,m){
 const [pack,start,height]=costumes[id],player=id==='me',side=face==='left'||face==='right',right=face==='right';
 const dir=side?1:face==='back'?2:0;
 const frame=(key,n,h=height,flip=right,lift=0)=>({key,n,h,flip,lift});
 if(player){
  if(m.k){
    if(!m.k.hard||m.t<240)return frame('quiet',0,42,m.k.sign>0,Math.sin(Math.min(1,m.t/240)*Math.PI)*4);
    if(now<m.k.end-510)return frame('quiet',1,26,m.k.sign>0,Math.sin(m.t/25)*.44);
    return frame('quiet',2,37,m.k.sign>0)
  }
  const dressed=wearFrame(face,m,dir,right);if(dressed)return dressed;
  if(!m.moving&&(!m.poseNow||m.poseNow==='wave'||fear()))return frame('mini',m.poseNow==='wave'||m.emotion===1&&reactionUntil.me>now?3:dir,40,right);
  if(dash||walking){
   const phase=Math.floor(hero.step)%4;
   const lift=Math.sin(Math.PI*(hero.step%2)/2)**2*(dash?1.25:!auto&&prefs.pace>1?2.3:.65);
   return frame('mini',4+dir*4+phase,40,right,lift)
  }
  switch(m.poseNow){
   case 'jump':return frame(pack,13,45,right,m.jump);
   case 'wave':return frame('mini',3,40);
   case 'water':return frame(pack,14,38); 
   case 'gather':case 'work':return m.bend>.25?frame(pack,14,38):frame('quiet',6);
   case 'fish':return frame('quiet',6,44,false);
   case 'listen':return frame('quiet',3,38,false);
   case 'write':return frame('quiet',5,38,false);
   case 'seaView':return dir===2?frame('quiet',3,38,false):dir===1?frame('quiet',4,38):frame(pack,15,38);
   case 'sit':case 'rest':return frame(pack,15,38);
  }
  if(!m.moving){
   if(m.emotion&&now<reactionUntil.me)return m.emotion===1?frame('mini',3,40):m.emotion===2?frame('round',6,40):frame('round',8,36);
   return frame('mini',dir,40)
  }
 }else if(!places[id].walk){
   const o=places[id];
   if(o.surprised>now)return frame(pack,start+1,height,false,Math.max(0,(o.surprised-now-1900)/300)*2);
   if((now<reactionUntil[id]&&m.emotion===1)||o.greetUntil>now)return frame('greeting',residentKeys.indexOf(id)*2+(Math.floor(now/720)%2),height,false);
   return frame(pack,start+(side?7:0))
 }
 // One stride contains two opposing contacts and the passing positions.
 const step=player?hero.step:places[id].walk.t*4;
 const phase=Math.floor(step)%4;
 const picture=player||side?phase:[1,0,2,0][phase];
 const skip=player&&!auto&&prefs.pace>1;
 const lift=skip?Math.sin(Math.PI*(step%2)/2)**2*3.6:0;
 return frame(pack,start+dir*4+picture,height,right,lift)
}
function drawFrame(c,f,x,y,scale=1){
 const img=art(f.key);if(!img.naturalWidth)return false;
 const [sx,sy,w,h,axis]=spriteRects[f.key][f.n],ratio=scale*f.h/h;
 c.save();c.imageSmoothingEnabled=true;
 c.translate(x,y-f.lift*scale);
 if(f.flip)c.scale(-1,1);
 c.drawImage(img,sx,sy,w,h,-axis*ratio,-h*ratio,w*ratio,h*ratio);
 c.restore();return true
}
function fullActor(x,y,id,face,m){
 const f=fullPose(id,face,m);
 if(!art(f.key).naturalWidth)return false;
 ctx.save();ctx.fillStyle='#17345245';ctx.beginPath();
 ctx.ellipse(x,y,Math.min(15,f.h<40?13:9)-f.lift*.35,1.9,0,0,Math.PI*2);ctx.fill();
 if(id==='me'&&finSeams[f.key])renderOutfit(f,x,y+.4);
 else drawFrame(ctx,f,x,y+.4);ctx.restore();return true
}
const reactionUntil={};
const portraitIndex={momo:['harbor',0],lulu:['harbor',4],shio:['harbor',8],rin:['harbor',12],
 yuki:['lagoon',0],nana:['lagoon',4],bubble:['lagoon',8],sora:['lagoon',12]};
function drawBust(canvas,id){
 const c=canvas.getContext('2d'),small=canvas.id==='portrait',mood=id==='me'&&troubled()?3:small?motion('me').emotion:S.moods[id]||0;
 canvas.width=canvas.height=256;
 if(id==='me'&&S.echo)return wispPortrait(c,small);
 const [file,offset]=portraitIndex[id]||['round',0],img=art(small?'porthole':file);
 if(!img.naturalWidth)return;
 c.imageSmoothingEnabled=true;
 if(id==='me'&&paintBedPose(c,bedPose(),128,398,398,true))return;
 if(id==='me'&&drawReaction(c,sceneAct(),0,0,true))return;
 if(id==='me'&&paintLivingBust(c))return;
 if(id==='me'&&dressIndex()&&prefs.model==='hd'){
  const key=fabrics[dressIndex()][0];
  if(art(key).naturalWidth){
   renderOutfit({key,n:mood===1?3:0,h:364,lift:0,style:'portrait',mood:['calm','joy','scared','sad'][mood]},128,360,c);return
  }
 }
 if(small){c.drawImage(img,mood%2*627,Math.floor(mood/2)*627,627,627,0,0,256,256);return}
 if(id==='me'){
  const i=resting?.o.id==='bed'?5:fear()?4:mood;
  const [x,y,w,h]=spriteRects.round[i];c.drawImage(img,x,y,w,h,0,16,256,228)
 }else{
  const [x,y,w,h]=spriteRects[file][offset+mood];
  const k=250/Math.max(w,h);
  c.drawImage(img,x,y,w,h,(256-w*k)/2,256-h*k,w*k,h*k)
 }
}
function updatePortrait(){
 const el=$('portrait'),v=S.echo?'wisp'+ghostFace():troubled()?3:motion('me').emotion;
 const k=[v,sceneAct(),livingPose(),dressIndex(),prefs.model,resting?.o.id,bedPose()].join('-');
 if(el.dataset.mood!==k){el.dataset.mood=k;drawBust(el,'me')}
}
function paintSamples(){
 const el=$('samples'),c=el.getContext('2d');
 c.clearRect(0,0,el.width,el.height);
 if(el.dataset.id==='wisp')return wispStudy(c);
 const id=el.dataset.id,[pack,n]=costumes[id];
 const frames=id==='me'?[['mini',0],['mini',8],['mini',2],['mini',3]]:[[pack,n],[pack,n+4],[pack,n+8],[pack,n+3]];
 frames.forEach(([key,i],j)=>drawFrame(c,{key,n:i,h:212,lift:0},104+200*j,224))
}
