(()=>{
const games={
 bong:['Relâmpago','Marque um ponto.','Devolva a bola três vezes no mesmo duelo.','Vença a corrida até 3 pontos.'],
 damas:['Trilha de capturas','Encontre a captura.','Encadeie duas capturas.','Faça o salto triplo.'],
 'golf-on-hole':['Triatlo de precisão','Complete um campo.','Termine um campo no par ou abaixo.','Complete os três sem estourar o limite de par + 1.'],
 block:['Resgate de linhas','Limpe uma linha.','Limpe duas ou mais de uma vez.','Limpe seis linhas no mesmo tabuleiro.'],
 chess:['Mate em um','Resolva a primeira posição.','Resolva a segunda posição.','Resolva o último mate.']
}
const kind=g=>!g.cloud?Object.hasOwn(games,g.id)?g.id:null:/block[ _-]*panic/i.test(g.name)?'block':/xadrez/i.test(g.name)?'chess':null;
const signal="function pgStar8(n){parent.postMessage({type:'pg-skill8',skill:['one','two','three'][n]},'*')}";
function prepare(source,g,theme){
 const k=kind(g);if(!k||theme==='normal')throw Error('Modo indisponível.');
 function patch(a,b){if(!source.includes(a))throw Error('Esta versão do jogo não é compatível com o desafio. Use a partida normal ou o desafio de memória.');source=source.replace(a,()=>b)}
 const intro=signal+";const pgSeason8="+JSON.stringify(theme)+";";
 if(k==='bong'){
  patch('function reset(demo=isDemo()){',intro+'let pgReturns8=0;function reset(demo=isDemo()){if(!demo)pgReturns8=0;')
  patch('function bounce(i,p,side,face,ph,r,demo){', 'function bounce(i,p,side,face,ph,r,demo){if(!demo&&i===0&&!net.active&&++pgReturns8===3)pgStar8(1);')
  patch('function awardPoint(winner,demo){score[winner]++;',"function awardPoint(winner,demo){score[winner]++;if(!demo&&!net.active&&winner===0){if(score[0]===1)pgStar8(0);if(score[0]===3)pgStar8(2)}")
  patch('if(score[winner]>=7)','if(score[winner]>=3)')
  patch("$('loading').hidden=true;busy=false},240)},1350);", "$('loading').hidden=true;busy=false;variant=pgSeason8==='verao'?'super':'classic';opts.difficulty=0;setScreen('play');reset(false)},240)},350);")
 }else if(k==='damas'){
  patch('function initial(){',intro+String.raw`
let pgIndex8=0;
const pgBoards8=[[42,35],[56,49,35],[62,53,35,17]];
function pgSetup8(){
 const data=pgBoards8[pgIndex8],b=Array(64).fill('.');
 data.forEach((n,i)=>b[n]=i?'p':'P');
 start('local');game.h=[{b:b.join(''),t:1,half:0}];game.challenge=true;refresh();
 $('modeTitle').textContent='SALTO '+(pgIndex8+1)+' / 3';
 $('undo').hidden=true
}
function initial(){`)
  patch("function commit(m){","function commit(m){if(game?.challenge){if(st().done||m.caps.length!==pgIndex8+1)return;append(m,false);pgStar8(pgIndex8);finish(1,'CAPTURA CERTA');if(pgIndex8<2){pgIndex8++;setTimeout(pgSetup8,850)}else $('result').textContent='TRILHA COMPLETA!';return}")
  patch('requestAnimationFrame(frame);\n</script>', 'requestAnimationFrame(frame);pgSetup8();\n</script>')
 }else if(k==='golf-on-hole'){
  patch('function startSolo(mode,indices){',intro+'function startSolo(mode,indices){')
  patch('round.records.push(r);saveHole(r);',"round.records.push(r);saveHole(r);if(round.mode==='precision'&&round.indices.length===3&&!r.failed){pgStar8(0);if(r.strokes<=r.par)pgStar8(1);if(round.records.length===3&&round.records.every(a=>!a.failed&&a.strokes<=a.par+1))pgStar8(2)}")
  patch("refreshSettings();refreshSummary();show('menu');","refreshSettings();refreshSummary();startSolo('precision',pgSeason8==='natal'?[0,1,2]:pgSeason8==='ano'?[1,3,4]:[0,2,4]);")
 }else if(k==='block'){
  patch('function start(){game={',intro+'function start(){game={')
  patch("fillQueue(game);musicClock=0;", "game.mode={...MODES[0],name:'RESGATE',target:6};for(let j=0;j<4;j++){game.board[ROWS-1-j]=Array(COLS).fill('T');game.board[ROWS-1-j][pgSeason8==='verao'?6:4]=null}game.queue=['I','O','T','I'];fillQueue(game);musicClock=0;")
  patch('g.lines+=n;', "g.lines+=n;if(g.lines===n)pgStar8(0);if(n>=2)pgStar8(1);if(g.lines>=6)pgStar8(2);")
  source=source.replaceAll('g.lines/150','g.lines/6').replaceAll('/150','/6')
  patch('render();requestAnimationFrame(tick);\n</script>', 'start();render();requestAnimationFrame(tick);\n</script>')
 }else if(k==='chess'){
  patch('function playMove(move,animate=true,remote=false){',intro+String.raw`
const pgMates8=['7k/5K2/6Q1/8/8/8/8/8 w - - 0 1','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1','7k/6pp/8/8/3Q4/8/8/6K1 w - - 0 1'];
let pgPuzzle8=0,pgWait8=false;
function pgBoard8(){
 pgWait8=false;vsBot=false;duel=false;originTime=0;increment=0;user='w';begin('chess',pgMates8[pgPuzzle8]);notify('Mate em um · '+(pgPuzzle8+1)+'/3 · Brancas')
}
function playMove(move,animate=true,remote=false){
 if(pgWait8)return;
 if(initial===pgMates8[pgPuzzle8]&&!lesson&&!review&&!outcome){
  const trial=new Chess(initial);trial.move(move);
  if(!trial.isCheckmate()){notify('Ainda não é mate. Tente de novo!');selected=null;targets=[];refresh();return}
  pgWait8=true;game.move(move);selected=null;targets=[];refresh(true);pgStar8(pgPuzzle8);
  if(pgPuzzle8<2){pgPuzzle8++;setTimeout(pgBoard8,950)}else notify('Três mates! Desafio completo.');return
 }`)
  patch('syncShelf();restore();','syncShelf();pgBoard8();')
 }
 return source
}
window.Desafios8={games,kind,prepare}
})();
