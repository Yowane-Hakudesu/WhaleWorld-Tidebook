// Synthetic legacy paper entries and the old unsigned copies made during upgrade.
const bay=require('./baytest.cjs');
bay(async({ev,reload})=>{
 await ev(()=>{
  prefs.sound=false;cancel();closePanel();
  const rows=[
   ['date','这次没去，改天再见。'],
   ['date','错过了和雪的约定，下次早点出发吧。'],
   ['date','赶在暴雨前收好旧码头的缆绳和木箱，挣了 35 枚贝壳币。'],
   ['movein','北星得到了救治，住进星灯旅舍。'],
   ['music','寄给雪一段小曲，回信里多了三个音。'],
   ['movein','北星和溟月在星灯旅舍商量过，去海盐烘焙坊完成了试工，确认留用后已到岗。听见她把工牌挂上去的声音，我也跟着松了一口气。']
  ],paper=islandEdition(),m=pierMods.memories;
  const article=(kind,text)=>{
   const row={kind,text,at:clock()};paper.items.unshift(row);
   return bayEvent({kind,title:columns[kind],place:'town',body:text,scope:'public'})
  };
  const ids=rows.map(r=>article(...r));
  const hidden=article('date','收回的风筝稿'),news=article('movein','北星住进星灯旅舍。');
  check(markRecord(m.raw(hidden),0,true),'hide mirror');
  check(m.amend(news,'','只在私人手账中的修正',clock()-1000),'owner annotation');
  check(m.amend(ids[2],'','小时候的潮汐灯',clock()-1200),'correction of a personal clipping');
  const root=bayEvent({kind:'construction',place:'dock',actors:['hero'],title:'补上灯罩',body:'新木桩敲牢了。',scope:'public',source:ids[0]});
  sessionStorage.pressOld=JSON.stringify({rows,ids,news,root,hidden,items:paper.items})
 });
 const verify=()=>ev(()=>{
  const {rows,ids,news,root,hidden,items}=JSON.parse(sessionStorage.pressOld),m=pierMods.memories;
  const deny=text=>rows.some(([,s])=>text.includes(s))||/收回的风筝稿|只在私人手账/.test(text);
  dispatch('isle/press/0');
  check(!deny(sheet.innerText)&&sheet.innerText.includes('北星住进星灯旅舍。'),'old edition privacy');
  check(JSON.stringify(items)===JSON.stringify(islandEdition().items),'old paper was rewritten');
  dispatch('gazette');
  check(!deny(sheet.innerText)&&sheet.innerText.includes('北星住进星灯旅舍。'),'new edition privacy');
  const source=[...sheet.querySelectorAll('.pressCut')].find(n=>n.innerText.includes('补上灯罩'));
  check(source,'public story missing');source.querySelector('button').click();
  check(!deny(sheet.innerText)&&!sheet.innerText.includes('追溯上一条'),'private source link');
  check(!bayFacts({uid:hidden,scope:'public'}).length,'hidden source appeared');
  check(bayFacts({uid:root,scope:'public'}).length===1,'related public article was dropped');
  ids.forEach((uid,i)=>{
   const r=m.raw(uid),e=bayDecode(r);
   check(e.body===rows[i][1]&&e.scope==='public','legacy row was rewritten');
   check(!bayFacts({uid,scope:'public'}).length,'private article indexed');
   check(m.read('hero',r)&&m.read('owner',r),'private original lost');
   check(!m.read('momo',r)&&!m.knows('shio',e),'other residents learned the private entry')
  });
  const corrected=m.read('hero',m.raw(ids[2]));
  check(corrected?.corrected&&!m.knows('momo',corrected)&&!m.knows('momo',bayDecode(corrected)),'correction changed access');
  const row=m.raw(news);
  check(m.read('hero',row).corrected&&!m.read('momo',row).corrected,'public amendment escaped');
  check(!deny(bayFacts({uid:news,scope:'public'})[0]?.body||''),'amendment in public text')
 });
 await verify();await reload();await verify();
 console.log('PASS legacy/private, hidden mirror, linked source, public original, private amendment and reload')
}).catch(e=>{console.error(e.stack);process.exitCode=1})
