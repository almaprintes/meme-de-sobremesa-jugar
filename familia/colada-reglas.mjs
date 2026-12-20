import { cards } from './colada-cartas.mjs?v=2';
export { cards };
export const ROUNDS=6;
export const levels={
  peques:{label:'Peques',age:'6+',detail:'Tres opciones cortas'},
  familia:{label:'En familia',age:'9+',detail:'Cuatro opciones para picarse'},
  reto:{label:'Palabras raras',age:'13+',detail:'Las más difíciles'}
};
export const defaultLevel='familia';
export const isLevel=key=>typeof key==='string'&&Object.hasOwn(levels,key);

export const allowed=[2,3,4,5,6,7,8];
const validIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
export function shuffle(source,random=Math.random){
  const copy=[...source];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}
export function newGame(count, previous=[], random=Math.random, level=defaultLevel){
  if(!allowed.includes(count))throw new Error('Número de jugadores no válido');
  if(!isLevel(level))throw new Error('Nivel no válido');
  const all=cards.filter(c=>c.level===level).map(c=>c.id);
  const recent=new Set(previous.filter(id=>all.includes(id)));
  let pool=all.filter(id=>!recent.has(id));
  let used=[...recent];
  if(pool.length<ROUNDS){
    const keep=shuffle(pool,random);
    const last=new Set(previous.slice(-ROUNDS));
    pool=[...keep,...shuffle(used.filter(id=>!last.has(id)),random).slice(0,ROUNDS-keep.length)];
    used=[];
  }else pool=shuffle(pool,random);
  // Barajas independientes; nunca se repiten palabras en una misma partida.
  const ids=pool.slice(0,ROUNDS);
  return {version:1,count,level,used:[...used,...ids],round:0,turn:0,phase:'handoff',
    ballot:Array.from({length:ROUNDS},(_,r)=>({id:ids[r],order:shuffle(level==='peques'?[0,1,2]:[0,1,2,3],random),votes:Array(count).fill(null)}))};
}
export function vote(g,index){
  if(g.phase!=='vote'||!validIndex(index,4))return false;
  const ballot=g.ballot[g.round];
  if(!ballot.order.includes(index))return false;
  if(ballot.votes[g.turn]!==null)return false;
  ballot.votes[g.turn]=index;
  if(ballot.votes.every(n=>n!==null))g.phase='reveal';
  else { g.turn=(g.turn+1)%g.count;g.phase='handoff'; }
  return true;
}
export function next(g){
  if(g.phase!=='reveal')return false;
  if(g.round===ROUNDS-1){g.phase='finish';return true;}
  g.round++;g.turn=g.round%g.count;g.phase='handoff';return true;
}
export function scores(g){
  return Array.from({length:g.count},(_,i)=>({number:i+1,score:g.ballot
    .filter(b=>b.votes.every(v=>v!==null)&&b.votes[i]===0).length}))
    .sort((a,b)=>b.score-a.score||a.number-b.number);
}
export function restore(g){
  if(!g||g.version!==1||(g.level!==undefined&&!isLevel(g.level))||!allowed.includes(g.count)||!validIndex(g.round,ROUNDS)||!validIndex(g.turn,g.count)
    ||!['handoff','vote','reveal','finish'].includes(g.phase)||!Array.isArray(g.ballot)||g.ballot.length!==ROUNDS
    ||!Array.isArray(g.used)||g.used.some(id=>!cards.some(c=>c.id===id)))return null;
  const ids=new Set();
  for(const [i,b] of g.ballot.entries()){
    const card=cards.find(c=>c.id===b?.id);
    const length=g.level==='peques'?3:4;
    if(!card||ids.has(b.id)||(g.level?card.level!==g.level:b.id>32)||!Array.isArray(b.order)||b.order.length!==length
      ||new Set(b.order).size!==length||b.order.some(v=>!validIndex(v,length))||!Array.isArray(b.votes)||b.votes.length!==g.count
      ||b.votes.some(x=>x!==null&&!validIndex(x,length)))return null;
    ids.add(b.id);
    if(i<g.round&&b.votes.includes(null)||i>g.round&&b.votes.some(v=>v!==null))return null;
  }
  const votes=g.ballot[g.round].votes;
  if(['reveal','finish'].includes(g.phase)&&votes.includes(null)
    ||['handoff','vote'].includes(g.phase)&&votes[g.turn]!==null
    ||g.phase==='finish'&&g.round!==ROUNDS-1)return null;
  return g;
}
