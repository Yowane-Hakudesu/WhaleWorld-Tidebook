// Animals follow walkable coast, garden or pond cells independent of resident collision.
const islandArt=art('isle');
function drawStamp(c,i,x,y,h,flip=false){
 if(!islandArt.naturalWidth)return;
 const w=islandArt.naturalWidth/4,b=islandArt.naturalHeight/4;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 c.drawImage(islandArt,Math.round(i%4*w),Math.round(Math.floor(i/4)*b),Math.floor(w),Math.floor(b),-h/2,-h,h,h);c.restore()
}
const creatures=[['橘子','橘猫',8,'在石板路上晒太阳','趴在溟月身边打起了呼噜。'],['风笛','海鸥',10,'沿着沙滩兜圈','展开翅膀，跟着浪尖飞了一小圈。'],['红豆','小螃蟹',12,'在退潮线附近横着走','举起一对钳子，往沙里钻了钻。'],['银箭','蓝鱼',14,'偶尔跃出池塘','跃出水面，尾巴拍出一串泡泡。']];
let wildActors=[];
function habitat(i,x,y){
 const c=cell(town,x,y);
 return c&&(i===3?c.kind==='pond':free(town,x,y)&&!reserved.has(y*W+x)&&(i===0?['path','grass','stone'].includes(c.kind):c.kind==='sand'))
}
function initWild(){
 const bases=[[18,20],[16,31],[7,7],...districts.map(([x,y])=>[x,y])];
 wildActors=[];
 for(const [x,y] of bases)for(let i=0;i<4;i++){
  if(i===3&&y!==7&&x!==22||i!==3&&y===7)continue;
  let best=null,d=22;
  for(const c of town.cells){
   const n=Math.hypot(c.x-x,c.y-y);
   if(n>=d||!habitat(i,c.x,c.y)||wildActors.some(a=>Math.hypot(a.cx-c.x,a.fy-c.y)<4))continue;
   best=c;d=n
  }
  if(best)wildActors.push({type:'wild',id:'animal'+wildActors.length,key:wildActors.length,i,w:1,cx:best.x,fy:best.y,gx:best.x,gy:best.y,rest:now+2000+i*700,label:creatures[i][0]})
 }
}
function walkWild(dt){
 for(const o of wildActors){
  if(now<o.rest)continue;
  const {i}=o;
  if(!o.to){
   const x=Math.round(o.cx),y=Math.round(o.fy);
   const opts=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([u,v])=>habitat(i,u,v)&&Math.hypot(u-o.gx,v-o.gy)<5);
   if(!opts.length){o.rest=now+3000;continue}
   o.to=opts[Math.floor(seed(x,y,Math.floor(now/1000)+o.key)*opts.length)];o.right=o.to[0]>x
  }
  const [x,y]=o.to,dx=x-o.cx,dy=y-o.fy,d=Math.hypot(dx,dy),s=dt*[1.6,2.8,1.3,2][i];
  if(s>=d){o.cx=x;o.fy=y;o.to=null;o.rest=now+1400+seed(x,y,i)*3800}
  else{o.cx+=dx*s/d;o.fy+=dy*s/d}
 }
}
function paintWild(o,x,y){
 const i=o.i,moving=o.to&&o.rest<=now;
 const h=[17,16,13,14][i],lift=i===1&&moving?6:0;
 oval(x,y,5,1,'#15394d44');
 const n=creatures[i][2]+(i!==3&&(moving||o.treat>now||i===2&&Math.cos(now/520)>0)?1:0);
 drawStamp(ctx,n,x,y-lift-(moving?Math.abs(Math.sin(now/135))*2:0),h,o.right);
 if(o.treat>now){p(x-2,y-h-4,5,2,'#fa7771');p(x-1,y-h-2,3,1,'#fa7771')}
}
function nearbyWild(o){return map===town&&Math.hypot(hero.x-o.cx,hero.y-o.fy)<3.8}
function watchWild(o,note=''){
 const [name,breed,artIndex,habit]=creatures[o.i],s=S.isle.seen[o.i]??={days:0,love:0},close=nearbyWild(o);
 o.rest=now+8500;
 if(close&&s.date!==localDate(clock())&&!healthState()){
  s.date=localDate(clock());s.days++;s.love++;recordDay('在'+locationName()+'见到'+breed+name+'，它'+habit+'。','wild');save()
 }
 openPanel(name+' · '+breed,'<div class="tideBanner">'+stampArt(artIndex)+'<div><b>见过 '+s.days+' 天　亲近 '+s.love+'</b><span>'+esc(note||habit)+'</span></div></div><div class="row">'+(close?btn('isle/treat/'+o.key,o.i===2?'玩沙子':o.i===3?'拍水花':'分一条鱼 × '+S.fish,'major'):btn('isle/track/'+o.i,'走近看看','major'))+btn('isle/wild','自然图鉴')+'</div>','wild');paintStamps()
}
function wildAction(k,t){
 if(k==='treat'){
  const o=wildActors[+t];if(!o||!nearbyWild(o)||healthState())return care();
  const i=o.i,s=S.isle.seen[i];
  if(!s||s.next>clock())return watchWild(o,'再陪我待一会儿吧。');
  if(i<2){if(S.fish<1)return watchWild(o,'去海钓台钓一条鱼再来吧。');S.fish--}
  s.next=clock()+60000;s.love+=2;o.treat=now+6500;mood(3);
  const line=creatures[i][0]+creatures[i][4];recordDay(line,'wild');keep('me',line);save();return watchWild(o,line)
 }
 if(k==='track'){
  if(map!==town)return go('out'+map.id);
  if(healthState())return care();
  cancel();closePanel();
  const dist=o=>Math.hypot(hero.x-o.cx,hero.y-o.fy);
  for(const o of wildActors.filter(o=>o.i===+t).sort((a,b)=>dist(a)-dist(b))){
   if(nearbyWild(o))return watchWild(o);
   for(const c of town.cells.filter(c=>!c.solid&&Math.hypot(c.x-o.cx,c.y-o.fy)<3).sort((a,b)=>Math.hypot(a.x-o.cx,a.y-o.fy)-Math.hypot(b.x-o.cx,b.y-o.fy))){
    const p=astar(town,Math.round(hero.x),Math.round(hero.y),c.x,c.y);
    if(p){o.rest=now+70000;route(c.x,c.y,creatures[o.i][0]);return}
   }
  }return show('附近没有合适的观察位置。')
 }
 openPanel('自然图鉴',btn('shoals','去岸边观察海洋生物','major')+'<p class="paper">跟着足迹走，靠近后点动物观察。每天初见会记进小报。</p>'+creatures.map(([name,kind,i],j)=>'<div class="tideRow">'+stampArt(i)+'<div><b>'+name+' · '+kind+'</b><small>见过 '+(S.isle.seen[j]?.days||0)+' 天 · 亲近 '+(S.isle.seen[j]?.love||0)+'</small></div>'+btn('isle/track/'+j,map===town?'追踪':'出门')+'</div>').join('')+backIsle(),'wild');paintStamps()
}
