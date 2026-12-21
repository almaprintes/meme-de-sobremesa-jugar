import './apariencia.mjs?v=2';
import {cover,handoff,finale} from './presentacion.mjs?v=1';
import {create,player,room,begin,move,proceed,GOAL,LIMIT,TURNS} from './reglas.mjs?v=1';
const panel=document.querySelector('#house'), key='sobremesa-casa-v1';
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let g=null,count=3,names=[],view='menu';
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.v===1&&Array.isArray(saved.names)&&saved.names.length>=3)g=saved;}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(g));}catch{}};
const action=(id,label,style='',off=false)=>'<button type="button" class="button '+style+(style.includes('primary')||style.includes('caption')?'':' quiet')+'" data-go="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
const header=(cap,title,body='')=>'<p class="eyebrow">'+cap+'</p><h1 tabindex="-1">'+title+'</h1>'+(body?'<p class="lead">'+body+'</p>':'');
const stats=()=>'<div class="panel stats" aria-label="Estado del equipo"><div><span>Llaves</span><strong>'+g.keys+'/'+GOAL+'</strong></div><div><span>Sustos</span><strong>'+g.fear+'/'+LIMIT+'</strong></div><div><span>Pilas</span><strong>'+g.lamp+'</strong></div></div>';
const turn=()=> 'TURNO '+(g.turn+1)+' DE '+TURNS+' · '+e(room(g)).toUpperCase();
const whispers=[
 'Si un fantasma os pusiera una multa, ¿qué pondría en el papel?',
 '¿Quién del grupo se haría amigo del fantasma y por qué?',
 '¿Qué objeto de vuestra casa sería el peor si empezara a hablar?',
 'Inventad el nombre de la peor película de miedo que veríais juntos.',
 'Si el retrato pudiera cambiar de cara, ¿a quién copiaría?',
 '¿Con qué comida negociaríais con un monstruo que no quiere abrir la puerta?',
 '¿Qué frase diríais para convencer a la casa de que sois del servicio técnico?',
 '¿Qué sonido daría menos miedo si lo hiciera una cuchara?',
 '¿Quién sería capaz de volver a por el postre antes de salir?',
 '¿Qué canción pondríais para que la casa os dejara marchar?'
];
const whisper=()=>'<details class="panel surface whisper"><summary>Susurro de la casa · Opcional</summary><p>'+whispers[g.turn]+'</p></details>';
const choices=[['explorar','Registrar la habitación','Puedes encontrar una llave, una pila… o un susto.','◇'],['atajo','Probar el atajo','Puedes encontrar hasta dos llaves, pero siempre hay susto.','⚡'],['respiro','Tomar aire','Baja un susto. Consume este turno.','○'],['linterna','Usar la linterna','Baja dos sustos. Gasta una pila y el turno.','✦']];
function render(focus=false){
 if(view==='menu'){
 const hasSave=g&&!['won','lost'].includes(g.phase);
 panel.innerHTML=cover({label:'COOPERATIVO',title:'La Casa del',accent:'Susto',copy:'Tres llaves. Diez turnos. Una casa con muy mal sentido del humor.',symbol:'◇',tag:'UN EQUIPO CONTRA LA CASA',meta:'3–8 PERSONAS · UN SOLO MÓVIL',
 actions:(hasSave?action('resume','Continuar partida','primary cover-primary cover-button'):'')+action('setup','Nueva partida',hasSave?'cover-button':'primary cover-primary cover-button')})
 +'<section class="panel surface rules-box"><p class="eyebrow">NUEVO MODO</p><h2>La última llamada</h2><p>El teléfono de la casa vuelve a sonar. Algunas pistas son para todos. Una es solo para ti.</p><div class="actions"><a class="button quiet" href="llamada.html?v=1">Abrir La última llamada</a></div></section>'+'<details class="panel surface rules-box"><summary>Cómo se juega</summary><p>Pasad el móvil en orden. En vuestro turno podéis registrar, tomar un atajo, tomar aire o usar la linterna. Podéis abrir el «Susurro de la casa» tras cada jugada si os apetece una pregunta. Ganáis juntos con tres llaves antes de llegar a cinco sustos o de gastar los diez turnos. Si una jugada os da la tercera llave y el quinto susto a la vez, gana la casa.</p></details>';}

 else if(view==='setup')panel.innerHTML='<section class="turn-panel">'+header('NUEVA PARTIDA','¿Quién entra?','Poned los nombres en el orden en que os pasaréis el móvil.')+'<form class="panel surface"><div class="name-grid">'+Array.from({length:count},(_,i)=>'<label>Jugador '+(i+1)+'<input autocomplete="off" name="p'+i+'" maxlength="22" required value="'+e(names[i]??'')+'"></label>').join('')+'</div><div class="actions">'+action('add','+ Añadir','',count>=8)+action('remove','Quitar último','',count<=3)+'</div><p class="error" role="status" hidden></p><button class="button primary wide">Entrar en la casa</button></form>'+action('menu','Volver')+'</section>';
 else if(g.phase==='handoff')panel.innerHTML=handoff({label:turn(),name:e(player(g)),help:'Todo el equipo comparte llaves, sustos y pilas.',button:action('begin','Es mi turno','primary wide')})+stats();
 else if(g.phase==='choose')panel.innerHTML='<section class="turn-panel">'+header(turn(),'Te toca, <em>'+e(player(g))+'</em>','Elige qué hacer en esta habitación.')+stats()+'<div class="choices">'+choices.map(([id,label,sub,icon])=>action(id,'<b aria-hidden="true">'+icon+'</b><span><strong>'+label+'</strong><small>'+sub+'</small></span><i aria-hidden="true">›</i>','choice caption',id==='respiro'&&!g.fear||id==='linterna'&&(!g.lamp||!g.fear))).join('')+'</div></section>';
 else if(g.phase==='reveal')panel.innerHTML='<section class="turn-panel">'+header(turn(),e(g.last.title),e(g.last.note))+'<div class="event-seal" aria-hidden="true">'+(g.last.key?'◇':g.last.fear>0?'!':'✦')+'</div>'+stats()+whisper()+action('proceed',g.fear>=LIMIT||g.keys>=GOAL||g.turn+1>=TURNS?'Ver resultado':'Pasar el móvil','primary wide')+'</section>';
 else {const win=g.phase==='won';panel.innerHTML='<div class="victory-page">'+finale({title:win?'¡Habéis escapado!':'La casa gana',copy:win?'Tres llaves y todos juntos al otro lado de la puerta.':g.fear>=LIMIT?'Cinco sustos han sido demasiados. La casa se queda con las llaves.':'Se agotaron los diez turnos. La casa ha cerrado por hoy.',win})+stats()+'<div class="actions">'+action('replay','Revancha','primary')+action('setup','Cambiar jugadores')+'</div></div>';}

 if(focus){window.scrollTo(0,0);panel.querySelector('h1')?.focus({preventScroll:true});}
}
function stash(){const f=panel.querySelector('form'); if(f){const data=new FormData(f);names=Array.from({length:count},(_,i)=>String(data.get('p'+i)??''));}}
panel.addEventListener('submit',ev=>{ev.preventDefault();stash();try{const fresh=create(names);if(g&&!['won','lost'].includes(g.phase)&&!confirm('¿Sustituir la partida en curso?'))return;g=fresh;view='play';save();render(true);}catch(err){const el=panel.querySelector('.error');el.hidden=false;el.textContent=err.message;}});
panel.addEventListener('click',ev=>{
 const id=ev.target.closest('button')?.dataset.go;if(!id)return;
 if(id==='add'||id==='remove'){stash();count=Math.max(3,Math.min(8,count+(id==='add'?1:-1)));names.length=count;render();return;}
 if(id==='menu')view='menu';
 else if(id==='setup'){view='setup'; if(g){names=[...g.names];count=names.length;}}
 else if(id==='resume')view='play';
 else if(id==='replay'){g=create(g.names);view='play';}
 else if(id==='begin'){if(!begin(g))return;}
 else if(id==='proceed'){if(!proceed(g))return;}
 else if(!move(g,id))return;
 save();render(true);
});
render();
