import {images,captions,captionCodes,packOptions} from './deck.mjs?v=10';
import {create,deal,submit,award,advance,finish,restore,roundPicture,judgeFor,finalCards} from './game.mjs?v=10';
const screen=document.querySelector('#screen'),quit=document.querySelector('#quit'),key='sobremesa-v1';
let g=null, selected=null, setup=['','',''], pack=packOptions[0].id, view='menu', celebrateNextEnd=false;
try{g=restore(JSON.parse(localStorage.getItem(key)))}catch{}
const appearanceKey='sobremesa-apariencia-v1';
const palettes={
 violeta:{label:'Violeta',rgb:'190,115,255'},
 azul:{label:'Azul eléctrico',rgb:'63,201,255'},
 verde:{label:'Verde lima',rgb:'177,231,83'},
 rojo:{label:'Rojo coral',rgb:'255,99,124'},
 dorado:{label:'Dorado',rgb:'255,196,105'}
};
const defaultAppearance={buttons:'violeta',cards:'azul'};
let appearance={...defaultAppearance};
try{
 const stored=JSON.parse(localStorage.getItem(appearanceKey));
 for(const k of Object.keys(defaultAppearance))if(Object.hasOwn(palettes,stored?.[k]))appearance[k]=stored[k];
}catch{}
function paintAppearance(){
 const root=document.documentElement;
 root.style.setProperty('--button-rgb',palettes[appearance.buttons].rgb);
 root.style.setProperty('--card-rgb',palettes[appearance.cards].rgb);
}
function setAppearance(group,color){
 if(!Object.hasOwn(defaultAppearance,group)||!Object.hasOwn(palettes,color))return;
 appearance[group]=color;paintAppearance();
 try{localStorage.setItem(appearanceKey,JSON.stringify(appearance))}catch{}
 screen.querySelectorAll('[data-theme-group]').forEach(b=>b.setAttribute('aria-pressed',String(appearance[b.dataset.themeGroup]===b.dataset.themeColor)));
}
paintAppearance();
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
const round=()=> 'Ronda '+(g.round+1);
const standings=()=>'<div class="panel">'+g.names.map((n,i)=>[n,g.points[i]]).sort((a,b)=>b[1]-a[1]).map(([n,p])=>'<div class="row score"><span>'+esc(n)+'</span><b>'+p+' '+(p===1?'punto':'puntos')+'</b></div>').join('')+'</div>';
function save(){try{g?localStorage.setItem(key,JSON.stringify(g)):localStorage.removeItem(key)}catch{}}
const backToMenu=()=>button('‹ Menú principal','menu','quiet menu-back');
function cover(){
 const hasSave=g&&g.phase!=='end';
 const primary=hasSave?button('Continuar partida','continue','cover-button cover-primary'):button('Nueva partida','setup','cover-button cover-primary');
 return '<div class="cover"><div class="cover-inner"><p class="cover-eyebrow"><span aria-hidden="true"></span> EL JUEGO DE LA MESA</p><h1 tabindex="-1">Cuál es el <span>Meme</span></h1><p class="cover-copy">Una foto imposible. La frase perfecta. Y un juez al que hay que hacer reír.</p><div class="cover-art" aria-hidden="true"><div class="cover-card cover-card-left"><img src="./fotos/absurdo/ganso-con-gafas.jpg" alt=""></div><div class="cover-card cover-card-right"><img src="./fotos/canaria/lagarto-del-banquete.jpg" alt=""></div><div class="cover-card cover-card-front"><img src="./fotos/absurdo/mapache-de-gala.jpg" alt=""><span>EL PIE DE FOTO LO PONES TÚ</span></div></div><div class="cover-actions">'+primary+(hasSave?button('Nueva partida','setup','cover-button quiet'):'')+button('Cómo jugar','help','cover-button quiet')+button('Ajustes','settings','cover-button quiet')+(g?.phase==='end'?button('Ver último marcador','continue','cover-button quiet'):'')+'</div><p class="cover-meta">3–8 PERSONAS <span aria-hidden="true">·</span> UN SOLO MÓVIL</p></div></div>';
}
function rules(){
 return backToMenu()+head('Reglas','Cómo jugar','No hace falta instalar nada. Solo pasarse el móvil.')+'<ol class="menu-rules"><li><strong>Mirad la foto.</strong> Cada ronda tiene un meme nuevo y una persona distinta hace de juez.</li><li><strong>Elegid una frase.</strong> Cuando veáis vuestro nombre, coged el móvil y jugad una carta sin enseñarla.</li><li><strong>El juez da el punto.</strong> Las frases se muestran mezcladas y sin autor. La más graciosa gana.</li></ol><p class="sub">Las cartas que no jugaste se quedan en tu mano y repones la que usaste. La partida dura lo que decidáis.</p>'+button('Volver al menú','menu');
}

