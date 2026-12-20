// Retained only to resolve numeric indices in games saved before photo-only play.
const stickers = [
['🐶','El acusado niega los hechos','lilac'],['🐱','Mirada de pocos amigos','pink'],['🦉','Procesando lo sucedido','yellow'],['🦝','Aquí no ha pasado nada','mint'],['🐸','El silencio incómodo','mint'],['🦥','Llegaré a mi ritmo','yellow'],['🐧','No sé cómo he acabado aquí','lilac'],['🦜','Tengo una cosa que contar','pink'],['🐹','Demasiada información','pink'],['🐙','Haciendo ocho cosas a la vez','lilac'],['🦆','Muy digno para este drama','yellow'],['🐐','Me niego a bajar de aquí','mint'],['🦖','Modo apocalipsis','mint'],['🦐','La reina del drama','pink'],['🦭','Aprobación absoluta','lilac'],['🦚','He venido a presumir','mint'],['🦀','Me retiro de lado','pink'],['🐌','Progreso con calma','mint'],['🐢','Llego cuando llego','lilac'],['🦔','Me hago bolita','yellow'],['🦦','Solo quiero flotar','mint'],['🦩','Equilibrio cuestionable','pink'],['🐡','A punto de explotar','yellow'],['🦙','No me impresiona','lilac']
];
import { photos, phrases, phraseCodes } from './contenido.mjs?v=10';
export const images = [...stickers, ...photos];
export const captions = phrases;
export const captionCodes = phraseCodes;

const labels={canaria:'Sobremesa canaria',absurdo:'Absurdo cotidiano',primeras:'Primeras cartas',mascotas:'Mascotas con carácter',sobremesa:'Caras de sobremesa',desastres:'Pequeños desastres',vuestras:'Vuestras fotos','x-fauna-imperturbable':'Fauna imperturbable','x-retrato-accidentado':'Retrato accidentado'};
export const packOptions=[
 {id:'todos',label:'Mezclar todas las fotos'},
 ...[...new Set(photos.map(x=>x[4]))].map(id=>({id,label:labels[id]??id.replace(/[-_]+/g,' ')})),
].map(o=>({...o,count:indicesFor(o.id).length})).filter(o=>o.count>=3);
export function indicesFor(pack){
 return images.flatMap((pic,i)=>pic[3]&&(pack==='todos'||pic[4]===pack)?[i]:[]);
}
