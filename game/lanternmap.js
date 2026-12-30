// Six fixed plots. Existing destinations, beaches and paths are unchanged.
const lanternHomes=[
 ['茉莉窗',51,9,'#318b86','tea','新茶在窗边晾着，推窗就能看见商街。'],
 ['麦穗屋',16,47,'#cb8550','bread','穿过牧场就到家。风吹过来有干草的香气。'],
 ['风铃居',52,56,'#a2729b','gem','门檐下的风铃，隔着温泉的雾也听得见。'],
 ['蓝潮阁',8,96,'#488eb5','fish','每天清早，渔港的第一声汽笛就来了。'],
 ['晚星舍',59,92,'#6b77b2','moon','阁楼的窗子正对着沉船湾的星空。'],
 ['橘灯屋',73,117,'#cc685f','mail','门前有盏暖橙色的小灯，晚归的人总能找到路。']
];
const cottageKey=n=>'haven'+n;
function buildLanternHomes(){
 for(const [i,[name,x,y,color,sign]] of lanternHomes.entries()){
  const n=i+1,key=cottageKey(n);
  town.things=town.things.filter(o=>o.id||!between(o.x,x,x+4)||!between(o.y,y,y+2));
  const room=house(key,name,x,y,5,3);
  room.lantern=n;room.color=color;
  halls[key]={color,sign,job:'album'+n};
  const flip=n%2===0;
  add(room,'','bed',flip?9:1,3,3,4);
  add(room,'','window',5,2,3,1);
  add(room,'album'+n,'table',flip?2:8,4,3,2,'窗边展台');
  add(room,'','shelf',flip?1:10,9,2,2);
  add(room,'restHaven'+n,'bench',flip?8:3,10,2,1,'坐坐');
  add(room,'','pot',flip?4:8,2)
 }
}
buildLanternHomes();
// If an old save occupied the grass under a new house, emerge at its own entrance.
function clearNewPlot(obj){
 if(!obj)return;
 const x=Math.round(obj.x),y=Math.round(obj.y);
 for(const [i,[,a,b]] of lanternHomes.entries()){
  if(!between(x,a,a+4)||!between(y,b,b+2))continue;
  const o=places[cottageKey(i+1)];obj.x=o.gx;obj.y=o.gy;
  if(obj.path)obj.path=[];
  return
 }
}