function themeChoices(group,title){
 return '<fieldset class="theme-group"><legend>'+title+'</legend><div class="theme-options">'+Object.entries(palettes).map(([id,{label,rgb}])=>
  '<button type="button" class="theme-choice" data-theme-group="'+group+'" data-theme-color="'+id+'" aria-pressed="'+(appearance[group]===id)+'" style="--swatch-rgb:'+rgb+'"><span class="theme-dot" aria-hidden="true"></span>'+label+'</button>').join('')+'</div></fieldset>';
}
function settings(){
 return backToMenu()+head('Configuración','Ajustes de color','Elige por separado la luz de los botones y la de las cartas.')+
 '<div class="panel theme-panel">'+themeChoices('buttons','Botones')+themeChoices('cards','Cartas')+'</div>'+
 '<div class="theme-preview"><h2>Vista previa</h2><span class="glass-demo-button">Botón de ejemplo</span><p class="quote glass-demo-card"><span>Cuando dices «una más» y ya son las dos.</span><span class="card-code">#0012</span></p></div>'+
 '<p class="tip">Los colores se guardan en este navegador.</p>';
}

const trophy='<svg class="victory-trophy" viewBox="0 0 96 88" aria-hidden="true" focusable="false"><defs><linearGradient id="trophy-metal" x2="1" y2="0"><stop stop-color="#aa6925"/><stop offset=".36" stop-color="#ffe4a0"/><stop offset=".58" stop-color="#fff5c8"/><stop offset="1" stop-color="#cc8730"/></linearGradient></defs><path d="M25 14H12v9c0 11 8 18 21 18m38-27h13v9c0 11-8 18-21 18" fill="none" stroke="#f6c45f" stroke-width="5"/><path d="M23 8h50v14c0 14-9 24-21 27v15h10l4 5v6H30v-6l4-5h10V49c-12-3-21-13-21-27z" fill="url(#trophy-metal)" stroke="#ffedac" stroke-width="1.5"/><path d="M48 14l3.5 8 8.5 1-6.5 5.5 2 8.5-7.5-4.5-7.5 4.5 2-8.5L36 23l8.5-1z" fill="#a96328"/><path d="M31 80h34M28 75h40" stroke="#e9b85b" stroke-width="2.5" stroke-linecap="round"/></svg>';
function podium(){
 const sorted=g.names.map((name,i)=>({name,points:g.points[i],i})).sort((a,b)=>b.points-a.points||a.i-b.i);
 let rank=0;
 return '<ol class="victory-ranks">'+sorted.map(({name,points},i)=>{
  if(!i||points!==sorted[i-1].points)rank=i+1;
  return '<li'+(rank===1&&points>0?' class="victory-lead"':'')+'><span class="rank-medal"><span class="rank-sr">Puesto </span>'+rank+'</span><span class="rank-name">'+esc(name)+'</span><b>'+points+' '+(points===1?'punto':'puntos')+'</b></li>';
 }).join('')+'</ol>';
}
const confetti=()=>'<div class="victory-confetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>
 '<i style="--x:'+((i*37+7)%100)+'%;--delay:'+((i*17)%64*10)+'ms;--sway:'+(((i*19)%45)-22)+'px;--spin:'+(i%2===0?1:-1)*370+'deg;--hue:'+([43,330,186,258,65][i%5])+'"></i>').join('')+'</div>';
