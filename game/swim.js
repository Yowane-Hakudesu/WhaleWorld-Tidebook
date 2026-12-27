// Swimming has a separate grid. Land navigation must never route across water.
const compass=[[1,0],[-1,0],[0,1],[0,-1]];
const waterTiles=new Set(town.cells.filter(c=>c.solid&&['sea','pond'].includes(c.kind)).map(c=>c.y*W+c.x));
for(const o of town.things)if(o.solid)for(let i=0;i<o.w;i++)for(let j=0;j<o.h;j++)waterTiles.delete((o.y+j)*W+o.x+i);
function swimmable(x,y){return x>=0&&x<W&&y>=0&&y<H&&waterTiles.has(y*W+x)}
function deep(x,y){
 if(!swimmable(x,y)||cell(town,x,y).kind==='pond')return false;
 return compass.every(([i,j])=>!free(town,x+i,y+j))
}
let strokes=[],surfAt=-5000,castRing=null,returning=false;
function swimRoute(tx,ty,x=Math.round(hero.x),y=Math.round(hero.y)){
 const q=[{x,y}],seen=new Set([y*W+x]);
 for(let i=0;i<q.length;i++){
  const a=q[i];
  if(tx==null?free(town,a.x,a.y):a.x===tx&&a.y===ty){
   const route=[];for(let b=a;b.prev;b=b.prev)route.push([b.x,b.y]);
   return route.reverse()
  }
  if(i&&!swimmable(a.x,a.y))continue;
  for(const [u,v] of compass){
   const x=a.x+u,y=a.y+v,k=y*W+x;
   if(seen.has(k)||!swimmable(x,y)&&!free(town,x,y))continue;
   q.push({x,y,prev:a});seen.add(k)
  }
 }
 return []
}
function plunge(x,y,toss=false,natural=false){
 const control=auto;cancel();if(control)setAuto(true);
 hero.x=x;hero.y=y;hero.face='front';follow();
 S.swim={at:clock(),next:clock()+1000,deep:deep(x,y),x,y};
 surfAt=now;castRing=null;strokes=[];returning=false;startled=null;knock=null;clearWitness();
 if(toss){
  S.hp=Math.max(0,S.hp-4);mood(-8);trustEvent('throw',-4);criticalTick();
  if(S.danger)S.danger.cause='water'
 }else if(!natural)mood(-2);
 emote('me',toss?2:0);
 const line=toss?'咳咳……别把我甩进水里呀！':S.swim.deep?'这里踩不到底，我得留点力气。':'水好凉，尾巴都醒了！';
 speak('me',line);keep('me',toss?'被甩进了水里，吓了一跳。':'在'+locationName()+'下水了。');
 action='在游泳';checkCare(false);waterHud();show('点水面游动 · 长按捞起 · 深水离线也耗体力',4600);save()
}
// Absolute one-second stamina ticks, then one HP every two seconds.
// Reconstruct the crossing of 10 HP before applying the five-minute deadline.
function waterClock(){
 const s=S.swim,t=clock();if(!s)return;
 if(!s.deep){s.next=t+1000;return}
 if(t<s.next)return;
 if(S.energy>0){
  const loss=Math.min(S.energy,1+Math.floor((t-s.next)/1000));
  S.energy-=loss;s.next+=loss*1000;
  if(!S.energy)s.next+=1000
 }
 if(S.energy<=0&&t>=s.next){
  const n=1+Math.floor((t-s.next)/2000),from=S.hp;
  if(!S.danger&&from-n<=10){
   const at=s.next+Math.max(0,from-11)*2000;
   S.danger={at,until:at+dangerMs,cause:'water',asked:{}}
  }
  S.hp=Math.max(0,from-n);s.next+=n*2000
 }
}
function dryLand(x,y,who){
 const wasAuto=auto;S.swim=null;strokes=[];castRing=null;returning=false;
 hero.x=x;hero.y=y;action='';hero.face='front';follow();surfAt=now;
 if(who){S.energy=Math.max(S.energy,10);mood(3)}
 const line=who==='player'?'抓紧啦……谢谢你把我拉上来。':who==='float'?'救生圈把我托起来了！':who?people[who][0]+'把我拉回岸边了。':'呼，脚终于碰到地面啦。';
 if(who&&places[who]){bond(who,2);speak(who,'拉住绳子，慢慢来！')}
 keep(places[who]?who:'me',line);speak('me',line,4800);show(line,3600);
 if(wasAuto)startCompany();
 checkCare(false);waterHud();save()
}
function pullOut(who='player'){
 if(!S.swim)return;
 waterClock();checkCare(false);if(!S.swim)return;
 const bank=swimRoute().at(-1)||[Math.round(hero.x),Math.round(hero.y)];
 dryLand(...bank,who)
}
function swimBack(){
 returning=true;strokes=swimRoute();action='往岸边游';follow()
}
function paddle(x,y){
 if(!S.swim||castRing)return;
 if(!S.energy||condition==='hurt'||condition==='faint')return show('长按溟月，把她捞回岸上。');
 if(auto)setAuto(false);
 returning=false;follow();
 strokes=swimRoute(x,y);
 // One diagonal key or tap is still two water cells. Face the same way
 // through both strokes without cutting corners or skipping depth checks.
 const dx=x-Math.round(hero.x),dy=y-Math.round(hero.y);
 if(strokes.length===2&&Math.abs(dx)===1&&Math.abs(dy)===1&&swimmable(x,y)){
  for(const tile of strokes)strideHeadings.set(tile,dx>0?'right':'left')
 }
 if(!swimmable(x,y)&&!strokes.length)swimBack();
 else if(!strokes.length)show('这里游不过去，试试附近水面。')
}
function waterHud(){
 const s=S.swim,bar=$('swimBar');bar.hidden=!s;
 if(!s)return;
 const warning=s.deep&&S.energy<=20;
 const text=castRing?'抓住救生圈！':s.deep&&!S.energy?'正在下沉 · 长按捞起':(s.deep?'深水':'浅水')+' · 体力 '+S.energy;
 if(bar.firstElementChild.textContent!==text)bar.firstElementChild.textContent=text;
 bar.classList.toggle('danger',warning);bar.lastElementChild.textContent=auto?'手动游':'自己游';
 bar.children[1].textContent=!S.energy||condition==='hurt'||condition==='faint'?'捞上岸':'上岸'
}
function waterUpdate(dt){
 const s=S.swim;if(!s)return;
 if(!swimmable(Math.round(hero.x),Math.round(hero.y))&&!strokes.length&&free(town,Math.round(hero.x),Math.round(hero.y))){dryLand(Math.round(hero.x),Math.round(hero.y));return}
 if(drag?.hit?.id==='me'&&!drag.moved&&!grouped&&fingers.size===1&&performance.now()-drag.at>475){
  drag=null;pullOut();return
 }
 const danger=s.deep&&!S.energy||condition==='hurt'||condition==='faint';
 if(danger){
  strokes=[];action='需要救援';
  if(!castRing){
   const o=streetResidents().find(o=>Math.hypot(o.cx-hero.x,o.fy-hero.y)<=8);
   if(o){castRing={id:o.id,at:now};o.nextWalk=now+6000;speak(o.id,'溟月！抓住救生圈！')}
   else if(stock('float')>0){changeStock('float',-1);castRing={id:'float',at:now};save()}
  }
  if(castRing&&now-castRing.at>=2400){pullOut(castRing.id);return}
 }else{
  if(auto&&!returning&&now-surfAt>1600){
   const bank=swimRoute();
   if(s.deep&&(S.energy<=Math.max(30,bank.length+12)||clock()-s.at>8500)||!s.deep&&clock()-s.at>14000)swimBack();
   else if(!strokes.length&&clock()-s.at>2200){
    const i=Math.round(hero.x),j=Math.round(hero.y);
    const tile=compass.map(([a,b])=>[i+a,j+b]).find(([x,y])=>swimmable(x,y)&&deep(x,y)===s.deep);
    if(tile)strokes=[tile]
   }
  }
  if(strokes.length){
   const [x,y]=strokes[0],a=x-hero.x,b=y-hero.y,d=Math.hypot(a,b),v=dt*(activeGood('fin')?3.5:2.35);
   hero.face=travelFace(strokes,hero.x,hero.y,hero.face);
   if(d<=v){
    if(free(town,x,y)){dryLand(x,y);return}
    if(!swimmable(x,y)){swimBack();return}
    hero.x=x;hero.y=y;s.x=x;s.y=y;strokes.shift();
    const mode=deep(x,y);if(mode!==s.deep){s.deep=mode;s.next=clock()+1000;save()}
   }else{hero.x+=a*v/d;hero.y+=b*v/d}
  }
  action=returning?'往岸边游':s.deep?'游泳':'玩水'
 }
 waterHud()
}
function drawSwimmer(x,y){
 const weak=S.swim.deep&&!S.energy,phase=now/(weak?105:215),pulse=Math.sin(phase);
 const sink=weak?6+5*pulse:0;
 ctx.save();ctx.translate(x,y-3);
 for(let k=0;k<2;k++){
  const f=(now/1400+k*.5)%1;
  ctx.strokeStyle='rgba(230,255,255,'+(1-f)+')';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(0,1,10+f*12,2+f*4,0,0,7);ctx.stroke()
 }
 ctx.save();ctx.beginPath();ctx.rect(-27,-48,54,49);ctx.clip();
 const offset=12+sink+pulse*1.4;
 const n=weak?0:4+({left:4,right:4,back:8}[hero.face]||0)+Math.floor(now/165)%4;
 if(!wearScene(0,offset,40,n,hero.face==='right',weak?'ouch':'swim'))person(0,offset,'me',hero.face);
 for(const side of [-1,1]){
  const u=phase+(side>0?Math.PI:0),a=side*(12+Math.cos(u)*3),b=-3+Math.sin(u)*(weak?9:4);
  oval(a,b,3.1,2.6,navy);oval(a,b-1,2.3,1.8,'#ffdfc0')
 }
 ctx.restore();
 oval(0,1,13,1.7,'#bef6ffba');
 for(let k=0;k<14;k++){
  const u=now-surfAt<840?(now-surfAt)/840:((now/(weak?570:860)+k/14)%1);
  const r=now-surfAt<840?23:weak?13:4;
  p((k%2?1:-1)*(9+u*(7+k%5)),-Math.sin(Math.PI*u)*(r*(.5+k%6*.11)),2,2,k%3?white:'#99eaff')
 }
 if(castRing){
  const o=places[castRing.id],t=clamp((now-castRing.at)/970,0,1),dx=o?(o.cx-hero.x)*T:0,dy=o?(o.fy-hero.y)*V:0;
  ctx.strokeStyle=cream;ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx*(1-t),dy*(1-t));ctx.stroke();
  ctx.translate(dx*(1-t),dy*(1-t)-Math.sin(t*Math.PI)*23);
  for(let i=0;i<8;i++){ctx.beginPath();ctx.strokeStyle=i%2?white:'#f77645';ctx.lineWidth=4;ctx.ellipse(0,0,13,5,0,i*.785,(i+1)*.785);ctx.stroke()}
 }
 ctx.restore()
}
