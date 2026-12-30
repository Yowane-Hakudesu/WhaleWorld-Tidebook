// A resident's private conversations stay separate from the companion's diary.
const residentLines={
 momo:['我是沫沫，退潮时来月牙海滩找我吧。','今天捡到一对花纹相同的贝壳，你想看看吗？','这句话有点扎人。我先去海边走走。'],
 lulu:['我是露露！在喷泉边等朋友呢。','我在想野餐带哪种蛋糕。你爱吃酸一点的吗？','喂，这可不好笑。咱们换个说法吧。'],
 shio:['我叫汐。灯塔亮起来的时候，我就在这里。','风向变了。你听，浪声也近了。','先别说了。让我听会儿风。'],
 rin:['凛，邮局的。寄信还是找我？','信封角给你压平了。下次别塞得那么满。','这句话退回原处。等你愿意好好说再来吧。'],
 yuki:['我是雪，戴麦穗草帽的那个。海莓田归我照看。','刚才翻开叶子，底下藏着一串熟透的海莓。要尝一颗吗？','这话我不爱听。你先消消气，我去给海莓浇水了。'],
 nana:['我叫娜娜。刚在温泉街泡好一壶茶。','今天那眼泉水比平时暖，泡脚刚刚好。','这话听了让人不舒服。等茶凉一点再聊吧。'],
 bubble:['泡泡！岸边数小鱼的就是我。','猜猜那条银色的小鱼藏哪儿了？我数到它三次了！','这样说我会生气的。我去看鱼啦。'],
 sora:['我是空，正在找一条旧航线。','傍晚要去辨认北边的星星。要一起看海图吗？','先停一停吧。船员之间得相互尊重。']
};
function crossedRole(id,line){
 return id!=='me'&&/主人|(?:抱|捧|翻|拿|攥|写|掏).{0,8}手[帐账]|手[帐账]本|(?:我的|自己[的]?|一头|撩起|垂下|拨开|[（(，、])蓝发|蓝发(?:遮|垂|挡)|我(?:叫|是)溟月|我的鲸尾/.test(line||'')
}
function historyOf(id){
 return (S.history[id]||[]).filter(([,r])=>!crossedRole(id,r))
}
// Answer unambiguous profile questions without charging for a completion.
function profileFact(id,q){
 const s=q.replace(/[？?吗呀啊呢嘛，。！、～！!\s]/g,'');
 const target=Object.keys(people).find(k=>s.startsWith(people[k][0]))||id;
 const name=people[target][0],who=target===id?'我':name;
 const word=s.replace(new RegExp('^(?:请问|问一下|我想知道)?(?:'+name+'|你|本人)?(?:的|是)?'),'');
 if(/^(?:(?:什么|啥)性别|性别(?:是什么|是啥)?|男[孩生的性]?(?:子)?(?:还是|或是|是|或)女[孩生的性]?(?:子)?|女[孩生的性]?(?:子)?(?:还是|或是|是|或)男[孩生的性]?(?:子)?|男[生孩的性]|女[生孩的性])$/.test(word))return who+'是女生。';
 const r=neighborsBook[target];if(!r)return '';
 if(/^(?:干什么的|做什么工作|职业|职业是什么|什么职业|做什么的|工作是什么)$/.test(word))return who+'是'+r[0]+'，平时负责'+r[2]+'。';
 if(/^(?:住哪[里儿]?|家在哪[里儿]?|住在哪[里儿]?|住哪一间)$/.test(word))return who+'住在'+r[1]+'。在手账的「街坊」里点串门就能找到。';
 if(/^(?:爱好|爱好是什么|喜欢做什么|平时喜欢干什么|有什么爱好)$/.test(word))return who+'喜欢'+r[3]+'。';
 if(/^(?:在做什么|在干嘛|在忙什么|现在在干什么)$/.test(word))return who+'正在'+(isHost(target)?'家里招待客人':routineLabel(target))+'。';
 return ''
}
function residentContext(id,q=''){
 const travelMemory=travelRecollection(id,q);
 const here=map===home&&guest?.id===id;
 const o=places[id],near=here||isHost(id)||map===town&&actorPresent(o)&&Math.hypot(hero.x-o.cx,hero.y-o.fy)<6;
 return {actor:id,性别:'女',职业:neighborsBook[id][0],住处:neighborsBook[id][1],生活:storiesFor(id),...(travelMemory?{旅途记忆:travelMemory.line}:{}),name:people[id][0],状态:{正在做:here?'到鲸鱼小屋做客':isHost(id)?'在家招待客人':routineLabel(id),时间:new Date().getHours()+'时',天气:weather,
  感受:S.cool[id]>clock()?'想暂时保持距离':greeting?.id===id&&greeting.until>now?'专注倾听':'平静',
  ...(near&&troubled()?{观察:'朋友溟月看上去有点难过'}:{})},关系:ties(id)}
}
function residentReply(id,q,e){
 const fact=profileFact(id,q);if(fact)return fact;
 const [who,topic,boundary]=residentLines[id];
 if(socialTone(q)<0||S.cool[id]>clock())return historyOf(id).at(-1)?.[1]===boundary?'等我们都平静些再聊吧。':boundary;
 if(/你是谁|叫什么|自我介绍|认错|你是溟月|你是谁呀/.test(q))return who;
 const helped=travelRecollection(id,q);if(helped&&(/旅人|乞讨|乞丐|帮过谁|讨饭/.test(q)||q.includes(helped.name)))return helped.line;
 if(/愿望|梦想/.test(q))return neighborsBook[id][5];
 if(/和谁|聊了什么|最近见了谁/.test(q)&&storiesFor(id).最近往来)return '上次聊起这件事的是'+storiesFor(id).最近往来;
 if(/你喜欢什么|你最喜欢什么/.test(q))return '我喜欢'+neighborsBook[id][3]+'。';
 if(/记得|我喜欢什么/.test(q)&&pierMods.memories.preference(id))return '你说过喜欢'+pierMods.memories.preference(id)+'，我还记得。';
 if(/溟月/.test(q)&&/哭|委屈|不开心|伤心|难过/.test(q))return '你可以先轻声问问她，愿不愿意有人陪着。';
 if(/难过|伤心|委屈|好累|害怕|不开心/.test(q))return comfortLine(id);
 if(/你好|在吗|初次见面/.test(q))return who;
 if(q.startsWith('我喜欢'))return '原来你喜欢'+q.slice(3,38)+'。下次我会留意的。';
 if(e===1)return ['谢谢你记得我。','听你这么说，今天心情真好。'][historyOf(id).length%2]+topic;
 if(/[?？]|怎么|为什么|哪[里个儿]|什么|多少/.test(q))return '这个我还不清楚。你能再说具体一点吗？';
 return topic
}
