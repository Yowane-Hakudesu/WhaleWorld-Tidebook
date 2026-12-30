let ctx=g,ox=0,oy=0,sx=1,sy=1;
const ink='#445769',dark='#365063',cream='#fff3cc',wood='#99634e',brown='#754a43',ochre='#d59660',light='#ffdb89',white='#fffdf1',navy='#324674',blue='#4665a1';
function p(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,c){
 for(let j=-h;j<=h;j++){const a=Math.round(w*Math.sqrt(1-j*j/((h+.35)*(h+.35))));p(x-a,y+j,2*a+1,1,c)}
}
function frame(x,y,w,h,c,b=ink){p(x+1,y,w-2,h,b);p(x,y+1,w,h-2,b);p(x+1,y+1,w-2,h-2,c)}
function patch(x,y,c){p(x-1,y,3,1,c);p(x,y-1,1,3,c)}
function flower(x,y,c){p(x,y,1,3,'#478766');p(x-2,y+1,2,1,'#63964d');patch(x,y,c);p(x,y,1,1,'#f4a339')}
function water(x,y,k){
 p(x,y,T,V,k=='sea'?'#54b6c5':'#66c6c5');
 for(let i=0;i<6;i++){const v=seed(x,y,i+10);p(x+Math.floor(seed(x,y,i)*14),y+Math.floor(v*14),i%4+1,1,i%3?'#72cbd1':'#43a9c0')}
}
// A small school moves below the surface. Schools never occupy navigation tiles.
function reefFish(i,j,r){
 if((i<96&&j<128)||r>.011)return;
 const time=now/1050+r*1700,dx=Math.sin(time*.48),sign=Math.cos(time*.48)>0?1:-1;
 for(let n=0;n<4;n++){
  const x=i*T+dx*37-sign*n*9,y=j*V+Math.cos(n*3+time)*4+n*3;
  oval(x,y,4,1,'#14487267');
  p(x-sign*5,y-1+Math.sin(time*6+n),2,3,'#174a716b');
  p(x+sign*2,y-1,2,1,'#abf0f087')
 }
}
function background(m){
 let bg=document.createElement('canvas');bg.width=m.w*T;bg.height=m.h*V;ctx=bg.getContext('2d');
 for(const c of m.cells){
  const {kind:k,x:i,y:j}=c,x=i*T,y=j*V,r=n=>seed(i,j,n);
  if(k=='sea'||k=='pond'){water(x,y,k);if(k==='sea'){const near=[[i-1,j],[i+1,j],[i,j-1],[i,j+1]].some(([a,b])=>free(m,a,b));p(x,y,T,V,near?'#92f4c97a':'#1267a04f');const d=Math.max(i-93,j-125)+2*Math.sin(j*.42+i*.3)+r(6);if(d>0)p(x,y,T,V,'rgba(11,56,126,'+Math.min(.47,d*.017)+')')}continue}
  if(k=='wall'){p(x,y,T,V,brown);p(x+1,y+1,T-2,V-2,wood);p(x+1,y+1,T-2,2,ochre);continue}
  if(k=='wood'||k=='dock'){
   p(x,y,T,V,k=='wood'?'#b37958':'#915e48');
   for(let a=0;a<3;a++){p(x,y+5*a,T-1,4,k=='wood'?'#edb97e':'#c68b5a');p(x,y+5*a,T-1,1,k=='wood'?'#f6ca8e':'#dfa765');p(x+2,y+5*a+2,1,1,'#ae734e');p(x+7+Math.floor(r(a)*5),y+5*a+2,4,1,'#d69961')}
   if(k=='wood'&&between(i,3,9)&&between(j,5,10)){
    p(x,y,T,V,(m.host||m.lantern)?m.color:'#62a4a3');if(i==3||i==9)p(i==3?x+2:x+T-4,y,2,V,cream);
    if(j==5||j==10)p(x,j==5?y+2:y+V-4,T,2,cream);patch(x+9,y+7,'#9bc9ad')
   }
   continue
  }
  if(k=='stone'){
   p(x,y,T,V,'#cba579');
   for(let a=0;a<3;a++)for(let b=0;b<2;b++){
    const xx=x+9*b,yy=y+5*a;
    p(xx,yy,8,4,['#efcc98','#f3d5a2','#efd4ab'][Math.floor(r(a*2+b)*3)]);p(xx+1,yy,6,1,'#f9e2b4')
   }
   continue
  }
  const grass=k=='grass',sand=k=='sand',base=grass?'#99c871':sand?'#f8d991':'#e6bd7a';
  p(x,y,T,V,base);
  for(let n=0;n<9;n++){
   const xx=x+1+Math.floor(r(n)*15),yy=y+1+Math.floor(r(n+63)*12);
   p(xx,yy,n%2+1,1,grass?n%2?'#add479':'#88bf65':n%3?'#ffe5a6':'#d8aa6a');
   if(grass&&n==3){p(xx-1,yy-1,1,2,'#68a861');p(xx+1,yy-2,1,2,'#6eae65')}
  }
  if(grass&&r(122)<.29)flower(x+6+Math.floor(r(83)*7),y+4+Math.floor(r(85)*6),r(98)<.44?'#fff6d5':'#ff9c85')
  if(sand&&r(56)<.17)patch(x+10,y+7,'#ea9b6f')
 }
 if(m===town)for(let c of m.cells){
  const {x:i,y:j,kind:k}=c,x=i*T,y=j*V;
  if(k=='sea'||k=='pond'||k=='dock')continue;
  for(const [u,v]of [[-1,0],[1,0],[0,1],[0,-1]]){
   const q=cell(m,i+u,j+v)?.kind;if(!q||q==k)continue;
   const shore=q=='sea'||q=='pond';
   if(!shore&&(k!='grass'||q=='stone'||q=='dock'))continue;
   for(let l=0;l<(u?V:T);l++){
    const z=Math.floor(1.6+1.5*Math.sin(l*.45+i+j));
    const xx=x+(u>0?T-1:u<0?0:l),yy=y+(v>0?V-1:v<0?0:l);
    for(let d=0;d<z+(shore?5:1);d++)p(xx+u*d,yy+v*d,1,1,shore?d<=z?(k=='grass'?'#639850':'#eaba7a'):d==z+1?'#fff6d5':d==z+2?'#bbe9d7':'#81d6c9':d==z?'#7aae58':'#99c871')
   }
  }
 }
 if(m===town){
  for(const [i,j,n] of [[12,16,3],[15,16,3],[20,16,3],[23,16,3],[12,22,2],[23,22,2],[8,17,4],[24,26,2],[12,27,3],[25,11,3],[16,9,2]]){
   let x=T*i+1,y=V*j+1;
   for(let l=0;l<n;l++){
    let a=x+l*9;
    oval(a,y,5,3,'#498565');oval(a-1,y-2,4,3,'#659e54');p(a-3,y-5,4,1,'#bbd867');
    flower(a-2,y-4,l%2?'#ffe495':'#fff1c8');flower(a+2,y-2,'#ff9985')
   }
  }
  for(let i of [22,24])for(let j of [31,34,37,39]){
    if(i===24&&j===37)continue;
    const x=i*T+(i==22?1:16),y=j*V+5;
    p(x-2,y-10,5,10,wood);oval(x,y-10,3,1,light);p(x-2,y-5,5,2,cream)
  }
 }
 ctx=g;m.bg=bg
}
for(const m of Object.values(maps))background(m);
function tree(x,y,i){
 oval(x+4,y,13,4,'#315f5440');p(x-4,y-18,8,19,brown);p(x-2,y-17,4,17,wood);p(x-2,y-13,1,11,ochre);
 const a=i%2?['#3e7860','#479664','#75b755','#a7ce66']:['#397766','#459a74','#62b869','#9acc65'];
 for(let [dx,dy,r] of [[0,-32,10],[-8,-23,9],[8,-23,9],[-1,-17,10]]){
   oval(x+dx,y+dy,r,r-1,a[0]);oval(x+dx,y+dy-2,r-1,r-2,a[1]);oval(x+dx-1,y+dy-5,r-3,r-5,a[2]);p(x+dx-4,y+dy-r,5,2,a[3]);
   for(let n=0;n<8;n++)p(x+dx+Math.round(seed(dx,i,n)*12)-6,y+dy+Math.round(seed(dy,i,n)*9)-6,2,2,a[2+n%2])
 }
 if(i%3===1)for(let [dx,dy] of [[-8,-25],[6,-19],[-1,-29]]){p(x+dx,y+dy,3,3,'#df6446');p(x+dx,y+dy,1,1,'#ffca75')}
}
function windowpane(x,y){
 frame(x-7,y-15,15,16,'#5b96ac',brown);p(x-5,y-13,11,3,'#3b6e8a');p(x-4,y-9,3,2,'#aedcdb');p(x+2,y-5,3,1,'#c4ede5');p(x,y-14,1,14,cream);p(x-6,y-8,13,1,cream);p(x-8,y,17,2,wood);p(x-8,y,17,1,cream)
}
function building(x,y,shopMode){
 oval(x+3,y+1,44,5,'#36553250');frame(x-42,y-43,85,44,cream,brown);
 for(let j=1;j<=5;j++)p(x-41,y-j*7,83,1,'#efcca0');
 p(x-41,y-35,83,10,'#e5b787');p(x-42,y-4,84,4,wood);p(x-42,y-4,84,1,ochre);
 for(let b of [-1,1]){
  p(x+b*38-1,y-29,3,29,wood);windowpane(x+25*b,y-7);
  p(x+25*b-10,y-5,20,4,wood);p(x+25*b-9,y-7,18,3,'#5c9e57');
  for(let i=-2;i<=2;i++)flower(x+25*b+4*i,y-8+(i%2),i%2?'#ff8581':white)
 }
 frame(x-9,y-23,19,24,wood,brown);p(x-6,y-21,13,20,'#b67847');p(x-5,y-20,11,9,'#435974');p(x,y-20,1,9,cream);p(x-5,y-16,11,1,cream);p(x+4,y-8,2,2,light);p(x-11,y+1,23,2,wood);p(x-11,y,23,2,'#edd097');
 let pal=shopMode?['#8d4944','#bf564a','#e47955','#ffad67']:['#354f72','#426790','#4d8aab','#7ab3c6'];
 frame(x+20,y-70,10,24,'#db9763',brown);p(x+18,y-70,14,4,brown);p(x+19,y-69,12,2,'#fac088');
 for(let i=0;i<6;i++){
  const r=30+i*3;
  p(x-r-1,y-61+i*6,r*2+3,8,pal[0]);p(x-r,y-61+i*6,r*2+1,6,pal[1]);
  for(let j=-r;j<=r-5;j+=6){p(x+j,y-61+i*6,5,5,pal[2]);p(x+j+1,y-61+i*6,4,1,pal[3]);p(x+j+4,y-60+i*6,1,3,pal[1])}
 }
 frame(x-32,y-64,65,5,pal[2],pal[0]);p(x-30,y-63,61,1,pal[3]);
 if(shopMode){for(let i=0;i<11;i++){p(x-38+i*7,y-27,7,7,i%2?'#ea6d56':cream);p(x-37+i*7,y-20,5,2,i%2?'#b94c44':'#f3d892')}}
 else{
  for(let j=0;j<13;j++){p(x-j,y-46+j,j*2+1,2,cream);p(x-j-2,y-47+j,3,3,brown);p(x+j,y-47+j,3,3,brown)}
  oval(x,y-36,5,5,wood);oval(x,y-36,4,4,'#5389a6');patch(x,y-36,white)
 }
}
function lighthouse(x,y){
 oval(x+4,y,28,6,'#36553250');
 for(let i=0;i<66;i++){
  let r=12+Math.floor(i/8);p(x-r,y-66+i,2*r+1,1,ink);
  const stripe=between(i,13,24)||between(i,45,56);
  p(x-r+1,y-66+i,2*r-1,1,stripe?'#cb5a46':'#e9cfac');p(x-r+3,y-66+i,r+4,1,stripe?'#ec7353':cream)
 }
 frame(x-6,y-17,13,18,wood);frame(x-3,y-37,7,11,blue);frame(x-11,y-87,23,21,light);p(x-1,y-85,2,17,wood);
 p(x-16,y-68,33,4,ink);for(let i=0;i<13;i++)p(x-i,y-99+i,2*i+1,1,i%3?'#df624e':'#bb5342');
 p(x-1,y-105,2,7,brown);p(x,y-105,9,4,'#ed7458')
}
function fountain(x,y){
 oval(x,y-4,25,10,ink);oval(x,y-7,25,10,'#b6ae9a');oval(x,y-9,25,10,'#fff2cf');oval(x,y-9,21,8,'#49adbf');oval(x,y-10,19,6,'#7ad2cf');
 frame(x-4,y-26,9,19,'#f1d6af');oval(x,y-25,13,5,ink);oval(x,y-26,13,4,cream);oval(x,y-27,11,3,'#61bad2');
 for(let i=-1;i<=1;i+=2){p(x+10*i,y-26,2,16,'#b6edf1');p(x+10*i,y-24+Math.floor(now/110)%11,1,4,white)}
 oval(x,y-33,7,5,'#397592');oval(x-1,y-34,6,4,'#639ec0');p(x-4,y-35,1,1,navy);p(x+6,y-37,4,4,'#397592');p(x+9,y-39,3,3,'#397592');p(x+4,y-40,3,4,'#397592');p(x-2,y-42,1,4,white);p(x-5,y-43,3,1,white)
}
function misc(o,x,y){
 const t=o.type;
 if(t==='lamp'){p(x-2,y-26,4,26,ink);p(x-4,y-3,8,3,ink);frame(x-5,y-31,11,11,light);p(x-2,y-29,4,6,cream);p(x-3,y-33,7,3,ink);p(x-1,y-35,3,3,ink)}
 if(t==='pot'){frame(x-6,y-9,13,10,'#c56d4a',brown);oval(x,y-16,7,6,'#5fa660');flower(x,y-21,cream)}
 if(t==='rock'){oval(x,y-4,8,5,'#667779');oval(x-1,y-6,6,4,'#9da796');p(x-3,y-9,6,2,'#dbe1bc')}
 if(t==='bench'){for(const i of [-12,11])p(x+i,y-13,3,14,brown);for(const i of [-14,-9,-5])frame(x-15,y+i,31,5,'#dc8b50',brown)}
 if(t==='shell'){oval(x,y-2,6,2,'#bd8465');oval(x,y-5,6,4,'#ed8971');for(let i=-1;i<=1;i++)p(x+i*3,y-8,2,5,'#ffdaa7');p(x-3,y-3,7,2,cream);patch(x+6,y-11+(Math.floor(now/500)%2),white)}
 if(t==='dockpost'){frame(x-4,y-15,9,16,wood);oval(x,y-15,4,2,light);p(x-5,y-9,11,2,cream)}
 if(t==='farm'){
  for(let r=0;r<3;r++)for(let q=0;q<4;q++){
   const u=x-27+18*q,v=y-30+15*r;frame(u-9,v-12,18,14,wet?'#865442':'#bc7e4a','#805243');
   oval(u,v-6,5,3,'#4c8e53');p(u-2,v-11,3,7,'#75bb57');p(u+1,v-6,3,3,'#ff7660');if(wet)p(u-3,v-9,2,2,'#c6f5ff')
  }
 }
 if(t==='exit'){p(x-24,y-13,49,14,'#614637');p(x-22,y-12,45,12,'#e2a56b');for(let j=0;j<4;j++)p(x-5+j,y-9+j,11-2*j,1,white)}
 if(t==='window'){
  p(x-25,y-29,51,30,wood);windowpane(x-12,y-7);windowpane(x+11,y-7);
  if(wind){
   const d=Math.round(Math.sin(now/560)*2);
   p(x+11,y-27,1,14,brown);p(x+5+d,y-15,14,2,wood);
   for(let i=0;i<3;i++){
    const a=x+6+i*5+d,b=y+(i===1?3:-2);
    p(a,y-13,1,13+(i===1?3:-2),brown);oval(a,b,3,3,brown);oval(a,b,2,2,i===1?cream:'#ef9576');p(a-1,b-1,2,1,white)
   }
  }
 }
 if(t==='table'||t==='counter'){
  let l=o.w*8;for(let i of [x-l+2,x+l-6])p(i,y-18,5,18,brown);frame(x-l,y-33,l*2,27,wood,brown);p(x-l+1,y-32,l*2-2,21,ochre);
  frame(x-10,y-29,21,14,cream,wood);p(x,y-28,1,12,wood);for(let i=0;i<3;i++)p(x-7,y-26+3*i,5,1,ochre);
  if(t=='counter')for(let i of [-23,24]){oval(x+i,y-21,7,4,white);p(x+i-5,y-28,10,8,'#ed856a');p(x+i-5,y-27,10,3,cream);p(x+i-1,y-31,3,3,'#d44243')}
 }
 if(t==='shelf'){
  let l=o.w*8;frame(x-l,y-49,2*l,50,wood,brown);
  for(let i=0;i<3;i++){p(x-l+2,y-46+i*15,l*2-4,12,brown);for(let j=0;j<l*2-7;j+=5)p(x-l+4+j,y-43+i*15,4,9,[cream,'#83be90','#f48468','#88baca'][(j+i)%4])}
 }
 if(t==='scope'){for(let i=0;i<18;i++){p(x-i*.6,y-18+i,3,2,ink);p(x+i*.6,y-18+i,3,2,ink)}for(let i=0;i<26;i++)p(x-13+i,y-19-i/2,2,9,lit?blue:wood);frame(x+10,y-34,6,13,light)}
}
