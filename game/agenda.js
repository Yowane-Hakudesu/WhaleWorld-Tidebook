// Appointments are local, consensual and independent of short island invites.
// No model text, executable destination, path or live timer is a saved command.
(()=>{
'use strict';
const MIN=60000,DAY=86400000,GRACE=15*MIN,GAP=30*MIN,MAX=8;
const sites={
 tower:['潮汐灯塔门前',/灯塔|燈塔|\blight\s*house\b/],
 fountain:['广场喷泉',/喷泉|廣場|广场|\b(?:square|fountain|plaza)\b/],
 sea:['月牙海滩',/海边|沙滩|海滩|海灘|月牙湾|\b(?:beach|seaside|shore)\b/],
 dock:['旧码头',/码头|碼頭|\b(?:old dock|dock|wharf)\b/],
 bench:['广场长椅',/长椅|椅子|\bbench\b/],
 farm:['小菜园',/菜园|菜地|\b(?:garden|vegetable patch)\b/],
 spring:['温泉山泉',/山泉|泉水|\bspring\b/],
 berry:['海莓田',/海莓田|海莓地|牧场|\b(?:berry field|farm|pasture)\b/],
 pier:['星屿海钓台',/钓台|钓鱼台|\b(?:fishing pier|pier)\b/],
 wishing:['许愿树',/许愿树|许愿林|\bwishing tree\b/],
 tea:['竹影茶屋门前',/茶屋|茶馆|茶店|\b(?:tea\s*house|tea shop)\b/],
 bakery:['海盐烘焙坊门前',/烘焙坊|面包店|\bbakery\b/],
 post:['蓝鸥邮局门前',/邮局|\bpost office\b/],
 museum:['鲸歌展馆门前',/展馆|博物馆|水族馆|\b(?:museum|aquarium)\b/],
 inn:['星灯旅舍门前',/旅舍|旅馆|\b(?:inn|hotel)\b/],
 home:['鲸鱼小屋门前',/小屋|小家|家门口|\b(?:home|cottage)\b/]
};
const allies={momo:'沫沫|momo',lulu:'露露|lulu',shio:'小汐|汐|shio',rin:'凛|rin',yuki:'雪|yuki',nana:'娜娜|nana',bubble:'泡泡|bubble',sora:'空|sora'};
const lessons={
 early:['早起','清晨在小床自然醒来，或八点前完成一项生活小事。'],
 care:['关心街坊','探望、帮忙、分享点心，或按约碰面。'],
 roam:['喜欢探索','观察生灵、参与岛上活动，或完成海边观察。'],
 nest:['留心小家','亲自整理房间、布置陈列，或写完路线手记。'],
 music:['喜欢乐声','参加合奏、写曲，或记下潮音。'],
 baking:['厨房手艺','在茶屋和烘焙坊交班，或到开门的柜台观摩。'],
 tides:['识潮本领','在灯塔、展馆、海滩交班，或亲自做海岸观察。'],
 hosting:['待客本领','在邮局、牧舍、前台交班，或陪街坊散步。']
};
const training=['baking','baking','tides','tides','hosting','tides','hosting','hosting'];
const interests=['care','roam','nest','music'];
const stops={
 waves:['sea','拓一枚贝壳的纹样','seashell','tides','roam'],
 harbor:['dock','听一阵潮声','think','tides','music'],
 lens:['scope','用望远镜辨航道','inspect','tides','roam'],
 fresh:['berry','看看海莓的成色','inspect','baking','roam'],
 bread:['bake','在柜台观摩揉面','compare','baking','nest','bakery'],
 tea:['serve','看一壶茶怎么泡','inspect','baking','nest','tea'],
 spring:['spring','听山泉滴答响','think','tides','music'],
 greet:['fountain','与街坊在喷泉边见面','wave','hosting','care'],
 stroll:['bench','陪街坊在长椅边歇脚','smile','hosting','care'],
 album:['table','把见闻写进手记','write','','nest']
};
const tracks={
 lighthouse:['沿着潮声去灯塔','waves harbor lens album',2,'海岸'],
 kitchen:['海莓面包的香气','fresh bread album',1,'烘焙'],
 tea:['听泉水，学泡茶','spring tea album',0,'茶屋'],
 company:['广场上的散步约会','greet stroll album',13,'街坊'],
 echoes:['海风与泉声','harbor spring album',15,'声音'],
 custom:['自己的小路线','',14,'自选']
};
const reasons={
 hold:'已经暂停，完成的步骤都留着。',late:'错过了见面时间，可以改天再约。',sleep:'休息优先，醒来后再接着走。',rain:'风雨天先在屋里等一等。',safety:'先让溟月安全上岸，安顿好了再出发。',
 tired:'先补充体力和饱食，再接着走。',occupied:'手头还有事，等忙完或停稳再走。',closed:'柜台没有营业，等店员当班后再来。',
 friend:'街坊走不开，等她散步时再约吧。',path:'前面暂时走不通，等路口空下来再试。',clock:'游戏时间有变化，等你回来再继续。',changed:'这里有变化，重新看一下手账吧。'
};
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const rec=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const many=a=>Array.isArray(a)?a:[];
const positive=n=>Number.isSafeInteger(n)&&n>0;
const stamp=n=>positive(n)&&n<=8640000000000000;
const source=v=>typeof v==='string'&&/^bay:[\w-]+:[\w_-]{1,155}$/.test(v)?v:'';
const whoOK=k=>k==='me'||own(allies,k)&&residentKeys.includes(k);
const name=id=>id==='me'?'溟月':people[id]?.[0]||'街坊';
const spot=k=>sites[k]?.[0]||'约好的地方';
const social=k=>k==='greet'||k==='stroll';
const A=()=>S.agenda;
const human=()=>!paused&&!document.hidden&&!window.pcBackground&&!$('boarding');
const date=t=>localDate(t).slice(5).replace('-','.')+' '+timeLabel(t);
const weekday=t=>'周'+'日一二三四五六'[new Date(t).getDay()];
const fullDate=t=>localDate(t)+' '+weekday(t)+' '+timeLabel(t);
const localDay=t=>{const d=new Date(t);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const times=t=>new Date(t).getHours()*60+new Date(t).getMinutes();
const scheduled=id=>A()?.dates.find(a=>a.id===id);
const unwell=()=>healthState()||condition||S.danger||S.swim||stunned()||flight||lift||rescue||fear();
const safeId=()=>++A().serial;
const privateFact=(key,place,title,body,who='me',previous='')=>bayEvent({
 kind:'agenda',actors:who==='me'?['hero']:['hero',who],key,place,title,body,source:previous,scope:'private'
});
let proposal=null,selection=null,journey=null,advice=null,serial=0,checkAt=0,announceAt=0,highlight=0,loaded=false;
const routeOK=(title,steps,who)=>own(tracks,title)&&Array.isArray(steps)&&steps.length>=2&&steps.length<=5&&
 steps.every(k=>own(stops,k))&&new Set(steps).size===steps.length&&steps.at(-1)==='album'&&
 (title==='custom'||steps.join(' ')===tracks[title][1])&&(steps.some(social)?own(allies,who):who==='me');
function readAppointment(v){
 if(!rec(v)||!positive(v.id)||v.id>1e10||!positive(v.rev)||v.rev>1e8||!stamp(v.due)||!stamp(v.at)||
   !own(sites,v.where)||!whoOK(v.who)||v.due<=v.at||v.due-v.at>32*DAY||times(v.due)<420||times(v.due)>=1320)return;
 return {id:v.id,rev:v.rev,due:v.due,at:v.at,where:v.where,who:v.who,reason:own(reasons,v.reason)?v.reason:v.reason===''?'':'hold',source:source(v.source)}
}
function readRoute(v,done=false){
 if(!rec(v)||!positive(v.id)||v.id>1e10||!stamp(v.at)||!routeOK(v.title,v.steps,v.who))return;
 const out={id:v.id,at:v.at,title:v.title,steps:v.steps.slice(),who:v.who,proof:[],reason:'hold'};
 for(const r of many(v.proof).slice(0,v.steps.length)){
  if(!rec(r)||r.key!==out.steps[out.proof.length]||!stamp(r.at)||r.at<(out.proof.at(-1)?.at||v.at)||
    typeof r.note!=='string'||!r.note||r.note.length>90)return;
  out.proof.push({key:r.key,at:r.at,note:r.note,source:source(r.source)})
 }
 if((out.proof.length===out.steps.length)!==done)return;
 return out
}
function init(){
 const o=rec(S.agenda)?S.agenda:{},s=S.agenda={version:1,dates:[],log:[],books:[],days:{},serial:0,auto:false};
 journey=proposal=selection=advice=escort=null;checkAt=0;announceAt=now+2800;highlight=0;loaded=true;
 if(positive(o.serial)&&o.serial<1e10)s.serial=o.serial;
 const ids=new Set();
 for(const v of many(o.dates).slice(0,MAX)){
  const a=readAppointment(v);
  if(!a||ids.has(a.id)||s.dates.some(b=>Math.abs(a.due-b.due)<GAP))continue;
  if(clock()>a.due+GRACE)a.reason='late';
  if(clock()<a.at)a.reason='clock';
  if(a.due<=clock()&&!a.reason)a.reason='hold';
  s.dates.push(a);ids.add(a.id)
 }
 for(const v of many(o.log).slice(0,16)){
  const a=readAppointment(v);
  if(!a||ids.has(a.id)||!stamp(v.end)||!['met','cancel'].includes(v.result))continue;
  s.log.push({...a,result:v.result,end:v.end});ids.add(a.id)
 }
 for(const v of many(o.books).slice(0,6)){
  const r=readRoute(v,true);
  if(!r||ids.has(r.id))continue;
  s.books.push(r);ids.add(r.id)
 }
 const route=readRoute(o.route);
 if(route&&!ids.has(route.id)){s.route=route;ids.add(route.id)}
 s.serial=Math.max(s.serial,...ids);
 s.auto=o.auto===true&&o.version===1&&s.dates.length===o.dates?.length&&s.serial===o.serial;
 const today=localDay(clock());
 if(rec(o.days))for(let d=today-27;d<=today;d++){
  const list=many(o.days[d]).slice(0,8).filter(k=>own(lessons,k));
  if(list.length)s.days[d]=Array.from(new Set(list))
 }
 if(!sheet.hidden&&sheet.dataset.open==='agenda')menu();
 if(!sheet.hidden&&sheet.dataset.open==='chat')chatStrip(talkId)
}

// Restrict the language recognizer to a single local time and a single
// known destination. Missing or ambiguous slots go back to the speaker.
const englishNumbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const weekNames='sun mon tue wed thu fri sat'.split(' ');
const noTime='请写清日期和几点见，比如「明天下午三点到灯塔」。';
const ambiguous='我没听清是上午还是下午。可以写“下午三点”或“15:00”。';
const badTime='日期或时间不对，检查一下日历和钟点吧。';
const several='这回先约一个时间和一个地方吧。';
const safeWords=s=>String(s||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
function chineseDigits(v){
 const d=ch=>'零一二三四五六七八九'.indexOf(ch);
 const s=v.replace(/〇/g,'零').replace(/两/g,'二');
 if(/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(s)){
  const [a,b]=s.split('十');return String((a?d(a):1)*10+(b?d(b):0))
 }
 if(s.includes('十'))return '999';
 return [...s].map(d).join('')
}
function normalized(raw){
 return safeWords(raw).replace(/今早/g,'今天早上').replace(/今晚/g,'今天晚上')
  .replace(/明早/g,'明天早上').replace(/明晚/g,'明天晚上').replace(/明儿/g,'明天')
  .replace(/禮拜|礼拜|星期/g,'周').replace(/點/g,'点').replace(/時/g,'时').replace(/分鐘/g,'分钟')
  .replace(/([〇零一二三四五六七八九十两]+)(?=年|月|[日号点时分刻]|个?半?小时|天后)/g,chineseDigits)
  .replace(/([点时])([零〇一二三四五六七八九十两]+)(?=[分\s去在和到，,。]|$)/g,(_,k,n)=>k+chineseDigits(n))
  .replace(/(\d+)个半小时后/g,(_,n)=>(+n*60+30)+'分钟后')
  .replace(/半(?:个)?小时后/g,'30分钟后').replace(/(\d+)刻钟后/g,(_,n)=>(+n*15)+'分钟后')
  .replace(/([ap])\.\s*m\.?/g,'$1m').replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/g,v=>String(englishNumbers.indexOf(v)))
  .replace(/\b(twenty|thirty|forty|fifty)(?:[- ]([1-9])\b)?/g,(_,w,n)=>String(({twenty:20,thirty:30,forty:40,fifty:50})[w]+(+n||0)))
  .replace(/\bhalf an hour\b/g,'30 minutes').replace(/\ban hour\b/g,'1 hour')
  .replace(/\bhalf past (\d{1,2})\b/g,'$1:30').replace(/\bquarter past (\d{1,2})\b/g,'$1:15')
  .replace(/\bquarter to (\d{1,2})\b/g,(_,h)=>((+h+10)%12+1)+':45')
  .replace(/\b(?:at )?noon\b/g,'12:00').replace(/\btonight\b/g,'today evening')
  .replace(/\bthis (morning|afternoon|evening)\b/g,'today $1').replace(/\b(?:the )?day after tomorrow\b/g,'后天')
}
function exactDay(y,m,d){
 if(!(y>=1970&&y<9999&&m>=1&&m<=12&&d>=1&&d<=31))return 0;
 const dt=new Date(y,m-1,d,12,0,0,0);
 return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d?+dt:0
}
function parseWhen(text,fallback=0){
 let q=normalized(text);
 const t=clock(),today=new Date(t),dates=[],rel=[],clocks=[];
 const shift=n=>+new Date(today.getFullYear(),today.getMonth(),today.getDate()+n,12);
 if(/下下周|上周|每周|隔周|去年|前年|后年|\b(?:last|every|each)\b|或(?:者)?都行/.test(q))return {error:'先约一次，写一个具体日期吧。'};
 const addDate=(y,m,d)=>{
  if(!y)y=today.getFullYear()+(m*32+d<(today.getMonth()+1)*32+today.getDate()?1:0);
  dates.push(exactDay(y,m,d));return ' '
 };
 if(/时区|北京时间|夏令时|(?:gmt|utc|pst|edt|est|cst|bst|cet)\b|:\d+:\d+|\d+\s*[-~至到]\s*\d+\s*(?:点|时|am|pm)/.test(q))return {error:'按本机时间约一个具体钟点就好。'};
 q=q.replace(/(?:再过|过)?(\d+)(?:个)?(小时|分钟)(?:以|之)?后/g,(_,n,u)=>{rel.push(+n*(u==='小时'?60:1));return ' '})
  .replace(/\bin\s+(\d+)\s*(minutes?|mins?|hours?|hrs?)\b/g,(_,n,u)=>{rel.push(+n*(u[0]==='h'?60:1));return ' '})
  .replace(/(\d+)\s*(minutes?|mins?|hours?|hrs?)\s+(?:later|from now)\b/g,(_,n,u)=>{rel.push(+n*(u[0]==='h'?60:1));return ' '})
  .replace(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/g,(_,y,m,d)=>addDate(+y,+m,+d))
  .replace(/(?:今年|明年)(?=\d{1,2}月)/g,v=>String(today.getFullYear()+(v==='明年'?1:0))+'年')
  .replace(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})[号日]/g,(_,y,m,d)=>addDate(+y,+m,+d))
  .replace(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/g,(_,s,d,y)=>addDate(+y,months.indexOf(s.slice(0,3))+1,+d))
  .replace(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?(?:,?\s+(\d{4}))?\b/g,(_,d,s,y)=>addDate(+y,months.indexOf(s.slice(0,3))+1,+d))
  .replace(/大后天|后天|今天|明天|\b(?:today|tomorrow)\b/g,s=>{dates.push(shift(({今天:0,today:0,明天:1,tomorrow:1,后天:2,大后天:3})[s]));return ' '});
 function week(day,period){
  let delta=(day+6)%7-(today.getDay()+6)%7;
  if(period==='下'||period==='next')delta+=7;
  if(!period&&delta<0)delta+=7;
  dates.push(shift(delta));return ' '
 }
 q=q.replace(/(本|这|下)?周([日天一二三四五六1-7])/g,(_,p,d)=>week(/\d/.test(d)?+d%7:d==='天'?0:'日一二三四五六'.indexOf(d),p))
  .replace(/\b(?:(next|this)\s+)?(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)\b/g,(_,p,d)=>week(weekNames.indexOf(d.slice(0,3)),p));
 if(dates.length>1||rel.length>1)return {error:several};
 if(/今年|明年|昨天|上周|下下周|下个月|周末|前天|每[周日天]|\d[年月号]|\d+\/\d+|yesterday|last week|every day|weekend|next week|next month|\d+-\d+|\d+天后/.test(q))return {error:'请写明具体日期，例如 2027-01-12 或下周三。'};
 const periods=q.match(/凌晨|早上|上午|早晨|中午|下午|傍晚|晚上|晚间|(?:a|p)m\b|\b(?:morning|afternoon|evening|night)\b/g)||[];
 const morning=periods.some(x=>/凌晨|早上|上午|早晨|^am$|morning/.test(x));
 const noon=periods.includes('中午'),later=periods.some(x=>/下午|傍晚|晚上|晚间|^pm$|afternoon|evening|night/.test(x));
 if((morning?1:0)+(later?1:0)+(noon?1:0)>1)return {error:badTime};
 if(/(?:迟些|以后再|先别|几点|几时|左右|前后|大概|差不多|\b(?:around|approximately|maybe)\b)/.test(q))return {error:noTime};
 if(/\b(?:half|quarter)\b|[点时]\s*(?:过|差)|[点时]\d+分(?:半|钟)|\d+(?:时|点)\d+[十刻]/.test(q.replace(/[13]刻/g,'分')))return {error:noTime};
 q=q.replace(/(\d{1,2})\s+([0-5]\d)\s*((?:a|p)m\b)/g,'$1:$2 $3');
 const got=(h,m,form)=>{clocks.push([+h,+m,form]);return ' '};
 q=q.replace(/(\d+)\s*:\s*(\d+)/g,(_,h,m)=>got(h,m,m.length===2?'full':'bad'))
  .replace(/(\d+)\s*[点时](?:钟)?\s*(半|[13]刻|\d+(?:分)?)?/g,(_,h,m)=>got(h,m==='半'?30:m==='1刻'?15:m==='3刻'?45:m?m.replace('分',''):0,'hour'))
  .replace(/(\d+)\s*(?:o['’]?clock|am|pm)\b/g,(_,h)=>got(h,0,'hour'))
  .replace(/\bat\s+(\d+)\b/g,(_,h)=>got(h,0,'hour'));
 if(!clocks.length&&periods.length)q=q.replace(/(\d+)/g,(_,h)=>got(h,0,'hour'));
 if(clocks.length>1||rel.length&&(clocks.length||dates.length||periods.length))return {error:several};
 if(/\d|[零一二三四五六七八九十两]点|分半|刻钟/.test(q))return {error:badTime};
 if(rel.length)return rel[0]>=1&&rel[0]<=31*1440?{at:t+rel[0]*MIN}:{error:badTime};
 if(!clocks.length&&!(dates.length&&fallback&&!periods.length))return {error:noTime};
 const [raw,m,form]=clocks[0]||[new Date(fallback).getHours(),new Date(fallback).getMinutes(),'full'];
 if(form==='bad'||raw>23||m>59||raw<0||m<0||periods.length&&(!raw||raw>12)||noon&&![1,11,12].includes(raw))return {error:badTime};
 if(!periods.length&&form==='hour'&&raw>=1&&raw<7)return {error:ambiguous};
 const h=later||noon&&raw===1?raw%12+12:morning?raw%12:raw;
 const base=dates.length?dates[0]:fallback||t;
 if(!base)return {error:badTime};
 const d=new Date(base);d.setHours(h,m,0,0);
 if(d.getHours()!==h||d.getMinutes()!==m||localDay(+d)!==localDay(base))return {error:badTime};
 return {at:+d}
}

function reschedule(text,old){
 // An offset belongs to the existing appointment. “改到一小时后” is
 // deliberately different from “推迟一小时”.
 const q=normalized(text).replace(/(\d+)个半小时/g,(_,n)=>(+n*60+30)+'分钟')
    .replace(/半(?:个)?小时/g,'30分钟').replace(/(\d+)刻钟/g,(_,n)=>(+n*15)+'分钟');
 const m=/(提前|推迟|延后|往前挪|往后挪)\s*(\d+)(?:个)?(小时|分钟|天)(?!后|以后|之后)/.exec(q)||
    /\b(earlier|later|postpone|delay)(?:\s+(?:the|my|our))?(?:\s+(?:appointment|meeting|date))?\s+(?:by\s+)?(\d+)\s+(minutes?|hours?|days?)\b/.exec(q);
 const last=!m&&/\b(\d+)\s+(minutes?|hours?|days?)\s+(earlier|later)\b/.exec(q);
 if(!m&&!last)return parseWhen(text,old.due);
 const [match,op,v,unit]=m||[last[0],last[3],last[1],last[2]];
 if(/\d|今天|明天|后天|上周|下周|下午|上午|晚上|today|tomorrow|next|morning|afternoon|evening/.test(q.replace(match,'')))return {error:several};
 const n=+v*(/提前|往前|earlier/.test(op)?-1:1);
 if(!n||Math.abs(n)>31*1440)return {error:badTime};
 const d=new Date(old.due);
 if(/天|day/.test(unit))d.setDate(d.getDate()+n);
 else d.setMinutes(d.getMinutes()+n*(/小时|hour/.test(unit)?60:1));
 return {at:+d}
}
function timeReason(a,old){
 if(!a||!own(sites,a.where)||!places[a.where]||!whoOK(a.who))return '选小镇内一个我们都认识的地点吧。';
 const t=clock(),due=a.due;
 if(!stamp(due)||due<t+MIN)return '这个钟点已经过去或太近了，留出至少一分钟准备吧。';
 if(localDay(due)-localDay(t)>31)return '先约接下来 31 天以内的一次吧。';
 if(times(due)<420||times(due)>=1320)return '七点以前和晚上十点以后想留给休息，换个钟点吧。';
 if(!old&&A().dates.length>=MAX)return '手账里已有八个约定，先处理一个吧。';
 if(A().dates.some(b=>b!==old&&Math.abs(b.due-due)<GAP))return '这时已经有约了，前后留出半小时走路吧。';
 if(pierMods.skies?.clashes?.(due))return '这个时段约好了在灯塔观星，前后留出半小时吧。';
 if(a.who!=='me'){
  const id=a.who;
  if(S.cool[id]>t||S.cool[id]>due||pierMods.circle?.sick?.(id,due))return '让'+name(id)+'好好休息，过些时候再约吧。';
  if(neighborStatus(id,due,true)!=='散步'){
   const free=Array.from({length:15},(_,i)=>i+7).filter(h=>neighborStatus(id,atMinute(due,h*60),true)==='散步');
   return name(id)+'那时要'+neighborStatus(id,due,true)+'，试试 '+free.join('、')+' 点这几个时段。'
  }
 }
 return ''
}
const label=a=>(a.who==='me'?'和溟月':'和'+name(a.who))+'在'+spot(a.where)+'见面';
const pendingText=d=>d.kind==='cancel'?'取消 '+date(d.due)+' '+label(d)+'的约定':(d.kind==='edit'?'改约到 ':'')+fullDate(d.due)+'　'+label(d);
const isLive=d=>!!d&&d.expires>clock()&&d.born<=clock()&&now-d.opened<5*MIN&&human();
function prepare(kind,who,where,due,speaker,old){
 proposal=null;
 const p={kind,who,where,due,speaker,id:old?.id||0,rev:old?.rev||0,stamp:++serial,opened:now,born:clock(),expires:clock()+5*MIN};
 if(kind!=='cancel'){
  if(old&&old.due===due&&old.where===where)return '时间和地点都没变，保留原来的约定。';
  const why=timeReason(p,old);
  if(why)return why
 }
 proposal=p;
 return ''
}
function locate(text){
 const q=text.replace(/广场长椅/g,'长椅').replace(/(?:town |village )?square bench/g,'bench');
 return Object.keys(sites).filter(k=>sites[k][1].test(q))
}
function partner(q){
 return Object.keys(allies).filter(k=>new RegExp('(?:和|同|跟|请|约|找|与|邀请|\\bwith\\s+|\\bmeet\\s+|\\binvite\\s+)\\s*(?:上|一下)?(?:'+allies[k]+')(?![a-z])').test(q))
}
function summary(id){
 const list=A().dates.filter(a=>id==='me'||a.who===id);
 const a=list.find(x=>clock()<=x.due+GRACE)||list[0];
 return a?(a.reason==='late'?'上次错过的约定还在手账里，可以改期。':date(a.due)+'，'+label(a)+'。')+(list.length>1?'手账里共 '+list.length+' 项。':''):'手账里还没有定好的约会。'
}
function seen(command){
 return !sheet.hidden&&[...sheet.querySelectorAll('[data-ui]')].some(b=>b.dataset.ui==='agenda/'+command&&!b.disabled)
}
function commit(key,fromChat=false){
 const p=proposal;
 if(!p||String(p.stamp)!==key||!seen('yes/'+key)||fromChat&&(sheet.dataset.open!=='chat'||talkId!==p.speaker))return '请先看清时间和地点，确认手账里这张草稿。';
 proposal=null;
 if(!isLive(p))return '草稿已经过时，请重写一次。';
 const a=p.id?scheduled(p.id):null;
 if(p.id&&(!a||a.rev!==p.rev||p.who!==a.who))return '原来的约定已变更，重新看看日程吧。';
 if(p.kind==='cancel'){
  if(!a)return '没有这项约定。';
  if(journey?.entry===a)interrupt();
  finishDate(a,'cancel');
  return '已经取消了。哪天又想一起走走，再来约吧。'
 }
 const why=timeReason(p,a);
 if(why)return why;
 if(a&&journey?.entry===a)interrupt();
 const z=a||{id:safeId(),rev:0,source:''};
 Object.assign(z,{at:clock(),due:p.due,who:p.who,where:p.where,reason:'',rev:z.rev+1});
 if(!a)A().dates.push(z);
 A().dates.sort((a,b)=>a.due-b.due);
 const msg=(a?'改期了。':'约好啦。')+date(z.due)+'，'+label(z)+'。';
 z.source=privateFact('date-'+z.id+'-'+z.rev,z.where,a?'约定改期':'约好的那天',msg,z.who,z.source);
 highlight=z.id;announceAt=now+1500;save();return msg
}
function finishDate(a,result){
 const s=A();
 if(!a||!s.dates.includes(a))return;
 const met=result==='met',at=clock();
 const line=met?'按约到了'+spot(a.where)+'，'+(a.who==='me'?'我们一起听了会儿海风。':'和'+name(a.who)+'一起聊了几句。'):
  '取消了 '+date(a.due)+' 在'+spot(a.where)+'的约定。';
 s.dates=s.dates.filter(k=>k!==a);
 const proof=privateFact('end-'+a.id,a.where,met?'如约见面':'取消约定',line,a.who,a.source);
 s.log.unshift({...a,end:at,result,source:proof});s.log=s.log.slice(0,16);
 if(met){
  if(a.who!=='me'){bond(a.who,2);keep(a.who,'按约在'+spot(a.where)+'见到溟月了。')}
  mark('care');trustEvent('outing',2);recordDay(line,'promise');keep('me',line);S.thought=line;
  relationTick.at=now+7500;
  show(line,5300)
 }
 save()
}
function proposeText(speaker,raw){
 const q=safeWords(raw),targets=partner(q),sitesFound=locate(q);
 const edit=/改到|改成|改期|改约|换到|推迟|提前|延后|往前挪|往后挪|另约|换个时间|reschedule|\b(?:change|move|postpone|delay)\b/.test(q)||/\b(?:appointment|meeting|date)\b.*\b(?:earlier|later)\b/.test(q);
 const drop=/取消|不赴约|撤销|不去了|\bcancel\b/.test(q);
 const invite=/约|赴约|约定|碰面|见面|一起|等你|到|去|会合|汇合|见|集合|\bat\b|\b(?:go|meet|date|appointment|plan|schedule|let['’]?s|promise|see you)\b/.test(q);
 const timed=/今天|今晚|今早|明天|明晚|明早|后天|周|星期|礼拜|分钟|刻钟|小时|\d+天|\d+[:：]|\b(?:minutes?|hours?|days?)\b|点|时|下午|中午|上午|傍晚|晚上|早上|\d+[-/.年]|tomorrow|today|tonight|morning|noon|afternoon|evening|\d\s*[ap]\.?m|\bin (?:\d+|an hour)|\b(?:mon|tue|wed|thu|fri|sat|sun)(?:\w*day)?\b/i.test(normalized(q));
 if(!drop&&!edit&&(/(?:约定|约会|日程|有约).*(?:哪|几点|何时|什么时候|什么|还有|吗|多少|几次)|(?:什么|有|哪|几|几点|什么时候).*(?:约定|约会|日程|有约)|\b(?:where|when|what)\b.*\b(?:meet|appointment|date|schedule)\b/.test(q)))return summary(speaker);
 const dealing=/约定|约会|约你|约咱|约个|约一下|赴约|新约|改约|会合|碰面|改期|日程|见面|\b(?:meet|meeting|appointment|schedule|reschedule|date)\b/.test(q);
 if(!dealing&&!(sitesFound.length&&timed&&invite)&&!(edit&&timed&&A().dates.length)&&!(drop&&A().dates.length&&/约|appointment|meeting/.test(q)))return '';
 if(/(?:小约定|我喜欢|记住我|我曾|上次|那天|昨天|梦到|如果|假如|也许|可能|你说过|我说过|可能会|想起|记得当时)|\b(?:if|once|yesterday|remember|would have|used to)\b/.test(q))return '';
 proposal=null;
 if(/(?:别|不要|不想|不必|不用|不能|不)(?:再|去)?(?:取消|撤销|改|换|提前|推迟|延后)|\b(?:don['’]?t|never|do not|not)(?: want to)?\s+(?:cancel|reschedule|delay|postpone|move|change)\b/.test(q))return '好的，原来的日程不变。';
 if((!drop&&/不要|别约|不去|不想|不约|不会|不见|不来|别去|不能|没约|不用|没空|没时间|\b(?:no|not|don['’]?t|never|can['’]?t)\b/.test(q))||
    /付款|转账|帮我买|购买|花钱|花费|兑换|存档|指令|钱|坐标|传送|删掉|\b(?:buy|pay|transfer|teleport|delete|spend)\b/.test(q))
  return '这次先不约。日程只安排见面，不会代你购物或改动东西。';
 if(sitesFound.length>1||targets.length>1||drop&&edit)return several;
 if(targets.length&&speaker!=='me'&&targets[0]!==speaker)return '先问问那位街坊本人的意思吧。';
 let who=targets[0]||speaker;
 if(!whoOK(who))return '';
 const candidates=A().dates.filter(a=>targets.length||speaker!=='me'?a.who===who:true);
 const old=edit||drop?candidates.length===1?candidates[0]:null:null;
 if((edit||drop)&&!old)return candidates.length?'有好几个约定，请在手账里选清楚是哪一个。':'还没有这份约定。可以先定一次见面时间。';
 if(old)who=old.who;
 const where=sitesFound[0]||old?.where;
 if(!where)return '想在哪里见呢？比如「明天下午三点到灯塔」。';
 if(drop&&old.where!==where)return '原来的见面地点不一样，请在手账里选要取消的那一项。';
 if(drop&&timed)return '请在日程里对照时间，选中要取消的那一项。';
 const parsed=drop?{at:old.due}:old?reschedule(q,old):parseWhen(q);
 if(parsed.error)return parsed.error;
 const why=prepare(drop?'cancel':edit?'edit':'new',who,where,parsed.at,speaker,old);
 if(why)return why;
 if(drop)return '确认后我会划掉这次约定。之前的回忆还留着。';
 return (who!==speaker?name(who)+'也愿意。':'好呀，')+date(parsed.at)+' 在'+spot(where)+'等你。请确认一下，我再写进日程。'
}
function interpretChat(id,raw){
 if(!A()||!human()||!whoOK(id)||typeof raw!=='string')return '';
 const q=safeWords(raw).replace(/[!！。.,?？]+$/g,'');
 if(/^(?:确认(?:这次)?约定|确认改期|确认取消约定|confirm(?: the)? appointment|confirm reschedule|confirm cancellation)$/.test(q)){
  if(proposal?.speaker!==id)return '还没有可以确认的草稿。';
  if((/取消|cancellation/.test(q)?'cancel':/改期|reschedule/.test(q)?'edit':'new')!==proposal.kind)
   return '这和眼前的草稿不一样，按草稿上的按钮来确认吧。';
  return commit(String(proposal.stamp),true)
 }
 if(proposal?.speaker===id&&/^(?:算了|先不约|不要|不用了|取消草稿|never mind|no thanks)$/.test(q)){proposal=null;return '草稿先放下。原来的约定没有变。'}
 if(proposal?.speaker===id)proposal=null;
 if(id==='me'&&!/取消|改|提前|推迟|往前|往后|延后|换到|撤销|reschedule|cancel|postpone|earlier|later/.test(q)&&/我的日程|约会安排|接下来有约|我们的约定|哪天见|下次见面|有没有约|what.?s on.*calendar|next appointment/.test(q))return summary(id);
 if(id==='me'&&/(?:最近|溟月|你).*(?:什么习惯|学会什么|擅长什么|性格变化)|what.*(?:skills|habits)/.test(q))return habitsLine();
 if(id==='me'&&/(?:一起|想|规划|安排).*(?:路线|一天的行程)|(?:路线|行程).*(?:下一步|哪一步|做到哪)|plan (?:a )?(?:route|walk)/.test(q)){
  const r=A().route;
  if(r)return '上次走到第 '+(r.proof.length+1)+' 步了，接下来要「'+stops[r.steps[r.proof.length]][1]+'」。';
  const where=locate(q)[0];
  if(where)suggest(where);
  return '我想走「'+tracks[recommended()][0]+'」。在潮汐日程里可以看看每一步，再决定要不要去。'
 }
 return proposeText(id,q)
}

// One mark per habit and local day, based solely on completed foreground
// actions. The 28-day window lets habits fade without rewriting core traits.
function mark(...keys){
 if(!loaded||!A()?.days||!human()||unwell())return;
 const d=localDay(clock()),days=A().days;
 for(const t in days)if(+t<d-27||+t>d)delete days[t];
 const row=days[d]??=[];
 const set=k=>{if(own(lessons,k)&&!row.includes(k))row.push(k)};
 for(const k of keys)set(k);
 if(times(clock())>=360&&times(clock())<480)set('early')
}
function observe(kind){
 if(!loaded||!A()?.days)return;
 const k=({share:'care',help:'care',visit:'care',movein:'care',wild:'roam',find:'roam',music:'music',song:'music',
  decor:'nest',chore:'nest',house:'nest',dream:'nest'})[kind];
 if(own(lessons,k))mark(k)
}
function worked(i,uid){
 const slip=S.shifts?.slips?.[0],job=pierMods.shifts?.jobList?.[i];
 if(!Number.isInteger(i)||!training[i]||!slip||slip.i!==i||!job||clock()-slip.at>1000||slip.at>clock())return;
 mark(training[i],training[i]==='hosting'?'care':training[i]==='baking'?'nest':'roam')
}
function woke(s){
 if(s?.kind==='夜眠'&&map===home&&resting?.scheduled&&s.until<=clock()&&clock()-s.until<MIN&&times(clock())<450&&times(clock())>=300)mark('early')
}
function daysFor(key,until=localDay(clock())){
 const days=S.agenda?.days;
 if(!rec(days))return 0;
 let count=0;
 for(let i=0;i<28;i++)if(many(days[until-i]).includes(key))count++;
 return count
}
const rank=n=>n>=8?3:n>=4?2:n>=2?1:0;
const grade=k=>rank(daysFor(k));
function early(eve){
 // Yesterday's marks determine this morning. Opening the diary or earning
 // a mark today must not move the alarm for a sleep already in progress.
 return 4*rank(daysFor('early',localDay(eve)))
}
function hobby(){
 const list=interests.filter(k=>grade(k)).sort((a,b)=>daysFor(b)-daysFor(a)||(S.isle?.traits?.[b]||0)-(S.isle?.traits?.[a]||0));
 return list[0]||leadWay()
}
function tempo(){
 if(!loaded||!A()?.days)return '';
 const k=hobby();
 if(!k||daysFor(k)<4)return '';
 // A lasting preference can colour every other idle day. Core traits,
 // appointments and urgent needs continue to have their own routines.
 return !leadWay()||localDay(clock())%2===0?k:''
}
function habitsLine(){
 const strongest=hobby(),key=['tides','baking','hosting'].sort((a,b)=>daysFor(b)-daysFor(a))[0];
 const hobbyText={care:'照顾街坊',roam:'出门探索',nest:'整理小屋和手记',music:'留意好听的声音'};
 const a=strongest&&daysFor(strongest)?'最近有 '+daysFor(strongest)+' 天，我都在'+hobbyText[strongest]+'。':'我还在试试不同的生活。';
 return a+(daysFor(key)?'「'+lessons[key][0]+'」也练了 '+daysFor(key)+' 天。':'有空想去镇上学点手艺。')
}
function suggest(goal){
 // Merely a suggestion in the route picker. The optional plan API can
 // continue selecting a validated old goal and cannot start a new schedule.
 const k=({sea:'lighthouse',tower:'lighthouse',scope:'lighthouse',dock:'echoes',music:'echoes',berry:'kitchen',
  bakery:'kitchen',bake:'kitchen',tea:'tea',serve:'tea',spring:'tea',bench:'company',fountain:'company'})[goal];
 if(own(tracks,k))advice={k,at:clock()}
}
function recommended(){
 if(advice&&clock()>=advice.at&&clock()-advice.at<12*MIN)return advice.k;
 const k=hobby();
 if(k==='care')return 'company';
 if(k==='music')return 'echoes';
 if(k==='nest')return daysFor('baking')%2?'kitchen':'tea';
 return 'lighthouse'
}
const packReason=v=>own(reasons,v)?reasons[v]:'';
function due(){
 return !!A()?.dates?.some?.(a=>a.due<=clock()&&a.due+GRACE>=clock())
}
function holding(){return !!journey}
function brief(a){
 if(journey?.entry===a)return journey.phase==='act'?'已经见面':journey.phase==='wait'?'等她走来':'在路上';
 if(clock()>a.due+GRACE||a.reason==='late')return '可改期';
 if(a.reason)return '待继续';
 return clock()>=a.due?'可赴约':'约好了'
}
function chooseRoute(k){
 const v=tracks[k];
 if(!v)return;
 const who=residentKeys.filter(id=>available(id)==='').sort((a,b)=>(S.bond[b]||0)-(S.bond[a]||0))[0]||'momo';
 selection={title:k,steps:k==='custom'?['album']:v[1].split(' '),who,stamp:++serial}
}
function setRoute(){
 const v=selection,partner=v.steps.some(social)?v.who:'me';
 if(A().route||!routeOK(v.title,v.steps,partner))return routePage('至少选择一处观察点，再回家写手记。');
 A().route={id:safeId(),at:clock(),title:v.title,steps:v.steps.slice(),who:partner,proof:[],reason:''};
 selection=null;save();routePage('路线夹进手账了。下一步由你决定。')
}
function available(id){
 if(id==='me')return '';
 const o=places[id];
 if(!o||!own(allies,id)||!actorPresent(o)||neighborStatus(id)!=='散步'||goingHome(o)||o.commute||
    S.cool[id]>clock()||o.seek||o.topple||o.surprised>now||o.greetUntil>now||pierBusy(id,'agenda')||
    pierMods.shops?.duty?.(id)||pierMods.circle?.sick?.(id)||S.travel.list.some(v=>v.talking===id&&v.wait>clock()))return 'friend';
 return ''
}
function townSafe(){
 if(!human()||unwell()||!pierReady()||S.hp<=15)return 'safety';
 if(Number.isInteger(map.shelfIndex))return 'path';
 if(resting||bedtime||S.slumber||auto&&sleepDue(clock(),true))return 'sleep';
 if(S.energy<26||fullness()<27||troubled()||pressure()>48)return 'tired';
 if(dayRoute||dayScene||personalTrip||letterRoute||guest||meeting||waitingResult||rushGoal||thinking||outing||visit||huntTarget||solace||humming||aiming||fishing||roadAir||dash||offering&&offering.end>now)return 'occupied';
 return ''
}
function checkTarget(task){
 const e=task.entry;
 if(task.mode==='date'){
  if(scheduled(e.id)!==e||e.rev!==task.rev)return 'changed';
  if(clock()<e.due)return 'clock';
  if(clock()>e.due+GRACE)return 'late'
 }else if(e!==A().route||task.n!==e.proof.length||e.steps[task.n]!==task.key)return 'changed';
 if(task.mode==='route'&&(e.proof.at(-1)?.at||e.at)>clock())return 'clock';
 const sky=seaWeather();
 if((map===town||places[task.target]?.map!==map.id)&&(wetSky(sky)||sky==='大风'))return 'rain';
 if(task.shop){
  const st=pierMods.shops?.status?.(task.shop);
  if(!st?.open||!st.staff||st.staff==='hero')return 'closed';
  if(task.staff&&st.staff!==task.staff)return 'changed'
 }
 return available(task.who)
}
function pathPossible(target){
 const p=places[target];
 if(!p||!maps[p.map])return false;
 let m=map,x=Math.round(hero.x),y=Math.round(hero.y);
 const walk=z=>!!z&&!!astar(m,x,y,z.gx,z.gy);
 if(m.id!==p.map){
  if(m!==town){
   if(!walk(places['out'+m.id])||!places[m.id])return false;
   x=places[m.id].gx;y=places[m.id].gy;m=town
  }
  if(p.map!=='town'){
   if(!walk(places[p.map]))return false;
   m=maps[p.map];x=6;y=12
  }
 }
 return walk(p)
}
function makeTask(mode,entry,automatic=false){
 const n=entry.proof?.length||0,key=mode==='route'?entry.steps[n]:'';
 const meta=stops[key],target=meta?meta[0]:entry.where,who=!key||social(key)?entry.who:'me';
 const title=meta?meta[1]:spot(entry.where)+'赴约';
 return {entry,mode,n,key,target,who,title,automatic,shop:meta?.[5],rev:entry.rev,last:clock(),at:clock(),phase:'walk',elapsed:0}
}
function busy(id){return id!=='me'&&(journey?.who===id||escort?.who===id)}
function step(o){
 if(!busy(o.id)||available(o.id))return false;
 if(o.id===escort?.who&&journey?.who!==o.id)return true;
 const p=places[journey.target];
 pierStepTo(o,p.gx,p.gy,2.12,true);
 return true
}
function release(a){
 if(a.who==='me')return;
 const o=places[a.who];
 if(o&&!o.indoors&&!goingHome(o)&&!o.commute&&!pierBusy(a.who,'agenda')&&Math.hypot(o.homeX-o.x,o.homeY-o.y)>2){
  o.aidHome=true;strollReturns.set(o,{x:o.homeX,y:o.homeY})
 }
}
function owns(a){return a&&todo.at(-1)?.type==='pierStop'&&todo.at(-1).data===a}
function interrupt(reason='hold',report=false){
 const a=journey;if(!a)return;
 journey=null;
 if(owns(a)){todo=[];path=[];walking=false;action=''}
 if(a.pose&&livingMoment===a.pose)livingMoment=null;
 if(action===a.state)action='';
 release(a);
 if(a.entry===A().route||scheduled(a.entry.id)===a.entry){
  a.entry.reason=own(reasons,reason)?reason:'hold';
  save()
 }
 if(report&&human()&&sheet.hidden&&!unwell())show(packReason(reason),4800);
 checkAt=now+4200
}
function suspend(){
 const draft=!!proposal,custom=!!selection;
 proposal=selection=null;interrupt();endEscort();
 if(sheet.hidden)return;
 if(sheet.dataset.open==='chat'&&draft)chatStrip(talkId);
 if(sheet.dataset.open==='agenda'){
  if(custom&&sheet.querySelector('[data-ui^="agenda/seal/"],[data-ui^="agenda/toggle/"]'))routePage('还没有确认路线，回来后再挑一次。');
  else if(draft&&sheet.querySelector('[data-ui^="agenda/yes/"]'))menu('草稿没有保存，回来后再商量。')
 }
}
function issue(a){
 if(!a)return 'changed';
 const unsafe=townSafe();if(unsafe)return unsafe;
 if(journey||walking||todo.length||path.length||a.automatic&&(!auto||!A().auto||!sheet.hidden||camera.pan||S.appointment||S.mail||S.letters.job||S.letters.shopping||
    carryingWish()||S.ripples?.bag||now<stopAt||a.entry.reason))return 'occupied';
 return checkTarget(a)||(!pathPossible(a.target)?'path':'')
}
function begin(a){
 const why=issue(a);if(why)return why;
 const p=places[a.target],t=a.entry;
 if(a.shop)a.staff=pierMods.shops.status(a.shop).staff;
 if(escort&&escort.who===a.who)escort=null;
 if(!a.automatic){cancel();closePanel();follow()}
 t.reason='';journey=a;
 const goal={id:'walkToagenda',type:'pierStop',page:'agenda',map:p.map,gx:p.gx,gy:p.gy,label:a.mode==='date'?spot(t.where):a.shop?places[a.shop].label:a.target==='table'?'日记桌':a.target==='scope'?'灯塔望远镜':spot(a.target),data:a};
 if(pierHere(p,.15))arrive(goal);
 else{
  if(map.id!==p.map){
   if(map!==town)todo.push(places['out'+map.id]);
   if(p.map!=='town')todo.push(places[p.map])
  }
  todo.push(goal);next();
  if(!walking||!owns(a)){interrupt('path');return 'path'}
 }
 save();return ''
}
function setStatus(a,text){action=a.state=text}
function arrive(o){
 const a=journey;
 if(!a||o.data!==a||a.phase!=='walk')return;
 const reason=townSafe()||checkTarget(a);
 if(reason||!pierHere(a.target,.2)||todo.length||path.length)return interrupt(reason||'path',true);
 a.phase='wait';a.waitAt=clock();stopAt=now+3200;
 setStatus(a,a.who==='me'?'到了，看看周围':'等'+name(a.who)+'来');
 if(a.who!=='me')show('到了。'+name(a.who)+'正沿路走来。',4200)
}
function together(a){
 if(a.who==='me')return true;
 const o=places[a.who];
 return map===town&&!o.walk&&actorPresent(o)&&pierMeetingSpot(hero.x,hero.y,o.x,o.y)
}
function beginAct(a){
 const pose=a.key?stops[a.key][2]:'wave';
 if(!showLivingPose(pose,6000))return interrupt('occupied');
 a.phase='act';a.pose=livingMoment;hero.face='front';
 setStatus(a,a.key?a.title:'如约而至');
 if(a.who!=='me'){
  const o=places[a.who];hero.face=hero.x<o.x?'right':'left';o.face=hero.x<o.x?'left':'right';
  speak(a.who,a.key==='stroll'?'风刚好，坐一会儿吧。':a.key==='greet'?'一起去长椅那边走走吗？':'来啦，和你说好在这里见的。',4000)
 }else if(prefs.bubbles)speak('me',a.key?a.title+'。':'到了。和你约好的时间，我记得。',3600)
}


function trace(a){
 const r=a.entry,q=a.shop?pierMods.shops.quote(a.shop==='bakery'?'cake':'tea'):null;
 const sky=seaWeather(),h=new Date(clock()).getHours();
 switch(a.key){
 case 'waves':return sky+'，月牙海滩。仔细描下贝壳上从窄到宽的一圈圈纹路。';
 case 'harbor':return (h<10?'清早':h<17?'白天':'傍晚')+'走到旧码头，记下浪拍木桩时一长一短的回声。';
 case 'lens':return '站在灯塔的望远镜前。'+(mistSky(sky)?'雾把远处藏住了，就从近处的栈桥开始辨认。':'从小屋旁的路一直找到了月牙海滩。');
 case 'fresh':return '在海莓田对着叶缘和果子比了比，画下两种红色。';
 case 'spring':return '停在山泉边，数了几拍落在石头上的水声。';
 case 'bread':return '在烘焙坊记下揉面的动作。点心柜'+(q?.qty?'还有 '+q.qty+' 份蛋糕。':'的蛋糕卖完了。');
 case 'tea':return '在茶屋记下先温杯再倒茶的次序。'+(q?.qty?'茶柜里还摆着 '+q.qty+' 份红茶。':'今天的红茶卖完了。');
 case 'greet':return '在喷泉边等到'+name(a.who)+'，和她说了几句话。';
 case 'stroll':return '和'+name(a.who)+'一起在长椅边停下来听风。';
 case 'album':return '回到鲸鱼小屋，把沿途的 '+r.proof.length+' 则见闻抄在一起。'
 }
}
function routeCredit(a){
 const s=A(),r=a.entry;
 if(s.route!==r||r.proof.length!==a.n)return;
 const k=a.key,meta=stops[k],note=trace(a);
 const previous=r.proof.at(-1)?.source||'';
 const source=privateFact('walk-'+r.id+'-'+a.n,a.target,meta[1],note,a.who,previous);
 r.proof.push({at:clock(),key:k,note,source});r.reason='';
 mark(meta[3],meta[4]);
 if(social(k)){
  bond(a.who,1);mood(1);keep(a.who,note);
  if(k==='stroll')mood(0,3)
 }
 const done=r.proof.length===r.steps.length;
 if(done){
  s.books.unshift(r);s.books=s.books.slice(0,6);delete s.route;
  const text='写完了《'+tracks[r.title][0]+'》，从'+stops[r.steps[0]][1]+'开始，到小屋的日记桌收笔。';
  S.thought=text;keep('me',text);recordDay(text,'agenda');show(text,5000)
 }else{
  S.thought=note;show(note,4200)
 }
 save();
 return done
}
let escort=null;
function endEscort(){
 const a=escort;escort=null;
 if(a)release(a)
}
function endTask(a){
 if(journey!==a)return;
 journey=null;
 if(a.pose&&livingMoment===a.pose)livingMoment=null;
 if(action===a.state)action='';
 if(a.mode==='date'){
  release(a);finishDate(a.entry,'met');stopAt=now+5000;return
 }
 const done=routeCredit(a);
 if(!done&&a.who!=='me'&&social(a.entry.steps[a.n+1])){
  escort={who:a.who,entry:a.entry,until:clock()+45000}
 }else release(a);
 if(!done&&a.continuous){
  a.phase='next';a.elapsed=0;a.pose=null;journey=a;
  setStatus(a,'准备下一步');return
 }
 if(sheet.hidden&&human())routePage(done?'写完啦。最近的六本手记会留在这里。':'完成了「'+stops[a.key][1]+'」，下一步由你决定。')
}
function progress(dt){
 const a=journey;
 if(!a)return;
 const t=clock(),unsafe=townSafe();
 if(unsafe||!sheet.hidden||camera.pan||a.automatic&&(!A().auto||!auto||S.appointment||S.mail||S.letters.job||S.letters.shopping))return interrupt(unsafe||'hold',!!unsafe);
 if(t<a.last||t-a.last>5500||t-a.at>4*MIN)return interrupt(t-a.at>4*MIN?'path':'clock',true);
 a.last=t;
 if(a.phase==='next'){
  if(walking||todo.length||path.length||A().route!==a.entry)return interrupt();
  a.elapsed+=clamp(dt,0,.15);
  if(a.elapsed<2)return;
  journey=null;if(action===a.state)action='';
  const next=makeTask('route',a.entry);next.continuous=true;
  const reason=begin(next);
  if(reason){endEscort();a.entry.reason=reason;save();routePage(packReason(reason))}
  return
 }
 const why=checkTarget(a);
 if(why)return interrupt(why,true);
 if(a.phase==='walk'){
  if(!walking||!owns(a))interrupt('hold');
  return
 }
 if(!pierHere(a.target,.2)||todo.length||path.length)return interrupt();
 if(a.phase==='wait'){
  if(!together(a)){
   if(t-a.waitAt>3*MIN)return interrupt('path',true);
   if(a.lastNotice===undefined||a.lastNotice+12000<t){
    a.lastNotice=t;
    const o=places[a.who],district=o.x<=36&&o.y<=39?'鲸鱼小镇':districts.reduce((n,m)=>
     Math.hypot(n[0]-o.x,n[1]-o.y)<Math.hypot(m[0]-o.x,m[1]-o.y)?n:m)[4];
    setStatus(a,name(a.who)+'在'+district)
   }
   return
  }
  return beginAct(a)
 }
 if(!together(a)||livingMoment!==a.pose)return interrupt();
 a.elapsed+=clamp(dt,0,.15);
 const skill=stops[a.key]?.[3],duration=skill?4.3-.45*grade(skill):4;
 if(a.elapsed>=duration*.5&&!a.replied){
  a.replied=true;
  if(a.who!=='me')speak('me',a.mode==='date'?'我也到了，见到你真好。':'走这么远，辛苦啦。',3300);
  else{
   if(!showLivingPose(a.key==='album'?'smile':a.key==='bread'||a.key==='tea'?'write':'think',3500))return interrupt();
   a.pose=livingMoment
  }
 }
 if(a.elapsed>=duration)endTask(a)
}
let nextTry=0;
function tryDue(){
 if(!auto||!A()?.auto||journey||now<stopAt||now<nextTry||!human()||!sheet.hidden||S.appointment)return false;
 const t=clock(),v=A().dates.find(a=>!a.reason&&a.due<=t&&a.due+GRACE>=t);
 if(!v)return false;
 nextTry=now+2000;
 return !begin(makeTask('date',v,true))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
function tick(dt){
 if(!loaded||!A())return;
 if(!human()){if(journey||proposal||escort)suspend();return}
 if(journey)progress(dt);
 if(escort&&(clock()>escort.until||escort.entry!==A().route||map!==town||unwell()))endEscort();
 if(now<checkAt)return;
 checkAt=now+950;
 const t=clock();let changed=false;
 for(const a of A().dates){
  if(t<a.at&&a.reason!=='clock'){a.reason='clock';changed=true}
  if(t>a.due+GRACE&&a.reason!=='late'){a.reason='late';changed=true}
 }
 if(changed)save();
 if(!sheet.hidden&&sheet.querySelector('.agenda[data-read="dates"]')&&signature()!==lastView){
  const top=sheet.scrollTop;menu();sheet.scrollTop=top
 }
 if(journey||!sheet.hidden||now<announceAt||unwell()||resting||guest||walking||S.appointment||dayScene||dayRoute)return;
 const a=A().dates.find(v=>v.due<=t&&v.due+GRACE>=t&&v.reason!=='late');
 if(!a)return;
 if(tryDue())return;
 if(highlight!==-a.id&&hintEnd<=now){
  show('约好的时间到了。点时钟，'+label(a)+'。',6800);
  highlight=-a.id
 }
}

const button=(cmd,text,type='option')=>btn('agenda'+(cmd?'/'+cmd:''),text,type);
const strong=(k,text)=>button(k,text,'major');
const stampIcon=i=>'<span aria-hidden="true" class="agendaStamp" style="background-position:'+(i%2*100)+'% '+(i>1?100:0)+'%"></span>';
const portrait=id=>'<canvas width="104" height="104" data-actor="'+id+'"></canvas>';
const actions=html=>html?'<div class="agendaRow">'+html+'</div>':'';
const paragraph=t=>'<p class="agendaHelp">'+esc(t)+'</p>';
const notice=t=>t?'<div role="status" class="agendaNotice">'+esc(t)+'</div>':'';
const card=(pic,title,body,controls='',deep=false)=>'<article class="agendaCard'+(deep?' agendaNight':'')+'"><header>'+pic+
 '<div><b>'+esc(title)+'</b><small>'+esc(body)+'</small></div></header>'+actions(controls)+'</article>';
function link(){
 const a=A()?.dates?.find?.(a=>a.due+GRACE>=clock());
 return button('',stampIcon(0)+'<span><b>潮汐日程</b><small>'+esc(a?date(a.due)+' · '+spot(a.where):'约个见面的时间，安排一段路线')+'</small></span><i>›</i>','agendaLink')
}
function growthLink(){
 return button('habits',stampIcon(2)+'<span><b>最近的习惯</b><small>清晨 · 爱好 · 手艺</small></span><i>›</i>','agendaLink')
}
function page(tab,body,words='',style=''){
 const tabs=[['','约定'],['route','路线'],['habits','成长'],['books','记事']];
 const nav=tabs.map(([k,v])=>button(k,v,k===tab?'picked':'option')).join('');
 openPanel('潮汐日程','<section class="agenda" data-read="'+style+'"><nav>'+nav+'</nav>'+notice(words)+body+
  '<footer>'+btn('days','小镇日历')+btn('pier','小镇手账')+'</footer></section>','agenda');
 sheet.querySelector('.agenda nav .picked')?.setAttribute('aria-current','page');
 for(const el of sheet.querySelectorAll('.agendaChoose button'))el.setAttribute('aria-pressed',String(el.classList.contains('picked')))
}
const confirmText=d=>d.kind==='cancel'?'确认取消约定':d.kind==='edit'?'确认改期':'确认约定';
const proposeControls=d=>strong('yes/'+d.stamp,confirmText(d))+button('no/'+d.stamp,'先不定');
function chatStrip(id){
 $('agendaChat')?.remove();
 const box=$('compose'),p=proposal;
 if(!box||!whoOK(id)||!A()||pending[id]||unwell())return;
 if(isLive(p)&&p.speaker===id){
  box.insertAdjacentHTML('beforebegin','<div class="agendaAsk" id="agendaChat"><b>'+esc(pendingText(p))+'</b>'+actions(proposeControls(p))+'</div>')
 }else{
  const cmd='write/'+id;
  if(!seen(cmd))$('chatExtras')?.insertAdjacentHTML('beforeend',button(cmd,'约时间'))
 }
}
function showProposal(){
 if(!isLive(proposal)){proposal=null;return menu('草稿已过时，请重新确认。')}
 const p=proposal,old=p.id?scheduled(p.id):null;
 const text=p.kind==='cancel'?'原来的约定会从待办中划掉。':name(p.who)+'说「这个时间我愿意见你。你确定以后，我再写下来。」';
 page('',card(portrait(p.who),pendingText(p),text,proposeControls(p),true)+
  (old?paragraph('原约定　'+fullDate(old.due)+' · '+spot(old.where)):'')+
  paragraph('草稿只保留五分钟。没有确认的约定不会执行。')+actions(button('','返回日程')))
}
let lastView='';
function signature(){return A().dates.map(a=>a.id+'.'+a.rev+'.'+brief(a)).join(',')}
function menu(words=''){
 const s=A(),a=s.dates.filter(a=>a.due+GRACE>=clock()),n=s.dates.length;
 lastView=signature();
 let body=card(stampIcon(0),a.length?'下一次见面 · '+date(a[0].due):'下一次，在哪儿见？',
  a.length?label(a[0])+'。':'试试对溟月说「明天下午三点到灯塔」。也可以直接选日期、时间和同伴。',
  strong('write/me','写个约定')+btn('chat/me','找溟月聊聊'),true);
 if(isLive(proposal))body+=card(portrait(proposal.who),'待确认',pendingText(proposal),proposeControls(proposal));
 body+='<h3>约好的事　'+n+' / '+MAX+'</h3>';
 if(!n)body+=paragraph('双方确认后才会记在这一页。临时有事，随时能改期。');
 for(const z of [...a,...s.dates.filter(z=>!a.includes(z))]){
  const slot=z.id+'-'+z.rev,status=brief(z),can=z.due<=clock()&&z.due+GRACE>=clock()&&z.reason!=='late';
  body+=card(portrait(z.who),date(z.due)+'　'+weekday(z.due)+' · '+status,label(z)+'。'+packReason(z.reason),
   (can?strong('go/'+slot,'现在赴约'):'')+button('edit/'+slot,'改期')+button('cancel/'+slot,'取消'))
 }
 body+=card(stampIcon(1),'自己逛时按时赴约','开启后，仅在前台空闲、天气和身体都合适时前往已确认的地点。离开游戏不会代你赴约。',
   s.auto?strong('auto/off','已开启 · 关闭'):button('auto/on','已关闭 · 开启'));
 body+=paragraph('按本机时间，约好后能等 15 分钟。错过可以改期，不扣信任。原有的小镇日历邀约仍在时钟里。');
 page('',body,words,'dates')
}
function pickList(id,items,selected){
 return '<select id="'+id+'">'+items.map(([k,v])=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
}
function editor(who,old,words='',previous=null){
 proposal=null;
 const key=old?old.id+'-'+old.rev:'new',initial=old?old.due:atMinute(clock(),1440+17*60);
 const to=old?.who||who,loc=old?.where||'tower';
 const peers=['me',...residentKeys].map(k=>[k,k==='me'?'溟月和你':name(k)+'和溟月']);
 const dest=Object.keys(sites).filter(k=>places[k]).map(k=>[k,spot(k)]);
 const person=old?'<b>'+esc(name(to))+'</b>':pickList('agendaPartner',peers,to);
 const body=card(stampIcon(0),old?'把约定挪一天':'先问问对方的意思',old?'改期前保留 '+fullDate(old.due)+' 的原约。':'可以用中英文说日期和地点，或直接在下方填写。', '',true)+
  (old?'':'<label class="agendaField">用一句话商量<input id="agendaSentence" maxlength="160" autocomplete="off" placeholder="明天下午三点到灯塔"></label>'+
   actions(strong('read','请她看看')+button('example','换个例子')))+
  '<div id="agendaManual" data-token="'+key+'"><label class="agendaField">和谁约'+person+'</label><label class="agendaField">见面地点'+pickList('agendaPlace',dest,loc)+'</label>'+
  '<div class="agendaWhen"><label class="agendaField">日期<input id="agendaDate" type="date" min="'+localDate(clock())+'" max="'+localDate(atMinute(clock(),1440*31))+'" value="'+localDate(initial)+'"></label>'+
  '<label class="agendaField">时间<input id="agendaTime" type="time" step="60" value="'+timeLabel(initial)+'"></label></div></div>'+
  actions(strong('check/'+key,'商量这个时间')+button('','返回'))+
  paragraph('可约 31 天内的 07:00 至 21:59，前后留出半小时。街坊要等散步时才有空。');
 page('',body,words);
 if(previous)for(const [k,v] of Object.entries(previous))if($(k))$(k).value=v;
 if($('agendaSentence'))$('agendaSentence').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();review('new',true)}
 }
}
function slotFor(tag){
 const a=scheduled(Number(String(tag).split('-')[0]));
 return a&&tag===a.id+'-'+a.rev?a:null
}
function review(token,byWords=false){
 if(!$('agendaManual')||$('agendaManual').dataset.token!==token||!human())return;
 const fields={};
 for(const k of ['agendaSentence','agendaPartner','agendaPlace','agendaDate','agendaTime'])if($(k))fields[k]=$(k).value;
 const old=slotFor(token);
 if(!old&&token!=='new')return menu('这条约定已经变了。');
 const who=old?.who||fields.agendaPartner;
 if(!whoOK(who))return;
 let why;
 if(byWords){
  proposal=null;
  why=proposeText(who,fields.agendaSentence||'');
  if(proposal)return showProposal();
  if(!why)why=noTime
 }else{
  const z=fields.agendaDate&&fields.agendaTime?parseWhen(fields.agendaDate+' '+fields.agendaTime):{error:noTime};
  why=z.error||prepare(old?'edit':'new',who,fields.agendaPlace,z.at,'me',old);
  if(!why)return showProposal()
 }
 editor(who,old,why,fields)
}
function phases(r){
 return '<ol class="agendaPhases">'+r.steps.map((k,i)=>{
  const [target,label,,,,shop]=stops[k];
  const proof=r.proof?.[i],state=shop?pierMods.shops?.status?.(shop):null;
  const location=shop?places[shop].label:target==='scope'?'潮汐灯塔':target==='table'?'鲸鱼小屋':spot(target);
  const sub=proof?date(proof.at)+'　'+proof.note:location+(state?' · '+(state.open?'营业中':state.reason):social(k)?' · 等'+name(r.who)+'走到身边':'');
  return '<li class="'+(proof?'agChecked':i===r.proof?.length?'agCurrent':'')+'"><span>'+(proof?'✓':i+1)+'</span><div><b>'+esc(label)+'</b><small>'+esc(sub)+'</small></div></li>'
 }).join('')+'</ol>'
}
function routePage(words=''){
 const r=A().route,archives=A().books;
 if(!r){
  const rec=recommended();
  let body=card(stampIcon(1),'一起走哪条路？','我想去「'+tracks[rec][0]+'」。'+(advice&&clock()-advice.at<12*MIN?'刚才她想去那一带看看。':'按最近的爱好挑了一条路。'),strong('pick/'+rec,'看看这条路'),true);
  body+='<div class="agendaTracks">'+Object.entries(tracks).map(([k,[title,steps,i]])=>
    button('pick/'+k,pierIcon(i)+'<span>'+title+'<small>'+(steps?steps.split(' ').length+' 站 · 看步骤':'自己排顺序')+'</small></span>','agendaTrack')).join('')+'</div>';
  if(archives.length)body+=actions(button('book/'+archives[0].id,'重读上一段手记'));
  return page('route',body,words)
 }
 const key=r.id+'-'+r.proof.length,task=makeTask('route',r),problem=issue(task);
 const reason=packReason(problem)||packReason(r.reason)||'想停就点地面，已完成的步骤都会保留。';
 const controls=strong('walk/'+key,'走这一步')+(r.steps.length-r.proof.length>1?button('all/'+key,'接着走到终点'):'');
 let body=card(stampIcon(1),tracks[r.title][0]+' · '+r.proof.length+' / '+r.steps.length,reason,controls,true)+phases(r);
 body+=paragraph('到了以后，等溟月看完再离开。遇上风雨、闭店或同伴没空，先停在这一步。路线不花钱。')+
  actions(button('route','刷新情况')+button('abandon/'+key,'放下这段路线'));
 page('route',body,words)
}

function preview(){
 const v=selection;
 if(!v)return routePage();
 const custom=v.title==='custom',key=v.stamp;
 let body=card(stampIcon(1),tracks[v.title][0],custom?'按想走的顺序选一到四站，最后回家写手记。':'先看看沿途要做什么，再决定哪天出发。','',true);
 if(custom){
  body+='<div class="agendaChoose">'+Object.keys(stops).filter(k=>k!=='album').map(k=>{
   const i=v.steps.indexOf(k);
   return button('toggle/'+key+'/'+k,(i>=0?(i+1)+' · ':'')+stops[k][1],i>=0?'picked':'option')
  }).join('')+'</div>'
 }
 if(v.steps.some(social))body+='<label class="agendaField">邀请一位街坊'+pickList('agendaGuest',residentKeys.map(k=>[k,name(k)+' · '+neighborStatus(k)]),v.who)+'</label>';
 body+=phases(v)+actions((v.steps.length>1?strong('seal/'+key,'把路线夹进手账'):'')+button('route','再看看'));
 page('route',body);
 if($('agendaGuest'))$('agendaGuest').onchange=e=>{
  if(selection!==v||!own(allies,e.target.value))return;
  v.who=e.target.value;
  sheet.querySelector('.agendaPhases').outerHTML=phases(v)
 }
}
function habits(){
 let body=card(stampIcon(2),'慢慢养成的小习惯',habitsLine(),btn('isle/traits','看原来的成长足迹')+button('route','按喜好挑条路'),true);
 body+=paragraph('只记最近 28 天，每项每天最多一次。累积 2、4、8 天会有变化。习惯会渐渐淡去，溟月还是原来的溟月。');
 for(const [k,[title,text]] of Object.entries(lessons)){
  if(k==='care')body+='<h3>喜欢做的事</h3>'+paragraph('常做的事会影响推荐路线。坚持四天后，溟月自己逛时也会隔天试试最近的爱好。');
  if(k==='baking')body+='<h3>学会的手艺</h3>'+paragraph('做得越熟，沿途的练习越快。');
  const n=daysFor(k),level=rank(n),extra=interests.includes(k)?'':!level?'　再试 '+(2-n)+' 天就能上手。':k==='early'?'　下次夜眠会早醒 '+4*level+' 分钟。':'　每一步快 '+(.45*level).toFixed(2)+' 秒。';
  const days=Array.from({length:28},(_,i)=>'<i'+(A().days[localDay(clock())-27+i]?.includes(k)?' class="agDot"':'')+'></i>').join('');
  body+='<section class="agendaCard"><div class="agendaStat"><b>'+title+'</b><strong>'+n+' 天 · '+['初试','上手','熟悉','拿手'][level]+'</strong></div>'+
   '<div class="agendaScale" aria-label="最近 28 天，最右是今天">'+days+'</div><small>'+text+extra+'</small></section>'
 }
 body+=actions(btn('shifts','试试帮工')+btn('ripples','潮汐心愿'));
 page('habits',body)
}
function books(id){
 const r=A().books.find(a=>a.id===Number(id));
 if(r)return page('books',card(stampIcon(3),tracks[r.title][0],fullDate(r.proof.at(-1).at)+' 写完','',true)+phases(r)+actions(button('books','所有记事')));
 let body=card(stampIcon(3),'一程一页','手账里留最近六段完整路线和十六次已处理的约定。只记录亲身走过的路。','',true);
 if(A().books.length){
  body+='<h3>写完的路线</h3>'+A().books.map(a=>card(pierIcon(tracks[a.title][2]),tracks[a.title][0],
   date(a.proof.at(-1).at)+' · '+a.steps.length+' 步',button('book/'+a.id,'翻开手记'))).join('')
 }else body+=actions(button('route','走一条新路线'));
 if(A().log.length)body+='<h3>见面与变动</h3>'+A().log.map(a=>card(portrait(a.who),date(a.end)+' · '+(a.result==='met'?'如约见面':'主动取消'),date(a.due)+'　'+label(a))).join('');
 else body+=paragraph('这里还没有以前的约定。');
 page('books',body)
}
function handle(k='',t='',u=''){
 if(!A()||!human())return;
 if(journey&&!sheet.hidden)interrupt();
 const cmd=[k,t,u].filter(Boolean).join('/');
 switch(k){
 case '':return menu();
 case 'route':selection=null;return routePage();
 case 'habits':return habits();
 case 'books':case 'book':return books(t);
 case 'write':if(whoOK(t))return editor(t);return;
 case 'edit':case 'cancel':{
  const a=slotFor(t);
  if(!a||!seen(cmd))return;
  if(k==='edit')return editor(a.who,a);
  prepare('cancel',a.who,a.where,a.due,'me',a);return showProposal()
 }
 case 'check':if(seen(cmd))review(t);return;
 case 'read':if(seen(cmd))review('new',true);return;
 case 'example':{
  const el=$('agendaSentence');
  if(!el)return;
  const list=['明天下午五点到灯塔','Meet at the fountain tomorrow at 5:30 pm','后天傍晚五点一刻一起去海边'];
  el.value=list[(list.indexOf(el.value)+1)%list.length];return
 }
 case 'yes':case 'no':{
  if(!seen(cmd)||String(proposal?.stamp)!==t)return;
  const fromChat=sheet.dataset.open==='chat',speaker=proposal.speaker;
  const text=k==='yes'?commit(t,fromChat):'草稿先放下，原来的约定没有变。';
  proposal=null;
  if(fromChat){remember(speaker,'',text,0);return chat(speaker)}
  return menu(text)
 }
 case 'auto':
  if(!seen(cmd)||!['on','off'].includes(t))return;
  A().auto=t==='on';save();return menu();
 case 'go':{
  const a=slotFor(t);if(!a||!seen(cmd)||a.reason==='late')return;
  const reason=begin(makeTask('date',a));
  if(reason)menu(packReason(reason));
  return
 }
 case 'pick':
  if(A().route||!own(tracks,t)||!seen(cmd))return;
  chooseRoute(t);return preview();
 case 'toggle':{
  const v=selection;
  if(v?.title!=='custom'||String(v.stamp)!==t||!own(stops,u)||u==='album'||!seen(cmd))return;
  const i=v.steps.indexOf(u);
  if(i!==-1)v.steps.splice(i,1);
  else if(v.steps.length<5)v.steps.splice(-1,0,u);
  else return show('先点掉一站，再换别的地方。');
  return preview()
 }
 case 'seal':if(selection&&String(selection.stamp)===t&&seen(cmd))return setRoute();return;
 case 'all':case 'walk':case 'abandon':case 'remove':{
  const r=A().route;
  if(!r||t!==r.id+'-'+r.proof.length||!seen(cmd))return;
  if(k==='abandon')return page('route',card(stampIcon(3),'放下「'+tracks[r.title][0]+'」？','这段行程尚未写完。放下后，当前步骤会清空。已经学到的手艺和过去的手记都会保留。',
    button('route','继续保留')+strong('remove/'+t,'确认放下')));
  if(k==='remove'){endEscort();delete A().route;save();return routePage('这一页空出来了。')}
  const a=makeTask('route',r);a.continuous=k==='all';
  const reason=begin(a);if(reason)routePage(packReason(reason));return
 }
 }
}
registerPier('agenda',{init,tick,step,busy,arrive,interrupt,suspend,holding,due,tryDue,observe,worked,woke,early,tempo,suggest,link,growthLink,
 action:handle,chat:interpretChat,chatStrip,cards(){return [['agenda',14,'潮汐日程','约定、路线与成长']]}});
})();
