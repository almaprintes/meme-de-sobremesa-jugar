import './apariencia.mjs?v=2';
import CASES from './misterios-casos.mjs?v=2';
const KEY='sobremesa-misterios-v1', root=document.querySelector('#calls');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,p=false)=>'<button type="button" class="button '+(p?'primary':'quiet')+'" data-act="'+id+'">'+label+'</button>';
const row=s=>'<div class="call-actions">'+s+'</div>';
const valid=['intro','wait','ring','public','private-pass','private','decision','follow-ring','follow','verdict','end'];
let g=null, screen='menu', ringing=0, ctx, bellNodes=[], voice=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Number.isInteger(x.case)&&CASES[x.case]&&Array.isArray(x.names)&&x.names.length>=3&&x.names.length<=8&&x.names.every(n=>typeof n==='string'&&n.length<=22)&&Number.isInteger(x.target)&&x.names[x.target]&&valid.includes(x.phase)&&[null,0,1].includes(x.branch)&&[null,0,1,2].includes(x.pick)&&(!(x.phase==='end')||x.pick!==null)&&(!['follow-ring','follow','verdict','end'].includes(x.phase)||x.branch!==null))g=x;}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(g));}catch{}};
function audioReady(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx??=new Audio();const p=ctx.resume();p?.catch(()=>{});}catch{}}
function stop(){clearTimeout(ringing);ringing=0;for(const n of bellNodes){try{n.stop();}catch{}}bellNodes=[];try{if(voice)window.speechSynthesis?.cancel();}catch{}voice=null;}
function bell(){if(!g.sound||!ctx||ctx.state!=='running')return;
 try{const t=ctx.currentTime+.02;for(const offset of [0,.28,1.15,1.43])for(const f of [440,554]){const n=ctx.createOscillator(),v=ctx.createGain();n.type='triangle';n.frequency.value=f;v.gain.setValueAtTime(.001,t+offset);v.gain.exponentialRampToValueAtTime(.12,t+offset+.035);v.gain.exponentialRampToValueAtTime(.001,t+offset+.22);n.connect(v);v.connect(ctx.destination);bellNodes.push(n);n.onended=()=>{n.disconnect();v.disconnect();bellNodes=bellNodes.filter(o=>o!==n);};n.start(t+offset);n.stop(t+offset+.225);}}catch{}
}

