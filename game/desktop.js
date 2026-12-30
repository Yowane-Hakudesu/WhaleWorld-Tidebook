// Runs only in the packaged desktop shell. Keep phone controls as fallback.
if(window.whalePC) (() => {
 const pc=window.whalePC,body=document.body;
 body.classList.add('pc');
 const put=(id,tag,html)=>{
  const el=document.createElement(tag);el.id=id;el.innerHTML=html;body.appendChild(el);return el
 };
 const icons={
  book:'M12 6Q8 2 2 4V19Q8 17 12 21Q16 17 22 19V4Q16 2 12 6V21',
  bag:'M5 9Q5 3 12 3T19 9V21H5ZM9 4V2H15V4M8 12H16V17H8Z',
  wave:'M2 9Q6 5 10 9T18 9L22 7M2 15Q6 11 10 15T18 15L22 13',
  heart:'M12 21L3 12C-2 4 7 0 12 7C17 0 26 4 21 12Z',
  home:'M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21',
  pin:'M6 4H18L16 9L20 14H4L8 9ZM12 14V22',
  keys:'M2 5H22V19H2ZM6 10H7M10 10H11M14 10H15M18 10H19M8 15H16'
 };
 const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
 const title=put('pcTitle','header','<span>🐋　潮汐小镇 <em>Whale World</em></span><button id="sideToggle">'+icon('book')+'<span>手账</span></button><button id="pcKeys">'+icon('keys')+'<span>快捷键</span></button><button id="miniToggle">'+icon('pin')+'<span>置顶小窗</span></button>');
 const rail=put('pcRail','aside','<div class="pcBinding"></div><div class="pcDate"><b>潮汐手账</b><time id="pcDate"></time></div>'+
  '<button data-ui="sky" id="pcSky"><span id="pcNow"></span><b id="pcWeather"></b><span id="pcNext"></span></button>'+
  '<section class="pcCard"><h3>溟月的近况<button data-ui="living" title="她的生活（H）">她的生活 <kbd>H</kbd></button></h3><div id="pcVitals"></div><p id="pcThought"></p></section>'+
  '<nav>'+[['bag','随身背包','bag','B'],['notes','小本子','book','J'],['people','居民册','heart','R'],['isle','小镇生活','home','L'],['letters','街角来信','book','N'],['sky','天气手账','wave','T']].map(([v,l,k,h])=>'<button data-ui="'+v+'">'+icon(k)+l+'<kbd>'+h+'</kbd></button>').join('')+'</nav>'+
  '<footer>W A S D　移动　 ·　滚轮缩放<br>按住溟月可以抱起她</footer>');
 function railVisible(v){body.classList.toggle('rail',v);$('sideToggle').classList.toggle('picked',v);resize();render()}
 function compact(on){body.classList.toggle('miniPC',on);$('miniToggle').title=on?'回到大窗口':'置顶小窗';$('miniToggle').lastElementChild.textContent=on?'还原':'置顶小窗';resize()}
 $('sideToggle').onclick=()=>{if(!sheet.hidden)closePanel();railVisible(!body.classList.contains('rail'))};
 $('miniToggle').onclick=()=>pc.command('compact');
 $('pcKeys').onclick=()=>openPanel('键盘与鼠标','<div class="pcShortcuts">'+[
  ['W A S D / 方向键','移动或游泳'],['E','与近处的人或物互动'],['空格','自己逛 / 接手'],['C','聊天'],['M','去哪儿'],['B','背包'],['J','小本子'],['R','居民册'],['L','小镇生活'],['N','街角来信'],['H','她的生活'],['P','海岛相册'],['T','天气手账'],['Shift','瞄准冲刺，再点目的地'],['F','镜头跟随'],['Esc','收起面板或取消瞄准'],['Tab','展开 / 收起手账'],['F8','桌边陪伴设置'],['F9','置顶小窗 / 还原'],['F11','全屏 / 还原']
 ].map(([k,v])=>'<div><kbd>'+k+'</kbd>'+v+'</div>').join('')+'</div><p class="paper">鼠标点击行走，按住地图拖动，滚轮缩放。快速来回拖动标题栏会摇晃小镇，可在设置里关闭。</p>','keys');
 function railTick(){
  if(document.hidden||rail.offsetWidth===0)return;
  const d=new Date(clock()),v=seaWeather(),i=skies.findIndex(a=>a[0]===v);
  $('pcDate').textContent=(d.getMonth()+1)+' 月 '+d.getDate()+' 日　周'+'日一二三四五六'[d.getDay()];
  $('pcNow').textContent=locationName()+'　'+when(clock());
  $('pcWeather').textContent=v;const next=skyTrial>=0?skyUntil:(islandSlot()+1)*600000;
  $('pcNext').textContent=when(next)+'  →  '+skies[naturalSky(next)][0]+'　›';
  $('pcSky').classList.toggle('dusk',skyDark());
  if($('pcSky').dataset.weather!==String(i))$('pcSky').dataset.weather=i;
  $('pcSky').style.setProperty('--tone',skyDark()&&i===0?'#41678a':skies[i][2]);
  const html=[['生命',S.hp,'#df8074'],['饱食',fullness(),'#e3a044'],['体力',S.energy,'#3bb1a2'],['心情',S.mood,'#659bcb']].map(([k,n,c])=>'<div>'+k+'<i><b style="width:'+clamp(n,0,100)+'%;background:'+c+'"></b></i>'+Math.round(n)+'</div>').join('');
  if(html!==railTick.last){$('pcVitals').innerHTML=html;railTick.last=html}
  $('pcThought').textContent=(auto?'自己逛 · ':'')+(auto&&S.danger&&!S.swim?'留在原地，等街坊来帮忙。':action||poseName()||stateText[condition]||skies[i][1])
 }
 new ResizeObserver(()=>{if(cv.clientWidth&&cv.clientHeight)resize()}).observe($('phone'));
 railVisible(true);railTick();setInterval(railTick,900);
 pc.on('compact',compact);pc.on('shake',()=>shakeTown());pc.on('response',(...a)=>window.receiveAI(...a));
 pc.on('quit',()=>{save();pc.command('exit')});
 native.motion(prefs.motion);
 const keys=new Set(),dirs={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 let keyboard=false;
 const textFocus=()=>document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
 function stride(continuing=false){
  if(!keys.size||paused||!sheet.hidden||textFocus()||lift||flight||drag||dash||stunned()||fear()||rescue||healthState()&&condition!=='ghost')return;
  if(!continuing&&keyboard&&(walking||S.swim&&strokes.length))return;
  let dx=0,dy=0;for(const k of keys){dx+=dirs[k][0];dy+=dirs[k][1]}
  dx=Math.sign(dx);dy=Math.sign(dy);if(!dx&&!dy)return;
  const x=Math.round(hero.x)+dx,y=Math.round(hero.y)+dy;
  if(S.swim){if(swimmable(x,y))paddle(x,y);else if(free(map,x,y))swimBack();keyboard=true;return}
  if(!keyboard){wakeReaction();cancel();follow();keyboard=true}
  const sx=Math.round(hero.x),sy=Math.round(hero.y);
  hero.face=dx?(dx>0?'right':'left'):dy<0?'back':'front';
  if(condition==='ghost'){if(cell(map,x,y))drift(x,y);return}
  if(!around(map,sx,sy).some(([a,b])=>a===x&&b===y))return;
  path=[[x,y]];walking=true;action='散步'
 }
 // Keep the gait continuous across tile boundaries while keys stay down.
 continueStride=()=>{if(keyboard&&keys.size&&!todo.length&&!auto&&condition!=='ghost')stride(true)};
 function clear(){keys.clear();keyboard=false}
 window.addEventListener('blur',clear);window.addEventListener('pointerdown',clear,true);
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(!keys.size&&!walking)keyboard=false});
 setInterval(()=>{if(keys.size)stride();else if(!walking||todo.length)keyboard=false},16);
 window.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||textFocus()||$('boarding'))return;
  const k=e.code;
  if(k in dirs){
   if(!sheet.hidden)return;
   e.preventDefault();if(!e.repeat){keys.add(k);stride()}return
  }
  if(e.repeat)return;
  const v={KeyB:'bag',KeyC:'chat',KeyM:'map',KeyJ:'notes',KeyR:'people',KeyL:'isle',KeyN:'letters',KeyH:'living',KeyP:'photolife',KeyT:'sky',KeyF:'focus',Space:'auto',ShiftLeft:'dash',ShiftRight:'dash'}[k];
  if(v){if(!sheet.hidden&&['auto','dash'].includes(v))return;e.preventDefault();enableSounds();dispatch(v);return}
  if(k==='KeyE'&&sheet.hidden){
   const distance=o=>Math.hypot(o.gx-hero.x,o.gy-hero.y);
   const o=map.things.filter(o=>o.label&&o.id&&actorPresent(o)&&distance(o)<2.4).sort((a,b)=>distance(a)-distance(b))[0];
   if(o)go(o.id);else show('靠近一点，再按 E。');return
  }
  if(k==='Tab'&&sheet.hidden){e.preventDefault();$('sideToggle').click()}
  if(k==='F8'){e.preventDefault();$('deskToggle')?.click()}
  if(k==='F9')pc.command('compact');
  if(k==='F11'){e.preventDefault();pc.command('full')}
 });
 window.addEventListener('whale-settings',async()=>{
  const c=await pc.ai('get');
  const select=(id,list,sel=0)=>'<select id="'+id+'">'+list.map((l,i)=>'<option value="'+i+'" '+(sel===i?'selected':'')+'>'+l+'</option>').join('')+'</select>';
  openPanel('AI 服务','<form id="pcAI"><label>接口格式'+select('protocol',['兼容对话','新版 Chat Completions','OpenAI Responses','Claude Messages','Gemini','Ollama Chat'],c.style)+'</label>'+
   '<label>服务地址<input id="urlPC" type="url" value="'+esc(c.url||'')+'" placeholder="https://…/v1"></label><label class="line"><input type="checkbox" id="exactPC" '+(c.exact?'checked':'')+'>使用完整地址，不拼接路径</label>'+
   '<label>模型名<input id="modelPC" value="'+esc(c.model||'')+'" placeholder="填写服务商给出的模型名"></label><label>验证方式'+select('authPC',['自动匹配','Bearer','x-api-key','x-goog-api-key','api-key','无密钥'],c.auth)+'</label>'+
   '<label>API 密钥<input id="keyPC" autocomplete="off" type="password" placeholder="'+(c.known?'已保存在 Windows，原地址可留空':'本机免密服务可留空')+'"></label><small>仅向你填写的服务发送对话和相关记忆。支持 HTTPS，本机可用 http://127.0.0.1:11434。测试会发出一次请求。</small><div class="row"><button type="submit" class="major">保存</button><button type="button" id="testPC" class="option">测试连接</button><button type="button" id="clearPC" class="option">断开并清除</button></div><p id="pcStatus" role="status"></p></form>','pcAI');
  const status=$('pcStatus');
  const run=async a=>{
   const v={style:+$('protocol').value,url:$('urlPC').value.trim(),model:$('modelPC').value.trim(),key:$('keyPC').value.trim(),exact:$('exactPC').checked,auth:+$('authPC').value};
   status.textContent='请稍候…';const r=await pc.ai(a,v);
   if(r.ok&&a!=='test'){window.aiChanged();if(status.isConnected)closePanel();show(a==='save'?'AI 配置已保存':'已切回本地对白，记忆仍在')}
   else status.textContent=r.ok?'连接成功':r.error||'连接失败'
  };
  $('pcAI').onsubmit=e=>{e.preventDefault();run('save')};$('testPC').onclick=()=>run('test');$('clearPC').onclick=()=>{if(confirm('清除本机 AI 服务配置？游戏记录将保留。'))run('clear')}
 })
})();
