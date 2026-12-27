// Require two large changes in direction, never displacement alone.
module.exports=function(){
 let last=0,x=0,y=0,sum=0,turns=0,start=0,axis='x',sign=0,run=0,cooldown=0;
 return function(px,py,at,allowed=true){
  const a=px-x,b=py-y,dt=at-last;
  x=px;y=py;last=at;
  if(!allowed||dt>360||at-start>1550||at<cooldown){
   sum=turns=run=sign=0;start=at;return false
  }
  if(Math.max(Math.abs(a),Math.abs(b))<4)return false;
  if(!sign)axis=Math.abs(a)>Math.abs(b)?'x':'y';
  const d=axis==='x'?a:b;
  if(Math.abs(d)<3)return false;
  if(sign!==Math.sign(d)){
   if(run>=76)turns++;
   sign=Math.sign(d);run=0
  }
  sum+=Math.abs(d);run+=Math.abs(d);
  if(turns>=2&&run>=48&&sum>=325){cooldown=at+8000;return true}
  return false
 }
}
