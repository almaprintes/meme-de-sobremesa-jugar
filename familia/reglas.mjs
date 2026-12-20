export const GOAL=3, LIMIT=5, TURNS=10;
const rooms=['El recibidor','La biblioteca','La cocina','El ático','El invernadero','El salón','La despensa','El pasillo','La sala de música','El desván'];
const moves={
 explorar:[{key:1,title:'La llave del cajón',note:'El cajón no estaba cerrado. El que chirriaba era el suelo.'},{key:1,title:'La llave bajo la alfombra',note:'A veces esconder algo demasiado bien es perder el tiempo.'},{fear:1,title:'El retrato estornuda',note:'Y nadie se atreve a decirle «salud».'},{lamp:1,title:'Una pila de repuesto',note:'Tiene cinta adhesiva con un mensaje: «Ahora vas tú».'}],
 atajo:[{key:2,fear:1,title:'El armario de las dos llaves',note:'Salís con dos llaves y la dignidad ligeramente arrugada.'},{key:1,fear:1,title:'La llave del otro lado',note:'Era un atajo. Nadie dijo que fuera silencioso.'},{fear:2,title:'Concierto de cacerolas',note:'La casa entera acaba de enterarse de dónde estáis.'},{fear:2,title:'La puerta se ríe',note:'Habéis vuelto al mismo sitio, solo que ahora la puerta se ríe.'}],
 respiro:[{fear:-1,title:'Un minuto para respirar',note:'Eso que sonaba a pasos era el reloj. Creéis.'}],
 linterna:[{fear:-2,lamp:-1,title:'Luz en el pasillo',note:'Al encender la linterna, el monstruo resulta ser un perchero.'}],
};
export function create(names){
 if(!Array.isArray(names)||names.length<3||names.length>8||names.some(n=>typeof n!=='string'||!n.trim()||n.length>22)||new Set(names.map(n=>n.trim().toLocaleLowerCase('es'))).size!==names.length)throw Error('Escribid entre 3 y 8 nombres distintos.');
 return {v:1,names:names.map(n=>n.trim()),turn:0,keys:0,fear:0,lamp:1,phase:'handoff',last:null};
}
export const player=g=>g.names[g.turn%g.names.length];
export const room=g=>rooms[Math.min(g.turn,TURNS-1)];
export function begin(g){if(g.phase!=='handoff')return false;g.phase='choose';return true;}
export function move(g,id,rng=Math.random){
 if(g.phase!=='choose'||!Object.hasOwn(moves,id)||id==='linterna'&&!g.lamp||id==='respiro'&&!g.fear)return false;
 const deck=moves[id],event=deck[Math.floor(rng()*deck.length)];
 g.keys=Math.min(GOAL,g.keys+(event.key??0));g.fear=Math.max(0,Math.min(LIMIT,g.fear+(event.fear??0)));g.lamp=Math.min(3,g.lamp+(event.lamp??0));g.last=event;g.phase='reveal';return true;
}
export function proceed(g){
 if(g.phase!=='reveal')return false;
 if(g.fear>=LIMIT)g.phase='lost';
 else if(g.keys>=GOAL)g.phase='won';
 else if(g.turn+1>=TURNS)g.phase='lost';
 else{g.turn++;g.phase='handoff';}
 return true;
}
