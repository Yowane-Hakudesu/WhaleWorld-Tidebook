'use strict';
const $=id=>document.getElementById(id), cv=$('view'), g=cv.getContext('2d'), sheet=$('sheet');
const T=18,V=15,W=128,H=160;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), between=(x,a,b)=>x>=a&&x<=b;
const seed=(x,y,k=0)=>{let a=(x*12582917^y*4256249^k*7411)>>>0;a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296};
const town={id:'town',name:'鲸鱼广场',w:W,h:H,things:[],cells:[]}, maps={town}, places={};
const people={me:['溟月','今天想去海边走走。'],momo:['沫沫','在月牙海滩找贝壳'],lulu:['露露','在喷泉旁等朋友'],shio:['汐','在灯塔外听风']};
const hero={x:18,y:23,face:'front',step:0};
let map=town, todo=[],path=[],walking=false,auto=false,debug=false,action='',stopAt=0,now=0,stamp=0,logs=[],shells=0,wind=false,gift=false,cake=0,cash=20,lit=false,wet=false;
let camera={x:18,y:23,pan:false},hintEnd=5500,drag=null,frameT=0,talkId='me',memory={};
const coast=x=>31+Math.round(1.5*Math.sin(x*.35));
function oldGround(x,y){
 if(between(x,22,24)&&between(y,30,39))return 'dock';
 if(y<2+Math.round(1.3*Math.cos(x*.38))||y>coast(x)||x<2+Math.round(Math.sin(y*.4))||x>34+Math.round(Math.cos(y*.5)))return 'sea';
 if(y>=coast(x)-3||x<=3||x>=33||y<=3)return 'sand';
 if(between(x,5,9)&&between(y,9,13)&&Math.abs(x-7)+Math.abs(y-11)<4)return 'pond';
 if(between(x,16,19)&&between(y,18,21))return 'stone';
 if(between(x,13,23)&&between(y,17,23)&&Math.abs(x-18)+Math.abs(y-20)<8)return 'stone';
 if(between(x,17,19)&&between(y,7,27)||between(x,13,23)&&between(y,16,17)||between(x,10,26)&&between(y,9,10)||between(x,8,27)&&between(y,23,24)||between(x,9,10)&&between(y,10,23)||between(x,26,27)&&between(y,10,23)||between(x,22,23)&&between(y,23,30)||between(x,10,11)&&between(y,23,30))return 'path';
 return 'grass'
}
function init(m){
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
   const kind=m===town?ground(x,y):x==0||y==0||x==m.w-1||y==m.h-1?'wall':'wood';
   m.cells.push({x,y,kind,solid:['wall','sea','pond'].includes(kind)});
 }
}
const districts=[
 // center x,y, radius x,y, home, storefront, local
 [66,19,28,17,'海风商街'],[22,60,21,20,'海莓牧场'],[69,60,24,21,'温泉山谷'],
 [23,104,21,20,'星屿渔港'],[70,105,23,19,'沉船湾']
];
function ground(x,y){
 if(between(x,30,52)&&between(y,19,21)||between(x,22,24)&&between(y,34,52)||
    between(x,65,67)&&between(y,28,53)||between(x,69,71)&&between(y,70,99)||
    between(x,21,23)&&between(y,70,96)||between(x,31,58)&&(between(y,59,61)||between(y,103,105)))return 'dock';
 if(y<40&&x<37)return oldGround(x,y);
 for(let [a,b,r,h] of districts){
   const u=x-a,v=y-b,d=Math.hypot(u/r,v/h)+.038*Math.sin(x*.7+y*.37)+.022*Math.cos(y*.8);
   if(d>1)continue;
   if(d>.86)return 'sand';
   if(Math.abs(u)<=5&&Math.abs(v)<=3)return 'stone';
   if(Math.abs(u)<=1||Math.abs(v)<=1||Math.abs(v+4)<=1&&Math.abs(u)<12||
        Math.abs(Math.abs(u)-9)<=1&&Math.abs(v)<=10||Math.abs(v-9)<=1&&Math.abs(u)<=10)return 'path';
   if(Math.hypot(u+14,v-5)<3.8)return 'pond';
   return 'grass'
 }
 return 'sea'
}
init(town);
function cell(m,x,y){if(x>=0&&x<m.w&&y>=0&&y<m.h)return m.cells[y*m.w+x]}
function add(m,id,type,x,y,w=1,h=1,label='',gx=x+Math.floor(w/2),gy=y+h,solid=true){
 const o={id,type,x,y,w,h,label,gx,gy,map:m.id,cx:x+(w-1)/2,fy:y+h-1,solid};
 if(id)places[id]=o;m.things.push(o);
 if(solid)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)cell(m,i,j).solid=true;
 return o
}
function house(id,name,x,y,w,h){
 add(town,id,id,x,y,w,h,name);
 const m=maps[id]={id,name,w:13,h:15,cells:[],things:[]};init(m);
 add(m,'out'+id,'exit',5,14,3,1,'回到街上',6,13,false);
 add(m,'','pot',1,12);add(m,'','pot',11,12);
 return m
}
const home=house('home','鲸鱼小屋',12,13,5,3),shop=house('shop','海风杂货铺',20,13,5,3),tower=house('tower','潮汐灯塔',16,4,3,3);
add(home,'window','window',5,1,3,1,'窗边',5,3);
add(home,'bed','bed',1,2,3,4,'小床');
add(home,'table','table',5,7,3,2,'日记桌');
add(home,'shelf','shelf',9,3,3,2,'衣柜');
add(shop,'store','counter',4,5,5,2,'海风杂货铺');
add(shop,'fruit','shelf',1,2,2,4,'货架');
add(shop,'seed','shelf',10,2,2,4,'种子');
add(tower,'scope','scope',5,3,3,2,'望远镜');
add(tower,'book','table',8,8,3,2,'潮汐簿');
add(tower,'','shelf',1,3,2,3);
add(town,'fountain','fountain',17,19,3,2,'喷泉');
add(town,'sea','shell',14,29,1,1,'拾贝',14,29,false);
add(town,'dock','dockpost',24,37,1,1,'旧码头',23,37);
add(town,'farm','farm',7,18,4,3,'小菜园',9,21,false);
add(town,'bench','bench',25,21,2,1,'长椅');
add(town,'momo','npc',11,29,1,1,'沫沫',12,29);
add(town,'lulu','npc',15,21,1,1,'露露',16,21);
add(town,'shio','npc',20,8,1,1,'汐',19,8);
for(const [x,y] of [[11,16],[25,16],[12,24],[24,24],[17,8],[10,27],[21,28]])add(town,'','lamp',x,y)
for(const [x,y] of [[7,24],[13,25],[21,25],[25,26],[12,18],[24,18],[22,10],[14,10],[16,26],[27,19],[9,7],[5,15],[10,15],[27,14],[27,24],[13,7],[24,7],[16,12],[20,12]])add(town,'','tree',x,y)
for(let y=4;y<=28;y++)for(let x=3;x<34;x++){
 if(cell(town,x,y).kind!='grass'||cell(town,x,y).solid||between(x,8,27)&&between(y,7,27)||between(x,14,22)&&y<=9||between(x,6,12)&&between(y,16,22))continue;
 if(seed(x,y,8)<.24)add(town,'','tree',x,y);
 else if(seed(x,y,9)<.1)add(town,'','rock',x,y)
}
function free(m,x,y){const c=cell(m,x,y);return c&&!c.solid}
function around(m,x,y){
 const a=[];
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
  if((i||j)&&free(m,x+i,y+j)&&(!i||!j||free(m,x+i,y)&&free(m,x,y+j)))a.push([x+i,y+j,i&&j?1.4142:1])
 }
 return a
}
// Face a coherent run of tiles. Never compare shrinking floating-point
// remainders on each frame: a diagonal can otherwise alternate two sprites.
// A cardinal step and its adjacent diagonal share a facing until a real turn.
const strideHeadings=new WeakMap();
function travelFace(steps,x,y,previous){
 const first=steps[0];
 if(!first)return previous;
 if(strideHeadings.has(first))return strideHeadings.get(first);
 const sx=first[0]-x,sy=first[1]-y;
 if(Math.hypot(sx,sy)<1e-7)return previous;
 const horiz=sx>0?'right':'left',vert=sy>0?'front':'back';
 const diagonal=Math.abs(Math.abs(sx)-Math.abs(sy))<1e-6;
 let face=Math.abs(sx)+1e-6>=Math.abs(sy)?horiz:vert;
 if(diagonal){
  // Choose the neighboring straight direction for steep staircase paths.
  for(let i=1;i<steps.length;i++){
   const dx=steps[i][0]-steps[i-1][0],dy=steps[i][1]-steps[i-1][1];
   if(dx*sx<0||dy*sy<0)break;
   if(!dx||!dy){face=dx?horiz:vert;break}
  }
 }
 strideHeadings.set(first,face);
 // Carry the facing through following diagonals with matching signs.
 // Stop at a new cardinal direction, reversal, or a transverse bend.
 let ax=Math.sign(sx),ay=Math.sign(sy);
 for(let i=1;i<steps.length;i++){
  const a=steps[i-1],b=steps[i],dx=b[0]-a[0],dy=b[1]-a[1];
  if(Math.abs(dx)>1||Math.abs(dy)>1||ax*dx<0||ay*dy<0)break;
  if((face==='left'||face==='right')?!dx:!dy)break;
  strideHeadings.set(b,face);
  ax=Math.sign(dx)||ax;ay=Math.sign(dy)||ay
 }
 return face
}
function astar(m,x,y,tx,ty){
 if(!free(m,tx,ty)||!free(m,x,y))return null;
 const open=[{x,y,d:0,f:0}],cost=new Map([[y*m.w+x,0]]);
 while(open.length){
  let n=0;for(let i=1;i<open.length;i++)if(open[i].f<open[n].f)n=i;
  let p=open.splice(n,1)[0];
  if(p.x==tx&&p.y==ty){let stack=[];while(p.prev){stack.push([p.x,p.y]);p=p.prev}return stack.reverse()}
  if(p.d>cost.get(p.y*m.w+p.x))continue;
  for(const [a,b,w] of around(m,p.x,p.y)){
   const d=p.d+w,k=b*m.w+a;
   if(cost.has(k)&&cost.get(k)<=d)continue;
   cost.set(k,d);open.push({x:a,y:b,d,f:d+Math.hypot(tx-a,ty-b),prev:p})
  }
 }
 return null
}
function show(s,t=3300,reply=false){delete $('hint').dataset.journal;$('hint').disabled=!reply;$('hint').textContent=s;hintEnd=now+t;$('hint').hidden=false}
let audioCtx;
function enableSounds(){
 try {
  if(!audioCtx&&window.AudioContext)audioCtx=new AudioContext();
  if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
function ring(){
 if(!prefs.sound||!audioCtx||audioCtx.state!=='running')return;
 [1318.51,1760,1975.53].forEach((hz,i)=>{
   const t=audioCtx.currentTime+[0,.14,.38][i],osc=audioCtx.createOscillator(),vol=audioCtx.createGain();
   osc.frequency.value=hz*(weather==='赤雾蜃潮'?.94:1);vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.028,t+.012);
   vol.gain.exponentialRampToValueAtTime(.0001,t+.82);osc.connect(vol);vol.connect(audioCtx.destination);osc.start(t);osc.stop(t+1)
 })
}
function log(s,kind,press){recordDay(s,kind,press);
  logs.unshift(s);logs.length=Math.min(logs.length,60);show(s);save()}
function follow(){camera.offset=null;camera.pan=false;camera.x=hero.x;camera.y=hero.y;$('focusBtn').hidden=true}
function setAuto(v){bedtime=null;checkRoutineAt=now+10000;outing=bird=null;abandonPlan();auto=v;if(v)startCompany();else daydream.home=null;$('auto').classList.toggle('on',auto);$('auto').lastElementChild.textContent=v?'接手':'自己逛'}
function cancel(){pierMods.skies?.interrupt?.();pierMods.shoals?.interrupt?.();pierMods.projects?.interrupt?.();pierMods.agenda?.interrupt?.();pierMods.ripples?.interrupt?.();stopPersonal();livingMoment=null;letterRoute=null;offering=stillPose=null;dayScene=dayRoute=null;huntTarget=null;solace=greeting=null;endRest();bedtime=null;dash=null;aiming=false;paintDash();setAuto(false);path=[];todo=[];walking=false;action='';stopAt=0;poseEnd=0}
function closePanel(){
 pierMods.dive?.interrupt?.();
 silenceConcert();
 if(startled?.pending){
  startled.pending=false;startled.at=now;startled.end=now+(startled.freeze?8500:5600)
 }
 if(fishing){fishing=null;poseEnd=0}sheet.dataset.open='';sheet.hidden=true;sheet.innerHTML=''}
function go(id,automatic=false){
 if(flight||lift)return;
 if(S.swim){closePanel();swimBack();return show('先上岸，再选择目的地。')}
 if(healthState()&&condition!=='ghost'&&!(solace&&condition==='sad'))return care();
 if(stunned())return show('等一下，先缓口气。');
  if(!automatic){if(condition==='sad')return care();cancel()}closePanel();follow();
 let goal=places[id];if(!goal)return;stopPersonal();letterRoute=null;
 if(goal.type==='host'&&(!places[maps[goal.map].host].indoors||guest?.id===maps[goal.map].host))return show('她出门了，去居民册看看吧。');
 if(goal.type==='npc'&&goal.indoors){
  const host=places['host'+id];
  goal={...goal,map:host.map,gx:host.gx,gy:host.gy,x:host.x,y:host.y,cx:host.cx,fy:host.fy}
 }
 todo=[];
 if(map.id!==goal.map){
  if(map!==town)todo.push(places['out'+map.id]);
  if(goal.map!=='town')todo.push(places[goal.map])
 }
 todo.push(goal);next()
}
function next(){
 const o=todo[0];if(o)route(o.gx,o.gy,o.label)
}
function route(x,y,label=''){
 if(healthState()&&condition!=='ghost'&&!(solace&&condition==='sad'))return care();
 if(stunned())return;
 endRest();poseEnd=0; const sx=Math.round(hero.x),sy=Math.round(hero.y);
 if(condition==='ghost')return drift(x,y);
 const p=astar(map,sx,sy,x,y);
 if(!p){stopPersonal();letterRoute=null;show('这里走不到，试试旁边的空地。');todo=[];path=[];walking=false;stopAt=now+(auto?27000:1000);return}
 if(Math.hypot(hero.x-sx,hero.y-sy)>.01){
  // Retargeting midway along this same edge must not take a step backwards.
  const a=hero.x-sx,b=hero.y-sy,i=p[0]?.[0]-sx,j=p[0]?.[1]-sy;
  if(!p.length||a*i+b*j<=0||Math.abs(a*j-b*i)>1e-6)p.unshift([sx,sy])
 }
 path=p;walking=true;
 const verb=/^(回到|拾|买)/.test(label);
 action=label?(verb?'':'去')+label:'散步';follow();
 if(label)show((auto?'溟月想':'')+(verb?'':auto?'去':'前往')+label,1900)
}
function transit(m,x,y,f){
 pierMods.porch?.enter?.(m);
 map=m;hero.x=x;recordDay("到了"+map.name+"。","travel");hero.y=y;hero.face=f;follow();show('来到'+locationName());
 if(map!==town)welcomeNeighbor();
 if(map.host&&!isHost(map.host))show(people[map.host][0]+'出门了，屋里静悄悄的。');
 if(isHost(map.host)){S.book.lives[map.host].visits++;recordDay('去了'+map.name+'，看见了'+neighborsBook[map.host][4]+'。','visit');speak(map.host,'来啦！我刚在'+neighborsBook[map.host][3]+'。',4700)}
}
