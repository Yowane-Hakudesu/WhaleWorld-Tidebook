const furnishings=[
 ['海盐软椅',0,'坐在软椅上看海。','sit'],['海星茶桌',12,'给自己沏了一壶热茶。','listen'],['绣球花',9,'给绣球浇了水。','water'],['珊瑚鱼缸',22,'喂了小丑鱼。','gather'],
 ['旧唱机',28,'让熟悉的旋律响了起来。','listen'],['漂流书架',18,'读了两页航海日记。','write'],['珍珠台灯',15,'拨动了暖色的灯珠。','wave'],['灯塔画架',20,'画下了今天的海。','write']
];
const fabrics=[['mini','蓝白女仆装'],['raincoat','柠檬雨衣'],['nightcap','星星睡衣'],['yukata','海风浴衣']];
function dressIndex(){
 const a=S.isle;if(!a)return 0;
 if(personalTrip?.kind==='porch'&&personalTrip.data.task==='hang'&&personalTrip.stage==='act'&&personalTrip.progress>=1&&+a.closet===1)return 0;
 if(a.closet!=='auto')return +a.closet;
 if(map===home&&(night||resting?.o.id==='bed'||bedtime))return 2;
 if(map===town&&wetSky())return 1;
 return eventNow()===2?3:0
}
function dressName(){return fabrics[dressIndex()][1]}
function dressIcon(c,i){
 const img=art(fabrics[i][0]);
 const paint=()=>drawFrame(c.getContext('2d'),{key:fabrics[i][0],n:0,h:130,flip:false,lift:0},72,139);
 if(img.naturalWidth)paint();else img.addEventListener('load',paint,{once:true})
}
function wearFrame(face,m,dir,right){
 const i=dressIndex();if(!i)return null;
 const phase=Math.floor(hero.step)%4;

 return {key:fabrics[i][0],n:m.moving?4+dir*4+phase:m.poseNow==='wave'||m.emotion===1&&reactionUntil.me>now?3:dir,h:40,flip:right,lift:m.moving?Math.sin(Math.PI*hero.step/2)**2*(dash?1.25:.65):0}
}
function wardrobe(){
 const k=S.isle.closet;
 openPanel('溟月的衣柜','<div class="row">'+btn('isle/wear/auto',k==='auto'?'✓ 自动换装':'自动换装',k==='auto'?'major':'option')+btn('settings','模型设置')+(S.starcase?.bought?btn('pinshop','海星发卡'):'')+'</div><p class="paper">户外下雨穿雨衣，小屋夜里换睡衣，海风节穿浴衣。精绘与像素模式均可换装，特殊动作沿用专用帧。</p><div class="whaleTiles">'+fabrics.map(([,name],i)=>btn('isle/wear/'+i,stampArt(-i-1)+'<b>'+name+'</b><small>'+(dressIndex()===i?'✓ 正在穿':'换上这套')+'</small>','islet dressTile')).join('')+'</div>'+backIsle(),'cloth');paintStamps()
}
function resetFurniture(){
 for(const o of home.things.filter(o=>o.type==='deco')){
  cell(home,o.x,o.y).solid=false;delete places[o.id]
 }
 home.things=home.things.filter(o=>o.type!=='deco');
 for(const [i,[x,y]] of Object.entries(S.isle.decor)){
  if(free(home,x,y)&&furnishings[i])add(home,'deco'+i,'deco',x,y,1,1,furnishings[i][0]).item=+i
 }
}
function decorStore(note=''){
 const r=S.isle;
 openPanel('海风家具铺','<div class="row">'+btn('isle/cloth','衣柜')+goBtn('home','回小屋')+btn('isle','鲸湾生活')+'</div><p class="paper">'+esc(note||'软椅已送到。摆好后点家具就能用，自己逛时溟月也会用。')+'　余额 '+cash+'</p>'+
 furnishings.map(([name,cost,line],i)=>'<div class="tideRow">'+stampArt(i)+'<div><b>'+name+'</b><small>'+line+'</small></div>'+
 (r.owned.includes(i)?btn('isle/place/'+i,r.decor[i]?'挪动':'摆放')+(r.decor[i]?btn('isle/use/'+i,'使用'):''):btn('isle/buy/'+i,cost+' 币购买','major'))+'</div>').join('')+backIsle(),'decor');paintStamps()
}
function decorGrid(i,msg=''){
 const old=places['deco'+i];
 let cells='';
 for(let y=1;y<=13;y++)for(let x=1;x<=11;x++){
  const o=home.things.find(o=>o.solid&&between(x,o.x,o.x+o.w-1)&&between(y,o.y,o.y+o.h-1));
  const mark=home.things.some(o=>o.id&&o!==old&&o.gx===x&&o.gy===y)||y===13||x===6&&y===12;
  const block=o||mark;
  cells+=block?'<span class="'+(o&&o===old?'selected':mark?'walkway':'fixed')+'">'+(o?.type==='deco'?stampArt(o.item):mark?'·':x===o.x&&y===o.y?o.label.slice(0,1):'')+'</span>':btn('isle/pick/'+i+'-'+x+'-'+y,'','available')
 }
 openPanel('摆放 · '+furnishings[i][0],'<small>'+esc(msg||'点浅色地板摆放。棕色是已有家具，蓝点留给通道。')+'</small><div class="floorPlan">'+cells+'</div><div class="row">'+btn('isle/decor','返回家具铺')+(old?btn('isle/remove/'+i,'收起'):'')+'</div>','floor');paintStamps()
}
function placeFurniture(i,x,y){
 const r=S.isle;
 if(!r.owned.includes(i))return;
 if(map===home&&(walking||guest||dash||flight||lift))return decorGrid(i,'等屋里的人停稳或访客离开再摆放。');
 const old=r.decor[i];
 if(x!==undefined){
  if(!free(home,x,y)||y>=13||x===6&&y===12||home.things.some(o=>o.id&&o.id!=='deco'+i&&o.gx===x&&o.gy===y))return decorGrid(i,'这里要留作通道。');
  r.decor[i]=[x,y]
 }else delete r.decor[i];
 resetFurniture();
 const goals=home.things.filter(o=>o.id).map(o=>[o.gx,o.gy]);
 if(map===home)goals.push([Math.round(hero.x),Math.round(hero.y)]);
 if(!goals.every(([a,b])=>astar(home,6,13,a,b))){
  if(old)r.decor[i]=old;else delete r.decor[i];resetFurniture();return decorGrid(i,'会挡住人或家具，换个空地吧。')
 }
 save();return decorStore(furnishings[i][0]+(x===undefined?'已收好。':'已摆好。'))
}
function enjoyDecor(i){
 const [name,,line,pose]=furnishings[i];playPose(pose,5400);
 if(!cool('furn'+i,90)){mood(3,i<2?6:0);strain(-2);recordDay(line,'decor');show(line);if(i===6)S.isle.lamp=!S.isle.lamp}
 if(i===4){const k=songUnlocked()[0];if(k)humming={seq:tideSongs[k][1],i:0,next:now,scene:map.id,style:'home',player:true};else ring()}
 if(i===5&&!auto)readPress()
}
function autoFurnish(){
 const a=S.isle;if(map!==home||!sheet.hidden||meeting||thinking||bedtime||resting||now<stopAt||a.nextUse>clock())return false;
 const keys=Object.keys(a.decor).filter(k=>!(S.ready['furn'+k]>clock()));
 if(!keys.length)return false;
 a.nextUse=clock()+90000;go('deco'+keys[(a.turn||0)%keys.length],true);a.turn=(a.turn||0)+1;return true
}
function interiorAction(k,t){
 const a=S.isle;
 if(k==='wear'&&(t==='auto'||fabrics[t])){a.closet=t;save()}
 if(k==='wear'||k==='cloth')return wardrobe();
 if(k==='decor')return decorStore();
 const [i,x,y]=t.split('-').map(Number);
 if(!furnishings[i])return;
 if(k==='buy'&&!a.owned.includes(i)){
  if(healthState())return care();
  if(!pay(furnishings[i][1]))return decorStore('贝壳币不够，先去做份委托吧。');
  a.owned.push(i);save();return decorStore('买到了'+furnishings[i][0]+'。')
 }
 if(!a.owned.includes(i))return;
 if(k==='place')return decorGrid(i);
 if(k==='use'&&a.decor[i])return go('deco'+i);
 if(k==='pick'||k==='remove')return placeFurniture(i,x,y)
}
spriteRects.raincoat=[[63,9,219,297,107],[379,9,196,297,75],[676,9,213,297,104],[981,9,222,297,108],[56,325,216,293,105],[367,323,214,291,104],[675,323,215,295,105],[987,323,216,291,105],[57,635,226,284,87],[368,635,226,289,87],[671,635,230,285,88],[982,636,231,288,89],[59,948,207,297,101],[367,948,205,295,100],[678,948,202,297,98],[982,948,213,296,104]];
spriteRects.nightcap=[[62,5,226,301,110],[378,5,203,302,78],[667,5,227,300,111],[979,5,223,301,109],[51,320,231,300,113],[360,320,233,298,114],[670,319,226,297,110],[982,320,230,295,112],[49,637,241,286,92],[363,635,228,289,87],[667,638,239,285,92],[979,634,234,291,90],[48,948,226,298,110],[363,948,220,298,107],[676,948,220,301,107],[989,948,222,298,108]];
spriteRects.yukata=[[58,5,236,305,115],[382,6,207,305,79],[669,4,228,306,111],[976,5,242,306,118],[50,318,230,302,112],[362,319,227,300,111],[673,319,225,302,110],[989,319,230,300,112],[51,631,241,288,92],[363,633,236,293,90],[667,631,239,289,92],[981,632,247,294,95],[52,942,221,304,108],[362,943,222,306,108],[675,943,223,306,109],[989,942,222,307,108]];
function pixelWear(i,side,back){
 const cloth=['','#ffc442','#b9a4e5','#ce4436'][i],trim=['','#bf7523','#7663a9','#922343'][i];
 for(let n=0;n<7;n++){const w=4+Math.floor(n/2);p(-w,-14+n,w*2,1,cloth)}
 p(-7,-8,14,1,trim);p(-6,-11,12,2,i===3?'#ffcc61':trim);
 if(i===1){
  for(let j=-4;j<=4;j++)p(j*2-2,-35+Math.floor(j*j*.35),4,4,cloth);
  for(const x of [-12,9])p(x,-29,3,10,cloth);
  if(back)oval(0,-25,10,8,cloth);else{p(-3,-15,6,2,navy);p(-1,-14,2,3,blue)}
 }else if(i===2){
  oval(0,-33,9,4,cloth);p(-9,-32,18,2,white);p(7,-34,4,5,cloth);oval(11,-29,2,2,white);
  p(-4,-12,2,1,cream);p(3,-10,1,2,cream)
 }else{
  oval(7,-28,4,4,trim);oval(7,-28,3,3,'#ff6956');p(6,-29,2,2,cream);
  for(let j=-1;j<=1;j++)p(j*4,-13+Math.abs(j),2,1,cream);
  if(back){p(-5,-12,4,4,ochre);p(1,-12,4,4,ochre)}
 }
}
