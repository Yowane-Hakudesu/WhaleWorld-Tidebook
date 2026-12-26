const businesses=[
 ['bakery','海盐烘焙坊','bake','烤海莓派','counter','#c05a4c','bread'],
 ['post','蓝鸥邮局','mail','领取包裹','table','#267779','mail'],
 ['mill','海莓磨坊','millwork','磨制面粉','counter','#bb6a31','mill'],
 ['barn','云朵牧舍','feed','照料小羊','counter','#718845','farm'],
 ['spa','云雾温泉','bath','泡温泉','pool','#61749e','steam'],
 ['tea','竹影茶屋','serve','茶屋帮工','table','#428069','tea'],
 ['fishery','星屿鱼市','sell','卖鱼和珍珠','counter','#357497','fish'],
 ['inn','星灯旅舍','stew','煮鱼汤','table','#bc6241','moon'],
 ['museum','鲸歌展馆','exhibit','修复展品','table','#796599','shell'],
 ['studio','珊瑚工房','craft','制作珠饰','counter','#bf6173','gem']
];
const halls={},names=['海莓','露露','小汐'];
const islandPoints=[
 ['picnic','野餐会','bench'],['berry','采海莓','farm'],['spring','山泉','fountain'],['pier','海钓台','dockpost'],['dig','找珍珠','shell']
];
const residents=[
 ['rin','凛','替邮局跑腿','哼，信封压平再装好，别折到角了。'],
 ['yuki','雪','在海莓地里忙活','要挑熟透的红果子。摘下来我帮你洗。'],
 ['nana','娜娜','在温泉街散步','山泉暖乎乎的，泡完脚就想睡觉了。'],
 ['bubble','泡泡','盯着岸边的鱼群','我会替你看着鱼漂的！这次绝对不偷吃。'],
 ['sora','空','在找古老的航线','把珍珠放在灯下，里面好像有一小片海。']
];
for(let i=0;i<5;i++){
 const [x,y]=districts[i];
 for(let j=0;j<2;j++){
   const [id,name,job,label,kind,color,sign]=businesses[i*2+j];
   const a=x+(j?6:-6),m=house(id,name,a-2,y-9,5,3);
   halls[id]={a,y,color,sign,job};m.color=color;m.sign=sign;
   add(m,job,kind,4,5,5,2,label);
   add(m,'','shelf',1,2,2,3);add(m,'','shelf',10,2,2,3);
   add(m,'rest'+i+j,'bench',j?8:2,9,2,1,'稍坐一会');
   add(m,'','pot',j?2:10,9);
   add(town,'','lamp',a+(j?3:-3),y-5)
 }
 const [id,name,info]=residents[i];people[id]=[name,info];
 add(town,id,'npc',x+3,y+1,1,1,name,x+2,y+1);
 const [pid,label,kind]=islandPoints[i];
 add(town,pid,kind,x-4,y+1,kind==='farm'?4:2,kind==='farm'?3:1,label,x-3,y+4,kind!=='farm');
 add(town,'jetty'+i,'jetty',x+1,y+8,2,1,'海鸥站',x,y+8);
 add(town,'','lamp',x-2,y-2);
 add(town,'','lamp',x+2,y-2);
 for(let k=-1;k<=1;k++)add(town,'','tree',x+6+k*2,y+7);
}
add(town,'jetty5','jetty',21,26,2,1,'海鸥站',21,27);
add(town,'board','board',20,22,1,1,'委托栏');
add(town,'spot','dockpost',22,35,1,1,'钓鱼',23,35);
add(town,'stall','stall',28,21,2,1,'潮汐集市');
add(town,'orchard','farm',24,63,4,3,'海莓田',25,66,false);
add(town,'shellbay','shell',75,113,1,1,'挖珍珠',75,114,false);
add(town,'reef','fossil',63,109,2,2,'旧船残骸');
add(town,'peak','scope',77,66,2,1,'观星台');
add(town,'music','music',55,23,2,1,'海风舞台');
add(town,'wishing','tree',15,65,1,1,'许愿树');
add(town,'picnic2','bench',30,109,2,1,'落日野餐');
buildNeighborhood();
const entrances=town.things.filter(o=>o.label);
for(let c of town.cells){
 if(c.kind!=='grass'||c.solid||c.y<40&&c.x<37)continue;
 const d=districts.find(([x,y,a,b])=>Math.hypot((c.x-x)/a,(c.y-y)/b)<1);
 if(!d||entrances.some(o=>Math.hypot(c.x-o.gx,c.y-o.gy)<3))continue;
 const edge=Math.abs(c.x-d[0])>10||Math.abs(c.y-d[1])>10;
 const r=seed(c.x,c.y,154);
 if(r<(edge?.24:.05))add(town,'',r<.018?'rock':'tree',c.x,c.y)
}
// Keep all open land connected, including forest edges.
function connectLand(){
 let reach=new Set(['18,23']),queue=[[18,23]];
 for(let index=0;index<queue.length;index++){
  const [x,y]=queue[index];
  for(const [a,b] of around(town,x,y))if(!reach.has(a+','+b)){reach.add(a+','+b);queue.push([a,b])}
 }
 return reach
}
for(let i=0;i<8;i++){
 const ok=connectLand(),before=town.things.length;
 for(let c of town.cells)if(!c.solid&&!ok.has(c.x+','+c.y)){
   const k=town.things.findIndex(o=>!o.id&&Math.abs(c.x-o.x)+Math.abs(c.y-o.y)===1);
   if(k>=0){let o=town.things.splice(k,1)[0];cell(town,o.x,o.y).solid=false}
 }
 if(town.things.length===before)break
}
const atlasGroups=[
 ['鲸鱼小镇','home shop sea farm dock tower spot board stall bench window'],
 ...districts.map(([x,y,w,h,name],i)=>[name,[businesses[i*2][0],businesses[i*2+1][0],islandPoints[i][0],['music','wishing','peak','picnic2','reef'][i]].join(' ')])
];
function locationName(){
 if(map!==town)return map.name;
 const {x,y}=hero;
 if(y>=128)return '南鲸外海';
 if(x>=96)return '东潮海域';
 if(cell(map,Math.round(x),Math.round(y))?.kind==='dock')return y<40&&x<30?'旧码头':'海上栈桥';
 if(x>36||y>39){
  return districts.reduce((a,b)=>Math.hypot(x-a[0],y-a[1])<Math.hypot(x-b[0],y-b[1])?a:b)[4]
 }
 return y>=27?'月牙海滩':y<=9?'灯塔北坡':x<12?'小菜园':x>26?'东边小径':y<=16?(x<18?'小屋旁':'商业街'):'鲸鱼广场'
}
