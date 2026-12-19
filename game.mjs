import {images,captions,captionCodes,indicesFor} from './deck.mjs';
export const mix = (xs,rng=Math.random) => {const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const HAND_SIZE=4;
const RULES=2;
export const roundPicture=(g)=>g.pics[g.round];
export const judgeFor=(g)=>g.round%g.names.length;
export function create(names,total,rng=Math.random,pack='clasico'){
 if(names.length<3||names.length>8||new Set(names.map(n=>n.toLocaleLowerCase('es'))).size!==names.length||![3,5,8].includes(total))throw Error('Pon entre 3 y 8 nombres distintos.');
 const available=indicesFor(pack);
 if(available.length<total)throw Error('Elige menos rondas o un mazo con más cartas.');
 return {rules:RULES,names,total,pack,images,captions,captionCodes,round:0,points:names.map(()=>0),pics:mix(available,rng),draw:mix(captions.map((_,i)=>i),rng),used:[],hands:{},picks:[],phase:'intro'};
}

// A previous release preserved its latest hands in storage but hadn't removed
// played cards from them. Upgrade without changing its judge, points or vote.
export function restore(g){
 if(!g||g.rules===RULES)return g;
 const played=new Set((g.picks??[]).map(x=>x.id));
 const held=new Set();
 g.hands=Object.fromEntries(Object.entries(g.hands??{}).map(([p,hand])=>[p,hand.filter(id=>{
  if(played.has(id)||held.has(id))return false;
  held.add(id);return true;
 })]));
 g.draw=g.draw.filter(id=>!held.has(id)&&!played.has(id));
 g.used=(g.used??[]).filter(id=>!held.has(id));
 if(!g.captions){
  const known=new Set([...g.draw,...g.used,...held,...played]);
  g.draw.push(...captions.flatMap((_,i)=>known.has(i)?[]:[i]));
 }
 g.picks??=[];
 g.rules=RULES;
 return g;
}

export function deal(g,rng=Math.random){
 if(g.phase!=='intro'||g.round>=g.total)return false;
 g.judge=judgeFor(g);
 g.turns=mix(g.names.map((_,p)=>p).filter(p=>p!==g.judge),rng);
 g.pic=roundPicture(g);g.turn=0;g.picks=[];g.winner=null;
 const remaining=g.total-g.round;
 for(const p of g.round===0?g.names.map((_,i)=>i):g.turns){
  const firstHand=!Object.hasOwn(g.hands,p);
  const hand=g.hands[p]??=[];
  let toGive=firstHand?HAND_SIZE:Number(remaining>hand.length&&hand.length<HAND_SIZE);
  while(toGive-->0){
   if(g.draw.length)hand.push(g.draw.shift());
  }
 }
 g.phase='pass';return true;
}

export function submit(g,id,rng=Math.random){
 if(g.phase!=='pick'||!Number.isInteger(id))return false;
 const p=g.turns[g.turn], hand=g.hands[p];
 const at=hand?.indexOf(id)??-1;
 if(at<0||g.picks.some(x=>x.p===p||x.id===id))return false;
 hand.splice(at,1);
 g.picks.push({p,id});g.turn++;
 if(g.turn===g.turns.length){g.picks=mix(g.picks,rng);g.phase='judgePass'}
 else g.phase='pass';
 return true;
}

export const finalCards=(g)=>g.phase==='vote'?g.picks.map(x=>x.id):[];

export function award(g,id){
 if(g.phase!=='vote')return false;
 const choice=g.picks.find(x=>x.id===id);if(!choice)return false;
 g.points[choice.p]++;g.winner=choice;g.phase='result';return true;
}
export function advance(g){
 if(g.phase!=='result')return false;
 const used=new Set(g.used);
 for(const {id} of g.picks)used.add(id);
 g.used=[...used];g.round++;g.picks=[];
 g.pic=roundPicture(g);
 if(g.round===g.total)g.phase='end';else g.phase='intro';
 return true;
}
