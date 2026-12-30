// The same movable, hand-masked fin as Mingyue. Every incoming atlas contains bodies only.
// Draw it under the costume and mirror the whole character together, never separate halves.
const guestSets=['harborwear','workshop','workbench','coastwork'];
const guestPoses=['站立','迈步','换步','背影','被抱起','跌坐','抹眼泪','安心','向前走','收步','挥手','说话','落水','游泳','上岸','侧睡','送蛋糕','购物','分面包','写日记','搬家','撑伞','递雨伞','犯困'];
const guestBooks=['','care','trail','sea','errands','house'];
const rainHeight=55,rainClearance=rainHeight+6;
const closetCache=new Map(),lastWorn=new Map();
let nextFold=0;
// Keep active costumes and release idle sheets after the player has left the wardrobe.
function foldCloset(){
 if(now<nextFold)return;
 nextFold=now+15000;forgetLivingArt();
 for(const [key,at] of lastWorn)if(key!=='harborwear'&&now-at>45000){
  closetCache.delete(key);lastWorn.delete(key)
 }
}
function guestLayer(look,pose){
 if(look>=16)return look===16?'foamstep':'marigold';
 const g=look>>2;
 return pose<4?guestSets[g]:'tide'+g+guestBooks[pose>>2]
}
function guestAtlas(key){
 if(!guestFrames[key]&&key!=='raincanopy')return;
 lastWorn.set(key,now);
 if(closetCache.has(key))return closetCache.get(key);
 const img=new Image();closetCache.set(key,img);
 img.onload=img.onerror=()=>{if(castReady&&closetCache.get(key)===img)refreshTravelArt()};
 img.src=key+'.png';return img
}
function refreshTravelArt(){
 if(sheet.hidden)return;
 travelIcons();
 if(sheet.dataset.open==='guestRoom')refreshGuestRoom(true);
 if(sheet.dataset.open==='travelArt')paintPilgrimArt();
 if(sheet.querySelector('[data-arrival]'))paintArrivalArt();
 if(sheet.querySelector('[data-look]'))paintCloset();
 if(sheet.dataset.open==='pocketpose')paintPreview(true)
}
// Use the unobscured tail in the third running frame of Mingyue's original atlas.
// Her adjacent frame overlaps the left lobe with a lock of hair. That contour only
// works when the original hair is covering it, never as a standalone tail.
// Long plaits sometimes cover the bend. Extend the hidden stem at the waist,
// leaving the source fluke at its original aspect ratio in every pose.
const intactFlukes=new Map();
function guestFinRig(reach=0){
 if(intactFlukes.has(reach))return intactFlukes.get(reach);
 const sheet=art('mini');if(!sheet.naturalWidth)return null;
 const [sx,sy,w,h]=spriteRects.mini[10];
 const fin=document.createElement('canvas');fin.width=100+reach;fin.height=72;
 const c=fin.getContext('2d');c.translate(reach,12);
 // Continue the short section hidden by Mingyue's skirt into the wearer's waist.
 // The connection, stem and original two-lobed tip share one pivot and one draw.
 const wash=c.createLinearGradient(5-reach,21,24,53);
 wash.addColorStop(0,'#253071');wash.addColorStop(.65,'#2b3580');wash.addColorStop(1,'#2d3887');
 c.beginPath();c.moveTo(2-reach,18);c.bezierCurveTo(13-reach*.72,20,22-reach*.35,25,37,29.6);c.lineTo(31,53.9);
 c.bezierCurveTo(17-reach*.31,55,8-reach*.72,51,2-reach,44);c.closePath();c.fillStyle=wash;c.fill();
 c.strokeStyle='#060733';c.lineWidth=2.65;c.lineJoin='round';c.stroke();
 c.beginPath();c.moveTo(3-reach,40);c.bezierCurveTo(11-reach*.72,49,23-reach*.3,48,31,50);
 c.lineTo(31,52);c.bezierCurveTo(19-reach*.31,52,9-reach*.7,50,3-reach,43);c.closePath();c.fillStyle='#727ac0';c.fill();
 // Pass through the clear space between the hair, both fluke tips and the shoe.
 c.beginPath();c.moveTo(24,54);c.lineTo(24,38);c.lineTo(29,32);c.lineTo(29,29);
 c.lineTo(36,27);c.lineTo(41.6,-4);c.lineTo(45.5,-7.7);c.lineTo(48.8,-12);
 c.lineTo(99,-12);c.lineTo(99,57);c.lineTo(34,57);c.closePath();c.clip();
 c.drawImage(sheet,sx+w-110,sy+h-112,100,72,0,-12,100,72);
 const rig={fin,h,x:6,y:47};intactFlukes.set(reach,rig);return rig
}
// Size, resting angle and amplitude. A raised tail should clear the back of a braid.
function finSwing(pose){
 if(pose===21)return [1.49,.136,.117];
 if(pose===15)return [1.5,-.33,.045];
 if(pose===13)return [1.45,-.115,.135];
 if(pose===12)return [1.36,-.09,.12];
 return [1.32,pose===6?.29:.072,pose===10?.213:.128]
}
function travelerFin(c,w,h,pose=0,seed=0,pivot){
 const r=guestFinRig(pivot[2]);if(!r)return;
 const lying=pose===15;
 const rate=lying?1100:pose===6?135:pose===10||pose===13?160:400;
 const beat=Math.sin(now/rate+seed*1.9);
 const [size,rest,swing]=finSwing(pose);
 const scale=size*h/r.h,angle=rest+beat*swing;
 c.save();c.translate(h*pivot[0]/1000,-h*pivot[1]/1000);c.rotate(angle);
 c.scale(scale,scale);c.drawImage(r.fin,-r.x,-r.y);c.restore()
}
function guestPose(c,look,pose,x,y,height,flip=false,id=0,rainKey='rainwalk'){
 if(look>=4&&pose>=16)pose=0;
 if(pose===21){if(rainWalker(c,look,x,y,height,flip,id,rainKey))return true;pose=1}
 let key=guestLayer(look,pose),img=guestAtlas(key);
 // Keep the current outfit while its expression sheet is decoding.
 if(!img?.naturalWidth){pose=0;key=guestLayer(look,0);img=guestAtlas(key)}
 if(!img?.naturalWidth){look=look%2;key=guestSets[0];img=guestAtlas(key)}
 if(!img?.naturalWidth)return false;
 const slot=look>=16?pose:(look%4)*4+pose%4;
 const [a,b,w,h]=guestFrames[key][slot],ratio=height/h;
 c.save();c.translate(x,y);c.scale(flip?-ratio:ratio,ratio);c.imageSmoothingEnabled=true;
 travelerFin(c,w,h,pose,id,finRoots[key][slot]);
 c.drawImage(img,a,b,w,h,-w/2,-h,w,h);
 c.restore();return true
}
function guestAction(v,s=dailyRoutes.get(v.id)){
 const q=v.outing,look=activeLook(v),stride=s?.steps.length&&!(s.rest>now),t=clock();
 const sea=surfPose(v),reaction=roadFrame(v);
 if(sea>=0)return 12+sea;
 if(reaction>=0)return 4+reaction;
 if(v.journey)return 10;
 if(q?.kind==='lease'&&!stride&&q.progress)return pierMods.leases.pose(v);
 if(q?.kind==='journal'&&q.progress&&!stride)return 19;
 if(q?.kind==='bloom'&&q.progress)return now%2200<1500?2:3;
 if(q?.kind==='move'&&q.stage==='move')return 20;
 if(q?.kind==='shop'&&q.paid)return 17;
 if(q?.kind==='thanks'&&q.paid)return 16;
 if(q?.kind==='aid'&&q.stage!=='fetch')return q.stage==='meet'?18:q.stage==='umbrella'?22:s?.room==='town'&&look<4&&wetSky(seaWeather())?21:11;
 if(!q&&look<4&&s?.room==='town'&&wetSky(seaWeather()))return 21;
 if(stride){
  const step=Math.floor(now/168)%4,daily=look<4||look>=16;
  if(s.face==='back')return daily?3:8;
  if(s.face==='front')return daily&&step%2?8:0;
  return step%2?9:step===2&&daily?2:1
 }
 if(v.greetingUntil>t)return 10;
 if(q?.kind==='return'&&q.progress)return 10;
 if(q?.kind==='sail'&&q.progress)return q.progress<.85?2:3;
 if(q?.kind==='move')return 20;
 if(q?.kind==='shop'&&q.progress)return 17;
 if(v.trial&&trialPresent(v.trial,t)&&trialAtStation(v,v.trial,s))return v.trial.done||now%2100>1450?3:2;
 if(s?.rest>now)return 11;
 if(!q&&todayWork(v)&&trialAtStation(v,v,s))return now%3000<2200?2:3;
 if(neighborLife(v)==='熟睡')return 15;
 if(!q&&look<4&&atHome(v)){
  const h=new Date(t).getHours();
  if(h===21)return 23;
  if(writtenToday(v)&&now%26000<5200)return 19
 }
 return 0
}
function guestPortraitScale(pose){return pose===15?.615:pose===13?.72:pose===12?.9:1}
function guestFace(v,c,x,y,h){
 const s=dailyRoutes.get(v.id),pose=guestAction(v,s),look=activeLook(v);
 return guestPose(c,look,pose,x,y,h*guestPortraitScale(pose),false,v.id,'rainstill')
}
function walkingGuest(v,x,y,pose=guestAction(v)){
 const s=dailyRoutes.get(v.id),look=activeLook(v),stride=s?.steps.length&&!(s.rest>now);
 const flip=pose===13?v.water.route.at(-1)?.[0]>v.x:stride?s.face==='right':pose===15?false:hero.x>s?.x;
 const gait=pose===21&&rainMoving(s,stride);
 const bob=pose===13?Math.sin(now/400+v.id)*1.25:pose===21?rainBob(gait):stride?Math.abs(Math.sin(now/107))*1.6:0;
 const height=pose===15?24:pose===13?28:pose===5?33:pose===21?rainHeight:38;
 if(!v.water)oval(x,y,pose===15?14:10,2,'#15394d44');
 if(!guestPose(ctx,look,pose,x,y-bob,height,flip,v.id,pose===21?rainStride(gait):undefined))pilgrimSprite(ctx,v.look*6,x,y,35,flip);
 const q=v.outing;
 if(q?.kind==='bloom'&&q.progress){
  frame(x-10,y-3,21,4,navy,brown);p(x-9,y-2,Math.floor(19*q.progress/bloomSeconds),2,'#85edbe');
  if(pose===3)patch(x+13,y-33,light)
 }
 if(q?.kind==='return')patch(x+12,y-28,light)
}
guestAtlas('harborwear');
for(const event of ['load','error'])art('mini').addEventListener(event,()=>{if(castReady)refreshTravelArt()});


