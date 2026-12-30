// Souvenirs keep the very same painted icon in the store and on the windowsill.
function shelfMini(c,x,y,n){
 cropGoods(c,shelfGoods[n-20],x-11,y-21,22)
}
function paintLanternHome(o,x,y){
 if(!S.isle)return;
 const n=map.lantern||maps[o.id].lantern,owner=homeOwner(n),color=lanternHomes[n-1][3];
 const lamp=owner&&(owner.roomStyle?.lamp??skyDark());
 if(map===town){
  frame(x-10,y-15,21,8,owner?'#95523c':'#8b674f',brown);
  p(x-8,y-14,17,5,owner?'#ebbb74':'#ffebbc');
  for(let i=0;i<n;i++)p(x-n+2*i,y-13,1,3,brown);
  if(lamp){oval(x+21,y-22,20,16,'#ffe17950');oval(x+21,y-22,10,9,'#ffe1794a');patch(x+21,y-23,'#fff4bb')}
  if(owner){for(const d of [-1,1]){p(x+25*d-5,y-6,11,5,color);for(let j=-1;j<=1;j++)patch(x+25*d+j*4,y-9-(j?0:2),j?cream:'#ff9989')}}
  return
 }
 if(o.type==='table'&&owner){
  const s=roomViewState(owner);
  frame(x-14,y-36,29,5,color,brown);
  roomMiniature(ctx,x,y-36,s.display>=20?s.display:s.display?5+s.display:owner.story)
 }
 if(o.type==='window'){
  for(const d of [-1,1]){
   p(x+21*d-2,y-36,5,26,color);p(x+21*d-2,y-20,5,2,light)
  }
 }
 if(o.type==='shelf'&&owner){
  frame(x-5,y-62,11,12,lamp?'#ffdf90':color,brown);p(x-2,y-65,5,3,brown);
  if(lamp){oval(x,y-57,23,22,'#ffe27f50');patch(x,y-57,cream)}
 }
 if(o.type==='bed'&&owner){
  const [,edge,cloth,band,star]=roomLinen[roomViewState(owner).tone];
  frame(x-21,y-30,43,30,cloth,edge);p(x-19,y-28,39,5,band);p(x-19,y-22,39,1,edge);
  for(let i=-1;i<2;i++){patch(x+i*10,y-16,star);patch(x+i*10,y-7,star)}
 }
}
function renderPostcards(){
 for(const el of sheet.querySelectorAll('[data-place]'))drawPostcard(el.getContext('2d'),+el.dataset.place)
}
// Compact 216 × 87 landscapes. Each harbor has its own horizon, weather, landmark and keepsake.
function drawPostcard(c,n){
 const schemes=[
  ['#63afcd','#c6edeb','#fff1c0','#71baca','#388ca7','#216382','#bc845b','#df7259'],
  ['#76a5ba','#b7d8e2','#ebeddf','#6290a4','#356275','#294a67','#ccc2a1','#ad6b53'],
  ['#5e95ba','#8fded5','#f8edb6','#4cb9ac','#277d8e','#163d59','#986f5b','#f2a04f'],
  ['#27315b','#604c85','#dc8592','#72618c','#423669','#1e2747','#fac177','#e55b57'],
  ['#df9581','#ffbe84','#ffe6a4','#d99a64','#aa6554','#704057','#bd5345','#f5b05b'],
  ['#4988b2','#99d5d1','#ffe3b0','#63bab7','#378193','#1c455b','#d8945c','#ba5945']
 ];
 const [sky1,sky2,haze,sea1,sea2,ink,wood,red]=schemes[n],white='#fff4d6';
 const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const disc=(x,y,a,b,k)=>{for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-j*j/b/b));r(x-w,y+j,2*w+1,1,k)}};
 const peak=(x,y,h,sl,k)=>{for(let j=0;j<h;j++){const w=Math.floor(j*sl);r(x-w,y+j,2*w+1,1,k)}};
 const cloud=(x,y)=>{r(x,y,38,2,'#fff3dcaa');r(x+4,y-2,28,2,'#fff3dcaa');r(x+8,y-5,9,3,'#fff3dcaa');r(x+13,y-7,9,5,'#fff3dcaa')};
 const sail=(x,y,h)=>{
  r(x-h*.45,y,h,2,ink);r(x-h*.32,y+2,h*.7,2,wood);r(x,y-h,1,h,ink);
  for(let j=1;j<h-2;j++){r(x+1,y-h+j,Math.ceil(j*.5),1,white);r(x-Math.floor(j*.34),y-h+j,Math.floor(j*.34),1,'#e3c78d')}
  r(x+1,y-h,6,2,red)
 };
 const house=(x,y,k)=>{r(x-8,y-10,17,11,white);r(x+2,y-7,4,8,ink);r(x-5,y-7,4,4,k);peak(x,y-18,8,1.4,k);r(x-11,y-10,23,2,ink);r(x+4,y-19,3,8,k)};
 r(0,0,216,87,sky1);r(0,18,216,24,sky2);r(0,37,216,15,haze);
 for(let j=0;j<58;j++)r(seed(n,j)*216,seed(n+1,j)*40,3+seed(2,j)*13,1,'#ffeec22a');
 disc(157,22,12,12,white);
 if(n===3){
  disc(152,18,11,11,sky1);
  for(let j=0;j<38;j++){const x=seed(1,j)*216,y=seed(2,j)*38;r(x,y,1,1,white);if(j%9===2){r(x-1,y,3,1,white);r(x,y-1,1,3,white)}}
 }else {cloud(17,17);cloud(91,25);cloud(182,12)}
 for(let x=0;x<216;x++){
  const y=40+Math.sin(x/17+n)*6+Math.sin(x/6)*2+seed(x,n)*2;
  r(x,y,1,54-y,sea1)
 }
 r(0,53,216,34,sea2);r(0,54,216,3,sea1);
 for(let j=0;j<125;j++){
  const x=seed(27,j)*216,y=55+seed(j,n)*31;
  r(x,y,seed(22,j)*9+2,1,Math.abs(x-152)<4+(y-53)*.6?'#ffe99a99':j%2?'#ffffff3b':'#09264c42')
 }
 if(n===0){
  r(0,56,80,9,ink);for(let j=0;j<3;j++)house(10+j*21,55,j%2?wood:red);
  sail(99,66,36);sail(172,57,18);sail(130,60,12)
 }else if(n===1||n===4){
  for(let j=0;j<4;j++){
   const h=[34,23,39,24][j],x=[6,52,74,188][j];peak(x,53-h,h,1.45,j%2?sea2:sea1);
   if(n===1)peak(x,53-h,Math.floor(h*.31),1.43,white)
  }
  for(let x=0;x<216;x++)r(x,62+Math.sin(x*.047)*6,1,29,n===1?'#779a7c':'#b86b4b');
  for(let j=0;j<19;j++){const x=seed(6,j)*212,y=53+seed(9,j)*9;r(x,y,2,8,ink);peak(x,y-10,14,.38,n===1?ink:wood)}
  house(149,59,red);house(172,60,red);
  if(n===1)for(let i=0;i<4;i++){const x=18+i*22,y=73+i%2*6;r(x-3,y,2,5,ink);r(x+3,y,2,5,ink);disc(x,y,7,4,white);disc(x+6,y-2,3,3,ink)}
  else{house(41,69,red);for(let j=0;j<7;j++){disc(47+2*j,45-3*j,2+Math.floor(j/2),2,'#ffebccab')}for(let j=0;j<31;j++)r(seed(20,j)*213,74+seed(17,j)*12,2,2,haze)}
 }else if(n===3){
  for(let x=0;x<90;x++)r(x,52+Math.sin(x*.11)*2+x*.12,1,9,ink);
  for(let j=0;j<36;j++){const w=5+Math.floor(j/10);r(42-w,19+j,w*2,1,j>9&&j<17?red:white)}
  r(36,12,12,8,ink);r(38,13,8,5,'#ffdb87');peak(42,5,7,1.1,red);r(40,43,4,12,ink);
  for(let j=0;j<105;j++)r(46+j,15-j*.07,1,1+j*.18,'#ffe09748');
  disc(137,70,18,4,ink);r(151,64,6,6,ink);r(152,62,10,3,ink)
 }else{
  sail(143,62,26);sail(183,58,13);r(0,64,116,5,wood);r(0,68,116,3,ink);
  for(let i=0;i<6;i++)r(5+i*20,59,4,19,ink);
  if(n===2){
   r(21,31,3,34,wood);r(90,31,3,34,wood);
   for(let i=0;i<68;i++){const y=Math.floor(34+Math.sin(i/68*Math.PI)*9);r(23+i,y,1,1,ink);for(let j=1;j<17;j++)if(!((i+j)%7)||!((i-j)%7))r(23+i,y+j,1,1,'#234663ac')}
   for(let i=0;i<3;i++)disc(174+i*17,86,20,5+i*3,ink)
  }else{
   r(0,31,64,34,wood);r(0,38,57,26,ink);r(10,31,5,33,wood);peak(26,9,22,2,red);r(0,29,74,4,ink);
   for(let j=0;j<9;j++)r(31+j,52+j,60-2*j,1,j<2?white:j%3?wood:red);
   r(62,22,2,30,ink);r(64,23,13,5,red)
  }
 }
 if(n!==3)for(let i=0;i<3;i++){const x=89+i*10,y=11+i%2*4;r(x,y,3,1,ink);r(x+2,y+1,2,1,ink);r(x+4,y,3,1,ink)}
}

