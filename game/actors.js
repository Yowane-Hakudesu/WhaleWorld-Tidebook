const design={
 me:['#20335e','#385891','#79acd9','#253557'],
 momo:['#256665','#3fa695','#97e6c9','#244f58'],
 lulu:['#983f53','#d96165','#ffb999','#75384f'],
 shio:['#526480','#cddbea','#fff9e9','#374661'],
 rin:['#bd8b99','#f3dadd','#fffaf2','#6d404f'],
 yuki:['#8c5237','#b87047','#f6be77','#604036'],
 nana:['#5e4165','#9d729d','#f6bce1','#442e4f'],
 bubble:['#597da6','#adc5df','#eefaff','#385077'],
 sora:['#25435c','#5481a3','#9dd5e2','#233e58']
};
function motion(id){
 const me=id==='me',moving=me&&(walking||dash),k=me&&stunned()?knock:null;
 const t=k?now-k.start:0,duration=k?k.end-k.start:1;
 const poseNow=me&&!moving&&now<poseEnd?pose:'';
 const bend=poseNow==='gather'||poseNow==='work'?Math.abs(Math.sin((poseEnd-now)/1450*Math.PI*(poseNow==='work'?3:1))):0;
 const jump=poseNow==='jump'?Math.abs(Math.sin((poseEnd-now)/1450*Math.PI*2))*7:0;
 const sit=poseNow==='rest'||['sit','write','listen','seaView'].includes(poseNow),fall=k?.hard?clamp(Math.min(t/290,(duration-t)/470),0,1):0;
 const hurt=k&&t>290&&duration-t>470,emotion=k?3:poseNow==='rest'?1:places[id]?.surprised>now?2:(S.moods[id]||0);
 return {fall,k,emotion,poseNow,bend,jump,sit,hurt,t,moving}
}
function actor(x,y,id,face){
 const m=motion(id),me=id==='me';
 if(me&&spiritReturn(x,y))return;
 if(me&&dressIndex()&&prefs.model==='hd'&&!S.echo&&(m.k||condition==='hurt'||condition==='faint'||fear()&&startled.freeze&&now-startled.at>1300)){
  const fallen=m.k?m.fall:1,sign=m.k?.sign||1;
  ctx.save();ctx.translate(x-sign*16*fallen,y-7*fallen);ctx.rotate(sign*fallen*1.52);
  if(m.hurt)ctx.translate(0,Math.sin(now/25)*.6);
  const painted=wearScene(0,0,38,0,sign>0,condition==='faint'?'sleep':'ouch');ctx.restore();if(painted)return
 }
 if(me&&fear()&&(startled.freeze&&now-startled.at>1300||prefs.model!=='hd')){distress(x,y);return}
 if(me&&!dressIndex()&&(!condition||condition==='sad')&&!m.k&&m.poseNow==='brood'){restSprite(5,x,y,39);return}
 if(me&&condition==='ghost'){spirit(x,y);return}
 if(me&&condition&&(condition==='faint'||condition==='hurt')){
  if(condition==='hurt'&&prefs.model==='hd'&&now-(fx?.t??-5000)>1600){restSprite(5,x,y,39);return}
  if(prefs.model!=='hd'||!drawFrame(ctx,{key:'quiet',n:condition==='faint'?1:2,h:condition==='faint'?26:36,lift:0},x,y)){
   ctx.save();ctx.translate(x+14,y-7);ctx.rotate(-Math.PI/2);person(0,0,id,'front');ctx.restore()
  }
  return
 }
 if(prefs.model!=='hd'||!fullActor(x,y,id,face,m)){
 ctx.save();ctx.translate(x,y);
 if(m.fall){ctx.translate(-m.k.sign*16*m.fall,-9*m.fall);if(m.hurt)ctx.translate(Math.sin(now/23)*.7,Math.sin(now/19)*.5);ctx.rotate(m.k.sign*m.fall*1.52);face='front'}
 if(m.k&&!m.k.hard)ctx.rotate(Math.sin(m.t/60)*.14);
 if(!m.k)ctx.translate(0,Math.round(m.bend*4-m.jump+(m.sit?4:0)));

   if(m.bend)ctx.rotate(-.25*m.bend);
   person(0,0,id,face);
   if(m.poseNow==='wave'||m.poseNow==='work'){
    p(7,-20+Math.round(Math.cos(now/90)*3),4,8,cream);p(7,-22+Math.round(Math.cos(now/90)*3),4,3,'#ffd0b6')
   }
 ctx.restore();
 }
 if(me)drawHeld(x,y,face);
 if(me&&(S.cryUntil>clock()||condition==='sad')){for(let i of [-1,1]){const b=y-28+Math.round((now/110+(i+1)*3)%9);oval(x+7*i,b,1,2,'#81d9ff');p(x+7*i,b-1,1,1,white)}}
 if(m.poseNow==='water'){
  ctx.save();ctx.translate(x-10,y-12);ctx.rotate(-.39+Math.sin(now/350)*.18);
  frame(-5,-4,11,9,'#64b6bb',ink);p(-9,-3,5,3,'#3985a1');p(-11,-5,3,4,ink);
  p(-3,-2,7,1,'#a3f3e9');ctx.restore();
  for(let i=0;i<6;i++){const v=(now/620+i*.16)%1;p(x-20-v*8,y-12+v*v*11,2,2,i%2?'#4b99c5':'#9fe7ff')}
 }
 if(m.k?.hard){
  for(let i=0;i<3;i++){const a=now/240+i*2.1;patch(Math.round(x+Math.cos(a)*10),Math.round(y-48+19*m.fall+Math.sin(a)*3),i?light:white)}
 }else if(m.poseNow==='rest'){p(x+10,y-33,4,1,white);p(x+12,y-32,1,2,white);p(x+10,y-30,4,1,white)}
 else if(m.poseNow==='fish'){p(x+6,y-22,1,14,wood);p(x+7,y-22,10,1,wood);p(x+16,y-21,1,24,white);oval(x+16,y+3,2,2,'#ef7656')}
 else if(m.poseNow==='gather'||m.poseNow==='work'){patch(x+11,y-9,light);patch(x+8,y-12,white)}
 else if(!me&&Math.hypot(hero.x-places[id].x,hero.y-places[id].y)<2.5){patch(x+10,y-32,white)}
}
function special(o,x,y){
 const k=o.type;
 if(halls[k]){
  const {color,sign}=halls[k];building(x,y,false);
  for(let j=0;j<6;j++){
   let r=30+j*3;p(x-r,y-61+j*6,r*2+1,5,color);p(x-r,y-61+j*6,r*2+1,1,'#ffffff63');
   for(let i=-r+3;i<r;i+=6)p(x+i,y-60+j*6,1,4,'#3a1d2440')
  }
  frame(x-10,y-54,21,20,cream,brown);
  if(sign==='mill')for(let k=0;k<4;k++){ctx.save();ctx.translate(x,y-44);ctx.rotate(k*Math.PI/2+now/1800);frame(-2,-20,5,17,cream,brown);ctx.restore()}
  if(sign==='bread')oval(x,y-44,7,4,ochre);
  if(sign==='mail'){frame(x-7,y-48,15,10,'#7dcbd2');p(x-1,y-43,3,3,'#c45636')}
  if(sign==='fish'||sign==='moon'){oval(x,y-44,6,5,color);oval(x+3,y-46,4,4,sign==='moon'?cream:white)}
  if(sign==='tea'||sign==='steam'){frame(x-6,y-44,13,7,color);for(let j=-1;j<=1;j++)p(x+j*4,y-51,1,5,wood)}
  if(sign==='gem'||sign==='shell'||sign==='farm'){for(let a=-1;a<=1;a++)oval(x+a*4,y-44,3,5,color);patch(x,y-44,white)}
  for(let i of [-1,1]){p(x+i*36,y-28,2,25,color);p(x+i*36-3,y-23,8,11,color);patch(x+i*36,y-18,light)}
  return
 }
 if(k==='fossil'){for(let a=-2;a<=2;a++)frame(x+a*6,y-20+a*a*2,5,21,wood,brown);patch(x,y-20,light);return}
 if(['board','jetty','stall','music'].includes(k)){
  for(let i of [-1,1])frame(x+i*7-1,y-22,4,23,ochre,brown);
  frame(x-12,y-25,25,18,k==='jetty'?'#267982':cream,brown);
  if(k==='board'){for(let i=0;i<3;i++)p(x-7,y-20+i*4,15-i*3,2,wood);p(x+5,y-14,4,4,'#e76a58')}
  if(k==='jetty'){p(x-6,y-16,12,2,white);for(let a=0;a<=4;a++)p(x+5-a,y-19+a,2,8-2*a,white)}
  if(k==='stall'){for(let a=-2;a<=2;a++)p(x+a*7-3,y-28,7,8,a%2?cream:'#d5634a');frame(x-17,y-10,34,10,ochre);for(let j=-1;j<=1;j++)oval(x+j*8,y-12,3,3,j?'#f67552':'#89bd56')}
  if(k==='music'){oval(x-2,y-14,4,2,navy);p(x+1,y-22,2,9,navy);p(x+1,y-22,6,2,navy)}
  return
 }
 misc(o,x,y)
}
