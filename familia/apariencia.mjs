export const appearanceKey='sobremesa-apariencia-v1';
export const palettes=Object.freeze({
 violeta:{label:'Violeta',rgb:'190,115,255'},
 azul:{label:'Azul eléctrico',rgb:'63,201,255'},
 verde:{label:'Verde lima',rgb:'177,231,83'},
 rojo:{label:'Rojo coral',rgb:'255,99,124'},
 dorado:{label:'Dorado',rgb:'255,196,105'},
 pino:{label:'Verde pino',rgb:'78,212,159'},
 naranja:{label:'Calabaza',rgb:'255,151,73'},
 rosa:{label:'Rosa neón',rgb:'252,112,215'},
 hielo:{label:'Azul hielo',rgb:'153,213,255'}
});
export const themes=Object.freeze({
 clasico:{label:'Clásico',icon:'✦',detail:'Ciruela y cristal ahumado',buttons:'violeta',cards:'azul',bar:'#18132a'},
 navidad:{label:'Navidad',icon:'❄',detail:'Verde pino, oro y nieve',buttons:'pino',cards:'dorado',bar:'#10221c'},
 grinch:{label:'Modo Grinch',icon:'✧',detail:'Verde ácido y rojo travieso',buttons:'verde',cards:'rojo',bar:'#172317'},
 halloween:{label:'Halloween',icon:'☾',detail:'Calabaza, tinta y niebla',buttons:'naranja',cards:'violeta',bar:'#201323'},
 arcade:{label:'Arcade',icon:'▦',detail:'Rosa neón y rejilla eléctrica',buttons:'rosa',cards:'azul',bar:'#160d2b'},
 estrellas:{label:'Noche estrellada',icon:'☄',detail:'Azul hielo y cielo profundo',buttons:'hielo',cards:'violeta',bar:'#0d1832'}
});
export function normalizeAppearance(raw){
 const skin=Object.hasOwn(themes,raw?.skin)?raw.skin:'clasico';
 const theme=themes[skin];
 return {
  skin,
  buttons:Object.hasOwn(palettes,raw?.buttons)?raw.buttons:theme.buttons,
  cards:Object.hasOwn(palettes,raw?.cards)?raw.cards:theme.cards
 };
}
export function readAppearance(){
 try{return normalizeAppearance(JSON.parse(localStorage.getItem(appearanceKey)));}
 catch{return normalizeAppearance(null);}
}
export function applyAppearance(raw=readAppearance()){
 const theme=normalizeAppearance(raw);
 if(typeof document!=='undefined'){
  const root=document.documentElement;
  root.dataset.skin=theme.skin;
  root.style.setProperty('--button-rgb',palettes[theme.buttons].rgb);
  root.style.setProperty('--card-rgb',palettes[theme.cards].rgb);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',themes[theme.skin].bar);
 }
 return theme;
}
export function saveAppearance(raw){
 const theme=applyAppearance(raw);
 let saved=false;
 try{localStorage.setItem(appearanceKey,JSON.stringify(theme));saved=true;}catch{}
 return {theme,saved};
}
if(typeof window!=='undefined'){
 applyAppearance();
 window.addEventListener('pageshow',()=>applyAppearance());
 window.addEventListener('storage',e=>{if(e.key===appearanceKey||e.key===null)applyAppearance();});
}
