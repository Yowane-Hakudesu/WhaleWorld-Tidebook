// The album holds only the scene canvas, a fixed local caption and camera metadata.
// Never serialize it with S, chat history, prompts, notifications or cloud services.
const albumLimit=12,albumPrefix='whale.album1.',albumRare=['鲸歌极夜','黑潮风暴','赤雾蜃潮'];
let albumPrefs,albumRows,albumFocus,albumStars=false,albumDue=0,albumShot=null;
function cancelShutter(){
 if(albumShot&&livingMoment?.name==='camera')livingMoment=null;
 albumShot=null
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelShutter()});
function photoSlotLimit(slot){
 if(!Number.isInteger(slot)||slot<0||slot>albumLimit)throw Error('album slot');
 return slot===albumLimit?128:96000
}
function photoReadSlot(slot){
 const limit=photoSlotLimit(slot);
 const data=native?native.photoRead(slot):localStorage.getItem(albumPrefix+slot)??'null';
 if(typeof data!=='string'||!data.length)throw Error('album unavailable');
 return data.length<=limit?data:'!'
}
function photoWriteSlot(slot,value){
 const s=JSON.stringify(value);
 if(s.length>photoSlotLimit(slot))throw Error('album limit');
 if(native){
  if(!native.photoWrite(slot,s))throw Error('album save')
 }else if(value===null)localStorage.removeItem(albumPrefix+slot);
 else localStorage.setItem(albumPrefix+slot,s)
}
function photoRow(slot){
 const s=photoReadSlot(slot);
 if(s==='null')return null;
 try{
  const p=JSON.parse(s);
  if(Number.isSafeInteger(p?.stamp)&&p.stamp>0&&p.stamp<8640000000000000&&
   typeof p.star==='boolean'&&typeof p.auto==='boolean'&&
   typeof p.jpg==='string'&&/^\/9j\/[A-Za-z0-9+/]+=*$/.test(p.jpg)&&
   [p.place,p.sky,p.line].every(x=>typeof x==='string'&&x.length>0&&x.length<=90)){
   return {slot,key:slot+'-'+p.stamp,card:p,source:s}
  }
 }catch{}
 // A damaged picture still occupies its own slot until the player removes it.
 return {slot,key:slot+'-broken',source:s}
}
function photoLoad(){
 const rows=[];
 try{
  for(let slot=0;slot<albumLimit;slot++){
   const row=photoRow(slot);
   if(row)rows.push(row)
  }
  albumRows=rows.sort((a,b)=>(b.card?.stamp||0)-(a.card?.stamp||0));return true
 }catch{albumRows=null;return false}
}
function photoOptions(){
 try{
  const p=JSON.parse(photoReadSlot(albumLimit));
  if(p!==null&&(typeof p.enabled!=='boolean'||typeof p.day!=='string'||p.day&&!/^\d{4}-\d\d-\d\d$/.test(p.day)))return null;
  return p||{enabled:false,day:''}
 }catch{return null}
}
function initPhotoBook(){
 const resume=!sheet.hidden&&['album','photodetail','photodrop'].includes(sheet.dataset.open);
 const previous=resume&&albumFocus?.row;
 albumShot=albumFocus=albumRows=null;
 albumPrefs=photoOptions();albumDue=now+4000;
 if(!resume){albumStars=false;return}
 // wake() can leave a panel on screen. Rebind its actions to a fresh row,
 // and never carry a pending destructive confirmation over a sleep cycle.
 if(previous&&photoLoad()){
  const row=photoVisible().find(r=>r.key===previous.key&&r.source===previous.source);
  if(row)return photoDetail(row)
 }
 photoPanel()
}
function photoSummary(){
 if(!albumRows&&!photoLoad())return '相册暂时读不到';
 const n=albumRows.length;
 return n===albumLimit?'相册已满 · 挑选相片':n?n+' / '+albumLimit+' 张 · 珍藏 '+albumRows.filter(r=>r.card?.star).length+' 张':'拍下第一张海岛照片'
}
function photoWords(place,sky,t){
 const h=new Date(t).getHours();
 if(map!==town){
  if(map===home)return h>=19||h<6?'回到自己的小屋，连灯光都让我想打个哈欠。':'今天的小屋也很好看。我想把这份安静放进相册。';
  if(map.lantern)return '我在'+place+'停了一会儿。原来搬进一间小屋，就能有这么多自己的故事。';
  if(map.id==='inn')return '一盏一盏数着旅舍的灯，我想起第一次在这里认识的朋友。';
  if(map.id==='bakery')return '想把烤面包的香气也拍进去，可惜照片还不会冒热气。';
  return '我把'+place+'的这个角落留下来了。下次来，想站在同一个地方看看。'
 }
 const special={
  '鲸歌极夜':'我努力把星光装进小小的镜头。海里的歌，就留给自己听。',
  '黑潮风暴':'风把浪头卷得好高。按下快门的那一刻，我也屏住了呼吸。',
  '赤雾蜃潮':'这片红雾像一封没拆的信。再多看一会儿，会有鲸影游过去吗？',
  '薄雾':'薄雾把远处轻轻藏起来了。今天我想慢一点走。',
  '大雾':'雾把小镇裹得很软。照片里近处的颜色反而更清楚了。',
  '细雨':'镜头装不下雨声。以后看到这张照片，我还会记得那一点凉。',
  '雷雨':'雷声响过，我等了好一会儿，终于把手里的相机拿稳了。',
  '大风':'连发梢都在跟着风跑。幸好照片不会被吹走。'
 };
 if(special[sky])return special[sky];
 if(h<6||h>=19)return '晚风里的'+place+'和白天很不一样。我想把这一刻多留一会儿。';
 if(/海滩|渔港|码头|栈桥|海岸/.test(place))return '我数了三次浪声才按下快门。下一次想把海鸟也拍进来。';
 if(place==='鲸鱼广场')return '走过那么多次的广场，隔着镜头看，忽然又有点新鲜。';
 if(/灯塔/.test(place))return '站在灯塔边想了一会儿，要是迷路了，我就沿着光走回来。';
 return (h<10?'今天起得真早。':h>=16?'太阳快落下去了。':'日光暖暖的。')+'我想记住'+place+'这一刻的样子。'
}
// Frame the hero, keeping room above her head and below her shoes at any zoom.
function photoBounds(){
 const z=magnification(),x=ox+(hero.x+.5)*T*z,y=oy+(hero.y+.84)*V*z;
 // Keep the actual aurora and offshore silhouettes in a scenic portrait.
 const scenic=map===town&&albumRare.includes(weather);
 const w=Math.min(vw,vh*4/3,scenic?Math.max(204*z,vh*.57):172*z),h=w*.75;
 if(!(w>0&&h>=64*z&&x>=29*z&&x+29*z<=vw&&y>=55*z&&y+5*z<=vh))return null;
 const top=clamp(y-h*(scenic?.90:.69),Math.max(0,y+5*z-h),Math.min(vh-h,y-55*z));
 return pierMods.ripples?.frame?.(x,y,z,w,h,top)||[clamp(x-w*.5,0,vw-w),top,w,h].map(n=>n*density)
}
function photoConcern(holding=false){
 if(paused||document.hidden||window.pcBackground||$('boarding'))return '等回到小镇再拍吧。';
 if(healthState()||condition||S.danger||S.hp<=10||stunned()||fear()||rescue||now<dressingUntil||sceneAct()>=0)return '先照顾好溟月，等她舒服些再拍。';
 if(resting||S.energy<12||fullness()<12)return '溟月想先吃点东西，歇一会儿再拍。';
 if(S.swim||lift||flight||roadAir||aiming||dash||walking||path.length)return '先在岸上站稳脚步，再按快门吧。';
 const pose=livingPose();
 if(personalTrip||offering||dayScene||fishing||now<poseEnd||pose&&!(holding&&pose==='camera'))return '等溟月忙完手里的事再拍吧。';
 if(!photoBounds())return '溟月没有完整入镜。回到她身边或缩小画面再试。';
 return ''
}
// Render calls this between weather and debug drawing. Text, HUD, speech and
// input live on other surfaces. No screen capture or device camera is used.
function photoCapture(automatic,scene=null){
 const bounds=scene?.bounds||photoBounds();
 if(!bounds||!photoLoad()||albumRows.length>=albumLimit)return;
 const index=new Set(albumRows.map(r=>r.slot));
 let slot=0;while(index.has(slot))slot++;
 const card=document.createElement('canvas');card.width=320;card.height=240;
 const c=card.getContext('2d',{alpha:false});c.imageSmoothingEnabled=prefs.model==='hd';
 c.imageSmoothingQuality='high';
 c.drawImage(scene?.canvas||cv,...bounds,0,0,320,240);
 const stamp=clock(),place=scene?.place||locationName(),sky=scene?.sky||weather,p={stamp,place,sky,line:scene?.line||photoWords(place,sky,stamp),auto:automatic,star:false};
 for(const q of [.93,.82,.67]){
  const s=card.toDataURL('image/jpeg',q);
  if(!s.startsWith('data:image/jpeg;base64,/9j/'))throw Error('photo encoding');
  p.jpg=s.slice(23);if(p.jpg.length<95000)break
 }
 if(photoReadSlot(slot)!=='null')return;
 if(automatic){
  const day=localDate(stamp),pref=photoOptions();
  if(!pref?.enabled||pref.day>=day||albumRows.some(r=>r.card?.auto&&localDate(r.card.stamp)>=day))return;
  // Reserve today before writing the card. Deleting it must not re-arm the camera.
  const mark={enabled:true,day};
  photoWriteSlot(albumLimit,mark);albumPrefs=mark;
  try{photoWriteSlot(slot,p)}catch(err){
   photoWriteSlot(albumLimit,pref);albumPrefs=pref;throw err
  }
 }else photoWriteSlot(slot,p);
 const row={slot,key:slot+'-'+stamp,card:p,source:JSON.stringify(p)};
 albumRows.unshift(row);
 return row
}
function photoFrame(){
 if(albumShot){
  const shot=albumShot;
  if(!sheet.hidden||paused||document.hidden||window.pcBackground||clock()-shot.stamp>5000||shot.map!==map||shot.x!==hero.x||shot.y!==hero.y){
   albumShot=null;return
  }
  if(now<shot.at+520)return;
  const problem=photoConcern(true);
  if(problem){albumShot=null;show(problem);return}
  if(livingPose()!=='camera'||!livingReady('camera')){
   if(now<shot.at+1350)return;
   albumShot=null;photoPanel('还没对好焦，等动作准备好后再拍一次吧。');return
  }
  albumShot=null;
  let row;
  try{row=photoCapture(false)}catch{}
  if(!row){show('照片未保存。请检查相册和本机空间后再试。',4300);return}
  showLivingPose('check',1400);albumStars=false;photoDetail(row);
  return
 }
 if(!albumPrefs?.enabled||now<albumDue)return;
 albumDue=now+3000;
 if(!sheet.hidden||map!==town||(!albumRare.includes(weather)&&!pierMods.ripples?.scenic?.())||albumPrefs.day>=localDate(clock())||
    albumRows?.length===albumLimit||photoConcern())return;
 try{
  const row=photoCapture(true);
  if(row)show('溟月把'+row.card.sky+'拍进了海岛相册。',4500)
 }catch{
  albumDue=now+60000;show('这张照片没能保存。请检查本机的可用空间。')
 }
}
function photoVisible(){
 return albumRows.filter(r=>!albumStars||r.card?.star)
}
function photoPicture(row){
 if(!row.card)return '<span class="pbLost">这张照片破损了</span>';
 return '<span class="pbView"><canvas width="320" height="240" data-photo="'+row.key+'" aria-label="'+esc(row.card.place+' · '+row.card.sky)+'"></canvas><span>正在显影…</span></span>'
}
async function photoDevelop(canvas){
 const p=albumRows.find(r=>r.key===canvas.dataset.photo)?.card;
 if(!p)return;
 let bitmap;
 try{
  const bytes=Uint8Array.from(atob(p.jpg),ch=>ch.charCodeAt(0));
  bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
  if(!canvas.isConnected)return;
  if(bitmap.width!==320||bitmap.height!==240)throw Error('album dimensions');
  canvas.getContext('2d').drawImage(bitmap,0,0);
  canvas.dataset.ready='1';canvas.nextElementSibling.remove()
 }catch{
  if(canvas.isConnected)canvas.nextElementSibling.textContent='这张照片读不出来'
 }finally{bitmap?.close()}
}
function photoPage(body,message='',type='album'){
 const note=message?'<div role="status" class="pbNote">'+esc(message)+'</div>':'';
 const retry='<button hidden class="option" data-ui="living/retry" id="livingRetry">重新加载插画</button>';
 openPanel('海岛相册','<section class="pb">'+note+retry+body+'</section>',type);
 sheet.querySelectorAll('canvas[data-photo]').forEach(photoDevelop)
}
function photoPanel(message=''){
 albumFocus=null;albumPrefs=photoOptions();
 const back='<div class="pbRow">'+btn('ripples/photo','取景与风景随拍')+btn('living','回到她的生活')+'</div>';
 if(!photoLoad())return photoPage('<div class="pbRow">'+btn('photolife/list','再试一次','major')+back+'</div>','暂时读不到本机相册，请稍后再试。');
 const enabled=albumPrefs?.enabled,n=albumRows.length,stars=albumRows.filter(r=>r.card?.star).length;
 const rows=photoVisible(),snaps=rows.map(r=>{
  const p=r.card;
  return btn('photolife/open/'+r.key,photoPicture(r)+(p?
   '<b>'+(p.star?'<i>★</i> ':'')+esc(p.place)+'</b><small>'+localDate(p.stamp).slice(5).replace('-','.')+' · '+esc(p.sky)+'</small>':
   '<b>查看与清理</b>'),'pbPrint')
 }).join('');
 const tabs=btn('photolife/all','全部 '+n,albumStars?'option':'picked')+
  btn('photolife/stars','★ 珍藏 '+stars,albumStars?'picked':'option');
 const empty=albumStars?'点开一张照片，轻触「珍藏」，就能在这里找到它。':'站在喜欢的地方，等溟月停稳脚步，拍下你们的第一张照片吧。';
 photoPage('<div class="pbTitle">'+livingFigure('camera')+'<div><small>本机相册　'+n+' / '+albumLimit+' 张</small>'+
  '<b>'+(n===albumLimit?'相册满啦':'留下眼前的风景')+'</b>'+
  (n===albumLimit?'<span>删去一张后就能继续拍。</span>':btn('photolife/snap','拍下这一刻','major'))+'</div></div>'+
  '<div class="pbRow">'+tabs+'</div>'+
  (snaps?'<div class="pbGrid">'+snaps+'</div>':'<div class="pbBlank">'+empty+'</div>')+
  '<div class="pbAuto"><div><b>奇景随拍</b>'+(albumPrefs?btn('photolife/auto',enabled?'已开启':'已关闭',enabled?'option on':'option'):'')+'</div>'+
  '<span>'+(albumPrefs?'在户外遇见鲸歌极夜、黑潮风暴或赤雾蜃潮时，每天最多自动拍一张。':'暂时读不到随拍设置，已暂停自动拍摄。')+'</span></div>'+
  '<p>只存本机的游戏风景和角色，不拍对话和界面。最多 12 张，满后不会覆盖。</p>'+back,message)
}
function photoDetail(row,confirm=false,message=''){
 albumFocus={row,confirm};
 const p=row.card,rows=photoVisible(),i=rows.indexOf(row);
 const label=confirm?'删除这张照片？':'第 '+(i+1)+' / '+rows.length+' 张';
 const header='<div class="pbHead"><b>'+label+'</b>'+btn('photolife/list','回到相册')+'</div>';
 const card='<article class="pbCard">'+photoPicture(row)+(p?
  '<div><b>'+(p.star?'★ ':'')+esc(p.place)+'</b><span>'+esc(p.sky)+'</span></div>'+
  '<small>'+localDate(p.stamp)+'　'+timeLabel(p.stamp)+'　'+(p.auto?'奇景随拍':'手动拍摄')+'</small>'+
  '<div class="pbWords">'+livingFigure('check')+'<p>'+esc(p.line)+'</p></div>':'<p>没能读出这张照片。可以先保留它，或删除后腾出一个空位。</p>')+'</article>';
 const nav=rows.length>1?'<div class="pbRow">'+
  btn('photolife/open/'+rows[(i+rows.length-1)%rows.length].key,'上一张')+
  btn('photolife/open/'+rows[(i+1)%rows.length].key,'下一张')+'</div>':'';
 const controls=confirm?'<p>'+(p?.star?'这张照片已珍藏。':'')+'删除后无法恢复。</p><div class="pbRow">'+
  btn('photolife/open/'+row.key,'再想想')+btn('photolife/confirm/'+row.key,'确认删除','option pbRed')+'</div>':
  '<div class="pbRow">'+(p?btn('photolife/star/'+row.key,p.star?'★ 取消珍藏':'☆ 珍藏','major'):'')+
  btn('photolife/drop/'+row.key,'删除')+'</div>'+nav;
 photoPage(header+card+controls+(p&&!confirm&&pierMods.capsule?.fromPhoto?.(row)||''),message,confirm?'photodrop':'photodetail')
}
function photoAction(k,t){
 if(k==='all'||k==='stars')albumStars=k==='stars';
 if(k==='auto'){
  const p=photoOptions();
  if(!p)return photoPanel('随拍设置暂时读不到。');
  try{photoWriteSlot(albumLimit,{enabled:!p.enabled,day:p.day})}
  catch{return photoPanel('随拍设置没能保存，请稍后再试。')}
  albumDue=now+3000;return photoPanel()
 }
 if(k==='snap'){
  if(albumShot)return;
  if(!photoLoad())return photoPanel();
  if(albumRows.length>=albumLimit)return photoPanel('相册已满，旧照片都会保留。');
  const problem=photoConcern();
  if(problem)return photoPanel(problem);
  if(!showLivingPose('camera',1600))return photoPanel('等溟月忙完再拍吧。');
  albumShot={at:now,stamp:clock(),map,x:hero.x,y:hero.y};closePanel();return
 }
 const row=albumRows?.find(r=>r.key===t);
 if(!row||!photoVisible().includes(row))return photoPanel();
 if(k==='open')return photoDetail(row);
 if(albumFocus?.row!==row||sheet.hidden)return;
 if(k==='drop')return photoDetail(row,true);
 const drop=k==='confirm'&&albumFocus.confirm&&sheet.dataset.open==='photodrop';
 if(!drop&&(k!=='star'||!row.card||albumFocus.confirm))return;
 try{
  if(photoReadSlot(row.slot)!==row.source)return photoPanel('相册有了变化，请重新选一张。');
  const card=drop?null:{...row.card,star:!row.card.star};
  photoWriteSlot(row.slot,card);
  if(drop)return photoPanel('已经删除这张照片。');
  row.card=card;row.source=JSON.stringify(card);
  if(albumStars&&!card.star)return photoPanel('照片还在「全部」里。');
  return photoDetail(row)
 }catch{return photoDetail(row,false,'暂时没能保存更改，请稍后重试。')}
}

