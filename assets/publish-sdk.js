/* PIXEL GAMES SDK v1. Runs inside the isolated game iframe. */
window.PGEmbed = function PGEmbed(config) {
  'use strict';
  const allowed = new Set(config.achievements.map(a=>a.id)), earned = new Set(), pending = new Set();
  let connected=false;
  const send=(type,extra={})=>{if(parent!==window)parent.postMessage({type,...extra},'*')};
  const ready=()=>send('pg-sdk-ready');
  window.addEventListener('message',e=>{
    if(e.source!==parent||e.data?.type!=='pg-sdk-init'||!Array.isArray(e.data.earned))return;
    for(const id of e.data.earned)if(allowed.has(id))earned.add(id);
    connected=true;for(const id of pending)if(!earned.has(id))send('pg-sdk-unlock',{id});pending.clear();
  });
  window.PixelGames=Object.freeze({unlock(id){if(!allowed.has(id)||earned.has(id)||pending.has(id))return false;if(connected)send('pg-sdk-unlock',{id});else pending.add(id);return true},isUnlocked(id){return earned.has(id)||pending.has(id)},mobile:matchMedia('(any-pointer:coarse)').matches});
  window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='pg-sdk-earned'&&allowed.has(e.data.id))earned.add(e.data.id)});
  ready();window.addEventListener('load',ready,{once:true});
  const mode=config.controls;
  if(!['swipe','wasd','drag'].includes(mode))return;
  let active=null,key=null;
  const codes=mode==='wasd'?['KeyW','KeyD','KeyS','KeyA']:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
  function emit(code,type,target){const k=code.startsWith('Key')?code.slice(3).toLowerCase():code;const n=({ArrowUp:38,ArrowRight:39,ArrowDown:40,ArrowLeft:37,KeyW:87,KeyA:65,KeyS:83,KeyD:68})[code];const event=new KeyboardEvent(type,{code,key:k,bubbles:true,cancelable:true});for(const field of ['keyCode','which'])try{Object.defineProperty(event,field,{value:n})}catch{};(target||document.body).dispatchEvent(event)}
  function release(){if(key){emit(key,'keyup',active?.target);key=null}active=null}
  function mouse(e,type){active.target.dispatchEvent(new MouseEvent(type,{clientX:e.clientX,clientY:e.clientY,bubbles:true,cancelable:true,buttons:type==='mouseup'?0:1,button:0}))}
  function target(e){return e.target instanceof Element&&!e.target.closest('button,a,input,textarea,select,label,[role=button],[contenteditable=true]')?e.target.closest('canvas,[data-pg-surface]'):null}
  const css=document.createElement('style');css.textContent='canvas,[data-pg-surface]{touch-action:none}';document.head.append(css);
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||active)return;const t=target(e);if(!t)return;active={id:e.pointerId,target:t,x:e.clientX,y:e.clientY};try{t.setPointerCapture(e.pointerId)}catch{};if(mode==='drag'){e.preventDefault();mouse(e,'mousedown');mouse(e,'mousemove')}},{passive:false});
  document.addEventListener('pointermove',e=>{if(!active||active.id!==e.pointerId)return;if(mode==='drag'){e.preventDefault();mouse(e,'mousemove');return}const dx=e.clientX-active.x,dy=e.clientY-active.y;if(Math.max(Math.abs(dx),Math.abs(dy))<14)return;e.preventDefault();const next=codes[Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0];if(next!==key){if(key)emit(key,'keyup',active.target);key=next;emit(key,'keydown',active.target)}active.x=e.clientX;active.y=e.clientY},{passive:false});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(active?.id!==e.pointerId)return;if(mode==='drag')mouse(e,'mouseup');release()});window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
};
