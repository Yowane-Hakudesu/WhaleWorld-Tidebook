// Keep the path and save on the approach tile. Bed, pool and bench own the
// character layer while occupied, with their foreground drawn over her.
let resting=null;
const restArt=art('rest'),bedwear=art('bedwear'),awakeArt=art('awake');
// Share one pose clock between the bed, dialogue portrait and HUD. A manual
// wake-up has just 1200 ms left, including the opening of the eyes.
function bedPose(r=resting){
 if(r?.o.id!=='bed')return '';
 const t=now-r.at,left=r.duration-t;
 if(t<420||left<300)return '';
 const waking=pierMods.porch.stir(r);if(waking)return waking;
 if(t<1100||left<790)return 'sit';
 if(left<1260||t<1940)return 'awake';
 if(t<2500||now-(r.turned??-5000)<135)return 'back';
 return ['back','left','right'][r.side]||'back'
}
function bedFrame(pose){
 const i=dressIndex();
 if(pose==='awake'&&awakeArt.naturalWidth)return [awakeArt,i%2*627,i>=2?627:0,627];
 const col=pose==='sit'?0:pose==='left'||pose==='right'?2:1;
 // Alternate wardrobe sheet rows are nightcap, raincoat, yukata.
 if(i&&bedwear.naturalWidth)return [bedwear,col*418,[0,418,0,836][i],418];
 return [restArt,col*512,0,512]
}
function paintBedPose(c,pose,x,y,h,portrait=false){
 if(!pose||prefs.model!=='hd')return false;
 if(pose==='startle'||pose==='drink')return livingSprite(c,pose,dressIndex(),x,y,h,hero.face==='right');
 const [img,sx,sy,size]=bedFrame(pose);
 if(!img.naturalWidth)return false;
 const side=pose==='left'||pose==='right';
 c.save();c.imageSmoothingEnabled=true;
 c.translate(x,y);if(pose==='right')c.scale(-1,1);
 const cx=portrait&&side ? .40 : .5;
 c.drawImage(img,sx,sy,size,size,-cx*h,-h,h,h);
 c.restore();return true
}
const ease=v=>{const n=clamp(v,0,1);return n*n*(3-2*n)};
const sleeps=['仰睡','向左睡','向右睡'];
function beginRest(id){
 const o=places[id];if(!o||o.map!==map.id)return;
 const bed=id==='bed',bath=id==='bath';
 const last=S.sleepSide??-1;
 resting={o,at:now,duration:bed?19500:bath?13300:6400,side:(last+1+Math.floor(Math.random()*2))%3};
 if(bed){S.sleepSide=resting.side;writePage();if(bedtime?.kind==='夜眠')curateDiary()}
 if(bed&&auto&&bedtime)startSleep(bedtime);
 if(bed&&auto&&S.slumber){resting.duration=S.slumber.until-clock()+1200;resting.scheduled=true}
 poseEnd=0;action='';petEffect=null;hero.face='front';$('hint').hidden=true;
 if(!bed&&!bath&&prefs.model==='hd')livingLoad('kickleft');
 if(bed||bath){
  const more=resting.scheduled&&S.slumber?.kind==='夜眠'&&!S.slumber.extra?btn('porch/snooze','再睡五分'):'';
  $('restBar').innerHTML=(bed?btn('turn','翻身')+btn('isle/dream','入梦')+more:'')+btn('rise',bed?(resting.scheduled?'叫醒她':'起床'):'出浴');
  $('restBar').hidden=false
 }
}
function restName(){
 const r=resting,t=now-r.at;
 const stir=pierMods.porch.stir(r);
 if(stir)return stir==='drink'?'夜里喝水':'雷声惊醒';
 if(r.o.id==='bed')return t<1400?'爬上小床':t<2900?'拉好被子':t>r.duration-1200?'揉揉眼睛':r.scheduled&&S.slumber?S.slumber.kind+' '+timeLabel(S.slumber.until)+'起':sleeps[r.side];
 if(r.o.id==='bath')return t<1500?'慢慢入水':t>r.duration-1500?'出浴':'泡温泉';
 return '坐着歇脚'
}
function endRest(){
 if(!resting)return;
 if(sheet.dataset.open==='dream')closePanel();
 if(resting.scheduled)finishSleep(false);
 resting=null;$('restBar').hidden=true;hero.face='front';stopAt=now+6000;
 if(!condition)emote('me',0)
}
function restTick(){
 const r=resting;if(!r)return;
 if(r.o.map!==map.id||condition||walking||dash){endRest();return}
 const t=now-r.at,bed=r.o.id==='bed',bath=r.o.id==='bath';
 if(r.scheduled&&S.slumber){
  if(auto&&S.slumber.kind==='夜眠'&&S.book.sent!==S.book.date&&now>=(r.nextWriting||0)){
   r.nextWriting=now+15000;
   if(S.book.date===localDate(clock()))curateDiary()
  }
  r.duration=t+Math.max(0,S.slumber.until-clock())+1200;
  pierMods.porch.bedside(r);
  if(clock()>=S.slumber.until){r.wakeCause=pierMods.porch.sleptIn()?'late':S.slumber.kind==='夜眠'?'morning':'nap';finishSleep(true);r.scheduled=false;save()}
 }
 if(bed&&!r.scheduled&&sheet.dataset.open==='dream')r.duration=Math.max(r.duration,t+3100);
 if(t>=r.duration){endRest();if(bed)livingWake(r.wakeCause||'rest');return}
 if(!r.earned&&t>=(bed?4800:bath?4000:1900)&&t<r.duration-1300){
  r.earned=true;if(r.scheduled&&S.slumber)S.slumber.earned=true;
  const dim=troubled(),key=bed?'sleepBonus':bath?'bathBonus':'benchBonus';
  const can=!(S.ready[key]>clock());
  if(can){
   S.ready[key]=clock()+(bed||bath?90000:45000);
   if(bed||bath){S.hp=Math.min(100,S.hp+14);criticalTick()}
   if(S.hp===100)S.bleedUntil=0;
   mood(dim?(bed?3:0):bed?10:bath?8:2,bed?60:bath?35:12)
  }
  const note=bed?'抱着尾巴，安安静静睡着了。':bath?(dim?'水很暖，可那句话还在心里。':'热气落在睫毛上，整个人都放松了。'):'听见风穿过树叶。';
  if(!dim)emote('me',1);
  log(can?note:'刚歇过，再待会儿也好。')
 }
}
function turnInBed(){
 if(resting?.o.id!=='bed')return;
 resting.side=S.sleepSide=(resting.side+1)%3;resting.turned=now;
 resting.duration=Math.max(resting.duration,now-resting.at+5500);save()
}
function rise(){
 if(resting?.o.id==='bed')resting.wakeCause??=resting.scheduled?'called':'rise';
 wakeReaction();
 if(resting?.scheduled){finishSleep(false);resting.scheduled=false;save()}
 if(resting)resting.duration=Math.min(resting.duration,now-resting.at+(resting.o.id==='bed'?1200:1500))
}
function restSprite(n,x,y,h,flip=false){
 if(dressIndex()&&n!==1&&n!==2&&wearScene(x,y,n===0?h*.94:h,0,flip,n===4?'soak':n===5?'ouch':'enter'))return;
 if(prefs.model==='hd'&&restArt.naturalWidth){
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(restArt,(n%3)*512,Math.floor(n/3)*512,512,512,-h/2,-h,h,h);
  ctx.restore();return
 }
 // The small sprite uses the same bedding and waterline, with closed lids.
 ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*h/40,h/40);
 person(0,0,'me',n===2?'left':'front');
 if(n!==3){
  for(const i of (n===2?[-1]:[-1,1])){
   const a=i===-1?-7:3;
   p(a-1,-24,7,8,'#ffe0be');p(a,-20,4,1,navy);p(a+1,-19,3,1,'#efad99')
  }
 }
 if(n===4||n===3)frame(-7,-38,14,5,white,blue);
 ctx.restore()
}
function drawCot(o,x,y){
 const r=resting?.o===o?resting:null,t=r?now-r.at:0,pose=bedPose(r),hd=prefs.model==='hd';
 frame(x-23,y-60,47,62,'#c47b49',brown);frame(x-21,y-57,43,56,'#ffe8bd',brown);
 for(const i of [-22,20]){frame(x+i,y-63,4,10,ochre,brown);p(x+i+1,y-62,2,2,light)}
 frame(x-18,y-55,37,19,white,'#c88a60');p(x-16,y-39,33,2,'#dfc6a8');
 let top=y-34;
 if(r){
  const leave=r.duration-t,phase=Math.min(t,leave);
  const u=ease((t-1270)/1510)*ease((leave-480)/660);
  // Let the folded hands and chin clear the hem even at peak inhalation.
  top=y-10-Math.round((hd?16:13)*u+(phase>3100?Math.sin(now/620):0));
  const stirring=pose==='startle'||pose==='drink';
  if(stirring)top=y-14;
  if(hd ? pose&&pose!=='sit' : phase>=1100){
   const roll=clamp((now-(r.turned??-5000))/480,0,1);
   const side=hd ? (pose==='left'?1:pose==='right'?2:0) : (t<2500||roll<.28?0:r.side);
   const offset=side===1?-2:side===2?2:0;
   const bottom=y-(hd?6:4)+Math.round(5*(1-ease(((hd?t:phase)-1100)/320))-Math.sin(Math.PI*roll)*2);
   if(stirring&&!hd)pixelLiving(x,bottom,'front',pose);
   else if(!paintBedPose(ctx,pose,x+offset,bottom,51))restSprite(side?2:1,x+offset,bottom,51,side===2);
   if(!stirring&&t>3250&&leave>1260){
    for(let j=0;j<2;j++){
     const a=(t/2300+j*.5)%1,xx=x+16+Math.round(6*a),yy=y-50-Math.round(13*a);
     ctx.save();ctx.globalAlpha=1-a;for(let i=0;i<2;i++){p(xx,yy+i*4,5,1,navy);p(xx+1,yy+i*4-1,4,1,white)}
     for(let i=1;i<4;i++)p(xx+4-i,yy+i,2,1,navy);ctx.restore()
    }
   }
  }
 }
 const height=y-top;
 frame(x-21,top,43,height,'#477eb0','#334c73');
 p(x-19,top+2,39,Math.max(1,height-4),'#659ecc');p(x-19,top+1,39,5,'#c3f2ea');p(x-19,top+6,39,1,'#406b9b');
 for(let j=top+10;j<y-3;j+=8)for(let i=-15;i<=15;i+=10)patch(x+i,j,'#ddf6ed');
 if(!hd&&r&&t>1280&&t<2980&&r.duration-t>1260)for(const i of [-9,9]){oval(x+i,top,3,2,'#a05c52');oval(x+i,top-1,2,2,'#ffdbbb')}
 frame(x-23,y-4,47,7,'#d48f55',brown);p(x-21,y-3,43,1,'#ffcf85');
 if(r){
  const phase=Math.min(t,r.duration-t);
  const entry=hd&&t>r.duration/2?300:420;
  if(phase<entry){const k=ease(phase/entry);actor(x,y+15-k*13-Math.sin(k*Math.PI)*6,'me','front')}
  else if(hd ? pose==='sit' : phase<1100){
   const bottom=y+3-4*ease((phase-entry)/(1100-entry));
   if(!paintBedPose(ctx,pose,x,bottom,43))restSprite(0,x,bottom,43)
  }
 }
}
function drawOnsen(o,x,y){
 const r=resting?.o===o?resting:null,t=r?now-r.at:0;
 frame(x-44,y-34,89,36,'#ca8957',brown);frame(x-41,y-31,83,30,'#5fb6bd','#375c71');
 for(let j=-39;j<40;j+=12){p(x+j,y-33,1,2,brown);p(x+j+3,y-32,6,1,'#ffcc8f')}
 for(let j=0;j<11;j++){
  const a=x-37+j*7+Math.round(Math.sin(j+now/600)*2);
  p(a,y-26+j*13%21,5,1,j%2?'#abe9df':'#429ba7')
 }
 for(let j=0;j<3;j++){const a=x-36+j*5;oval(a,y-32,4,3,'#4a6776');oval(a,y-34,3,2,'#86a1a8')}
 p(x+29,y-41,5,11,'#716143');p(x+21,y-40,13,5,'#999747');p(x+21,y-39,4,4,'#385557');p(x+21,y-36,3,12,'#e6ffffb9');
 if(r){
  const phase=Math.min(t,r.duration-t),k=ease(phase/1450);
  const bodyY=y+14-12*k-Math.sin(k*Math.PI)*4,level=y+14-29*k;
  const w=phase<1400?3:4;
  ctx.save();ctx.beginPath();ctx.rect(x-34,y-76,68,level-y+76);ctx.clip();
  restSprite(w,x,bodyY+(w===4?(prefs.model==='hd'?-1:-5)+Math.sin(now/520):0),w===3?46:42);ctx.restore();
  if(k>.35){
   for(let j=0;j<3;j++){
    const a=(t/1300+j/3)%1;
    ctx.save();ctx.globalAlpha=1-a;ctx.strokeStyle='#d8fff7';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(x,level+1,10+a*13,2+a*2,0,0,Math.PI);ctx.stroke();ctx.restore()
   }
   p(x-10,level,21,2,'#adede8');
   for(let i=0;i<7;i++)p(x-12+i*4,level+Math.round(Math.sin(i+t/180)*2),3,1,white)
  }
 }
 if(!r||Math.min(t,r.duration-t)>720){
  frame(x-44,y-4,89,7,'#bd7747',brown);p(x-42,y-3,85,1,'#fcd090');
  for(let i=-39;i<=40;i+=14)p(x+i,y-2,2,4,brown)
 }
 for(const j of [-3,-2,2,3]){
  const k=(now/2900+j*.43+10)%1;
  ctx.save();ctx.globalAlpha=.75*Math.sin(k*Math.PI);
  for(let i=0;i<8;i++)p(x+j*10+Math.sin(i*.55+k*7)*2,y-13-k*28-i,2,2,'#f3fffb');ctx.restore()
 }
}
function sitBench(x,y){
 const r=resting,a=ease(Math.min(now-r.at,r.duration-(now-r.at))/520);
 if(a<1){actor(x,y+15-a*13-Math.sin(Math.PI*a)*4,'me','front');return}
 const name=Math.floor((now-r.at)/425)%2?'kickleft':'kickright';
 if(prefs.model==='hd'&&livingSprite(ctx,name,dressIndex(),x,y+3,34))return;
 if(prefs.model==='hd')restSprite(0,x,y+2,34);
 else pixelLiving(x,y+1,'front',name)
}
