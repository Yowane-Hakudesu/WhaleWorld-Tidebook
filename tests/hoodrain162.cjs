'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const fixture=require('./baytest.cjs'),out=process.env.WHALE_BAY_SHOTS;
const emit=async(ev,name)=>{if(!out)return;const src=await ev("board.toDataURL('image/png')");fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(src.slice(src.indexOf(',')+1),'base64'))};
const setup=async ev=>ev(async()=>{
 $('boarding')?.remove();cancel();dispatch('sky/2');closePanel();step(3);
 window.stage=(w,h)=>{const tile=document.createElement('canvas');tile.width=w;tile.height=h;return tile.getContext('2d',{willReadFrequently:true})};
 window.grid=(x,y,w,h,title,stamp='')=>{
  const top=62,c=stage(x*w,y*h+top);window.board=c.canvas;
  c.fillStyle='#0e364c';c.fillRect(0,0,x*w,y*h+top);c.fillStyle='#fff6de';c.font='bold 23px "Microsoft YaHei"';c.fillText(title,22,40);
  c.textAlign='right';c.font='16px "Microsoft YaHei"';c.fillStyle='#bdebe2';c.fillText(stamp,x*w-22,39);c.textAlign='left';
  return (i,label,draw,sub='')=>{
   const a=(i%x)*w,b=Math.floor(i/x)*h+top;
   c.save();c.translate(a+2,b+2);const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#b7d9e6');bg.addColorStop(1,'#f1fbe9');c.fillStyle=bg;c.fillRect(0,0,w-4,h-4);
   c.beginPath();c.rect(0,0,w-4,h-4);c.clip();draw(c,w/2,h-(sub?67:38),w,h);
   c.textAlign='center';c.font='bold 18px "Microsoft YaHei"';c.fillStyle='#143b54';c.fillText(label,w/2,h-(sub?38:14));
   c.font='15px "Microsoft YaHei"';if(sub)c.fillText(sub,w/2,h-13);c.restore()
  }
 };
 window.alpha=(c,t=96)=>{
  const {width:w,height:h}=c.canvas,s=c.getImageData(0,0,w,h).data;
  const mask=new Uint8Array(w*h),left=new Int16Array(h).fill(w),right=new Int16Array(h).fill(-1);
  let x0=w,x1=-1,y0=h,y1=-1,n=0;
  for(let i=0;i<w*h;i++)if(s[i*4+3]>=t){
   const x=i%w,y=Math.floor(i/w);mask[i]=1;n++;left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  return {w,h,x0,x1,y0,y1,left,right,n,mask}
 };
 await Promise.all([art('mini'),guestAtlas('raincanopy'),guestAtlas('rainwalk'),guestAtlas('rainpass'),guestAtlas('rainstill'),guestAtlas('rainother'),guestAtlas('roadsteps'),art('raincoat'),blinkArt].map(i=>i.decode()))
});
async function hoods(ev){
 const field=await ev(async()=>{
  await Promise.all([...livingBooks.map(([k])=>livingImage(k)),...new Set(Object.values(coatBooks).map(k=>art(k))),blinkArt,art('raincoat'),art('mini'),art('bedwear')].map(i=>i.decode()));
  const c=stage(160,100),before=c.drawImage.bind(c),orig=ctx;let fields=0,poles=0,cases=0;
  c.drawImage=(img,...a)=>{
   if(img.src&&/rain(?:walk|still|pass|other|canopy)\.png$/.test(img.src))poles++;
   before(img,...a)
  };
  const wet=k=>{dispatch('sky/'+k);closePanel();step(2)};
  S.isle.closet='auto';
  for(const k of ['2','4','7','0']){
   wet(k);
   if(k==='0'){
    check(dressIndex()!==1,'auto rainwear stuck after clearing');
    S.isle.closet='1'
   }
   check(dressIndex()===1,'auto coat '+k);
   for(const id of ['me',...residentKeys]){
    const o=places[id];
    if(id!=='me'&&(o.indoors||k==='0'))continue;
    if(id!=='me')check(townCostumes.mode(id)==='rain','rain mode '+id);
    cases++;
    const om=o?.walk,phase=hero.step,was=walking,pref=prefs.model;
    try{
     ctx=c;
     for(const style of ['hd','pixel'])for(const face of ['front','left','right','back'])for(let i=-1;i<4;i++){
      prefs.model=style;
      if(id==='me'){walking=i>=0;hero.step=Math.max(0,i)+.1}
      else o.walk=i<0?null:{t:(i+.1)/4};
      c.clearRect(0,0,160,100);
      actor(80,76,id,face);
      const b=alpha(c);
      check(b.n>100&&b.x0>1&&b.x1<158&&b.y0>1&&b.y1<98,'actor missing '+[id,style,face,i]);
      fields++
     }
    }finally{
     ctx=orig;if(id!=='me')o.walk=om;
     prefs.model=pref;hero.step=phase;walking=was
    }
   }
  }
  check(poles===0&&cases>=7,'actors in rain');
  return {cases,fields,poles}
 });
 console.log('field',JSON.stringify(field));
 const wardrobe=await ev(()=>{
  const add=grid(4,4,228,200,'溟月 · 柠檬雨衣','换装和行走');
  for(let n=0;n<16;n++){
   now=2420+n*133;
   add(n,'雨衣 '+(n+1),(c,x,y)=>renderOutfit({key:'raincoat',n,h:138,flip:false,lift:0,style:'desk'},x-8,y,c))
  }
  return spriteRects.raincoat.length
 });
 assert.equal(wardrobe,16);await emit(ev,'rain-hero');
 const life=await ev(()=>{
  const rows=Math.ceil(livingScenes.length/6),add=grid(6,rows,190,175,'溟月 · 雨衣生活动作',livingScenes.length+' 个姿势');
  for(const [n,row] of livingScenes.entries()){
   now=2410+n*133;
   add(n,row.label,(c,x,y)=>check(livingSprite(c,row.name,1,x-9,y,114),'living coat '+row.name))
  }
  return livingScenes.length
 });
 assert(life>=52);await emit(ev,'rain-life');
 const residents=await ev(()=>{
  const add=grid(12,residentKeys.length,116,149,'街坊 · 雨衣动作','8 人 · 每人 12 个姿势');
  let count=0;
  for(const id of residentKeys)for(let n=20;n<32;n++){
   add(count++,people[id][0]+' '+(n-19),(c,x,y)=>check(townCostumes.frame(c,id,n,x,y,88),'resident coat '+id+' '+n))
  }
  return count
 });
 assert.equal(residents,96);await emit(ev,'rain-hoods');
 console.log('PASS '+field.fields+' HD + pixel field views, '+wardrobe+' rainwear, '+life+' daily, '+residents+' resident poses')
}
fixture(async({ev})=>{await setup(ev);await hoods(ev)}).catch(e=>{console.error(e);process.exitCode=1});
