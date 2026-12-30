// Six footpaths off the existing coast. Every grid belongs to its own map.
// The town's shore cells, waterTiles, swimming and dive routes remain intact.
(()=>{
 'use strict';
 const sites=[
  ['shelfcave','回声礁洞','月牙海滩西侧','潮纹石',9,29,'回声螺','蓝晶壁','一瓣潮音','把螺壳贴在耳边。等白浪退下，去洞里敲醒三色的晶簇。','海螺里并没有第二片海，是礁洞把潮声送了回来。'],
  ['shelfwood','林中屋','海莓牧场 · 许愿树东边','藤印',17,66,'松果灯','藤箱','一盏萤火','沿长苔的木桥走到林中屋。箱盖上的九扇小窗，住着喜欢串门的萤火虫。','把木箱留给林子，把灯亮起来的样子画在手账边上。'],
  ['shelfscope','旧观测站','温泉山谷 · 观星台东侧','星刻',80,67,'旧望远镜','铜星盘','一线星轨','有人在望远镜旁留了三组刻度。天黑后，星盘才读得出那条小小的航线。','三颗星连起来，像一尾小鲸跃出水面。'],
  ['shelflamp','灯塔地下','潮汐灯塔内 · 西侧楼梯','铜阶',2,9,'三棱镜','旧灯室','一缕灯火','地下灯室的光路断了。找到棱镜，再转动四面折光镜，把光束送到另一端。','接住第一束光的时候，整面铜墙都暖了起来。'],
  ['shelfisle','珊贝无人岛','沉船湾南岸','小船桩',68,122,'系船环','石垒','一座路标','退潮时系好小船，依着海面上三处贝石，把归途的路标垒起来。','回望的时候，三块贝石也在给后来的人指路。'],
  ['shelfmist','赤雾浮路','沉船湾 · 西栈桥东端','雾灯牌',50,106,'引路浮标','雾中灯','一抹绯红','赤雾蜃潮来时，点亮沿途的浮标。每点亮一盏，才看得清下一段路。','雾里有人轻轻晃了一下灯笼，潮水又把那条路收走了。']
 ].map(([id,title,where,gate,x,y,first,last,stamp,intro,memo],i)=>({id,title,where,gate,x,y,first,last,stamp,intro,memo,i}));
 const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const number=(v,hi,base=0)=>Number.isSafeInteger(v)&&v>=0&&v<=hi?v:base;
 const time=v=>number(v,8640000000000000);
 const valid=i=>Number.isInteger(i)&&i>=0&&i<sites.length;
 const tidal=i=>i===0||i===4;
 const timed=i=>tidal(i)||i===5;
 const active=()=>valid(map.shelfIndex)?map.shelfIndex:-1;
 const row=i=>S.shelves.pages[i];
 const stampCount=()=>S.shelves.pages.filter(p=>p.done).length;
 const colors=['#428eae','#498769','#59578c','#a34e2b','#288a85','#b54342'];
 const changes=[4,511,3,15,7,3];
 const marker=type=>'sh'+type;
 const pin=document.createElement('button');
 pin.id='shelfPin';pin.hidden=true;pin.dataset.ui='shelves/local';pin.setAttribute('aria-label','查看潮路与安全折返');$('phone').appendChild(pin);
 let pending='',lastDisplay='',lastBeat=0,warned=0,nextDeadline=0,chartImage,tokenImage;
 function normalize(value){
  const from=record(value)?value:{};
  const pages=sites.map(({i})=>{
   const x=record(from.pages?.[i])?from.pages[i]:{};
   const done=time(x.done),found=time(x.found)||done,seen=time(x.seen)||found;
   let n=found?number(x.n,changes[i]):0;
   if(done)n=i===1?145:changes[i];
   else if((i===0||i===2||i===3)&&n===changes[i]||i===1&&n===145)n=0;
   return {seen,found,done,n,clue:time(x.clue)}
  });
  S.shelves={v:1,pages,trip:valid(from.trip?.i)&&time(from.trip.until)?{i:from.trip.i,until:from.trip.until}:null}
 }
 function dateWindow(i,at=clock()){
  if(tidal(i)){
   const low=ebb(),start=Math.floor(at/1200000)*1200000;
   return {allowed:low,until:start+(low?600000:1200000),why:low?'涨潮':'退潮'}
  }
  if(i===2){
   const h=new Date(at).getHours(),dark=(pierMods.skies?.isNight?.(at)??(h<6||h>=19))||skyNow()==='鲸歌极夜';
   return {allowed:dark,why:dark?'夜空清晰':'等入夜'}
  }
  if(i===5){
   const trial=skyTrial===8&&skyUntil>at,allowed=skyNow()==='赤雾蜃潮';
   let until=trial?skyUntil:(Math.floor(at/600000)+1)*600000;
   if(allowed&&!trial)for(let j=0;j<18&&naturalSky(until)===8;j++)until+=600000;
   return {allowed,until,why:'雾路收起'}
  }
  return {allowed:true,why:'随时可去'}
 }
 const displaySeconds=t=>{
  const n=Math.max(0,Math.ceil(t/1000));
  return Math.floor(n/60)+'分'+String(n%60).padStart(2,'0')+'秒'
 };
 function timing(i){
  const v=dateWindow(i);
  if(i===5&&!v.allowed)return '等赤雾蜃潮';
  if(!timed(i))return v.why;
  const actual=S.shelves.trip;
  const end=v.allowed&&actual?.i===i&&active()===i?Math.min(v.until,actual.until):v.until;
  return displaySeconds(end-clock())+'后'+v.why
 }
 const call=(name,i,t)=>'shelves/'+name+(i===undefined?'':'/'+i)+(t===undefined?'':'/'+t);
 const choice=(name,i,title,t,primary=false)=>btn(call(name,i,t),title,primary?'major':'option');
 const on=(u,r=.16)=>u&&map.id===u.map&&Math.hypot(hero.x-u.gx,hero.y-u.gy)<r;
 function available(i){return dateWindow(i).allowed}
 function layer(i){
  if(!timed(i))return 1;
  if(!available(i))return 0;
  if(i!==5)return 1;
  return row(i).found?Math.min(3,row(i).n):0
 }
 // A layer number is the first buoy or the low-tide waterline needed to
 // stand on that square. Layer zero is always the dry side of the coast.
 function build(s){
  const {id,i,title}=s;
  const m=maps[id]={id,name:title,w:20,h:17,things:[],cells:[],shelfIndex:i,level:-1,points:[]};
  s.m=m;
  const outer=i===1?'brush':i===2?'sky':i===3?'wall':'sea';
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)m.cells.push({x,y,kind:outer,solid:true});
  const tile=(x,y,kind,rank=0)=>{
   const c=cell(m,x,y);
   if(c&&(!Number.isInteger(c.rank)||rank<=c.rank))Object.assign(c,{kind,rank,solid:rank>0})
  };
  const block=(x0,y0,x1,y1,kind,rank=0)=>{
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tile(x,y,kind,rank)
  };
  const field=(x0,y0,rx,ry,k,rank=0)=>{
   for(const c of m.cells)if(Math.hypot((c.x-x0)/rx,(c.y-y0)/ry)<=1+.06*seed(c.x,c.y,42))tile(c.x,c.y,k,rank)
  };
  if(timed(i)){
   field(5,12,3.6,3.6,'sand');
   block(4,12,7,14,'dock');
   if(i===0){
    block(8,11,9,11,'reef',1);block(9,9,9,11,'reef',1);
    block(9,9,12,9,'reef',1);block(12,7,12,9,'reef',1);block(12,7,14,7,'reef',1);
    field(15,5,3.6,3.3,'cave',1)
   }else if(i===4){
    block(8,12,10,12,'reef',1);block(10,10,10,12,'reef',1);
    block(10,10,13,10,'reef',1);block(13,8,13,10,'reef',1);block(13,8,15,8,'sand',1);
    field(15,5,3.6,3.5,'sand',1);field(15,5,2.5,1.8,'grass',1)
   }else{
    block(8,12,10,12,'mist',1);block(10,9,10,12,'mist',1);
    block(11,9,13,9,'mist',2);block(13,6,13,9,'mist',2);
    block(14,6,15,6,'mist',3);block(15,4,15,6,'mist',3);
    field(16,4,1.9,1.9,'mist',3);
    // Link the northern edge to the path around the final beacon. Its
    // occupied base prevents walking diagonally across the northwest corner.
    block(15,2,16,3,'mist',3)
   }
  }else if(i===1){
   field(6,10,5,5.6,'grass');field(14,7,4.9,5.6,'grass');
   block(2,10,8,15,'grass');block(12,4,17,7,'wood');
   block(9,2,10,15,'sea');for(let y=2;y<=15;y++)for(let x=9;x<=10;x++){const c=cell(m,x,y);delete c.rank;c.solid=true}
   block(6,7,6,13,'path');block(6,7,13,7,'path');block(9,7,10,7,'dock')
  }else if(i===2){
   field(6,11,5,4.3,'stone');field(14,5,4.9,4.4,'brass');
   block(6,7,6,12,'wood');block(6,7,14,7,'wood');block(5,13,7,14,'wood')
  }else{
   block(2,2,17,14,'wood');block(3,3,7,13,'brass');block(11,4,16,12,'brass');
   for(let y=2;y<=14;y++)if(y!==7&&y!==8)for(let x=9;x<11;x++){
    const c=cell(m,x,y);delete c.rank;c.kind='gear';c.solid=true
   }
   block(8,7,11,8,'stone')
  }
  const gate=add(i===3?tower:town,id,'shelfGate',s.x,s.y,1,1,s.gate,s.x,s.y+1,false);
  gate.shelfIndex=i;gate.token=i*2;
  if(i!==3)reserved.add(gate.gy*W+gate.gx);
  const exit=add(m,'out'+id,'exit',6,14,1,1,i===3?'回塔内':'回镇上',6,13,false);
  exit.shelfIndex=i;
  const point=(role,x,y,gx,gy,label,token,rank=0)=>{
   const o=add(m,marker(i+role),'shelfPoint',x,y,1,1,label,gx,gy,false);
   Object.assign(o,{shelfIndex:i,role,token,rank,caption:label});
   const c=cell(m,x,y);
   if(c.rank!==undefined){c.occupied=true;c.solid=true}
   m.points.push(o);return o
  };
  s.firstPoint=point('a',4,10,4,11,s.first,i*2);
  if(i===4){
   point('p',9,11,9,12,'白贝石',9,1);point('q',12,9,12,10,'青贝石',9,1);point('r',14,6,14,7,'金贝石',9,1)
  }
  if(i===5){
   point('p',9,9,10,9,'第二盏',10,1);point('q',12,6,13,6,'第三盏',10,2)
  }
  // Reserve the actual bases of trees and buildings. Their eaves and
  // branches are scenery, not a second way to cross the water.
  const obstacle=(x,y)=>{const c=cell(m,x,y);if(c)c.occupied=true};
  if(i===1)for(let x=12;x<=16;x++)for(let y=2;y<=4;y++)obstacle(x,y);
  if(i===2)for(let x=12;x<=16;x++)for(let y=1;y<=3;y++)obstacle(x,y);
  if(i===4){obstacle(12,5);obstacle(17,5)}
  const [x,y]=i===5?[16,3]:i===4?[16,4]:[15,5];
  s.lastPoint=point('b',x,y,x,y+1,s.last,i*2+1,i===5?3:tidal(i)?1:0);
  setLevel(m,0)
 }
 function setLevel(m,n){
  if(m.level===n)return;
  m.level=n;
  for(const c of m.cells)c.solid=!!c.occupied||c.rank===undefined||c.rank>n;
  for(const p of m.points)p.label=p.rank>n?'':p.caption;
  paintMap(m)
 }
 // Cache the floor per open route. Only highlights and tidal foam animate.
 const seas=['#286487','#1e6964','#162d55','#522e2c','#238996','#7f394e'];
 const floors={
  sand:['#f8dc98','#fff2bf','#d59b67'],wood:['#b8784d','#edb578','#744838'],
  dock:['#c18b61','#efc38a','#755343'],grass:['#7eaf65','#c7d980','#578858'],
  path:['#eabe79','#ffdaa2','#c88b57'],stone:['#a1b7bf','#d7e2d9','#687494'],
  brass:['#af8159','#ffdb96','#775448'],cave:['#6c8b98','#a4ccd4','#365665'],
  reef:['#8f8d80','#f0d3a0','#525966'],mist:['#965a4f','#ffb582','#55384a']
 };
 function paintMap(m){
  const i=m.shelfIndex,bg=m.bg??=document.createElement('canvas');
  bg.width=m.w*T;bg.height=m.h*V;
  const c=bg.getContext('2d');
  const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)};
  box(0,0,bg.width,bg.height,seas[i]);
  for(const a of m.cells){
   const x=a.x*T,y=a.y*V,k=a.rank>m.level?'sea':a.kind,r=t=>seed(a.x,a.y,t);
   const p=floors[k];
   if(p){
    const [base,lit,shadow]=p;
    const rock=k==='reef'||k==='mist',timber=k==='dock'||k==='wood';
    box(x,y,T,V,shadow);
    if(rock){
     box(x+1,y+1,T-2,V-4,base);box(x+3,y,T-6,V-2,base);
     box(x+3,y,T-7,2,lit);box(x+2,y+3,4,2,lit);box(x+10,y+9,4,1,shadow)
    }else if(timber){
     for(let n=0;n<3;n++){
      box(x+1,y+n*5,T-1,4,base);box(x+1,y+n*5,T-1,1,lit);
      box(x+2,y+n*5+2,1,1,shadow);box(x+7+r(n)*4,y+n*5+2,3,1,shadow)
     }
    }else{
     const paved=['brass','stone','cave'].includes(k);
     box(x,y,T-(paved?1:0),V-(paved?1:0),base);
     if(paved){box(x,y,T-1,1,lit);box(x+2,y+2,2,2,lit);box(x+12,y+11,3,1,shadow)}
     else for(let t=0;t<8;t++)box(x+1+15*r(t),y+1+12*r(t+33),1+(t%2),1,t%2?lit:shadow)
    }
    if(k!=='mist'&&k!=='reef'&&timed(i)){
     for(const [dx,dy] of compass){
      const z=cell(m,a.x+dx,a.y+dy);
      if(!z||z.rank===undefined||z.rank>m.level){
       const px=dx>0?x+T-1:x,py=dy>0?y+V-1:y;
       box(px,py,dx?1:T,dy?1:V,lit)
      }
     }
    }
   }else if(k==='brush'){
    box(x,y,T,V,r(17)<.5?'#32624c':'#375a42');
    for(let t=0;t<9;t++){
     const u=x+r(t)*14,v=y+r(t+13)*10;
     box(u,v,5,5,'#438465');box(u,v,4,1,'#8ebc66');box(u+4,v+1,2,2,'#698e4f')
    }
    if(r(2)>.7){box(x+4,y+5,6,4,'#caaffb');box(x+6,y+4,2,6,'#f8c5ed')}
   }else if(k==='wall'||k==='gear'){
    for(let j=0;j<2;j++){
     box(x+1,y+j*7+1,16,6,'#844736');box(x+1,y+j*7+1,16,1,'#b06c4c')
    }
    if(k==='gear'){
     box(x+3,y,12,V,'#593d35');box(x+4,y,3,V,'#cf8b4e');box(x+7,y+4,6,2,'#e4ab60')
    }
   }else if(k==='sky'){
    if(r(31)>.55){
     const a=x+3+12*r(30),b=y+2+10*r(33);
     box(a,b,1,1,'#fbd78c');
     if(r(43)>.68){box(a-1,b,3,1,'#a8ccec');box(a,b-1,1,3,'#fff1d4')}
    }
   }else{
    box(x,y,T,V,r(16)>.62?'#ddffff19':'#06244212');
    for(let t=0;t<3;t++)box(x+r(t)*13,y+3+9*r(t+3),3+Math.floor(r(t+9)*4),1,i===5?'#ffc2a848':'#b5e9ef41');
    if(a.rank>m.level&&i!==5){
     box(x+1,y+3,T-2,V-5,'#103d555c');box(x+3,y+1,T-6,V-3,'#16375146');
     box(x+4,y+3,T-8,1,'#b4fffd55');box(x+8,y+8,4,1,'#95deed48')
    }
   }
  }
  for(const a of m.cells){
   if(a.rank===undefined||a.rank>m.level||!timed(i))continue;
   for(const [dx,dy] of compass){
    const z=cell(m,a.x+dx,a.y+dy);if(z?.rank!==undefined&&z.rank<=m.level)continue;
    const x=a.x*T+(dx>0?T-1:0),y=a.y*V+(dy>0?V-1:0);
    box(x+dx,y+dy,dx?1:T,dy?1:V,i===5?'#ffba79':'#caefe1')
   }
  }
  // A visual landmark at the head of each route, above the walkable area.
  if(i===0&&m.level){
   for(let j=0;j<13;j++){
    const x=195+j*10,y=41+Math.sin(j*1.7)*7;
    box(x,y-9,12,17,'#355263');box(x+3,y-12,8,14,'#4b6974');
    if(j%3){
     const z=6+Math.round(seed(j,0)*12);
     box(x+2,y-z,6,z+6,'#1c4f68');box(x+3,y-z-2,4,z+5,'#5cafe1');
     box(x+4,y-z-4,2,z+5,'#73e0f5');box(x+5,y-z-4,1,z+1,'#dcfffc');box(x+3,y-3,3,1,'#e6fffe')
    }
   }
  }else if(i===1){
   box(214,27,92,45,'#784732');box(218,30,84,40,'#ba8554');
   for(let j=0;j<9;j++){
    box(221+9*j,32,2,37,'#956338');
    const x=223+j*8;box(x,18,7,6,'#aec671')
   }
   box(230,1,12,12,'#896442');box(229,0,14,4,'#ba8451');
   for(let j=0;j<6;j++){
    const x=221-j*3,y=8+j*5;
    box(x,y,76+j*6,6,'#365843');box(x,y,76+j*6,1,'#aaca7a');
    for(let q=0;q<75+j*6;q+=7)if(seed(q,j)>.13)box(x+q,y+1,5,3,seed(q,2)>.65?'#74994f':'#53784b')
   }
   for(const x of [227,270]){box(x,46,20,18,'#67442e');box(x+2,48,16,13,'#ffd68b');box(x+9,47,2,16,'#816044')}
   box(250,44,18,28,'#613e31');box(252,46,14,26,'#996246');box(254,48,10,8,'#e4b962');
   box(263,60,2,3,'#ffdb80');box(248,72,22,3,'#f5ce8d');
   for(const x of [212,219,291,302])for(let j=0;j<18;j++){
    const y=34+Math.round(seed(j,x)*35);
    box(x+seed(x,j)*5,y,4,4,'#406844');box(x+seed(x,j)*6,y,2,2,j%4?'#b4cb60':'#f295a6')
   }
  }else if(i===2){
   for(let j=0;j<19;j++){
    const w=Math.floor(Math.sqrt(1-((18-j)/19)**2)*42);
    box(261-w,11+j*2,w*2,2,j%3?'#41778d':'#81acb4');box(260,11+j*2,2,2,'#d2b882')
   }
   box(219,47,84,9,'#ab8659');box(215,46,92,2,'#ecd08b');box(257,7,9,6,'#e2b668');
   for(let j=0;j<19;j++){
    const x=252-j*2,y=32-j;
    box(x,y,6,11,'#153951');box(x,y+2,6,7,j%6?'#b2874c':'#efd592');box(x,y+1,6,2,'#ffe7a8')
   }
   box(210,12,8,16,'#b9814a');box(209,13,5,14,'#e5c270');box(209,14,3,11,'#88d9ef');
   for(let j=0;j<8;j++)box(223+j*10,50,3,4,'#ffe7a8')
  }else if(i===3){
   for(const x of [52,225,284]){
    box(x,9,15,18,'#cf9358');box(x+2,11,11,14,'#ffe88c');box(x+7,10,2,16,'#bb7e48')
   }
  }else if(i===4&&m.level){
   for(const x of [217,311]){
    box(x,46,6,35,'#994d34');box(x+1,43,3,32,'#eaab68');
    for(let j=-4;j<=4;j++){
     const y=34+Math.round(j*j*.8);
     box(x+j*4-1,y,7,9,'#255849');box(x+j*4,y+1,6,6,'#41815e');box(x+j*4,y+1,5,2,'#a0ca56');
     box(x+j*3-1,47+Math.abs(j)*3,7,8,'#28735d');box(x+j*3,47+Math.abs(j)*3,6,2,'#8cba50')
    }
    box(x-2,48,5,6,'#845332');box(x+3,52,5,6,'#ebba50')
   }
  }
 }
 function loadArt(){
  if(!tokenImage){
   tokenImage=new Image();tokenImage.onload=paintCards;tokenImage.src='shelftokens.png'
  }
  return tokenImage
 }
 function token(c,index,x,y,h){
  const image=loadArt();
  if(!image.naturalWidth){
   c.fillStyle=colors[Math.floor(index/2)];c.fillRect(x-h*.35,y-h*.72,h*.7,h*.72);
   c.fillStyle='#fff4cb';c.fillRect(x-2,y-h*.59,4,h*.4);return
  }
  const col=index%4,r=Math.floor(index/4),cuts=[0,360,704,1086];
  const sh=cuts[r+1]-cuts[r]-2,sw=360,w=h*sw/sh;
  c.save();c.imageSmoothingEnabled=true;
  c.drawImage(image,col*362+1,cuts[r]+1,sw,sh,x-w*.5,y-h,w,h);c.restore()
 }
 // Carry the water, forest, gears and sky beyond the walkable grid. A
 // single reusable, world-aligned tile also covers a wide PC or a full
 // zoom-out. Decorative pixels never add a second collision layer.
 let edgeIndex=-1,edgePattern=null,edgeShade=null;
 function edge(c,i,w,h){
  if(edgeIndex!==i){
   const tile=document.createElement('canvas');tile.width=T*24;tile.height=V*28;
   const q=tile.getContext('2d');
   const box=(x,y,a,b,k)=>{q.fillStyle=k;q.fillRect(Math.round(x),Math.round(y),a,b)};
   box(0,0,tile.width,tile.height,seas[i]);
   for(let a=0;a<24;a++)for(let b=0;b<28;b++){
    const x=a*T,y=b*V,r=t=>seed(a,b,t+14*i);
    if(i===1){
     box(x,y,T,V,r(17)<.5?'#32624c':'#375a42');
     for(let t=0;t<9;t++){
      const u=x+r(t)*14,v=y+r(t+13)*10;
      box(u,v,5,5,'#438465');box(u,v,4,1,'#8ebc66');box(u+4,v+1,2,2,'#698e4f')
     }
     if(r(8)>.73){box(x+4,y+5,6,4,'#caaffb');box(x+6,y+4,2,6,'#f8c5ed')}
    }else if(i===2){
     if(r(31)<.5)continue;
     const z=x+r(17)*14+2,u=y+r(21)*11+2;
     box(z,u,1,1,'#dae4fe');
     if(r(7)>.87){box(z-1,u,3,1,'#accffd');box(z,u-1,1,3,'#ffe3ad')}
    }else if(i===3){
     for(let j=0;j<2;j++){
      box(x+1,y+j*7+1,16,6,r(j)>.45?'#844736':'#7b453c');
      box(x+1,y+j*7+1,16,1,'#b06c4c')
     }
     if(b%8===3){
      box(x,y+3,T,7,'#572d29');box(x,y+3,T,4,'#9b6341');box(x,y+4,T,1,'#d8a05d');
      if(a%5===1){box(x+3,y,10,12,'#583529');box(x+4,y+1,8,10,'#a7784d');box(x+6,y+3,4,5,'#daac5d')}
     }
    }else{
     box(x,y,T,V,r(16)>.62?'#ddffff19':'#06244212');
     for(let t=0;t<3;t++)box(x+r(t)*13,y+3+r(t+3)*9,3+Math.round(r(t+9)*4),1,i===5?'#ffc2a848':'#b5e9ef41')
    }
   }
   edgePattern=c.createPattern(tile,'repeat');edgeIndex=i;
   edgeShade=c.createRadialGradient(w/2,h/2,95,w/2,h/2,405);
   edgeShade.addColorStop(0,'#09152b00');edgeShade.addColorStop(.45,'#09152b48');edgeShade.addColorStop(1,'#09152bcd')
  }
  const zoom=magnification(),a=Math.floor(-ox/zoom)-1,b=Math.floor(-oy/zoom)-1;
  const dx=Math.ceil(vw/zoom)+4,dy=Math.ceil(vh/zoom)+4;
  c.save();c.beginPath();c.rect(a,b,dx,dy);c.rect(0,0,w,h);c.clip('evenodd');
  c.fillStyle=edgePattern;c.fillRect(a,b,dx,dy);
  if(timed(i)){
   for(let k=0;k<78;k++){
    const x=seed(k,72)*700-170,y=seed(k,82)*940-340;
    if(Math.sin(k+now/1400)>.54){
     c.fillStyle=i===5?'#ffc59478':'#c5f9ef70';c.fillRect(Math.floor(x),Math.floor(y),5,1)
    }
   }
  }
  c.restore();
  c.fillStyle=edgeShade;c.fillRect(a,b,dx,dy)
 }
 function draw(c){
  const i=active();if(i<0)return;
  const m=map,w=m.w*T,h=m.h*V;
  edge(c,i,w,h);
  if(timed(i)){
   for(let j=0;j<112;j++){
    const x=Math.floor(seed(j,21)*w),y=Math.floor(seed(j,41)*h),z=cell(m,Math.floor(x/T),Math.floor(y/V));
    if(z?.rank!==undefined&&z.rank<=m.level)continue;
    const b=(Math.cos(j*41.8+now/780)+1)*.5;
    if(b>.68){c.fillStyle=i===5?'#ffbf956d':'#9ce5eeaa';c.fillRect(x,y,2+Math.floor(b*4),1)}
   }
   if(i===5)for(let j=0;j<6;j++){
    const x=(j*101+now/84)%(w+220)-110,y=seed(j,14)*h;
    c.save();c.translate(x,y);c.scale(1,.22);
    const fog=c.createRadialGradient(0,0,0,0,0,110);
    fog.addColorStop(0,'#ff805a8a');fog.addColorStop(1,'#ff805a00');c.fillStyle=fog;c.fillRect(-110,-110,220,220);c.restore()
   }
  }else if(i===3){
   for(const y of [62,167]){
    c.save();c.translate(180,y);c.rotate(now/4600);
    c.fillStyle='#d79e59';for(let j=0;j<10;j++){c.rotate(Math.PI/5);c.fillRect(-2,-14,4,11)}
    c.restore()
   }
  }else{
   c.fillStyle=i===1?'#ffeebccc':'#e3f5ffbb';
   for(let j=0;j<22;j++)if(Math.sin(j*4+now/720)>.23)c.fillRect(seed(j,11)*w+Math.cos(j+now/940)*3,seed(j,31)*h,2,2)
  }
 }
 function after(o,x,y){
  const i=o.shelfIndex;
  if(!valid(i)||!o.label||!['shelfGate','shelfPoint'].includes(o.type))return;
  const main=o.type==='shelfGate',sz=main?20:26;
  const a=S.shelves?.pages?.[i];
  if(!a)return;
  oval(x,y,main?6:8,1,'#162b4950');
  token(ctx,o.token,x,y,sz);
  if(!main&&i===4&&'pqr'.includes(o.role)){
   const j='pqr'.indexOf(o.role),done=a.n&1<<j;
   if(done){
    ctx.fillStyle='#133d42';ctx.fillRect(x-5,y-8,10,8);
    p(x-3,y-5,2,2,'#a4ffe0');p(x-1,y-3,2,2,'#a4ffe0');p(x+1,y-5,2,2,'#a4ffe0');p(x+3,y-7,2,2,'#a4ffe0')
   }else oval(x,y-5,5,2,['#fffcdd','#80ecdf','#ffc457'][j])
  }
  if(i===5&&!main&&a.n>0&&(!o.rank||o.rank<a.n)){
   const glow=ctx.createRadialGradient(x,y-16,1,x,y-16,24);
   glow.addColorStop(0,'#ffdf95bd');glow.addColorStop(1,'#ff653e00');ctx.fillStyle=glow;ctx.fillRect(x-24,y-40,48,48)
  }
  if(!a.done&&(main||o===nextPoint(i)))patch(x+sz*.31,y-sz+Math.sin(now/580)*1.5,i===5?'#ffc588':'#ffefad')
 }

 // Never return to a spot that a resident or a new structure now occupies.
 function landing(i,inside=false){
  const z=i===3&&!inside?places.tower:places[sites[i].id],m=maps[z.map];
  const {gx,gy}=z;
  if(free(m,gx,gy))return {m,x:gx,y:gy};
  const c=m.cells.filter(t=>!t.solid&&around(m,t.x,t.y).length).sort((a,b)=>
   Math.hypot(a.x-gx,a.y-gy)-Math.hypot(b.x-gx,b.y-gy))[0];
  return c?{m,x:c.x,y:c.y}:{m:town,x:18,y:23}
 }
 function tripValid(i,v){
  const trip=S.shelves.trip;
  return v.allowed&&trip?.i===i&&trip.until>clock()&&trip.until<=v.until
 }
 function openWindow(i,v=dateWindow(i)){
  S.shelves.trip=timed(i)&&v.allowed?{i,until:v.until}:null;
  warned=0;nextDeadline=0
 }
 function restore(d){
  normalize(d.S.shelves);pending='';warned=0;lastBeat=nextDeadline=0;lastDisplay='';
  const m=maps[d.map],i=m?.shelfIndex;
  if(!valid(i)){finishTrip(5);return}
  const target=landing(i);
  const land=()=>{
   d.map=target.m.id;d.x=target.x;d.y=target.y;d.face='front';
   finishTrip(i);pending='潮路已经变了，溟月在原来的入口等你。'
  };
  walking=false;path=[];todo=[];dash=null;aiming=false;action='';
  // A half-written save can contain both a hidden map and a swimmer. Keep
  // an existing legal sea coordinate and its timers intact.
  if(d.S.swim){
   const x=d.S.swim.x,y=d.S.swim.y;
   if(Number.isFinite(x+y)&&swimmable(Math.round(x),Math.round(y))){
    d.map='town';d.x=x;d.y=y;finishTrip(i);return
   }
   d.S.swim=S.swim=null;land();return
  }
  if(S.swim)S.swim=null;
  if(!Number.isFinite(d.x)||!Number.isFinite(d.y)){land();return}
  const x=Math.round(d.x),y=Math.round(d.y),c=cell(m,x,y);
  if(!c){land();return}
  const v=dateWindow(i),same=tripValid(i,v);
  if(timed(i)){
   if(i===5&&!same||c.rank>0&&!same){land();return}
   if(!same)openWindow(i,v)
  }
  setLevel(m,layer(i));
  if(!free(m,x,y)){
   if(c.rank>0){land();return}
   d.x=6;d.y=12;d.face='back';pending='旧落脚处有障碍，回到了入口旁。'
  }
 }
 function initialize(){
  normalize(S.shelves);lastBeat=nextDeadline=warned=0;pin.hidden=true;
  if(!S.swim&&!$('swimBar').hidden)waterHud();
  if(active()>=0){
   const i=active();
   setLevel(map,layer(i))
  }else S.shelves.trip=null;
  if(pending){if(sheet.dataset.open==='shelfSite')closePanel();show(pending,5700);pending=''}
 }
 function resetTravel(){
  const control=auto||lift?.wasAuto||flight?.wasAuto;
  // A closing causeway cannot finish an old throw against the new wall.
  if(lift&&!lift.passenger)releaseHold(false);
  if(flight)flight=null;
  resetFingers();cancel();
  if(control)setAuto(true);
  // A message or diary draft is unrelated to this map. Keep its DOM and
  // current selection when the tide escorts the player in the background.
  if(!sheet.querySelector('input,textarea,[contenteditable=true]'))closePanel();
  follow()
 }
 function extract(i,reason){
  if(active()!==i||S.swim)return;
  resetTravel();finishTrip(i);
  const t=landing(i);
  transit(t.m,t.x,t.y,'front');pin.hidden=true;lastDisplay='';
  show(reason+'，已从原入口安全上岸。',5700);save()
 }
 function closeWindow(i,v){
  const old=map;
  const onRocks=(x,y)=>cell(old,Math.round(x),Math.round(y))?.rank>0;
  const exposed=onRocks(hero.x,hero.y)||flight&&onRocks(flight.ex,flight.ey)||lift&&onRocks(lift.x,lift.y);
  const lost=path.some(([x,y])=>onRocks(x,y));
  const reason=i===5?'赤雾退去，路灯已经熄灭':'海水漫过了礁路';
  openWindow(i,v);
  setLevel(old,layer(i));
  if(exposed||i===5){
   extract(i,reason);return
  }
  if(lost||dash||flight||lift){
   resetTravel();
   const x=Math.round(hero.x),y=Math.round(hero.y);
   if(free(map,x,y)){hero.x=x;hero.y=y}else{hero.x=6;hero.y=12}
   follow()
  }
  if(!sheet.hidden&&sheet.dataset.open==='shelfSite'&&sheet.querySelector('[data-shelf-time="'+i+'"]'))details(i);
  show(v.allowed?'又一次退潮了。之前的路线已收起，请看过路标再出发。':'礁路已被海水盖住。你在干燥的岸边，可以等下一次退潮。',5200);
  save()
 }
 function refresh(i){
  if(active()!==i||!timed(i))return true;
  const v=dateWindow(i);
  if(S.shelves.trip&&!tripValid(i,v)||i===5&&!v.allowed){
   closeWindow(i,v);return false
  }
  if(v.allowed&&!S.shelves.trip){
   openWindow(i,v);setLevel(map,layer(i));
   if(!sheet.hidden&&sheet.dataset.open==='shelfSite'&&sheet.querySelector('[data-shelf-time="'+i+'"]'))details(i);
   show('海水退了，通往'+sites[i].title+'的礁路露了出来。',4200);save()
  }
  return true
 }
 function chip(i){
  const a=S.shelves.trip;
  if(!a||!timed(i))return sites[i].title+' · '+timing(i);
  const t=a.until-clock();
  const urgency=t<=10000?3:t<=30000?2:t<=90000?1:0;
  if(urgency>warned){
   warned=urgency;
   show((i===5?'雾路快消失了':'潮水快回来了')+'，还有'+displaySeconds(t)+'。点上方的潮路牌可以安全折返。',5700)
  }
  return (urgency?'回岸 · ':sites[i].title+' · ')+timing(i)
 }
 function finishTrip(i){
  if(i===5&&!row(i).done)row(i).n=0;
  S.shelves.trip=null
 }
 // Resolve a changed tide before an airborne landing or dash that would
 // otherwise collide with a cell which was safe on the previous frame.
 function beforeMovement(){
  const i=active();
  if(i>=0&&timed(i)&&(flight||dash||lift))refresh(i)
 }
 function tick(){
  const i=active(),t=clock();
  if(i<0){
   if(S.shelves.trip)finishTrip(S.shelves.trip.i);
   pin.hidden=true;lastDisplay=''
  }
  else{
   if(!refresh(i))return;
   if(t>=nextDeadline||nextDeadline-t>1000||!lastDisplay){
    const label=chip(i);nextDeadline=t+450;
    if(lastDisplay!==label){pin.textContent=label;lastDisplay=label}
    pin.classList.toggle('urgent',!!warned&&timed(i))
   }
   pin.hidden=!!S.swim||!sheet.hidden&&(!warned||sheet.dataset.open==='shelfSite');
  }
  if(sheet.hidden||!['shelfSite','shelfAtlas'].includes(sheet.dataset.open)||t<lastBeat&&lastBeat-t<=650)return;
  lastBeat=t+500;
  for(const el of sheet.querySelectorAll('[data-shelf-time]')){
   const n=+el.dataset.shelfTime;
   if(!valid(n))continue;
   if(el.dataset.open!==String(available(n))){
    if(sheet.dataset.open==='shelfSite')details(n);else atlas();
    return
   }
   el.textContent=timing(n);
   el.classList.toggle('urgent',active()===n&&!!warned)
  }
 }
 function discovery(o){
  const i=[0,3,1,2,5,4][o?.site];
  if(valid(i)&&S.shelves&&!row(i).clue)row(i).clue=clock()
 }
 function door(i){return places[sites[i].id]}
 function canAct(){
  return pierReady()&&!walking&&!dash&&!roadAir&&!fishing&&!auto
 }
 function visit(i){
  if(!canAct()||!on(door(i)))return show('先走到入口，再沿着路标进去。');
  if((i===2||i===5)&&!available(i))return details(i);
  const s=sites[i],rec=row(i);
  closePanel();cancel();
  if(i===5&&!rec.done)rec.n=0;
  openWindow(i);setLevel(s.m,layer(i));
  transit(s.m,6,12,'back');pin.hidden=false;lastDisplay='';
  if(!rec.seen){rec.seen=clock();recordDay('在'+s.where+'找到了通往'+s.title+'的路。','travel')}
  show(tidal(i)&&!available(i)?'礁路还在水下。岸边可以看线索，涨潮不会伤到这里。':'先到'+s.first+'旁看看。点上方路牌可以查看路线。',5200);
  save()
 }
 function arrival(o){
  const i=o?.shelfIndex;if(!valid(i))return false;
  if(o.type==='exit'&&map===sites[i].m){
   // Cross-map navigation expects an exit directly into town. Leaving the
   // basement by hand returns to the staircase inside the lighthouse.
   const to=landing(i,i===3&&!todo.length&&!huntTarget);
   finishTrip(i);
   transit(to.m,to.x,to.y,'front');pin.hidden=true;lastDisplay='';
   if(todo.length)next();else if(huntTarget)findOnArrival();else if(auto)quietStop();
   save();return true
  }
  if(o.type!=='shelfGate'&&o.type!=='shelfPoint')return false;
  todo=[];huntTarget=null;
  if(!on(o)||o!==places[o.id]||auto||condition==='ghost'){show('这段路需要亲自来看看。');return true}
  if(o.type==='shelfGate'){details(i);return true}
  if(active()!==i||!refresh(i))return true;
  details(i);return true
 }
 function ready(i,o){
  if(active()!==i||!refresh(i))return false;
  if(!canAct()||!on(o)||!free(map,o.gx,o.gy)||o.rank>map.level)return false;
  if(i===2&&!available(i))return false;
  return true
 }
 function complete(i){
  const s=sites[i],p=row(i);
  if(!p.found||p.done||!ready(i,s.lastPoint))return;
  p.done=clock();
  bayEvent({kind:'coast',key:s.id,place:s.id,title:s.title+' · '+s.stamp,
   body:s.memo,actors:['me'],scope:'private',source:'shelves/'+s.id});
  keep('me','我在'+s.title+'收好了「'+s.stamp+'」。'+s.memo);
  playPose('wave',1800);log('手账新印 · '+s.stamp);details(i,'收好了「'+s.stamp+'」。')
 }

 // Public puzzle descriptions and local state. Each move is checked against
 // the physical point again, including stale taps after tide or map changes.
 const beats=['水滴','碎浪','风声'];
 const sequence=p=>[0,2,1,0].map(k=>(k+Math.floor(p.found/1200000))%3);
 const lights=n=>{
  const left=n^145;
  let dark=0;
  for(let k=0;k<9;k++)if(left&1<<k){
   const x=k%3,y=Math.floor(k/3);
   for(const [a,b] of [[0,0],...compass])if(between(x+a,0,2)&&between(y+b,0,2))dark^=1<<(k+a+b*3)
  }
  return dark
 };
 const pos=k=>String.fromCharCode(65+k%5)+(Math.floor(k/5)+1);
 const stars=p=>[[6,18,9],[16,7,14],[2,16,19]][Math.floor(p.found/86400000)%3];
 const mirrors=[[1,3],[1,1],[3,1],[3,2]];
 function lightPath(n){
  const mask=n^3,points=[[0,112]],seen=new Set();
  let x=0,y=3,dx=1,dy=0,next=-1;
  while(between(x,0,4)&&between(y,0,3)){
   const id=x+','+y+','+dx+','+dy;
   if(seen.has(id))break;
   seen.add(id);
   const i=mirrors.findIndex(([a,b])=>a===x&&b===y);
   if(i!==-1){
    points.push([16+x*32,16+y*32]);
    if(next<0&&!(n&1<<i))next=i;
    if(mask&1<<i)[dx,dy]=[dy,dx];else[dx,dy]=[-dy,-dx]
   }
   x+=dx;y+=dy
  }
  points.push([clamp(16+x*32,0,160),clamp(16+y*32,0,128)]);
  return {hit:x===5&&y===2,next,points}
 }
 const bits=n=>((n&1)?1:0)+((n&2)?1:0)+((n&4)?1:0);
 const countLabel=i=>{
  const p=row(i);
  if(p.done)return '已拓印';
  if(!p.found)return p.seen?'抵达过':p.clue?'捡到线索':'未探访';
  return ['回声 '+p.n+' / 4','寻萤中','星位 '+p.n+' / 3','接光中','贝石 '+bits(p.n)+' / 3','灯标 '+p.n+' / 3'][i]
 };
 const field=(name,n,content)=>'<button class="shelfCell" type="button" aria-label="'+name+'" data-ui="'+n+'">'+content+'</button>';
 function game(i){
  const r=row(i);
  if(i===0){
   const trail=sequence(r).map((v,j)=>'<span class="'+(j<r.n?'lit':j===r.n?'next':'')+'">'+beats[v]+'</span>').join('');
   return '<p>按海螺记下的顺序触碰晶簇。碰错可以从头再听。</p><div class="shelfTrack">'+trail+'</div>'+
    '<div class="shelfOptions">'+beats.map((s,k)=>choice('move',i,s,k)).join('')+'</div>'
  }
  if(i===1){
   const dark=lights(r.n);
   const cells=Array.from({length:9},(_,k)=>{
    const dim=!!(dark&1<<k);
    return field('第'+(k+1)+'盏 · '+(dim?'暗':'亮'),call('move',i,k),'<span class="'+(dim?'dim':'lit')+'">'+icon(2)+'<small>'+(k+1)+'</small></span>')
   });
   return '<p>碰一盏灯，它和上下左右的灯都会变换明暗。让九盏灯同时亮起。</p>'+
    '<div class="shelfLights">'+cells.join('')+'</div>'+assist(i)
  }
  if(i===2){
   const target=stars(r);
   const board=Array.from({length:25},(_,k)=>{
    const found=target.slice(0,r.n).includes(k);
    return field('星位 '+pos(k),call('move',i,k),'<span class="'+(found?'lit':'')+'">'+(found?'★':pos(k))+'</span>')
   });
   return '<p>按望远镜上的三组刻度依次选中星位，留下航线。</p><div class="shelfTrack">'+target.map((k,j)=>
    '<span class="'+(j<r.n?'lit':j===r.n?'next':'')+'">'+pos(k)+'</span>').join('')+'</div><div class="shelfStars">'+board.join('')+'</div>'
  }
  if(i===3){
   const {points}=lightPath(r.n);
   const svg='<svg viewBox="0 0 160 128" aria-label="灯光折射路线"><polyline points="'+points.map(a=>a.join(',')).join(' ')+'"/><circle cx="153" cy="80" r="6"/><circle cx="7" cy="112" r="4"/></svg>';
   const cells=mirrors.map(([x,y],k)=>'<button class="shelfMirror" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'" aria-label="转动镜片'+(k+1)+'" data-ui="'+
    call('move',i,k)+'"><b>'+((r.n^3)&1<<k?'＼':'／')+'</b><small>'+(k+1)+'</small></button>');
   return '<p>左下角的光要到达右边金环。每次点一面镜片，它就转个方向。</p>'+
    '<div class="shelfPrism">'+svg+cells.join('')+'</div>'+assist(i)
  }
  return ''
 }
 const assist=i=>'<div class="shelfOptions">'+choice('hint',i,'找个提示')+choice('reset',i,'重新摆放')+'</div>';
 function interact(i,k,t){
  const s=sites[i],a=row(i);
  if(a.done)return details(i);
  if(k==='take'){
   const target=places[marker(i+t)];
   if(!target||!s.m.points.includes(target)||!ready(i,target))return;
   if(t==='a'){
    if(!a.found)a.found=clock();
    if(i===5&&a.n===0)a.n=1
   }else if(!a.found)return;
   else if(i===4){
    if(t==='b'){if(a.n===7)complete(i);return}
    const j='pqr'.indexOf(t);
    if(j<0||a.n&1<<j)return;
    a.n|=1<<j
   }else if(i===5){
    if(t==='b'){if(a.n===3)complete(i);return}
    const j='pq'.indexOf(t);
    if(j<0||a.n!==j+1)return;
    a.n++
   }else return;
   setLevel(map,layer(i));playPose('gather',1400);save();
   return details(i,t==='a'?['记下了潮声。','一只萤火虫钻进了松果灯。','把三组星位抄进了观测纸。','擦去了棱镜上的海盐。','小船已经系牢。','第一段石路从雾里浮起来了。'][i]:
    i===4?'把这块贝石放进了布袋。':'下一段石路亮了。')
  }
  if(!a.found||!ready(i,s.lastPoint))return;
  if(k==='hint'){
   if(i===1){
    const j=Array.from({length:9},(_,k)=>k).find(k=>(a.n^145)&1<<k);
    return details(i,'萤火虫停在第 '+(j+1)+' 盏灯旁。')
   }
   if(i===3)return details(i,'从光源看过去，下一面要转的是 '+(lightPath(a.n).next+1)+' 号镜。');
   return
  }
  if(k==='reset'&&(i===1||i===3)){a.n=0;save();return details(i,'摆回了刚来时的样子。')}
  if(k!=='move'||!/^(?:[0-9]|1[0-9]|2[0-4])$/.test(t))return;
  const x=+t;
  let done=false,tip='';
  if(i===0&&x<3){
   if(sequence(a)[a.n]===x)a.n++;else{a.n=0;tip='回声散开了。先听第一声。'}
   done=a.n===4
  }else if(i===1&&x<9){
   a.n^=1<<x;done=!lights(a.n)
  }else if(i===2){
   const n=stars(a)[a.n];
   if(x===n)a.n++;else tip='下一颗在 '+pos(n)+' 位。';
   done=a.n===3
  }else if(i===3&&x<4){
   a.n^=1<<x;done=lightPath(a.n).hit
  }else return;
  if(done)return complete(i);
  save();details(i,tip,true)
 }
 function nextPoint(i){
  const s=sites[i],r=row(i);
  if(r.done)return;
  if(!r.found||i===5&&!r.n)return s.firstPoint;
  if(i===4){
   const next='pqr'.split('').find((_,j)=>!(r.n&1<<j));
   if(next)return places[marker(i+next)]
  }
  if(i===5&&r.n<3)return places[marker(i+'pq'[r.n-1])];
  return s.lastPoint
 }
 function scene(i){
  return '<canvas class="shelfScene" data-shelf-scene="'+i+'" aria-label="'+sites[i].title+'" width="680" height="379"></canvas>'
 }
 function icon(k){
  return '<canvas width="88" height="88" data-shelf-token="'+k+'" aria-hidden="true"></canvas>'
 }
 function paintCards(){
  if(sheet.hidden||!['shelfSite','shelfAtlas','shelfPrint'].includes(sheet.dataset.open))return;
  if(!chartImage){
   chartImage=new Image();chartImage.onload=paintCards;chartImage.src='shelfscenes.png'
  }
  if(chartImage.naturalWidth)for(const el of sheet.querySelectorAll('[data-shelf-scene]')){
   const i=+el.dataset.shelfScene;
   el.getContext('2d').drawImage(chartImage,(i%2)*684+2,Math.floor(i/2)*383+2,680,379,0,0,680,379)
  }
  if(loadArt().naturalWidth)for(const el of sheet.querySelectorAll('[data-shelf-token]')){
   const c=el.getContext('2d');c.clearRect(0,0,88,88);token(c,+el.dataset.shelfToken,44,87,86)
  }
 }
 const timeTag=i=>'<span data-shelf-time="'+i+'" data-open="'+available(i)+'">'+timing(i)+'</span>';
 const stampTag=i=>'<div class="shelfStamp">'+icon(i*2+1)+'<div><b>'+sites[i].stamp+'</b><small>'+sites[i].memo+'</small></div></div>';
 const clues=[
  '海螺旁有一道朝西的蓝印。月牙海滩的最西头能听见它。','一枚松果落在海莓地边，沿许愿树东边的林荫去找。',
  '夜里，温泉山谷的观星台东边有几级旧石阶。','旧航海图的背面写着，灯塔西墙后藏着一道铜阶。',
  '贝石听得见沉船湾南岸的系船铃。退潮后朝小船走。','过西栈桥后，先看沉船湾岸边那盏红灯。'
 ];
 function atlas(){
  const n=stampCount(),local=active();
  const list=sites.map(s=>{
   const i=s.i,r=row(i);
   return '<button class="shelfPage" data-ui="'+call('page',i)+'">'+scene(i)+
    '<b>'+s.title+'</b><span class="shelfCap">'+icon(i*2+(r.done?1:0))+'<strong>'+countLabel(i)+'</strong></span>'+
    timeTag(i)+'</button>'
  }).join('');
  openPanel('潮迹手账','<div class="shelfLead"><b>沿潮水走一走</b><strong>'+n+' / 6</strong>'+
   '<p>六张藏在岸边的画页。先找岸上的路标，走到实处再留下拓印。</p></div>'+
   (local<0?'':'<div class="shelfOptions">'+choice('page',local,'查看此处路线',undefined,true)+choice('out',local,'离开这里')+'</div>')+
   '<div class="shelfPages">'+list+'</div>'+
   '<div class="shelfOptions">'+choice('prints',undefined,'翻看拓印 · '+n)+btn('atlasSea','退潮寻宝')+'</div>'+
   '<p class="shelfTip">沿用海边的潮汐。每 20 分钟退潮一回，礁路露出 10 分钟。涨潮前会提醒，来不及回岸也会有人护送。</p>','shelfAtlas');
  paintCards()
 }
 function prints(){
  const n=stampCount();
  openPanel('潮迹拓印','<div class="shelfLead"><b>'+(n===6?'六封海岸来信':'一路拾起的光')+'</b><strong>'+n+' / 6</strong>'+
   '<p>'+(n===6?'灯塔的旧光路、林子里的灯和雾里的船，都有了回家的方向。':'每张画页各留一枚拓印。再次到访时，拓印还会在原处。')+'</p></div>'+
   sites.map(s=>row(s.i).done?'<section class="shelfPrint">'+scene(s.i)+stampTag(s.i)+'</section>':'').join('')+
   '<div class="shelfOptions">'+choice('atlas',undefined,'回潮迹手账')+'</div>','shelfPrint');
  paintCards()
 }

 function tripButtons(i){
  const s=sites[i],r=row(i),at=active()===i,gate=on(door(i))&&!walking;
  if(!at){
   const intro=i===3?'入口在灯塔里面，要先走进塔内。':tidal(i)?'涨潮也可以到岸边等潮水。':'沿路走到小标记处，就能看到入口。';
   const line=gate?choice('in',i,'走进去',undefined,true):choice('walk',i,'去找「'+s.gate+'」',undefined,true);
   if((i===2||i===5)&&!available(i)){
    const need=i===2?'入夜后，或鲸歌极夜到来时，旧观测站才会开门。':'等赤雾蜃潮出现，再回来找这条路。';
    return '<p>'+need+'也可以在天气手账试用相应天象，持续 10 分钟。</p><div class="shelfOptions">'+
     (gate?'':line)+choice('trial',i,i===2?'试用鲸歌极夜':'试用赤雾蜃潮')+'</div>'
   }
   return '<p>'+intro+'</p><div class="shelfOptions">'+line+'</div>'
  }
  const target=nextPoint(i);
  let html='';
  if(target){
   if(i===2&&!available(i))html='<p>天已经亮了。星位会保留，等到入夜可以接着观测。</p>'+choice('trial',i,'试用鲸歌极夜');
   else if(target.rank>map.level)html='<p>海水盖住了石路。这一侧是干燥的等候区，等退潮再出发吧。</p>';
   else if(!on(target)||walking)html='<div class="shelfOptions">'+choice('walk',i,'走到'+target.caption,target.role,true)+'</div>';
   else if(target.role==='a'){
    const text=['把螺贴近耳边','点亮松果灯','记下三处星位','擦亮棱镜','系好小船','点亮第一盏'][i];
    html='<div class="shelfOptions">'+choice('take',i,text,'a',true)+'</div>'
   }else if(target.role==='b'&&i<4)html='<section class="shelfPuzzle">'+game(i)+'</section>';
   else{
    const label=target.role==='b'?i===4?'垒好归航路标':'挂起雾中灯':i===4?'捡起'+target.caption:'点亮'+target.caption;
    html='<div class="shelfOptions">'+choice('take',i,label,target.role,true)+'</div>'
   }
   if(i===4&&r.found)html+='<div class="shelfTrack">'+['白贝石','青贝石','金贝石'].map((t,j)=>'<span class="'+(r.n&1<<j?'lit':'')+'">'+t+'</span>').join('')+'</div>';
   if(i===5&&r.n)html+='<p class="shelfTip">已点亮 '+r.n+' 盏。中途离开或雾散后，需要重新点亮沿途灯标。</p>'
  }
  return html+'<div class="shelfOptions">'+choice('out',i,i===3?'回到塔里':'走回入口')+
   (timed(i)||!pierReady()?choice('safe',i,'请求护送'):'')+'</div>'
 }
 function details(i,tip='',keepScroll=false){
  const s=sites[i],a=row(i),at=active()===i,scroll=keepScroll?sheet.scrollTop:0;
  const value=at&&canAct()&&on(s.lastPoint)&&!a.done&&a.found;
  const lead='<div class="shelfHead">'+icon(i*2)+'<div><b>'+s.where+'</b><small>'+countLabel(i)+'</small></div>'+timeTag(i)+'</div>';
  const picture=value?'':scene(i);
  const trail=at?'<div class="shelfTrack shelfJourney"><span class="'+(a.found?'lit':'next')+'">'+s.first+'</span><i>›</i><span class="'+(a.done?'lit':a.found?'next':'')+'">'+s.last+'</span></div>':'';
  openPanel(s.title,'<section class="shelfStory">'+picture+lead+
   (value?'':'<p>'+s.intro+'</p>')+trail+
   (a.done?stampTag(i):'')+
   (tip?'<div class="shelfMemo" role="status">'+esc(tip)+'</div>':'')+
   tripButtons(i)+
   (!at&&a.clue?'<p class="shelfMemo">岸边拾到的线索　'+clues[i]+'</p>':'')+
   '</section><div class="shelfOptions">'+choice('atlas',undefined,'全部潮迹')+choice('prints',undefined,'我的拓印')+'</div>','shelfSite');
  paintCards();sheet.scrollTop=scroll
 }
 function action(k,arg,t){
  if(!k||k==='atlas')return atlas();
  if(k==='prints')return prints();
  if(k==='local')return active()<0?atlas():details(active());
  if(!/^[0-5]$/.test(arg))return;
  const i=+arg,s=sites[i];
  if(k==='page')return details(i);
  if(k==='trial'&&(i===2||i===5)&&!available(i)){
   trySky(i===2?'6':'8');
   if(active()>=0&&!refresh(active()))return;
   return details(i,'天色变了，试用天气将持续十分钟。')
  }
  if(active()>=0&&!refresh(active()))return;
  if(k==='out'&&active()===i)return go('out'+s.id);
  if(k==='safe'&&active()===i&&(timed(i)||!pierReady()))return extract(i,'护送船到了');
  if(k==='walk'){
   if(!t)return go(s.id);
   const o=places[marker(i+t)];
   if(active()!==i||!o||!map.points.includes(o)||o.rank>map.level)return;
   return go(o.id)
  }
  if(k==='in')return visit(i);
  if(sheet.hidden||sheet.dataset.open!=='shelfSite'||active()!==i||!sheet.querySelector('[data-shelf-time="'+i+'"]'))return;
  interact(i,k,t)
 }
 const link=()=>'<button class="shelfEntry" data-ui="shelves"><b>沿岸的隐藏地点</b><span>潮迹拓印 '+stampCount()+' / 6　›</span></button>';
 sites.forEach(build);
 registerPier('shelves',{init:initialize,restore,arrival,discovery,link,tick,beforeMovement,draw,after,action,
  cards:()=>[['shelves',15,'潮迹手账','六处隐藏地点与潮汐']]})
})()
