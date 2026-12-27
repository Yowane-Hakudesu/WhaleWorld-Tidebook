// Desktop chrome: a tiny, original 160 x 64 coastal night chart.
if(window.whalePC)(()=>{
 const canvas=document.createElement('canvas');canvas.width=160;canvas.height=64;
 canvas.setAttribute('aria-hidden','true');$('pcSky').prepend(canvas);
 const c=canvas.getContext('2d');
 function block(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function star(x,y,color){block(x-1,y,3,1,color);block(x,y-1,1,3,color)}
 function draw(){
  const i=+$('pcSky').dataset.weather||0;
  const hues=['#334486','#416285','#345675','#31637b','#38447d','#557187','#453892','#273361','#974c75'];
  block(0,0,160,64,'#0b1634');
  for(let j=0;j<12;j++){c.globalAlpha=(j+1)/12;block(0,4*j,160,4,hues[i])}
  c.globalAlpha=1;
  for(let n=0;n<73;n++){
   const x=(13+n*43)%160,y=(12+n*n*3+n*11)%41;
   block(x,y,1,1,n%3?'#7398ca':'#ffeeb2')
  }
  const chart=[[73,15],[82,8],[90,10],[98,5],[107,11],[99,18],[90,10]];
  let a=chart[0];
  for(let b of chart){
   for(let k=1;k<10;k++)block(a[0]+(b[0]-a[0])*k/10,a[1]+(b[1]-a[1])*k/10,1,1,'#769ecd');
   a=b
  }
  for(const [x,y] of chart)star(x,y,'#fff5bc');
  for(let y=-7;y<=7;y++){
   const q=Math.floor(Math.sqrt(55-y*y));
   block(144-q,12+y,q*2+1,1,'#ffe094');
   if(y<4)block(145-q,12+y,Math.max(0,2*q-4),1,'#fff3b3')
  }
  for(let y=0;y<9;y++)block(0,46+y*2,160,2,['#72b9cf','#4d8fbc','#346fa2','#315281','#2f4b7a','#244473','#1f3b69','#1a3157','#152747'][y]);
  for(let n=0;n<48;n++)block(n*43%158,47+(n*n+2*n)%16,1+n%6,1,'#8bd5e285');
  for(let n=0;n<6;n++)block(142+Math.sin(n)*4,47+n*3,3+n%3,1,'#ffd886');
  for(let x=0;x<160;x+=2){
   const height=Math.round(2+3*Math.sin(x*.15)+2*Math.sin(x*.35));
   if(height>0)block(x,46-height,2,height,'#172950')
  }
  for(let n=0;n<48;n++){
   const h=1+Math.floor(n*.2);c.globalAlpha=.78-n*.014;
   block(120-n,24-h,1,h*2+1,'#ffe48a')
  }
  c.globalAlpha=1;
  for(let y=0;y<23;y++){
   const d=Math.floor(y/8);
   block(119-d,27+y,10+d*2,1,'#091a38');
   block(120-d,27+y,8+d*2,1,y>=8&&y<13?'#bd594a':'#fce3a4');
   block(125+d,27+y,3,1,y>=8&&y<13?'#873e49':'#92a1b3')
  }
  block(121,30,2,3,'#25426b');block(121,42,3,7,'#5b4754');
  block(117,26,14,2,'#0d1933');block(118,20,12,6,'#151f3e');
  block(119,21,10,5,'#ffa44c');block(120,21,6,5,'#fff3ae');block(122,20,1,6,'#c66e37');
  block(123,12,1,7,'#ffc571');block(124,12,5,2,'#ec876b');
  for(let j=0;j<4;j++)block(122-j*2,16+j,4+j*4,1,j===3?'#112145':'#e97455');
  for(let n=0;n<6;n++)block(111-4*n,48+n*3,23+8*n,3,n===0?'#658e89':n<3?'#223d60':'#102341');
  block(133,42,12,7,'#f7d192');block(135,44,4,5,'#93503e');
  for(let n=0;n<4;n++)block(135-n,39+n,7+n*3,1,'#ae4d4b')
 }
 new MutationObserver(draw).observe($('pcSky'),{attributes:true,attributeFilter:['data-weather']});draw();
 const nav=$('pcRail').querySelector('nav');
 const glyphs=[
 ['..bbbb..','.b....b.','bbbbbbbb','bggggggb','bbbyybbb','bggyyggb','bggggggb','bbbbbbbb'],
 ['..bbbbbb','.bgggggb','ybggbbgb','.bgggggb','ybggbbgb','.bgggggb','ybgggggb','.bbbbbbb'],
 ['.rr..rr.','ryrrrrrr','ryrrrrrr','rrrrrrrr','.rrrrrr.','..rrrr..','...rr...','........'],
 ['...rr...','..rrrr..','.rrrrrr.','rrrrrrrr','.byyyyb.','.bygbyb.','.bygbyb.','.bbggbb.'],
 ['........','yyyyyyyy','ybyyyyby','yybbbbyy','yybrrbyy','ybyrryby','yyyyyyyy','........'],
 ['....y...','.y.....y','...yyy..','..yyyyy.','y.yyyyy.','..ggggg.','.ggggggg','gggggggg']
 ];
 [...nav.children].forEach((button,i)=>{
  const icon=document.createElement('canvas');icon.width=icon.height=8;const pen=icon.getContext('2d');
  glyphs[i].forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.'){pen.fillStyle=({b:'#a4dfff',g:'#51b8c8',y:'#ffda79',r:'#ed8577'})[k];pen.fillRect(x,y,1,1)}}));
  button.querySelector('svg').replaceWith(icon)
 });
})()
