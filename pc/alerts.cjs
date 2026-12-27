// Only local game events are eligible. Never copy chat or diary content.
module.exports=()=>{
 const titles={help:'溟月需要帮忙',visitor:'鲸鱼小屋 · 有人敲门',rare:'灯塔观测站',thought:'溟月的心事',safe:'街坊来信'};
 const faces={help:'tear',safe:'joy',rare:'surprise',visitor:'hello',thought:'hello'};
 const times=new Map();let social=0;
 return (kind,line,t)=>{
  if(!Object.hasOwn(titles,kind)||typeof line!=='string'||!line.trim())return null;
  const urgent=kind==='help'||kind==='safe';
  const key=kind+'|'+line;
  if((times.get(key)||0)>t||!urgent&&t<social)return null;
  for(const [k,end] of times)if(t>=end)times.delete(k);
  times.set(key,t+(urgent?120000:1800000));social=t+120000;
  const face=kind==='thought'&&line.includes('静一静')?'tear':faces[kind];
  return {title:titles[kind],content:line.slice(0,100),face}
 }
}
