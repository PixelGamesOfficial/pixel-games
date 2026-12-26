(()=>{
const R=window.R9;
const root=document.documentElement,$=id=>document.getElementById(id),art=window.PGArt;
const coin='<img class="cherry71" src="assets/site-icon.png" alt="cerejas">';
const cats={skin:'Temas',look:'Skins',pet:'Companheiros',frame:'Molduras',fx:'Efeitos de toque',costume:'Broches'};
const base={skin:'base',look:'look-off',pet:'pet-off',frame:'frame-off',fx:'fx-off',costume:'plain'};
const all=[...window.Catalogo8,['costume','pin-natal','Broche de Natal',0],['costume','pin-ano','Broche da virada',0],['costume','pin-verao','Broche tropical',0],['pet','pet8','Fantasma real',0],['frame','frame8','Aurora real',0],['fx','fx8','Supernova',0]];
const byId=new Map(all.map(a=>[a[1],a]));
let tab='daily',end=0,s={},reload=()=>{},offline=true,refreshed='',dialog;
const active=k=>k==='skin'?s.skin:k==='costume'?s.costume:s.gear8?.[k];
const owns=id=>s.items?.includes(id);
const price=id=>s.deals8?.[id]??byId.get(id)?.[3];
const can=()=>s.signed&&s.day8&&!offline;
const colors=['#76f5ac','#fda9d8','#8bdfff','#ff9755','#ceb4ff','#9fe979','#ffdb55','#a2bcff','#ffcf61'];
const FX=['♥','★','▦','◆','✦','▲','○','♫','✦'];
function clock(){
 const b=$('clock8');if(!end)return;
 const n=Math.max(0,Math.ceil((end-Date.now())/1000));if(b)b.textContent=[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(i=>('0'+i).slice(-2)).join(':');
 if(!n&&refreshed!==s.day8){refreshed=s.day8;close();reload()}
}
setInterval(clock,1000);
function apply(st,bad,refresh){
 s=st;offline=bad;reload=refresh;
 if(s.until8)end=Date.now()+Number(s.until8)*1000;else end=0;
 const gear=s.gear8||{};root.dataset.look=gear.look||'';root.dataset.frame=gear.frame||'';
 for(const row of all.filter(a=>a[1].startsWith('rare-')))byId.delete(row[1]);
 for(let j=all.length-1;j>=0;j--)if(all[j][1].startsWith('rare-'))all.splice(j,1);
 for(const id of st.items||[]){let row=R.get(id);if(row&&!byId.has(id)){byId.set(id,row);all.push(row)}}
 const pal=byId.get(st.skin);
 root.dataset.elite=R.get(st.skin)?st.skin:'';
 let strip=$('rareSky9');
 if(root.dataset.elite&&document.body?.prepend&&document.createElement){
  if(!strip){strip=document.createElement('div');strip.id='rareSky9';strip.setAttribute('aria-hidden','true');document.body.prepend(strip)}
  if(strip.dataset.id!==st.skin){strip.dataset.id=st.skin;strip.innerHTML=R.art(st.skin)}
 }else if(strip?.id==='rareSky9')strip.remove();
 for(const [j,key] of ['--green','--deep','--panel','--fest','--shade','--line','--purple'].entries()){
  let val=pal?.length===8?pal[[4,5,6,7,6,7,4][j]]:null;
  if(val)root.style?.setProperty(key,val);else root.style?.removeProperty(key)
 }
 let pet=$('companion8');
 if(pet&&pet.dataset.id!==gear.pet){pet.remove();pet=null}
 if(gear.pet&&!pet){
  pet=document.createElement('div');pet.id='companion8';pet.dataset.id=gear.pet;
  pet.innerHTML=preview(byId.get(gear.pet));document.body.append(pet)
 }
 if(dialog&&(!can()||s.day8!==dialog.dataset.day))close()
}
function preview(item){
 const [k,id,n,p,ac,bg,pan,alt]=item,i=+id.slice(-1);
 if(R.get(id))return R.art(id);
 if(k==='skin')return '<div class="palette8" style="--ac:'+ac+';--night:'+(bg||({uva:'#261841',mar:'#08324a',goiaba:'#3c1430'})[id])+';--mid:'+(pan||'#44354e')+';--sun:'+(alt||ac)+'"><i></i><b>PIXEL</b><span>GAMES</span></div>';
 if(k==='pet')return '<canvas data-art="pet" data-pet="'+i+'" width="28" height="26" aria-label="'+n+'"></canvas>';
 if(k==='frame')return '<div class="sample8" data-frame="'+id+'"><b>PIXEL</b></div>';
 if(k==='fx')return '<div class="effect8" style="color:'+colors[i]+'">'+Array.from({length:7},(_,j)=>'<i style="--rot:'+j*51+'deg">'+FX[i]+'</i>').join('')+'</div>';
 return (k==='look'?['robertinho','dave','cleber']:['robertinho']).map(w=>art.sprite(w).replace('<canvas','<canvas data-'+(k==='look'?'look':'wear')+'="'+id+'"')).join('')
}
function card(row){
 const [k,id,name,p]=row,owned=owns(id),on=active(k)===id,sale=s.deals8?.[id];
 return '<article class="tile8" data-kind="'+k+'" data-rank="'+(R.get(id)?'rare':'shop')+'"><div class="show8">'+preview(row)+(sale&&!owned?'<strong>−25%</strong>':'')+'</div><div class="desc8"><small>'+(R.get(id)?R.edition(id):cats[k])+'</small><h3>'+name+'</h3><div class="buy8">'+(owned?'<span>'+(on?'Em uso':'Na coleção')+'</span>':'<span>'+coin+' '+(sale?'<s>'+p+'</s> ':'')+price(id)+'</span>')+'<button '+(owned?'data-f7="equip" data-item="'+(on?base[k]:id)+'"':'data-info8="'+id+'"')+(owned&&!can()?' disabled':'')+'>'+(owned?on?'Tirar':'Equipar':'Ver item')+'</button></div></div></article>'
}
function grid(){
 let list=tab==='daily'?Object.keys(s.deals8||{}).map(id=>byId.get(id)).filter(Boolean):all.filter(([k,id,n,p])=>tab==='mine'?owns(id):k===tab&&(p||owns(id)));
 if(tab==='daily')list.sort((a,b)=>['look','pet','skin','frame','fx'].indexOf(a[0])-['look','pet','skin','frame','fx'].indexOf(b[0])||a[1].localeCompare(b[1]));
 if(tab==='mine')list.sort((a,b)=>Number(!!R.get(b[1]))-Number(!!R.get(a[1])));
 return '<div class="grid8" data-category="'+tab+'">'+(list.map(card).join('')||'<p>'+(tab==='mine'?'Sua coleção vai aparecer aqui.':'Aguardando as ofertas do servidor.')+'</p>')+'</div>'
}
function store(status){
 const total=s.coins||0;
 return '<section class="store8"><div class="section-head"><h2>Loja diária</h2><b class="coins8">'+coin+' '+total+' cerejas</b></div>'+status+(!s.day8&&s.theme&&s.signed?'<div class="notice">Aplique EVENTOS_090.sql no Supabase para ativar a loja.</div>':'')+
 '<div class="welcome8"><div><small>OFERTAS · MEIA-NOITE EM BRASÍLIA</small><h2>Vitrine do dia</h2><span>Próxima troca em <b id="clock8">--:--:--</b></span></div>'+'<div class="crew9">'+art.sprite('cleber')+art.sprite('dave')+art.sprite('robertinho')+'</div>'+ '<button class="primary" data-f7="gift8" '+(!can()||s.gift8?'disabled':'')+'>'+(s.gift8?'Presente recebido':'Receber '+coin+' 30')+'</button></div><nav class="filters8" aria-label="Filtrar loja">'+Object.entries({daily:'Ofertas',mine:'Minha coleção',...cats}).map(([id,name])=>'<button data-tab8="'+id+'" aria-pressed="'+(tab===id)+'">'+name+'</button>').join('')+'</nav><div id="selection8">'+grid()+'</div><p class="muted">Suas compras ficam na conta. Ganhe mais cerejas nos desafios. <button data-page="events">Ver eventos →</button></p></section>'
}
const hint={skin:'Troca a paleta da sua interface.',look:'Veste Dave, Cleber e Robertinho. Substitui o chapéu sazonal até você tirar a skin.',frame:'Personaliza a borda do site e do aplicativo.',pet:'Acompanha você no canto da tela. Descansa durante as partidas.',fx:'Aparece ao clicar ou tocar fora das partidas.',costume:'Um detalhe na roupa dos três mascotes.'}
function close(){if(dialog){dialog.close();dialog.remove();dialog=null}}
function open(id){
 const item=byId.get(id);if(!item||R.get(id)||!item[3])return;close();
 const [k,,name]=item,p=price(id),short=p-(s.coins||0);
 dialog=document.createElement('dialog');dialog.className='view8';dialog.dataset.day=s.day8||'';dialog.setAttribute('aria-label',name);
 dialog.dataset.kind=k;
 dialog.innerHTML='<div class="show8">'+preview(item)+'</div><h2>'+name+'</h2><p>'+hint[k]+'</p>'+(can()&&short<=0?'<p>Saldo após a compra · '+coin+' '+(-short)+'</p>':'')+'<div class="actions"><button data-close8>Voltar</button><button class="primary" data-f7="buy" data-item="'+id+'" data-price="'+p+'" data-day="'+s.day8+'" '+(!can()||short>0?'disabled':'')+'>'+(!s.signed?'Entre na conta':!can()?'Indisponível':short>0?'Faltam '+short+' cerejas':'Comprar e equipar · '+p)+'</button></div>';
 document.body.append(dialog);dialog.showModal();art.paint()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page==='shop')tab=b.dataset.mine9?'mine':'daily';
 if(b.dataset.tab8){tab=b.dataset.tab8;document.querySelectorAll('[data-tab8]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));$('selection8').innerHTML=grid();art.paint()}
 if(b.dataset.info8)open(b.dataset.info8);
 if(b.hasAttribute('data-close8')||b.dataset.f7==='buy')close()
});
document.addEventListener('pointerdown',e=>{
 const id=s.gear8?.fx;if(!id||document.body.classList.contains('em-jogo')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const el=document.createElement('div');el.className='burst8';el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';el.innerHTML=preview(byId.get(id));document.body.append(el);setTimeout(()=>el.remove(),630)
},{passive:true});
window.Store8={apply,store,clock,preview,all}
})();
