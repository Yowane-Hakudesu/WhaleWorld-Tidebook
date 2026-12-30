// Four shell keys, numbered low to high. Each player answers a resident's motif.
const tideSongs={
 momo:['月牙拾贝','1232','贝壳开口的方向，刚好对着下一朵浪。','把最后两个音藏进贝壳，贴着耳朵听。'],
 lulu:['喷泉花环','2234','每响一声，我就往花环里添一朵花。','压花纸上多了一圈小小的音符。'],
 shio:['塔上的风','41321','灯亮两下，等一等，就听见鲸的回音了。','我把回声放在低处，给晚归的船听。'],
 rin:['邮铃叮咚','31342','叮咚两声，是你的信先到了。','信封没封口，怕把小曲闷坏了。'],
 yuki:['海莓初熟','121343','先是细雨落在草帽上，然后果子落进竹篮。','我照这个拍子摘海莓，刚好满一篮。'],
 nana:['青瓷小雨','432132','水开之前，杯沿会轻轻唱这一段。','拿茶匙敲了两下青瓷杯，听听像不像。'],
 bubble:['鱼群转弯','1343243','小鱼从这边钻过去，又从那边冒出来！','我加了三个泡泡，最大的那个留给你。'],
 sora:['归航星图','14234321','听见最后一声，就能看见港湾的灯。','我把它写在星图背面，留着夜航时听。']
};
const shellNames=['潮','贝','星','月'],soundPlaces={plain:'贝铃',shore:'浪琴',home:'木琴',tower:'铜钟',rain:'雨滴'};
let concert=null,humming=null;
function silenceConcert(){concert=null}
function tuneScene(){
 if(map===home)return 'home';
 if(map===tower)return 'tower';
 if(map===town&&wetSky())return 'rain';
 return surroundings()==='shore'?'shore':'plain'
}
function shellSound(n,style,back=false){
 if(!prefs.sound||!audioCtx||audioCtx.state!=='running')return;
 const t=audioCtx.currentTime,f=[392,440,523.25,659.25][+n-1]*(back?.5:1)*(weather==='赤雾蜃潮'&&map===town?.979:1);
 const [tail,ratio]=({plain:[.68,2],home:[.26,3],tower:[1.28,2.71],shore:[.95,1.012],rain:[.33,2.04]})[style];
 for(const freq of [f,f*ratio]){
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.frequency.value=freq;
  if(style==='rain')o.frequency.exponentialRampToValueAtTime(freq*1.24,t+.09);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((freq===f?.065:.019)*(back?.6:1),t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+tail);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+tail+.02)
 }
}
function songUnlocked(){return residentKeys.filter(k=>S.together.scores[k])}
function songPartner(k){return !!tideSongs[k]&&residentKeys.includes(k)&&!(S.cool[k]>clock())}
function concertHome(){
 const r=S.together,found=songUnlocked(),near=residentKeys.filter(localFriend);
 const panel=residentKeys.slice().sort((a,b)=>Number(near.includes(b))-Number(near.includes(a))).map(id=>{
  const s=r.scores[id];
  return '<div class="tideRow"><canvas data-actor="'+id+'"></canvas><div><b>'+tideSongs[id][0]+'</b><small>'+people[id][0]+' · '+(near.includes(id)?'在身边':'传音贝')+'　'+(s?'★'.repeat(s):tideSongs[id][1].length+' 音')+'</small></div>'+
   (s?btn('song/hear/'+id,'听'):'')+(songPartner(id)?btn('song/start/'+id,s?'再奏':'合奏',s?'option':'major'):'<small>休息中</small>')+'</div>'
 }).join('');
 openPanel('一起听潮　'+found.length+' / 8','<div class="row">'+btn('song/write','写曲寄信','major')+btn('song/mail','回信 '+r.letters.length)+btn('trust','小约定')+'</div>'+
 '<p class="paper">靠近居民当面合奏，远处用传音贝接歌。跟着亮起的贝壳按顺序回应，随时可以重听。</p>'+
 (found.length>=3?btn('song/mix','听小镇联奏 · '+found.length+' 首','major'):'<small>集齐 3 首，就能把学过的曲子串成小镇联奏。</small>')+
 panel+'<small>首次合奏后，再奏时选「凭记忆」，一音不错可点亮四星。带上乐器去海边、小屋、灯塔或雨中，打开写曲页采集新音色。全程离线可玩。</small>','song')
}
function shellKeys(){
 return '<div class="shellKeys">'+shellNames.map((s,i)=>'<button id="note'+(i+1)+'" data-ui="song/key/'+(i+1)+'"><svg viewBox="0 0 44 36" aria-hidden="true"><path d="M16 31 4 18Q0 8 10 8Q12 2 18 4Q22 0 27 4Q34 2 35 8Q45 8 40 18L28 31Q22 34 16 31Z" fill="currentColor"/><path d="M10 8 19 28M18 4 21 28M27 4 24 28M35 8 26 28" fill="none"/></svg>'+s+' <b>'+(i+1)+'</b></button>').join('')+'</div>'
}
function concertReady(){
 const v=healthState();
 return (!v||v==='sad')&&!S.swim&&!S.danger&&!stunned()&&!flight&&!lift&&!resting
}
function startConcert(k,id){
 const r=S.together,write=k==='write',game=k==='start',letter=k==='listen'?r.letters[+id]:null;
 if((game||write)&&resting){closePanel();return show('先结束休息，再一起弹琴吧。')}
 if((game||write)&&!concertReady())return care();
 if(game&&!songPartner(id)||k==='hear'&&!r.scores[id]||k==='listen'&&!letter||k==='mix'&&songUnlocked().length<3)return concertHome();
 if(letter)id=letter.id;
 const mix=k==='mix',scene=tuneScene(),fresh=scene!=='plain'&&!r.styles.includes(scene);
 if(fresh&&write){r.styles.push(scene);save()}
 const name=people[id]?.[0]||'溟月',title=write?'海风作曲台':letter?name+'的回信':mix?'小镇联奏':tideSongs[id][0];
 const seq=write?r.draft:letter?letter.score:mix?songUnlocked().map(x=>tideSongs[x][1]).join(''):tideSongs[id][1];
 concert={id,seq,game,write,mix,at:0,wrong:0,index:0,style:letter?.style||scene,mode:write?'write':'demo',next:now+600,light:0,
  near:game&&localFriend(id),label:title};
 const info=write?(fresh?'采到了新音色！':'点贝壳写下旋律。')+'写 4 至 12 音，寄给一位居民。':letter?letter.line:mix?'把大家的旋律接起来，沿着海岸慢慢听。':tideSongs[id][2];
 openPanel(title,'<div class="duet"><canvas data-actor="me"></canvas><div><strong>'+(write?'我的曲笺':mix?'鲸鱼镇':'溟月 × '+name)+'</strong><span id="duetMode"></span></div><canvas data-actor="'+(write?'rin':mix?'shio':id)+'"></canvas></div>'+
 '<div class="lyric">'+esc(info)+'</div><div id="score"></div><div id="cue" aria-live="polite"></div>'+shellKeys()+
 '<div id="musicFooter"></div><div class="row">'+btn('song','曲谱册')+(write?btn('song/mail','读回信'):btn('song/write','写首小曲'))+'</div>','concert');
 drawScore();musicControls()
}
function drawScore(){
 const c=concert;
 const played=c.mode==='answer'?c.at:c.mode==='demo'?c.index:c.seq.length;
 $('score').innerHTML=(c.seq||'0000').split('').map((n,i)=>'<i class="'+(i<played?'sung':i===played?'next':'')+'">'+(n==='0'||c.blind&&i>=played?'·':n)+'</i>').join('');
 $('duetMode').textContent=(c.game?(c.near?'面对面':'传音贝')+'　':'')+soundPlaces[c.style]+(!prefs.sound?' · 静音':'');
 $('cue').textContent=c.mode==='demo'?'听一遍 · 跟着亮光记住顺序':c.mode==='answer'?'轮到你了 · 第 '+(c.at+1)+' / '+c.seq.length+' 音':c.mode==='write'?'已写 '+c.seq.length+' / 12 音':'这一段演完啦。'
}
function musicControls(){
 const c=concert;
 let html='';
 if(c.write){
  html='<div class="row instruments">'+['plain',...S.together.styles].map(k=>btn('song/voice/'+k,soundPlaces[k],k===c.style?'major':'option')).join('')+'</div><div class="row">'+btn('song/undo','撤一音')+btn('song/clear','清空')+btn('song/replay','试听')+btn('song/post','寄出','major')+'</div><small>在海边、小屋、灯塔、雨中打开作曲台收集音色。草稿自动保存。</small>'
 }else html='<div class="row">'+btn('song/replay',c.game?'再听一遍':'再听一次')+(c.game&&c.mode!=='done'?btn('song/answer','直接接歌','major'):'')+(c.game&&S.together.scores[c.id]?btn('song/blind',c.blind?'看谱':'凭记忆'):'')+'</div>';
 $('musicFooter').innerHTML=html
}
function lightKey(n){
 const c=concert;
 for(let j=1;j<=4;j++)$('note'+j).classList.toggle('lit',+n===j);
 c.light=now+290;shellSound(n,c.style)
}
function concertTick(){
 const c=concert;if(!c||!$('cue'))return;
 if(c.light&&now>=c.light){sheet.querySelector('.lit')?.classList.remove('lit');c.light=0}
 if(c.mode!=='demo'||now<c.next)return;
 if(c.index<c.seq.length){
  const n=c.seq[c.index++];lightKey(n);
  if(!c.game&&!c.write&&c.index%2)shellSound(c.seq[Math.max(0,c.index-2)],c.style,true);
  c.next=now+(c.game?540:395)
 }else {c.mode=c.write?'write':c.game?'answer':'done';c.at=0}
 drawScore()
}
function finishDuet(){
 const c=concert,id=c.id,r=S.together;
 if(!concertReady()||!songPartner(id))return concertHome();
 const score=c.blind&&!c.wrong?4:Math.max(1,3-c.wrong),old=r.scores[id]||0,name=people[id][0],line='和'+name+'合奏了《'+c.label+'》。';
 c.mode='done';c.game=false;r.scores[id]=Math.max(old,score);
 const gain=trustEvent('song',3);
 if(!old||gain||score>old){bond(id,old?1:3);mood(4);strain(-3);checkCare(false);recordDay(line,'song',map===town&&localFriend(id)?{actors:['hero',id]}:false,'song-'+ id);keep(id,line)}
 else recordDay(line,'song',false,'replay-'+id);
 if(localFriend(id)){speak(id,tideSongs[id][2],4100);emote(id,1)}
 save();drawScore();
 $('cue').textContent='★'.repeat(score)+'　'+(score===4?'记忆满星':!old?'已收进曲谱册':'合奏完成')+(gain?'　信任 +'+gain:'');
 $('musicFooter').innerHTML='<div class="row">'+btn('song/replay','听合奏')+btn('song/start/'+id,'再合奏一次')+btn('song/mail','看回信')+'</div>'
}
function musicMail(){
 const r=S.together;
 const cards=r.letters.map((l,i)=>'<div class="tideRow"><canvas data-actor="'+l.id+'"></canvas><div><b>'+people[l.id][0]+' · '+soundPlaces[l.style]+'</b><small>'+travelTime(l.at)+'</small><p>'+esc(l.line)+'</p><small>'+l.score.slice(0,-3)+' ＋ '+l.score.slice(-3)+'</small></div>'+btn('song/listen/'+i,'听回信')+'</div>');
 openPanel('海风回信','<div class="row">'+btn('song/write','写曲寄信','major')+btn('song','曲谱册')+'</div><small>每位收信人会续上三个音。这里保存最近 16 封。</small>'+(cards.join('')||'<p class="paper">试试给汐写一段旋律，听听她会怎样接。</p>'),'song')
}
function postTune(c,id){
 const r=S.together;
 if(!c?.write||c.seq.length<4||!songPartner(id)||!concertReady()||c.seq!==r.draft)return;
 const tail=tideSongs[id][1].slice(-3);
 const score=c.seq+tail,line=tideSongs[id][3];
 r.letters.unshift({id,score,line,at:clock(),style:c.style});r.letters.length=Math.min(16,r.letters.length);
 r.draft='';const gain=trustEvent('compose',2);
 const note='寄给'+people[id][0]+'一段小曲，回信里多了三个音。';
 if(gain)bond(id,2);
 recordDay(note,'music',false);keep(id,note);save();startConcert('listen','0')
}
function concertAction(k,t){
 const c=concert,r=S.together;
 if(!k)return concertHome();
 if(k==='mail')return musicMail();
 if(['mix','hear','start','listen','write'].includes(k))return startConcert(k,t);
 if(!c)return;
 if(k==='send')return postTune(c,t);
 if(k==='blind'&&c.game&&r.scores[c.id]){c.blind=!c.blind;c.at=c.index=c.wrong=0;c.mode='demo';c.next=now+400;musicControls();drawScore();return}
 if(k==='replay'){
  if(!c.seq.length)return;
  c.mode='demo';c.at=c.index=0;c.next=now+240;drawScore();return
 }
 if(c.game&&k==='answer'){c.mode='answer';c.at=0;drawScore();return}
 if(c.write){
  if(k==='voice'&&['plain',...r.styles].includes(t)){c.style=t;shellSound('3',t)}
  if(k==='post'){
   if(c.seq.length<4){$('cue').textContent='再写 '+(4-c.seq.length)+' 个音就能寄出了。';return}
   $('musicFooter').innerHTML='<div class="row">'+residentKeys.filter(songPartner).map(x=>btn('song/send/'+x,'寄给'+people[x][0])).join('')+btn('song/edit','继续写')+'</div>';return
  }
  if(k==='undo')c.seq=c.seq.slice(0,-1);
  if(k==='clear')c.seq='';
  if(k==='key'&&/^[1-4]$/.test(t)){
   if(c.seq.length>=12){$('cue').textContent='乐句写满了，试听一下或寄给居民吧。';return}
   lightKey(t);c.seq+=t
  }
  c.mode='write';r.draft=c.seq;drawScore();musicControls();return
 }
 if(k!=='key'||!/^[1-4]$/.test(t)||c.mode!=='answer')return;
 lightKey(t);
 if(c.seq[c.at]!==t){c.wrong++;$('cue').textContent='再试试「'+shellNames[c.seq[c.at]-1]+'」，从这里继续。';return}
 shellSound(c.seq[Math.max(0,c.at-1)],c.style,true);
 if(++c.at===c.seq.length)return finishDuet();
 drawScore()
}

