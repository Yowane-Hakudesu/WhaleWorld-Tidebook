const {contextBridge,ipcRenderer:ipc}=require('electron');
function call(op,...args){
 const r=ipc.sendSync('store',op,args);
 if(!r||r.error)throw Error('本机读写失败');return r.value
}
const harbor={};
for(const k of ['save','load','chronicleAdd','chronicleRead','chronicleMark','shoreRead','shoreWrite','photoRead','photoWrite','capsuleRead','capsuleWrite','capsuleCommit','hasAI','notificationsOn','notifications','motion'])harbor[k]=(...a)=>call(k,...a);
harbor.motionAvailable=()=>true;
harbor.ask=(k,s)=>ipc.send('talk',k,s);
harbor.configure=()=>window.dispatchEvent(new Event('whale-settings'));
contextBridge.exposeInMainWorld('Harbor',harbor);
contextBridge.exposeInMainWorld('whalePC',{
 on:(k,fn)=>{if(['shake','compact','response','quit','pulse','background'].includes(k))ipc.on(k,(_, ...a)=>fn(...a))},
 notice:(kind,line)=>ipc.send('notice',kind,line),
 command:k=>ipc.send('window',k),
 buddy:{
  command:(k,v)=>ipc.invoke('buddy:command',k,v),
  on:fn=>{if(typeof fn==='function')ipc.on('buddy:host',(_,data)=>fn(data))},
  frame:(ticket,value)=>ipc.send('buddy:frame',ticket,value),
  bite:(ticket,result)=>ipc.send('buddy:bite',ticket,result)
 },
 ai:(action,config)=>ipc.invoke('ai',action,config)
})
