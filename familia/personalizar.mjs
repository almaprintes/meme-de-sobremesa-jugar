import {appearanceKey,palettes,themes,readAppearance,saveAppearance} from './apariencia.mjs?v=2';

const panel=document.querySelector('#personalizacion');
const handle=document.querySelector('#personalizar');
const content=panel.querySelector('.prefs-content');
const status=panel.querySelector('[role=status]');
const title=panel.querySelector('h2');
let current=readAppearance();

const colors=(group,label)=>`<fieldset class="theme-group"><legend>${label}</legend>
 <div class="theme-options">${Object.entries(palettes).map(([id,{label,rgb}])=>
 `<button type="button" class="theme-choice" data-group="${group}" data-color="${id}" aria-pressed="false" style="--swatch-rgb:${rgb}"><span class="theme-dot" aria-hidden="true"></span>${label}</button>`).join('')}</div></fieldset>`;
content.innerHTML=`<fieldset class="theme-group"><legend>Temas</legend>
 <div class="preset-grid">${Object.entries(themes).map(([key,{label,icon,detail}])=>
 `<button type="button" class="theme-choice preset" data-preset="${key}" aria-pressed="false"><span class="preset-symbol" aria-hidden="true">${icon}</span><strong>${label}</strong><small>${detail}</small></button>`).join('')}</div></fieldset>
 <div class="prefs-preview"><h3>Vista previa</h3><span class="glass-demo-button">Jugar</span><p class="quote"><span>Una partida más y nos vamos.</span><span class="card-code">#0012</span></p></div>
 <details class="prefs-colors"><summary>Colores de botones y cartas</summary><div class="theme-panel">
 ${colors('buttons','Botones')}${colors('cards','Cartas')}
 <button type="button" class="quiet" data-reset>Volver a los colores del tema</button></div></details>`;

function refresh(){
 for(const button of content.querySelectorAll('[data-preset]'))button.setAttribute('aria-pressed',String(button.dataset.preset===current.skin));
 for(const button of content.querySelectorAll('[data-color]'))button.setAttribute('aria-pressed',String(button.dataset.color===current[button.dataset.group]));
 const theme=themes[current.skin];
 content.querySelector('[data-reset]').disabled=current.buttons===theme.buttons&&current.cards===theme.cards;
}
function setOpen(open){
 panel.hidden=!open;
 handle.setAttribute('aria-expanded',String(open));
 (open?title:handle).focus({preventScroll:true});
 if(open)panel.scrollIntoView({block:'start'});
}
handle.addEventListener('click',()=>setOpen(panel.hidden));
panel.querySelector('[data-close]').addEventListener('click',()=>setOpen(false));
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();setOpen(false);}});
content.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const {preset,group,color}=button.dataset;
 let next, message;
 if(Object.hasOwn(themes,preset)){
  if(preset===current.skin)return;
  next={skin:preset,buttons:themes[preset].buttons,cards:themes[preset].cards};
  message='Tema '+themes[preset].label+' aplicado.';
 }else if(['buttons','cards'].includes(group)&&Object.hasOwn(palettes,color)){
  next={...current,[group]:color};
  message=(group==='buttons'?'Botones':'Cartas')+': '+palettes[color].label+'.';
 }else if(button.hasAttribute('data-reset')){
  const theme=themes[current.skin];
  next={skin:current.skin,buttons:theme.buttons,cards:theme.cards};
  message='Colores del tema restaurados.';
 }else return;
 const result=saveAppearance(next);
 current=result.theme;refresh();
 status.textContent=message+(result.saved?' Se ha guardado en este navegador.':' El navegador no ha permitido guardarlo.');
});
function sync(){current=readAppearance();refresh();}
window.addEventListener('pageshow',sync);
window.addEventListener('storage',e=>{if(e.key===appearanceKey||e.key===null)sync();});
refresh();
handle.hidden=false;
