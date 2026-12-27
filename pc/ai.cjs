const roles=require('./roles.json');
function endpoint(c){
 const model=encodeURIComponent(c.model.replace(/^models\//,''));
 const u=new URL(c.url.replace('{model}',model));
 if(!c.model||u.username||u.password||u.hash||u.search||!(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))throw Error('请填写模型和 HTTPS 地址。本机可用 http://127.0.0.1');
 if(c.exact)return u;
 const a=u.pathname.replace(/\/+$/,'');
 const end=['/chat/completions','/chat/completions','/responses','/messages',':generateContent','/api/chat'][c.style];
 if(!end)throw Error('接口格式不正确');
 if(a.endsWith(end))return u;
 if(c.style===4)u.pathname=(a||'/v1beta')+'/models/'+model+end;
 else if(c.style===5)u.pathname=a.endsWith('/api')?a+'/chat':a+end;
 else u.pathname=(a||(u.hostname==='api.deepseek.com'?'':'/v1'))+end;
 return u
}
function payload(c,mode,data){
 const {model,style}=c;
 let system=roles[mode]||'';
 if(mode==='social')system=(roles[data.actor]||'')+system;
 if(['momo','lulu','shio','rin','yuki','nana','bubble','sora'].includes(mode))system+=roles.npc;
 if(!system)throw Error('未知角色');
 const {玩家,...context}=data;
 if(玩家)system+=' 根据当下问题作答。星标是重要原话，优先采用更正后的内容，不确定就坦言。讨论地点或作息不表示要求出发。';
 const input=mode==='test'?'OK':JSON.stringify(context)+(玩家?'\n玩家这次说：'+玩家:'');
 const user={role:'user',content:input},messages=[{role:'system',content:system},user];
 const limit=mode==='test'?64:mode==='diary'?420:256;
 if(style===5)return {model,messages,stream:false,options:{num_predict:limit}};
 if(style===4)return {systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:input}]}],generationConfig:{maxOutputTokens:limit}};
 if(style===3)return {model,system,messages:[user],max_tokens:limit};
 if(style===2)return {model,instructions:system,input,store:false,max_output_tokens:limit};
 const body={model,messages,stream:false};
 if(style===1)body.max_completion_tokens=Math.max(limit,512);else body.max_tokens=limit;
 if(endpoint(c).hostname==='api.deepseek.com')body.thinking={type:'disabled'};
 return body
}
function unpack(r){
 const words=a=>typeof a==='string'?a:Array.isArray(a)?a.filter(t=>!t.thought&&t.type!=='reasoning').map(t=>words(t.text||t.content)).join(''):'';
 const text=words(r.choices?.[0]?.message?.content||r.choices?.[0]?.text||r.output_text||r.output||r.content||r.candidates?.[0]?.content?.parts||r.message?.content||r.response).trim();
 if(!text)throw Error('没有收到正文，请检查模型和接口格式。');
 return {text,tokens:Number(r.usage?.total_tokens||r.usageMetadata?.totalTokenCount||((r.usage?.input_tokens||r.prompt_eval_count||0)+(r.usage?.output_tokens||r.eval_count||0)))||0}
}
async function ask(c,mode,data){
 const url=endpoint(c),body=payload(c,mode,data),headers={'Content-Type':'application/json'};
 const auth=c.auth||[1,1,1,2,3,5][c.style];
 if(auth!==5){
  if(!c.key)throw Error('请填写密钥或选择无密钥');
  headers[['','Authorization','x-api-key','x-goog-api-key','api-key'][auth]]=(auth===1?'Bearer ':'')+c.key
 }
 if(c.style===3)headers['anthropic-version']='2023-06-01';
 const res=await fetch(url,{method:'POST',body:JSON.stringify(body),headers,redirect:'error',signal:AbortSignal.timeout(40000)});
 if(!res.ok)throw Error('接口返回 HTTP '+res.status+'，请核对地址、模型与密钥');
 return unpack(await res.json())
}
module.exports={endpoint,ask,unpack,payload}
