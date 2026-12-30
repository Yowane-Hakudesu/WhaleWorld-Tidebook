const shoreTypes=['bottle','pearl','glass','star'];
const notes=['退潮后，我把最亮的贝壳寄给大海。——沫沫','今夜灯光闪了三次。第一下是给迷路的人。——汐','信没有地址，就让浪花替我送吧。——凛','今天我发现，星星也会在水里游泳。——空'];
const beaches=[['月牙海滩',17,31],['海风商街',66,19],['海莓牧场',22,60],['温泉山谷',69,60],['星屿渔港',23,104],['沉船湾',70,105]];
const shoreCells=beaches.map(([name,x,y],i)=>town.cells.filter(c=>c.kind==='sand'&&!c.solid&&!reserved.has(c.y*W+c.x)&&
 (i===0?c.y>=27&&c.y<34&&c.x<36:Math.abs(c.x-x)<=(i===1?28:24)&&Math.abs(c.y-y)<=21)&&compass.some(([a,b])=>swimmable(c.x+a,c.y+b))));
let bookUntil=0,huntTarget=null,shoreCache=[],lastShore=-1;
const ebb=()=>clock()%1200000<600000;
function tideFinds(){
 const n=Math.floor(clock()/1200000);
 if(n!==lastShore){
  lastShore=n;shoreCache=[];
  shoreCells.forEach((cells,i)=>{
   if(!cells.length)return;
   const start=Math.floor(seed(i,n,62)*cells.length);
   for(let j=0;j<2;j++){
    const c=cells[(start+Math.floor(j*cells.length/2))%cells.length];
    shoreCache.push({x:c.x,y:c.y,k:shoreTypes[(i+j+n)%4],site:i})
   }
  })
 }
 return ebb()?shoreCache.filter((o,i)=>S.shore?.cycle!==n||!S.shore.taken.includes(i)):[]
}
function tideClock(){
 if(sheet.hidden)return;
 if(sheet.dataset.open==='seaBook'){
  if(clock()>=bookUntil)return seaBook();
  const el=sheet.querySelector('.fairInfo span');if(el)el.textContent=leftTime(bookUntil)+(ebb()?' 后涨潮':' 后退潮')
 }
 if(sheet.dataset.open==='fair'&&fairView!=='bag'){
  const el=sheet.querySelector('.fairInfo span');if(el)el.textContent=fairSlot()===quotedSlot?'换市还剩 '+leftTime((quotedSlot+1)*1800000):'已换市 · 点分类刷新'
 }
}
function seaBook(){
 bookUntil=(Math.floor(clock()/600000)+1)*600000;
 const finds=tideFinds(),slots=shoreTypes.filter(k=>S.album?.[k]).length;
 const gallery=shoreTypes.map(k=>itemRow(k,wares[k][0],S.album?.[k]?'首次在'+S.album[k]+'找到 · 持有 '+stock(k):'尚未收集',S.album?.[k]?'<b>✓</b>':'')).join('');
 const list=finds.map(o=>itemRow(o.k,beaches[o.site][0],wares[o.k][0],btn('findSea/'+shoreCache.indexOf(o),'去找','major'))).join('');
 openPanel('潮汐图鉴 · '+slots+' / 4','<div class="fairInfo"><b>'+(ebb()?'退潮中':'涨潮中')+'</b><span>'+leftTime((Math.floor(clock()/600000)+1)*600000)+(ebb()?' 后涨潮':' 后退潮')+'</span></div>'+(pierMods.shelves?.link?.()||'')+gallery+(S.letter?'<p class="paper">瓶中信　'+esc(S.letter)+'</p>':'')+'<h3>本次潮汐</h3>'+(list||'<p class="paper">'+(ebb()?'这一趟已捡完。':'海水盖住了沙滩上的小东西，退潮再来吧。')+'</p>')+'<small>每 20 分钟退潮一次，持续 10 分钟。点沙滩上的闪光可拾取，售出后仍保留图鉴。</small>','seaBook')
}
function seekFind(index){
 const available=tideFinds(),o=shoreCache[index];
 if(!available.includes(o))return seaBook();
 if(healthState())return care();
 if(stunned())return;
 if(map!==town){go('out'+map.id);huntTarget=o;return}
 cancel();closePanel();huntTarget=o;route(o.x,o.y,'找'+wares[o.k][0])
}
function findOnArrival(){
 const o=huntTarget;if(!o)return false;huntTarget=null;
 if(!tideFinds().includes(o)){show('潮水变了，打开图鉴看看下一次吧。');return true}
 if(map===town&&(hero.x!==o.x||hero.y!==o.y)){huntTarget=o;route(o.x,o.y,'找'+wares[o.k][0]);return true}
 if(map!==town||healthState())return false;
 if(S.shore?.cycle!==lastShore)S.shore={cycle:lastShore,taken:[]};
 S.shore.taken.push(shoreCache.indexOf(o));changeStock(o.k,1);pierMods.shelves?.discovery?.(o);
 const album=S.album??={},fresh=!album[o.k];album[o.k]??=beaches[o.site][0];
 if(o.k==='bottle'){S.letter=notes[(lastShore+o.site)%notes.length];keep('me','读了一封瓶中信。'+S.letter)}
 playPose('gather',1700);ring();log((fresh?'图鉴点亮 · ':'捡到')+wares[o.k][0]+(o.k==='bottle'?'　'+S.letter:''));return true
}
function touchFind(x,y){
 const o=tideFinds().find(o=>Math.abs(o.x+.5-x)<.72&&Math.abs(o.y+.35-y)<.84);
 if(!o)return false;seekFind(shoreCache.indexOf(o));return true
}
function drawTide(l,t,r,b){
 for(const o of tideFinds()){
  if(o.x<l||o.y<t||o.x>r||o.y>b)continue;
  const x=(o.x+.5)*T,y=(o.y+.68)*V;
  oval(x,y,6,1,'#9164386c');
  if(o.k==='bottle'){
   frame(x-4,y-9,8,9,'#58d7c5',navy);frame(x-2,y-13,4,5,'#d39760',navy);p(x-2,y-6,5,4,cream)
  }else if(o.k==='star'){patch(x,y-4,'#d78a3f');patch(x-3,y-6,light);patch(x+2,y-6,cream)}
  else{oval(x,y-4,5,5,'#586789');oval(x,y-4,4,4,o.k==='pearl'?'#f3d9fb':'#56cebd');p(x-2,y-6,2,2,white)}
  patch(x+5,y-13+Math.round(Math.sin(now/290)*2),white)
 }
}
