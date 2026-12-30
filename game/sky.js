// Sky windows use wall time. A trial changes only the current session.
const skies=[
 ['晴','日光在海面碎成金点，屋檐下的风铃在响。','#f8c258'],
 ['薄雾','海上浮起浅青色的雾，沿着石板路找灯塔。','#9acbd3'],
 ['细雨','看看脚边的小圆圈，和街坊一起接雨滴。','#519cbf'],
 ['大风','风从码头吹来，快去收好缆绳和木箱。','#459f9a'],
 ['雷雨','留心远处的闪电。街坊们在屋檐下等雨停。','#5663a2'],
 ['大雾','近处的路仍看得清，远处有一团柔白的塔灯。','#899cae'],
 ['鲸歌极夜','夜里的海面漂浮着星光，去灯塔听听鲸歌。','#5046a4'],
 ['黑潮风暴','逆向的暗潮卷着白浪，灯塔的光束扫过海湾。','#243b63'],
 ['赤雾蜃潮','望向海面，红雾里有时会掠过巨鲸的影子。','#c16688']
];
let skyTrial=-1,skyUntil=0,skyMemo='',skyPause=0;
const reducedSky=matchMedia('(prefers-reduced-motion: reduce)');
function skyDark(){return weather==='鲸歌极夜'||(night&&prefs.night&&!(skyTrial>=0&&weather==='晴'))}
function naturalSky(t=clock()){
 const slot=Math.floor(t/600000),h=new Date(t).getHours(),r=seed(slot,73,31);
 if((h>=21||h<5)&&r<.115)return 6;
 if(r>.973)return 7;
 if((h>=16&&h<21||h>=5&&h<9)&&r>.85)return 8;
 // Keep successive wind and thunder windows for the dock task.
 return [[0,2,1,3,4,0],[1,0,0,2,5,3],[0,3,4,2,1,0],[5,1,2,0,3,0]][h%4][slot%6]
}
function seaWeather(){
 if(skyTrial>=0&&clock()>=skyUntil)skyTrial=-1;
 return skies[skyTrial<0?naturalSky():skyTrial][0]
}
const wetSky=(v=weather)=>['细雨','雷雨','黑潮风暴','小雨','暴雨'].includes(v);
const stormSky=(v=weather)=>['雷雨','黑潮风暴','暴雨'].includes(v);
const mistSky=(v=weather)=>['薄雾','大雾','海雾'].includes(v);
// Tiny forecast stamps stay legible even in the narrow phone sheet.
function skyStamp(i){
 const cloud='<path fill="#f1fcff" d="M13 17v-5h5V8h6V5h10v4h6v4h5v4z"/>';
 const art=[
  '<circle cx="30" cy="14" r="9" fill="#fff8b1"/><path d="M11 14h6m26 0h6M30 1v2M16 4l4 3m20 0 4-3" stroke="#fffccc" stroke-width="2"/>',
  '<circle cx="40" cy="11" r="7" fill="#ffefc0"/><path stroke="#e7fffe" stroke-width="3" d="M4 11h24M14 16h40M4 21h31"/>',
  cloud+'<path d="M17 19l-2 5m10-5-2 5m10-5-2 5m10-5-2 5" stroke="#cef9ff" stroke-width="2"/>',
  '<path d="M6 10h23q6-6 0-6M13 15h31q7-3 3-7M7 20h25q6 0 4 4" fill="none" stroke="#e2fbec" stroke-width="3"/>',
  cloud+'<path fill="#ffdd69" d="M28 11h9l-7 7h6L23 30l4-9h-5z"/>',
  '<path fill="#325469" d="M27 9h6l2 17H25zM24 8l6-5 6 5z"/><path stroke="#fff7b7" stroke-width="3" d="M28 11h4"/><path stroke="#d4ebf0" stroke-width="4" d="M0 14h24m-9 5h45M4 24h39"/>',
  '<path fill="#7dffd4" d="M0 2l15 10 13-7 17 7 15-8v8L45 18 29 11 15 19 0 9z"/><path fill="#fffbdc" d="M15 4h3v3h-3zm21 16h3v3h-3zM49 2h3v3h-3z"/>',
  '<path fill="#5596aa" d="M0 24Q24 0 39 19Q25 12 28 23L60 19V34H0z"/><path fill="#fff6c0" d="M41 6L0 20l41-9z"/><path stroke="#dae6ff" stroke-width="4" d="M44 5v20"/>',
  '<circle cx="29" cy="13" r="10" fill="#ffbea2"/><path fill="#77376a" d="M8 14q6 0 9 4 24-15 32 0-15 8-32 2l-4 2z"/><path stroke="#ffddd4" d="M18 23h35M5 10h15"/>'
 ][i];
 return '<svg viewBox="0 0 60 32" aria-hidden="true"><rect width="60" height="32" fill="'+skies[i][2]+'"/>'+art+'<path fill="#174e70" opacity=".75" d="M0 24h60v8H0z"/><path stroke="#bbf5fb" stroke-width="1.5" d="M6 27h10m6 2h13m6-3h14"/></svg>'
}
function skyBook(){
 const v=seaWeather();
 openPanel('天气手账',(pierMods.skies?.link?.()||'')+'<div class="skyLead"><b>'+v+' · '+(skyTrial<0?'自然天气':'体验中')+'</b><p>'+skies.find(k=>k[0]===v)[1]+'</p></div><h3>小镇天气</h3><div class="skyList">'+skies.map(([name],i)=>(i===6?'</div><h3>海上奇景</h3><div class="skyList">':'')+'<button data-ui="sky/'+i+'" class="option '+(name===v?'picked':'')+'">'+skyStamp(i)+name+'</button>').join('')+'</div><p class="paper">点选后体验 10 分钟。出门看天气，海边与灯塔视野最好。</p><div class="row">'+btn('sky/auto','恢复自然','major')+btn('days','小镇日历')+btn('shoals/repair','风暴善后')+btn('sky/flash',prefs.softSky?'柔光已开':'减弱闪电')+'</div>','sky')
}
function trySky(k){
 if(!k)return skyBook();
 if(k==='flash'){prefs.softSky=!prefs.softSky;save();return skyBook()}
 skyTrial=k==='auto'?-1:Number(k);
 if(!skies[skyTrial])skyTrial=-1;
 skyUntil=clock()+600000;closePanel();refreshHud();
 show(weather+' · '+(map===town?skies.find(v=>v[0]===weather)[1]:'走出房间看看吧。'),4200)
}
function listenToSky(){
 if(skyMemo!==weather){skyMemo=weather;skyPause=0}
 if(!auto||!sheet.hidden||map!==town||resting||S.swim||condition||meeting||thinking||waitingResult||outing||rushGoal||dayScene||dayRoute||S.danger||S.energy<18||fullness()<20||now<skyPause)return false;
 const shore=surroundings()==='shore'||Math.hypot(hero.x-places.tower.gx,hero.y-places.tower.gy)<6;
 const line=weather==='鲸歌极夜'?'嘘，海在唱低低的长音……':weather==='赤雾蜃潮'?'雾里那道影子，我好像梦见过。':weather==='细雨'?'雨点和海浪，正好一问一答。':'';
 const storm=stormSky();
 if(!storm&&(!line||!shore))return false;
 skyPause=now+128000;
 if(storm){
  const towerNear=shore&&Math.hypot(hero.x-places.tower.gx,hero.y-places.tower.gy)<9;
  speak('me',towerNear?'跟着那束光，去灯塔里等雨停吧。':S.mood<42?'今天想躲回小屋，安静一会儿。':'雨大了，先回小屋躲一躲。',4600);
  go(towerNear?'tower':'home',true)
 }else{
  hero.face='back';playPose('listen',7600);speak('me',line,5600);stopAt=now+9400;daydream.nextPose=stopAt;
 }
 return true
}
// Keep the original collision reservations, conversations, rescue and home
// schedules in charge. Weather only supplies a destination for idle walks.
function seekEaves(o){
 if(!wetSky()){if(o.eave){o.eave=null;o.aidHome=true}return false}
 if(o.commute||o.seek||o.greetUntil>now||o.topple||o.aidHome||meeting?.id===o.id)return false;
 if(!o.eave){
  const roofs=town.things.filter(a=>maps[a.id]&&a.type!=='npc'&&Number.isFinite(a.gx));
  const cost=a=>Math.hypot(o.x-a.gx,o.y-a.gy);
  o.eave=roofs.sort((a,b)=>cost(a)-cost(b))[0]
 }
 const roof=o.eave;if(!roof)return false;
 const d=(x,y)=>Math.hypot(x-roof.gx,y-roof.gy);
 if(d(o.x,o.y)<2.2){o.nextWalk=now+2800;return true}
 const step=around(town,o.x,o.y).filter(([x,y])=>!reserved.has(y*W+x)&&talkTile(o,x,y)&&d(x,y)<d(o.x,o.y)&&!path.some(([a,b])=>a===x&&b===y)&&Math.hypot(hero.x-x,hero.y-y)>1.6&&!walkers.some(q=>q!==o&&q.gx===x&&q.gy===y)).sort(([a,b],[x,y])=>d(a,b)-d(x,y))[0];
 if(!step)return false;
 const [x,y]=step;[o.gx,o.gy]=talkTile(o,x,y);o.face=x>o.x?'right':x<o.x?'left':y>o.y?'front':'back';
 o.walk={x,y,t:0,weather:true};cell(town,x,y).solid=true;return true
}
// One composite stroke for all visible rings, independent of tile count.
let waterDark,waterRain,waterStorm,ripples;
function beginWaterEffects(){
 const dusk=pierMods.skies?.beam?.();
 waterDark=dusk===undefined?skyDark():dusk>.55;waterRain=wetSky();waterStorm=stormSky();
 ripples=waterRain?new Path2D():null
}
function endWaterEffects(){
 if(!ripples)return;
 ctx.strokeStyle='#c5f4ffc0';ctx.lineWidth=.8;ctx.stroke(ripples);ripples=null
}
function skyWater(i,j,r,k){
 const x=i*T,y=j*V,phase=(now/1300+r*17)%1;
 if(weather==='晴'&&k>.72&&!waterDark){
  p(x+6,y+7,7,1,'#fff3bf');if(k>.98)patch(x+9,y+7,'#fffbd5')
 }else if(waterStorm||weather==='大风'){
  const tide=weather==='黑潮风暴';
  if(waterStorm)p(x,y,T,V,tide?'#071943bd':'#1a417365');
  const u=(now/(tide?-83:112)+y*.3)*.27;
  for(let a=0;a<T;a+=3){
   let q=Math.sin(u+(x+a)*.25)+.32*Math.cos(j*9+u*2+(x+a)*.11);
   if(q>.36)p(x+a,y+7-Math.round(q*3),3,q>1.1?2:1,q>.9?'#daf6f3':'#b3edf0a2')
  }
 }else if(weather==='鲸歌极夜'){
  p(x,y,T,V,'#122351ba');
  if(k>0){p(x+4,y+6,5,1,'#4793ba');p(x+7,y+5,1,2,'#88ffe8');if(k>.8)patch(x+7,y+5,'#b1feda')}
 }else if(!waterRain&&weather!=='晴'){
  p(x,y,T,V,weather==='赤雾蜃潮'?'#ed80a055':'#c3dbe44a')
 }
 if(ripples&&phase<.58&&r<.62){
  ripples.moveTo(x+10+phase*9,y+6);ripples.ellipse(x+9,y+6,1+phase*9,.5+phase*4,0,0,Math.PI*2)
 }
}
const glows=new Map();
function lightPool(x,y,r,c){
 let tile=glows.get(c);
 if(!tile){
  tile=document.createElement('canvas');tile.width=tile.height=160;
  const b=tile.getContext('2d'),g=b.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,c);g.addColorStop(1,/^#[\da-f]{6,8}$/i.test(c)?c.slice(0,7)+'00':'transparent');b.fillStyle=g;b.fillRect(0,0,160,160);
  glows.set(c,tile)
 }
 ctx.drawImage(tile,x-r,y-r,2*r,2*r)
}
function skyProp(o,x,y){
 if(!weather||map!==town)return;
 const a=o.type,u=now/510+x;
 if(a==='home'||a==='shop'){
  if(wetSky()){
   for(let i=-3;i<=3;i++){
    const t=(now/720+i*1.72+12)%1;
    p(x+i*11,y-32+Math.floor(t*t*33),1,2,'#aff4ff');if(t>.92)p(x+i*11-2,y,5,1,white)
   }
  }
  const lean=Math.sin(u)*(weather==='大风'?4:1);
  p(x-32,y-33,1,5,wood);oval(x-32,y-28,3,2,'#88ecea');p(x-33+lean*.4,y-26,2,6,'#ef9169');
  if(a==='home'){
   for(let j=0;j<3;j++){
    const a=x+10+j*8,b=y-31+(j===1?2:0);p(a-1,b-1,9,1,brown);
    for(let l=0;l<8;l++)p(a+lean*l/7,b+l,6,1,['#fff3ce','#8ad2dc','#ffe4e5'][j])
   }
  }
 }
 if(a==='tower'){
  const h=y-77;
  const ray=stormSky()||mistSky()?1:(pierMods.skies?.beam?.()??(skyDark()?1:0));
  if(ray>.005){
   ctx.save();ctx.globalAlpha*=ray;
   ctx.save();ctx.translate(x,h);ctx.rotate(Math.sin(now/2140)*.58+.32);
   const g=ctx.createLinearGradient(0,0,195,0);
   g.addColorStop(0,'#fffdddcb');g.addColorStop(1,'#edfbff00');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(195,-41);ctx.lineTo(195,41);ctx.lineTo(0,5);ctx.fill();ctx.restore();
   lightPool(x,h,39,'#fffde3d9');ctx.restore()
  }
  for(let n=0;n<16;n++)p(x+n,y-105+Math.sin(n*.43-now/155)*n*.14,1,6-n*.22,'#ee7158')
 }
 if(a==='shell'&&(mistSky()||weather==='鲸歌极夜'))lightPool(x,y-5,13+4*Math.sin(now/690),'#fff3c5a0')
}
const curtains=[];
function skyLights(w,h){
 // Stepped curtains of light, reflected pinpricks and falling notes.
 for(let j=0;j<3;j++){
  const a=now/3100+j*3;
  if(!curtains[j]){
   const strip=curtains[j]=document.createElement('canvas');
   strip.width=3;strip.height=96;
   const c=strip.getContext('2d'),g=c.createLinearGradient(0,0,0,96);
   g.addColorStop(0,'#5880db00');g.addColorStop(.84,['#a88dff69','#48e8fc55','#58ffd789'][j]);g.addColorStop(1,'#baffec00');
   c.fillStyle=g;c.fillRect(0,0,3,96)
  }
  for(let x=0;x<w;x+=3){
   const k=Math.cos(a+x*.021),y=h*(.14+j*.054+.061*k+.028*Math.sin(a*1.23+x*.043));
   const len=Math.round(50+k*12);
   ctx.drawImage(curtains[j],x,Math.floor(y)-len+5,3,len)
  }
 }
 for(let i=0;i<62;i++){
  const x=seed(i,60)*w+Math.cos(now/1400+i)*5,y=(now/105+i*47)%h;
  ctx.globalAlpha=.48+.42*Math.sin(i+now/700);
  if(i%9===0){oval(x,y,2,1,'#98fff5');p(x+1,y-6,1,6,white);p(x+2,y-6,2,1,white)}
  else if(i%4) p(x,y,1.2,1.2,white);else patch(x,y,'#a8fef9')
 }
 ctx.globalAlpha=1
}
function skyMist(w,h,z,red){
 const heavy=weather==='大雾',t=now/1000;
 const x=clamp(ox+(hero.x+.5)*T*z,w*.22,w*.78),y=clamp(oy+(hero.y+.84)*V*z-18*z,h*.25,h*.75);
 const r=Math.max(Math.min(w,h)*.26,38*z);
 const fog=ctx.createRadialGradient(x,y,r*.68,x,y,Math.max(r*1.3,Math.hypot(w,h)*.55));
 fog.addColorStop(0,'#d4edff00');fog.addColorStop(.6,red?'#f29cb652':heavy?'#bed1d973':'#cbdde51f');
 fog.addColorStop(1,red?'#cb8dbcaa':heavy?'#b8cfdcc0':'#d7ebf041');
 ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
 for(let j=0;j<9;j++){
  ctx.save();ctx.translate((t*8+j*139)%(w+300)-150,h*seed(j,7)+Math.sin(j+t*.4)*7);ctx.scale(1,.16);
  lightPool(0,0,150,red?'#ff919d5d':heavy?'#d2e4ed55':'#e3f6ff26');ctx.restore()
 }
 if(!red)return;
 const f=(t%19)/19;
 if(f>.45)return;
 ctx.save();ctx.globalAlpha=.47*Math.sin(Math.PI*f/.45);
 ctx.translate(w*(.15+f*1.5),h*.27+Math.sin(10*f)*8);ctx.scale(Math.min(1.7,w/260),Math.min(1.7,w/260));
 for(const [a,b,color] of [[5,-4,'#ffcfad'],[0,0,'#793d76']]){
  ctx.save();ctx.translate(a,b);ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(44,-5);ctx.bezierCurveTo(32,-26,-8,-18,-39,-5);ctx.quadraticCurveTo(-52,-6,-66,-23);
  ctx.quadraticCurveTo(-70,-38,-87,-33);ctx.lineTo(-70,-20);ctx.quadraticCurveTo(-83,-20,-89,-8);
  ctx.quadraticCurveTo(-70,-9,-65,-16);ctx.bezierCurveTo(-36,19,-21,10,8,16);
  ctx.lineTo(-7,26);ctx.quadraticCurveTo(12,26,21,15);ctx.quadraticCurveTo(51,10,44,-5);ctx.fill();ctx.restore()
 }
 ctx.restore()
}
// Render the translucent sky in logical pixels. World sprites retain their
// native resolution. The slow-moving aurora curtain is reused between updates.
const polarLayer=document.createElement('canvas');
let polarAt=-Infinity;
function drawPolar(w,h){
 if(polarLayer.width!==w||polarLayer.height!==h||now-polarAt>=32){
  const target=ctx;
  if(polarLayer.width!==w||polarLayer.height!==h){polarLayer.width=w;polarLayer.height=h}
  try{
   ctx=polarLayer.getContext('2d');ctx.clearRect(0,0,w,h);skyLights(w,h);polarAt=now
  }finally{ctx=target}
 }
 ctx.drawImage(polarLayer,0,0)
}
function skyOverlay(w,h,z){
 const v=weather,storm=stormSky(),black=v==='黑潮风暴',wind=storm||v==='大风',rain=wetSky();
 ctx.save();ctx.setTransform(density,0,0,density,0,0);
 if(v==='晴'){
  const day=1-(pierMods.skies?.beam?.()??(skyDark()?1:0));
  if(day>.005){ctx.save();ctx.globalAlpha*=day;p(0,0,w,h,'#ffdf710c');ctx.restore()}
 }
 if(v==='鲸歌极夜'){p(0,0,w,h,'#21174e44');drawPolar(w,h)}
 if(mistSky()||v==='赤雾蜃潮')skyMist(w,h,z,v==='赤雾蜃潮');
 if(wind)for(let j=0;j<4;j++){
  ctx.save();ctx.translate((now/19+j*199)%(w+450)-225,h*seed(j,8));ctx.scale(1,.47);
  lightPool(0,0,193,'#0b25412e');ctx.restore()
 }
 if(rain)p(0,0,w,h,black?'#06133673':storm?'#182e574d':'#31587526');
 if(black){
  const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);g.addColorStop(.47,'#00081400');g.addColorStop(1,'#03091e90');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 if(storm&&!prefs.softSky&&!reducedSky.matches){
  const m=now%17800;
  if(m>4900&&m<5290){
   ctx.globalAlpha=1-(m-4900)/390;p(0,0,w,h,'#d6ecff35');
   const x=w*(.16+seed(Math.floor(now/17800),5)*.7);
   ctx.strokeStyle='#edfaffcc';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,0);
   for(let j=1;j<=7;j++)ctx.lineTo(x-j*3+seed(j,2)*14,j*h*.032);
   ctx.stroke();ctx.globalAlpha=1
  }
 }
 const count=clamp(Math.round(w*h/1200),30,220);
 if(rain){
  ctx.strokeStyle=black?'#c8e8ff75':'#ebfcff80';ctx.lineWidth=storm?.85:.62;ctx.beginPath();
  for(let j=0;j<count*(storm?1.85:.72);j++){
   const t=now*(.73+seed(j,1)*.57),y=(t*(storm?.29:.16)+j*43)%(h+15)-10,x=(t*(black?.19:storm?.11:.035)+j*139)%(w+16)-12;
   ctx.moveTo(x,y);ctx.lineTo(x+(black?7:storm?4:1.3),y+(storm?10:6))
  }
  ctx.stroke()
 }
 if(wind)for(let i=0;i<count*.32;i++){
  let x=(now*(.085+.043*seed(i,3))+i*83)%(w+8),y=seed(i,12)*h+Math.sin(i+now/365)*9;
  p(x,y,i%3?2:4,1,i%3?'#fcffffac':'#547c50');if(!(i%3))p(x+2,y-1,3,1,'#c0d876')
 }
 ctx.restore()
}
