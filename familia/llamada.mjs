import './apariencia.mjs?v=2';
const CASES=[
 {
  "title": "La puerta que no existe",
  "intro": "El plano de la casa tiene cuatro puertas. Solo una sigue dando a la calle. Desde un teléfono sin cable alguien promete ayudaros.",
  "places": [
   "Lavadero",
   "Biblioteca",
   "Invernadero",
   "Cuarto de música"
  ],
  "clues": [
   [
    "La conserje",
    "Apunté cuatro puertas. La salida no está junto a las partituras."
   ],
   [
    "La voz del otro lado",
    "No te fíes del vapor. La salida no pasa por el lavadero."
   ],
   [
    "La conserje",
    "La puerta buena tiene cristales empañados y al otro lado se ve una planta. Guarda este detalle o cuéntaselo tú al grupo."
   ]
  ],
  "end": "El cristal se desempaña por dentro. La puerta del invernadero se abre al jardín.",
  "answer": 2
 },
 {
  "title": "El reloj prestado",
  "intro": "A medianoche todas las agujas vuelven a las once. Un reloj guarda el minuto que falta. Si lo encontráis, el amanecer podrá llegar.",
  "places": [
   "El reloj de arena",
   "El reloj de cuco",
   "El reloj de pulsera",
   "El reloj de la estación"
  ],
  "clues": [
   [
    "El relojero",
    "Lo sé porque lo reparé yo: el reloj que buscáis no tiene correa."
   ],
   [
    "La operadora",
    "La última vez que sonó lo oyeron desde el andén y desde el comedor. Podéis descartar el reloj que solo deja caer arena."
   ],
   [
    "El relojero",
    "Cuando le falta un minuto, el pájaro asoma la cabeza pero no canta. Ese reloj es el vuestro."
   ]
  ],
  "end": "El cuco canta por fin. Con la última nota, entra luz por debajo de la puerta.",
  "answer": 1
 },
 {
  "title": "La voz de la cinta",
  "intro": "La casa repite una frase en mitad de la noche. Hay cuatro grabaciones junto a la radio; solo una contiene las instrucciones para cerrar la emisión.",
  "places": [
   "La tormenta",
   "La carrera",
   "La receta",
   "La serenata"
  ],
  "clues": [
   [
    "La locutora",
    "En la cinta correcta se oye hablar a alguien. La serenata, en cambio, es solo instrumental."
   ],
   [
    "El técnico",
    "Descartad la tormenta: la voz de esa cinta es mía, pidiendo que cierren una ventana."
   ],
   [
    "La locutora",
    "En la cinta buena alguien dice: «Apaga el fuego y deja reposar dos minutos». Escuchad esa."
   ]
  ],
  "end": "Entre dos instrucciones para hacer bizcocho aparece el código de cierre. Por fin se apaga la radio.",
  "answer": 2
 },
 {
  "title": "El huésped de la niebla",
  "intro": "Un huésped dejó la llave principal en consigna. La niebla se tragó el registro y nadie se acuerda de su cara. Solo quedan cuatro fichas.",
  "places": [
   "La fotógrafa",
   "El cartero",
   "La jardinera",
   "El astrónomo"
  ],
  "clues": [
   [
    "Recepción",
    "La jardinera no dejó equipaje. La llave no está en su consigna."
   ],
   [
    "Un huésped",
    "Al cartero me lo crucé marchándose con su bolso. No es el que buscáis."
   ],
   [
    "Recepción",
    "En la bolsa de quien dejó la llave hay una lente y un cuaderno con mapas de la Luna."
   ]
  ],
  "end": "La llave estaba entre dos mapas lunares. Al girarla, la niebla se abre como un telón.",
  "answer": 3
 }
];
const KEY='sobremesa-ultima-llamada-v1', root=document.querySelector('#calls');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,t,primary=false)=>'<button type="button" class="button '+(primary?'primary':'quiet')+'" data-action="'+a+'">'+t+'</button>';
const row=s=>'<div class="call-actions">'+s+'</div>';
let g=null, screen='menu', ringing=0, ctx, bellNodes=[], voice=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Number.isInteger(x.case)&&CASES[x.case]&&Array.isArray(x.names)&&x.names.length>=3&&x.names.length<=8&&x.names.every(n=>typeof n==='string'&&n.length<=22)&&Number.isInteger(x.target)&&x.names[x.target]&&[0,1,2].includes(x.call)&&['wait','ring','public','private-pass','private','decision','result'].includes(x.phase))g=x;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(g));}catch{}}
function audioReady(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx??=new Audio();const p=ctx.resume();p?.catch(()=>{});}catch{}}
function stop(){clearTimeout(ringing);ringing=0;for(const n of bellNodes){try{n.stop();}catch{}}bellNodes=[];try{if(voice)window.speechSynthesis?.cancel();}catch{}voice=null;}
function bell(){if(!g.sound||!ctx||ctx.state!=='running')return;
 try{const t=ctx.currentTime+.02;for(const offset of [0,.28,1.15,1.43])for(const f of [440,554]){const n=ctx.createOscillator(),v=ctx.createGain();n.type='triangle';n.frequency.value=f;v.gain.setValueAtTime(.001,t+offset);v.gain.exponentialRampToValueAtTime(.12,t+offset+.035);v.gain.exponentialRampToValueAtTime(.001,t+offset+.22);n.connect(v);v.connect(ctx.destination);bellNodes.push(n);n.onended=()=>{n.disconnect();v.disconnect();bellNodes=bellNodes.filter(o=>o!==n);};n.start(t+offset);n.stop(t+offset+.225);}}catch{}
}
function speak(){if(!g.sound||g.phase!=='public'||g.call===2||document.hidden)return;
 try{const syn=window.speechSynthesis;if(!syn||!window.SpeechSynthesisUtterance)return;syn.cancel();voice=new SpeechSynthesisUtterance(CASES[g.case].clues[g.call][1]);voice.lang='es-ES';voice.rate=.86;voice.pitch=.84;syn.speak(voice);}catch{}
}
function phase(next){stop();g.phase=next;save();render(true);}
function waitForCall(){if(g.phase!=='wait'||ringing||document.hidden)return;ringing=setTimeout(()=>{ringing=0;if(screen==='play'&&g.phase==='wait'&&!document.hidden){phase('ring');bell();}},g.call===0?2150:2600);}
const log=(onlyRead=false)=>'<details class="call-log"><summary>Pistas públicas</summary><ul>'+CASES[g.case].clues.slice(0,onlyRead?Math.min(g.call,2):2).map(([who,t])=>'<li><strong>'+esc(who)+':</strong> '+esc(t)+'</li>').join('')+'</ul></details>';
function render(focus=false){
 let label='LA CASA DEL SUSTO · HISTORIA INTERACTIVA', title='La última <em>llamada</em>', desc='Un móvil en el centro de la mesa. La casa no habla igual con todos.', body='';
 if(screen==='menu')body=row((g&&g.phase!=='result'?btn('resume','Continuar caso',true):'')+btn('setup','Nuevo caso',!g||g.phase==='result'))+'<p class="call-note">3–8 · 3 llamadas por caso · 4 misterios<br>Las privadas solo aparecen por escrito. No se usa el micrófono.</p>';
 else if(screen==='setup'){title='¿Quién está en casa?';desc='Elegid un caso y poned un nombre por persona. Una llamada será solo para alguien de la mesa.';body='<form class="call-form"><label>Expediente<select name="case">'+CASES.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join('')+'</select></label><label>Nombres, separados por comas<input name="names" type="text" autocomplete="off" placeholder="Tres nombres para empezar" required maxlength="200" value="'+esc(g?.names.join(', ')??'')+'"></label><label class="call-toggle"><input type="checkbox" name="sound" checked> Timbre y manos libres</label><p class="call-error" role="status" hidden></p><button class="button primary wide">Abrir el caso</button></form>'+row(btn('menu','Volver'));}
 else{
  const c=CASES[g.case],name=esc(g.names[g.target]),priv=g.call===2;label='EXPEDIENTE '+String(g.case+1).padStart(2,'0')+' · '+esc(c.title);
  if(g.phase==='wait'){title=g.call===0?'La línea está abierta':'Algo en la línea…';desc=g.call===0?esc(c.intro):'Dejad el móvil sobre la mesa. Está a punto de sonar.';body='<p class="call-note">Llamada '+(g.call+1)+' de 3</p>'+row(btn('skip','Mostrar llamada'));waitForCall();}
  if(g.phase==='ring'){title=priv?'Llamada para <em>'+name+'</em>':'Llamada <em>entrante</em>';desc=priv?'Solo '+name+' debe recibir el móvil. No sonará ninguna voz.':'Dejad el móvil en el centro. Al descolgar, escucha toda la mesa.';body=row(btn('answer',priv?'Pasar el móvil':'Descolgar · Manos libres',true));}
  if(g.phase==='public'){title=esc(c.clues[g.call][0]);desc='Llamada '+(g.call+1)+' · En manos libres';body='<blockquote>'+esc(c.clues[g.call][1])+'</blockquote>'+row((g.sound?btn('repeat','Volver a escuchar'):'')+btn('next','Colgar y continuar',true));}
  if(g.phase==='private-pass'){title='Pásale el móvil a <em>'+name+'</em>';desc='Que nadie más mire la pantalla.';body=row(btn('read','Soy '+name+' · Leer en privado',true));}
  if(g.phase==='private'){title='Solo para <em>'+name+'</em>';desc='Línea privada · sin voz. Tú decides cómo contarlo.';body='<blockquote>'+esc(c.clues[2][1])+'</blockquote>'+row(btn('conceal','Cerrar y devolver el móvil',true));}
  if(g.phase==='decision'){title='Una sola decisión';desc='Hablad entre todos. Cuando estéis de acuerdo, elegid la respuesta.';body=log()+'<div class="call-options">'+c.places.map((o,i)=>btn('pick'+i,esc(o))).join('')+'</div>';}
  if(g.phase==='result'){const good=g.pick===c.answer;title=good?'<em>Caso resuelto</em>':'La casa os ha ganado';desc=good?esc(c.end):'Elegisteis «'+esc(c.places[g.pick]??'')+'». La pista privada señalaba «'+esc(c.places[c.answer])+'».';body=row(btn('setup','Elegir otro caso',true)+btn('menu','Volver al menú'));}
 }
 root.innerHTML='<section class="call-card"><p class="eyebrow">'+label+'</p><div class="call-symbol" aria-hidden="true">☎</div><h1 tabindex="-1">'+title+'</h1><p class="lead">'+desc+'</p>'+body+'</section>';
 if(focus){window.scrollTo(0,0);root.querySelector('h1')?.focus({preventScroll:true});}
}
root.addEventListener('submit',ev=>{
 ev.preventDefault();const f=new FormData(ev.target);const names=String(f.get('names')??'').split(',').map(n=>n.trim()).filter(Boolean);const k=Number(f.get('case'));
 const error=root.querySelector('.call-error');
 if(names.length<3||names.length>8||new Set(names.map(n=>n.toLocaleLowerCase('es'))).size!==names.length||names.some(n=>n.length>22)||!CASES[k]){error.hidden=false;error.textContent='Poned de 3 a 8 nombres distintos (hasta 22 caracteres).';return;}
 if(g&&g.phase!=='result'&&!window.confirm('¿Sustituir el caso en curso?'))return;
 const prev=g?.names.join(',')===names.join(',')?g.target:undefined;
 g={case:k,names,call:0,target:prev===undefined?Math.floor(Math.random()*names.length):(prev+1)%names.length,sound:f.has('sound'),phase:'wait'};
 if(g.sound)audioReady();screen='play';phase('wait');
});
root.addEventListener('click',ev=>{
 const a=ev.target.closest('button')?.dataset.action;if(!a)return;
 if(a==='menu'||a==='setup'){stop();screen=a;render(true);return;}
 if(a==='resume'&&g){screen='play';if(g.sound)audioReady();phase(g.phase==='private'?'private-pass':g.phase);if(g.phase==='ring')bell();return;}
 if(!g||screen!=='play')return;
 if(a==='skip'&&g.phase==='wait'){phase('ring');bell();}
 else if(a==='answer'&&g.phase==='ring'){if(g.call===2)phase('private-pass');else{if(g.sound)audioReady();phase('public');speak();}}
 else if(a==='repeat'&&g.phase==='public')speak();
 else if(a==='next'&&g.phase==='public'){g.call++;phase('wait');}
 else if(a==='read'&&g.phase==='private-pass')phase('private');
 else if(a==='conceal'&&g.phase==='private')phase('decision');
 else if(/^pick[0-3]$/.test(a)&&g.phase==='decision'){g.pick=Number(a.slice(4));phase('result');}
});
function hidePrivate(){stop();if(screen==='play'&&g?.phase==='private')phase('private-pass');}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidePrivate();else if(screen==='play'&&g?.phase==='wait')waitForCall();});
window.addEventListener('pagehide',hidePrivate);
render();