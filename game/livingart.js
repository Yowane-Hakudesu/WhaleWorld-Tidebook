// Atlas cells never contain a baked-in whale tail. Anchor one complete fin to
// the waist and mirror the entire figure so the shopping bag stays in her hand.
const livingBooks=[
 ['sunroom','rub fold wipe relax','揉眼睛 叠被子 擦窗子 伸懒腰'],
 ['purchases','wish compare pay carry','数零钱 看价签 付款 提袋走'],
 ['keepsake','arrange write smile taste','放好礼盒 写日记 欢喜 吃蛋糕'],
 ['tidephoto','camera check wave think','拍照 看相片 招手 出神'],
 ['seasalt','berry soup mug bento','尝海莓 喝汤 捧杯子 吃便当'],
 ['bagwalk','bagstep bagfront bagaway bagrest','收步 迎面走 向远处走 背影'],
 ['bagturn','bagstill bagother bagforward bagbehind','提袋站立 侧面换步 迎面换步 背面换步'],
 ['moonrise','pillow bedhair drink startle','抱枕头 睡乱了 喝水 捂耳朵'],
 ['seagifts','offer blush inspect seashell','送画签 害羞 凑近看 拾贝壳'],
 ['cabinsit','kickleft kickright tilt shake','晃左脚 晃右脚 歪头 甩雨水'],
 ['porch','curtain hanger palms alarm','拉窗帘 整理雨衣 接雨滴 睡过头'],
 ['starcase','unpin mirror pinfit pinshy','打开星盒 照镜子 试戴发卡 抿嘴笑'],
 ['desktime','readbook pageturn slowyawn shortcake','捧书 翻页 打哈欠 享用莓果蛋糕']
];
const livingScenes=livingBooks.flatMap(([key,names,labels])=>names.split(' ').map((name,i)=>({name,i,key,label:labels.split(' ')[i]})));
const livingIndex=Object.fromEntries(livingScenes.map(row=>[row.name,row]));
const lifeTreasures=['stamp','ribbon','chart','jam'];
const lifeAtlas=new Map();
function livingImage(key){
 let data=lifeAtlas.get(key);
 if(!data){
  const img=new Image();
  lifeAtlas.set(key,data={img});
  img.onload=img.onerror=()=>{
   if(!castReady||lifeAtlas.get(key)!==data)return;
   paintLivingCards();
   if(livingIndex[livingPose()]?.key===key){
    delete $('portrait').dataset.mood;updatePortrait()
   }
  };
  img.src=key+'.png'
 }
 data.used=now;return data.img
}
function forgetLivingArt(){
 if(!sheet.hidden)return;
 for(const [key,data] of lifeAtlas)if(now-data.used>45000)lifeAtlas.delete(key)
}
function livingLoad(name){
 const info=livingIndex[name],images=info?[livingImage(info.key),art('mini')]:[livingImage(name==='print'?'wishcards':'littlethings')];
 return images.some(img=>img.complete&&!img.naturalWidth)?'error':images.every(img=>img.complete&&img.naturalWidth)?'ready':'pending'
}
function livingReady(name){return !!livingIndex[name]&&(prefs.model==='pixel'||livingLoad(name)==='ready')}
function retryLiving(){
 for(const [key,{img}] of lifeAtlas)if(img.complete&&!img.naturalWidth)lifeAtlas.delete(key);
 const mini=art('mini');if(mini.complete&&!mini.naturalWidth)mini.src='mini.png';
 paintLivingCards()
}
function drawTreasure(c,id,x,y,size){
 const k=lifeTreasures.indexOf(id);
 if(k<0||livingLoad('')!=='ready')return false;
 const [a,b,w,h]=livingRects.littlethings[k],z=size/Math.max(w,h);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(livingImage('littlethings'),a,b,w,h,x+(size-w*z)/2,y+(size-h*z)/2,w*z,h*z);
 c.restore();return true
}
function livingSprite(c,name,outfit,x,y,height,flip=false){
 const row=livingIndex[name];if(!row||livingLoad(name)!=='ready')return false;
 const {key,i}=row,n=outfit*4+i;
 const [a,b,w,h,axis]=livingRects[key][n],r=height/h;
 c.save();c.translate(x,y);c.scale(flip?-r:r,r);c.imageSmoothingEnabled=true;
 travelerFin(c,w,h,0,0,livingRoots[key][n]);
 c.drawImage(livingImage(key),a,b,w,h,-axis,-h,w,h);c.restore();return true
}
function wishPrint(id){
 if(!lifeTreasures.includes(id))return '';
 return '<canvas class="wishPrint" width="684" height="456" data-lifeprint="'+id+'" aria-label="溟月画的'+wares[id][0]+'"></canvas>'
}
function drawWishPrint(el,c){
 const n=lifeTreasures.indexOf(el.dataset.lifeprint);
 if(n<0)return;
 const img=livingImage('wishcards'),w=img.naturalWidth/2,h=img.naturalHeight/2;
 c.drawImage(img,(n%2)*w+7,Math.floor(n/2)*h+7,w-14,h-14,0,0,el.width,el.height)
}
function paintLivingCards(){
 if(sheet.hidden)return;
 let broken=false;
 for(const el of sheet.querySelectorAll('[data-living],[data-lifegood],[data-lifeprint]')){
  const d=el.dataset,name=d.lifeprint?'print':d.living,large=el.id==='lifeStudy',status=livingLoad(name);
  if(status==='error')broken=true;
  if(d.state===status&&!large)continue;
  d.state=status;el.setAttribute('aria-busy',String(status==='pending'));
  const c=el.getContext('2d'),w=el.width,h=el.height;
  c.imageSmoothingQuality='high';
  c.clearRect(0,0,w,h);
  if(status==='ready'){
   if(d.lifeprint)drawWishPrint(el,c);
   else if(d.lifegood)drawTreasure(c,d.lifegood,0,0,w);
   else{
    const flip=d.flip==='1';
    livingSprite(c,name,+d.dress,w*(flip?.56:.44),h*.96,h*.92,flip)
   }
  }else{
   c.textAlign='center';c.textBaseline='middle';c.font=(large?'30':'23')+'px sans-serif';
   c.fillStyle=status==='pending'?'#28657b':'#953d2b';
   c.fillText(status==='pending'?'加载中…':'加载失败',w/2,h/2,w-4)
  }
 }
 const retry=$('livingRetry');
 if(retry)retry.hidden=!broken;
 else if(broken)sheet.insertAdjacentHTML('beforeend','<button class="option" data-ui="living/retry" id="livingRetry">重新加载插画</button>')
}
function paintLivingBust(c){
 const name=livingPose();
 if(!name||prefs.model!=='hd'||livingLoad(name)!=='ready'||morningFace?.grumpy&&now<morningFace.end)return false;
 return livingSprite(c,name,dressIndex(),128,355,350,hero.face==='right'&&walking)
}
function paintLivingActor(x,y,face){
 const name=livingPose();if(!name)return false;
 if(name==='wipe'){
  // The reachable side of the window is just above and to her right.
  oval(x-4,y,11,2,'#79462552');
  for(const j of [-12,1])frame(x+j,y-13,5,13,'#ce8558','#8c533a');
  frame(x-16,y-16,25,6,'#edbc81','#8c533a');p(x-13,y-15,19,1,'#ffeabd');
  x-=4;y-=15
 }
 if(prefs.model==='pixel'){pixelLiving(x,y,face,name);return true}
 if(livingLoad(name)!=='ready'){pixelLiving(x,y,face,name);return true}
 const bounce=walking?Math.sin(hero.step*Math.PI)*.55:Math.sin(now/465)*.32;
 oval(x,y,10,2,'#17345240');
 const turn=name==='palms'?face==='left':name==='wipe'||walking&&face==='right';
 return livingSprite(ctx,name,dressIndex(),x,y+.4-bounce,40,turn)
}
// Small pixel props stay below the eyes. Carry poses follow the existing
// four-direction stride, including its diagonal heading cache.
function pixelLiving(x,y,face,name){
 const travel=walking&&(name==='carry'||name.startsWith('bag'));
 person(x,y,'me',travel?face:'front');
 ctx.save();ctx.translate(x,y);
 const beat=Math.sin(now/230);
 if(travel){
  if(face==='right')ctx.scale(-1,1);
  ctx.translate(-10,-12+Math.sin(hero.step*Math.PI)*1.2);
  frame(-3,-2,6,6,cream,brown);frame(-5,1,10,9,'#e7b273',brown);patch(0,5,'#3288ad')
 }else if(name==='readbook'||name==='pageturn'){
  frame(-10,-17,20,12,'#258690',navy);p(-9,-16,8,3,cream);p(1,-16,8,3,cream);p(-1,-16,2,10,light);
  if(name==='pageturn'){frame(-4,-19+beat,6,9,cream,ochre);patch(-7,-16+beat,white)}
 }else if(name==='slowyawn'){
  frame(1,-20+beat,5,6,'#ffdebb',brown);p(7,-23,2,3,'#b5def0');p(10,-25,2,2,white)
 }else if(name==='shortcake'){
  frame(-7,-15,13,8,'#faac54',brown);p(-6,-14,11,2,white);p(-6,-11,11,1,white);
  patch(0,-16,'#df5658');p(-9,-8,17,2,cream);p(8,-18+beat,2,8,navy);patch(8,-18+beat,cream)
 }else if(['unpin','mirror','pinfit','pinshy'].includes(name)){
  if(name==='unpin'){
   frame(-8,-20,16,7,'#a84e50',brown);frame(-9,-13,18,8,'#e98576',brown);p(-6,-12,12,4,cream)
  }else if(name==='mirror'){
   p(-13,-21,3,12,brown);oval(-12,-22+beat,6,7,ochre);oval(-12,-22+beat,5,6,'#9fdef1');patch(-14,-24+beat,white)
  }else if(name==='pinfit')frame(8,-29+beat,4,12,'#ffddc1',brown);
  else{p(-7,-18,5,5,'#ffe3c9');p(2,-18,5,5,'#ffe3c9')}
  const a=name==='unpin'?0:8,b=name==='unpin'?-11:-32;
  p(a-3,b-1,7,2,ochre);p(a-1,b-3,3,5,'#ffd555');p(a-2,b+1,2,2,ochre);p(a+1,b+1,2,2,ochre);p(a-1,b-1,2,2,cream)
 }else if(name==='palms'){
  p(6,-18,8,4,'#ffe2c4');p(12,-20,3,3,'#ffe2c4');
  for(const d of [0,1]){const y=Math.round(-28+(now/70+d*5)%10);p(10+d*3,y,2,2,blue);patch(10+d*3,y-1,white)}
 }else if(name==='alarm'){
  oval(6,-12,7,7,'#bd3d36');oval(6,-12,5,5,cream);
  p(6,-16,1,5,navy);p(4,-12,3,1,navy);oval(1,-18,3,2,ochre);oval(11,-18,3,2,ochre)
 }else if(name==='curtain'){
  p(11,-40,1,27,cream);oval(11,-14,2,3,'#3baca8');p(7,-21+beat,6,4,'#ffd0b6')
 }else if(name==='hanger'){
  if(dressIndex()===1){p(-10,-29,4,4,'#ffd0b6');p(6,-29,4,4,'#ffd0b6')}
  else{p(11,-22,1,5,brown);p(9,-22,3,1,brown);frame(5,-17,13,4,ochre,brown);frame(7,-14,9,8,'#ffcc4b',brown);patch(10,-12,'#35788d')}
 }else if(name==='kickleft'||name==='kickright'){
  const left=name==='kickleft';frame(-6,left?-6:-4,5,4,navy,brown);frame(1,left?-4:-6,5,4,navy,brown)
 }else if(name==='shake'){
  for(let k=-1;k<=1;k+=2)for(const d of [0,1,2])patch((15+2*d+beat)*k,-15-7*d+beat*2,'#94e8fc')
 }else if(name==='tilt'){
  p(4,-19,3,5,'#ffdfb9');patch(15,-35+beat,ochre)
 }else if(name==='fold'){
  frame(-9,-14,18,9,white,navy);p(-7,-11,14,2,'#5fbdcb');patch(4,-9,ochre)
 }else if(name==='wipe'){
  frame(10,-27+beat*3,7,11,'#a5e7dc',navy);patch(14,-29+beat*3,white)
 }else if(name==='camera'){
  frame(-9,-17,16,10,'#65cbbf',navy);p(-5,-18,6,2,white);oval(-1,-12,4,4,cream);oval(-1,-12,3,3,navy);patch(-2,-13,'#78c7da')
 }else if(name==='check'||name==='write'||name==='offer'){
  frame(-7,-16,13,12,white);p(-5,-14,9,7,'#84cfd8');patch(1,-12,ochre)
 }else if(name==='compare'||name==='pay'){
  if(name==='compare')frame(-13,-18,9,12,cream,brown);
  oval(-9,-12,3,3,ochre);patch(-9,-12,light)
 }else if(name==='arrange'){
  frame(-9,-14,16,11,'#f0c483',brown);p(-2,-14,2,10,'#cf5642');p(-8,-10,14,2,'#cf5642')
 }else if(name==='smile'||name==='relax'||name==='wave'){
  patch(-13,-21+beat*3,light);patch(13,-17-beat*2,light)
 }else if(name==='pillow'){
  frame(-10,-16,20,12,'#83c4de',navy);p(-8,-14,16,2,white);patch(0,-9,light)
 }else if(name==='blush'||name==='startle'){
  for(const sign of [-1,1]){
   frame(sign*9-2,name==='blush'?-18:-23,5,6,'#ffd6b3',brown);
   if(name==='blush')p(sign*5-1,-18,3,2,'#eb8d86')
  }
 }else if(name==='bedhair'){
  for(const x of [-7,-2,4,7]){p(x,-35,2,4,navy);p(x+1,-37,3,2,blue)}
 }else if(name==='drink'){
  frame(-7,-17,10,10,'#c3e9cd',navy);p(-5,-13,6,5,'#90d2ec');p(-5,-13,2,4,white)
 }else if(name==='inspect'){
  p(-10,-18,2,8,brown);oval(-9,-20,4,4,ochre);oval(-9,-20,3,3,'#a7e6f9');patch(-10,-21,white)
 }else if(name==='seashell'){
  oval(-12,-23,5,5,'#e78463');for(let a=0;a<4;a++)p(a*2-15,-25,1,5,cream)
 }else if(name==='rub'||name==='think'){
  frame(-10,-18+beat,5,5,'#ffdfbb',brown)
 }else{
  frame(-6,-14,12,8,name==='wish'?'#e97467':name==='bento'?'#a24732':name==='mug'?'#68cddc':'#609fcf',navy);
  if(name!=='mug')oval(0,-14,4,2,name==='berry'?'#f46359':name==='soup'?'#f8b745':cream);
  if(name==='taste'||name==='berry')patch(0,-16,'#ed6456')
 }
 ctx.restore()
}

