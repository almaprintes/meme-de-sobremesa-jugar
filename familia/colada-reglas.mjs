import { cards } from './colada-cartas.mjs?v=1';
export { cards };
export const ROUNDS=6;
export const allowed=[2,3,4,5,6,7,8];
const validIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
export function shuffle(source,random=Math.random){
  const copy=[...source];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}
export function newGame(count, previous=[], random=Math.random){
  if(!allowed.includes(count))throw new Error('Número de jugadores no válido');
  const all=cards.map(c=>c.id);
  const recent=new Set(previous.filter(id=>all.includes(id)));
  let pool=all.filter(id=>!recent.has(id));
  let used=[...recent];
  if(pool.length<ROUNDS){
    const keep=shuffle(pool,random);
    const last=new Set(previous.slice(-ROUNDS));
    pool=[...keep,...shuffle(used.filter(id=>!last.has(id)),random).slice(0,ROUNDS-keep.length)];
    used=[];
  }else pool=shuffle(pool,random);
  const ids=pool.slice(0,ROUNDS);
  return {version:1,count,used:[...used,...ids],round:0,turn:0,phase:'handoff',
    ballot:Array.from({length:ROUNDS},(_,r)=>({id:ids[r],order:shuffle([0,1,2,3],random),votes:Array(count).fill(null)}))};
}
export function vote(g,index){
  if(g.phase!=='vote'||!validIndex(index,4))return false;
  const ballot=g.ballot[g.round];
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
  if(!g||g.version!==1||!allowed.includes(g.count)||!validIndex(g.round,ROUNDS)||!validIndex(g.turn,g.count)
    ||!['handoff','vote','reveal','finish'].includes(g.phase)||!Array.isArray(g.ballot)||g.ballot.length!==ROUNDS
    ||!Array.isArray(g.used)||g.used.some(id=>!cards.some(c=>c.id===id)))return null;
  const ids=new Set();
  for(const [i,b] of g.ballot.entries()){
    if(!b||ids.has(b.id)||!cards.some(c=>c.id===b.id)||!Array.isArray(b.order)||b.order.length!==4
      ||new Set(b.order).size!==4||b.order.some(v=>!validIndex(v,4))||!Array.isArray(b.votes)||b.votes.length!==g.count
      ||b.votes.some(x=>x!==null&&!validIndex(x,4)))return null;
    ids.add(b.id);
    if(i<g.round&&b.votes.includes(null)||i>g.round&&b.votes.some(v=>v!==null))return null;
  }
  const votes=g.ballot[g.round].votes;
  if(['reveal','finish'].includes(g.phase)&&votes.includes(null)
    ||['handoff','vote'].includes(g.phase)&&votes[g.turn]!==null
    ||g.phase==='finish'&&g.round!==ROUNDS-1)return null;
  return g;
}
