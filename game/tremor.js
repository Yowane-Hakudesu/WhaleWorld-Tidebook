// The Android sensor emits only a completed shake, never raw measurements.
let rumbleAt=-Infinity,helping=null,shakes=0;
const warnings={
 lulu:'喷泉的水都跳出来了！大家站稳！',momo:'地面在摇！离岸边远一点！',shio:'先别往塔下跑，小心落石！',
 rin:'我的信都飞了！谁在晃呀？',sora:'这比坐船还晕……',bubble:'晕了晕了，鱼都在天上游！',
 yuki:'抱紧篮子！海莓要滚走啦！',nana:'壶盖都在响，先蹲低一点。'
};
function shakeTown(){
 if(paused||document.hidden||!prefs.motion||$('boarding')||!sheet.hidden||lift||flight||now-rumbleAt<8000)return false;
 rumbleAt=now;helping=null;shakes++;
 const near=map===town?streetResidents().filter(o=>Math.hypot(o.cx-hero.x,o.fy-hero.y)<8).sort((a,b)=>Math.hypot(a.cx-hero.x,a.fy-hero.y)-Math.hypot(b.cx-hero.x,b.fy-hero.y)):[];
 const falls=!S.swim&&!resting&&!rescue&&!fear()&&!stunned()&&(!condition||condition==='sad');
 if(falls){
  dash=null;aiming=false;paintDash();greeting=null;
  knock={shake:true,start:now,end:now+4400,sign:hero.face==='left'?-1:1,hard:true};
  emote('me',2);playPose('down',4400);
 }
 const line=falls?['地面怎么在打转……','呜，先别晃啦！我站不稳了。','地震了吗？小心头顶！'][Math.floor(Math.random()*3)]:S.swim?'浪突然变大了！':'连屋顶都在响……';
 if(!resting)speak('me',line,3400);
 if(!prefs.bubbles||resting)show(line);
 const helper=(near.length>1||falls&&shakes%2===1)?near[0]:null;
 for(const o of near){
  if(o!==helper&&(o===near[0]||o===near[1]||Math.random()<.55)){
   o.topple={start:now,end:now+3900+Math.random()*900,hard:true,sign:o.cx>hero.x?1:-1};
  }else o.surprised=now+1800
 }
 const fallen=near.find(o=>o.topple);
 if(fallen)speak(fallen.id,warnings[fallen.id],3800,450);
 if(helper){
  const patient=falls?'me':fallen?.id;
  if(patient)helping={id:helper.id,patient,wait:now+410};
  speak(helper.id,patient?'我过来扶你，别急着站起来！':warnings[helper.id],3000,900)
 }
 if(map===town)for(const v of S.travel.list)if(clock()<v.until-3000&&Math.hypot(v.x-hero.x,v.y-hero.y)<8){
  v.dazed=clock()+3200;v.line='我的碗都快飞了……';v.sayAt=clock()
 }
 return true
}
function shakeOffset(){
 const t=now-rumbleAt;
 if(t<0||t>=920)return;
 const power=5.5*(1-t/920)**2;
 ox+=Math.round(power*Math.sin(t*.052));oy+=Math.round(power*.74*Math.cos(t*.069))
}
function streetAid(o){
 if(o.topple){
  if(now<o.topple.end)return true;
  delete o.topple
 }
 if(helping?.id!==o.id||o.walk)return false;
 const id=helping.patient,me=id==='me',target=me?hero:places[id],fall=me?knock:target.topple;
 if(map!==town||!fall||now>=fall.end-470||me&&!fall.shake){helping=null;return false}
 if(now<helping.wait)return true;
 const tx=me?hero.x:target.cx,ty=me?hero.y:target.fy;
 o.face=tx>o.x?'right':'left';
 if(Math.hypot(tx-o.x,ty-o.y)<2.2){
  o.greetUntil=now+1250;o.nextWalk=now+2300;
  fall.end=Math.min(fall.end,now+900);if(me)poseEnd=fall.end;
  speak(o.id,(me?'溟月':target.label)+'，扶住我的手，慢慢起。',3400);
  speak(id,'嗯……谢谢你。',2800,1100);helping=null;return true
 }
 const start=Math.hypot(tx-o.x,ty-o.y);
 const options=around(town,o.x,o.y).filter(([x,y])=>!reserved.has(y*W+x)&&Math.hypot(x-tx,y-ty)<start&&Math.hypot(x-tx,y-ty)>=.98&&Math.hypot(x-hero.x,y-hero.y)>=.98&&!path.some(([a,b])=>a===x&&b===y));
 options.sort(([x,y],[a,b])=>Math.hypot(x-tx,y-ty)-Math.hypot(a-tx,b-ty));
 for(const [x,y] of options){
  const spot=talkTile(o,x,y);if(!spot)continue;
  [o.gx,o.gy]=spot;o.aidHome=true;o.walk={x,y,t:0,aid:true};cell(town,x,y).solid=true;return true
 }
 return true
}
function toppledResident(o,x,y){
 const f=o.topple;if(!f||now>=f.end)return false;
 const t=now-f.start,progress=clamp(Math.min(t/300,(f.end-now)/530),0,1);
 const m=motion(o.id);m.emotion=2;
 ctx.save();ctx.translate(x-f.sign*18*progress,y-12*progress);
 if(progress===1){ctx.translate(.8*Math.cos(t/27),.65*Math.sin(t/23))}
 ctx.rotate(progress*f.sign*1.54);
 if(prefs.model!=='hd'||!fullActor(0,0,o.id,'front',m))person(0,0,o.id);
 ctx.restore();
 for(let i=0;i<3;i++)patch(x+Math.cos(t/260+2.1*i)*9,y-48+progress*19+3*Math.sin(t/260+2.1*i),light);
 return true
}