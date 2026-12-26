// Dragging keeps a free ground tile as a fallback. A second finger or a
// cancelled touch always gives control back without a throw.
let lift=null,flight=null;
function takeHold(){
 if(drag?.hit?.passenger&&!drag.moved&&!drag.rubbing&&!grouped&&fingers.size===1&&!lift)return grabTraveler(drag.hit.passenger);
 if(S.swim||!drag||drag.hit?.id!=='me'||drag.moved||drag.rubbing||grouped||fingers.size!==1||lift||flight||resting||healthState()||stunned()||dash)return;
 const [a,b]=lensCenter(),wasAuto=auto;
 cancel();rescue=null;petEffect=null;camera.x=a;camera.y=b;camera.pan=true;
 const t=performance.now();
 lift={wasAuto,x:hero.x,y:hero.y,px:drag.x,py:drag.y,at:now,t,vx:0,vy:0,swing:0,peak:0,peakAt:0};
 action='被抱起来了';voicesOnMap.delete('me');emote('me',2);
}
function moveHold(q,t=performance.now()){
 const c=lift;if(!c)return;
 const dx=q.x-c.px,dy=q.y-c.py,dt=Math.max(.012,(t-c.t)/1000);
 const vx=dx*sx/dt,vy=dy*sy/dt,acc=Math.hypot(vx-c.vx,vy-c.vy)/dt;
 if(acc>7000&&Math.hypot(vx,vy)>740){c.peakAt=t;c.peak=acc}
 c.vx=vx;c.vy=vy;c.t=t;c.px=q.x;c.py=q.y;
 c.swing=clamp(c.swing*.45-vx*.00035,-.7,.7);
 c.x=clamp(c.x+dx/magnification()/T,0,map.w-1);c.y=clamp(c.y+dy/magnification()/V,0,map.h-1)
}
function liftFloor(x,y){
 for(let r=0;r<=3;r++){
  let best=null,dist=Infinity;
  for(let i=Math.round(x)-r;i<=Math.round(x)+r;i++)for(let j=Math.round(y)-r;j<=Math.round(y)+r;j++){
   const d=Math.hypot(i-x,j-y);
   if(d<dist&&free(map,i,j)){dist=d;best={x:i,y:j}}
  }
  if(best)return best
 }
 return {x:hero.x,y:hero.y}
}
function releaseHold(allow){
 const c=lift;if(!c)return;
 if(c.passenger)return letGoTraveler(c,allow);
 lift=null;action='';follow();emote('me',0);
 if(!allow||healthState())return;
 const t=performance.now(),v=Math.hypot(c.vx,c.vy);
 const toss=v>740&&c.peak>7000&&t-c.t<108&&t-c.peakAt<165;
 const ix=Math.round(c.x),iy=Math.round(c.y);
 const dest=map===town&&swimmable(ix,iy)?{x:ix,y:iy}:liftFloor(c.x,c.y);
 if(!toss&&map===town&&swimmable(ix,iy)){if(c.wasAuto)setAuto(true);return plunge(ix,iy)}
 if(!toss){
  hero.x=dest.x;hero.y=dest.y;hero.face='front';playPose('wave',750);
  speak('me',troubled()?'请轻一点。':'脚碰到地面啦。',2400);save();return
 }
 const dx=c.vx/sx/T,dy=c.vy/sy/V,len=Math.hypot(dx,dy),dir={x:dx/len,y:dy/len};
 let x=dest.x,y=dest.y,blocked=false;
 for(let i=0;i<Math.min(90,v/23);i++){
  const a=x+dir.x*.08,b=y+dir.y*.08;
  if(!(map===town&&swimmable(Math.round(a),Math.round(b)))&&dashContact(a,b,dir)&&!(map===town&&swimmable(Math.round(a+dir.x*.28),Math.round(b+dir.y*.28))&&free(map,Math.round(a),Math.round(b)))){blocked=true;break}
  x=a;y=b
 }
 const end=map===town&&swimmable(Math.round(x),Math.round(y))?{x:Math.round(x),y:Math.round(y)}:liftFloor(x,y);
 flight={wasAuto:c.wasAuto,x:dest.x,y:dest.y,ex:end.x,ey:end.y,at:now,span:380+Math.hypot(x-dest.x,y-dest.y)*40,
  hurt:Math.min(36,9+Math.round(v/170)+(blocked?9:0)),dir:dir.x<0?-1:1};
 hero.x=dest.x;hero.y=dest.y;action='失去平衡';voicesOnMap.delete('me')
}
function land(){
 if(!flight)return;
 const f=flight;flight=null;action='';
 if(map===town&&swimmable(f.ex,f.ey)){if(f.wasAuto)setAuto(true);return plunge(f.ex,f.ey,true)}
 const spot=liftFloor(f.ex,f.ey);hero.x=spot.x;hero.y=spot.y;
 const loss=Math.min(S.hp,f.hurt),sadness=Math.min(26,S.mood),distrust=Math.min(12,S.trust);
 S.hp-=loss;injured('throw','落地');mood(-26);trustEvent('throw',-12);upset(-26,'throw');S.cryUntil=clock()+24000;
 S.bleedUntil=clock()+14000;S.thought='摔得好疼，我有点怕再被抱起来。';
 fx={x:hero.x,y:hero.y,t:now};knock={start:now-270,end:now+2400,sign:f.dir,hard:true};
 emote('me',3);keep('me','被甩出去摔疼了，希望下次能轻轻放下。');checkCare(false);
 launchRescue(loss,true);
 speak('me','好疼……下次请轻轻放我下来。',6000);
 log('摔伤了　生命 −'+loss+' · 心情 −'+sadness+' · 信任 −'+distrust)
}
function carryTick(dt){
 tickRoad();
 if((drag?.hit?.passenger||drag?.hit?.id==='me')&&!lift&&performance.now()-drag.at>475)takeHold();
 if(lift){
  if(!lift.passenger&&healthState()){releaseHold(false);return}
  const c=lift;c.swing*=Math.exp(-dt*4);
  // Scroll at the edges while keeping the carried figure under the finger.
  for(const [key,p,size,unit,max] of [['x',c.px,vw,T,map.w],['y',c.py,vh,V,map.h]]){
   const d=clamp((p/size-.88)*10,0,1)-clamp((.12-p/size)*10,0,1);
   const delta=clamp(camera[key]+dt*7*d/magnification(),0,max-1)-camera[key];
   camera[key]+=delta;c[key]=clamp(c[key]+delta,0,max-1)
  }
 }
 if(flight){
  const f=flight,u=clamp((now-f.at)/f.span,0,1);
  hero.x=f.x+(f.ex-f.x)*u;hero.y=f.y+(f.ey-f.y)*u;
  if(u>=1||healthState())land()
 }
}
function airborne(){
 if(lift?.passenger||roadAir)return carriedTraveler();
 const a=lift||flight;if(!a)return;
 const u=lift?0:clamp((now-a.at)/a.span,0,1);
 const x=((lift||hero).x+.5)*T,y=((lift||hero).y+.84)*V;
 const h=lift?10*ease((now-a.at)/230)+Math.sin(now/185)*1.2:10*(1-u)+Math.sin(u*Math.PI)*18;
 const swing=lift?a.swing+Math.sin((now-a.at)/190)*.12:a.dir*u*1.15;
 ctx.save();oval(x,y,8,2,'#17385246');
 ctx.translate(x,y-h-35);ctx.rotate(swing);
 const n=lift&&now-a.at>900&&pressure()<20&&Math.abs(swing)<.25?7:6;
 if(!(dressIndex()&&wearScene(0,35,39,n===7?3:0,false,n===7?'lift':'ouch'))&&(prefs.model!=='hd'||!drawFrame(ctx,{key:'round',n,h:39,lift:0},0,35)))person(0,35,'me','front');
 ctx.restore()
}
function distress(x,y){
 const still=startled.freeze&&now-startled.at>1300;
 if(still){
  if(prefs.model!=='hd'||!drawFrame(ctx,{key:'quiet',n:1,h:26,lift:0},x,y)){
   ctx.save();ctx.translate(x+16,y-8);ctx.rotate(-Math.PI/2);person(0,0,'me','front');ctx.restore()
  }
  if(now%1500<850)for(let j=0;j<3;j++)p(x-5+j*5,y-32,2,2,navy);
  return
 }
 const dx=Math.sin(now/32)*1.15;
 if(prefs.model!=='hd'||!drawFrame(ctx,{key:'round',n:8,h:36,lift:0},x+dx,y))person(x+dx,y,'me','front');
 for(const s of [-1,1]){p(x+dx+16*s,y-17,1,5,navy);p(x+dx+18*s,y-19,1,5,white)}
}
