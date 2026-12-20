import {images,captions,captionCodes,indicesFor} from './deck.mjs?v=10';
export const mix = (xs,rng=Math.random) => {const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const HAND_SIZE=4;
const RULES=3;
export const roundPicture=(g)=>g.pics[0];
export const judgeFor=(g)=>g.round%g.names.length;
const picturesFor=(g)=>(g.images??images).flatMap((pic,i)=>
 (g.pack==='clasico'?!pic[3]:g.pack==='todos'?!!pic[3]:pic[4]===g.pack)?[i]:[]);
export function create(names,rng=Math.random,pack='todos'){
 if(pack==='clasico')pack='todos';
 if(names.length<3||names.length>8||new Set(names.map(n=>n.toLocaleLowerCase('es'))).size!==names.length)throw Error('Pon entre 3 y 8 nombres distintos.');
 const available=indicesFor(pack);
 if(available.length<3)throw Error('Elige un mazo con al menos tres imágenes.');
 return {rules:RULES,names,pack,images,captions,captionCodes,round:0,points:names.map(()=>0),pics:mix(available,rng),draw:mix(captions.map((_,i)=>i),rng),used:[],hands:{},picks:[],phase:'intro'};
}

function nextPicture(g,previous,rng){
 const bag=mix(picturesFor(g),rng);
 if(bag[0]===previous&&bag.length>1)[bag[0],bag[1]]=[bag[1],bag[0]];
 return bag;
}

// A previous release preserved its latest hands in storage but hadn't removed
// played cards from them. Upgrade without changing its judge, points or vote.
export function restore(g){
 if(!g||g.rules===RULES)return g;
 if((g.rules??1)<2){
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
 }
 g.pack??='clasico';
 const prior=g.pics[g.round-1];
 g.pics=g.pics.slice(g.round);
 if(!g.pics.length&&g.phase!=='end')g.pics=nextPicture(g,prior,Math.random);
 delete g.total;
 g.picks??=[];
 g.rules=RULES;
 return g;
}

export function deal(g,rng=Math.random){
 if(g.phase!=='intro')return false;
 g.judge=judgeFor(g);
 g.turns=mix(g.names.map((_,p)=>p).filter(p=>p!==g.judge),rng);
 g.pic=roundPicture(g);g.turn=0;g.picks=[];g.winner=null;
 for(const p of g.names.keys()){
  const hand=g.hands[p]??=[];
  g.hands[p]=hand;
  // A normal round replenishes the one played card. Old saved games may be short.
  while(hand.length<HAND_SIZE){
   if(!g.draw.length){
    g.draw=mix(g.used,rng);
    g.used=[];
   }
   if(!g.draw.length)break;
   hand.push(g.draw.shift());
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
export function advance(g,rng=Math.random){
 if(g.phase!=='result')return false;
 const used=new Set(g.used);
 for(const {id} of g.picks)used.add(id);
 g.used=[...used];g.round++;g.picks=[];
 const previous=g.pics.shift();
 if(g.pack==='clasico'){
  // Preserve the meme being judged, then use photos from the next round onward.
  g.pack='todos';g.images=images;g.pics=nextPicture(g,previous,rng);
 }else if(!g.pics.length)g.pics=nextPicture(g,previous,rng);
 g.pic=roundPicture(g);
 g.phase='intro';
 return true;
}

export function finish(g){
 if(!g||g.phase==='end')return false;
 g.phase='end';
 return true;
}
