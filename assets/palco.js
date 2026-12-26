(()=>{
const pale='#fff9eb',ink='#19152f',red='#e9334d',wine='#9d2041',mint='#44e89a',sun='#ffcf45',ice='#c2edff';
function draw(c,who,t,theme,wear){
 if(who==='land9'){window.R9.draw(c,t);return}
 const a=c.getContext('2d'),W=c.width,H=c.height;
 a.clearRect(0,0,W,H);
 let x0=0,y0=0;
 const r=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(Math.round(x+x0),Math.round(y+y0),w,h)};
 const line=(x,y,u,v,col,d=1)=>{let n=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,d,d,col)};
 const ball=(x,y,w,h,col)=>{for(let i=-h;i<=h;i++){let k=Math.round(w*Math.sqrt(1-i*i/h/h));r(x-k,y+i,k*2+1,1,col)}};
 function star(x,y,k,col){r(x-k,y,2*k+1,1,col);r(x,y-k,1,2*k+1,col);if(k>2)r(x-1,y-1,3,3,col)}
 const step=Math.floor(t/140),wave=[0,1,2,1,0,-1,-2,-1][step%8],blink=step%28===0;
 const christmas=theme==='natal',summer=theme==='verao',party=theme==='ano';
 const trim=wear==='gold'?sun:wear==='ice'?ice:christmas?red:summer?'#ff7246':party?'#ba86ff':mint;
 if(who==='scene'){
   const colors=christmas?['#122349','#1f3869','#325885','#537eac','#7baacb']:summer?['#107792','#1fa7be','#6ed7cb','#ffe69f','#ffb769']:['#1d1744','#342566','#613788','#944899','#ee7f90'];
   colors.forEach((q,i)=>r(0,i*14,W,16,q));
   for(let i=0;i<48;i++)star(i*173%W,3+i*73%47,(step+i)%13===0?1:0,pale);
   if(summer){
    ball(303,35,24,24,'#ffed99');r(0,55,W,34,'#0da3ae');
    for(let i=0;i<40;i++)r((i*137+step%W)%W,56+i*7%25,6+i%12,1,i%2?pale:'#39d3bf');
    for(let x=0;x<W;x+=2)r(x,76+Math.round(4*Math.sin(x/33)),2,30,'#ffda86');
    for(const x of [21,409]){line(x,85,x+8,28,'#873953',5);line(x,82,x+8,28,'#d8784f',2);
     for(let j=-2;j<=2;j++)for(let i=0;i<18;i++)r(x+8+j*i,26-12*Math.sin(i/6)+i*.8+wave*i/15,5,4+Math.round(4*Math.sin(i/6)),j%2?'#138467':'#39cd7e')}
   }else if(party){
    for(let i=0;i<6;i++){let k=(step+7*i)%17;
     if(k<4)line(22+i*76,56-k*8,22+i*76,65-k*8,sun);
     else for(let j=0;j<16;j++){let angle=j*Math.PI/8;star(22+i*76+Math.cos(angle)*k*1.6,25+i%2*8+Math.sin(angle)*k*1.6+k*k/36,k<10?1:0,[mint,'#ff92cc',sun][i%3])}}
    for(let x=0;x<W;x+=12){let y=48+(x*13)%29;r(x,y,12,55,ink);for(let i=2;i<11;i+=4)for(let j=y+2;j<86;j+=6)r(x+i,j,2,3,(j+x+i)%5? '#453974':sun)}
   }else{
    ball(338,24,16,16,pale);ball(331,19,13,13,colors[1]);
    for(let x=0;x<W;x+=4){let h=46+10*Math.sin(x/19);r(x,h,4,60,'#395584')}
    for(let x=3;x<W;x+=23){
      let h=24+x*37%31;r(x,64,4,22,'#482849');
      for(let j=0;j<3;j++)for(let i=0;i<16;i++){let k=(i*.63+j)|0;r(x-k,h+j*10+i,k*2+1,1,i<4||i>12?ice:'#126364')}
    }
    for(let x of [42,335,381]){r(x,58,36,26,'#9d3e4c');r(x+24,43,5,16,wine);
     for(let i=0;i<20;i++)r(x+17-i,40+i,i*2+1,5,i<16?pale:ice);
     r(x+6,66,9,15,wine);r(x+21,66,9,9,sun);r(x+25,66,1,9,wine);r(x+21,70,9,1,wine);
     for(let k=0;k<3;k++)ball(x+26+k*2,40-(k*6+step)%19,1+k,1+k,'#c7deef99')}
    r(0,80,W,20,ice);for(let x=0;x<W;x+=2)r(x,79+Math.sin(x/9)*2,2,5,pale)
    for(let i=0;i<95;i++)r((i*37+Math.sin(step/8+i)*6)%W,(i*71+step*(1+i%3))%H,1+i%2,1+i%2,pale)
   }
   return
 }
 if(who==='santa'){
   ball(16,30,11,1,'#18153560');
   for(let i of [9,18]){r(i,26,6,4,ink);r(i-1,29,8,2,ink)}
   y0=step%8<4?0:-1;
   ball(15,22,10,7,wine);r(7,19,17,8,red);r(7,26,17,2,ice);
   r(6,23,19,2,ink);r(14,22,5,4,sun);r(15,23,3,2,wine);
   line(7,18,4,23,wine,4);r(3,23,5,3,pale);r(2,26,5,3,mint);
   line(22,20,27,14+wave,red,4);r(26,15+wave,5,3,ice);ball(28,12+wave,2,3,mint);r(25,11+wave,2,3,mint);
   ball(15,15,10,7,ice);ball(15,15,9,7,pale);r(9,10,13,6,'#ffb77b');
   r(8,14,3,2,'#ff7862');r(20,14,3,2,'#ff7862');
   for(const x of [11,18]){r(x,12,2,blink?1:2,ink);r(x-1,10,4,1,pale)}
   r(13,17,5,2,wine);r(14,18,3,1,red);ball(12,16,3,1,pale);ball(18,16,3,1,pale);r(14,14,3,2,'#ff8350');
   r(6,7,19,3,pale);r(8,5,15,2,red);r(10,3,11,2,red);r(7,2,10,2,wine);r(5,3,6,2,red);r(4,4,3,3,red);ball(4,7+Math.sign(wave),2,2,pale);
   r(14,3,5,1,'#ff6c61');r(6,9,4,1,ice);return
 }
 if(who==='pet'){
  const i=+c.dataset.pet,tint=['#76f5ac','#fda9d8','#8bdfff','#ff9755','#ceb4ff','#9fe979','#ffdb55','#a2bcff','#ffcf61'][i];
  y0=wave;
  if(i===6){ball(7,9+wave,5,3,ice);ball(20,9+wave,5,3,ice)}
  if(i===1||i===3)for(let j=0;j<6;j++){r(5,4+j,1+j,2,tint);r(22-j,4+j,1+j,2,tint)}
  if(i===2){r(13,4,2,6,pale);r(12,3,4,3,red);r(4,8,20,13,tint);r(2,12,24,6,tint);r(6,10,16,8,ink)}
  else {ball(14,15,10,i===0?6:8,i===7?ink:tint);if(i===7)ball(14,16,8,6,pale)}
  if(i===6){r(6,17,17,2,ink);r(9,20,11,2,ink)}
  if(i===5){for(let x of [9,19])ball(x,9,4,4,tint)}
  if(i===3){line(5,15,12,20,pale,2);line(22,15,15,20,pale,2)}
  if(i===4||i===8)for(let x=6;x<22;x+=6)r(x,18,4,4+(step+x)%3,tint);
  if(i===8){r(9,6,11,3,wine);for(let j of [9,13,17])r(j,4,2,4,sun)}
  if(i===7){r(7,21,5,2,sun);r(16,21,5,2,sun)}
  for(let x of [9,17])r(x,i===5?8:13,2,blink?1:3,i===2?mint:ink);
  r(13,16,3,i===7?2:1,i===7?sun:i===2?mint:ink);if(i===0)r(8,10,5,1,pale);return
 }
 const d=who==='dave',angry=who==='cleber',col=d?ink:angry?'#e12e44':'#4562ec';
 let bite=[0,0,1,2,3,4,4,4,3,2,1,0,0,0,0,0][step%16];
 x0=angry&&step%14<6?Math.sign(wave):0;y0=step%8<4?0:1;
 for(let x of [20,29])r(x,35,1,12,col);
 ball(24,25,16,13,col);ball(24,25,15,12,pale);
 if(angry){line(16,21,22,24,col,2);line(26,24,32,20,col,2);r(20,26,2,2,col);r(28,26,2,2,col);line(17,33,23,30,col);line(23,30,29,33,col);
 for(const [x,y] of [[39,13],[4,21]])for(let i of [-1,1])for(let j of [-1,1]){let k=step%6<3?3:4;r(x+i*2-1,y+j*k,3,2,red);r(x+i*k,y+j*2-1,2,3,red)}
 }else{
  r(19,24,1,blink?1:3,col);r(29,23,1,blink?1:3,col);line(17,21,20,19,col);line(20,19,22,20,col);
  if(d){r(21,32,7,bite>=3?3:1,col);if(bite>=3)r(23,34,3,1,red);
   let x=37-bite*3,y=39-bite*2;line(29,40,x+6,y+2,col,1);
   for(let i=0;i<10;i++){let k=Math.floor(i/2);r(x+i,y-k,1,k*2+1,sun)}r(x+9,y-5,2,11,'#a54c25');r(x+6,y-2,2,2,red);r(x+4,y,2,2,red);r(x+7,y+2,2,2,red);ball(x+9,y+5,2,2,col);ball(x+9,y+5,1,1,pale)
  }else{line(17,30,21,33,col);r(21,33,7,1,col);line(27,33,34,28,col);line(32,27,35,29,col);
   const x=6+Math.sign(wave),y=34+(Math.abs(wave)===2?1:0);
   line(20,40,12,40,col);line(12,40,x,y+2,col);
   // Luva com três dedos arredondados e polegar.
   const glove=['....###.....','..##...#....','.#......#...','.#..#...#...','..##....#...','.##.....###.','#.......#..#','#..##......#','.##.......#.','..#......#..','.#..#...#...','..##.###....'];
   for(let row=0;row<glove.length;row++){
    const dots=glove[row],left=dots.indexOf('#'),right=dots.lastIndexOf('#');
    for(let i=left;i<=right;i++)r(x-5+i,y-7+row,1,1,dots[i]==='#'?col:pale)
   }
  }
 }
 const outfit=c.dataset.look||document.documentElement?.dataset?.look;
 if(outfit&&/^look\d+$/.test(outfit)){
  const i=+outfit.slice(4),q=['#635282','#ff8e43','#dcf5ff','#bd8043','#6ed665','#f44839','#ffba28','#a055de','#352c43','#ba6530','#e6eaff','#ae163d','#b7ddf5','#768ba2','#5944c5','#fd4c4c','#9f693e','#8e2745','#588dc5','#ffd335','#ed454c','#a1b7da','#48beff','#229064'][i];
  const cap=(color=q)=>{ball(24,14,13,7,color);r(12,14,25,5,color)};
  const ear=(x,w,h)=>{for(let j=0;j<h;j++)r(x-Math.floor(j*w/h),16-h+j,1+2*Math.floor(j*w/h),1,q)};
  const band=(color)=>r(10,16,29,3,color);
  r(16,37,17,4,q);r(20,41,4,5,q);r(17,38,14,1,pale);
  if(i<=5){
   cap();if(i<2){ear(14,6,13);ear(34,6,13);for(let x of [14,34])r(x-1,9,3,5,'#ffb6ab')}
   if(i===2){for(let x of [17,30]){ball(x,8,4,8,q);r(x-1,3,3,8,'#f9acce')}}
   if(i===3||i===4){for(let x of [15,33]){ball(x,9,5,5,q);ball(x,9,3,3,i===3?'#774628':pale);if(i===4)r(x-1,7,2,3,ink)}}
   if(i===5){for(let x of [14,34]){line(x,11,x+(x<20?-4:4),4,sun,3)}for(let x of [20,26])r(x,10,2,4,ink)}
   if(i!==4){r(18,13,2,2,ink);r(29,13,2,2,ink);r(23,15,3,1,ink)}
  }else if(i===6){r(12,11,25,7,q);for(let x of [13,24,34]){line(x,11,x,5,q,3);star(x,5,2,pale)}r(22,12,5,4,red);r(11,17,27,2,sun)}
  else if(i===7||i===22){for(let j=0;j<15;j++)r(25-(j>>1),j+2,2+j,1,q);band(i===7?ink:ice);r(6,17,37,2,q);star(27,10,3,sun);star(38,5+wave,1,pale)}
  else if(i===8){cap();r(7,12,35,6,q);r(21,9,7,5,pale);r(22,11,1,2,ink);r(26,11,1,2,ink);line(12,18,32,28,ink);ball(19,23,4,3,ink)}
  else if(i===9||i===16){r(14,6,21,11,q);r(14,12,21,4,ink);r(5,16,39,3,q);if(i===9)star(23,13,3,sun);else for(let x=16;x<=32;x+=5)r(x,6,1,10,'#663925')}
  else if(i===10){for(let x of [15,24,33])ball(x,x===24?7:10,7,6,q);r(13,11,23,7,q);band(pale);r(21,38,7,3,red)}
  else if(i===11){cap(ink);band(red);line(36,16,44,9+wave,red,3);r(13,29,23,5,ink);r(16,34,18,3,ink)}
  else if(i===12){for(let j=0;j<3;j++){for(let f=0;f<120;f++){let a=f*Math.PI/60;r(24+(18-j)*Math.cos(a),23+(16-j)*Math.sin(a),1,1,j===2?'#4e78b2':q)}}r(4,20,5,10,q);r(40,20,5,10,q);r(17,10,12,3,ice)}
  else if(i===13){r(11,7,27,11,q);r(23,3,2,6,ink);ball(24,3,2,2,red);for(let x=14;x<35;x+=4)r(x,11,2,5,mint);r(6,20,4,8,q);r(39,20,4,8,q)}
  else if(i===14){for(let j=0;j<55;j++){const a=j*Math.PI/54;r(23+17*Math.cos(a),23-15*Math.sin(a),3,3,q)}for(let x of [6,40]){ball(x,24,4,6,q);r(x-1,21+wave,3,6,mint)}}
  else if(i===15){cap();r(21,8,6,11,pale);band(ink);r(12,17,25,3,ice);r(32,12,6,2,sun)}
  else if(i===17||i===21){cap();band(ink);for(let x of [-1,1]){line(23+7*x,14,23+15*x,7,i===17?sun:pale,3);r(23+15*x,4,3,6,i===17?sun:pale)}r(23,8,3,10,sun)}
  else if(i===18){cap();ear(23,6,15);for(let x of [15,31])r(x,12,2,2,ink);for(let x=12;x<38;x+=4)r(x,18,2,3,ice)}
  else if(i===19){cap();for(let x of [16,30]){r(x,8,4,10,ink);ball(x,5,3,3,ink)}band(sun)}
  else if(i===20){ball(24,12,17,9,q);for(let x of [12,24,36])ball(x,x===24?7:12,3,3,pale);r(10,18,29,3,'#ffcc94')}
  else{cap();r(8,16,30,3,q);line(29,13,38,4,mint,4);line(27,13,34,4,sun);star(14,15,2,sun)}
 }else if(christmas){
  r(11,14,27,3,pale);r(13,11,23,3,trim);r(15,8,19,3,trim);r(17,5,15,3,trim);r(21,3,13,3,trim);r(31,5,5,3,wine);r(34,7,4,4,trim);ball(37,11+Math.sign(wave),3,3,pale);
  r(17,37,16,3,trim);r(20,39,4,6,trim);r(20,42,4,1,pale);r(27,37,2,3,mint)
 }else if(party){for(let i=0;i<14;i++)r(24-(i>>1),i+1,(i>>1)*2+1,i%4===0?2:1,i%4===0?sun:trim);star(24,3,2,pale);star(42,19,2,sun)}
 else if(summer){r(13,14,23,3,sun);r(17,11,15,3,trim);r(8,16,31,2,sun);r(13,22,23,2,ink);for(let x of [14,26]){r(x,23,9,5,ink);line(x+2,26,x+5,23,ice)}}
 if(wear!=='base'&&wear){ball(27,40,3,3,ink);star(27,40,2,wear==='ice'?ice:wear==='pin-verao'?'#ff8243':wear==='pin-natal'?red:wear==='pin-ano'?'#b498ff':sun)}
}
function sprite(who){
 const n=who==='scene'?[440,96]:who==='santa'?[32,32]:[50,48];
 return '<canvas aria-hidden="true" data-art="'+who+'" width="'+n[0]+'" height="'+n[1]+'"></canvas>'
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function paint(){
 const root=document.documentElement;
 document.querySelectorAll('[data-art]').forEach(c=>{
  if(!c.getContext||!c.getClientRects().length)return;
  const b=c.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
  draw(c,c.dataset.art,reduced.matches?700:performance.now(),root.dataset.festa||'normal',c.dataset.wear||root.dataset.roupa||'base')
 })
}
window.PGArt={draw,sprite,paint};
setInterval(()=>{if(!document.hidden&&!document.body.classList.contains('em-jogo'))paint()},130)
})();
