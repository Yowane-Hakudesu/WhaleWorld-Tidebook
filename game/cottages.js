// Character profiles, the place they live, and the one thing kept on their desk.
const neighborsBook={
 momo:['拾贝人','沫沫的贝屋','打磨贝壳','收集潮声','缺口的贝壳','想凑齐七种不同的螺纹。','这片缺口像小月牙。我磨了很久，才不扎手。',3,28,'#418e88','shell'],
 lulu:['花艺师','露露的花房','扎花束','压花','四叶草书签','想把广场种满野花。','四片叶子一起压进书里，明年再看还是绿的。',28,6,'#ce676b','farm'],
 shio:['守塔人','汐的听风屋','记录潮位','听鲸歌','铜制风向标','想记下每一种鲸歌。','看，风向变了。今夜听鲸歌要去西边。',6,6,'#7084ae','moon'],
 rin:['邮差','凛的邮亭','投递信件','集邮','第一枚邮戳','想把所有迟到的信都送到。','那天刚上岗，手一抖，邮戳盖歪了一点。',76,12,'#cb7979','mail'],
 yuki:['种植员','雪的田舍','收海莓','试烤果派','麦穗草帽','想种出冬天也能结果的海莓。','帽沿上这一圈是我编的，挡得住一整个夏天。',31,49,'#b98145','bread'],
 nana:['茶汤师','娜娜的茶庐','调花茶','收集茶具','青瓷杯','想调一壶有海风味道的茶。','杯底画了只小鱼。茶喝完了，鱼才游出来。',78,51,'#966991','tea'],
 bubble:['鱼群观察员','泡泡的海屋','数鱼群','画鱼','玻璃小鱼','想画完岸边的鱼群图鉴。','这条鱼只有一颗斑点。猜猜我在哪儿见过它？',32,95,'#438fb4','fish'],
 sora:['航海员','空的船舱','校对海图','辨认星星','旧罗盘','想找回遗失的北方航线。','这枚指针偶尔会卡住。轻敲一下，它又知道北在哪儿了。',80,98,'#477795','gem']
};
function buildCottage(id){
 const [,name,,,,,,a,b,color,sign]=neighborsBook[id],key='room'+id;
 // Boardwalks, doors, existing homes and roads stay free.
 const candidates=town.cells.filter(c=>!c.solid&&Math.hypot(c.x-a,c.y-b)<14);
 const score=c=>(c.x-a)**2+(c.y-b)**2;
 candidates.sort((l,r)=>score(l)-score(r));
 const start=candidates.find(c=>{
  for(let i=c.x;i<c.x+5;i++)for(let j=c.y;j<c.y+3;j++)
   if(!free(town,i,j)||!['grass','sand'].includes(cell(town,i,j).kind))return false;
  return free(town,c.x+2,c.y+3)&&!town.things.some(o=>o.id&&o.x+o.w>=c.x&&o.x<c.x+6&&o.y+o.h>=c.y&&o.y<c.y+4)
 });
 if(!start)throw Error('No home site '+id);
 const room=house(key,name,start.x,start.y,5,3);room.host=id;room.color=color;
 halls[key]={color,sign,job:'desk'+id};
 const flip=['lulu','rin','nana','sora'].includes(id);
 add(room,'','bed',flip?9:1,3,3,4,'');
 add(room,'','window',5,1,3,1);
 add(room,'desk'+id,'table',flip?2:8,4,3,2,neighborsBook[id][4]);
 add(room,'','shelf',flip?1:10,9,2,2);
 add(room,'rest'+id,'bench',flip?8:3,10,2,1,'坐坐');
 add(room,'','pot',flip?4:8,2);
 add(room,'host'+id,'host',7,8,1,1,people[id][0],4,8)
}
function buildNeighborhood(){for(const id of Object.keys(neighborsBook))buildCottage(id)}