function finale(celebrate){
 const max=Math.max(...g.points), winners=g.names.filter((_,i)=>g.points[i]===max);
 const count=g.points.reduce((a,b)=>a+b,0);
 const caption=max===0?'Sin rondas puntuadas':winners.length>1?'¡Empate en cabeza!':'¡Gana '+esc(winners[0])+'!';
 const tied=max>0&&winners.length>1?'<p class="victory-tie">'+esc(winners.join(' · '))+'</p>':'';
 const rounds=count+' '+(count===1?'ronda puntuada':'rondas puntuadas');
 const pts=max+' '+(max===1?'punto':'puntos')+(winners.length>1?' cada uno':'');
 return '<div class="victory-page"><section class="victory-stage'+(!max?' victory-quiet':'')+'" aria-labelledby="final-title">'+(max?trophy:'')+'<p class="victory-kicker">'+(max?'✦ FINAL DE PARTIDA ✦':'FIN DE LA PARTIDA')+'</p><h1 id="final-title" tabindex="-1">'+caption+'</h1>'+tied+'<p class="victory-stats">'+(max?'<b>'+pts+'</b>':'')+'<span>'+rounds+'</span></p>'+(celebrate&&max?confetti():'')+'</section>'+button('Revancha','replay','victory-rematch full')+'<section class="victory-board" aria-labelledby="final-ranks"><h2 id="final-ranks">Clasificación final</h2>'+podium()+'</section><div class="victory-secondary">'+button('Cambiar jugadores','setup','quiet full')+button('Menú principal','menu','quiet full')+'</div></div>';
}
function render(focus=false){
 screen.dataset.view=view;
 quit.hidden=view!=='game'||!g||g.phase==='end';
 if(view==='menu')screen.innerHTML=cover();
 else if(view==='help')screen.innerHTML=rules();
 else if(view==='settings')screen.innerHTML=settings();
 else if(view==='setup'){
 screen.innerHTML=backToMenu()+head('Nueva partida','Preparad la mesa','Poned vuestros nombres y elegid un mazo.')+'<form class="stack panel" id="setup"><div class="row"><h2>¿Quién juega?</h2><span class="tip">3 a 8 personas</span></div><div class="names">'+setup.map((n,i)=>'<label class="field">Jugador '+(i+1)+'<input autocomplete="off" maxlength="24" name="p'+i+'" value="'+esc(n)+'" placeholder="Nombre"></label>').join('')+'</div><div class="row">'+(setup.length<8?button('+ Añadir','add','quiet'):'')+(setup.length>3?button('Quitar último','remove','quiet'):'')+'</div><label class="field">Mazo<select name="pack">'+packOptions.map(o=>'<option value="'+esc(o.id)+'" '+(o.id===pack?'selected':'')+'>'+esc(o.label)+' · '+o.count+' cartas</option>').join('')+'</select></label><p class="tip">Sin límite de rondas. Podéis terminar cuando queráis.</p><p class="error" role="status" id="error" hidden></p><button>Empezar partida</button></form>'+lookupBox;
 }
 else if(g.phase==='intro')screen.innerHTML=head(round(),'La foto de la ronda','Juez: <strong>'+esc(g.names[judgeFor(g)])+'</strong>. '+(g.round===0?'El resto recibe cuatro frases y elige una.':'Conserváis vuestras frases y reponéis la que jugasteis. Los turnos se sortean de nuevo.'))+picture()+'<div class="actions">'+button('Repartir cartas','deal')+'</div>';
 else if(g.phase==='pass'||g.phase==='judgePass'){
 const voter=g.phase==='judgePass';const p=voter?g.judge:g.turns[g.turn];
 screen.innerHTML='<div class="panel pass handoff'+(voter?' handoff-judge':'')+'"><p class="kicker">'+round()+' · '+(voter?'Turno del juez':'Cambio de turno')+'</p><span class="handoff-icon" aria-hidden="true">📲</span><h1 tabindex="-1">Pásale el móvil a <strong class="handoff-name">'+esc(g.names[p])+'</strong></h1><p class="handoff-help">'+(voter?'Cuando tengas el móvil, abre las finalistas. Salen sin nombres.':'Cuando tengas el móvil, abre tus cartas. Nadie más debe verlas.')+'</p>'+button(voter?'Ver frases finalistas':'Ver mis cartas',voter?'vote':'pick')+'</div>';
 }
 else if(g.phase==='pick'||g.phase==='vote'){
 const isVote=g.phase==='vote';const ids=isVote?finalCards(g):g.hands[g.turns[g.turn]];
 screen.innerHTML='<div class="stack">'+head(round(),isVote?'Elige la ganadora':'Elige tu frase',isVote?'':'Turno de <strong>'+esc(g.names[g.turns[g.turn]])+'</strong>')+picture()+'<div class="stack" aria-label="Frases">'+ids.map(id=>'<button type="button" class="caption" data-id="'+id+'" aria-pressed="false"><span class="caption-label">'+phrase(id)+'</span>'+codeBadge(id)+'</button>').join('')+'</div><button class="full" id="confirm" data-do="'+(isVote?'award':'submit')+'" disabled>'+ (isVote?'Dar el punto':'Entregar mi carta')+'</button></div>';
 }
 else if(g.phase==='result'){
 screen.innerHTML='<div class="stack">'+head(round()+' · resultado',esc(g.names[g.winner.p])+' suma un punto')+picture()+'<p class="quote">'+phrase(g.winner.id)+codeBadge(g.winner.id)+'</p><h2>Marcador</h2>'+standings()+button('Siguiente ronda','advance')+button('Terminar partida','finish','quiet full')+'</div>';
 }
 else {
 screen.innerHTML=finale(celebrateNextEnd);celebrateNextEnd=false;
 }
 if(focus){window.scrollTo(0,0);(screen.querySelector('h1'))?.focus({preventScroll:true})}
}
function read(form){const data=new FormData(form);setup=setup.map((_,i)=>String(data.get('p'+i)??'').trim());pack=String(data.get('pack')??pack)}
screen.addEventListener('submit',e=>{
 e.preventDefault();read(e.target);
 try{
  const fresh=create(setup.filter(Boolean),Math.random,pack);
  if(g&&g.phase!=='end'&&!confirm('¿Empezar una partida nueva? Se sustituirá la partida en curso.'))return;
  g=fresh;view='game';save();render(true);
 }
 catch(err){const elem=screen.querySelector('#error');elem.hidden=false;elem.textContent=err.message}
});
screen.addEventListener('input',e=>{
 if(e.target.id!=='phrase-code-lookup')return;
 const query=e.target.value.replace(/[^0-9]/g,'').slice(0,4);
 if(e.target.value!==query)e.target.value=query;
 const pos=query.length===4?captionCodes.indexOf(query):-1;
 screen.querySelector('#phrase-lookup-result').textContent=pos>=0?captions[pos]:query.length===4?'No existe una frase con ese código.':'';
});
screen.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.themeGroup){setAppearance(b.dataset.themeGroup,b.dataset.themeColor);return;}
 if(b.dataset.id!==undefined){
 selected=Number(b.dataset.id);
 screen.querySelectorAll('[data-id]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 screen.querySelector('#confirm').disabled=false;return;
 }
 switch(b.dataset.do){
 case 'menu':view='menu';break;
 case 'help':view='help';break;
 case 'settings':view='settings';break;
 case 'setup':if(g){setup=[...g.names];pack=packOptions.some(o=>o.id===g.pack)?g.pack:'todos';}view='setup';break;
 case 'continue':if(!g)return;view='game';break;
 case 'add': case 'remove': read(screen.querySelector('form'));if(b.dataset.do==='add')setup.push('');else setup.pop();render();if(b.dataset.do==='add')screen.querySelector('input:last-child[name="p'+(setup.length-1)+'"]')?.focus();return;
 case 'deal':if(!deal(g))return;break;
 case 'pick':g.phase='pick';break;
 case 'vote':g.phase='vote';break;
 case 'submit':if(!submit(g,selected))return;break;
 case 'award':if(!award(g,selected))return;break;
 case 'advance':advance(g);break;
 case 'finish':if(g.phase!=='result'||!finish(g))return;celebrateNextEnd=true;break;
 case 'replay':g=create(g.names,Math.random,g.pack??'todos');break;
 default:return;
 }
 selected=null;save();render(true);
});
quit.addEventListener('click',()=>{
 if(g&&confirm('¿Terminar la partida y ver el marcador final? Se conservan los puntos de las rondas terminadas.')){
  celebrateNextEnd=finish(g);selected=null;save();render(true);
 }
});
render();
