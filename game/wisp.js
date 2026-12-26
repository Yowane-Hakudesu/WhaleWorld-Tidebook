// Nine independently drawn poses. Direction is taken from the same movement
// vector as the path, with the near side mirrored for the rightward glide.
spriteRects.wisp=[
 [54,6,328,404,164],[461,6,324,405,162],[870,6,326,405,163],
 [56,420,336,380,127],[463,420,310,380,126],[884,420,303,401,152],
 [54,828,328,412,164],[458,828,332,412,166],[865,828,332,412,166]
];
art('wisp');
let wispCallUntil=0,glimmerAt=-5000,rebornAt=-5000;
function wispPose(t,face,moving,heard,calling=false){
 if(calling)return 6;
 if(!moving&&heard)return 7;
 if(moving){
  if(face==='back')return 5;
  if(face==='left'||face==='right')return 3+Math.floor(t/310)%2;
  return Math.floor(t/380)%2
 }
 const phase=t%4420;
 if(phase>4260)return 2;
 return phase>1250&&phase<2560?1:0
}
function ghostFace(){return S.echo?.heard?7:now<wispCallUntil?6:0}
function spirit(x,y){
 const heard=!!S.echo?.heard,t=now-glimmerAt;
 const calling=!walking&&now<wispCallUntil;
 const i=heard&&t<850&&!walking?8:wispPose(now,hero.face,walking,heard,calling);
 const lift=6+Math.sin(now/455)*2.1;
 ctx.save();ctx.translate(x,y);
 oval(0,1,9,1.75,'#1d536238');
 ctx.translate(0,-lift);
 const tone=heard?'#ffdf78':'#a2faff';
 for(let j=0;j<4;j++){
  const k=(now/1400+j*.25)%1;
  const a=walking?hero.face==='left'?1:hero.face==='right'?-1:0:0;
  const dx=a? a*(7+18*k):(j%2?1:-1)*(10+7*k);
  const dy=walking&&hero.face==='back'?k*9:-2-k*19;
  ctx.globalAlpha=Math.sin(k*Math.PI)*.88;
  if(j===1||j===3)patch(dx,dy,tone);else p(dx,dy,1.5,1.5,white)
 }
 ctx.globalAlpha=.97;
 if(!drawFrame(ctx,{key:'wisp',n:i,h:42,flip:walking&&hero.face==='right',lift:0},0,0)){
  drawFrame(ctx,{key:'round',n:8,h:38,lift:0},0,0)
 }
 if(heard&&walking){
  const a=hero.face==='left'?-1:1;
  patch(a*15,-17+Math.sin(now/190)*2,light);
  p(a*15,-17+Math.sin(now/190)*2,1,1,white)
 }
 ctx.restore()
}
function spiritReturn(x,y){
 const f=(now-rebornAt)/1350;
 if(f<0||f>=1||walking||dash||condition||flight||lift)return false;
 ctx.save();ctx.translate(x,y);
 if(f<.67){ctx.globalAlpha=clamp((.67-f)*4,0,1);drawFrame(ctx,{key:'wisp',n:8,h:42,lift:6+f*6},0,0)}
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,d=6+f*(i%2?26:19);
  ctx.globalAlpha=1-f*f;patch(d*Math.cos(a),-18+d*Math.sin(a)-f*13,i%2?light:white)
 }
 ctx.restore();return f<.48
}
function wispPortrait(c,small){
 const img=art('wisp');if(!img.naturalWidth)return;
 const [x,y,w,h]=spriteRects.wisp[ghostFace()],s=small?318/h:230/h;
 c.drawImage(img,x,y,w,h,128-w*s/2,small?3:12,w*s,h*s)
}
function wispGallery(){
 openPanel('溟月 · 小幽灵','<canvas id="samples" data-id="wisp" width="900" height="925"></canvas><div class="row">'+btn('design/me','溟月日常')+btn('settings','返回设置')+'</div>','wisp');
 paintSamples()
}
function wispStudy(c){
 const names=['轻轻漂浮','舒展双手','闭眼小憩','侧身飘行','摆尾','背影','呼唤朋友','捧住微光','点亮归航灯'];
 c.textAlign='center';c.fillStyle='#21536b';c.font='bold 30px sans-serif';
 for(let i=0;i<9;i++){
  const x=i%3*300+150,y=Math.floor(i/3)*302;
  drawFrame(c,{key:'wisp',n:i,h:222,lift:0},x,y+242);
  c.fillText(names[i],x,y+285)
 }
}
