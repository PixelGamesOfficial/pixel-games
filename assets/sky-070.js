(()=>{
 let handle,active;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){
 cancelAnimationFrame(handle);
 const canvas=document.getElementById('sky063');active=canvas;
 if(!canvas)return;
 const c=canvas.getContext('2d'),sky=document.createElement('canvas');
 sky.width=640;sky.height=210;
 const b=sky.getContext('2d');
 let seed=173;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const box=(x,y,w,h,color)=>{b.fillStyle=color;b.fillRect(x|0,y|0,w|0,h|0)};
 const season=document.documentElement?.dataset.festa;
 const bands=season==='natal'?['#101635','#16254a','#163258','#20416a','#215777','#206880','#247a8b','#348e97','#51a7a8','#96d4d4','#cae8ee','#eafcfc']:season==='verao'?['#095696','#106faa','#1888b8','#27a4c3','#32bfce','#60d1d4','#7ae1dc','#ade5cf','#f9dd99','#ffba6b','#ff905d','#ff6d63']:['#141335','#1b1848','#25205d','#352477','#49298d','#60319f','#7936ad','#9741b2','#b54aa9','#d75994','#f87988','#ffa484'];
 bands.forEach((color,i)=>box(0,i*13,640,14,color));
 for(let i=0;i<255;i++){
 const x=rand()*640,y=rand()*112;
 box(x,y,1,1,'#eff3ff99');if(i%17===0){box(x-2,y,5,1,'#efeeffbb');box(x,y-2,1,5,'#fff')}
 }
 for(let y=-55;y<56;y++){
 const r=Math.sqrt(56*56-y*y)|0;
 if(y>4&&(y%10)<1+y/15)continue;
 box(472-r,100+y,r*2,1,(season==='natal'?['#ffffff','#f0ffff','#d6fbff','#caf2ff','#b5e9fc','#98dafa']:['#fff7bf','#ffeb9f','#ffd585','#ffb379','#ff907d','#ff738d'])[Math.floor((y+55)/20)])
 }
 for(let i=0;i<27;i++){
 const x=rand()*660,y=38+rand()*82;
 box(x,y,20+rand()*70,2,'#f5acff42');box(x+14,y-2,18+rand()*23,2,'#ffd0eb45')
 }
 for(let layer=0;layer<3;layer++){
 let y=112;
 for(let x=0;x<640;x+=2){
 const next=116+layer*14+Math.sin(x*.042+layer)*10+Math.sin(x*.092)*5+Math.cos(x*.013)*13;
 y+=Math.sign(next-y)*1.3+(rand()-.5)*4;
 box(x,y,2,180-y,(season==='natal'?['#277697','#18406c','#141e40']:season==='verao'?['#ac636a','#703568','#3c2852']:['#723497','#402374','#231942'])[layer])
 }}
 for(let x=0;x<640;){
 const w=6+Math.floor(rand()*18),h=6+rand()*33;
 box(x,166-h,w,h+2,'#161332');box(x+3,163-h,w/2,4,'#161332');
 if(rand()>.75)box(x+4,152-h,1,13,'#161332');
 for(let j=x+2;j<x+w-1;j+=4)for(let k=169-h;k<165;k+=5)if(rand()>.65)box(j,k,2,2,rand()>.5?'#c667bf':'#5343ae');
 x+=w+1
 }
 box(0,166,640,44,'#140f30');box(0,166,640,2,'#c07bff');
 for(let y=1;y<44;y++){if([3,7,14,24,39].includes(y))box(0,166+y,640,1,'#593192');for(let j=-32;j<=32;j++)box(472+j*(16+y*.77),166+y,1,1,'#522991')}
 function frame(now){
 if(!canvas.isConnected||active!==canvas||document.hidden)return;
 c.drawImage(sky,0,0);
 const t=motion.matches?0.36:(now%5200)/2600,u=t<=1?t:2-t;
 function pad(x,y,col){
 c.fillStyle='#1b113c';c.fillRect(x-2,y-2,13,56);c.fillStyle=col;c.fillRect(x,y,9,50);
 c.shadowBlur=0;c.fillStyle='#fff';c.fillRect(x+2,y+2,3,46)
 }
 pad(342,54+Math.round(23*Math.sin(t*Math.PI)), '#c1ff52');
 pad(592,91+Math.round(23*Math.sin(t*Math.PI)), '#70edff');
 const x=Math.round(351+230*u),y=Math.round(74+37*u-39*Math.sin(u*Math.PI));
 for(let i=5;i>0;i--){c.fillStyle='rgba(255,255,255,'+(6-i)/9+')';c.fillRect(x+(t>1?1:-1)*i*8,y+2,7-i,7-i)}
 c.fillStyle='#371954';c.fillRect(x-2,y-2,15,15);c.fillStyle='#fff';c.fillRect(x,y,11,11);c.shadowBlur=0;
 if(!motion.matches)handle=requestAnimationFrame(frame)
 }
 frame(performance.now())
 }
 window.drawSky063=draw;motion.addEventListener?.('change',draw);document.addEventListener('visibilitychange',draw);draw()
})();
