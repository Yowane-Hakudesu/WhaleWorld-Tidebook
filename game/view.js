function person(x,y,id,face='front'){
 const [shade,hair,shine,edge]=design[id];
 const side=face=='left'||face=='right',back=face=='back',step=id=='me'&&(walking||dash)?[0,1,0,-1][Math.floor(hero.step)%4]:Math.round(Math.sin(places[id]?.stride||0));
 ctx.save();ctx.translate(x,y);if(face==='right')ctx.scale(-1,1);
 oval(0,0,10,2,'#173e513f');
 for(let i of [-1,1]){
  let a=side?step*i*4-2:i*3-1,dy=step&&i==step?-2:0;
  p(a-1,-8,4,8+dy,edge);p(a,-6,2,4+dy,white);p(a-2,-2+dy,5,2,edge)
 }
 ctx.translate(0,step?-1:0);
 if(id=='me'){
  ctx.save();ctx.translate(5,-7);ctx.rotate(tailAngle());ctx.translate(-5,7);
  const k=side?0:1;for(let i=0;i<9;i++)p(4+i,-9+Math.floor(Math.sin(i/3)*2),2,4,shade);
  p(11,-10,4,4,shade);p(13,-14+k,3,6,shade);p(10,-15+k,4,3,shade);p(15,-13+k,3,3,shade);p(13,-11,2,1,shine);ctx.restore()
 }
 oval(0,-17,10,11,edge);oval(0,-17,9,10,shade);
 for(let j=0;j<=10;j++){let r=4+Math.floor(j*.4);p(-r-1,-16+j,2*r+3,2,edge);p(-r,-16+j,2*r+1,1,j>8?cream:hair)}
 if(!back){p(side?-6:-4,-13,side?4:9,6,white);p(side?-6:-3,-16,5,3,cream);p(side?-6:-1,-15,3,2,shade)}
 for(let i of [-1,1]){
   if(!side||i==1){let a=side?-1:i*6-2;frame(a,-15,5,7,white,edge);p(a+1,-10,3,2,'#fbd1ad')}
 }
 if(id!=='me')townCostumes.pixel(id,side,back);
 oval(0,-23,11,10,edge);oval(0,-23,10,9,hair);p(-7,-28,14,2,shine);p(-5,-29,8,1,shine);
 for(let i of [-1,1]){let xx=i==1?8:-13;p(xx,-23,6,3,shade);p(xx+i*2,-23,3,2,edge)}
 if(!back){
  let xx=side?-10:-8;
  oval(side?-4:0,-21,side?6:8,6,'#ffd7b5');p(xx+2,-23,side?9:13,5,'#ffe0be');
  for(let i of side?[-7]:[-4,4]){
   const blink=S.moods[id]===1||(Math.floor(now+id.length*275)%4100)<130;
   p(i-1,-21,3,blink?1:4,edge);if(!blink){p(i,-20,1,2,shade);p(i,-21,1,1,white)}
   p(i-1,-17,3,1,'#f9ab95')
  }
  p(side?-10:-1,-17,2,S.moods[id]===2?2:1,'#b0655a');if(S.moods[id]===3)p(-5,-18,1,2,'#6bb3ff');
  for(let i=0;i<5;i++)p(xx+3*i,-27,4,4+(i==2?3:i%2),hair);
  p(side?1:7,-25,3,10,hair);p(side?2:8,-23,1,6,shine);if(!side)p(-9,-25,3,8,hair)
 }else{p(-8,-21,17,7,hair);p(-7,-14,14,2,shine);if(id=='me'){p(-1,-12,4,7,blue);p(-4,-6,10,2,navy);p(-5,-8,3,3,navy);p(5,-8,3,3,navy)}}
 for(let j=-3;j<=3;j++){let v=-34+Math.floor(j*j*.43);p(j*2-1,v,3,3,id=='shio'?navy:cream)}
 if(id==='me'&&dressIndex())pixelWear(dressIndex(),side,back);
 else if(id=='me'){p(0,-36,2,3,shade);p(-3,-37,4,1,shade);p(-4,-36,1,2,shade)}
 if(id=='momo'||id=='lulu'){p(6,-29,4,5,'#fed681');p(10,-29,3,5,'#f6b874');patch(9,-27,cream)}
 ctx.restore()
}
// Build each static decoration once at native pixel scale. Composite in the
// normal depth order so the player can still go behind buildings and trees.
const props=new Map();
function drawProp(o,x,y){
 const t=o.type, key=t==='tree'?t+(o.x+o.y):t==='farm'?t+wet:t;
 let img=props.get(key);
 if(!img){
  img=document.createElement('canvas');
  const treeOnly=t==='tree';
  img.width=treeOnly?44:112;img.height=treeOnly?58:122;
  const old=ctx;
  try{
   ctx=img.getContext('2d');
   const a=img.width/2,b=img.height-10;
   if(t==='home'||t==='shop')building(a,b,t==='shop');
   else if(t==='tower')lighthouse(a,b);
   else if(treeOnly)tree(a,b,o.x+o.y);
   else special(o,a,b)
  }finally{ctx=old}
  props.set(key,img)
 }
 ctx.drawImage(img,x-img.width/2,y-img.height+10);skyProp(o,x,y)
}
function draw(o){
 const x=Math.round(o.cx*T+T/2),y=Math.round((o.fy+.84)*V),t=o.type;
 ctx.save();
 if(t==='npc'&&Math.abs(o.cx-hero.x)<.85&&o.fy>hero.y&&o.fy-hero.y<2.55)ctx.globalAlpha=.48;
 if(o.solid&&t!='npc'&&hero.x>=o.x-.6&&hero.x<=o.x+o.w-.4&&hero.y<o.y&&hero.y>o.y-4)ctx.globalAlpha=.54;
 if(map===town&&t==='lamp'&&pierMods.skies?.covers?.(x,y))ctx.globalAlpha=.11;
 if(map===town&&(t==='tree'||t==='lamp')&&(weather==='大风'||stormSky())){ctx.translate(x,y);ctx.rotate((t==='tree'?.047:.066)*(.9+.57*Math.sin(now/235+x*.018)));ctx.translate(-x,-y)}
 if(t==='wild'||t==='deco'||t==='lodger')drawIslandObject(o,x,y);
 else if(t==='host')drawGuest({id:map.host,face:hero.x<o.cx?'left':'right',sat:!offering},x,y);
 else if(t==='traveler')drawTraveler(o,x,y);
 else if(t==='bed')drawCot(o,x,y);
 else if(t==='pool')drawOnsen(o,x,y);
 else if(t==='home'||t==='shop'||t==='tree'||t==='tower'||t==='farm'||(halls[t]&&t!=='mill'))drawProp(o,x,y);
 else if(t==='visitor')drawGuest(o,x,y);
 else if(t==='npc'){
  if(o.shove&&now-o.shove.at<450)ctx.translate(o.shove.dir*5*Math.sin(Math.PI*(now-o.shove.at)/450),0);
  if(!toppledResident(o,x,y)&&!friendPose(o,x,y))actor(x,y,o.id,residentFacing(o))}
 else if(t==='hero'){if(S.swim)drawSwimmer(x,y);else if(!resting&&(!lift||lift.passenger)&&!flight){if(livingPose()||dressIndex()||S.held&&quantity(S.held)||!dailyMotion(x,y))actor(x,y,'me',hero.face);drawHealthFX(x,y)}}
 else if(t==='fountain')fountain(x,y);
 else special(o,x,y);
 if(map===home){if(t==='table')paintOwnDisplay(o,x,y);if(t==='bed'||t==='window')paintHomeLife(o,x,y)}
 if(t==='bench'&&resting?.o===o)sitBench(x,y);
 if(map.lantern||maps[o.id]?.lantern)paintLanternHome(o,x,y);
 for(const m of pierDetails)m.after(o,x,y);
 ctx.restore()
}
let hits=[],vw=0,vh=0,density=2;
const overlay=$('labels'),ui=overlay.getContext('2d');
const coverNodes=[...document.querySelectorAll('.hud>*,.bar,#wallet,#care,#hint,#focusBtn,#shelfPin')];
let blocked=[];
function measureControls(){
 const top=cv.getBoundingClientRect().top;
 blocked=coverNodes.filter(el=>!el.hidden).map(el=>el.getBoundingClientRect()).filter(r=>r.height).map(r=>[r.left-4,r.top-top-4,r.right+4,r.bottom-top+4]);
}
const controlsObserver=new ResizeObserver(measureControls);
coverNodes.forEach(el=>controlsObserver.observe(el));
function resize(){
 measureControls();
 const b=cv.getBoundingClientRect(),ratio=b.height/b.width;
 if(!b.width||!b.height)return;
 const w=window.whalePC?Math.max(220,Math.round(b.width/Math.max(1.65,Math.min(2.6,b.height/340)))):Math.max(210,Math.min(305,Math.round(468/ratio)));
 vw=w;vh=Math.round(w*ratio);density=prefs.model==='hd'?Math.min(3,Math.max(2,Math.round(b.width/w*window.devicePixelRatio))):1;
 const scale=Math.max(1,Math.min(2,window.devicePixelRatio));
 const ow=Math.round(b.width*scale),oh=Math.round(b.height*scale);
 // Setting even the same width clears a canvas. Repaint both layers before
 // the browser presents this layout, including on throttled panel frames.
 if(cv.width===vw*density&&cv.height===vh*density&&overlay.width===ow&&overlay.height===oh)return;
 cv.width=vw*density;cv.height=vh*density;
 overlay.width=ow;overlay.height=oh;
 ui.setTransform(scale,0,0,scale,0,0);
 g.imageSmoothingEnabled=false;
 if(window.whalePC)render()
}
function render(){
 if(!sheet.hidden&&sheet.dataset.open==='pocketpose')paintPreview();
 if(!sheet.hidden&&sheet.dataset.open==='lifeStudy')paintLivingCards();
 const w=vw,h=vh,out=map===town;
 const zoom=magnification();
 sx=cv.clientWidth/w;sy=cv.clientHeight/h;
 let [qx,qy]=lensCenter();
 if(now>zoomUntil)$('zoomTag').hidden=true;
 ox=Math.round(w/2-(qx+.5)*T*zoom);oy=Math.round(h*.51-(qy+.5)*V*zoom);
 shakeOffset();g.setTransform(density,0,0,density,0,0);
 ui.clearRect(0,0,cv.clientWidth,cv.clientHeight);
 p(0,0,w,h,out?'#54b6c5':'#344b56');
 if(!out){for(let y=0;y<h;y+=10)for(let x=0;x<w;x+=10)if((x+y)%20===0)p(x,y,10,10,'#374f59')}
 g.setTransform(zoom*density,0,0,zoom*density,ox*density,oy*density);
 const lx=Math.max(0,Math.floor(-ox/zoom)),ly=Math.max(0,Math.floor(-oy/zoom));
 const lw=Math.min(map.bg.width-lx,Math.ceil(w/zoom)+2),lh=Math.min(map.bg.height-ly,Math.ceil(h/zoom)+2);
 if(lw>0&&lh>0)g.drawImage(map.bg,lx,ly,lw,lh,lx,ly,lw,lh);
 const left=Math.floor(-ox/(T*zoom))-1,top=Math.floor(-oy/(V*zoom))-1,right=left+Math.ceil(w/(T*zoom))+3,bottom=top+Math.ceil(h/(V*zoom))+3;
 if(out)beginWaterEffects();
 if(out)for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
  const c=cell(map,i,j);
  if(!c||c.kind==='sea'||c.kind==='pond'){
   const r=seed(i,j,4),k=Math.sin(now/780+r*17);
   if(c&&c.kind==='sea')reefFish(i,j,r);
   skyWater(i,j,r,k);
   if(k>.2)p(i*T+Math.floor(k*3),j*V+5,Math.round(k*5),1,'#b0e2dc');
   if(!c)p(i*T+6,j*V+10,3,1,'#69c7cf')
  }else if(c.kind==='stone'&&wetSky()&&seed(i,j,7)>.54)p(i*T+4,j*V+11,8,1,'#e4f6ff91')
 }
 if(out)endWaterEffects();
 if(path.length){
  for(let [x,y] of path){p(x*T+8,y*V+7,3,3,'#578c8170');p(x*T+8,y*V+6,2,2,white)}
  let [a,b]=path[path.length-1];oval(a*T+9,b*V+7,5,3,cream);oval(a*T+9,b*V+7,3,2,'#f29b56')
 }
 if(out)drawTide(left,top,right,bottom);
 for(const m of pierPainters){ctx.save();m.draw(ctx);ctx.restore()}
 const objects=map.things.filter(o=>actorPresent(o)&&o.cx>left-4&&o.cx<right+4&&o.fy>=top-2&&o.fy<bottom+7);
 if(out)visibleTravelers(objects,left,top,right,bottom);
 islandActors(objects);
 if(map===home&&guest)objects.push({...guest,type:'visitor'});
 objects.push({type:'hero',cx:hero.x,fy:hero.y});if(out)pierMods.skies?.shadows?.(objects);
 objects.sort((a,b)=>(stunned()||condition==='ghost')&&a.type==='hero'?1:(stunned()||condition==='ghost')&&b.type==='hero'?-1:(a.type==='farm'?-1:a.fy)-(b.type==='farm'?-1:b.fy));objects.forEach(draw);drawBird();drawPet();offerFX();airborne();showThought();
 if(out&&!pierMods.skies?.wash?.(objects,w,h,zoom)&&skyDark()){
   p(-ox/zoom,-oy/zoom,Math.ceil(w/zoom)+2,Math.ceil(h/zoom)+2,'#15204e50');
   for(const o of objects.filter(o=>o.type==='lamp'||maps[o.id]&&pierMods.shops?.lit?.(o.id)!==false)){
    let a=o.cx*T+9,b=(o.fy+.8)*V-20;oval(a,b,19,17,'#ffc64f27');oval(a,b,10,10,'#ffe58740');patch(a,b-3,light)
   }
 }
 if(out)drawDay(w,h,zoom);
 if(out)skyOverlay(w,h,zoom);
 if(out)pierMods.skies?.air?.(w,h,zoom);
 photoFrame();
 if(debug){
  for(const c of map.cells)if(c.x>=left&&c.x<=right&&c.y>=top&&c.y<=bottom){const x=c.x*T,y=c.y*V;if(c.solid)p(x,y,T,V,'#df40565e');else{p(x,y,T,1,'#176d793d');p(x,y,1,V,'#176d793d')}}
  for(const o of objects)if(o.label)frame(o.gx*T+6,o.gy*V+5,7,6,'#52fff3',navy);
  oval((hero.x+.5)*T,(hero.y+.78)*V,4,2,'#ffe530')
 }
 g.setTransform(density,0,0,density,0,0);
 hits=[];
 const centers=[],talkBoxes=drawVoices(zoom);
 // On a small screen even another marker's pointer must stay off a raised umbrella.
 for(const o of objects)if(o.v&&o.height===rainClearance){
  const cx=(ox+(o.cx+.5)*T*zoom)*sx,fy=oy+(o.fy+.84)*V*zoom;
  talkBoxes.push([cx-22*zoom*sx,(fy-57*zoom)*sy,cx+22*zoom*sx,(fy-2*zoom)*sy])
 }
 for(let o of objects){
   if(!o.label||resting?.o===o)continue;
   const x=Math.round(ox+(o.cx+.5)*T*zoom),b=Math.round(oy+(o.fy+.84)*V*zoom);
   const dy=halls[o.id]?42:({lodger:o.height||39,wild:20,deco:23,host:43,traveler:o.height,npc:prefs.model==='hd'?51:44,home:39,shop:39,tower:72,fountain:47,farm:50,scope:38,bed:57,counter:38,shelf:53,table:map.lantern||map.loft?60:map===home&&S.ownWish?.display?54:37,window:31,exit:1,bench:20,dockpost:20,shell:18})[o.type]||25;
   let y=Math.round(b-dy*zoom-5);
   if(o.v&&dy===rainClearance)y=Math.min(y,Math.floor(b-57*zoom-19/sy));
   hits.push({x,y:b-dy*zoom*.45,a:Math.max(11,o.w*T*.46*zoom),b:Math.max(11,dy*.48*zoom),o});
   if(o.type==='traveler'&&!roadAlive(o.v))continue;
   const dist=Math.hypot(o.gx-hero.x,o.gy-hero.y);
   if(o.id==='fountain'&&!debug&&dist>2.7)continue;
   const hx=ox+(hero.x+.5)*T*zoom,hy=oy+(hero.y+.84)*V*zoom;
   if(Math.abs(x-hx)<22*zoom&&y>hy-54*zoom&&y<hy+7)y=Math.round(hy-55*zoom-5);
   if(!prefs.marks||y*sy<16||x<10||x>w-10||y*sy>cv.clientHeight-18)continue;
   if(centers.some(([cx,cy])=>Math.abs(x-cx)<35&&Math.abs(y-cy)<13))continue;
   centers.push([x,y]);
   const size=cv.clientWidth<355?12:13,ww=o.label.length*size+16;
   const px=clamp(Math.round(x*sx),ww/2+3,cv.clientWidth-ww/2-3),py=Math.round(y*sy);
   if((lift||flight)&&Math.abs(x-ox-((lift||hero).x+.5)*T*zoom)<36*zoom&&Math.abs(y-oy-((lift||hero).y+.84)*V*zoom+36*zoom)<40*zoom)continue;
   if(talkBoxes.some(([l,t,r,b])=>px+ww/2>l&&px-ww/2<r&&py+16>t&&py-12<b))continue;
   if(blocked.some(([l,t,r,b])=>px+ww/2>l&&px-ww/2<r&&py+16>t&&py-12<b))continue;
   ui.fillStyle=o.type==='npc'?'#274563e8':'#254e4be8';
   ui.beginPath();if(ui.roundRect)ui.roundRect(px-ww/2,py-11,ww,22,6);else ui.rect(px-ww/2,py-11,ww,22);ui.fill();
   ui.beginPath();ui.moveTo(px-4,py+10);ui.lineTo(px+4,py+10);ui.lineTo(px,py+15);ui.fill();
   ui.font='bold '+size+'px "Microsoft YaHei",sans-serif';ui.fillStyle='#fff9d9';ui.textAlign='center';ui.textBaseline='middle';ui.fillText(o.label,px,py+1);
   hits.push({x:px/sx,y,a:(ww/2+2)/sx,b:15/sy,o})
 }
}
function press(x,y){
 if(S.swim)return paddle(Math.floor((x-ox)/magnification()/T),Math.floor((y-oy)/magnification()/V));
 if(flight||lift||roadAir)return;
 const message=!aiming&&speechTargets.find(b=>between(x*sx,b.left,b.left+b.bw)&&between(y*sy,b.y,b.y+b.bh));
 if(message){
  const text=voicesOnMap.get(message.id)?.text;
  voicesOnMap.delete(message.id);
  if(showOffer(message.id))return;
  if(message.id.startsWith('wander'))return travelPanel(+message.id.slice(6));
  if(sideTalk&&now<sideTalk.end&&[sideTalk.a,sideTalk.d].includes(message.id))return openNotebook('talks');
  chat(message.id);
  if(text&&!pending[message.id]&&!condition)$('line').textContent=text;
  return
 }
 if(map===home&&guest&&Math.abs(x-ox-(guest.cx+.5)*T*magnification())<13*magnification()&&Math.abs(y-oy-((guest.fy+.84)*V-20)*magnification())<21*magnification())return showOffer(guest.id)||chat(guest.id);
 if(!aiming){
  const h=hits.slice().reverse().find(h=>h.o.type==='traveler'&&Math.abs(x-h.x)<=h.a&&Math.abs(y-h.y)<=h.b);
  if(h)return showOffer(visitorId(h.o.v))||travelPanel(h.o.v.id)
 }
 if(healthState()&&condition!=='ghost')return care();
 if(stunned())return show('有点晕，缓一下就起来。');
 const zoom=magnification();
 if(aiming){sprint((x-ox)/zoom/T-.5,(y-oy)/zoom/V-.5);return}
 if(map===town&&condition!=='ghost'&&touchFind((x-ox)/zoom/T,(y-oy)/zoom/V))return;
 const target=hits.slice().reverse().find(o=>Math.abs(x-o.x)<=o.a&&Math.abs(y-o.y)<=o.b);
 if(target){const o=target.o;if(showOffer(o.type==='host'?map.host:o.v?visitorId(o.v):o.id))return;if(o.type==='wild')return watchWild(o);if(o.type==='lodger')return newNeighbor(o.v.id);go(o.id);return}
 if(map===town&&pierMods.shoals?.touch?.((x-ox)/zoom/T,(y-oy)/zoom/V))return;
 const tx=Math.floor((x-ox)/zoom/T),ty=Math.floor((y-oy)/zoom/V);
 if(condition==='ghost'){cancel();drift(tx,ty);return}
 if(resting?.o.id==='bed'&&cell(map,tx,ty)?.solid&&between(tx,1,3)&&between(ty,2,5))return turnInBed();
 if(map===town&&swimmable(tx,ty))return goSwimming(tx,ty);
 if(!free(map,tx,ty)){show('这里有障碍，点旁边的地面就能绕过去。',1700);return}
 wakeReaction();cancel();route(tx,ty)
}
let paintDue=0;
function loop(t){
 if(paused||window.whalePC&&(document.hidden||window.pcBackground)){frameT=0;requestAnimationFrame(loop);return}
 // A panel never changes the foreground frame budget. On high refresh
 // displays keep the deadline aligned instead of skipping every other vsync.
 const period=1000/60;
 if(frameT&&t+1<paintDue){requestAnimationFrame(loop);return}
 paintDue=frameT&&t-paintDue<period?paintDue+period:t+period;
 const elapsed=frameT?Math.min(t-frameT,420):0;now+=elapsed;frameT=t;
 update(Math.min(elapsed/1000,.135));render();requestAnimationFrame(loop)
}
window.addEventListener('resize',resize);
wake();castReady=true;resize();update(0);render();
const firstImages=[art('porthole'),art('splash')];
if(prefs.model==='hd')firstImages.push(art('mini'),art('round'),art('mingyue'));
Promise.all(firstImages.map(i=>i.decode().catch(()=>{}))).then(()=>{
 render();const screen=$('boarding');if(screen)setTimeout(()=>screen.remove(),Math.max(0,1060-performance.now()))
});
requestAnimationFrame(loop)
