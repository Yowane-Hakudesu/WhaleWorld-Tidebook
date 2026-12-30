// World-space controls. All gesture endpoints are in logical canvas pixels.
const fingers=new Map();
let pinch=null,zoomUntil=0,petEffect=null,grouped=false;
function magnification(){
 if(Number.isInteger(map.shelfIndex))return Math.min(vw/(map.w*T+6),vh/(map.h*V+40))*clamp(prefs.zoom,.55,3.8);
 return (map===town?1:Math.min(vw/(13*T+18),vh/(17*V)))*clamp(prefs.zoom,.55,3.8)}
function lensCenter(){
 if(camera.pan)return [camera.x,camera.y];
 if(resting&&prefs.zoom>1.01)return [resting.o.cx,resting.o.fy-1];
 if(camera.offset)return [hero.x+camera.offset.x,hero.y+camera.offset.y];
 if(map!==town&&prefs.zoom<=1.01)return Number.isInteger(map.shelfIndex)?[(map.w-1)/2,(map.h-1)/2]:[6,7];
 return [hero.x,hero.y]
}
function panTo(x,y){
 camera.offset=null;camera.pan=true;camera.x=clamp(x,-.25,map.w-.75);camera.y=clamp(y,-.25,map.h-.75);
 $('focusBtn').hidden=false
}
function pointOf(e){
 const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)/sx,y:(e.clientY-b.top)/sy}
}
function pair(){
 const [a,b]=fingers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(5,Math.hypot(a.x-b.x,a.y-b.y))}
}
function beginPinch(){
 if(lift)releaseHold(false);
 const {x,y,d}=pair(),z=magnification();
 pinch={d,z:prefs.zoom,x:(x-ox)/z/T-.5,y:(y-oy)/z/V-.5};drag=null;grouped=true
}
function zoomTo(x,y,z,anchor){
 prefs.zoom=clamp(z,.55,3.8);
 const zoom=magnification();
 panTo(anchor.x-(x-vw/2)/(T*zoom),anchor.y-(y-vh*.51)/(V*zoom));
 const tag=$('zoomTag');tag.textContent=Math.round(100*prefs.zoom)+'%';tag.hidden=false;zoomUntil=now+1250
}
function finishZoom(){
 // Keep following a close-up without snapping the pinch midpoint back to centre.
 const x=camera.x-hero.x,y=camera.y-hero.y,z=magnification();
 if(!resting&&camera.pan&&Math.abs(x*T*z)<vw*.34&&Math.abs(y*V*z)<vh*.25){
  camera.offset={x,y};camera.pan=false
 }
 save()
}
function residentFacing(o){
 // Preserve the route heading for the single idle frame between two steps.
 if(!o.walk&&(o.watchSeaUntil>now||stroll?.plans[o.id]||strollReturns.has(o)))return o.face;
 const dx=hero.x-o.x;
 return o.walk?o.face:Math.abs(hero.y-o.y)<1.5&&Math.abs(dx)<3&&Math.abs(dx)>.65?dx<0?'left':'right':'front'
}
function characterAt(point){
 if(resting)return null;
 if(S.swim){
  const z=magnification();
  return Math.abs((point.x-ox)/z-(hero.x+.5)*T)<17&&Math.abs((point.y-oy)/z-(hero.y+.84)*V+10)<22?{id:'me',zone:'head'}:null
 }
 const z=magnification(),x=(point.x-ox)/z,y=(point.y-oy)/z;
 if(S.echo&&Math.abs(x-(hero.x+.5)*T)<16&&Math.abs(y-(hero.y+.84)*V+27)<24)return {id:'me',zone:'head'};
 const list=[{id:'me',cx:hero.x,fy:hero.y},...(map===town?streetResidents():[])].sort((a,b)=>b.fy-a.fy);
 for(const o of list){
  const dx=x-Math.round((o.cx+.5)*T),dy=Math.round((o.fy+.84)*V)-y;
  const me=o.id==='me',face=me?hero.face:residentFacing(o);
  const f=prefs.model==='hd'?fullPose(o.id,face,motion(o.id)):null;
  const h=f?f.h:37;
  const hasTail=me?(f?!(f.key==='turn'&&f.n===0):face!=='back'):o.id==='rin'&&!!f;
  const tailX=(f?f.flip:face==='right')?-dx:dx;
  if(dy< -1||dy>h+1)continue;
  const tail=hasTail&&dy<h*.43&&dy>2&&tailX>h*.174&&tailX<h*.5;
  if(!tail&&Math.abs(dx)>(dy>h*.44?.31:.25)*h)continue;
  return {id:o.id,zone:tail?'tail':dy>h*.45?'head':'body'}
 }
}
function pet(hit){
 const {id,zone}=hit,me=id==='me';
 if(condition==='ghost')return me?care():ghostChat(id);
 if(me&&condition&&condition!=='sad')return care();
 if(petEffect&&now-petEffect.start<850)return;
 const t=clock(),last=S.petting[id]||0,tooSoon=last>t-3600;
 S.petting[id]=t;
 if(me&&(condition==='sad'||troubled()||pressure()>=40)){
  const gentle=!(S.soothedUntil>t);
  petEffect={id,zone,start:now,shy:!gentle};
  if(gentle){
   S.soothedUntil=t+20000;
   mood(zone==='head'?6:4);strain(-5);trustEvent('pet',1);
   S.cryUntil=Math.min(S.cryUntil||0,t+2000);checkCare(false);
   keep('me','心情不好时，你轻轻摸了摸我，心里踏实了一点。')
  }
  const words=!gentle?'让我再缓一会儿就好。':zone==='head'?'嗯……谢谢你陪着我。':'轻轻的就好。我好多了。';
  if(prefs.bubbles)speak('me',words,3600);else show(words,3600);
  save();return
 }
 const shy=tooSoon||(me?S.trust<30:S.cool[id]>t),who=people[id][0];
 const lines=me?{head:'再摸一下嘛，发带歪了也没关系。',body:'嘿嘿，裙摆上沾了颗小沙子。',tail:'咦！尾巴尖最怕痒啦！'}:{
  head:({momo:'贝壳发夹没有松吧？',lulu:'今天的花是刚摘的哦。',shio:'我的帽子里还藏着海风。',rin:'耳朵会动的，轻一点！',yuki:'草帽上有麦穗，别扎到手。',nana:'小心我的发簪呀。',bubble:'小海豹也喜欢被摸摸头。',sora:'嘿，船长帽要戴正。'})[id],
  body:'嗯？找我有事吗？',tail:'喵！留点距离嘛。'
 };
 const text=shy?'先让我安静一会儿吧。':lines[zone];
 petEffect={id,zone,start:now,shy};emote(id,shy?3:zone==='tail'?2:1);
 if(!shy){
  if(t-last>(me?20000:60000)){if(me){mood(2);trustEvent('pet',1)}else bond(id,1)}
  if(me&&!walking&&!dash)playPose(zone==='tail'?'jump':'wave',1000);
  if(!me){places[id].greetUntil=now+1500;places[id].nextWalk=now+2200}
 }
 if(!me&&prefs.bubbles)speak(id,text,3600);else show(who+'　'+text,3400);save()
}
function drawPet(){
 if(!petEffect)return;
 const {id,zone,start,shy}=petEffect,t=(now-start)/1400;
 if(t>=1){if(!shy&&S.moods[id]=== (zone==='tail'?2:1))emote(id,0);petEffect=null;return}
 if(id!=='me'&&map!==town)return;
 const o=id==='me'?{cx:hero.x,fy:hero.y}:places[id],x=(o.cx+.5)*T+13+Math.sin(t*5)*2,y=(o.fy+.84)*V-37-14*t;
 ctx.save();ctx.globalAlpha=1-t*t;
 if(shy||zone==='tail'){patch(x,y,light);patch(x-5,y-5,white)}
 else for(const [j,w] of [0,1,2,3,2,1,0].entries()){if(j===0){p(x-2,y,2,1,'#ff8a80');p(x+1,y,2,1,'#ff8a80')}else p(x-w,y+j,w*2+1,1,j<3?'#ffa397':'#ed6762')}
 ctx.restore()
}
cv.addEventListener('pointerdown',e=>{
 if(flight)return;
 enableSounds();
 if(!sheet.hidden){closePanel();return}
 cv.setPointerCapture(e.pointerId);
 const q=pointOf(e);fingers.set(e.pointerId,q);
 if(fingers.size>1){beginPinch();return}
 const [a,b]=lensCenter();
 drag={...q,a,b,at:performance.now(),moved:false,hit:aiming?null:travelerAt(q)||characterAt(q)}
});
cv.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;
 const q=pointOf(e);fingers.set(e.pointerId,q);
 if(pinch&&fingers.size>=2){const m=pair();zoomTo(m.x,m.y,pinch.z*m.d/pinch.d,pinch);return}
 if(!drag||grouped)return;
 if(!lift&&performance.now()-drag.at>=475)takeHold();
 if(lift){moveHold(q);return}
 const dx=q.x-drag.x,dy=q.y-drag.y,len=Math.hypot(dx*sx,dy*sy);
 if(drag.hit&&!drag.moved&&len<=Math.max(21,16*magnification()*sx)){
  if(len>6)drag.rubbing=true;
  return
 }
 if(len>7)drag.moved=true;
 if(drag.moved)panTo(drag.a-dx/T/magnification(),drag.b-dy/V/magnification())
});
function releasePointer(e){
 if(!fingers.has(e.pointerId))return;
 fingers.delete(e.pointerId);
 if(grouped){
  if(fingers.size>=2)beginPinch();else pinch=null;
  if(!fingers.size){grouped=false;finishZoom()}
  return
 }
 const d=drag;drag=null;
 if(lift){releaseHold(e.type==='pointerup');return}
 if(!d||d.moved||e.type!=='pointerup')return;
 const q=pointOf(e);
 if(S.swim){if(d.hit){if(performance.now()-d.at>=475)pullOut();else show('长按溟月就能将她捞上岸。')}else press(q.x,q.y);return}
 if(d.hit&&!d.rubbing&&performance.now()-d.at<300&&showOffer(d.hit.passenger?visitorId(d.hit.passenger):d.hit.id))return;
 if(d.hit?.passenger)return travelPanel(d.hit.passenger.id);
 if(d.hit&&!stunned()&&(d.hit.id==='me'||d.rubbing||performance.now()-d.at>=300)){pet(d.hit);return}
 if(d.hit&&!stunned())return go(d.hit.id);
 press(q.x,q.y)
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(name,releasePointer);
function resetFingers(){if(lift)releaseHold(false);fingers.clear();pinch=drag=null;grouped=false}
window.addEventListener('blur',resetFingers);
cv.addEventListener('wheel',e=>{
 if(!sheet.hidden)return;
 e.preventDefault();const q=pointOf(e),z=magnification();
 zoomTo(q.x,q.y,prefs.zoom*Math.exp(-e.deltaY*.0016),{x:(q.x-ox)/z/T-.5,y:(q.y-oy)/z/V-.5});finishZoom()
},{passive:false})
