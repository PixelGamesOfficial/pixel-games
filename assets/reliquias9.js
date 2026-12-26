(()=>{
const sets={
 natal:[
 ['Bosque de Geada','97ffd9','071c26','133b48','7b9dff'],
 ['Expresso Polar','ffacb6','241129','4b1e46','ffe6a3'],
 ['Castelo das Auroras','ffea99','111435','272359','69ffd2']],
 ano:[
 ['Varanda da Virada','81faff','101933','1b3558','f790ff'],
 ['Cidade de Confete','ffc3ec','220e40','3c2263','80beff'],
 ['Observatório Dourado','ffe676','20152e','432248','ff9361']],
 verao:[
 ['Baía da Manga','ffdd79','10233a','124157','45fac7'],
 ['Farol de Coral','ffa390','261c3b','423156','74efff'],
 ['Ilha do Sol Eterno','fff77a','052637','114646','ff9d4f']]
};
const titles={natal:'Natal',ano:'Virada',verao:'Verão'},tiers=['Raro','Épico','Lendário'];
function get(id){
 const m=/^rare-(natal|ano|verao)-(\d{4})-([123])$/.exec(id);
 if(!m)return;
 let [,k,y,t]=m;const [name,...colors]=sets[k][t-1];
 return ['skin',id,name,0,...colors.map(x=>'#'+x)]
}
function edition(id){const [,k,y,t]=id.split('-');return tiers[t-1]+' · '+titles[k]+' '+(+y+(k==='natal'?0:1))}
function art(id){return '<canvas class="land9" width="168" height="78" data-art="land9" data-land="'+id+'" aria-label="'+get(id)[2]+'"></canvas>'}
function draw(c,time){
 const [,k,,v]=c.dataset.land.split('-'),i=Number(v),ctx=c.getContext('2d'),[,,,,light,dark,mid,hot]=get(c.dataset.land),n=Math.floor(time/165);
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const dot=(x,y,col)=>{rect(x-1,y,3,1,col);rect(x,y-1,1,3,col)};
 const disc=(x,y,r,col)=>{for(let j=-r;j<=r;j++){let w=Math.round(Math.sqrt(r*r-j*j));rect(x-w,y+j,2*w+1,1,col)}};
 const windows=(x,y,w,h)=>{rect(x,y,w,h,mid);for(let p=2;p<w-1;p+=4)for(let b=3;b<h-1;b+=5)if((p*7+b+x)%5<3)rect(x+p,y+b,2,2,(p+b)%3?hot:light)};
 rect(0,0,168,78,dark);for(let j=0;j<8;j++)rect(0,7*j,168,7,hot+['09','10','18','25','33','49','65','86'][j]);
 for(let j=0;j<35;j++){let x=(j*71)%168,y=(j*29)%37+2;if((n+j)%19===0)dot(x,y,'#ffffff');else rect(x,y,1,1,light)}
 disc(130,23,13,light);if(k!=='verao')disc(125,19,12,mid);
 if(k==='natal'){
  for(let x=0;x<168;x+=2){let y=36+Math.sin(x/12)*6+Math.cos(x/4)*2;rect(x,y,2,30,mid)}
  for(let x=2;x<168;x+=11){let h=31+x*37%20;for(let j=0;j<16;j++)rect(x-(j>>1),h+j,1+(j>>1)*2,1,j<4?light:dark)}
  rect(0,55,168,23,'#c1e6ff');rect(0,62,168,16,mid);
  if(i===1){for(let x of [18,57,96]){windows(x,43,24,15);for(let p=0;p<13;p++)rect(x+11-p,31+p,3+2*p,2,p<11?light:dark);rect(x+8,49,5,9,dark)}}
  if(i===2){
   rect(0,57,168,3,dark);let x=(n*2+80)%265-20;
   for(let j=0;j<4;j++){let u=x-24*j;rect(u,45,22,10,'#e34362');rect(u-1,43,23,2,'#fff1d4');for(let a of [3,9,15])rect(u+a,47,4,4,hot);for(let a of [4,17])disc(u+a,55,2,dark)}
   rect(x+16,38,4,9,dark);for(let j=0;j<6;j++)disc(x+17-j*4,37-j*3-(n%3),1+j%3,'#fffcee99')
  }
  if(i===3){for(let j=0;j<7;j++){let x=34+j*12,y=34-Math.abs(3-Math.abs(3-j))*5;windows(x,y,13,57-y);for(let z=0;z<10;z++)rect(x+6-z*.7,y-10+z,1+z*1.5,1,hot);dot(x+6,y-11,light)}rect(71,45,10,13,dark)}
  for(let j=0;j<48;j++)rect((j*47+n)%168,(j*17+n*(1+j%2))%78,1,1,'#ffffff')
 }else if(k==='ano'){
  for(let x=0;x<168;x+=10){let y=37+x*17%19;windows(x,y,11,65-y)}
  for(let a=0;a<4;a++){let b=(n+6*a)%20;for(let j=0;j<16;j++){let t=Math.PI*j/8;rect(20+a*38+Math.cos(t)*b,18+7*(a%2)+Math.sin(t)*b+b*b/42,1+(b<12),1+(b<12),[light,hot,'#ffffff'][a%3])}}
  if(i===1){rect(0,57,168,4,dark);for(let j=0;j<168;j+=12)rect(j,57,3,21,dark);for(let j=0;j<168;j+=9)disc(j,9+6*Math.sin(j/18),2,j%2?hot:light)}
  if(i===2){for(let j=0;j<29;j++)rect((j*41+n)%168,(j*31+2*n)%78,2,3,j%2?light:hot);windows(70,23,22,43);rect(80,11,2,12,light)}
  if(i===3){disc(83,51,23,dark);disc(83,51,20,light);rect(60,49,47,15,dark);for(let j=0;j<23;j++)rect(80+j,37-j*.67,7,7,mid);rect(101,20,8,11,hot);dot(111,19,light)}
  rect(0,65,168,13,dark)
 }else{
  rect(0,42,168,36,mid);for(let j=0;j<62;j++)rect((j*71+n)%168,42+(j*17)%33,2+j%9,1,j%3?light:hot);
  if(i===1){const x=46+Math.round(Math.sin(n/14)*17);rect(x,49,1,2,dark);rect(x,21,2,30,dark);for(let j=0;j<24;j++)rect(x+3,23+j,j*.88,1,'#fff6d4');rect(x-14,49,37,4,hot);rect(x-11,53,31,3,dark)}
  if(i===2){rect(61,18,14,40,'#fff2db');for(let j=0;j<3;j++)rect(61,22+j*12,14,6,light);rect(58,14,20,5,dark);rect(63,9,10,6,hot);rect(58,7,20,3,dark);for(let j=0;j<72;j++)rect(73+j,11-j*.07+Math.sin(n/12)*j*.2,1,j*.15,hot+'66')}
  for(let x=0;x<168;x+=2)rect(x,60+6*Math.sin(x/19),2,28,'#ffcf86');
  for(let x of i===3?[14,40,94,118,149]:[10,146]){let y=21+x%22;for(let j=0;j<40;j++)rect(x+Math.sin(j/14)*5,y+j,4,1,'#69364a');for(let a of [-2,-1,1,2])for(let j=0;j<11;j++)rect(x+a*j,y-6*Math.sin(j*.4)+Math.sin(n/8)*j/7,5,4,j%4?dark:'#2ac69e')}
 }
}
function route(st,games){
 const p=st.plan9;if(!p)return '<div class="notice">Atualize o banco com EVENTOS_090.sql para ativar os temas exclusivos.</div>';
 if(!p.open)return '<div class="notice">A edição oficial vai de '+fmt(p.start)+' a '+fmt(p.end)+'. A seleção manual do tema não abre a coleção fora dessas datas.</div>';
 const count=st.days9?.length||0,marks=st.hits9||[],master=st.master9||[],names={bong:'BONG',damas:'Damas','golf-on-hole':'Golf on Hole'};
 const cards=p.targets.map((goal,j)=>{
  const id='rare-'+st.season+'-'+(j+1),won=st.items?.includes(id);
  return '<article class="treasure9">'+art(id)+'<section><small>'+edition(id)+'</small><h3>'+get(id)[2]+'</h3><b>'+(won?'✓ Na coleção':goal+(goal===1?' dia':' dias')+(j===2?' + 3 finais':''))+'</b></section></article>'
 }).join('');
 const rows=p.tasks.map(task=>{
  const [g,t]=task.split(':'),hit=marks.includes(task);
  return '<button data-special8="1" data-play="'+g+'" class="task9 '+(hit?'hit9':'')+'"><strong>'+(hit?'✓ ':'▶ ')+names[g]+'</strong><span>'+games[g][['','one','two','three'].indexOf(t)]+'</span></button>'
 }).join('');
 return '<section class="route9"><div class="line9"><h2>Temas exclusivos</h2><b>'+count+' / '+p.targets[2]+' dias</b></div><p>'+fmt(p.start)+' a '+fmt(p.end)+' · Brasília. Complete dois dos três objetivos por dia. Os dias não precisam ser seguidos.</p><progress max="'+p.targets[2]+'" value="'+count+'"></progress><div class="prizes9">'+cards+'</div><div class="line9"><h3>Missões de hoje</h3><b>'+(marks.length>=2?'✓ Dia concluído':marks.length+' / 2')+'</b></div><div class="prizes9">'+rows+'</div><p><b>Finais do lendário</b> · '+Object.keys(names).map(g=>(master.includes(g)?'✓ ':'○ ')+games[g][3]).join(' ')+'</p><p>Conclua cada final uma vez nesta edição. Os temas entram automaticamente na sua coleção. Não estão à venda.</p><button data-page="shop" data-mine9="1">Minha coleção →</button></section>'
}
function fmt(v){return String(v).split('-').reverse().join('/')}
window.R9={get,edition,art,draw,route,sets}
})();
