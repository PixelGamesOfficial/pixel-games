/* PIXEL GAMES — local, non-executing triage. Not AI or antivirus. */
(function(root){'use strict';
const rules=[
 ['active-download','block','Possível download ou execução de arquivo externo',/\b(?:powershell|cmd\.exe|wscript\.exe|mshta\.exe|rundll32|certutil\.exe)\b|\.(?:exe|msi|bat|ps1|scr|apk)(?:[?"'\s<]|$)/i],
 ['sensitive-access','block','Solicitação de dados sensíveis ou permissões do dispositivo',/\b(?:getUserMedia|getDisplayMedia|geolocation\s*\.|navigator\s*\.\s*(?:usb|serial|bluetooth|credentials)|document\s*\.\s*cookie)\b|type\s*=\s*["']?password\b/i],
 ['external','review','Referência externa ou comunicação de rede',/\b(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|EventSource\s*\(|sendBeacon\s*\()|(?:src|href|action)\s*=\s*["']?\s*(?:https?:\/\/|\/\/)|@import\b|url\(\s*["']?https?:/i],
 ['dynamic','review','Código dinâmico, ofuscado ou binário que exige análise especializada',/\b(?:eval\s*\(|new\s+Function\s*\(|WebAssembly\b|import\s*\(|atob\s*\(|fromCharCode\s*\()/i],
 ['navigation','block','Tentativa de abrir, redirecionar ou incorporar páginas',/\bwindow\s*\.\s*open\s*\(|(?:top|parent)\s*\.\s*location\b|<\s*(?:iframe|object|embed)\b|http-equiv\s*=\s*["']?refresh/i],
 ['adult-label','block','Indício textual de conteúdo incompatível com a classificação do portal',/\b(?:nsfw|xxx|porn(?:ografia|ography)?|adult[-_ ]only|conte[uú]do\s+adulto|18\s*\+)\b|\+18\b/i],
 ['forms','review','Formulários ou campos de entrada precisam de revisão',/<\s*form\b/i],
 ['encoded','review','Blocos codificados ou mídia incorporada não inspecionados visualmente',/data:[^,\s"']{1,120};base64,|\b[A-Za-z0-9+/]{512,}={0,2}/i]
];
function inspect(html,meta={}){
 const signals=[];const add=(id,level,label)=>signals.push({id,level,label});
 if(typeof html!=='string'||!html.trim()||html.length>30*1024*1024){add('size','block','HTML vazio ou fora do limite');return finish(signals,0)}
 if(!/<(?:!doctype\s+html|html\b|head\b|body\b|canvas\b|script\b)/i.test(html))add('structure','review','Estrutura HTML de jogo não reconhecida');
 if(!/<(?:script|canvas|button)\b/i.test(html))add('interactive','review','Elementos de jogo não identificados');
 // Ignore long inline base64 payloads for token tests, but report their presence.
 const encoded=rules[rules.length-1][3].test(html);
 const visible=html.replace(/data:[^,\s"']{1,120};base64,[A-Za-z0-9+/=\r\n]{128,}/gi,'[MEDIA]').replace(/[A-Za-z0-9+/]{512,}={0,2}/g,'[ENCODED]');
 const input=visible+'\n'+[meta.name,meta.description,meta.genre].map(x=>String(x||'')).join('\n');
 for(const [id,level,label,re] of rules.slice(0,-1))if(re.test(input))add(id,level,label);
 if(encoded)add(...rules[rules.length-1].slice(0,3));
 return finish(signals,html.length);
}
function finish(signals,chars){return {scanner:'PG-Triage 1.0',status:signals.some(s=>s.level==='block')?'blocked':signals.length?'review':'pending',signals,chars,checks:['Estrutura HTML','Padrões de risco no código e nos textos','Referências de rede e permissões','Marcadores de conteúdo inadequado'],limitations:['Não executa o jogo','Não analisa visualmente imagens, áudio ou cenas','Não é IA nem antivírus','Não prova que o arquivo é seguro']}}
function coverOK(bytes,type){return type==='image/png'&&bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)||type==='image/jpeg'&&bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255||type==='image/webp'&&bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP'}
root.PGReview=Object.freeze({inspect,coverOK});
})(typeof window!=='undefined'?window:globalThis);
