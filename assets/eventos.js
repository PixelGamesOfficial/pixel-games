(()=>{
'use strict';
const api=window.PGOnline,art=window.PGArt,root=document.documentElement;
const $=id=>document.getElementById(id),safe=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const coin='<img class="cherry71" src="assets/site-icon.png?v=0.3.3" width="22" height="22" alt="">';
const names={natal:'Evento de Natal',ano:'Evento de Final de Ano',verao:'Evento Tropical',normal:'Eventos'};
const titles={natal:'Feliz Natal!',ano:'Feliz Ano Novo!',verao:'Sol de verão!'};
const levels=[60,180,300,480,720],values=[40,60,80,100,120];
const seasons=['natal','ano','verao'];
const shop8=window.Store8;
function calendar(){
 let parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',month:'2-digit',day:'2-digit'}).format(new Date()).split('/');
 let n=+parts[0]*100 + +parts[1];
 return n>=1201&&n<=1229?'natal':n>=1230||n<=105?'ano':n>=106&&n<=320?'verao':'normal'
}
let state={theme:calendar()},failed=false,ok=false,active='',busy=false,epoch=0,queue=Promise.resolve(),hooks;
const paint=()=>{
 shop8.apply(state,failed,()=>sync());
 root.dataset.festa=state.theme;root.dataset.roupa=state.costume||'base';root.dataset.skin=state.skin||'base';
 if($('wallet7')){
  const w=$('wallet7'),amount=Number(state.coins)||0;
  w.innerHTML=coin+' '+(state.signed?amount:'Loja');
  w.setAttribute?.('aria-label',state.signed?'Loja diária · '+amount+' cerejas':'Loja diária')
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
   state=res;failed=false;ok=true;paint();showStars8();
   if(['beat','badge','skill8'].includes(action)){
    const delta=(state.stamps||[]).filter(s=>!before.stamps?.includes(s));
    const rare=state.items?.find(id=>window.R9.get(id)&&!before.items?.includes(id));
    if(rare)hooks.toast('★ Tema exclusivo · '+window.R9.get(rare)[2]);
    else if((state.days9?.length||0)>(before.days9?.length||0))hooks.toast('✓ Dia concluído · '+state.days9.length+' / '+state.plan9.targets[2]);
    else if((state.hits9?.length||0)>(before.hits9?.length||0))hooks.toast('✓ Missão diária · '+state.hits9.length+' / 2');
    else if(delta.length)hooks.toast('★ '+delta.map(k=>k.startsWith('q:')?'Desafio completo':state.tasks[k.slice(2)]?.[k.startsWith('m:')?'mission':'medal']).join(' · ')+'  +'+delta.length*60+' pts'+(state.coins>before.coins?' · +'+(state.coins-before.coins)+' cerejas':''))
   }
   const pg=hooks.page();
   if(!active&&(['events','shop'].includes(pg)||pg==='settings'&&(action==='theme'||before.owner!==state.owner||before.mode!==state.mode)||pg==='home'&&before.theme!==state.theme))hooks.render();
   return true
  }catch(e){
   if(generation!==epoch)return;
   failed=true;shop8.apply(state,true,()=>sync());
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
const modes=window.Desafios8;
function showStars8(){
 const bar=$('stars8');if(!bar)return;
 bar.hidden=!special8;
 if(special8){
  const daily=state.plan9?.open&&state.plan9.tasks.find(k=>k.startsWith(active+':'));
  bar.textContent=daily?(state.hits9?.includes(daily)?'✓ Missão diária':'Hoje · '+modes.games[active][['','one','two','three'].indexOf(daily.split(':')[1])]):['one','two','three'].map(t=>state.stamps?.includes('q:'+active+':'+t)?'★':'☆').join(' ')
 }
}
let special8=false;
function challenges(games){
 const stamps=state.stamps||[],hits=stamps.filter(x=>x.startsWith('q:')),done=hits.length,unique=new Set(hits.map(x=>x.split(':')[1])).size;
 let rewards=[['Supernova · efeito',done,3],['Aurora real · moldura',unique,2],['Fantasma real · companheiro',done,6]];
 return '<div class="section-head"><h2>Desafios especiais</h2></div><p>Ganhe 60 pontos por desafio e 20 cerejas em cada um dos primeiros 15 por evento. Você já completou '+done+'.</p><div class="grid8">'+rewards.map(([name,count,target],i)=>'<div class="q8"><strong>'+name+'</strong><p>'+(count>=target?'✓ Concluído':Math.min(count,target)+' / '+target+(i===1?' jogos diferentes':' desafios'))+'</p></div>').join('')+'</div><h3>Modos do evento</h3><div class="grid8">'+games.map(g=>{
 const prefix='q:'+g.id+':',m=modes.games[modes.kind(g)],rows=m?m.slice(1).map((v,i)=>[v,['one','two','three'][i]]):[];
 if(g.cloud&&g.achievements?.length){
  const n=Math.min(g.achievements.length,3);
  rows.push(['Desbloqueie conquistas diferentes no jogo normal · '+hits.filter(x=>x.startsWith(prefix+'sdk:')).length+'/'+n,'sdk'])
 }
 rows.push(['Repita a sequência de memória.','memory']);
 const render=([description,tag])=>{
  const yes=tag==='sdk'?hits.filter(x=>x.startsWith(prefix+'sdk:')).length>=Math.min(g.achievements.length,3):stamps.includes(prefix+tag);
  return '<li class="'+(yes?'done8':'')+'">'+(yes?'✓ ':'')+safe(description)+'</li>'
 };
 return '<article class="q8"><small>'+safe(g.name)+'</small><h3>'+(m?m[0]:'Desafio de memória')+'</h3><ol>'+rows.map(render).join('')+'</ol>'+(m&&g.cloud?'<p>Requer versão compatível do autor.</p>':'')+'<div class="actions">'+(m?'<button class="primary" data-special8="1" data-play="'+safe(g.id)+'">▶ Modo especial</button>':'')+'<button data-play="'+safe(g.id)+'">Jogo normal</button><button data-memory8="'+safe(g.id)+'">Memória</button></div></article>'
 }).join('')+'</div>'
}
function memory(id){
 const modal=document.createElement('dialog');modal.className='view8';modal.setAttribute('aria-label','Desafio de memória');
 const n=state.theme==='ano'?6:5,seq=Array.from({length:n},()=>Math.floor(Math.random()*4)),season=state.season;
 let step=0,accept=false;
 modal.innerHTML='<h2>'+safe(hooks.games().find(g=>g.id===id)?.name)+' · Memória</h2><p role="status">Observe os '+n+' sinais e repita a ordem.</p><div class="memory8">'+['#ff9881','#a5ff72','#7fe3ff','#ffcc72'].map((c,i)=>'<button style="--tone:'+c+'" disabled>'+(i+1)+'</button>').join('')+'</div><button class="again8">Recomeçar</button> <button class="exit8">Fechar</button>';
 document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal();
 const keys=[...modal.querySelectorAll('.memory8 button')],msg=modal.querySelector('p');
 modal.querySelector('.exit8').onclick=()=>modal.close();modal.querySelector('.again8').onclick=()=>{modal.close();memory(id)};
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 keys.forEach((key,i)=>key.onclick=async()=>{
 if(!accept)return;
 if(seq[step]!==i){accept=false;msg.textContent='Sequência diferente. Tente outra vez.';return}
 step++;msg.textContent=step+' / '+n;
 if(step===n){
  accept=false;msg.textContent='Sequência perfeita!';
  if(state.signed&&state.season===season&&!state.stamps?.includes('q:'+id+':memory')){const saved=await sync('skill8',{season,game:id,skill:'memory'});msg.textContent=saved?'Sequência perfeita! Desafio registrado.':'Sem confirmação. Confira a conexão.'}
 }
 });
 (async()=>{await wait(650);for(const v of seq){if(!modal.open)return;keys[v].classList.add('lit');msg.textContent='Observe · '+(v+1);await wait(560);keys[v].classList.remove('lit');msg.textContent='Observe…';await wait(200)}keys.forEach(k=>k.disabled=false);accept=true;msg.textContent='Sua vez! Repita os '+n+' sinais.'})()
}
document.addEventListener('click',e=>{const id=e.target.closest('[data-memory8]')?.dataset.memory8;if(id&&state.theme!=='normal')memory(id)});
const sent8=new Set();
function skill(skill,award){
 if(!active||!state.signed||document.hidden||state.theme==='normal'||!state.day8)return;
 const key='q:'+active+':'+skill+(award?':'+award:'');
 const dayKey=key+'@'+state.day8;
 const replay=special8&&state.plan9?.open&&['bong','damas','golf-on-hole'].includes(active);
 if(sent8.has(dayKey)||(!replay&&state.stamps?.includes(key)))return;
 if(replay&&state.stamps?.includes(key)&&(!state.plan9.tasks.includes(active+':'+skill)||state.hits9?.includes(active+':'+skill))&&(skill!=='three'||state.master9?.includes(active)))return;
 sent8.add(dayKey);
 sync('skill8',{season:state.season,day:state.day8,game:active,skill,badge:award}).then(ok=>{if(!ok)sent8.delete(dayKey)})
}
function signal(e){
 if(special8&&e.source===$('gameFrame').contentWindow&&e.data?.type==='pg-skill8'&&['one','two','three'].includes(e.data.skill))skill(e.data.skill)
}
window.addEventListener('message',signal)

function events(){
 const n=state.score||0,got=state.claimed||0;
 const locks=i=>{if(i<2||!state.plan9)return '';if(!state.plan9.open)return 'Fora de época';
 const missing=state.plan9.targets[i-2]-(state.days9?.length||0);
 if(missing>0)return '+'+missing+(missing===1?' dia':' dias');
 return i===4&&(state.master9?.length||0)<3?'Finais pendentes':''};
 const head='<div class="section-head"><h2>'+names[state.theme]+'</h2>'+balance()+'</div>'+status();
 if(state.theme==='normal')return head+'<div class="panel">Sem evento ativo. Seus itens continuam na loja.</div>';
 const games=hooks.games(),tasks=Object.entries(state.tasks||{}).map(([id,q])=>{
  const g=games.find(g=>g.id===id);if(!g)return '';
  const s=state.totals?.[id]||0,target=Number(q.minutes)*60,m=state.stamps?.includes('m:'+id),a=state.stamps?.includes('a:'+id);
  const badge=g.achievements?.find(b=>b.id===q.badge);
  return '<article class="panel"><h3>'+safe(g.name)+'</h3><p>'+(m?'✓ ':'')+safe(q.mission)+' · Jogue '+q.minutes+' min</p><progress value="'+s+'" max="'+target+'"></progress><p class="medal7">'+(a?'★ ':'☆ ')+safe(q.medal)+'</p><p>'+(q.badge?'Desbloqueie '+safe(badge?.name||q.badge)+' durante o evento.':'Complete '+(Number(q.minutes)+1)+' min neste jogo.')+'</p><button data-play="'+safe(id)+'">▶ Jogar · '+fmt(s)+'</button></article>'
 }).join('');
 return banner()+head+window.R9.route(state,modes.games)+'<section class="panel info7"><strong>'+n+' pontos · '+fmt(state.seconds||0)+' de jogo</strong><progress value="'+n+'" max="720"></progress><p>Ganhe 1 ponto por segundo com o jogo em primeiro plano. Cada missão e conquista especial vale mais 60 pontos uma vez. Resgate em ordem. As três últimas etapas também exigem os marcos de dias acima.</p></section><div class="rewards7">'+levels.map((l,i)=>'<div class="prize7 '+(got>i?'won7':'')+'"><small>'+l+' pts</small><strong>'+coin+' '+values[i]+'</strong>'+(i===4?'<small>+ broche do evento</small>':'')+'<button data-f7="claim" data-level="'+(i+1)+'" '+(!state.signed||failed||i!==got||n<l||locks(i)?'disabled':'class="primary"')+'>'+(got>i?'Recebido':locks(i)?locks(i):n>=l?'Resgatar':'Faltam '+(l-n))+'</button></div>').join('')+'</div>'+challenges(games)+'<div class="section-head"><h2>Missões de tempo e conquistas</h2><button data-f7="state">Atualizar</button></div><div class="tasks7">'+tasks+'</div>'
}
function shop(){return shop8.store(status())}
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
function start(id,special){active=id;special8=special;showStars8();sent8.clear();document.body.classList.add('em-jogo');pulse()}
function stop(){special8=false;showStars8();document.body.classList.remove('em-jogo');pulse();active='';if(state.signed)sync('stop')}
function badge(id){if(!special8&&hooks.games().some(g=>g.id===active&&g.cloud))skill('sdk',id);if(active&&state.signed&&!document.hidden&&state.tasks?.[active]?.badge===id)sync('badge',{season:state.season,game:active,badge:id})}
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
 try{if(await sync(action,{quote:b.dataset.price,day:b.dataset.day||state.day8,mode:$('mode7')?.value,season:state.season,item,level})&&action!=='state')h.toast(({gift8:'Você ganhou 30 cerejas!',claim:'Prêmio recebido!',theme:'Tema global atualizado.',buy:'Compra concluída!',equip:'Item equipado!'})[action])}finally{busy=false;b.disabled=false}
 })
}
window.Festa={prepare:(source,g)=>modes.prepare(source,g,state.theme),boot,paint,reset,events,shop,banner,settings,editor,mount,extract,start,stop,badge,calendar}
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
