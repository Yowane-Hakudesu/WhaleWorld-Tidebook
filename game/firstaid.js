// Full figure poses. Each row is the same costume as fabrics[].
// Source rectangles follow the actual transparent gaps between figures.
const reactionSheets=['feelings','firstaid'];
for(const [page,key] of reactionSheets.entries()){
 const edges=page?[0,342,658,946,1254]:[16,334,637,948,1254];
 const rows=page?[[80,390,698,1004,1254],[0,318,630,939,1254],[0,323,635,939,1254],[0,320,636,939,1254]]:
 [[0,311,618,929,1254],[0,317,632,943,1254],[0,317,632,943,1254],[0,323,646,955,1254]];
 spriteRects[key]=Array.from({length:16},(_,i)=>{
  const c=i%4,r=i>>2,y=rows[c][r],x=edges[c];
  if(page&&c===0)return [x,y,edges[1], [232,235,235,244][r],173];
  return [x,y,edges[c+1]-x,rows[c][r+1]-y,(page?[173,487,792,1100]:[174,481,786,1108])[c]-x]
 })
}
let dressingUntil=0,cryForAidUntil=0;
function sceneAct(){
 if(S.echo||resting||S.swim)return -1;
 if(lift&&!lift.passenger||flight)return 0;
 if(condition==='faint'||fear()&&startled.freeze&&now-startled.at>1300)return 4;
 if(!walking&&!dash&&(rescue?.near||now<dressingUntil))return 6;
 if(auto&&S.danger&&now<cryForAidUntil&&!rescue)return 7;
 if(stunned()){
  if(now-knock.start<260)return 5;
  if(knock.hard&&knock.end-now>500)return 4;
  return 3
 }
 if(condition==='hurt'||auto&&S.danger&&!walking)return 3;
 if(fear())return 2;
 if(!walking&&!dash&&(!motion('me').poseNow||pose==='brood')){
  if(tailMood()==='scared')return 2;
  if(tailMood()==='sad')return 1
 }
 return -1
}
function drawReaction(c,n,x,y,bust=false){
 if(n<0||prefs.model!=='hd')return false;
 const key=reactionSheets[n>>2],i=dressIndex()*4+n%4;
 if(!art(key).naturalWidth)return false;
 if(bust){
  const [sx,sy,w,h,axis]=spriteRects[key][i],cx=n===4?111:axis;
  const size=n===4?219:229;
  c.drawImage(art(key),sx+cx-size/2,sy,size,Math.min(h,size),0,0,256,256);
  return true
 }
 const h=[39,40,40,36,26,38,36,38][n]+Math.sin(now/(n===7?190:550))*.38;
 const shake=n===2&&fear()?Math.sin(now/34)*.8:0;
 return drawFrame(c,{key,n:i,h,lift:n===5?2:0,flip:n===4&&knock?.sign>0},x+shake,y)
}
function callForAid(){
 const d=S.danger;
 if(!d||!auto||S.swim||condition==='ghost'||condition==='faint'||rescue||walking||flight||lift||clock()>=d.until||d.nextCall>clock())return;
 const calls=d.calls||0;
 const line=calls===0?'有人在附近吗？我受伤了，能帮我包扎一下吗？':
  calls%2?'我在'+locationName()+'，可以过来扶我一下吗？':'我还在这里……有人听得见吗？';
 d.calls=calls+1;d.nextCall=clock()+45000;
 cryForAidUntil=now+5100;nextSearch=0;
 speak('me',line,5100);if(!prefs.bubbles)show(line,5100);
 if(!calls)keep('me','在'+locationName()+'受伤了，我停下来向附近的街坊求助。');
 save()
}
