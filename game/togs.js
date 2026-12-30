// Each resident owns a complete production sheet. Use a head axis rather
// than either shoe as the anchor so opposing steps don't shift sideways.
const townCostumes=(()=>{
 'use strict';
 const names=['当班','迎面走','背影','走远','迈步','收步','换步','招手','盛装','赴约','背影','走远','迈步','收步','换步','招手','打哈欠','困倦','抱枕','侧睡','听雨','向前走','迎面换步','挥手','迈步','收步','换步','停步','雨中背影','走远','走远换步','接雨滴'];
 const coatDyes={momo:'#73cabc',lulu:'#ee847d',shio:'#5467a7',rin:'#c69aca',yuki:'#f2bf54',nana:'#9665b2',bubble:'#87cff4',sora:'#328699'};
 const colors={rain:'#f7b63d',feast:'#f18d7d',sleep:'#c9b7dc',work:'#4c9fa0'};
 const outfits={work:'工作装',rain:'雨衣',sleep:'家居服',feast:'庆典装'};
 const mode=id=>pierMods.circle?.outfit?.(id)||'';
 function picture(id,n=0){
  const img=art(n>=20?coatBooks[id]:'togs'+id);
  if(!img.dataset.watch){
   img.dataset.watch='yes';
   for(const event of ['load','error'])img.addEventListener(event,refresh)
  }
  return img
 }
 function size(n){return n===19?.61:n===18?.86:1}
 function frame(c,id,n,x,y,h,flip=false){
  const f=togsFrames[id]?.[n];if(!f)return false;
  const img=picture(id,n);if(!img.naturalWidth)return false;
  const [sx,sy,w,k,axis]=f,ratio=h*size(n)/k;
  c.save();c.translate(x,y);c.scale(flip?-ratio:ratio,ratio);c.imageSmoothingEnabled=true;
  c.drawImage(img,sx,sy,w,k,-axis,-k,w,k);c.restore();return true
 }
 function pick(id,face,dress,inside=false){
  const o=places[id],side=face==='left'||face==='right',back=face==='back';
  const t=o.walk?.t??0,step=Math.floor(t*4)%4;
  if(dress==='sleep')return inside&&neighborStatus(id)==='睡觉'?19:o.walk?17:inside?18:16;
  if(dress==='rain'){
   if(o.walk)return side?[24,25,26,25][step]:back?[29,28,30,28][step]:[21,20,22,20][step];
   if(dayScene?.kind==='rain'&&dayScene.id===id)return 31;
   if(o.greetUntil>now)return 23;
   return side?27:back?28:20
  }
  const n=dress==='work'?0:8;
  if(o.walk)return n+(side?[4,5,6,5][step]:back?2+step%2:step%2);
  if(o.greetUntil>now||now<reactionUntil[id]&&S.moods[id]===1)return n+7;
  return n+(side?5:back?2:0)
 }
 function actorIn(c,id,x,y,face,inside=false){
  if(id==='me'||!togsFrames[id]||prefs.model!=='hd')return false;
  const dress=mode(id);
  if(!dress)return false;
  const n=pick(id,face,dress,inside);
  const h=costumes[id][2];
  if(!picture(id,n).naturalWidth)return false;
  c.save();c.fillStyle='#20394a48';c.beginPath();c.ellipse(x,y,n===19?16:10,2,0,0,2*Math.PI);c.fill();c.restore();
  const bob=places[id].walk?Math.sin(Math.PI*places[id].walk.t)**2:0;
  const turn=n===31?(['shio','rin'].includes(id)?hero.x<places[id].cx:hero.x>places[id].cx):face==='right';
  return frame(c,id,n,x,y+.4-bob,h,turn)
 }
 function pixel(id,side,back){
  if(!togsFrames[id])return;
  const look=mode(id),paint=look==='rain'?coatDyes[id]:colors[look];if(!paint)return;
  const edge=design[id][3];
  for(let j=0;j<8;j++){
   const w=side?3+Math.floor(j/4):4+Math.floor(j/4);
   p(-w-1,-16+j,w*2+2,1,edge);p(-w,-16+j,w*2,1,paint)
  }
  if(look==='work'){p(-4,-13,8,4,'#ffedcf');p(-2,-16,4,5,'#ffedcf');p(-1,-12,2,2,edge)}
  if(look==='feast'){p(-5,-14,10,3,'#ffdc7c');p(back?-3:-5,-15,5,4,'#bc485c')}
  if(look==='sleep'){for(let j=-3;j<=3;j+=3)p(j,-16,1,7,'#f4edfc')}
  if(look==='rain'){
   // A hood outline and cuffs. The hood is the only rain gear.
   const hood=coatDyes[id];
   if(back)oval(0,-25,10,9,hood);
   else{
    p(-8,-34,16,3,hood);p(-5,-36,10,2,hood);
    p(-10,-31,3,5,hood);p(7,-31,3,6,hood);p(-8,-32,15,1,cream)
   }
   p(-5,-16,10,2,cream);p(-1,-16,2,6,hood);p(-5,-9,10,1,cream)
  }
 }
 function refresh(){
  if(sheet.hidden||sheet.dataset.open!=='togs')return;
  for(const el of sheet.querySelectorAll('[data-togs]')){
   const id=el.dataset.togs,n=+el.dataset.slot,large=el.width===480;
   const c=el.getContext('2d'),height=large?280:136;
   const bottom=large?314:155;
   c.clearRect(0,0,el.width,el.height);
   const ready=frame(c,id,n,el.width/2,bottom,height,el.dataset.flip==='1');
   el.dataset.state=ready?'ready':'loading';
   if(!ready){
    const img=picture(id,n),failed=img.complete&&!img.naturalWidth;
    c.font='21px sans-serif';c.fillStyle='#215769';c.textAlign='center';
    c.fillText(failed?'点按重试':'加载中…',el.width/2,el.height*.6)
   }
  }
 }
 function gallery(id=residentKeys[0],n,flip){
  if(!Object.hasOwn(togsFrames,id))return;
  for(const i of [0,20]){
   const img=picture(id,i);if(img.complete&&!img.naturalWidth)img.src=(i?coatBooks[id]:'togs'+id)+'.png'
  }
  const base='togs/'+id;
  const canvas=(i,big)=>'<canvas width="'+(big?480:190)+'" height="'+(big?344:160)+'" data-togs="'+id+'" data-slot="'+i+'" data-flip="'+(flip==='flip'?1:0)+'" aria-label="'+names[i]+'"></canvas>';
  if(n!=null&&Number.isInteger(+n)&&names[+n]){
   const a=+n,prefix=base+'/'+n;
   openPanel(boardName(id)+' · '+names[a],'<section class="togsStage">'+canvas(a,true)+'</section><div class="row">'+
    btn(base+'/'+(a+names.length-1)%names.length,'上一张')+btn(prefix+(flip==='flip'?'':'/flip'),'转个身','major')+btn(base+'/'+(a+1)%names.length,'下一张')+'</div><div class="row">'+btn(base,'回到衣帽间')+btn(prefix,'重载图片')+'</div>','togs')
  }else{
   const nav=residentKeys.map(k=>btn('togs/'+k,boardName(k),k===id?'picked':'option')).join('');
   const cards=['工作装','庆典装','家居服','连帽雨衣'].map((label,j)=>{
    const first=[0,8,16,20][j];
    return '<h3>'+label+'</h3><div class="togsTiles">'+names.slice(first,first+[8,8,4,12][j]).map((name,k)=>'<button data-ui="'+base+'/'+(k+first)+'">'+canvas(k+first,false)+name+'</button>').join('')+'</div>'
   }).join('');
   openPanel('街坊的衣帽间','<div class="togsNav">'+nav+'</div><div class="pierBand"><b>'+boardName(id)+' · '+(outfits[mode(id)]||'日常装')+'</b><span>随行程自动更换</span></div>'+
    '<div class="row">'+btn('circle/person/'+id,'街坊近况')+btn('people','居民册')+'</div>'+cards,'togs')
  }
  refresh()
 }
 registerPier('togs',{action:gallery});
 return {actorIn,mode,pixel,frame,pick}
})();
