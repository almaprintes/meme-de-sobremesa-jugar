import {images,captions,captionCodes,packOptions} from './deck.mjs';
import {create,deal,submit,award,advance,restore,roundPicture,judgeFor,finalCards} from './game.mjs';
const screen=document.querySelector('#screen'),quit=document.querySelector('#quit'),key='sobremesa-v1';
let g=null, selected=null, setup=['','',''], total=5, pack=packOptions[0].id;
try{g=restore(JSON.parse(localStorage.getItem(key)))}catch{}
const esc=(x)=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const button=(label,action,style='full')=>'<button type="button" class="'+style+'" data-do="'+action+'">'+label+'</button>';
const picture=()=>{
 const [icon,label,color,photo]=(g.images??images)[roundPicture(g)];
 return '<div class="picture '+color+(photo?' photo':'')+'">'+(photo?'<img src="'+esc(photo)+'" alt="'+esc(label)+'">':'<span class="emoji" aria-hidden="true">'+icon+'</span><strong>'+esc(label)+'</strong>')+'</div>';
};
const phrase=(id)=>esc((g.captions??captions)[id]);
const codesByText=new Map(captions.map((text,i)=>[text,captionCodes[i]]));
const codeFor=(id)=>g.captionCodes?.[id]??codesByText.get((g.captions??captions)[id]);
const codeBadge=(id)=>{const code=codeFor(id);return code?'<span class="card-code">#'+esc(code)+'</span>':''};
const lookupBox='<details class="panel lookup"><summary>Buscar frase por código</summary><label class="field">Código de cuatro dígitos<input type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="0001" autocomplete="off" id="phrase-code-lookup"></label><p class="tip" id="phrase-lookup-result" aria-live="polite"></p></details>';
const head=(tag,title,sub='')=>'<p class="kicker">'+tag+'</p><h1 tabindex="-1">'+title+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'');
const roundOptions=()=>[3,5,8].filter(n=>n<=(packOptions.find(o=>o.id===pack)?.count??0));
function roundMenu(){
 const options=roundOptions();
 if(options.length&&!options.includes(total))total=options.at(-1);
 return options.map(n=>'<option value="'+n+'" '+(n===total?'selected':'')+'>'+n+' rondas</option>').join('');
}
const round=()=> 'Ronda '+(g.round+1)+' de '+g.total;
const standings=()=>'<div class="panel">'+g.names.map((n,i)=>[n,g.points[i]]).sort((a,b)=>b[1]-a[1]).map(([n,p])=>'<div class="row score"><span>'+esc(n)+'</span><b>'+p+' '+(p===1?'punto':'puntos')+'</b></div>').join('')+'</div>';
function save(){try{g?localStorage.setItem(key,JSON.stringify(g)):localStorage.removeItem(key)}catch{}}
function render(focus=false){
 quit.hidden=!g||g.phase==='end';
 if(!g){
 screen.innerHTML='<div class="hero"><span class="emoji" aria-hidden="true">🐸 🍿 🐱</span></div>'+head('Juego de sobremesa','¿Quién le pone el mejor pie de foto?','Elegid la frase que mejor quede con la imagen. Se juega por turnos y en cada ronda cambia quien elige la ganadora.')+'<form class="stack panel" id="setup"><div class="row"><h2>¿Quién juega?</h2><span class="tip">3 a 8 personas</span></div><div class="names">'+setup.map((n,i)=>'<label class="field">Jugador '+(i+1)+'<input autocomplete="off" maxlength="24" name="p'+i+'" value="'+esc(n)+'" placeholder="Nombre"></label>').join('')+'</div><div class="row">'+(setup.length<8?button('+ Añadir','add','quiet'):'')+(setup.length>3?button('Quitar último','remove','quiet'):'')+'</div><label class="field">Mazo<select name="pack">'+packOptions.map(o=>'<option value="'+esc(o.id)+'" '+(o.id===pack?'selected':'')+'>'+esc(o.label)+' · '+o.count+' cartas</option>').join('')+'</select></label><label class="field">Duración<select name="total">'+roundMenu()+'</select></label><p class="error" role="status" id="error" hidden></p><button>Empezar partida</button></form>'+lookupBox;
 }
 else if(g.phase==='intro')screen.innerHTML=head(round(),'La foto de la ronda','Juez: <strong>'+esc(g.names[judgeFor(g)])+'</strong>. '+(g.round===0?'El resto recibe cuatro frases y elige una.':'El resto conserva las frases que no jugó. Los turnos se sortean de nuevo.'))+picture()+'<div class="actions">'+button('Repartir cartas','deal')+'</div>';
 else if(g.phase==='pass'||g.phase==='judgePass'){
 const voter=g.phase==='judgePass';const p=voter?g.judge:g.turns[g.turn];
 screen.innerHTML='<div class="panel pass"><span class="emoji" aria-hidden="true">'+(voter?'🏆':'🤫')+'</span>'+head(round(),esc(g.names[p]),voter?'Te toca juzgar. Las frases salen mezcladas y sin nombres.':'Pásale el móvil. Las cartas se verán solo al tocar el botón.')+button(voter?'Ver frases finalistas':'Ver mis cartas',voter?'vote':'pick')+'</div>';
 }
 else if(g.phase==='pick'||g.phase==='vote'){
 const isVote=g.phase==='vote';const ids=isVote?finalCards(g):g.hands[g.turns[g.turn]];
 screen.innerHTML='<div class="stack">'+head(round(),isVote?'Elige la ganadora':'Elige tu frase')+picture()+'<div class="stack" aria-label="Frases">'+ids.map(id=>'<button type="button" class="caption" data-id="'+id+'" aria-pressed="false"><span class="caption-label">'+phrase(id)+'</span>'+codeBadge(id)+'</button>').join('')+'</div><button class="full" id="confirm" data-do="'+(isVote?'award':'submit')+'" disabled>'+ (isVote?'Dar el punto':'Entregar mi carta')+'</button></div>';
 }
 else if(g.phase==='result'){
 screen.innerHTML='<div class="stack">'+head(round()+' · resultado',esc(g.names[g.winner.p])+' suma un punto')+picture()+'<p class="quote">'+phrase(g.winner.id)+codeBadge(g.winner.id)+'</p><h2>Marcador</h2>'+standings()+button(g.round+1===g.total?'Ver resultado final':'Siguiente ronda','advance')+'</div>';
 }
 else {
 const max=Math.max(...g.points), winners=g.names.filter((_,i)=>g.points[i]===max);
 screen.innerHTML='<div class="stack"><div class="hero"><span class="emoji" aria-hidden="true">🏆</span></div>'+head('Fin de la partida',winners.length>1?'¡Empate!':'¡Gana '+esc(winners[0])+'!',winners.length>1?esc(winners.join(', '))+' comparten el primer puesto.':'La mesa ya pide revancha.')+standings()+button('Revancha','replay')+button('Cambiar jugadores','new','quiet full')+'</div>';
 }
 if(focus){window.scrollTo(0,0);(screen.querySelector('h1'))?.focus({preventScroll:true})}
}
function read(form){const data=new FormData(form);setup=setup.map((_,i)=>String(data.get('p'+i)??'').trim());total=Number(data.get('total'));pack=String(data.get('pack')??pack)}
screen.addEventListener('submit',e=>{
 e.preventDefault();read(e.target);
 try{g=create(setup.filter(Boolean),total,Math.random,pack);save();render(true)}
 catch(err){const elem=screen.querySelector('#error');elem.hidden=false;elem.textContent=err.message}
});
screen.addEventListener('input',e=>{
 if(e.target.id!=='phrase-code-lookup')return;
 const query=e.target.value.replace(/[^0-9]/g,'').slice(0,4);
 if(e.target.value!==query)e.target.value=query;
 const pos=query.length===4?captionCodes.indexOf(query):-1;
 screen.querySelector('#phrase-lookup-result').textContent=pos>=0?captions[pos]:query.length===4?'No existe una frase con ese código.':'';
});
screen.addEventListener('change',e=>{
 if(e.target.name!=='pack')return;
 pack=e.target.value;
 const menu=screen.querySelector('[name="total"]');
 total=Number(menu.value);menu.innerHTML=roundMenu();
});
screen.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.id!==undefined){
 selected=Number(b.dataset.id);
 screen.querySelectorAll('[data-id]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 screen.querySelector('#confirm').disabled=false;return;
 }
 switch(b.dataset.do){
 case 'add': case 'remove': read(screen.querySelector('form'));if(b.dataset.do==='add')setup.push('');else setup.pop();render();if(b.dataset.do==='add')screen.querySelector('input:last-child[name="p'+(setup.length-1)+'"]')?.focus();return;
 case 'deal':if(!deal(g))return;break;
 case 'pick':g.phase='pick';break;
 case 'vote':g.phase='vote';break;
 case 'submit':if(!submit(g,selected))return;break;
 case 'award':if(!award(g,selected))return;break;
 case 'advance':advance(g);break;
 case 'replay':g=create(g.names,g.total,Math.random,g.pack??'clasico');break;
 case 'new':setup=[...g.names];total=g.total;pack=g.pack??pack;g=null;break;
 default:return;
 }
 selected=null;save();render(true);
});
quit.addEventListener('click',()=>{if(confirm('¿Salir de la partida? Se perderá el marcador.')){setup=[...g.names];total=g.total;pack=g.pack??pack;g=null;selected=null;save();render(true)}});
render();