// Both street outfits keep their own bonnet or basin until the key handover.
const roadPhases=[0,9,11,18,21,22,10,0];
const streetPoseNames=['迎面走','收步','聊天','接面包','撑伞','收伞','挥手','领钥匙'];
function extraRoadPose(v,portrait=false){
 const t=clock();
 if(!roadAlive(v)||v.water||v.dazed>t||roadUpset(v)||surfPose(v)>=0||lifting(v))return -1;
 if(v.aidFrom&&v.happy>t)return 3;
 if(v.umbrella)return wetSky(seaWeather())?4:5;
 if(v.happy>t&&!v.look)return -1;
 if(v.happy>t)return 6;
 if(v.talking&&v.wait>t||portrait&&sheet.dataset.open==='roadChat')return 2;
 if(v.path?.length&&!portrait){
  const side=v.walkFace==='left'||v.walkFace==='right';
  if(Math.floor(now/170)%2===1)return side?1:v.walkFace==='front'?0:-1
 }
 return -1
}
function streetSprite(c,look,n,x,y,h,flip=false,id=0,rainKey='rainwalk'){
 if(n===4){if(rainWalker(c,look+4,x,y,h,flip,id,rainKey))return true;n=5}
 const img=guestAtlas('roadsteps');if(!img?.naturalWidth)return false;
 const i=look*8+n,[a,b,w,k]=guestFrames.roadsteps[i],ratio=h/k;
 c.save();c.translate(x,y);c.scale(flip?-ratio:ratio,ratio);c.imageSmoothingEnabled=true;
 travelerFin(c,w,k,roadPhases[n],id,finRoots.roadsteps[i]);
 c.drawImage(img,a,b,w,k,-w/2,-k,w,k);c.restore();return true
}
function paintArrivalArt(){
 for(const el of sheet.querySelectorAll('[data-arrival]')){
  const [look,n]=el.dataset.arrival.split('-').map(Number),c=el.getContext('2d');
  c.clearRect(0,0,el.width,el.height);
  streetSprite(c,look,n,89,143,n===4?131:136)
 }
}
function arrivalGallery(){
 const markup=[0,1].map(i=>'<h3>'+(i?'顶盆':'抱碗')+' · 街角相遇</h3><div class="pilgrimGrid">'+streetPoseNames.map((s,n)=>'<div><canvas data-arrival="'+i+'-'+n+'" width="200" height="156"></canvas>'+s+'</div>').join('')+['被抱起','跌坐','抹眼泪','安心'].map((s,j)=>'<div><canvas data-feel="'+(i*4+j)+'" width="200" height="156"></canvas>'+s+'</div>').join('')+'</div>').join('');
 openPanel('旅人动作册',btn('travel/art','‹ 赶路与落水')+'<div class="row">'+btn('lantern/rainView/0','抱碗撑伞')+btn('lantern/rainView/1','顶盆撑伞')+'</div>'+markup+btn('isle/folk','去星灯旅舍看日常装','major'),'roadArt');
 paintArrivalArt();
 const moods=()=>{for(const el of sheet.querySelectorAll('[data-feel]'))momentFrame(el.getContext('2d'),+el.dataset.feel,90,145,135)};
 if(momentSheet.naturalWidth)moods();else momentSheet.addEventListener('load',moods,{once:true})
}

