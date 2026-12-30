// Only recent archives drift. The permanent journal has no visibility deadline.
const afloat=new Set(),routesAtSea=new WeakMap(),offshoreDepth=new Uint16Array(W*H);
const openSea=(x,y)=>swimmable(x,y)&&cell(town,x,y).kind==='sea';
{
 const q=[];
 for(const c of town.cells)if(!openSea(c.x,c.y))q.push(c);
 for(let n=0;n<q.length;n++){
  const c=q[n];
  for(const [dx,dy] of compass){
   const x=c.x+dx,y=c.y+dy,k=y*W+x;
   if(!openSea(x,y)||offshoreDepth[k])continue;
   offshoreDepth[k]=offshoreDepth[c.y*W+c.x]+1;q.push(cell(town,x,y))
  }
 }
}
const goneToSea=v=>clock()-v.until>=1800000;
function driftPath(v){
 if(routesAtSea.has(v))return routesAtSea.get(v);
 const start=openSea(v.x,v.y)?v:villageEdges.filter(c=>openSea(c.x,c.y)).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];
 const q=[{x:start.x,y:start.y,i:0}],seen=new Set([start.y*W+start.x]);
 let best=0,score=-Infinity;
 for(let i=0;i<q.length;i++){
  const p=q[i],depth=offshoreDepth[p.y*W+p.x],value=Math.min(depth,7)*4-p.i*.36+seed(p.x,p.y,v.id)*2;
  if(value>score){best=i;score=value}
  if(p.i>=14)continue;
  const choices=compass.map(([a,b])=>[p.x+a,p.y+b]).filter(([x,y])=>openSea(x,y)&&!seen.has(y*W+x));
  choices.sort(([x,y],[a,b])=>offshoreDepth[b*W+a]-offshoreDepth[y*W+x]+seed(x,y,v.id)-seed(a,b,v.id));
  for(const [x,y] of choices){seen.add(y*W+x);q.push({x,y,prev:i,i:p.i+1})}
 }
 const path=[];
 for(let j=best;j!==undefined;j=q[j].prev)path.push(q[j]);
 path.reverse();routesAtSea.set(v,path);return path
}
function seaCoord(v){
 const p=driftPath(v),age=clock()-v.until,last=p.length-1;
 const t=clamp((age-21500)/7500,0,1),fast=Math.min(2,last);
 const d=fast*t+(last-fast)*clamp((age-29000)/1771000,0,1);
 const k=Math.floor(d),a=p[k],b=p[Math.min(last,k+1)];
 return [a.x+(b.x-a.x)*(d-k),a.y+(b.y-a.y)*(d-k)]
}

const shoreSpeechAfter={landRemark:0,waterRemark:0};
function observeSea(){
 for(const v of afloat)if(goneToSea(v))afloat.delete(v);
 const swim=!!S.swim,key=swim?'waterRemark':'landRemark';
 if(map!==town||!sheet.hidden||condition||stunned()||lift||flight||resting||meeting||dayScene||clock()<shoreSpeechAfter[key]||voicesOnMap.get('me')?.end>now||S.swim&&S.energy<=25)return;
 const a=S.travel;let best=swim?4:5.5,near;
 for(const v of afloat){
  if(a[key]===v.id)continue;
  const [x,y]=seaCoord(v),dist=Math.hypot(x-hero.x,y-hero.y);
  if(dist<best){best=dist;near=v}
 }
 if(!near)return;
 a[key]=near.id;shoreSpeechAfter[key]=clock()+45000;
 const name=travelName(near.id),helper=near.helped.find(id=>Math.hypot(places[id].cx-hero.x,places[id].fy-hero.y)<5&&!voicesOnMap.has(id));
 const land=[name+'已经随潮水远去了。',name+'的碗还在浪里打转呢。','海浪把'+name+'越带越远了。'];
 const water=['水流好急……我还是绕开一点吧。','是'+name+'。我从旁边游过去，别惊扰她。','原来岸上看到的那点蓝色，是'+name+'啊。'];
 speak('me',(swim?water:land)[near.id%3],4400);
 if(helper)speak(helper, '我还记得'+name+'。那天我分了她一点吃的。',4300,2800)
}

const surfArt=art('surf');
const surfFrames=[[66,27,425,454],[530,78,505,392],[1066,17,439,472],[56,547,437,420],[506,585,532,362],[1060,535,449,461]];
function surfPose(v){
 if(!roadAlive(v))return -1;
 if(v.water)return clock()-v.water.at<1450?0:1;
 return v.dryAt>clock()-4200?2:-1
}
function surfFrame(c,n,x,y,height,flip=false){
 const [a,b,w,h]=surfFrames[n],ratio=height/h;
 c.save();c.translate(x,y);c.scale(flip?-ratio:ratio,ratio);c.imageSmoothingEnabled=true;
 travelerFin(c,w,h,12+n%3,n,finRoots.surf[n]);
 c.drawImage(surfArt,a,b,w,h,-w/2,-h,w,h);c.restore()
}
