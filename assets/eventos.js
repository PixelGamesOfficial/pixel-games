(()=>{
'use strict';
const api=window.PGOnline,art=window.PGArt,root=document.documentElement;
const $=id=>document.getElementById(id),safe=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const coin='<img class="cherry71" src="assets/site-icon.png?v=0.3.3" width="22" height="22" alt="">';
const names={natal:'Evento de Natal',ano:'Evento de Final de Ano',verao:'Evento Tropical',normal:'Eventos'};
const titles={natal:'Feliz Natal!',ano:'Feliz Ano Novo!',verao:'Sol de verão!'};
const levels=[60,180,300,480,720],values=[40,60,80,100,120];
const seasons=['natal','ano','verao'];
const items=[['base','Padrão',0,'#baff57'],['uva','Uva elétrica',100,'#db9eff'],['mar','Mar aberto',120,'#68e7ef'],['goiaba','Goiaba',150,'#ff95ac'],['plain','Sem broche',0],['ice','Gelo',120],['gold','Ouro',160]];
function calendar(){
 let parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',month:'2-digit',day:'2-digit'}).format(new Date()).split('/');
 let n=+parts[0]*100 + +parts[1];
 return n>=1201&&n<=1229?'natal':n>=1230||n<=105?'ano':n>=106&&n<=320?'verao':'normal'
}
let state={theme:calendar()},failed=false,ok=false,active='',busy=false,epoch=0,queue=Promise.resolve(),hooks;
const paint=()=>{
 root.dataset.festa=state.theme;root.dataset.roupa=state.costume||'base';root.dataset.skin=state.skin||'base';
 if($('wallet7')){
  const w=$('wallet7'),amount=Number(state.coins)||0;
  w.innerHTML=coin+' '+(state.signed?amount:'Loja');
  w.setAttribute?.('aria-label',state.signed?'Loja de temas · '+amount+' cerejas':'Loja de temas')
 }
 if($('nav7')){
  const label=$('nav7'),title=names[state.theme];label.textContent=title;
  if(label.parentElement){label.parentElement.title=title;label.parentElement.setAttribute('aria-label',title)}
 }
};
function reset(){epoch++;state={theme:calendar()};active='';ok=false;paint();sync()}
function sync(action='state',args={}){
 const generation=epoch;
 const execute=async()=>{
  if(generation!==epoch||!api?.enabled)return;
  try{
   const before=state,res=await api.event7(action,args);
   if(generation!==epoch)return;if(!res||!Object.hasOwn(names,res.theme))throw Error('Resposta inválida');
   state=res;failed=false;ok=true;paint();
   if(['beat','badge'].includes(action)){
    const delta=(state.stamps||[]).filter(s=>!before.stamps?.includes(s));
    if(delta.length)hooks.toast('★ '+delta.map(k=>state.tasks[k.slice(2)]?.[k.startsWith('m:')?'mission':'medal']).join(' · ')+'  +'+delta.length*60+' pts')
   }
   const pg=hooks.page();
   if(!active&&(['events','shop'].includes(pg)||pg==='settings'&&(action==='theme'||before.owner!==state.owner||before.mode!==state.mode)||pg==='home'&&before.theme!==state.theme))hooks.render();
   return true
  }catch(e){
   if(generation!==epoch)return;
   failed=true;
   if(!active&&['shop','events'].includes(hooks.page()))hooks.render();
   if(action!=='state'&&action!=='beat')hooks.toast('Não foi possível confirmar. Atualize o evento e confira sua conta.')
  }
 };
 return queue=queue.then(execute,execute)
}
function banner(){
 const theme=state.theme;
 if(theme==='normal')return '';
 const letters=[...titles[theme]].map((v,i)=>'<span style="--i:'+i+'">'+(v===' '?'&nbsp;':v)+'</span>').join('');
 return '<button type="button" class="party7" data-page="events" aria-label="'+titles[theme]+' Abrir '+names[theme]+'">'+art.sprite('scene')+'<span class="call7"><strong>'+letters+'</strong><small>'+names[theme]+' →</small></span><span class="actors7">'+(theme==='natal'?art.sprite('santa'):'')+art.sprite('robertinho')+art.sprite('dave')+art.sprite('cleber')+'</span></button>'
}
const status=()=>failed||!api?.enabled?'<div class="notice">Eventos sem conexão. O progresso e as compras precisam do servidor. <button data-f7="state">Tentar novamente</button></div>':!ok?'<p>Buscando o evento…</p>':!state.signed?'<div class="notice">Entre para guardar pontos, moedas e prêmios. <button data-page="profile">Entrar</button></div>':'';
const fmt=s=>Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s';
const balance=()=>'<button class="wallet7" data-page="shop">'+coin+' '+(state.coins||0)+' cerejas · Loja</button>';
function events(){
 const n=state.score||0,got=state.claimed||0;
 const head='<div class="section-head"><h2>'+names[state.theme]+'</h2>'+balance()+'</div>'+status();
 if(state.theme==='normal')return head+'<div class="panel">Sem evento ativo. Seus itens continuam na loja.</div>';
 const games=hooks.games(),tasks=Object.entries(state.tasks||{}).map(([id,q])=>{
  const g=games.find(g=>g.id===id);if(!g)return '';
  const s=state.totals?.[id]||0,target=Number(q.minutes)*60,m=state.stamps?.includes('m:'+id),a=state.stamps?.includes('a:'+id);
  const badge=g.achievements?.find(b=>b.id===q.badge);
  return '<article class="panel"><h3>'+safe(g.name)+'</h3><p>'+(m?'✓ ':'')+safe(q.mission)+' · Jogue '+q.minutes+' min</p><progress value="'+s+'" max="'+target+'"></progress><p class="medal7">'+(a?'★ ':'☆ ')+safe(q.medal)+'</p><p>'+(q.badge?'Desbloqueie '+safe(badge?.name||q.badge)+' durante o evento.':'Complete '+(Number(q.minutes)+1)+' min neste jogo.')+'</p><button data-play="'+safe(id)+'">▶ Jogar · '+fmt(s)+'</button></article>'
 }).join('');
 return banner()+head+'<section class="panel info7"><strong>'+n+' pontos · '+fmt(state.seconds||0)+' de jogo</strong><progress value="'+n+'" max="720"></progress><p>Ganhe 1 ponto por segundo com o jogo em primeiro plano. Cada missão e conquista especial vale mais 60 pontos uma vez. Resgate os prêmios em ordem durante o evento.</p></section><div class="rewards7">'+levels.map((l,i)=>'<div class="prize7 '+(got>i?'won7':'')+'"><small>'+l+' pts</small><strong>'+coin+' '+values[i]+'</strong>'+(i===4?'<small>+ broche do evento</small>':'')+'<button data-f7="claim" data-level="'+(i+1)+'" '+(!state.signed||failed||i!==got||n<l?'disabled':'class="primary"')+'>'+(got>i?'Recebido':n>=l?'Resgatar':'Faltam '+(l-n))+'</button></div>').join('')+'</div><div class="section-head"><h2>Missões e conquistas</h2><button data-f7="state">Atualizar</button></div><div class="tasks7">'+tasks+'</div>'
}
function shop(){
 const list=items.concat(seasons.filter(s=>state.items?.includes('pin-'+s)).map(s=>['pin-'+s,'Broche · '+names[s],0]));
 return '<div class="section-head"><h2>Loja de temas</h2><button data-page="events">Eventos →</button></div>'+status()+'<div class="panel"><b>'+coin+' '+(state.coins||0)+' cerejas</b><p>Ganhe cerejas nos eventos. As cores e os broches mudam só para você.</p></div>'+['Cores do site','Broches da turma'].map((h,j)=>'<h2>'+h+'</h2><div class="tasks7">'+list.filter(x=>!!x[3]===!j).map(([id,name,cost,color])=>{
 const owned=!cost||state.items?.includes(id),on=(j?state.costume||'base':state.skin||'base')===(id==='plain'?'base':id);
 return '<article class="panel item7">'+(color?'<div class="swatch7" style="--sample:'+color+'"><span>PIXEL</span> GAMES</div>':art.sprite('robertinho').replace('<canvas','<canvas data-wear="'+(id==='plain'?'base':id)+'"'))+'<h3>'+name+'</h3><button data-f7="'+(owned?'equip':'buy')+'" data-item="'+id+'" '+(on||!state.signed||failed||!owned&&state.coins<cost?'disabled':'')+'>'+(on?'Em uso':owned?'Usar':'Comprar '+coin+' '+cost)+'</button></article>'
 }).join('')+'</div>').join('')
}
function settings(){
 return '<section class="panel"><h3>Eventos</h3><p>'+names[state.theme]+'</p><button data-page="events">Ver prêmios</button> <button data-page="shop">Loja</button>'+(state.owner?'<hr><label>Tema global · só o dono<select id="mode7">'+Object.entries({auto:'Automático',normal:'Sem evento',natal:'Natal',ano:'Ano Novo',verao:'Verão'}).map(([k,v])=>'<option value="'+k+'" '+(state.mode===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>Brasília · Natal de 01/12 a 29/12 · Ano Novo de 30/12 a 05/01 · Verão de 06/01 a 20/03. Uma escolha manual vale até você trocar.</p><button class="primary" data-f7="theme">Aplicar a todos</button>':'')+'</section>'
}
function editor(){return '<details class="panel editor7"><summary>Missões de evento (opcional)</summary><p>Escolha os eventos deste jogo. Cada missão dá 60 pontos. A conquista vale mais 60. Sem ID do SDK, ela é liberada após um minuto extra.</p><div id="fields7">Buscando configurações…</div></details>'}
async function mount(t){
 const el=$('fields7');if(!el||el.dataset.mounted)return;
 el.dataset.mounted='1';let defs={};
 if(t)try{defs=await api.event7('editor',{game:t.id})}catch{el.textContent='Missões indisponíveis. As configurações anteriores serão mantidas.';return}
 el.innerHTML=seasons.map(key=>{
 const q=defs[key]||{};
 return '<fieldset><label><input type="checkbox" name="on-'+key+'" '+(defs[key]?'checked':'')+'> '+names[key]+'</label><label>Missão<input name="mission-'+key+'" maxlength="60" value="'+safe(q.mission)+'" placeholder="Nome da missão"></label><label>Minutos de jogo<select name="minutes-'+key+'">'+[1,2,3,5,10].map(n=>'<option '+(+q.minutes===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Conquista<input maxlength="60" name="medal-'+key+'" value="'+safe(q.medal)+'" placeholder="Nome da conquista especial"></label><label>ID de conquista do manifesto (opcional)<input maxlength="64" name="badge-'+key+'" value="'+safe(q.badge)+'"></label></fieldset>'
 }).join('');el.dataset.ready='1'
}
function extract(d,awards){
 if(!$('fields7')?.dataset.ready)return undefined;
 const out={};for(const k of seasons)if(d.has('on-'+k)){
 const read=f=>String(d.get(f+'-'+k)||'').trim();
 const row={mission:read('mission'),minutes:+read('minutes'),medal:read('medal'),badge:read('badge')};
 if(!row.mission||!row.medal||row.badge&&!awards.some(a=>a.id===row.badge))throw Error(names[k]+' · confira os nomes e o ID da conquista.');
 out[k]=row
 }return out
}
function pulse(){
 if(active&&state.signed&&!document.hidden&&document.hasFocus()&&state.theme!=='normal'&&navigator.onLine!==false)sync('beat',{season:state.season,game:active})
}
function start(id){active=id;document.body.classList.add('em-jogo');pulse()}
function stop(){document.body.classList.remove('em-jogo');pulse();active='';if(state.signed)sync('stop')}
function badge(id){if(active&&state.signed&&!document.hidden&&state.tasks?.[active]?.badge===id)sync('badge',{season:state.season,game:active,badge:id})}
function boot(h){
 hooks=h;paint();sync();
 setInterval(pulse,15000);
 setInterval(()=>{if(!document.hidden&&!busy&&(!active||state.theme==='normal'||failed))sync()},45000);
 document.addEventListener('visibilitychange',()=>{if(active&&state.signed){if(document.hidden)sync('stop');else pulse()}});
 window.addEventListener('online',()=>sync());
 document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-f7]');if(!b||b.disabled||busy)return;
 const {f7:action,item,level}=b.dataset;
 busy=true;b.disabled=true;
 try{if(await sync(action,{mode:$('mode7')?.value,season:state.season,item,level})&&action!=='state')h.toast(({claim:'Prêmio recebido!',theme:'Tema global atualizado.',buy:'Compra concluída!',equip:'Item equipado!'})[action])}finally{busy=false;b.disabled=false}
 })
}
window.Festa={boot,paint,reset,events,shop,banner,settings,editor,mount,extract,start,stop,badge,calendar}
})();
(()=>{
 const auth=document.getElementById('auth7'),F=window.Festa,A=window.PGArt;
 if(auth){
  auth.innerHTML=A.sprite('dave')+A.sprite('robertinho')+A.sprite('cleber');
  F.boot({render(){},page:()=> 'login',games:()=>[],toast(){}})
 }
 function lost(){
  if(document.body.classList.contains('em-jogo')||document.getElementById('lost7'))return;
  const box=document.createElement('dialog');box.id='lost7';
  box.innerHTML=A.sprite('dave')+'<h2>Sem conexão</h2><p>O aparelho ficou sem internet. Confira o Wi-Fi ou os dados móveis. A loja e os eventos precisam da rede.</p><button class="primary">Voltar à tela anterior</button>';
  document.body.append(box);box.querySelector('button').onclick=()=>box.close();
  box.onclose=()=>box.remove();box.showModal();A.paint()
 }
 window.addEventListener('offline',lost);
 window.addEventListener('online',()=>document.getElementById('lost7')?.close?.())
})();
