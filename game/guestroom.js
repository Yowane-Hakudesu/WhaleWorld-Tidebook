// Each guest owns her keepsakes, even when the inn's bed numbers change.
const roomLinen=[
 ['海盐蓝','#2d668a','#438fba','#89d4df','#d3f1e6'],
 ['海棠粉','#984e63','#d36d70','#ffb486','#ffe9bb'],
 ['竹叶青','#296569','#4a9d88','#a2d39d','#f6f7c1'],
 ['星莓紫','#554582','#8273ba','#d9aad6','#ffe5bf']
];
const roomKeepsakes=[
 ['盐船的白羽','运盐船靠岸的早晨，有一片羽毛落在船尾。我一唱歌，海鸟就跟着叫。'],
 ['渔村的花枝','我从北边的渔村带来一枝小花。要是冬天也能开花，窗台就不会寂寞了。'],
 ['旧网里的海玻璃','补渔网时捡到的。迎着光看，里面像藏着一整片浅海。'],
 ['记满浪声的小本子','跟着灯塔的光走，记下了好多种浪声。翻开这一页，就到了鲸湾。'],
 ['山谷里的红薯','翻过山谷时带来的，选了一颗留种。等长出叶子，就能移进花盆啦。'],
 ['船厂的小木船','以前在船厂捡到一块小木头。我把它削成了想造的那条船。']
];
const roomSpots=[['行李',186,114],['海窗',106,35],['床铺',33,87],['展台',178,64]];
function roomChoices(v){
 const crafts=Object.keys(v.crafts||{}).map(Number).filter(j=>craftNames[j]&&v.crafts[j]).sort((a,b)=>v.crafts[b]-v.crafts[a]);
 return [0,...crafts.map(j=>j+1),...shelfGoods.filter(k=>v.keeps?.[k]).map(shelfCode)]
}
function roomViewState(v){
 const opt=v.roomStyle||{},items=roomChoices(v),tone=opt.tone??(v.story%3);
 const inside=atHome(v)&&!lifting(v)&&!v.water;
 return {items,tone:roomLinen[tone]&&(tone!==3||v.shifts>=3)?tone:0,
  display:items.includes(opt.display)?opt.display:items.at(1)||0,
  inside,sleeping:inside&&neighborLife(v)==='熟睡',
  lamp:opt.lamp??skyDark(),dark:skyDark(),sky:seaWeather()}
}
function roomDescription(v,s,i){
 const keep=roomKeepsakes[v.story];
 if(i===0)return keep;
 if(i===1)return ['朝海的窗 · '+s.sky,wetSky(s.sky)?'雨滴在玻璃上排成一行，窗台的叶子也喝饱了水。':mistSky(s.sky)?'雾把海岸藏起来了，隔一阵，灯塔的光就从白茫茫里钻出来。':s.dark?'潮水里有一条细细的星河。小船顺着灯塔的光，一艘一艘地回来了。':'窗外的海又亮起来了。把窗帘拉开一点，阳光刚好落在地毯上。'];
 if(i===2)return ['这张床属于'+travelName(v.id),v.home?homeTitle(v)+'的床边有一盏小灯。'+lanternHomes[v.home-1][5]:v.shifts>=3?'做满三班，床头多了一面星星旗，也能换上星莓紫的床品了。':v.shifts?'第一班结束后，窗边挂上了贝壳风铃。再做 '+(3-v.shifts)+' 班，就能领到星星旗。':v.rescued?'刚得救的那天，旅舍给她铺好了被子。床头有盏小灯，一伸手就够得着。':'星灯旅舍管吃住。钥匙放在枕边，行李可以慢慢拆。'];
 if(s.display>=20){const k=shelfGoods[s.display-20];return ['窗边的展台 · '+lanternLabel(k),'这是'+travelName(v.id)+'在 '+localDate(v.keeps[k])+' 用自己的积蓄买下的。']}
 const j=s.display-1;
 return j<0?['窗边的展台 · '+keep[0],s.items.length>1?'这是她从家乡带来的宝贝。下方还有试工留下的作品，挑一件摆出来吧。':'行李里的宝贝摆在这儿。她完成第一次试工后，展台上还会多一件作品。']:
  ['试工作品 · '+craftNames[j],localDate(v.crafts[j])+'，'+travelName(v.id)+'在'+maps[openings[j][0]].name+'试着'+openings[j][1]+'。这是她在那里留下的第一件作品。']
}
function roomAction(k,t){
 const [id,x]=String(t).split('-').map(Number),v=lodger(id),panel=$('guestSuite');
 if(k==='view')return guestRoom(id);
 if(!v||!panel||+panel.dataset.id!==id)return;
 const s=roomViewState(v),opt=v.roomStyle||{};
 let spot=+panel.dataset.spot;
 if(k==='look'&&roomSpots[x])spot=x;
 else if(k==='tone'&&roomLinen[x]&&(x!==3||v.shifts>=3))opt.tone=x;
 else if(k==='lamp')opt.lamp=!s.lamp;
 else if(k==='shelf'&&s.items.includes(x)){opt.display=x;spot=3}
 else return;
 if(k!=='look'){
  if(!v.roomStyle)homeEvent(v,'和'+travelName(id)+'一起布置了'+homeTitle(v)+'的房间。','decorate');
  v.roomStyle=opt;save()
 }
 panel.dataset.spot=spot;refreshGuestRoom(true)
}
function guestRoom(id){
 const v=lodger(+id);
 if(!v)return housingAction('folk');
 openPanel(travelName(v.id)+'的房间',homeNav(v,'room')+(pierMods.leases?.roomLink?.(v)||'')+'<section id="guestSuite" data-id="'+v.id+'" data-spot="0"></section>','guestRoom');
 refreshGuestRoom(true);
 if(!pilgrimArt.naturalWidth)pilgrimArt.addEventListener('load',()=>refreshGuestRoom(true),{once:true})
}
function refreshGuestRoom(force=false){
 const panel=$('guestSuite');if(!panel||sheet.dataset.open!=='guestRoom')return;
 const id=+panel.dataset.id,v=lodger(id);
 if(!v)return housingAction('folk');
 const s=roomViewState(v),i=+panel.dataset.spot;
 const state=s.inside?s.sleeping?'熟睡中':v.home?'在家':'在旅舍':v.journey?'远行中':lifting(v)?'被抱起了':v.water?'正在水里':'外出 · '+maps[tenantRoom(v)].name;
 const key=[i,v.bed,v.home,activeLook(v),v.outing?.stage,v.shifts,v.job,state,s.sky,s.dark,s.lamp,s.tone,s.display,...s.items].join('/');
 if(!force&&panel.dataset.state===key)return;
 panel.dataset.state=key;
 const oldScroll=sheet.scrollTop,focus=panel.contains(document.activeElement)?document.activeElement.dataset.ui:'';
 const [title,line]=roomDescription(v,s,i),keyFor=(k,n)=>'room/'+k+'/'+id+'-'+n;
 const selected=(label,value,k,n)=>btn(keyFor(k,n),label,value?'picked':'option');
 const what=n=>n>=20?lanternLabel(shelfGoods[n-20]):n?craftNames[n-1]:roomKeepsakes[v.story][0];
 panel.innerHTML='<div class="roomLabel"><b>'+guestAddress(v)+'</b><span>'+state+'</span></div>'+
 '<div class="roomScene"><canvas id="guestView" width="432" height="288" aria-label="客房里的床、海窗、行李与展台"></canvas>'+
 roomSpots.map(([name,x,y],n)=>'<button type="button" class="roomPin" aria-label="查看'+name+'" aria-pressed="'+(i===n)+'" data-ui="'+keyFor('look',n)+'" style="left:'+x/2.16+'%;top:'+y/1.44+'%"></button>').join('')+'</div>'+
 '<div class="roomTabs">'+roomSpots.map(([name],n)=>selected(name,i===n,'look',n)).join('')+'</div>'+
 '<div class="roomLine" aria-live="polite"><b>'+title+'</b><p>'+line+'</p></div>'+
 '<div class="roomLabel"><b>布置房间</b>'+btn(keyFor('lamp',0),s.lamp?'关灯':'开灯','option')+'</div>'+
 '<div class="roomFabric">'+roomLinen.map(([name,,color],n)=>n===3&&v.shifts<3?'<span title="星莓紫"><i style="background:'+color+'"></i>满三班</span>':selected('<i style="background:'+color+'"></i>'+name,s.tone===n,'tone',n)).join('')+'</div>'+
 (s.items.length>1?'<div class="roomDisplay"><b>展台</b>'+s.items.map(n=>selected(what(n),s.display===n,'shelf',n)).join('')+'</div>':'<small>完成试工后，可以把作品摆上展台。</small>')+
 '<div class="roomReturn">'+btn('isle/tenant/'+id,'住客近况')+btn('homebook/view/'+id,'安家手账','major')+'</div>'+lanternStrip(v);
 paintGuestRoom($('guestView'),v,s);
 if(focus)panel.querySelector('[data-ui="'+focus+'"]')?.focus({preventScroll:true});
 sheet.scrollTop=oldScroll
}

