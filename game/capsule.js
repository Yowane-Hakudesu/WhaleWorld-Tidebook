// One physical keepsake stays in the box with a unique lock. Private
// photos and letters live exclusively in a separate, bounded local store.
(()=>{
'use strict';
const limit=12,prefix='whale.capsule1.',world='whale.town1';
const box=()=>S.souvenirs?.box||[];
const collection=()=>pierMods.souvenirs;
const find=id=>box().find(o=>o.id===id);
const slot=n=>Number.isInteger(n)&&n>=0&&n<limit;
const stamp=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
const line=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n&&!/[\u0000-\u001f\u007f\u2028\u2029]/.test(s);
const keyOK=s=>typeof s==='string'&&/^[a-zA-Z0-9:._-]{1,160}$/.test(s);
const visible=()=>!sheet.hidden&&sheet.dataset.open==='capsule';
const front=()=>!paused&&!document.hidden&&!window.pcBackground;
const day=()=>localDate(clock());
const dateAt=s=>new Date(s+'T12:00:00');
const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&localDate(+dateAt(s))===s;
const future=s=>valid(s)&&s>day();
const ready=r=>!!r&&clock()>=r.at&&day()>=r.due;
const count=n=>'第 '+(n+1)+' 瓶';
const available=()=>!native||['capsuleRead','capsuleWrite','capsuleCommit'].every(k=>typeof native[k]==='function');
let draft=null,page='',handle=null,focus=null,openedToday='',nextRefresh=0,confirming=null;
function afterDays(n){
 const date=dateAt(day());date.setDate(date.getDate()+n);return localDate(+date)
}
function keyFor(n,id){
 return ['btl',n,id,clock(),day(),draft.date,Math.floor(Math.random()*0x100000000).toString(36)].join('.')
}
// Dates on the original slip remain fixed when players change time zones.
// The item lock can reconstruct an active slip after a partial migration.
function unpack(key,n){
 if(!keyOK(key)||!slot(n))return;
 const parts=key.split('.'),[type,index,id,at,made,due,serial]=parts;
 if(parts.length!==7||type!=='btl'||index!==String(n)||!stamp(+id)||!stamp(+at)||!valid(made)||!valid(due)||made>=due||!/^[a-z0-9]{1,8}$/.test(serial))return;
 return {key,n,id:+id,at:+at,made,due}
}
function init(){
 const old=Array.isArray(S.capsules)?S.capsules:[];
 S.capsules=Array.from({length:limit},(_,n)=>{
  const h=old[n],m=unpack(h?.key,n);
  if(!m)return null;
  return {key:m.key,opened:stamp(h.opened)&&h.opened>=m.at?h.opened:0}
 });
 draft=confirming=handle=focus=null;page=openedToday='';nextRefresh=0;
 if(visible())home('已回到瓶架，先前的确认没有继续。')
}
function read(n){
 if(!slot(n)||!available())throw Error('capsule storage');
 const s=native?native.capsuleRead(n):localStorage.getItem(prefix+n)??'null';
 if(typeof s!=='string'||!s.length)throw Error('capsule unavailable');
 return s.length<=100000?s:'!'
}
// Create only in an empty slot, or remove exactly the reviewed copy. Never
// replace another sealed letter, including one from a different session.
function change(n,value,expected){
 if(!slot(n)||!line(value,100000)||!expected||value==='!'||(value==='null')===(expected==='null'))return false;
 if(read(n)!==expected)return false;
 if(native){
  if(native.capsuleWrite(n,value,expected)!==true)return false
 }else if(value==='null')localStorage.removeItem(prefix+n);
 else localStorage.setItem(prefix+n,value);
 return read(n)===value
}
// Detect accidental truncation or damage before trusting even valid JSON.
function checkText(s){
 let a=1,b=0;
 for(let i=0;i<s.length;i++){a=(a+s.charCodeAt(i))%65521;b=(b+a)%65521}
 return (b*65536+a).toString(36)
}
function wrap(key,c,p,words){
 const photo={stamp:p.stamp,place:p.place,sky:p.sky,jpg:p.jpg};
 const contents={key,uid:c.uid,item:c.item,name:c.name,words,photo};
 const text=JSON.stringify(contents);
 return JSON.stringify({v:1,check:checkText(text),contents})
}
function parse(s,n){
 if(s==='null'||s==='!')return;
 try{
  const a=JSON.parse(s),c=a?.contents,p=c?.photo,m=unpack(c?.key,n);
  if(a?.v!==1||!m||checkText(JSON.stringify(c))!==a.check||!keyOK(c.uid)||!/^[a-z]{1,25}$/.test(c.item)||
   !line(c.name,60)||!line(c.words,80)||!stamp(p?.stamp)||p.stamp>m.at||!line(p.place,90)||!line(p.sky,90)||
   typeof p.jpg!=='string'||p.jpg.length>96000||!/^\/9j\/[A-Za-z0-9+/]+=*$/.test(p.jpg))return;
  return {...m,...c}
 }catch{}
}
function inspect(n){
 const rec={n,status:'busy'};
 try{rec.raw=read(n)}catch{return rec}
 const h=S.capsules[n],c=parse(rec.raw,n),stored=unpack(h?.key,n);
 const locks=box().filter(i=>i.lock?.startsWith('btl.'+n+'.'));
 const own=locks[0],m=unpack(own?.lock,n);
 // The box is authoritative for ownership. A spare copy or an old save
 // must never release an unrelated numbered item or mint a replacement.
 if(locks.length>1||own&&(!m||m.id!==own.id||stored&&h?.key!==own.lock&&!h.opened)||
    own&&c&&(own.lock!==c.key||own.uid!==c.uid||own.item!==c.item)||
    !own&&stored&&!h.opened)return {...rec,status:'conflict'};
 if(own)return {...rec,status:'sealed',m,c};
 if(rec.raw==='null')return {...rec,status:'empty'};
 if(h?.opened&&stored&&(!c||stored.key===c.key)){
  return {...rec,status:'opened',m:stored,c,opened:h.opened}
 }
 const item=c&&find(c.id);
 if(c&&item?.opened?.includes(c.key))return {...rec,status:'opened',m:c,c};
 return {...rec,status:'pending',c,m:c,retry:!!(c&&item&&!item.lock&&item.uid===c.uid&&item.item===c.item&&clock()>=c.at&&future(c.due))}
}
function rows(){return Array.from({length:limit},(_,n)=>inspect(n))}
function freeSlot(){
 for(let n=0;n<limit;n++)if(inspect(n).status==='empty')return n
}
// Plan the world's next state on private copies. The live inventory never
// changes during a slow or failed write. No event or reward is issued here.
function plan(m,opening){
 if(!m||!collection()||!front()||!S.souvenirs||!S.capsules)return;
 const prior=S.souvenirs,refs=S.capsules,i=prior.box.findIndex(o=>o.id===m.id),item=prior.box[i];
 if(!item||(opening?item.lock!==m.key:!!item.lock))return;
 const copy={...prior,box:prior.box.slice()},next=refs.slice();
 copy.box[i]={...item};
 try{
  S.souvenirs=copy;S.capsules=next;
  if(!collection()[opening?'release':'seal'](m.id,m.key))return;
  next[m.n]={key:m.key,opened:opening?clock():0};
  let raw=JSON.stringify(pack());
  if(native&&raw.length>600000)raw=guestSnapshot(raw);
  if(native&&raw.length>600000)return;
  return {raw,apply(){
   if(copy.box[i].lock)item.lock=copy.box[i].lock;else delete item.lock;
   if(copy.box[i].opened)item.opened=copy.box[i].opened;
   refs[m.n]=next[m.n];nextSave=now+5000
  }}
 }catch{return}finally{S.souvenirs=prior;S.capsules=refs}
}
function commit(next){
 if(!next||!front())return false;
 const {raw}=next;
 try{
  if(native){
   // This bridge verifies the snapshot in a SQLite transaction or via
   // synchronous SharedPreferences.commit(), never asynchronous apply().
   if(native.capsuleCommit(raw)!==true)return false
  }else{
   localStorage.setItem(world,raw);
   if(localStorage.getItem(world)!==raw)return false
  }
 }catch{return false}
 next.apply();return true
}

// Work only with the game's own 320 × 240 JPEG. Check the envelope before
// decoding, then verify the actual frame. No file picker or remote URL.
async function develop(p,canvas){
 let bitmap;
 try{
  const bytes=Uint8Array.from(atob(p.jpg),c=>c.charCodeAt(0)),n=bytes.length;
  if(bytes[0]!==255||bytes[1]!==216||bytes[n-2]!==255||bytes[n-1]!==217)throw Error();
  let size=false;
  for(let i=2;i<n-8;){
   if(bytes[i]!==255||bytes[i+1]===218)break;
   const length=bytes[i+2]*256+bytes[i+3];
   if(length<2||i+length+2>n)break;
   if([192,193,194].includes(bytes[i+1])){
    size=length>=8&&bytes[i+5]===0&&bytes[i+6]===240&&bytes[i+7]===1&&bytes[i+8]===64;break
   }
   i+=length+2
  }
  if(!size)throw Error();
  bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
  if(bitmap.width!==320||bitmap.height!==240)throw Error();
  if(canvas?.isConnected){
   canvas.getContext('2d').drawImage(bitmap,0,0);
   canvas.dataset.ready='1';canvas.nextElementSibling.remove()
  }
  return true
 }catch{
  if(canvas?.isConnected)canvas.nextElementSibling.textContent='底片暂时读不出';
  return false
 }finally{bitmap?.close()}
}
const icon=i=>'<i class="btIcon btI'+i+'" aria-hidden="true"><img alt="" draggable="false" src="glassletter.png"></i>';
const button=(act,title,style='option')=>btn('capsule/'+act,esc(title),style);
const row=(...buttons)=>'<div class="btRow">'+buttons.filter(Boolean).join('')+'</div>';
const small=s=>'<small>'+esc(s)+'</small>';
const para=s=>'<p>'+esc(s)+'</p>';
const band=(i,title,text)=>'<div class="btBand">'+icon(i)+'<div><b>'+esc(title)+'</b>'+small(text)+'</div></div>';
const back=()=>button('home','回瓶架');
const goods=o=>'<span class="btItem">'+o.icon+'</span>';
const card=i=>'<span class="btPicture"><canvas width="320" height="240" data-glass="'+i+'" aria-label="游戏内照片"></canvas><span>正在显影…</span></span>';
const linkItem=id=>btn('souvenirs/open/'+id,'查看这件纪念物');
const album=()=>btn('photolife/list','海岛相册');
const list=()=>btn('souvenirs/box','纪念匣');
const contact=()=>row(list(),album(),btn('pier','小镇手账'));
const keep=(o,v)=>o&&v&&o.id===v.id&&o.uid===v.uid&&o.item===v.item;
function render(k,title,html,msg='',cards=[]){
 page=k;focus=null;openedToday=day();
 openPanel(title,'<section class="btPage">'+(msg?'<div class="btNote" role="status">'+esc(msg)+'</div>':'')+html+'</section>','capsule');
 handle=sheet.querySelector('.btPage');
 for(const cv of handle.querySelectorAll('canvas[data-glass]'))develop(cards[+cv.dataset.glass],cv)
}
function alert(text){
 if(!visible()||!handle?.isConnected)return;
 let n=handle.querySelector('.btNote');
 if(!n){n=document.createElement('div');n.className='btNote';n.setAttribute('role','status');handle.prepend(n)}
 n.textContent=text;sheet.scrollTop=0
}
function current(el){
 return visible()&&front()&&el===handle&&el.isConnected
}
function waitFor(el,on){
 el.setAttribute('aria-busy',on?'true':'false');
 for(const b of el.querySelectorAll('button'))b.disabled=on
}
const textFor=r=>{
 const m=r.m;
 if(r.status==='conflict')return ['物品待核对','保留原件和封条',2];
 if(r.status==='busy')return ['暂时读不到','稍后再来',2];
 if(r.status==='opened')return ['已开启',r.opened?localDate(r.opened):m.due,1];
 if(r.status==='pending')return [r.c?'封存未完成':'底片有损伤',r.c?'尚未锁住物品':'物品没有扣留',3];
 return [ready(m)?'可以开启':'封存中',m.due+(r.c?'':' · 核对底片'),ready(m)?1:0]
};
function home(msg=''){
 draft=confirming=null;
 const items=rows(),active=items.filter(r=>r.status!=='empty'),free=active.length<limit;
 const readyN=active.filter(r=>r.status==='sealed'&&ready(r.m)).length;
 const prompt=readyN?readyN+' 封信到了约定的日子':'写给以后的我';
 const body=active.sort((a,b)=>+ready(b.status==='sealed'&&b.m)-+ready(a.status==='sealed'&&a.m)||a.n-b.n).map(r=>{
  const [status,desc,i]=textFor(r);
  const bright=r.status==='sealed'&&ready(r.m);
  return btn('capsule/view/'+r.n,icon(i)+'<span><em>'+count(r.n)+'</em><b>'+status+'</b>'+small(desc)+'</span>','btBottle'+(bright?' btNow':''))
 }).join('');
 const size=items.some(r=>r.status==='busy')?'部分瓶位尚未核对':'瓶架 · '+active.length+' / '+limit+'　按本机日期开启';
 let html=band(readyN?1:0,prompt,size);
 if(!available()||items.every(r=>r.status==='busy')){
  return render('home','时间胶囊',band(0,'本机瓶架','暂时无法读取')+para('相册和纪念匣都不会改动。')+row(button('home','重新读取','major'))+contact(),msg)
 }
 if(free)html+=row(button('new',active.length?'再封一瓶':'开始封存','major'));
 else html+=para('瓶架满了。可以在已开启的瓶子里移除照片副本和信，腾出位置。');
 if(active.length)html+='<div class="btShelf">'+body+'</div>';
 else html+='<article class="btIntro">'+icon(3)+'<div><b>把今天封进玻璃瓶</b>'+para('放一件纪念物、一张游戏里的照片，再留一句话。等约定的日子到了，亲手拔开瓶塞。')+'</div></article>';
 html+=contact()+small('这封信只留在本机瓶架。照片和留言不进入聊天、记忆检索、小报或通知。原相册保留原片。');
 render('home','时间胶囊',html,msg)
}
function stages(n){
 return '<div class="btSteps">'+['挑一件','选照片','写句话'].map((s,i)=>'<span class="'+(i===n?'btAt':i<n?'btPassed':'')+'">'+(i<n?'✓ ':i+1+' ')+s+'</span>').join('')+'</div>'
}
function start(id=0,photo=null){
 draft=confirming=null;
 if(!collection()?.entries||!S.souvenirs)return home('先等纪念匣准备好。');
 if(!slot(freeSlot()))return home('没有空瓶位。原件都保留着。');
 draft={date:afterDays(7),words:'',photo};
 if(id){
  draft.item=collection().entries().find(o=>o.id===id);
  if(!draft.item)return home('这件纪念物已封存或离开了匣子。');
  return pictures()
 }
 choose()
}
function choose(msg=''){
 const items=collection().entries();
 const tiles=items.map(o=>btn('capsule/pick/'+o.id,goods(o)+'<b>'+esc(o.name)+'</b>'+small('第 '+o.id+' 枚'+(o.place?' · '+o.place:'')),'btPrint')).join('');
 render('choose','一件纪念物',stages(0)+band(0,'想留住哪一件？','封存后暂时不能送人或放回背包。开启时，原来的那一枚会回到纪念匣。')+
  (tiles?'<div class="btGrid">'+tiles+'</div>':para('纪念匣里还没有能封存的物品。先去海边找找，或从背包里单独留一件。'))+
  row(btn('souvenirs/seek','去海边'),btn('souvenirs/pack','背包留念'),back()),msg)
}
function pictures(msg=''){
 const ok=photoLoad(),photos=ok?albumRows.filter(r=>r.card&&r.card.stamp<=clock()):[];
 draft.photos=photos;
 const tiles=photos.map((r,i)=>btn('capsule/select/'+i,card(i)+'<b>'+esc(r.card.place)+'</b>'+small(localDate(r.card.stamp)+' · '+r.card.sky),'btPrint')).join('');
 render('pictures','一张海岛照片',stages(1)+band(3,'把哪一刻带到以后？','封存一份独立副本。之后整理相册，瓶里的照片也会留着。')+
  (tiles?'<div class="btGrid">'+tiles+'</div>':para(ok?'还没有可用的照片。到海岛相册拍一张，再回来封存吧。':'暂时读不到相册。'))+
  row(button('choose','改选物品'),ok?album():button('pictures','再读一次'),back()),msg,photos.map(r=>r.card))
}
function tokenItem(o){
 return '<div class="btItemLine">'+goods(o)+'<div><b>'+esc(o.label)+'</b>'+small(o.place||'来自纪念匣')+'</div></div>'
}
function print(p,mini=false){
 return '<figure class="btPhoto'+(mini?' btMini':'')+'">'+card(0)+'<figcaption>'+esc(p.place)+' · '+esc(p.sky)+small(localDate(p.stamp)+'　'+when(p.stamp))+'</figcaption></figure>'
}
function write(msg=''){
 const p=draft.photo.card;
 render('write','写给以后的我',stages(2)+tokenItem(draft.item)+print(p,true)+
  '<label class="btLetter">留一句话<input id="btWords" type="text" placeholder="那天的海风，你还记得吗？" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" value="'+esc(draft.words)+'"></label>'+
  '<label class="btDate">'+icon(2)+'<span>约定开启日<input id="btDate" type="date" min="'+afterDays(1)+'" value="'+esc(draft.date)+'"></span></label>'+
  row(button('days/1','明天'),button('days/7','七天后'),button('days/30','三十天后'))+
  row(button('pictures','换照片'),button('preview','检查内容','major'))+
  row(back())+small('限 80 字。草稿只在本次编辑时保留。封存前可以改动，封好后不能提前打开。'),msg,[p]);
 handle.addEventListener('input',e=>e.currentTarget.querySelector('.btNote')?.remove())
}
function remember(){
 if(page!=='write'||!draft)return;
 draft.words=handle.querySelector('#btWords').value.trim();
 draft.date=handle.querySelector('#btDate').value
}
function preview(){
 remember();
 if(!line(draft.words,80))return alert('请留下一句不超过 80 字的话。');
 if(!future(draft.date))return alert('选明天或更晚的本机日期。');
 const p=draft.photo.card,n=freeSlot();
 if(!slot(n))return home('还没有空瓶位。纪念物仍在匣中。');
 draft.n=n;
 render('preview','检查封存内容',band(2,count(n)+' · '+draft.date+' 开启','封存后不能提前取出。开启时会归还原来的纪念物，不花贝壳币。')+
  print(p,true)+tokenItem(draft.item)+'<blockquote>'+esc(draft.words)+'</blockquote>'+
  row(button('write','再改一改'),button('seal','确认封存','major'))+small('照片副本与留言仅保存在这台设备上。'),'', [p])
}

function verifyPhoto(r){
 try{return !!r?.card&&photoRow(r.slot)?.source===r.source&&r.card.stamp<=clock()}catch{return false}
}
async function seal(){
 const el=handle,d=draft;
 if(!d||!slot(d.n)||!future(d.date)||!line(d.words,80))return write('日期或留言需要重新确认。');
 waitFor(el,true);
 try{
  const ok=await develop(d.photo.card);
  if(!current(el)||d!==draft)return;
  if(!ok||!verifyPhoto(d.photo))return pictures('相片已变动或无法显影，请重选。纪念物没有封存。');
  if(!future(d.date))return write('跨过了一天，请重新选择开启日。');
  const n=d.n,o=collection().entries().find(o=>keep(o,d.item));
  if(!o)return choose('这件物品不再可用。请重新选择。');
  if(inspect(n).status!=='empty')return home('瓶位已变化。没有覆盖原来的信。');
  const key=keyFor(n,o.id),value=wrap(key,o,d.photo.card,d.words),c=parse(value,n);
  if(value.length>100000||!c)return pictures('这张底片无法装进瓶里。请重选一张。');
  const next=plan(c,false);
  if(!next)return alert('还不能保存封条，纪念物仍在匣中。');
  // The independent copy is written and read back first. A crash here
  // leaves a recoverable draft. It cannot silently take the physical item.
  if(!change(n,value,'null'))return home('未能核对瓶中副本，物品没有封存。请回瓶架检查。');
  if(!commit(next))return home('封条没能保存。副本留在瓶架，物品仍可取用。修好存储后可继续封存。');
  draft=null;detail(n,'封好了。等到约定日，再一起打开。')
 }catch{if(current(el))home('本机暂时没能保存，物品没有封存。请检查设备空间和瓶架。')}
 finally{if(current(el))waitFor(el,false)}
}
function detail(n,msg=''){
 if(!slot(n))return home();
 draft=confirming=null;
 const r=inspect(n),{m,c}=r;
 if(r.status==='empty')return home(msg||'这个位置现在是空的。');
 const [label,desc,i]=textFor(r);
 let html=band(i,count(n)+' · '+label,desc);
 const again=row(button('view/'+n,'重新读取'),back());
 if(r.status==='busy')html+=para('本机存储暂时没有回应，封条和纪念物都会保留。')+again;
 if(r.status==='conflict')html+=para('封条与纪念匣对不上。为保留原来的物品，暂时不能开启、覆盖或删除。')+again;
 if(r.status==='sealed'){
  const due=ready(m);
  html=band(due?1:0,count(n)+' · '+(due?'约定日到了':'等待开启'),m.made+' 封存')+
   '<article class="btIntro">'+icon(2)+'<div><b>'+esc(m.due)+'</b>'+para(due?'那天写下的话，就在这里等你。':'在约定日期到来之前，留一点好奇给未来的自己。')+'</div></article>'+
   (c?small('一件纪念物 · 一张照片 · 一句话'):para('暂时读不到完整副本。先保留原件，到期后仍可凭封条取回纪念物。'))+
   row(back(),due?(c?button('open/'+n,'拔开瓶塞','major'):button('recover/'+n,'取回原物')):button('view/'+n,'核对日期'))
 }
 if(r.status==='opened'){
  const o=find(m.id),same=o&&(!c||keep(o,c));
  html+=(c?print(c.photo)+'<blockquote>'+esc(c.words)+'</blockquote>'+para(c.name+' · 第 '+m.id+' 枚'):
   para('副本未能完整读出。原物已取回，不会再发一份。'))+
   (same?row(linkItem(m.id)):small('那天取回的纪念物已经离开匣子。'))+
   row(back(),button('drop/'+n,'移除副本'))
 }
 if(r.status==='pending'){
  const note=r.retry?'副本已经写好，物品没有锁定。可确认后继续封存。':
   '没有可用的封条。原物不会被重复扣留或发放，可保留这份副本稍后再检查。';
  html+=para(note)+(r.retry?para(c.name+' · 第 '+m.id+' 枚，约定 '+m.due+' 开启。')+
   row(button('retry/'+n,'确认继续封存','major')):'')+row(back(),button('drop/'+n,'清理未封存副本'))
 }
 render('detail','时间胶囊',html,msg,r.status==='opened'&&c?[c.photo]:[]);
 focus=r
}
function sameCopy(a,b){
 return a&&b&&a.n===b.n&&a.status===b.status&&a.m?.key===b.m?.key&&a.raw===b.raw
}
async function unlock(n,retry=false){
 const el=handle,r=inspect(n);
 if(!sameCopy(r,focus)||!r.c||(retry?!r.retry:r.status!=='sealed'||!ready(r.m)))return detail(n,'瓶子状态变了，请重新核对。');
 waitFor(el,true);
 try{
  const ok=await develop(r.c.photo);
  if(!current(el))return;
  const a=inspect(n);
  if(!sameCopy(r,a)||(retry?!a.retry:!ready(a.m)))return detail(n,'日期或封条有变化，请重新核对。');
  if(!ok){
   if(retry)return detail(n,'照片读不出，物品没有封存。');
   return recover(n,true)
  }
  if(!commit(plan(a.m,!retry)))return detail(n,retry?'暂时没能保存，纪念物仍可取用。':'暂时没能保存。原物仍在封存中，请稍后重试。');
  return detail(n,retry?'封好了，静候约定日。':'这一天到了。原来的纪念物已回到匣中。')
 }catch{if(current(el))detail(n,'本机读写遇到了问题，请核对瓶架后再试。')}
 finally{if(current(el))waitFor(el,false)}
}
// A missing copy must not strand an item forever. Only the matching lock
// after its original local due date can recover that exact unit.
function recover(n,decodeFailed=false){
 const r=inspect(n);
 if(!sameCopy(focus,r)||r.status!=='sealed'||!ready(r.m)||r.c&&!decodeFailed)return detail(n);
 confirming=r;
 render('recover','取回原物？',band(2,count(n)+' · 已到约定日','照片或信暂时读不出。')+
  para('只解除第 '+r.m.id+' 枚纪念物的封条，不会补发或删除副本。也可以再等一等，稍后重试。')+
  row(button('view/'+n,'稍后再试'),button('take/'+n,'确认取回原物','major')))
}
function take(n){
 const r=inspect(n);
 if(!sameCopy(confirming,r)||r.status!=='sealed'||!ready(r.m))return detail(n,'封条或日期已变化。');
 if(!commit(plan(r.m,true)))return detail(n,'暂时没能保存。物品仍在封存中。');
 if(r.raw==='null')return home('已凭原封条取回第 '+r.m.id+' 枚纪念物。没有补发照片或信。');
 detail(n,'原物已取回。副本仍然保留，稍后可重试。')
}
function askDrop(n){
 const r=inspect(n);
 if(!sameCopy(focus,r)||!['opened','pending'].includes(r.status))return detail(n);
 confirming=r;
 render('drop','移除瓶中副本？',band(3,count(n)+' · '+(r.status==='opened'?'已经开启':'未完成封存'),'移除后会空出这个瓶位。')+
  para('将永久删除这瓶里的照片副本和留言，无法找回。不会改动海岛相册、纪念物或其他瓶子。')+
  row(button('view/'+n,'再想想'),button('erase/'+n,'确认永久删除','option btDanger')))
}
function erase(n){
 const r=inspect(n);
 if(!sameCopy(confirming,r)||!['opened','pending'].includes(r.status))return detail(n,'内容变了，没有删除。');
 try{
  if(change(n,'null',r.raw)){
   // Any obsolete opened receipt is inert once its copy has gone. Reusing
   // the empty slot always issues a fresh key. A lock is never discarded.
   if(S.capsules[n]?.opened)S.capsules[n]=null;
   return home('这份照片副本和信已移除。原相册和纪念物不受影响。')
  }
 }catch{}
 home('未能确认移除结果，已重新读取瓶架。')
}
function action(k,t){
 if(!front())return;
 if(!k||k==='home')return home();
 if(k==='item'){
  const o=find(+t);
  if(!o)return home('这件物品不在匣中了。');
  if(o.lock){
   const n=S.capsules.findIndex((_,i)=>!!unpack(o.lock,i));
   return n<0?home('封条暂时无法识别，原物已保留。'):detail(n)
  }
  return start(o.id)
 }
 if(k==='photo'){
  const p=albumFocus?.row;
  if(sheet.hidden||sheet.dataset.open!=='photodetail'||!p?.card||t!==p.key||!verifyPhoto(p))return home('相片已变动。请重新选择。');
  return start(0,p)
 }
 if(!visible()||!handle?.isConnected||handle.getAttribute('aria-busy')==='true')return;
 const key='capsule/'+k+(t===undefined?'':'/'+t);
 if(!Array.from(handle.querySelectorAll('button')).some(b=>b.dataset.ui===key&&!b.disabled))return;
 const n=+t;
 if(k==='new')return start();
 if(k==='view')return detail(n);
 if(k==='open'||k==='retry')return unlock(n,k==='retry');
 if(k==='recover')return recover(n);
 if(k==='take')return take(n);
 if(k==='drop')return askDrop(n);
 if(k==='erase')return erase(n);
 if(!draft)return;
 if(k==='choose')return choose();
 if(k==='pick'){
  const o=collection().entries().find(o=>o.id===n);
  if(!o)return choose('刚才的纪念物已不可用。');
  draft.item=o;return draft.photo?write():pictures()
 }
 if(k==='select'){
  const p=draft.photos?.[n];
  if(!verifyPhoto(p))return pictures('相片已变动。请重新选择。');
  draft.photo=p;return write()
 }
 if(k==='pictures'){remember();return pictures()}
 if(k==='days'&&[1,7,30].includes(n)){
  const input=handle.querySelector('#btDate');input.value=afterDays(n);handle.querySelector('.btNote')?.remove();
  return
 }
 if(k==='write')return write();
 if(k==='preview')return preview();
 if(k==='seal')return seal()
}
function clear(){
 draft=handle=confirming=focus=null;page=''
}
function tick(){
 if(!visible()){
  if(handle)clear();
  return
 }
 if(!front()||now<nextRefresh)return;
 nextRefresh=now+10000;
 if(handle?.getAttribute('aria-busy')==='true'||day()===openedToday)return;
 if(page==='home')home();
 else if(page==='detail')detail(focus?.n)
}
function cover(){
 if(!visible())return;
 // No stale confirm dialog or private message left underneath another task.
 clear();closePanel()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cover()});
window.addEventListener('pagehide',cover);
function fromPhoto(r){
 return row(button('photo/'+r.key,'和纪念物一起封存'))
}
function fromItem(v){
 return row(button('item/'+v.id,v.lock?'到时间胶囊查看':'放进时间胶囊'))
}
registerPier('capsule',{init,tick,action,fromPhoto,fromItem,cover,
 cards(){
  const n=(S.capsules||[]).filter((h,i)=>h&&!h.opened&&ready(unpack(h.key,i))).length;
  return [['capsule',4,'时间胶囊',n?n+' 瓶可以开启':'写给以后的我']]
 }})
})();

