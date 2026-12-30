// Residents move one clear tile at a time. Reserve both ends until a step
// finishes, and keep a free talking spot for player and AI routes.
const walkers=town.things.filter(o=>o.type==='npc');
const reserved=new Set(town.things.filter(o=>o.label&&o.type!=='npc').map(o=>o.gy*W+o.gx));
// Prefer a two-tile conversation gap. Keep a clear line between both
// characters so that the camera needn't hide a face behind a hat or a tail.
function talkTile(o,x,y,avoid){
 const sign=o.homeX<18?1:-1;
 const occupied=(a,b)=>reserved.has(b*W+a)||avoid?.x===a&&avoid.y===b||walkers.some(n=>n!==o&&n.gx===a&&n.gy===b);
 // If a lamp or an interaction spot blocks the ideal row, move one
 // row diagonally. Reject a new NPC step if no clear conversation fits.
 for(const dy of [0,1,-1])for(const dx of [sign,-sign]){
  const a=x+2*dx,b=y+dy;
  if(!free(town,a,b)||occupied(a,b)||!free(town,x+dx,b))continue;
  if(!dy||free(town,x+dx,y)||free(town,x,b))return [a,b]
 }
}
for(let i=0;i<walkers.length;i++){
 const o=walkers[i];
 Object.assign(o,{homeX:o.x,homeY:o.y,nextWalk:5400+i*1280,face:'front',stride:0,cycle:0});
 const t=talkTile(o,o.x,o.y);if(t)[o.gx,o.gy]=t
}
function tickResidents(dt){
 syncCottages();
 strollTick();
 for(let o of walkers){
  if(scheduleResident(o))continue;
  if(streetAid(o))continue;
  if(o.walk){
   o.walk.t=Math.min(1,o.walk.t+dt*(o.walk.aid?3.1:1.7));
   const {x,y,t}=o.walk;
   o.cx=o.x+(x-o.x)*t;o.fy=o.y+(y-o.y)*t;o.stride=t*Math.PI*2;
   if(t>=1){
    o.walkWeather=o.walk.weather;cell(town,o.x,o.y).solid=false;o.x=x;o.y=y;o.walk=null;o.stride=0;
    o.nextWalk=o.walkWeather?now+170:now+2500+seed(x,y,o.cycle)*7600;o.walkWeather=false
   }
   continue
  }
  if(streetStep(o))continue;
  if(strollStep(o))continue;
  // Step out of the portrait directly behind/in front of us when at rest.
  if(map===town&&!walking&&!dash&&!lift&&!flight&&!rescue&&!stunned()&&!(o.greetUntil>now)&&Math.abs(hero.x-o.x)<.85&&Math.abs(hero.y-o.y)<2.6){
   // A planned crossing can continue to the other side of the player.
   // A blind sidestep here would put the walker back on the tile just left.
   if(pierLegs.get(o)?.steps?.length&&pierResident(o)&&o.walk)continue;
   for(const dx of [1,-1]){
    const x=o.x+dx,y=o.y;
    if(!free(town,x,y)||Math.abs(x-hero.x)<.99||reserved.has(y*W+x)||walkers.some(q=>q!==o&&q.gx===x&&q.gy===y))continue;
    const talk=talkTile(o,x,y);if(!talk)continue;
    [o.gx,o.gy]=talk;o.face=dx>0?'right':'left';o.walk={x,y,t:0};cell(town,x,y).solid=true;break
   }
   if(o.walk)continue
  }
  if(pierResident(o))continue;
  if(S.travel?.list.some(v=>v.talking===o.id&&v.wait>clock()))continue;
  if(now<o.nextWalk||!sheet.hidden||todo.some(p=>p===o)||map===town&&Math.hypot(hero.x-o.x,hero.y-o.y)<2.6)continue;
  if(seekEaves(o))continue;
  o.nextWalk=now+1400;
  if(o.aidHome){
   const homeDistance=Math.hypot(o.homeX-o.x,o.homeY-o.y);
   if(homeDistance<=2)o.aidHome=false;
   else{
    const point=around(town,o.x,o.y).filter(([x,y])=>!reserved.has(y*W+x)&&Math.hypot(x-o.homeX,y-o.homeY)<homeDistance&&
     (map!==town||Math.hypot(x-hero.x,y-hero.y)>1.3&&!path.some(([a,b])=>x===a&&y===b))&&talkTile(o,x,y))
     .sort(([a,b],[x,y])=>Math.hypot(a-o.homeX,b-o.homeY)-Math.hypot(x-o.homeX,y-o.homeY))[0];
    if(point){
     const [x,y]=point;[o.gx,o.gy]=talkTile(o,x,y);
     o.face=x>o.x?'right':x<o.x?'left':y>o.y?'front':'back';
     o.walk={x,y,t:0};cell(town,x,y).solid=true;continue
    }
   }
  }
  let near=around(town,o.x,o.y).filter(([x,y,w])=>w===1&&Math.hypot(x-o.homeX,y-o.homeY)<=3.5&&!reserved.has(y*W+x)&&!walkers.some(q=>q!==o&&q.gx===x&&q.gy===y));
  if(map===town)near=near.filter(([x,y])=>Math.hypot(x-hero.x,y-hero.y)>2&&!path.some(([a,b])=>Math.abs(x-a)<=1&&Math.abs(y-b)<=1));
  if(!near.length)continue;
  o.cycle++;
  const distance=a=>Math.hypot(hero.x-a[0],hero.y-a[1]);
  const moodHere=map===town&&Math.hypot(hero.x-o.x,hero.y-o.y)<7;
  const pick=moodHere&&S.cool[o.id]>clock()?near.sort((a,b)=>distance(b)-distance(a))[0]:
    moodHere&&S.bond[o.id]>=8&&o.cycle%3?near.sort((a,b)=>distance(a)-distance(b))[0]:o.cycle%4===0?near.sort(([x,y],[a,b])=>Math.hypot(x-o.homeX,y-o.homeY)-Math.hypot(a-o.homeX,b-o.homeY))[0]:near[Math.floor(seed(o.homeX,o.homeY,o.cycle)*near.length)];
  const [x,y]=pick;
  const talk=talkTile(o,x,y);
  if(!talk)continue;
  [o.gx,o.gy]=talk;
  o.face=x>o.x?'right':x<o.x?'left':y>o.y?'front':'back';
  o.walk={x,y,t:0};cell(town,x,y).solid=true
 }
}