// Back wall, sea window and furniture drawn in a 216 × 144 pixel grid.
// Render the original traveler sprite at 2× resolution over the pixel grid.
function paintGuestRoom(canvas,v,s){
 const c=canvas.getContext('2d');c.scale(2,2);
 const [,shade,main,pale,milk]=roomLinen[s.tone];
 const ink='#452e3b',wood='#955448',cedar='#bc7051',honey='#edaa68',cream='#fff0bf',blue='#20425b';
 const b=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function frame(x,y,w,h,fill,edge=ink){
  b(x,y,w,h,edge);b(x+1,y+1,w-2,h-2,fill)
 }
 function pixelOval(x,y,w,h,col){
  for(let j=-h;j<=h;j++){const k=Math.floor(Math.sqrt(1-j*j/(h*h+.5))*w);b(x-k,y+j,k*2+1,1,col)}
 }
 function star(x,y,col){b(x-1,y,3,1,col);b(x,y-1,1,3,col)}
 function leaves(x,y,petal){
  b(x-1,y-14,2,11,'#225653');
  for(let j=0;j<5;j++){
   const u=x+(j%2?-1:1)*(2+j%3),w=y-5-j*2;
   pixelOval(u,w,3,2,j%2?'#296866':'#288986');b(u-1,w-1,3,1,'#80c784')
  }
  if(petal){star(x+3,y-14,petal);star(x-3,y-12,petal);star(x,y-16,petal)}
  frame(x-4,y-5,9,6,cedar);frame(x-5,y-7,11,4,honey);b(x-2,y-3,2,3,'#ef945d')
 }
 function book(x,y,col,h){frame(x,y-h,5,h,col);b(x+1,y-h+3,3,1,cream);b(x+1,y-3,3,1,cream)}
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');b(x-r,y-r,r*2,r*2,g)
 }
 // Wood joints, wallpaper and floorboards.
 b(0,0,216,144,'#f1c792');
 for(let x=0;x<216;x+=8){
  b(x,0,3,62,'#f9d7a4');
  for(let y=12+(x%16?5:0);y<60;y+=10)star(x+1,y,'#e7b68b')
 }
 b(0,55,216,23,wood);
 for(let i=0;i<216;i+=10){b(i,56,9,18,cedar);b(i,57,1,17,honey)}
 for(let i of [54,74,0]){frame(-2,i,220,5,wood);b(0,i+1,216,1,honey)}
 for(let x of [0,207]){frame(x,0,9,78,wood);b(x+2,0,2,76,cedar)}
 b(0,79,216,65,'#995443');
 for(let j=0;j<8;j++){
  const y=79+j*9;
  for(let i=-1;i<6;i++){
   const x=i*47+(j*19)%47;
   b(x,y,46,8,seed(i,j,32)>.55?'#d88554':'#df9059');b(x,y,46,1,'#efab6b');
   for(let k=0;k<3;k++)b(x+2+Math.floor(seed(i,k,j)*25),y+2+2*k,6+k*3,1,k===1?'#bd6d4b82':'#f2b77485')
  }
 }
 b(0,79,216,7,'#713d484d');b(0,0,216,8,'#6c343827');
 // A sea-facing four-pane window, with the current weather.
 const {dark,sky}=s,rain=wetSky(sky),fog=mistSky(sky),red=sky==='赤雾蜃潮';
 frame(63,7,89,56,wood);frame(66,10,83,50,honey);frame(68,12,79,46,blue);
 const hue=red?'#cb819c':rain?'#6688aa':fog?'#9abac8':'#63c3e3';
 const g=c.createLinearGradient(0,13,0,43);g.addColorStop(0,dark?'#142358':hue);g.addColorStop(1,dark?'#80558d':red?'#ffc699':'#fff6c1');
 b(69,13,77,44,g);b(69,42,77,15,dark?'#215274':rain?'#347492':'#3da9b8');
 for(let i=0;i<62;i++){
  const x=71+Math.floor(seed(i,31)*68);
  if(dark&&i%3===1)star(x,15+i%24,'#f3efae');
  b(x,43+i%13,1+i%6,1,i%4?'#f5fdff69':'#ffc593cb')
 }
 for(const [x,y] of [[74,19],[96,28],[128,16]]){
  const col=dark?'#dce9ff35':rain?'#c4e4e9':'#fff8da';
  b(x,y,15,2,col);b(x+3,y-2,8,2,col)
 }
 if(!rain&&!fog){
  pixelOval(91,24,6,6,'#fff6b8');
  if(dark)pixelOval(94,22,5,5,'#454381');
  glow(90,24,13,'#fffdab6e')
 }
 for(let n=0;n<30;n++){
  const h=Math.floor(5*Math.sin(n*.105)+seed(n,0)*3);
  b(116+n,43-h,1,h+2,dark?'#173253':'#34776d')
 }
 b(124,27,6,13,'#fdf0bf');b(124,32,6,3,'#c9564a');frame(123,23,8,5,'#ffe29a');b(124,22,6,1,'#b13d4e');b(126,20,2,2,ink);
 b(126,24,1,3,wood);if(dark)glow(127,25,12,'#ffdd768c');
 b(93,47,10,2,'#7f3f43');b(95,49,6,1,blue);b(98,38,1,9,wood);
 for(let i=0;i<5;i++)b(99,39+i,i+1,1,cream);
 if(fog)b(69,13,77,44,'#f5f9f997');
 if(rain)for(let i=0;i<54;i++){const x=70+Math.floor(seed(i,45)*75),y=14+i%39;b(x,y,1,2,'#e6f8ffc7');b(x-1,y+2,1,1,cream)}
 b(106,12,3,46,wood);b(106,12,1,46,honey);b(68,35,78,3,wood);b(68,35,78,1,honey);
 frame(60,60,95,5,cedar);b(61,61,93,1,cream);b(60,65,96,2,'#58364248');
 for(let sign of [1,-1]){
  const x=sign===1?63:152;
  for(let i=0;i<48;i++){
   const width=i<29?20-Math.floor(i*.45):7+Math.floor((i-29)*.44);
   for(let j=0;j<width;j++)b(x+sign*(j-3),11+i,1,1,j===width-1||!j?blue:j%6===1?pale:j%6<3?shade:main);
   if(i===29||i===30)b(sign===1?59:148,11+i,9,1,honey)
  }
 }
 frame(55,7,106,4,cedar);b(56,8,104,1,honey);
 if(!dark&&!rain){
  for(let i=0;i<63;i++)b(78-Math.floor(i*.42),79+i,47+Math.floor(i*.28),1,'#ffeda652');
 }
 // Fringed rug with a woven border.
 for(let y=100;y<138;y+=3){b(49,y,6,2,cream);b(158,y,6,2,cream)}
 frame(54,99,105,40,main,shade);frame(57,101,99,36,shade,pale);
 frame(60,104,93,30,main,milk);frame(62,106,89,26,pale,shade);
 for(let x=66;x<151;x+=10)for(let y=110;y<132;y+=9){star(x,y,main);b(x+4,y+4,2,1,milk)}
 for(let j=0;j<5;j++){const k=11-j*2;for(let q=-k;q<=k;q++)b(108-Math.floor(1.95*(k-Math.abs(q))),119+q,1+Math.floor(3.9*(k-Math.abs(q))),1,[shade,cream,main,pale,shade][j])}
 // Framed landscape and bunting.
 frame(18,17,32,26,wood);frame(20,19,28,22,cream,honey);b(23,22,22,16,'#65adb8');b(23,32,22,6,'#45809d');
 pixelOval(40,26,2,2,cream);for(let j=0;j<8;j++){b(24,26+j,1+j,1,'#f4e6cb');b(28,33+j%3,4,1,honey)}
 for(let i=0;i<53;i++){const n=10+Math.floor(Math.sin(i/53*Math.PI)*5);b(i+6,n,1,1,wood);if(i%10===3)star(i+6,n+1,cream)}
 if(v.shifts>=3){frame(43,27,12,16,main);for(let i=0;i<6;i++)b(43+i,43,12-i*2,1,main);star(49,33,cream);b(47,33,5,1,cream);b(49,31,1,5,cream)}
 if(v.shifts){b(137,11,1,13,honey);frame(135,21,5,5,main);b(134,25,7,2,cream);b(137,26,1,6,honey);b(136,31,3,5,pale)}
 // Bookcase and writing table.
 frame(163,38,44,5,wood);b(164,39,42,1,honey);
 for(const [i,color] of [main,cedar,'#9b4853',shade,cream].entries())book(178+i*5,38,color,13+(i*3)%5);
 leaves(169,37,'#ffd588');
 b(150,86,61,6,'#5f374359');frame(154,75,53,14,wood);frame(151,72,59,6,cedar);b(152,73,57,1,cream);
 for(let i of [156,181]){frame(i,79,24,8,cedar);b(i+1,80,22,1,honey);b(i+10,82,4,2,cream)}
 leaves(202,71,'#fca6a5');
 frame(166,68,24,4,wood);b(167,69,22,1,honey);roomMiniature(c,178,67,s.display>=20?s.display:s.display?5+s.display:v.story);
 // Lamp stand and suitcase.
 frame(66,69,20,18,wood);frame(64,67,24,4,cedar);frame(68,72,16,8,honey);b(74,75,4,2,wood);
 b(75,54,2,13,ink);b(70,65,12,2,ink);b(72,65,8,1,honey);
 for(let j=0;j<10;j++){const w=5+Math.floor(j/2);b(76-w,46+j,w*2,1,ink);if(j&&j<9)b(77-w,46+j,w*2-2,1,s.lamp?'#ffdb7a':'#eb8755')}
 b(167,124,39,3,'#79434170');frame(180,101,11,6,honey);b(182,103,7,4,wood);
 frame(168,105,36,20,wood);frame(169,106,34,7,cedar);b(170,107,32,1,honey);
 for(const x of [173,195]){frame(x,106,4,18,honey);b(x+1,110,2,3,cream)}
 frame(182,111,7,6,honey);b(185,113,1,2,ink);b(177,118,6,4,cream);b(178,119,4,1,main);
 // Pillow, bed, guest and quilt.
 b(6,101,68,6,'#63404362');frame(7,64,8,40,wood);frame(8,62,6,6,honey);frame(12,78,56,25,wood);
 frame(10,77,59,21,'#efbb87');frame(13,74,20,15,cream);b(15,75,16,2,'#fff9ee');b(15,87,16,1,'#e3b489');
 frame(70,79,6,26,wood);frame(69,76,8,6,honey);
 if(s.sleeping)guestPose(c,guestCoat(v),15,35,89,29,false,v.id);
 const fold=s.sleeping?54:30;frame(fold,78,68-fold,21,main,shade);b(fold+1,80,66-fold,3,pale);b(fold+1,94,66-fold,3,shade);b(fold+1,94,66-fold,1,milk);
 for(let x=fold+7;x<67;x+=8){star(x,88,milk);b(x+4,83,2,9,shade)}
 frame(fold,77,6,22,milk,shade);b(fold+2,78,2,20,pale);
 for(let x of [15,21]){pixelOval(x,117,3,5,shade);b(x-2,114,5,3,milk)}
 leaves(34,133,'#fcb783');leaves(145,95,'#fff7b8');
 if(s.inside&&!s.sleeping){pixelOval(107,116,15,3,'#43324677');guestFace(v,c,107,117,44)}
 b(0,0,216,144,dark?'#1627556d':'#aa553308');
 if(s.lamp){glow(76,53,63,'#ffc35272');glow(76,53,24,'#ffeb9180');b(70,54,12,1,'#fffec4')}
 if(dark)glow(118,32,38,'#87d7ff45');
 for(let i=0;i<5;i++){b(0,i,216,1,'#52354816');b(0,143-i,216,1,'#4c2c391f')}
}