// The same hook stays under the hand, and the same brass cap stays above
// the head, through both strides, the passing pose and a full stop.
const rainGrip={
 rainwalk:[[32,227],[31,226],[31,210],[32,225],[30,234],[30,199]],
 rainstill:[[33,227],[32,227],[32,211],[31,226],[32,230],[31,202]],
 rainpass:[[35,227],[34,227],[37,212],[36,228],[36,230],[36,202]],
 rainother:[[34,226],[32,225],[33,211],[34,227],[34,233],[35,201]]
};
const rainArm=[.238,.230,.318,.240,.227,.255];
const rainDome=[78,100,1862,573];
const rainSteps=['rainwalk','rainpass','rainother','rainpass'];
const rainSheets=Array.from(new Set(rainSteps));
// Queued paths can pause for a conversation, a rescue or a walking
// companion. Observe world coordinates, not camera or save-file state.
const rainPositions=new WeakMap();
function rainMoving(s,planned){
 if(!s||!planned){if(s)rainPositions.delete(s);return false}
 let p=rainPositions.get(s);
 if(!p){rainPositions.set(s,{x:s.x,y:s.y,at:now});return true}
 if(now<p.at||p.x!==s.x||p.y!==s.y){p.x=s.x;p.y=s.y;p.at=now}
 return now-p.at<100
}
function rainBob(moving){return moving?1.2*Math.sin((now-84)*Math.PI/336)**2:0}
function rainStride(moving){
 if(!moving)return 'rainstill';
 for(const key of rainSheets)guestAtlas(key);
 return rainSteps[Math.floor(now/168)%4]
}
function rainWalker(c,index,x,y,total,flip,id=0,key='rainwalk'){
 if(!rainGrip[key]?.[index])return false;
 const dome=guestAtlas('raincanopy');
 let body=guestAtlas(key);
 if(!body.naturalWidth&&key!=='rainwalk'){key='rainwalk';body=guestAtlas(key)}
 if(!body.naturalWidth||!dome.naturalWidth)return false;
 const [a,b,w,h]=guestFrames[key][index],hand=rainGrip[key][index];
 const scale=total/(h*1.51),width=h*1.135,high=width*rainDome[3]/rainDome[2];
 const midX=-h*.048,midY=-h*1.142,tilt=-.128;
 // Hold a common axis across frames, even when braids change the crop.
 const gx=-h*rainArm[index],gy=hand[1]-h+6;
 const shift=gx-hand[0]+w/2;
 const tipX=midX+Math.sin(tilt)*high*.945,tipY=midY-Math.cos(tilt)*high*.945;
 c.save();c.translate(x,y);c.scale(flip?-scale:scale,scale);c.imageSmoothingEnabled=true;
 // The straight shaft aims at the cap but ends under the cloth. The real
 // handle, face, bangs and wide brims must always occlude this rear layer.
 c.save();c.lineCap='round';c.lineJoin='round';
 c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+(tipX-gx)*.9,gy+(tipY-gy)*.9);
 c.strokeStyle='#301f25';c.lineWidth=h*.025;c.stroke();
 c.strokeStyle='#a56b41';c.lineWidth=h*.014;c.stroke();
 c.restore();
 c.save();c.translate(shift,0);
 travelerFin(c,w,h,21,id,finRoots[key][index]);
 c.drawImage(body,a,b,w,h,-w/2,-h,w,h);c.restore();
 c.translate(midX,midY);c.rotate(tilt);
 c.drawImage(dome,...rainDome,-width/2,-high,width,high);
 c.restore();return true
}
