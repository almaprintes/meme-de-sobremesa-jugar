import './apariencia.mjs?v=2';
import {cover,handoff,finale} from './presentacion.mjs?v=1';
import {groups,modes,create,role,vote} from './impostor-reglas.mjs?v=2';
const panel=document.querySelector('#impostor-game'),key='sobremesa-impostorcillo-v2',statsKey='sobremesa-impostorcillo-stats-v2';
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback;}catch{return fallback;}};
let g=read(key,null),stats=read(statsKey,{citizens:0,impostor:0,draw:0}),view='menu',step=0,count=g?.names?.length??3,names=g?.names??[],mode=g?.mode??'Clásico',category='Aleatoria';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{try{localStorage.setItem(key,JSON.stringify(g));localStorage.setItem(statsKey,JSON.stringify(stats));}catch{}};
const action=(id,label,style='',off=false)=>'<button type="button" class="button '+style+(style.includes('primary')||style.includes('caption')?'':' quiet')+'" data-go="'+id+'" '+(off?'disabled':'')+'>'+label+'</button>';
const heading=(cap,title,copy='')=>'<p class="eyebrow">'+cap+'</p><h1 tabindex="-1">'+title+'</h1>'+(copy?'<p class="lead">'+copy+'</p>':'');
const rows=[
 ['El secreto','Todos salvo una persona ven la palabra secreta. Pasa el móvil y mira tu carta sin que nadie más la vea.'],
 ['Una pista por persona','Di algo que tenga relación con la palabra sin nombrarla. El impostor intenta pasar desapercibido.'],
 ['Debatid y votad','Tenéis un tiempo para compartir sospechas. Después, cada persona vota en secreto a otra. Si hay empate, se repite entre las personas empatadas.'],
 ['La revelación','Si el grupo señala al impostor, gana el grupo. Si señala a otra persona, gana el impostor. Si el desempate tampoco decide, la ronda queda empatada.']
];
const option=(x,v)=>'<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>';
const pl=i=>esc(g.names[i]);
const votesText=()=>'<div class="panel surface">'+Object.entries(g.counts).sort((a,b)=>b[1]-a[1]).map(([i,n])=>'<p><b>'+pl(i)+'</b> · '+n+(n===1?' voto':' votos')+'</p>').join('')+'</div>';
function timeLeft(){return g.deadline?Math.max(0,Math.ceil((g.deadline-Date.now())/1000)):g.time;}
function paintClock(){const clock=panel.querySelector('.timer');if(clock&&g){let t=timeLeft();clock.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}}
function render(focus=false){
 if(view==='menu'){
 const hasSave=g&&g.phase!=='result';
 panel.innerHTML=cover({label:'DEDUCCIÓN',title:'El',accent:'Impostorcillo',copy:'Todos menos uno conocen la palabra. Que no se te note.',symbol:'?',tag:'NO DIGAS LA PALABRA',meta:'3–10 PERSONAS · UN SOLO MÓVIL',
 actions:(hasSave?action('resume','Continuar partida','primary cover-primary cover-button'):'')+action('setup','Nueva partida',hasSave?'cover-button':'primary cover-primary cover-button')+action('tutorial','Tutorial','cover-button')+action('stats','Estadísticas','cover-button')});}
 else if(view==='tutorial')panel.innerHTML='<section class="turn-panel">'+heading('TUTORIAL · PASO '+(step+1)+' DE '+rows.length,rows[step][0])+'<div class="panel surface imp-tutorial"><div class="steps" aria-hidden="true">'+rows.map((_,i)=>'<i class="'+(i===step?'current':'')+'"></i>').join('')+'</div><p>'+rows[step][1]+'</p><div class="actions">'+action('prev','Anterior','',step===0)+action(step===rows.length-1?'setup':'next',step===rows.length-1?'Jugar':'Siguiente','primary')+'</div></div>'+action('menu','Menú de Impostorcillo')+'</section>';
 else if(view==='stats')panel.innerHTML='<section class="turn-panel">'+heading('EN ESTE NAVEGADOR','Estadísticas')+'<div class="panel stats"><div><span>Grupo</span><strong>'+stats.citizens+'</strong></div><div><span>Impostor</span><strong>'+stats.impostor+'</strong></div><div><span>Empates</span><strong>'+stats.draw+'</strong></div></div><div class="actions">'+action('menu','Menú de Impostorcillo')+action('clear','Borrar estadísticas')+'</div></section>';
 else if(view==='setup')panel.innerHTML='<section class="turn-panel">'+heading('NUEVA PARTIDA','Preparad la mesa')+'<form class="panel surface"><div class="field-grid"><label>Modo<select name="mode">'+Object.keys(modes).map(x=>option(x,mode)).join('')+'</select></label><label>Categoría<select name="category">'+['Aleatoria',...Object.keys(groups)].map(x=>option(x,category)).join('')+'</select></label><label>Jugadores<select name="count">'+Array.from({length:8},(_,i)=>option(String(3+i),String(count))).join('')+'</select></label></div><p id="mode-note">'+modes[mode].note+'</p><div class="name-grid">'+Array.from({length:count},(_,i)=>'<label>Jugador '+(i+1)+'<input autocomplete="off" name="p'+i+'" maxlength="22" value="'+esc(names[i]??'')+'" placeholder="Jugador '+(i+1)+'"></label>').join('')+'</div><p class="error" role="status" hidden></p><div class="actions"><button class="button primary wide">Repartir roles</button></div></form>'+action('menu','Menú de Impostorcillo')+'</section>';
 else if(g.phase==='rolePass'||g.phase==='votePass')panel.innerHTML=handoff({label:g.phase==='rolePass'?'REPARTO SECRETO':'VOTACIÓN SECRETA',name:pl(g.turn),help:'Que nadie más mire la pantalla.',tone:g.phase==='votePass'?'handoff-judge':'',button:action(g.phase==='rolePass'?'see':'seeVote',g.phase==='rolePass'?'Ver mi carta':'Es mi turno','primary wide')});
 else if(g.phase==='role'){const r=role(g);panel.innerHTML='<section class="turn-panel">'+heading('SOLO TÚ PUEDES VERLA',pl(g.turn))+'<div class="panel surface quote family-quote role-card"><span aria-hidden="true">✦</span><strong>'+esc(r.title)+'</strong><p>'+esc(r.note)+'</p></div>'+action('hide','Ocultar y pasar el móvil','primary wide')+'</section>';}
 else if(g.phase==='debate')panel.innerHTML='<section class="turn-panel">'+heading('PISTAS Y SOSPECHAS','Debatid','Una pista por persona. No digas la palabra.')+'<div class="panel surface"><p class="timer"></p><div class="actions">'+action('clock',g.deadline?'Pausar':'Empezar reloj')+action('reset','Reiniciar')+'</div></div>'+action('voteStart','Iniciar votación','primary wide')+'</section>';
 else if(g.phase==='vote')panel.innerHTML='<section class="turn-panel">'+heading('VOTO '+(g.turn+1)+' DE '+g.names.length,'Vota, <em>'+pl(g.turn)+'</em>','Solo se muestra el recuento al final.')+'<div class="panel surface names-list">'+g.candidates.filter(i=>i!==g.turn).map(i=>action('vote-'+i,pl(i),'caption')).join('')+'</div></section>';
 else if(g.phase==='tie')panel.innerHTML='<section class="turn-panel">'+heading('MISMO NÚMERO DE VOTOS','Desempate','Solo se puede votar a las personas empatadas.')+votesText()+action('tie','Votar otra vez','primary wide')+'</section>';
 else panel.innerHTML='<div class="victory-page">'+finale({label:'REVELACIÓN',title:g.result==='draw'?'La ronda queda empatada':g.result==='citizens'?'¡Gana el grupo!':'¡Gana el impostor!',win:g.result!=='draw'})+'<div class="quote family-quote role-card"><span>La palabra era</span><strong>'+esc(g.word)+'</strong><p>El impostor: <b>'+pl(g.impostor)+'</b></p></div>'+votesText()+'<div class="actions">'+action('again','Jugar otra ronda','primary')+action('menu','Menú de Impostorcillo')+'</div></div>';
 paintClock();
 if(focus){window.scrollTo(0,0);panel.querySelector('h1')?.focus({preventScroll:true});}
}
function stash(){let f=panel.querySelector('form');if(!f)return;const d=new FormData(f);names=Array.from({length:count},(_,i)=>String(d.get('p'+i)??''));mode=String(d.get('mode'));category=String(d.get('category'));}
panel.addEventListener('change',ev=>{if(!['mode','category','count'].includes(ev.target.name))return;stash();if(ev.target.name==='count'){count=Number(ev.target.value);render();panel.querySelector('select[name=count]')?.focus();}else if(ev.target.name==='mode')panel.querySelector('#mode-note').textContent=modes[mode].note;});
panel.addEventListener('submit',ev=>{ev.preventDefault();stash();try{const fresh=create(names.map((n,i)=>n.trim()||'Jugador '+(i+1)),mode,category,Math.random,g?.word);if(g&&g.phase!=='result'&&!confirm('¿Sustituir la partida en curso?'))return;g=fresh;view='play';save();render(true);}catch(err){const el=panel.querySelector('.error');el.hidden=false;el.textContent=err.message;}});
panel.addEventListener('click',ev=>{
 const id=ev.target.closest('button')?.dataset.go;if(!id)return;
 if(id==='menu')view='menu';
 else if(id==='resume'){view='play';if(g.phase==='role')g.phase='rolePass';if(g.phase==='vote')g.phase='votePass';}
 else if(id==='setup')view='setup';
 else if(id==='tutorial'){view='tutorial';step=0;}
 else if(id==='next')step=Math.min(rows.length-1,step+1);
 else if(id==='prev')step=Math.max(0,step-1);
 else if(id==='stats')view='stats';
 else if(id==='clear'){if(!confirm('¿Borrar las estadísticas de este navegador?'))return;stats={citizens:0,impostor:0,draw:0};}
 else if(id==='see'&&g.phase==='rolePass')g.phase='role';
 else if(id==='hide'&&g.phase==='role'){g.turn++;g.phase=g.turn>=g.names.length?'debate':'rolePass';}
 else if(id==='clock'&&g.phase==='debate'){if(g.deadline){g.time=timeLeft();delete g.deadline;}else if(g.time>0)g.deadline=Date.now()+g.time*1000;}
 else if(id==='reset'&&g.phase==='debate'){delete g.deadline;g.time=modes[g.mode].time;}
 else if(id==='voteStart'&&g.phase==='debate'){delete g.deadline;g.turn=0;g.phase='votePass';}
 else if(id==='seeVote'&&g.phase==='votePass')g.phase='vote';
 else if(id==='tie'&&g.phase==='tie'){g.turn=0;g.votes=[];g.round=2;g.phase='votePass';}
 else if(id.startsWith('vote-')){if(!vote(g,Number(id.slice(5))))return;if(g.phase==='result')stats[g.result]++;}
 else if(id==='again'){g=create(g.names,g.mode,category,Math.random,g.word);view='play';}
 else return;
 save();render(true);
});
setInterval(paintClock,250);
render();
