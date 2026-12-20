export const groups={
 'Comida':['Tortilla','Arepa','Croqueta','Mango','Gofre','Aguacate','Palomitas','Gazpacho'],
 'Animales':['Nutria','Pulpo','Erizo','Cacatúa','Cabra','Pingüino','Lémur','Camaleón'],
 'Objetos':['Linterna','Calcetín','Tetera','Paraguas','Brújula','Tijeras','Mochila','Ventilador'],
 'Sitios':['Faro','Cueva','Mercado','Parque acuático','Biblioteca','Aeropuerto','Observatorio','Puerto'],
 'Deportes':['Tenis','Bádminton','Natación','Esgrima','Baloncesto','Escalada','Patinaje','Halterofilia'],
 'Videojuegos':['Tetris','Minecraft','Mario Kart','Animal Crossing','Pac-Man','Roblox','Pikmin','Kirby'],
 'Transportes':['Guagua','Tranvía','Teleférico','Bicicleta','Velero','Helicóptero','Kayak','Patinete'],
 'Películas':['Coco','Shrek','Matilda','Buscando a Nemo','Up','Gru','Mary Poppins','Ratatouille'],
 'Profesiones':['Barbero','Pastelera','Astronauta','Detective','Jardinera','Socorrista','Veterinario','Carpintera'],
 'Países':['Japón','Portugal','México','Canadá','Grecia','Argentina','Egipto','Italia']
};
export const modes={'Clásico':{time:120,note:'El impostor conoce la categoría, no la palabra.'},'Mr. White':{time:120,note:'El impostor no recibe ni la categoría.'},'Experto':{time:120,note:'El impostor recibe otra palabra de la misma categoría. Nadie puede repetir pista.'},'Rápido':{time:60,note:'Un minuto para dar pistas y debatir.'}};
export function create(names,mode,category,rng=Math.random,previous=''){
 names=names.map(n=>n.trim());
 if(names.length<3||names.length>10||names.some(n=>!n||n.length>22)||new Set(names.map(n=>n.toLocaleLowerCase('es'))).size!==names.length)throw Error('Pon entre 3 y 10 nombres distintos.');
 if(!Object.hasOwn(modes,mode))throw Error('Elige un modo de juego.');
 const keys=Object.keys(groups);
 if(!Object.hasOwn(groups,category))category=keys[Math.floor(rng()*keys.length)];
 const bank=groups[category].filter(w=>w!==previous);
 const word=bank[Math.floor(rng()*bank.length)];
 const alternatives=groups[category].filter(w=>w!==word);
 const decoy=alternatives[Math.floor(rng()*alternatives.length)];
 return {v:1,names,mode,category,word,decoy,impostor:Math.floor(rng()*names.length),phase:'rolePass',turn:0,votes:[],candidates:names.map((_,i)=>i),round:1,time:modes[mode].time};
}
export function role(g){
 const imp=g.turn===g.impostor;
 if(!imp||g.mode==='Experto')return {title:imp?g.decoy:g.word,note:'Da una pista sin decir tu palabra.'};
 return {title:'Eres el impostor',note:g.mode==='Mr. White'?'No sabes la palabra ni la categoría. Escucha antes de improvisar.':'Categoría: '+g.category+'. Da una pista que no te delate.'};
}
export function vote(g,id){
 if(g.phase!=='vote'||g.turn===id||!g.candidates.includes(id)||g.votes[g.turn]!==undefined)return false;
 g.votes[g.turn]=id;g.turn++;
 if(g.turn<g.names.length){g.phase='votePass';return true;}
 const counts=Object.fromEntries(g.candidates.map(i=>[i,g.votes.filter(x=>x===i).length]));
 const max=Math.max(...Object.values(counts));
 const tied=g.candidates.filter(i=>counts[i]===max);
 g.counts=counts;
 if(tied.length>1&&g.round===1){g.candidates=tied;g.phase='tie';}
 else{g.result=tied.length===1?tied[0]===g.impostor?'citizens':'impostor':'draw';g.phase='result';}
 return true;
}
