(()=>{'use strict';
const c=window.PG_ONLINE_CONFIG||{}, enabled=/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(c.url||'')&&/^sb_publishable_[A-Za-z0-9_-]+$/.test(c.key||'');
const base=enabled?c.url.replace(/\/$/,''):'';let session=null,view=null,stats={},busy=false;
const key='pg-online-session-v1:'+base;try{session=enabled?JSON.parse(sessionStorage.getItem(key)||'null'):null}catch{}
function keep(v){session=v;try{if(v)sessionStorage.setItem(key,JSON.stringify(v));else sessionStorage.removeItem(key)}catch{}}
async function request(path,body,token){const r=await fetch(base+path,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),cache:'no-store'});let data=await r.json().catch(()=>null);if(!r.ok)throw Error('Servidor recusou a operação. Confira a sessão ou configuração.');return data}
async function login(email,password){if(!enabled)throw Error('Servidor não configurado.');const x=await request('/auth/v1/token?grant_type=password',{email,password});keep(x);try{await refresh()}catch(e){keep(null);throw e}}
async function token(){if(!session)throw Error('Entre na conta online.');if(session.expires_at&&session.expires_at*1000<Date.now()+60000){const x=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh_token});keep(x)}return session.access_token}
async function rpc(action,args={}){if(!enabled)throw Error('Servidor não configurado.');return request('/rest/v1/rpc/pg_online',{action,args},action==='stats'&&!session?null:await token())}
async function refresh(){if(!session)return;view=await rpc('state');stats=view.stats||stats;return view}
async function updateStats(){if(enabled){try{stats=await rpc('stats')}catch{}}}
async function mutate(action,args={}){await rpc(action,args);return refresh()}
async function logout(){try{if(session)await rpc('presence',{visible:false});if(session)await request('/auth/v1/logout',{},await token())}catch{}finally{keep(null);view=null;await updateStats()}}
const api={enabled,login,logout,refresh,updateStats,mutate,get signed(){return !!session},get view(){return view},get stats(){return stats}};window.PGOnline=api;
setInterval(async()=>{if(!enabled||!session||busy)return;busy=true;try{if(view?.me?.visible&&!document.hidden)await rpc('heartbeat');await refresh();window.dispatchEvent(new Event('pg-online-refresh'))}catch{}finally{busy=false}},30000);
})();
