(()=>{'use strict';
const c=window.PG_ONLINE_CONFIG||{}, url=String(c.url||'').trim(), apiKey=String(c.key||'').trim();
function legacyAnon(k){try{return k.split('.').length===3&&JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'}catch{return false}}
const legacy=legacyAnon(apiKey),enabled=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)&&(/^sb_publishable_[A-Za-z0-9_-]+$/.test(apiKey)||legacy);
const configError=!window.PG_ONLINE_CONFIG?'Arquivo assets/online-config.js não carregado. Confira se existe na raiz correta.':!url?'Project URL vazia no online-config.js.':!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)?'Project URL inválida. Use o endereço HTTPS do projeto, sem caminhos adicionais.':!apiKey?'Chave publicável vazia no online-config.js.':!enabled?'Chave inválida: use apenas a Publishable key ou a anon key pública. Nunca use chaves secretas.':'';
const base=enabled?url.replace(/\/$/,''):'',key='pg-online-session-v1:'+base;let session=null,view=null,stats={},busy=false,refreshing=null,error='',statsOK=false,remember=true,epoch=0,storageWarning='';
function read(store){try{const v=JSON.parse(store.getItem(key)||'null');return v?.access_token&&v?.refresh_token&&v?.user?.id?v:null}catch{return null}}
if(enabled){session=read(localStorage);if(!session){session=read(sessionStorage);if(session)try{remember=sessionStorage.getItem(key+':temporary')!=='1';if(remember){localStorage.setItem(key,JSON.stringify(session));sessionStorage.removeItem(key)}}catch{remember=false}}}
function keep(v){session=v;try{if(v&&remember){localStorage.setItem(key,JSON.stringify(v));sessionStorage.removeItem(key);sessionStorage.removeItem(key+':temporary')}else if(v){localStorage.removeItem(key);sessionStorage.setItem(key,JSON.stringify(v));sessionStorage.setItem(key+':temporary','1')}else{localStorage.removeItem(key);sessionStorage.removeItem(key);sessionStorage.removeItem(key+':temporary')}storageWarning=''}catch{storageWarning='O navegador bloqueou o armazenamento. A sessão pode não continuar após fechar a página.'}}
function clearLocal(){epoch++;keep(null);view=null;error=''}
window.addEventListener('storage',e=>{if(e.key!==key||!enabled)return;const next=read(localStorage);if(!remember&&session)return;const changed=session?.user?.id!==next?.user?.id;session=next;remember=true;if(changed){epoch++;view=null;window.dispatchEvent(new Event('pg-account-changed'))}});

function explain(r,d,path){const code=d?.code||d?.error_code||'';if(code==='signup_disabled')return 'Cadastro ainda desativado no Supabase.';if(code==='email_address_not_authorized')return 'O serviço SMTP ainda não permite enviar e-mails a jogadores externos.';if(code==='captcha_failed')return 'Verificação anti-robô inválida. Tente novamente.';if(code==='weak_password')return 'Escolha uma senha mais forte.';if(code==='invalid_credentials'||(path.includes('grant_type=password')&&r.status===400&&!['email_not_confirmed'].includes(code)))return 'E-mail ou senha inválidos. Se for novo jogador, crie a conta e confirme o e-mail.';if(code==='email_not_confirmed')return 'Confirme o e-mail da conta autorizada.';if(code==='PGRST202'||r.status===404)return 'Função do banco não encontrada. Confira o SQL de configuração.';if(r.status===401)return 'Chave publicável inválida ou sessão expirada. Confira a configuração e entre novamente.';if(r.status===403)return 'Acesso recusado. Confira as permissões do banco.';if(r.status===429)return 'Muitas tentativas. Tente novamente mais tarde.';return 'Operação recusada pelo servidor (HTTP '+r.status+'). Confira a configuração e os logs do Supabase.'}
async function request(path,body,token){let r;try{r=await fetch(base+path,{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:legacy?{Authorization:'Bearer '+apiKey}:{})},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(12000)})}catch{throw Error('Não foi possível conectar ao servidor. Confira internet e Project URL.')}const data=await r.json().catch(()=>null);if(!r.ok){const err=Error(explain(r,data,path));err.status=r.status;err.code=data?.code||data?.error_code||'';throw err}return data}
async function login(email,password,persist=true,captchaToken=""){if(!enabled)throw Error('Servidor não configurado: confira a URL e a chave publicável.');try{const x=await request('/auth/v1/token?grant_type=password',{email,password,...(captchaToken?{gotrue_meta_security:{captcha_token:captchaToken}}:{})});if(!x?.access_token||!x?.user?.id)throw Error('Resposta de autenticação inválida.');epoch++;remember=persist;keep(x);view=null;await refresh()}catch(e){error=e.message;throw e}}
// Google OAuth: PKCE verifier stays in this tab, never in the URL.
const oauthKey=key+':google-pkce';
async function startGoogle(persist=true){
 if(!enabled)throw Error('Servidor não configurado.');
 if(!window.PG_AUTH_SETTINGS?.googleEnabled)throw Error('Login Google ainda não ativado pelo responsável.');
 if(!crypto?.subtle)throw Error('Abra o site por HTTPS.');
 const enc=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const verifier=enc(crypto.getRandomValues(new Uint8Array(48)));
 const challenge=enc(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 const callback=new URL('conta.html',location.href);callback.search='';callback.hash='';
 sessionStorage.setItem(oauthKey,JSON.stringify({verifier,persist:!!persist,created:Date.now()}));
 const dest=new URL(base+'/auth/v1/authorize');dest.search=new URLSearchParams({provider:'google',redirect_to:callback.href,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'}).toString();
 location.assign(dest.href);
}
async function finishGoogle(code){
 if(!enabled)throw Error('Servidor não configurado.');
 let pending;try{pending=JSON.parse(sessionStorage.getItem(oauthKey)||'null')}catch{}
 sessionStorage.removeItem(oauthKey);
 if(!pending?.verifier||Date.now()-pending.created>15*60*1000)throw Error('Login expirado ou aberto em outra aba. Inicie novamente.');
 const x=await request('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:pending.verifier});
 if(!x?.access_token||!x?.refresh_token||!x?.user?.id)throw Error('Resposta de autenticação inválida.');
 // Do not retain the Google provider access/refresh tokens or profile metadata.
 epoch++;remember=pending.persist;view=null;keep({access_token:x.access_token,refresh_token:x.refresh_token,expires_at:x.expires_at||Math.floor(Date.now()/1000)+(x.expires_in||3600),user:{id:x.user.id}});
 await refresh();
}
async function token(){if(!session)throw Error('Entre na conta online.');if(!session.expires_at||session.expires_at*1000<Date.now()+60000){if(!refreshing){const currentEpoch=epoch;const rotate=async()=>{if(currentEpoch!==epoch||!session)throw Error('Sessão encerrada.');if(remember){const shared=read(localStorage);if(shared?.user?.id===session.user.id)session=shared}if(session.expires_at&&session.expires_at*1000>=Date.now()+60000)return;try{const old=session;const next=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:old.refresh_token});if(currentEpoch!==epoch||!session)throw Error('Sessão encerrada.');if(!next?.access_token||!next?.refresh_token||next?.user?.id!==old.user.id)throw Error('Resposta de sessão inválida.');keep(next)}catch(e){if(currentEpoch===epoch&&['refresh_token_not_found','refresh_token_already_used','session_not_found','session_expired'].includes(e.code)){const shared=remember?read(localStorage):null;if(shared?.user?.id===session?.user?.id&&shared?.refresh_token!==session?.refresh_token){session=shared;return}clearLocal();window.dispatchEvent(new Event('pg-account-changed'))}throw e}};refreshing=(navigator.locks?.request? navigator.locks.request(key,rotate):rotate()).finally(()=>{refreshing=null})}await refreshing}if(!session)throw Error('Entre novamente.');return session.access_token}
async function rpc(action,args={}){if(!enabled)throw Error('Servidor não configurado.');return request('/rest/v1/rpc/pg_online',{action,args},action==='stats'&&!session?null:await token())}
async function refresh(){if(!session)return;const currentEpoch=epoch;try{const x=await rpc('state');if(currentEpoch!==epoch||!session)return;if(!x?.me?.id)throw Error('Perfil online não retornado pelo servidor.');view=x;stats=view.stats||{};statsOK=true;error='';return view}catch(e){if(currentEpoch===epoch){view=null;statsOK=false;error=e.message}throw e}}
async function updateStats(){if(!enabled)return;try{stats=await rpc('stats')||{};statsOK=true;error=''}catch(e){statsOK=false;error=e.message;throw e}}
async function mutate(action,args={}){try{await rpc(action,args);return await refresh()}catch(e){error=e.message;throw e}}
async function progress(action,args={}){return request('/rest/v1/rpc/pg_progress_v1',{action,args},await token())}
async function logout(){const old=session;clearLocal();let revoked=true;if(old){try{await request('/rest/v1/rpc/pg_online',{action:'presence',args:{visible:false}},old.access_token)}catch{}try{await request('/auth/v1/logout?scope=local',{},old.access_token)}catch{revoked=false}}try{await updateStats()}catch{}return revoked}
async function reports(action,args={}){if(!enabled)throw Error("Servidor não configurado.");return request("/rest/v1/rpc/pg_reports_v1",{action,args},action==="hidden"?null:await token())}

const gameBucket='pg-game-files-v1';
async function gameCatalog(action,args={}){if(!enabled)throw Error('Servidor não configurado.');return request('/rest/v1/rpc/pg_publish_v1',{action,args},action==='list'?null:await token())}
async function gameStorage(id,blob){if(!enabled||!/^g[a-f0-9]{32}$/.test(id))throw Error('Arquivo inválido.');const upload=!!blob;const auth=upload?await token():apiKey;const path='/storage/v1/object/'+(upload?'':'authenticated/')+gameBucket+'/'+id+'.bin';let r;try{r=await fetch(base+path,{method:upload?'POST':'GET',headers:{apikey:apiKey,Authorization:'Bearer '+auth,...(upload?{'Content-Type':'application/octet-stream','x-upsert':'false','cache-control':'0'}:{})},...(upload?{body:blob}:{}),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(upload?180000:120000)})}catch{throw Error('Falha ao transferir o arquivo. Confira a conexão e o Storage.')}if(!r.ok)throw Error('Storage recusou a operação (HTTP '+r.status+'). Confira as permissões e o limite de arquivos.');if(!upload){const b=await r.blob();if(b.size>31*1024*1024)throw Error('Arquivo excede o limite.');return b}return true}

window.PGOnline={gameCatalog,gameStorage,reports,enabled,configError,login,startGoogle,finishGoogle,logout,refresh,updateStats,mutate,progress,get signed(){return !!session},get view(){return view},get stats(){return stats},get statsOK(){return statsOK},get error(){return error},get storageWarning(){return storageWarning}};
setInterval(async()=>{if(!enabled||busy)return;busy=true;try{if(session){if(view?.me?.visible&&!document.hidden)await rpc('heartbeat');await refresh()}else await updateStats()}catch(e){error=e.message}finally{busy=false;window.dispatchEvent(new Event('pg-online-refresh'))}},30000);
})();
