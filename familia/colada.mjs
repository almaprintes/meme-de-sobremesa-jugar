import './apariencia.mjs?v=1';
import {cover,handoff,finale} from './presentacion.mjs?v=1';
import { cards, allowed, ROUNDS, newGame, vote, next, scores, restore, levels, isLevel, defaultLevel } from './colada-reglas.mjs?v=2';
const STORE='sobremesa-colada-v2';
const root=document.querySelector('#colada');
let saved={};
try { saved=JSON.parse(localStorage.getItem(STORE)||localStorage.getItem('sobremesa-colada-v1')||'{}')||{}; } catch {}
let game=restore(saved.game);
const used=Object.fromEntries(Object.keys(levels).map(key=>[key,Array.isArray(saved.usedByLevel?.[key])?saved.usedByLevel[key]:(Array.isArray(saved.used)?saved.used:[])]));
let level=isLevel(saved.level)?saved.level:defaultLevel;
let playerCount=game?.count || (allowed.includes(saved.count)?saved.count:4);
let screen='home';
const marks=['A','B','C','D'];
const button=(label,action,primary=false)=>`<button class="button ${primary?'primary':'quiet'}" data-action="${action}">${label}</button>`;
function write(){
  try {localStorage.setItem(STORE,JSON.stringify({game,level,usedByLevel:used,count:playerCount}));} catch {}
}
function menu(){
 return cover({label:'SOLO UNA ES VERDAD',title:'La Definición',accent:'Colada',copy:'El diccionario es más raro de lo que parece.',symbol:'Aa',tag:'UNA PALABRA, VARIAS PISTAS',meta:'2–8 PERSONAS · SIN ESCRIBIR'})+`
 <section class="panel surface lex-setup"><fieldset><legend>¿Cuántos jugáis?</legend>
 <div class="lex-count">${allowed.map(n=>`<button class="theme-choice" style="--swatch-rgb: var(--button-rgb)" data-count="${n}" aria-pressed="${n===playerCount}">${n}</button>`).join('')}</div>
 </fieldset>
 <fieldset class="lex-difficulty"><legend>¿Qué nivel jugáis?</legend>
 <div class="lex-levels">${Object.entries(levels).map(([key,l])=>`<button class="theme-choice" style="--swatch-rgb: var(--card-rgb)" data-level="${key}" aria-pressed="${key===level}"><strong>${l.label}</strong><b>${l.age}</b><small>${l.detail}</small></button>`).join('')}</div>
 <p class="lex-age">Edades orientativas. Si hay peques en la mesa, podéis jugar todos en su nivel.</p>
 </fieldset><div class="actions">${game&&game.phase!=='finish'?button('Continuar partida','resume',true):''}${button('Nueva partida','start',!game||game.phase==='finish')}</div></section>
 <details class="panel surface"><summary>Cómo jugar</summary><p>En cada ronda sale una palabra y varias definiciones. Pasa el móvil: cada persona elige en secreto. Cuando todos votan, el juego revela la correcta. Cada acierto vale un punto.</p><p>Seis rondas, sin escribir. Peques tiene tres respuestas por palabra; los otros niveles, cuatro. Al revelar puedes consultar el diccionario.</p></details>`;
}
const heading=(suffix='')=>`<p class="eyebrow"><span></span> RONDA ${game.round+1} DE ${ROUNDS}${suffix}</p>`;
function play(){
 const b=game.ballot[game.round];
 const card=cards.find(c=>c.id===b.id);
 if(game.phase==='handoff')return handoff({label:'RONDA '+(game.round+1)+' DE '+ROUNDS,name:'Jugador '+(game.turn+1),help:b.votes.every(v=>v===null)?'Vota en secreto cuando tengas el móvil.':'El voto anterior ya está guardado en secreto.',button:button('Ya tengo el móvil','ready',true)});
 if(game.phase==='vote')return `<section class="lex-round">${heading(` · JUGADOR ${game.turn+1}`)}<h1 tabindex="-1" class="lex-word">${card.word}</h1><p class="lex-copy">¿Cuál es la definición verdadera?</p><div class="lex-options">${b.order.map((v,i)=>`<button class="lex-option caption" data-vote="${i}"><span class="card-code" aria-hidden="true">${marks[i]}</span><span class="caption-label">${card.options[v]}</span></button>`).join('')}</div></section>`;
 if(game.phase==='reveal'){
  const correct=b.votes.flatMap((v,i)=>v===0?['Jugador '+(i+1)]:[]);
  return `<section class="lex-round">${heading(' · LA REVELACIÓN')}<h1 tabindex="-1" class="lex-word">${card.word}</h1>
  <div class="quote family-quote lex-reveal"><p class="eyebrow">✓ LA VERDADERA · ${marks[b.order.indexOf(0)]}</p><p class="lex-answer">${card.options[0]}</p><a class="lex-source" href="${card.url}" target="_blank" rel="noopener noreferrer">Ver entrada en el diccionario (RAE y ASALE) ↗</a></div>
  <p class="lex-copy">${correct.length?'<strong>+1 punto:</strong> '+correct.join(', '):'Esta vez no ha acertado nadie.'}</p>
  <div class="actions">${button(game.round===ROUNDS-1?'Ver clasificación':'Siguiente palabra','next',true)}</div></section>`;
 }
 const rows=scores(game);
 const winners=rows.filter(x=>x.score===rows[0].score);
 return `<div class="victory-page">${finale({title:winners.length>1?'Empate':'Jugador '+winners[0].number+' gana',copy:rows[0].score+' / '+ROUNDS+' aciertos',win:rows[0].score>0})}
 <button class="button full victory-rematch" data-action="start">Revancha</button><section class="victory-board"><h2>Clasificación final</h2>
 <ol class="victory-ranks lex-score">${rows.map((x)=>`<li class="${x.score===rows[0].score?'victory-lead':''}"><span class="rank-medal">${rows.findIndex(y=>y.score===x.score)+1}</span><span class="rank-name">Jugador ${x.number}</span><b>${x.score} / ${ROUNDS}</b></li>`).join('')}</ol></section>
 <div class="actions">${button('Volver al menú','menu')}</div></div>`;
}
function draw(focus=false){
 root.innerHTML=screen==='home'?menu():play();
 if(focus){window.scrollTo(0,0);root.querySelector('h1')?.focus({preventScroll:true});}
}
root.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(!el)return;
 if(el.hasAttribute('data-count')){
  playerCount=Number(el.dataset.count);write();
  for(const b of root.querySelectorAll('[data-count]'))b.setAttribute('aria-pressed',String(b===el));
  return;
 }
 if(el.hasAttribute('data-level')){
  if(!isLevel(el.dataset.level))return;
  level=el.dataset.level;write();
  for(const b of root.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b===el));
  return;
 }
 if(el.hasAttribute('data-vote')){
  if(screen==='game'&&game&&vote(game,game.ballot[game.round].order[Number(el.dataset.vote)])){write();draw(true);}
  return;
 }
 switch(el.dataset.action){
  case 'start':
   if(game&&game.phase!=='finish'&&!window.confirm('¿Empezar una partida nueva? Se perderá la partida en curso.'))return;
   if(screen==='game'&&game?.phase==='finish'){
    playerCount=game.count;
    if(isLevel(game.level))level=game.level;
   }
   game=newGame(playerCount,used[level],Math.random,level);
   used[level]=game.used;screen='game';break;
  case 'resume': if(!game)return;screen='game';break;
  case 'ready': if(game?.phase!=='handoff')return;game.phase='vote';break;
  case 'next': if(!game||!next(game))return;break;
  case 'menu': screen='home';break;
  default: return;
 }
 write();draw(true);
});
draw();
