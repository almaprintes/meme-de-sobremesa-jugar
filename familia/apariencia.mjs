export const appearanceKey='sobremesa-apariencia-v1';
export const palettes=Object.freeze({
 violeta:{label:'Violeta',rgb:'190,115,255'},
 azul:{label:'Azul eléctrico',rgb:'63,201,255'},
 verde:{label:'Verde lima',rgb:'177,231,83'},
 rojo:{label:'Rojo coral',rgb:'255,99,124'},
 dorado:{label:'Dorado',rgb:'255,196,105'}
});
const defaults={buttons:'violeta',cards:'azul'};
export function readAppearance(){
 const theme={...defaults};
 try{
  const saved=JSON.parse(localStorage.getItem(appearanceKey));
  for(const key of Object.keys(defaults))if(Object.hasOwn(palettes,saved?.[key]))theme[key]=saved[key];
 }catch{}
 return theme;
}
export function applyAppearance(theme=readAppearance()){
 const root=document.documentElement;
 root.style.setProperty('--button-rgb',palettes[theme.buttons].rgb);
 root.style.setProperty('--card-rgb',palettes[theme.cards].rgb);
}
applyAppearance();
window.addEventListener('pageshow',()=>applyAppearance());
window.addEventListener('storage',e=>{if(e.key===appearanceKey||e.key===null)applyAppearance()});
