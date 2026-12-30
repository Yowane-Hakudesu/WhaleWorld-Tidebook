// Bed numbers describe the inn. A home, an account and a diary belong to the person.
const innGuests=()=>S.isle.locals.filter(v=>!v.home);
const hasInnBed=()=>innGuests().length<beds;
const guestHome=v=>v?.home?cottageKey(v.home):pierMods.leases?.address?.(v)||'inn';
const homeTitle=v=>v?.home?maps[guestHome(v)].name:'星灯旅舍';
const guestBedtime=()=>{const h=new Date(clock()).getHours();return h>=22||h<7};
const guestAddress=v=>v.home?homeTitle(v):'星灯旅舍 '+(v.bed+1)+' 号房';
const homeOwner=n=>S.isle.locals.find(v=>v.home===n);
const houseReserved=(n,except)=>S.isle.locals.find(v=>v!==except&&(v.home===n||v.outing?.kind==='move'&&v.outing.house===n));
const atHome=v=>!v.journey&&tenantRoom(v)===guestHome(v);
const streetGuest=id=>S.travel.list.find(w=>w.id===id);
const companionOf=w=>S.isle.locals.find(g=>g.outing?.kind==='aid'&&g.outing.target===w.id);
const homeFee=12;
const coatTitles=['海风水手服','橘贝针织衫','麦田草帽裙','山茶红斗篷'];
const shelfGoods=['ribbon','chart','stamp','jam'];
const lanternStock=['meadow','camellia',...shelfGoods];
const ownedCoat=(v,n)=>n===v.look||[2,3].includes(n)&&!!(v.clothes&(1<<n));
const guestCoat=v=>ownedCoat(v,v.wear)?v.wear:v.look;
const boughtBy=(v,k)=>lanternStock.indexOf(k)<2?ownedCoat(v,lanternStock.indexOf(k)+2):!!v.keeps?.[k];
const lanternLabel=k=>wares[k]?.[0]||coatTitles[lanternStock.indexOf(k)+2];
const lanternPrice=k=>wares[k]?price(k):(k==='meadow'?8:10)+fairSlot()%3;
const lanternRemaining=k=>wares[k]?remains(k):3-(fairDay().bought[k]||0);
const shelfCode=k=>20+shelfGoods.indexOf(k);
const bloomReward=16,bloomSeconds=14;
const bloomCount=v=>v.bloomDay>=workDay(clock())?v.blooms||0:0;
const activeBloom=()=>S.isle.locals.find(v=>v.outing?.kind==='bloom');
const journeyLengths=[120000,6*3600000,86400000,3*86400000];
const voyageTimes=['近海一圈 · 2 分钟','搭半日船 · 6 小时','住一晚 · 1 天','慢慢旅行 · 3 天'];
const passagePlaces=[
 ['白帆盐港','盐仓旁的白帆叠在一起。风把茶香吹散了，海鸟还记得那支小曲。','stamp'],
 ['北岸渔村','羊群沿着雪线走。背风的小石头下面，果真开出了一朵粉色的小花。','berry'],
 ['青礁码头','渔网上的结还是老样子。阳光一照，网眼里像是藏了许多蓝色的小星星。','glass'],
 ['回声海峡','灯光扫到海面时，水下也响起了歌声。一声长，两声短，我全记下来了。','shell'],
 ['红薯山谷','山路旁的小炉子又生火了。暖烘烘的甜味一直跟到码头。','cake'],
 ['木帆船坞','推开木门就是松木香。师傅让我在一张旧图纸上，添了一条回鲸湾的航线。','chart']
];
function renumberBeds(){
 let n=0;
 for(const v of S.isle.locals){
  const bed=v.home?-1:n++;
  if(v.bed===bed)continue;
  v.bed=bed;
  const s=dailyRoutes.get(v.id);
  if(s?.room==='inn'&&!v.outing&&!v.trial&&!v.drop){s.retry=clock();s.until=clock()}
 }
 S.isle.wing=clamp(S.isle.wing||0,0,Math.max(0,Math.ceil(n/6)-1))
}
function journalPage(v,line,stamp=clock(),kind='travelerDiary'){
 if(!v||!line)return;
 const row=entry(kind,visitorId(v),short(line,236),stamp);
 if(!storeEntries([row]))return false;
 if(kind==='travelerDiary')v.journalAt=stamp;
 return true
}
function guestReflection(v,kind){
 const [place,,skill,wish]=oldTrades[v.story],job=openings[v.job];
 switch(kind){
 case 'arrival':return (v.rescued?'在这里醒来，身上已经没有那么疼了。':'领到了一把小钥匙。')+'从'+place+'带来的'+roomKeepsakes[v.story][0]+'有了安放的地方。'+(v.aidFrom?'是'+travelName(v.aidFrom)+'在路上照顾了我。':'溟月为我留了位置。');
 case 'job':return job?'今天接下了'+maps[job[0]].name+'的'+shiftNames[v.shift]+'。'+(v.job===favoriteJob(v)?wish:'我擅长'+skill+'，这次也想学学'+job[1]+'。'):'';
 case 'trial':return v.trial?'我把第一次在'+maps[trialRoom(v.trial)].name+'做的'+craftNames[v.trial.job]+'收了起来。手心还有一点发热。':'';
 case 'payFirst':return '第一次拿到工钱，原来把一件事从头到尾做好，是这样的心情。想给溟月带一份甜的。';
 case 'pay':return v.shifts>=3?'数完了今天的工钱，忽然发现自己已经是熟手啦。现在有 '+v.savings+' 枚，得好好想想怎么用。':'第一班工钱装进了口袋。我来回数了两次，'+v.savings+' 枚。想给溟月带一份甜的。';
 case 'friend':return v.shared?'今天见到了'+travelName(v.shared.id)+'。'+v.shared.line.split('，').slice(1).join('，')+'在鲸湾有人惦记，真好。':'';
 case 'decorate':return '把窗边的桌子收拾了出来。今晚睡前，想再看看那片海。';
 default:return ''
 }
}
// A short page composed at the actual bed or windowsill. Only this person's own facts are used.
const writingSeconds=5;
const writtenToday=v=>v.entryDay>=workDay(clock());
function journalSeat(v){
 const room=guestHome(v);
 if(!v.home){const [x,y]=station(v,room);return {room,x,y}}
 const table=places['album'+v.home];
 return {room,x:table.gx+(table.gx>6?-2:2),y:table.gy+1}
}
function penThought(v,t){
 const day=workDay(t),sky=seaWeather(),home=homeTitle(v),at=new Date(t).getHours();
 const sounds={
  '晴':at>=19||at<6?'窗外没有云，今天的星星一颗一颗，都看得好清楚。':'窗格把日光切成几块，落在我的纸上。',
  '薄雾':'屋檐上挂了一排小水珠。窗外的路淡得像一幅铅笔画。','细雨':'细雨敲着窗，我写一个字，它就答一声。',
  '大风':'风把纸角掀起来好几次。我用钥匙压住，终于能接着写了。','雷雨':'远处的雷响了一声，笔尖跟着跳了一下。',
  '大雾':'起雾了，看不清街尽头的招牌，脚步声倒比平常清楚。',
  '鲸歌极夜':'窗外的鲸歌很低。我把它画成了一排长长短短的浪。','黑潮风暴':'风把窗框吹得直响。我想把心里担忧的事慢慢写完。',
  '赤雾蜃潮':'窗外那片红雾，像极了一封还没有拆开的信。'
 };
 const bits=['我在纸上画了'+roomKeepsakes[v.story][0]+'。不知'+oldTrades[v.story][0]+'此刻是什么天气。',
  '我把「'+home+'」写在页脚。这行字已经越来越顺手了。',
  '收笔的时候，尾巴差点把本子扫下去。明天要记得给它多留点位置。'];
 if(v.keeps?.[v.lastItem])bits.push('想给'+lanternLabel(v.lastItem)+'找个合适的位置。窗边，还是床头呢？');
 if(v.job>=0)bits.push('想到下一次去'+maps[openings[v.job][0]].name+openings[v.job][1]+'，我在掌心悄悄练了一遍。');
 if(v.aidTo)bits.push('想起了把面包分给'+travelName(v.aidTo)+'的那天。希望她也有个暖和的地方歇脚。');
 if(v.shared)bits.push('下次遇到'+travelName(v.shared.id)+'，我想先和她打招呼。');
 if(v.thanked)bits.push('不知道溟月还记不记得那块海莓蛋糕。下次见面，我想问问她。');
 if(v.post)bits.push('那张从'+passagePlaces[v.post.place][0]+'寄出的明信片，边角有没有被海风吹皱呢？');
 const end=v.thanked&&workDay(v.thanked)===day?'今天最想记住的，是把海莓蛋糕递到溟月手里的那一刻。':
 v.bloomDay===day?'今天在花摊包了 '+v.blooms+' 束花，指尖好像还留着花香。':
 v.shared?.day===localDate(t)?'碰见'+travelName(v.shared.id)+'时，我才发觉，在这里已经有了熟悉的脸。':bits[(day+v.id)%bits.length];
 return (sounds[sky]||'我翻到了一页干净的纸。')+end
}
function rememberPage(v,q){
 const favorite=/珍藏|星标|收藏/.test(q);
 const keys=lookupKeys(q.replace(/日记|哪一页|那一页|怎么写|写了|珍藏|星标|收藏|有关|关于|这页|那页|最近|最新/g,' '));
 const spec={kind:'travelerDiary',actor:visitorId(v),active:true,star:favorite,limit:1};
 const best=keys.length?records({...spec,keys})[0]:null;
 if(best&&keys.some(k=>best.body.toLowerCase().includes(k)))return '翻到了，是 '+localDate(best.stamp)+' 的这一页。「'+best.body+'」';
 const last=records(spec)[0];
 return last?(favorite?'这是我珍藏的一页。':'最近写下了这么一句。')+last.body:favorite?'还没有珍藏的日记呢。':'等静下来，我想把今天记下来。'
}
function beginDiary(v){
 if(v.journalAt)return;
 journalPage(v,'我是'+travelName(v.id)+'。从'+oldTrades[v.story][0]+'来到这里，'+origins[v.story]+'还记得在星灯旅舍住下的第一天。'+(v.rescued?'有人在我最难熬的时候伸出了手。':''),v.settled);
 if(v.job>=0)journalPage(v,'如今我在'+maps[openings[v.job][0]].name+'上班，已经做过 '+v.shifts+' 班。把这一页当成新的开始。')
}
function guestMilestone(v,summary,thought,kind='life'){
 homeEvent(v,summary,kind);
 if(thought)journalPage(v,thought)
}
function loadLantern(){
 const a=S.isle,occupied=new Set();
 a.allowGiving??=false;a.allowShopping??=false;a.allowHelp??=true;
 nextLantern=0;nextNeighborChoice=now+7200;lanternLast=clock();lastGuestRefresh=0;
 for(const v of a.locals){
  if(v.home&&(!lanternHomes[v.home-1]||occupied.has(v.home)))delete v.home;
  if(v.home)occupied.add(v.home);
  if(v.outing?.room==='town')clearNewPlot(v.outing);
  if(v.trial?.room==='town')clearNewPlot(v.trial);
  if(v.drop?.room==='town')clearNewPlot(v.drop);
  if(!v.journalAt&&v.settled)beginDiary(v);
  if(v.journey)checkVoyage(v,clock())
 }
 for(const w of S.travel.list)if(roadAlive(w)&&!w.water)clearNewPlot(w);
 renumberBeds()
}
function residenceSign(n){
 const v=homeOwner(n);
 if(v)return guestRoom(v.id);
 const moving=houseReserved(n);
 if(moving)return lanternPage(moving);
 openPanel(maps[cottageKey(n)].name,'<p class="paper">'+lanternHomes[n-1][5]+' 目前还没有人住。想邀请朋友来这里安家，可以去星灯旅舍看看。</p>'+btn('isle/folk','星灯旅舍','major'),'vacantHouse')
}
function activeLook(v){
 if(v.journey||v.outing?.kind==='sail'||v.outing?.kind==='return')return 14;
 if(v.outing?.kind==='bloom')return 15;
 if(v.outing)return pierMods.leases?.workLook?.(v)??guestCoat(v);
 if(v.trial&&trialPresent(v.trial,clock()))return v.trial.job+4;
 if(pierMods.leases?.isFestive?.(v))return v.look===1?17:16;
 return todayWork(v)?v.job+4:guestCoat(v)
}
function lookTitle(i){
 if(i===16||i===17)return i===16?'潮花浴衣':'橘花浴衣';
 return i<4?coatTitles[i]:i===14?'远行背包':i===15?'花摊围裙':maps[openings[i-4][0]].name+'制服'
}
function lanternFact(v,q){
 if(!v.settled)return '';
 if(/衣服|穿的|衣裳|打扮|装扮|衣柜/.test(q))return '今天穿的是'+lookTitle(activeLook(v))+'。'+(v.clothes?'有些新衣是我自己攒钱挑的。':'我还想攒钱挑一件新的。');
 if(/住哪|住在|家在哪|搬家|房子|几号房|房间在哪/.test(q))return '我住在'+guestAddress(v)+'。'+(v.home?lanternHomes[v.home-1][5]:'房间在 '+(Math.floor(v.bed/6)+1)+' 楼。');
 if(/报答|报恩|蛋糕送|回礼/.test(q))return v.thanked?'我在海盐烘焙坊买过一份蛋糕，亲手交给溟月了。':'想用自己赚的工钱给溟月买一份海莓蛋糕。';
 if(/谁.*带路|谁.*带.*旅舍/.test(q)&&v.guideId)return '是'+travelName(v.guideId)+'一路陪着我走到星灯旅舍的。';
 if(/谁帮|谁带路|谁.*帮助我|帮过你|帮你|给你.*面包/.test(q)&&v.aidFrom)return '是'+travelName(v.aidFrom)+'在路上照顾了我。那时候有人肯停下来，心里就暖了。';
 if(/帮了谁|帮助过谁|照顾过谁/.test(q)&&v.aidTo)return '那天遇到了'+travelName(v.aidTo)+'。我也记得自己刚到这里的样子。';
 if(/旅行|明信片|出海/.test(q))return v.post?'我收好了从'+passagePlaces[v.post.place][0]+'寄回的明信片。'+passagePlaces[v.post.place][1]:'我想搭船去看看海的另一边。';
 if(/日记/.test(q))return rememberPage(v,q);
 if(/买了什么|购物|买过/.test(q))return v.lastItem?'上次去海风杂货铺，我买了'+lanternLabel(v.lastItem)+'。':'还没挑好。等攒够钱再去逛逛。';
 return ''
}