function stop(){if(ringing)clearTimeout(ringing);ringing=0;for(const n of bellNodes)try{n.stop();}catch{}bellNodes=[];try{if(voice)window.speechSynthesis?.cancel();}catch{}voice=null;}
function say(text){if(!g.sound||document.hidden||g.phase==='private'||g.phase==='private-pass')return;try{const syn=window.speechSynthesis;if(!syn||!window.SpeechSynthesisUtterance)return;syn.cancel();voice=new SpeechSynthesisUtterance(text);voice.lang='es-ES';voice.rate=.85;voice.pitch=.87;syn.speak(voice);}catch{}}
function next(phase){stop();g.phase=phase;save();render(true);}
function wait(){if(ringing||document.hidden)return;ringing=setTimeout(()=>{ringing=0;if(screen==='play'&&g.phase==='wait'&&!document.hidden){next('ring');bell();}},2200);}
const quote=text=>'<blockquote>'+esc(text)+'</blockquote>';
const lead=(text)=>'<p class="lead">'+text+'</p>';
function publicLog(c,branch){return '<details class="call-log"><summary>Repasar las pistas públicas</summary><ul><li>'+esc(c.first[1])+'</li>'+ (branch?'<li>'+esc(branch.message)+'</li><li>'+esc(branch.detail)+'</li>':'')+'</ul></details>';}
function render(focus=false){
 let label='MISTERIO COOPERATIVO · 3–8 PERSONAS',title='La Casa del <em>Susto</em>',desc='Dejad el móvil en medio de la mesa. Si suena, decidid juntos si merece la pena fiaros de quien llama.',body='',mark='☎';
 if(screen==='menu'){body=row((g&&g.phase!=='end'?button('resume','Continuar caso',true):'')+button('setup','Elegir historia',!g||g.phase==='end'))+'<p class="call-note">Tres historias · Llamadas en manos libres · Mensajes privados</p><details class="call-log"><summary>Versiones anteriores</summary><p><a href="casa-clasica.html?v=1">La Casa del Susto clásica</a></p><p><a href="llamada.html?v=1">La última llamada · casos cortos</a></p></details>';}
 else if(screen==='setup'){title='Elegid un <em>expediente</em>';desc='El teléfono nombrará a uno de vosotros. El resto no verá lo que le llegue.';mark='✦';body='<form class="call-form"><fieldset class="mystery-cases"><legend>Historias</legend>'+CASES.map((c,i)=>'<label><input type="radio" name="case" value="'+i+'" '+(i===((g?.phase==='end'?(g.case+1)%CASES.length:g?.case)??0)?'checked':'')+'><span><strong>'+esc(c.title)+'</strong><small>'+esc(c.tag)+'</small></span></label>').join('')+'</fieldset><label>Vuestros nombres, separados por comas<input name="names" type="text" autocomplete="off" placeholder="Tres nombres para empezar" required maxlength="200" value="'+esc(g?.names.join(', ')??'')+'"></label><label class="call-toggle"><input type="checkbox" name="sound" checked> Timbre, narración y llamadas en manos libres</label><p class="call-error" role="status" hidden></p><button class="button primary wide">Entrar en la historia</button></form>'+row(button('menu','Volver'));}
 else{
  const c=CASES[g.case],name=esc(g.names[g.target]),route=c.branches[g.branch],privateHere=g.phase==='private'||g.phase==='private-pass';
  label='EXPEDIENTE '+String(g.case+1).padStart(2,'0')+' · '+esc(c.title);
  if(g.phase==='intro'){mark='✦';title=esc(c.title);desc='Prólogo';body='<p class="mystery-prose">'+esc(c.intro)+'</p>'+row((g.sound?button('listenIntro','Escuchar narración'):'')+button('enter','Empezar el caso',true));}
  if(g.phase==='wait'){title='Algo va a <em>sonar</em>';desc='Dejad el móvil en el centro de la mesa.';body=row(button('skip','Mostrar llamada ahora'));wait();}
  if(g.phase==='ring'){title='Llamada <em>entrante</em>';desc=esc(c.first[0])+' · La oirá todo el grupo.';body=row(button('answer','Descolgar · Manos libres',true));}
  if(g.phase==='public'){title=esc(c.first[0]);desc='Línea abierta · En manos libres';body=quote(c.first[1])+row((g.sound?button('listenFirst','Volver a escuchar'):'')+button('message','Colgar y continuar',true));}
  if(g.phase==='private-pass'){mark='✉';title='Pásale el móvil a <em>'+name+'</em>';desc='Ha llegado un mensaje privado. Que nadie más mire la pantalla.';body=row(button('read','Soy '+name+' · Leer mensaje',true));}
  if(g.phase==='private'){mark='✉';title='Mensaje para <em>'+name+'</em>';desc=esc(c.private[0])+' · Solo texto, sin sonido.';body=quote(c.private[1])+row(button('conceal','Cerrar mensaje y devolver el móvil',true));}
  if(g.phase==='decision'){mark='◇';title=esc(c.decision);desc='La persona que leyó el mensaje puede contarlo con sus propias palabras. Elegid en grupo.';body=publicLog(c)+row(c.branches.map((b,i)=>button('branch'+i,esc(b.choice))).join(''));}
  if(g.phase==='follow-ring'){title=route.kind==='call'?'Vuelve a <em>sonar</em>':'Mensaje <em>entrante</em>';mark=route.kind==='call'?'☎':'✉';desc=esc(route.from)+' · Este mensaje es para toda la mesa.';body=row(button('followAnswer',route.kind==='call'?'Descolgar · Manos libres':'Leer en grupo',true));}
  if(g.phase==='follow'){mark=route.kind==='call'?'☎':'✉';title=esc(route.from);desc=esc(route.choice);body=quote(route.message)+'<p class="mystery-prose">'+esc(route.detail)+'</p>'+row((route.kind==='call'&&g.sound?button('listenFollow','Volver a escuchar'):'')+button('decide','Tomar la decisión final',true));}
  if(g.phase==='verdict'){mark='◇';title=esc(c.final);desc='Solo hay una oportunidad. No os precipitéis.';body=publicLog(c,route)+'<div class="call-options mystery-answers">'+c.answers.map((a,i)=>button('answer'+i,esc(a[0]))).join('')+'</div>';}
  if(g.phase==='end'){const a=c.answers[g.pick];mark=a[3]?'✦':'◈';title=esc(a[1]);desc=a[3]?'Expediente resuelto':'Final alternativo';body='<p class="mystery-prose">'+esc(a[2])+'</p>'+row((g.sound?button('listenEnd','Escuchar el desenlace'):'')+button('setup','Elegir otra historia',true)+button('menu','Volver al menú'));}
  if(privateHere)label='CORRESPONDENCIA PRIVADA · NO COMPARTIR PANTALLA';
 }
 root.innerHTML='<section class="call-card mystery-card"><p class="eyebrow">'+label+'</p><div class="call-symbol" aria-hidden="true">'+mark+'</div><h1 tabindex="-1">'+title+'</h1>'+lead(desc)+body+'</section>';
 if(focus){window.scrollTo(0,0);root.querySelector('h1')?.focus({preventScroll:true});}
}
root.addEventListener('submit',ev=>{
 ev.preventDefault();const f=new FormData(ev.target);const names=String(f.get('names')??'').split(',').map(n=>n.trim()).filter(Boolean);const k=Number(f.get('case'));
 const error=root.querySelector('.call-error');
 if(names.length<3||names.length>8||new Set(names.map(n=>n.toLocaleLowerCase('es'))).size!==names.length||names.some(n=>n.length>22)||!CASES[k]){error.hidden=false;error.textContent='Poned de 3 a 8 nombres distintos (hasta 22 caracteres).';return;}
 if(g&&g.phase!=='end'&&!window.confirm('¿Sustituir el caso en curso?'))return;
 const prev=g?.names.join(',')===names.join(',')?g.target:undefined;
 g={case:k,names,target:prev===undefined?Math.floor(Math.random()*names.length):(prev+1)%names.length,sound:f.has('sound'),branch:null,pick:null,phase:'intro'};
 if(g.sound)audioReady();screen='play';next('intro');
});
root.addEventListener('click',ev=>{
 const a=ev.target.closest('button')?.dataset.act;if(!a)return;
 if(a==='menu'||a==='setup'){stop();screen=a;render(true);return;}
 if(a==='resume'&&g){screen='play';if(g.sound)audioReady();next(g.phase==='private'?'private-pass':g.phase);if(g.phase==='ring'||g.phase==='follow-ring'&&CASES[g.case].branches[g.branch].kind==='call')bell();return;}
 if(!g||screen!=='play')return;
 const c=CASES[g.case],p=g.phase;
 if(p==='intro'&&a==='listenIntro')say(c.intro);
 else if(p==='intro'&&a==='enter'){if(g.sound)audioReady();next('wait');}
 else if(p==='wait'&&a==='skip'){next('ring');bell();}
 else if(p==='ring'&&a==='answer'){next('public');say(c.first[1]);}
 else if(p==='public'&&a==='listenFirst')say(c.first[1]);
 else if(p==='public'&&a==='message')next('private-pass');
 else if(p==='private-pass'&&a==='read')next('private');
 else if(p==='private'&&a==='conceal')next('decision');
 else if(p==='decision'&&/^branch[01]$/.test(a)){g.branch=Number(a.slice(-1));if(g.sound)audioReady();next('follow-ring');if(c.branches[g.branch].kind==='call')bell();}
 else if(p==='follow-ring'&&a==='followAnswer'){next('follow');if(c.branches[g.branch].kind==='call')say(c.branches[g.branch].message);}
 else if(p==='follow'&&a==='listenFollow'&&c.branches[g.branch].kind==='call')say(c.branches[g.branch].message);
 else if(p==='follow'&&a==='decide')next('verdict');
 else if(p==='verdict'&&/^answer[012]$/.test(a)){g.pick=Number(a.slice(-1));next('end');}
 else if(p==='end'&&a==='listenEnd')say(c.answers[g.pick][2]);
});
function hide(){stop();if(screen==='play'&&g?.phase==='private')next('private-pass');}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else if(screen==='play'&&g?.phase==='wait')wait();});
window.addEventListener('pagehide',hide);
render();