// Learned music can surface in ordinary quiet moments. No remote calls or trust farming.
function tryHumming(){
 const r=S.together;
 if(!auto||!prefs.chatter||!concertReady()||!sheet.hidden||humming||walking||voicesOnMap.has('me')||S.trust<35||r.humAfter>clock())return false;
 const known=songUnlocked().filter(songPartner);if(!known.length)return false;
 const near=known.find(id=>localFriend(id)&&!voicesOnMap.has(id));
 const id=near||known[(r.humTurn||0)%known.length];
 r.humTurn=(r.humTurn||0)+1;r.humAfter=clock()+(leadWay()==='music'?150000:300000);
 const [name,seq,line]=tideSongs[id];
 humming={seq,i:0,next:now,style:tuneScene(),scene:map.id};
 const words='♪ '+name+'……'+(near?'还记得下一句吗？':'这段是'+people[id][0]+'教我的。');
 if(prefs.bubbles){speak('me',words,3900);if(near)speak(id,'♪ '+line,4000,2850)}
 else show(words,3600);
 if(near){
  const o=residentActor(id);o.nextWalk=now+7400;
  const note='我哼起《'+name+'》，'+people[id][0]+'接上了下一句。';
  recordDay(note,'song',map===town?{actors:['hero',id]}:false);keep(id,note)
 }
 playPose('listen',5200);save();return true
}
function humTick(){
 const h=humming;
 if(!sheet.hidden||!auto&&!h.player||condition||walking||lift||flight||S.swim||stunned()||h.scene!==map.id||h.i>=h.seq.length){humming=null;return}
 if(now>=h.next){shellSound(h.seq[h.i++],h.style,true);h.next=now+460}
}
function tuneAnswer(id,q){
 if(!/合奏过|合奏的|学会了什么曲|学了哪些歌|会弹什么|什么曲子|寄的曲|寄给你的曲|寄给你的小曲/.test(q))return '';
 const known=songUnlocked();
 if(id==='me')return known.length?'我会弹'+known.map(k=>'《'+tideSongs[k][0]+'》').join('、')+'。':'还没学会呢。去委托里找大家一起听潮吧。';
 if(!songPartner(id))return '';
 const [title,,line]=tideSongs[id];
 if(/寄/.test(q))return S.together.letters.find(l=>l.id===id)?.line||'我的信箱里还没收到你的曲子。';
 return (known.includes(id)?'我和溟月弹过':'我会弹')+'《'+title+'》。'+line
}