// One souvenir from each origin. Use the same work icon as the workplace.
function roomMiniature(c,x,y,n){
 if(n>=20){shelfMini(c,x,y,n);return}
 if(n>=6){drawTrialCraft(c,n-6,x,y+1,2);return}
 const sprites=[
 ['........WWK','......KWWWK','.....KWWWBK','....KWWBBW.','...KWWWBBK.','...WWBKBK..','..KWB.BK...','..KKBBK....','.K.........','K..........'],
 ['..P.....P..','.PWP...PWP.','..P.K...P..','..G.K..GG..','...GKKG....','...BBBBB...','....WBW....','...BWWBB...','...BWWBB...','....BBB....'],
 ['....KKK....','...KWWBK...','..KWWBBBK..','.KWBBBBBBK.','KWWBBBGBBGK','KBBBBBGGGGK','.KBBGGGGGK.','..KBBBBBK..','...KKKKK...','...........'],
 ['...........','.KKKKKKKKK.','.KPPPPPPPK.','.KPWWWWPPK.','.KPPPPPPPK.','.KPPWWPPPK.','.KPPPPPPPK.','.KPPPPPPPK.','.KWWWWWWWK.','.KKKKKKKKK.'],
 ['...........','...........','.......KKK.','.....KKPPPK','....KPPPPPK','...KPPPPPK.','..KPPPPPK..','.KPPPPKK...','KPPKKK.....','KKK........'],
 ['.....K.....','....WKW....','...WWKWW...','..WWWKWWW..','.WWWWKWWWW.','.....K.....','KKKKKKKKKKK','.KPPPPPPPK.','..KYYYYYK..','...KKKKK...']
 ];
 const palette={K:'#452e3b',P:'#dd5e65',Y:'#ffd57b',B:'#4eafc4',G:'#258376',W:'#fff6ca'};
 sprites[n].forEach((row,j)=>[...row].forEach((pixel,i)=>{
  if(pixel!=='.'){c.fillStyle=palette[pixel];c.fillRect(x-11+i*2,y-19+j*2,2,2)}
 }))
}

