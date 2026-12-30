const esc=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const btn=(a,l,c='option')=>'<button class="'+c+'" data-ui="'+a+'">'+l+'</button>';
const goBtn=(k,label)=>'<button class="option" data-go="'+k+'">'+(label||places[k].label)+'</button>';
const stat=()=>'<p class="paper">贝壳币 '+cash+'　心情 '+S.mood+'　体力 '+S.energy+'</p>';
const allPeople=Object.keys(people);
function openPanel(name,html,type='other'){
 if(type!=='diveplay')pierMods.dive?.interrupt?.();
 if(type!=='concert')silenceConcert();
 if(fishing&&type!=='fish'){fishing=null;poseEnd=0}sheet.dataset.open=type;sheet.innerHTML='<div class="sheetHead"><h2>'+name+'</h2><button aria-label="收起" data-ui="close">×</button></div>'+html;
 sheet.hidden=false;sheet.scrollTop=0;fillImages();paintLivingCards();
 sheet.querySelectorAll('[data-actor]').forEach(el=>drawBust(el,el.dataset.actor));
}
function settings(){
 const group=(k,a)=>'<div class="spots '+k+'">'+a.map(([value,label])=>btn('set/'+k+'/'+value,label,''+(prefs[k]===value?'picked':'option'))).join('')+'</div>';
 const toggle=(k,label,v=prefs[k])=>'<div class="settingsline">'+label+btn('toggle/'+k,v?'已开启':'已关闭',v?'option on':'option')+'</div>';
 const groupBox=(name,body)=>'<details class="setGroup"><summary>'+name+'</summary>'+body+'</details>';
 const expanded=[...sheet.querySelectorAll('details[open]')].map(x=>x.querySelector('summary').textContent);
 openPanel('游戏设置',
 '<div class="quickSettings">'+btn('ai','AI 服务','major')+btn('mind','接管与记忆')+btn('help','怎么玩')+'</div>'+
 '<h3>人物画风</h3>'+group('model',[['pixel','像素'],['hd','精绘 2D']])+
 '<h3>步速</h3>'+group('pace',[[1,'悠闲'],[1.65,'轻快']])+
 groupBox('陪伴与作息',tempoCard()+'<small>'+sleepInfo()+'</small>'+toggle('chatter','主动搭话')+toggle('away','离线生活')+toggle('notify',window.whalePC?'后台陪伴 · 最小化到托盘':'通知栏陪伴')+(window.whalePC?toggle('pcQuiet','接收桌面通知',!prefs.pcQuiet)+'<small>开启后台陪伴后，最小化仍会过日子。来访、奇景、心事和求助可在 Windows 提醒。后台不发起 AI 请求，点 × 退出。</small>':''))+
 groupBox('画面与声音',group('zoom',[[1,'标准'],[1.35,'近看'],[.76,'远眺']])+toggle('bubbles','对话气泡')+toggle('marks','地图名称')+toggle('night','跟随昼夜')+toggle('sound','互动音效'))+
 groupBox('互动与动作',toggle('impact','碰撞摔倒动画')+toggle('motion',window.whalePC?'大幅摇动窗口':'摇动手机')+'<div class="row">'+btn('tryShake','体验摇动')+btn('design','角色动作')+btn('wisp','幽灵动作')+'</div>')+
 '<small class="edition">Whale World　1.8.0 正式版 · 10805<br>由GPT-6.3 Astra 辅助制作<br>代码 GPLv3 · 溟月原始形象 @上善无形<br>鲸鱼娘形象 CC BY-NC-SA 4.0<br>完整署名见项目 ASSETS.md<br>github.com/Yowane-Hakudesu/WhaleWorld-Tidebook</small>','settings');
 for(const d of sheet.querySelectorAll('details'))d.open=expanded.includes(d.querySelector('summary').textContent)
}
function help(){
 const tips=[
 ['🐋 走走看看','点地面走路，点门进屋。双指缩放，拖动看远处。'],
 ['🫧 和她相处','轻点溟月摸摸头，长按抱起。点居民聊天，点「往期聊天」找原话。'],
 ['🐚 自己逛','交给溟月决定。她睡着时可以继续睡，点地面接手。'],
 ['🧺 随身物品','点贝壳币打开背包。选物品就能拿在手上或使用。'],
 ['📷 她的生活','点头像或「委托」，进入「她的生活」。在小屋收拾、用自己的零钱挑心愿物，或给溟月拍一张海岛相片。'],
 ['📰 小镇手账','点「委托」进入「小镇手账」。先看鲸湾日报，去商街打工、摆摊或与街坊一起建设。溟月每班能给自己留 3 枚零钱。'],
 ['⛵ 小镇生活','在「委托」里收容旅人、布置小屋、看日记。茶屋和牧舍能赚贝壳币。'],
 ['🛟 照顾她','深水和重伤离线也计时。长按捞上岸，点状态栏喂食或包扎。生命 ≤10 时请在 5 分钟内救治。']
 ];
 openPanel('初来小镇',tips.map(([title,line])=>'<div class="hintCard"><b>'+title+'</b><p>'+line+'</p></div>').join('')+btn('settings','回到设置'),'help')
}
function journal(){
 const notes=records({kind:'note',limit:6});
 openPanel('溟月的小本子',livingLink()+'<div class="row">'+btn('reflect/note','AI 写心事','major')+btn('archive/note','往期心事')+btn('memories','潮汐时光轴')+btn('archive/event','全部足迹')+btn('book/pages','日记')+'</div><article class="dayCard"><small>此刻</small>'+esc(S.thought||everydayThought())+'</article>'+
 notes.map(e=>'<article class="dayCard"><small>'+travelTime(e.stamp)+'</small>'+esc(e.body)+'</article>').join('')+'<small>手动写心事和日记会将当天部分经历和重点对话发给已配置的服务，按手动请求计费。</small>','notes')
}
function market(){
 openPanel('潮汐集市 · '+cash+' 枚',btn('shops/stall','广场摆摊')+goBtn('shop','前往海风杂货铺')+'<p class="paper">小镇随时收货。横跨栈桥去星屿鱼市，能卖出更好的价钱。</p><div class="row">'+btn('trade','卖全部鱼和珍珠 ＋'+(S.fish*22+S.pearl*31))+btn('berries','出售海莓 ＋'+S.berry*8)+'</div><h3>永久工具</h3><div class="row">'+[['rod','钓竿 · 轻松收线',85],['basket','果篮 · 双倍海莓',115],['pass','海鸥站不限次',160]].map(([id,n,c])=>btn('buy/'+id+'/'+c,itemImage(id)+n+(S.tools[id]?'　✓':'　'+c+' 枚'))).join('')+'</div><small id="tradeInfo">点击工具直接购买</small>','market')
}
function tasks(){
 daily();const offers=missions.map((q,i)=>{
  const done=paid(q),p=progress(q),ready=p===q[2],to=nextTask(q[1]);
  return '<div class="quest"><div><b>'+q[0]+'　'+p+'/'+q[2]+'</b><small>'+q[3]+' 枚 · '+q[5]+'</small></div>'+(done?'已领取':ready?btn('claim/'+i,'领奖','major'):goBtn(to,'去'+places[to].label))+'</div>'
 });
 openPanel('委托与活动',pierLink()+livingLink()+isleBanner()+innLink()+boardLink()+'<div class="row">'+btn('song','一起听潮','major')+btn('trust','信任与约定')+btn('bag',cash+' 枚 · 背包')+btn('notes','账本')+btn('days','小镇日历')+btn('book/wish','潮汐手账')+btn('travel','海岸旅人')+'</div><strong class="gold">'+events[eventNow()]+'</strong><small>每半小时轮换，各区海鸥站可直达。'+(S.mail?'包裹要交给'+people[S.mail][0]:'')+'</small>'+(S.mail?goBtn(S.mail,'去送件'):'')+'<h3>今日委托</h3>'+offers.slice(7).join('')+'<h3>小镇心愿</h3>'+offers.slice(0,7).join('')+'<h3>常去的地方</h3><div class="row">'+['serve','feed','spot','sell','millwork','bake','craft','mail','stew','dig','stall'].map(k=>goBtn(k)).join('')+'</div>','tasks')
}
function atlas(){
 openPanel('海岛地图','<canvas id="chart" width="750" height="425"></canvas><small>白点是溟月。点地区前往，点海面游泳。深水会消耗体力。</small><div class="row">'+btn('people','居民册')+btn('tasks','委托')+btn('station','最近的海鸥站')+btn('atlasSea','潮汐图鉴')+'</div><div class="row">'+goBtn('bed','回家睡觉')+goBtn('bath','去泡温泉')+btn('swimming','去游泳','major')+'</div>'+
  (map!==town?'<h3>室内 · '+map.name+'</h3><div class="spots">'+map.things.filter(o=>o.label&&actorPresent(o)).map(o=>goBtn(o.id)).join('')+'</div>':'')+
  atlasGroups.map(([name,ids])=>'<h3>'+name+'</h3><div class="spots">'+ids.split(' ').map(k=>goBtn(k,k==='sea'?'月牙海滩':undefined)).join('')+'</div>').join(''),'map');
 const c=$('chart').getContext('2d');
 for(const o of town.cells)if(o.kind!=='sea'){
   c.fillStyle=({grass:'#a6d581',stone:'#f3d7a5',pond:'#71aebe',path:'#fee4a8',dock:'#bb865e',sand:'#ffdda0'})[o.kind];c.fillRect(55+o.x*5,5+o.y*2.58,6,3)
 }
 const tags=[[18,19,'鲸鱼小镇'],...districts.map(d=>[d[0],d[1],d[4]])];
 for(const [x,y,n] of tags){
  c.fillStyle='#1d5158ea';c.fillRect(5*x-4,y*2.58-10,118,30);c.fillStyle=cream;c.textAlign='center';c.font='bold 21px sans-serif';c.fillText(n,5*x+55,y*2.58+12)
 }
 c.font='bold 22px sans-serif';c.fillStyle='#ebffff';c.fillText('东潮海域',620,153);c.fillText('南鲸外海',360,380);
 const a=map===town?hero:places[map.id];c.fillStyle=white;c.beginPath();c.arc(55+a.x*5,a.y*2.58+6,7,0,7);c.fill();c.stroke();
 $('chart').onclick=e=>{const b=e.target.getBoundingClientRect();const x=(e.clientX-b.left)/b.width*750,y=(e.clientY-b.top)/b.height*425;
 const i=tags.findIndex(t=>Math.abs(55+t[0]*5-x)<85&&Math.abs(t[1]*2.58-y)<40);if(i>=0)go('jetty'+(i?i-1:5));else{const a=Math.round((x-55)/5),d=Math.round((y-5)/2.58);if(swimmable(a,d))goSwimming(a,d)}}
}
function stations(id){
 openPanel('海鸥站 · '+cash+' 枚','<p class="paper">'+(S.tools.pass?'出示通行证可免费乘车。':'单程 3 枚，潮汐集市出售永久通行证。')+'</p><div class="spots">'+atlasGroups.map(([name],i)=>{const k='jetty'+(i?i-1:5);return k===id?'':btn('ride/'+k,name)}).join('')+'</div><small id="fare"></small>','station')
}
function roster(){
 openPanel('小镇居民',stat()+pierLink()+btn('togs','街坊的衣帽间')+livingLink()+'<div class="row">'+btn('circle','街坊小聚')+btn('book/wish','潮汐手账','major')+btn('book/town','街坊近况')+btn('travel','海岸旅人')+btn('care','照顾溟月')+btn('mind','AI 接管与记忆')+'</div>'+allPeople.map(id=>'<div class="person"><canvas data-actor="'+id+'"></canvas><b>'+people[id][0]+' <span class="bond">♥ '+(S.bond[id]||0)+'</span>'+'<small>'+(id==='me'?locationName()+' · '+(action||poseName()||'歇一会'):ties(id)+' · '+people[id][1])+'</small></b>'+btn('chat/'+id,'聊天','major')+(id==='me'?'':goBtn(id,'去找'))+'</div>').join('')+btn('notes','小本子'))
}
function minigame(id){
 const song=id==='music';
 fishing={at:now,id,span:song?15:S.tools.rod?24:17,mid:32+Math.random()*36};
 playPose(song?'wave':'fish',60000);
 openPanel(song?'海风舞台':'浮标钓鱼','<p class="paper">'+(song?'等拍子落在橙色区，敲响贝壳琴。':'等浮标进入橙色区，再收线！')+'</p><div id="meter"><div id="zone" style="left:'+(fishing.mid-fishing.span)+'%;width:'+fishing.span*2+'%"></div><div id="needle"></div></div>'+btn('hook',song?'敲一下':'收线','major wide')+'<p class="paper" id="result">'+events[eventNow()]+'</p>'+(!song&&pierHere('dock',1.2)?btn('dive','借装备去潜水','option wide'):''),'fish')
}
function catchPrize(id,win){
 if(!win){playPose('gather');return id==='music'?'只差一拍，再来一次。':'鱼溜掉了，再试一次。'}
 ring();playPose('jump');mood(3,-2);
 if(id==='music'){let n=eventNow()===2?32:16;earn(n);count('music');log('演奏成功 ＋'+n+' 枚')}
 else{let n=(eventNow()===0?2:1)+(id==='pier'?1:0);S.fish+=n;count('fish',n);log('钓到银鳞鱼 ×'+n+'，鱼市每条收 30 枚。')}
 return logs[0]
}
function remember(id,q,r,e){
 const row=chatEntry(id,q,r),stored=storeEntries([row]);
 if(/^(?:记住|请记住|我喜欢|下次)/.test(q)&&priority(q)&&socialTone(q)>=0)
  keep(id,'你说过「'+short(q,58)+'」',stored?row.uid:'');
 (S.history[id]??=[]).push([q,r]);S.history[id]=S.history[id].slice(-15);
 emote(id,e);save()
}
function chat(id='me',localPair=null){
 if(condition==='ghost')return ghostChat(id);
 if(id!=='me'&&pierMods.circle?.resumeStory?.(id))return;
 talkId=id;
 const f=S.moods[id]||0,book=historyOf(id).concat(localPair?[localPair]:[]).filter(([q,r],i,a)=>q||!i||a[i-1][0]||a[i-1][1]!==r),message=book[book.length-1]?.[1]||({
 me:wind?'风吹过的时候，窗边会叮一下。':shells?'这枚有缺口的贝壳，挂在窗边会响吗？':'主人，陪我去海边捡贝壳好不好？',
 momo:gift?'那枚贝壳我还留着。':'退潮的时候，沙滩上会有粉色的小贝壳。',
 shio:'今天的风里，好像藏着一段鲸歌。',lulu:'我闻到蛋糕的香味了，去野餐好不好？'
 })[id]||residents.find(r=>r[0]===id)[3];
 const avatar='<canvas data-actor="'+id+'"></canvas>';
 const local=id!=='me'&&map===town&&!places[id].indoors&&Math.hypot(hero.x-places[id].x,hero.y-places[id].y)<2.8;
 openPanel(people[id][0]+'　·　'+connection(id),'<div class="history">'+book.slice(-5).map(([q,r],i,a)=>(q?'<div>你　'+esc(q)+'</div>':'')+(i===a.length-1?'':'<div>'+people[id][0]+'　'+esc(r)+'</div>')).join('')+'</div><div class="dialogue">'+avatar+'<p id="line">'+esc(message)+'</p></div><div class="chatBar">'+btn('archive/chat/'+id,'往期聊天')+btn('people','换人')+btn('extras','互动 ▾','major')+'</div><div id="chatExtras" hidden>'+(local&&shells?btn('gift/'+id,'送贝壳'):'')+(id==='me'?goBtn(shells?'window':'sea',shells?'挂风铃':'去海边'):goBtn(id,'去找她'))+btn('praise','夸夸她')+(localFriend(id)?friendButton(id)+giftLinks(id):'')+'</div><form id="compose"><input aria-label="想对她说什么" maxlength="420" autocomplete="off" placeholder="'+(id==='me'?'聊点什么，或说去灯塔':'和'+people[id][0]+'聊点什么')+'"><button>发送</button></form><small id="online">'+esc(replyStatus(id))+(replyInfo[id]?.failed?btn('ai','服务配置'):'')+'</small>','chat');
 if(local&&favor(id))$('chatExtras').insertAdjacentHTML('beforeend','<div class="extraFavor">'+favor(id)+'</div>');
 announce();
 if(pending[id]){const prompt=document.createElement('div');prompt.textContent='你　'+pending[id];sheet.querySelector('.history').append(prompt);$('line').textContent='正在想怎么回答…';$('compose').querySelector('button').disabled=true}
 if(id==='me'&&healthState()){$('line').textContent=stateText[healthState()];$('online').innerHTML=btn('care','照顾溟月','major')}
 pierMods.agenda?.chatStrip?.(id);
 const area=sheet.querySelector('.history');area.scrollTop=area.scrollHeight;
 $('compose').onsubmit=e=>{e.preventDefault();const input=e.target.querySelector('input');if(!pending[id]&&input.value.trim()){say(id,input.value.trim());input.value=''}}
}
const pending={};
function feeling(q){return /难过|生气|讨厌|委屈|不开心|害怕|笨蛋|伤心|哭/.test(q)?3:/哇|惊|糟|摔|碰|撞|吓|天哪/.test(q)?2:/喜欢|可爱|哈哈|开心|笑|抱抱|摸摸|好棒|好看|谢谢/.test(q)?1:0}
function say(id,q){
 if(condition==='ghost')return ghostChat(id);
 if(pending[id])return;
 if(id==='me'&&healthState()){
  if(condition==='sad'&&socialTone(q)>=10)return tend('comfort');
  return care()
 }
 const nightTalk=pierMods.starlit?.answer(id,q);
 if(nightTalk){
  replyInfo[id]={source:'枕边低语',line:'梦境只在本机查看，不会写进对话、记忆或约定。'};
  return chat(id,[q,nightTalk])
 }
 const keepingDistance=S.cool[id]>clock(),tone=noticeWords(id,q),e=tone<0?3:feeling(q);let r='',goal='';
 replyInfo[id]={source:'本地对白',line:'本次为本地互动，没有调用在线服务。'};
 if(id==='me'&&tone>=0&&/你好可爱|你真棒|你真好|辛苦你了|做得真好|你今天好漂亮/.test(q))showLivingPose('blush',2800);
 if(id==='me'&&tone>0&&witness?.type==='words')clearWitness();
 if(id==='me'&&tone<0){
  keep(id,'刚才听到一句伤人的话，我有点难过。');save();
  if(S.mood&&native?.hasAI())return playerRequest(id,q);
  return settle(id,q,S.mood?'这句话让我有点难过……':'……',3)
 }
 if(tone>=0&&!keepingDistance&&pierMods.memories.offer?.(id,q))return;
 const appointment=tone>=0&&pierMods.agenda?.chat?.(id,q);
 if(appointment){replyInfo[id]={source:'潮汐日程',line:'本机日程 · 只有确认后的约定才写入手账'};return settle(id,q,appointment,0)}
 const factCheck=tone>=0&&!keepingDistance&&pierMods.memories.answer(id,q);
 // A lookup is a local view of a source, never a second transcript.
 if(factCheck){replyInfo[id]={source:'潮汐时光轴',line:'本机核对 · 不写入在线聊天记录'};return chat(id,[q,factCheck])}
 const savedItem=tone>=0&&pierMods.souvenirs?.answer?.(id,q);
 if(savedItem){replyInfo[id]={source:'故地册',line:'按本人能查到的记录回答 · 本机互动'};return settle(id,q,savedItem,0)}
 const heard=id!=='me'&&tone>=0&&pierMods.circle?.chatFact?.(id,q);
 if(heard){replyInfo[id]={source:'街坊见闻',line:'她亲身经历或听到的事 · 本机回答'};return settle(id,q,heard,0)}
 const fact=profileFact(id,q);
 if(fact){replyInfo[id]={source:'角色资料',line:'根据角色资料回答 · 未调用在线服务'};return settle(id,q,fact,0)}
 if(id!=='me'&&keepingDistance&&S.cool[id]>clock())return settle(id,q,residentReply(id,q,3),3);
 if(id==='me'&&tone>=0){
  const answer=livingAnswer(q);
  if(answer){
   replyInfo.me={source:'她的生活',line:'按小屋和手账的真实记录回答 · 未调用在线服务'};
   if(!livingPose())showLivingPose(/雨衣|窗帘|睡过头|晾干/.test(q)?'tilt':'think',2700);
   return settle(id,q,answer,1)
  }
 }
 const noteReply=letterReply(id,q);if(noteReply&&tone>=0)return settle(id,q,noteReply,1);
 const musicFact=tuneAnswer(id,q);if(musicFact&&tone>=0)return settle(id,q,musicFact,1);
 if(/^我喜欢.{1,35}$/.test(q)&&priority(q)&&!/哪|啥|谁|何时/.test(q))S.facts[id]=q.slice(3);
 if(id!=='me'){
  if(native?.hasAI())return playerRequest(id,q);
  return settle(id,q,pastAnswer(id,q)||residentReply(id,q,e),e)
 }
 const goKeys=[['游泳','swimEntry'],['上床','bed'],['睡觉','bed'],['泡汤','bath'],['灯塔','tower'],['回家','home'],['小屋','home'],['海边','sea'],['海滩','sea'],['窗边','window'],['风铃','window'],['钓鱼','spot'],['牧场','feed'],['温泉','bath'],['烘焙','bake'],['集市','stall'],['商店','shop'],['码头','dock'],['邮局','mail'],...Object.keys(places).filter(k=>places[k].label.length>1).map(k=>[places[k].label,k])];
 if(/愿望|想做什么|想去哪|在想什么/.test(q))return settle(id,q,everydayThought(),0);
 goal=tripIntent(q,goKeys);
 if(!goal&&/(几点|什么时候|何时|多久|时间).*(睡|起床)|睡.*(几点|何时|什么时候|多久)/.test(q))return settle(id,q,sleepInfo(),0);
 if(!goal&&native?.hasAI())return playerRequest(id,q);
 if(!goal){
  const prior=pastAnswer(id,q);if(prior)return settle(id,q,prior,0)
 }
 if(goal==='swimEntry'){settle(id,q,'我去岸边看看，先在浅水里游一会儿。',1);return goSwimming()}
 if(goal)r='好呀，去'+places[goal].label+'，这就动身。';
 else if(/我喜欢什么|我最爱什么/.test(q)&&pierMods.memories.preference(id))r='你说过喜欢'+pierMods.memories.preference(id)+'，我记着呢。';
 else if(/风铃|贝壳呢/.test(q))r=wind?'挂在小屋的窗边。':gift?'送出去了，我记得她很开心。':'一起去沙滩找找？';
 else if(/赚|钱/.test(q))r='茶屋帮工一次 24 枚。要是攒了鱼，去旅舍煮汤更划算。';
 else if(/今天做了|做了什么/.test(q))r=logs[0]||'刚到镇上，正想找人逛逛。';
 if(!r)r=localLine(id,q,e);
 settle(id,q,r,e);if(goal)go(goal)
}
function localLine(id,q,e){
 const prior=pastAnswer(id,q);if(prior)return prior;
 if(id!=='me')return residentReply(id,q,e);
 if(/记得|上次/.test(q)&&recall(id).length)return '我记得，'+recall(id,1)[0];
 if(id==='me'&&troubled())return socialTone(q)>0?'谢谢你。我想慢慢缓一缓。':'我还有点分心，能陪我安静一会儿吗？';
 if(id==='me'&&S.trust<35)return '我还需要一点时间。今天先陪我在这里坐坐，好吗？';
 if(q.startsWith('我喜欢'))return '好，我把「'+q.slice(3)+'」写在本子上了。';
 const voices={me:'主人，',momo:'嗯……',shio:'听，',rin:'哼，',lulu:'嘿嘿，',nana:'唔，',bubble:'噗噗，',sora:'看呀，',yuki:'来，'};
 return voices[id]+(e===3?'让我陪你坐一会儿吧。':e===2?'吓我一跳！还好你在。':e===1?id==='rin'?'别盯着我看啦，耳朵都红了。':'再说一遍好不好？我还想听。':/累|休息/.test(q)?'找张长椅歇歇？我也想吹会儿风。':/晚安|睡/.test(q)?'晚安，明早见。':/你好|在吗/.test(q)?'我在，今天想去哪里呀？':residents.find(v=>v[0]===id)?.[3]||['风把头发吹乱了，陪我慢点走吧。','海风好舒服呀，你今天过得怎么样？','今晚去看灯塔的光，好不好？'][(S.history[id]?.length||0)%3])
}
function settle(id,q,r,e){
 if(!(S.cool[id]>clock())&&socialTone(q)>=0)bond(id);if(id!=='me')count('chat');remember(id,q,r,e);
 if(id==='me'||isHost(id)||map===home&&guest?.id===id||map===town&&!places[id].indoors&&Math.hypot(hero.x-places[id].cx,hero.y-places[id].fy)<5)speak(id,r,7600);
 if(sheet.dataset.open==='chat'&&talkId===id)chat(id)
}
function dispatch(v){
 if(v==='sky'||v.startsWith('sky/'))return trySky(v.split('/')[1]);
 const [a,k,t]=v.split('/');
 if(lift||flight)return;
 if(S.swim){
  if(a==='ashore'){if(!S.energy||condition==='hurt'||condition==='faint')pullOut();else swimBack();return}
  if(a==='swimAI'||a==='auto'){setAuto(!auto);if(!auto){strokes=[];returning=false}waterHud();save();return}
  if(!['close','focus','settings','toggle','set','help'].includes(a)){closePanel();show('点水面游动，长按溟月捞起，点「上岸」游回岸边。');return}
 }
 if(a==='swimming')return goSwimming();
 if(a==='extras'&&$('chatExtras')){
  const area=$('chatExtras'),b=sheet.querySelector('[data-ui="extras"]');
  area.hidden=!area.hidden;b.textContent=area.hidden?'互动 ▾':'收起 ▴';b.setAttribute('aria-expanded',String(!area.hidden));return
 }
 if(a==='hand')return handOver(k,t);
 if(a==='talkHand')return k.startsWith('wander')?roadChat(+k.slice(6)):chat(k);
 if(pierMods[a]?.action)return pierMods[a].action(k,t,v.split('/')[3]);
 if(a==='living')return livingAction(k,t);
 if(a==='houselife')return k?homeLifeAction(k,t):homeLifePanel();
 if(a==='wishlife')return k?ownWishAction(k,t):ownWishPanel();
 if(a==='photolife')return k?photoAction(k,t):photoPanel();
 if(a==='lantern')return lanternAction(k,t);
 if(a==='homebook')return homeAction(k,t);
 if(a==='room')return k==='view'?guestRoom(+t):roomAction(k,t);
 if(a==='letters')return letterAction(k,t);
 if(a==='archive')return ledger(k,t);
 if(a==='shelf')return shelfAction(k,t);
 if(a==='reflect')return reflectNow(k);
 if(a==='pocket')return pocketAction(k,t);
 if(a==='tryShake'){if(!prefs.motion){closePanel();return show(window.whalePC?'请先开启窗口摇动。':'请先开启手机晃动。')}closePanel();if(!shakeTown())show('先站稳，稍后再试。');return}
 if(a==='isle')return islandAction(k,t);
 if(a==='trust')return trustPanel(k);
 if(a==='song')return concertAction(k,t);
 if(a==='book')return bookAction(k,t);
 if(a==='travel')return travelAction(k,t);
 if(a==='days'){
  if(S.echo)return echoArchive();
  if(k==='invite'||k==='weather')return startDay(k);
  if(k==='later'&&S.appointment&&!S.appointment.move)shiftInvite();
  if(k==='skip'&&S.appointment){S.lastOuting='这次没去，改天再见。';closeInvite(S.lastOuting)}
  return islandPanel()
 }
 if(a==='fair'||a==='goods'||a==='atlasSea'||a==='findSea')return fairAction(a,k,t);
 if(condition==='ghost'){
  if(a==='ghostAuto'){closePanel();cancel();setAuto(true);spiritWait=now+500;follow();save();return}
  if(a==='echo'||a==='whisper'){
   if(!seer(k)||map!==town||Math.hypot(hero.x-places[k].cx,hero.y-places[k].fy)>3.5)return go(k);
   closePanel();if(a==='echo')ghostMeeting(k);else conversation(k,'你还能听见我吗？','听得见。慢慢来，我陪你。');return
  }
  if(['trade','berries','buy','claim','hook','ride','eat','praise','gift','favor','again','station','dash'].includes(a))return care()
 }
 if(a==='social')return t==='share'?offerSnack(k):socialize(k,t);
 if(a==='turn')return turnInBed();
 if(a==='rise')return rise();
 if(a==='assist')return assist(k);
 if(a==='favor')return helpResident(k,t);
 if(a==='care')return k?tend(k):care();
 if(a==='mind')return mind();
 if(a==='forget'){const item=S.memories[+k];if(item){const fact=S.facts[item.id];if(fact&&pierMods.memories.cleanNote(item.id,item).includes('我喜欢'+fact))delete S.facts[item.id];S.memories.splice(+k,1)}save();return mind()}
 if(a==='enableMind'||a==='resumeMind'){
  if(!native?.hasAI()){dispatch('ai');return}
  prefs.remoteAuto=a==='resumeMind'||!prefs.remoteAuto;aiError=S.aiError='';abandonPlan();save();return mind()
 }
 if(a==='auto'&&S.danger&&!S.swim&&clock()<S.danger.until&&clock()<S.fullUntil){
  const on=!auto;cancel();S.resumeAfter=false;setAuto(on);closePanel();follow();
  if(on){callForAid();show(rescue?'已经有街坊赶来了。':'溟月会留在原地等人来帮忙。')}
  else{cryForAidUntil=0;voicesOnMap.delete('me');show('已接手，可点状态栏包扎。')}
  save();return
 }
 if(['auto','dash','ride','hook','again','station','eat','gift'].includes(a)&&healthState()&&!(a==='auto'&&['ghost','sad'].includes(condition)))return care();
 if(a==='close'){closePanel();return}
 if(a==='focus'){follow();closePanel()}
 if(a==='chat'){$('hint').hidden=true;chat(k||'me')}
 if(a==='people')roster();
 if(a==='bag')bag();
 if(a==='notes')journal();
 if(a==='map')atlas();
 if(a==='tasks')tasks();
 if(a==='claim')claim(+k);
 if(a==='settings')settings();
 if(a==='help')help();
 if(a==='wisp')return wispGallery();
 if(a==='design'){
  const id=k||'me';loadCast();
  openPanel('角色动作册','<h3>'+people[id][0]+' · 站立、迈步、背面和问候</h3><canvas id="samples" width="800" height="240" data-id="'+id+'"></canvas><div class="row">'+allPeople.map(key=>btn('design/'+key,people[key][0],key===id?'major':'option')).join('')+'</div>'+btn('living/poses','日常动作与表情')+btn('wisp','小幽灵动作')+btn('settings','返回设置'));
  paintSamples()
 }
 if(a==='set'){if(k==='stroll')return;const scroll=sheet.scrollTop;prefs[k]=k==='model'?t:+t;if(k==='model'&&t==='hd')loadCast();if(k==='zoom')follow();resize();settings();sheet.scrollTop=scroll}
 if(a==='toggle'){
  const scroll=sheet.scrollTop;
  if(k==='debug')debug=!debug;
  else if(k==='notify'){if(native){native.notifications(!prefs.notify);prefs.notify=native.notificationsOn()}else return openPanel('安卓通知','请在安卓安装版中开启。')}
  else prefs[k]=!prefs[k];if(window.whalePC&&(k==='notify'||k==='pcQuiet')){save();window.dispatchEvent(new Event('watchchange'))}if(k==='motion')native?.motion?.(prefs.motion);settings();sheet.scrollTop=scroll
 }
 if(a==='ai'){if(native)native.configure();else openPanel('在线 AI','请在安卓安装版中配置服务。')}
 if(a==='eat'&&cake){cake--;nourish(55,'cake');log('吃了一块海莓蛋糕。');bag()}
 if(a==='praise')say(talkId,'你好可爱，今天也很喜欢你！');
 if(a==='gift'&&shells&&map===town&&Math.hypot(hero.x-places[k].x,hero.y-places[k].y)<2.8){shells--;gift=true;bond(k,5);log('把一枚贝壳送给了'+people[k][0]+'。');settle(k,'送你这枚贝壳！','谢谢！我要把它收好。',1)}
 if(a==='auto'){if(resting)return restControl();if(stunned())return;spiritWait=now+1200;let on=!auto;cancel();closePanel();setAuto(on);follow();show(on&&condition==='sad'?'溟月会先独处一会儿，再去找朋友或吃点心。':on&&condition==='ghost'?'溟月会寻找引路人，再去灯塔点灯。':on&&remote()?'已开启 AI 接管，点「接手」停止。':on?daydream.reason:'现在由你带路。')}
 if(a==='dash'){if(stunned())return;const on=!aiming;cancel();aiming=on;paintDash();follow();show(on?'最远 28 格，长距离正面撞击可能耗尽生命。':'取消冲刺',4500)}
 if(a==='station'){const ref=map===town?hero:places[map.id];go(Array.from({length:6},(_,i)=>places['jetty'+i]).sort((a,b)=>Math.hypot(a.gx-ref.x,a.gy-ref.y)-Math.hypot(b.gx-ref.x,b.gy-ref.y))[0].id)}
 if(a==='ride'){if(!S.tools.pass&&!pay(3)){$('fare').textContent='零钱不够，也可以沿栈桥步行。';return}const o=places[k];closePanel();cancel();transit(town,o.gx,o.gy,'front');activity(k)}
 if(a==='hook'&&fishing){
  let f=fishing;fishing=null;let res=catchPrize(f.id,Math.abs(50+47*Math.sin((now-f.at)/430)-f.mid)<f.span);
  openPanel(f.id==='music'?'海风舞台':'钓鱼结果','<p class="paper">'+res+'</p>'+btn('again/'+f.id,'再来一次','major')+' '+btn('bag','看背包'))
 }
 if(a==='again')minigame(k);
 if(a==='trade'){earn(S.fish*22+S.pearl*31);S.fish=S.pearl=0;market()}
 if(a==='berries'){earn(S.berry*8);S.berry=0;market()}
 if(a==='buy'&&!S.tools[k]){if(pay(+t)){S.tools[k]=true;market()}else $('tradeInfo').textContent='还差 '+(+t-cash)+' 枚贝壳币。'}
 save();refreshHud()
}
$('hint').onclick=()=>{$('hint').hidden=true;if($('hint').dataset.journal)return journal();chat('me')};
document.addEventListener('click',e=>{
 if(document.readyState==='loading'||$('boarding'))return;
 const b=e.target.closest('button');if(!b)return;enableSounds();
 if(b.dataset.go)go(b.dataset.go);
 if(b.dataset.ui)dispatch(b.dataset.ui)
});
window.systemChanged=()=>{prefs.notify=!!native?.notificationsOn();if(sheet.dataset.open==='settings')settings();save()};
window.backGame=()=>{if(!sheet.hidden){closePanel();return true}if(aiming){cancel();return true}if(camera.pan){follow();return true}return false};
document.addEventListener('keydown',e=>{if(e.key==='Escape')backGame()});
