// Trust changes only on local events or eligible foreground time. Never award for a clock jump.
const sharedMoments={
 song:['完成合奏',60],visit:['和居民坐坐或谈心',90],share:['分享点心',90],
 wish:['实现心愿',60],outing:['赴约或天气小事',90],help:['帮街坊的忙',90],compose:['寄出小曲',120]
};
const trustKinds={...sharedMoments,pet:['轻轻抚摸',20],care:['陪她坐坐',45],meal:['照顾饮食',60],bandage:['包扎伤口',45],
 words:['温柔的话',30],apology:['好好道歉',60],quiet:['安静相伴',0],promise:['兑现约定',0],throw:['摔落受惊',0],hunger:['饿晕太久',0]};
function initTogether(){
 humming=null;
 if(!S.together){
  // Remove legacy 10–30 minute gates once, preserving relationship scores and memories.
  S.reassure={};delete S.grace;
  S.together={quiet:0,history:[],promise:'',day:'',done:[],scores:{},letters:[],styles:[],draft:''}
 }
 S.trust=clamp(Math.round(S.trust),0,100);refreshPromises()
}
function refreshPromises(){
 const r=S.together,d=localDate(clock());
 if(r.day!==d){r.day=d;r.done=[]}
}
function addTrust(kind,amount){
 const r=S.together,delta=clamp(S.trust+amount,0,100)-S.trust;
 if(!delta)return 0;
 S.trust+=delta;
 const label=kind==='words'&&delta<0?'言语受伤':trustKinds[kind][0];
 r.history.unshift({label,delta,at:clock()});r.history.length=Math.min(r.history.length,12);
 if(S.trust>=60)r.quiet=0;
 return delta
}
function trustEvent(kind,delta){
 const at=clock(),r=S.together;
 if(delta<0){S.lastLoss=at;r.quiet=0;return addTrust(kind,delta)}
 if(!delta||!trustKinds[kind])return 0;
 const shared=!!sharedMoments[kind];
 let gain=0;
 if(at>=(S.reassure[kind]||0)){
  const n=S.trust<35?delta+2:S.trust<60?delta+1:delta;
  gain=addTrust(kind,shared?n:Math.max(0,Math.min(85-S.trust,n)));
  S.reassure[kind]=at+trustKinds[kind][1]*1000;
  if(kind==='pet'&&gain)keep('me','在'+locationName()+'，你轻轻摸了摸我。')
 }
 if(shared&&r.promise===kind){
  refreshPromises();r.promise='';r.done.push(kind);
  gain+=addTrust('promise',4);
  const line='我们说好了要「'+sharedMoments[kind][0]+'」，今天做到了。';
  recordDay(line,'promise');keep('me',line);if(prefs.bubbles)speak('me','约好的事，做到了！',3200)
 }
 return gain
}
function trustLabel(){return '信任 '+S.trust+' · '+trustName()+'　'+(S.together.promise?'看看约定':'一起做点事')+' ›'}
function quietBreak(){return clamp(Math.ceil((S.lastLoss+15000-clock())/1000),0,15)}
function canRelax(){return !document.hidden&&!S.swim&&!S.danger&&!flight&&!lift&&!dash&&!knock&&(!condition||condition==='sad')}
function togetherTick(dt){
 const r=S.together;
 if(S.trust<60&&canRelax()&&!quietBreak()){
  const low=S.trust<35,need=low?20:30;
  r.quiet+=Math.min(dt,.15);
  if(r.quiet+1e-6>=need){r.quiet=0;addTrust('quiet',Math.min(low?4:2,(low?35:60)-S.trust))}
 }
 if(humming)humTick();
 if(sheet.dataset.open==='concert')concertTick();
 if(sheet.dataset.open==='care'&&$('trustLink')&&$('trustLink').textContent!==trustLabel())$('trustLink').textContent=trustLabel();
 if(sheet.dataset.open==='trust'&&now>=nextTrustPaint)paintTrust()
}
let nextTrustPaint=0;
function paintTrust(){
 nextTrustPaint=now+400;
 const r=S.together;
 $('trustTotal').textContent='信任 '+S.trust+' / 100 · '+trustName();
 $('trustFill').style.width=S.trust+'%';
 $('trustTip').textContent=S.trust>=85?'很安心了。接下来靠合奏、兑现约定和一起出门积累信任。':S.trust>=60?'日常照顾可以到 85。一起做事可以到 100。':!canRelax()?'先回到安全状态，陪伴进度会保留。':quietBreak()?'先缓一缓，'+quietBreak()+' 秒后继续。':
  '留在游戏里，陪她走走或安静待着。约 '+Math.ceil((S.trust<35?20:30)-r.quiet)+' 秒后 +'+Math.min(S.trust<35?4:2,(S.trust<35?35:60)-S.trust)+'。';
 $('trustLog').innerHTML=r.history.slice(0,6).map(e=>'<div><span>'+when(e.at)+'　'+esc(e.label)+'</span><b class="'+(e.delta<0?'minus':'')+'">'+(e.delta>0?'+':'')+e.delta+'</b></div>').join('')||'下一次信任变化会记在这里。';
 const wait=Object.keys(trustKinds).filter(k=>S.reassure[k]>clock()).map(k=>trustKinds[k][0]+' '+Math.ceil((S.reassure[k]-clock())/1000)+' 秒');
 $('trustWait').textContent=wait.length?'再次加分还需等　'+wait.join(' · '):'不同方式各自计时。'
}
function trustPanel(k){
 refreshPromises();
 const r=S.together,choices={song:['song','弹一首'],visit:['people','找街坊'],wish:['book/wish','看心愿'],compose:['song/write','写一曲']};
 if(k==='cancel')r.promise='';
 if(Object.prototype.hasOwnProperty.call(choices,k)&&!r.promise&&!r.done.includes(k))r.promise=k;
 if(k)save();
 const p=r.promise,control=p?'<p>约好一起'+sharedMoments[p][0]+'</p><div class="row">'+btn(...choices[p],'major')+btn('trust/cancel','换一个')+'</div>':
 Object.keys(choices).map(id=>r.done.includes(id)?'<span>✓ '+sharedMoments[id][0]+'</span>':btn('trust/'+id,sharedMoments[id][0])).join('');
 openPanel('信任与小约定','<div class="tideBanner"><canvas data-actor="me"></canvas><div><b id="trustTotal"></b><div class="trustBar"><i id="trustFill"></i></div><span id="trustTip"></span></div></div>'+
 (pierMods.agenda?.link?.()||'')+'<small>前台相伴到 35 前每 20 秒 +4，之后每 30 秒 +2 到 60。离开游戏会保留进度。</small><h3>小约定 · 额外 +4</h3><div class="row pact">'+control+'</div><small>同一种每天一次。随时换约，不限时，不扣分。</small>'+
 '<h3>最近的变化</h3><div id="trustLog"></div><small id="trustWait"></small><div class="row">'+btn('care','照顾溟月')+btn('song','一起听潮','major')+'</div>','trust');
 paintTrust()
}
