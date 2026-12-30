// Draw dialogue at screen resolution. Only the position follows map zoom.
const voicesOnMap=new Map();
let speechTargets=[];
function speak(id,line,ms=4600,delay=0){
 const text=short(line,85);if(!text)return;
 voicesOnMap.set(id,{id,text,start:now+delay,end:now+delay+ms,scene:map.id})
}
function drawVoices(z){
 speechTargets=[];
 const boxes=[],w=cv.clientWidth,h=cv.clientHeight;
 ui.save();ui.font='bold 13px "Microsoft YaHei",sans-serif';ui.textAlign='left';ui.textBaseline='middle';
 for(const [id,msg] of voicesOnMap){
  if(msg.end<=now||msg.scene!==map.id){voicesOnMap.delete(id);continue}
  if(!sheet.hidden||msg.start>now||!prefs.bubbles)continue;
  const me=id==='me',o=me?hero:isHost(id)?places['host'+id]:map===home?guest?.id===id?guest:null:map===town&&places[id]&&!places[id].indoors&&places[id]||travelSpeaker(id);
  if(!o)continue;
  const px=(ox+((me?hero.x:o.cx)+.5)*T*z)*sx,feet=(oy+((me?hero.y:o.fy)+.84)*V*z)*sy;
  if(px<0||px>w||feet<0||feet>h+50)continue;
  const shelter=dayScene?.kind==='rain'&&(me||dayScene.id===id);
  const umbrella=o.v&&(o.v.settled?guestAction(o.v)===21:extraRoadPose(o.v)===4);
  const top=feet-((shelter?80:umbrella?rainClearance:me&&S.echo?52:me&&fear()&&startled.freeze?25:me?livingPose()==='wipe'?56:40:45)*z+5)*sy;
  const name=people[id]?.[0]||o.label,parts=[];let row='';
  for(const ch of msg.text){
   if(ui.measureText(row+ch).width>Math.min(w*.53,198)){parts.push(row);row=''}
   row+=ch
  }
  if(row)parts.push(row);
  if(parts.length>4){parts.length=4;parts[3]=parts[3].slice(0,-1)+'…'}
  const bw=Math.max(64,...parts.map(t=>Math.ceil(ui.measureText(t).width)+22)),bh=28+parts.length*18;
  const left=clamp(Math.round(px-bw/2),7,w-bw-7),tail=clamp(px,left+13,left+bw-13);
  let y=Math.round(top-bh-9);
  for(const b of boxes)if(left<b[2]&&left+bw>b[0]&&y+bh+8>b[1]&&y<b[3])y=b[1]-bh-10;
  const below=y<Math.max(100,blocked[0]?.[3]||0);
  if(below)y=feet+14;
  if(y+bh>h-87||boxes.some(b=>left<b[2]&&left+bw>b[0]&&y+bh>b[1]&&y<b[3]))continue;
  const color=me?'#235573':'#80513b',fill=me?'#e8fbff':'#fffae6';
  ui.globalAlpha=clamp(Math.min(now-msg.start,msg.end-now)/160,0,1);
  ui.fillStyle=fill;ui.strokeStyle=color;ui.lineWidth=1.6;
  ui.beginPath();if(ui.roundRect)ui.roundRect(left,y,bw,bh,11);else ui.rect(left,y,bw,bh);
  ui.fill();ui.stroke();
  const edge=below?y:y+bh;
  ui.beginPath();ui.moveTo(tail-6,edge);ui.lineTo(tail,edge+(below?-8:8));ui.lineTo(tail+6,edge);ui.stroke();ui.fill();
  ui.fillStyle=color;ui.fillText(name,left+10,y+13);
  ui.fillStyle='#213c4e';parts.forEach((s,i)=>ui.fillText(s,left+10,y+30+i*18));
  speechTargets.push({left,y,bw,bh,id});
  boxes.push([left-3,y-4,left+bw+3,y+bh+6])
 }
 ui.restore();return boxes
}
function conversation(id,hello,reply){
 if(!prefs.bubbles){show('溟月「'+hello+'」'+people[id][0]+'「'+reply+'」',10000);return}
 speak('me',hello,5300);speak(id,reply,6900,1950)
}
