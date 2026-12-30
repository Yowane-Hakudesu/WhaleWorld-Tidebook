'use strict';
const {contextBridge,ipcRenderer:ipc}=require('electron');
const actions=new Set(['ready','hover','down','move','up','back','close','pause','next','switch','edge','wave','open','cake']);
contextBridge.exposeInMainWorld('whaleBuddy',{
 on:fn=>{if(typeof fn==='function')ipc.on('buddy:child',(_,message)=>fn(message))},
 command:(action,value)=>{if(actions.has(action))ipc.send('buddy:control',action,value)}
});
