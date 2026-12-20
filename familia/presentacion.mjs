export const trophy='<svg class="victory-trophy" viewBox="0 0 96 88" aria-hidden="true" focusable="false"><defs><linearGradient id="trophy-metal" x2="1" y2="0"><stop stop-color="#aa6925"/><stop offset=".36" stop-color="#ffe4a0"/><stop offset=".58" stop-color="#fff5c8"/><stop offset="1" stop-color="#cc8730"/></linearGradient></defs><path d="M25 14H12v9c0 11 8 18 21 18m38-27h13v9c0 11-8 18-21 18" fill="none" stroke="#f6c45f" stroke-width="5"/><path d="M23 8h50v14c0 14-9 24-21 27v15h10l4 5v6H30v-6l4-5h10V49c-12-3-21-13-21-27z" fill="url(#trophy-metal)" stroke="#ffedac" stroke-width="1.5"/><path d="M48 14l3.5 8 8.5 1-6.5 5.5 2 8.5-7.5-4.5-7.5 4.5 2-8.5L36 23l8.5-1z" fill="#a96328"/><path d="M31 80h34M28 75h40" stroke="#e9b85b" stroke-width="2.5" stroke-linecap="round"/></svg>';

// These presenters accept only original strings or already escaped player names.
export function cover({label,title,accent,copy,symbol,tag,meta,actions=''}){
 return `<section class="cover family-cover"><div class="cover-inner">
 <p class="cover-eyebrow"><span aria-hidden="true"></span> ${label}</p>
 <h1 tabindex="-1">${title} <span>${accent}</span></h1><p class="cover-copy">${copy}</p>
 <div class="cover-art" aria-hidden="true"><div class="cover-card cover-card-left"><b>✧</b></div><div class="cover-card cover-card-right"><b>✦</b></div><div class="cover-card cover-card-front"><b>${symbol}</b><span>${tag}</span></div></div>
 ${actions?'<div class="cover-actions">'+actions+'</div>':''}<p class="cover-meta">${meta}</p></div></section>`;
}
export function handoff({label,name,help,button,tone=''}){
 return `<section class="handoff family-handoff ${tone}"><p class="kicker">${label}</p>
 <span class="handoff-icon" aria-hidden="true">↪</span><h1 tabindex="-1">Pásale el móvil a <span class="handoff-name">${name}</span></h1>
 <p class="handoff-help">${help}</p>${button}</section>`;
}
export function finale({title,copy='',win=true,label='FIN DE PARTIDA'}){
 return `<section class="victory-stage ${win?'':'victory-quiet'}">${win?trophy:''}
 <p class="victory-kicker">${win?'✦ ':''}${label}</p><h1 tabindex="-1">${title}</h1>
 ${copy?'<p class="victory-stats">'+copy+'</p>':''}</section>`;
}
