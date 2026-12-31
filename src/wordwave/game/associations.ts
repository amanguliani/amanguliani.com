import {themes} from './deck.ts';
import {decks} from './connections.ts';
import {easyThemes} from './easy.ts';
import {duetPool} from './duet.ts';
import {hindiKeyword} from './hindi.ts';

const withCompounds=(level:keyof typeof decks)=>decks[level].map(t=>({...t,duet:duetPool.get(t.meaning)!}));
export const textDecks={easy:easyThemes,casual:withCompounds('casual'),sharp:withCompounds('sharp')};

// Index every known reading independently of the deal. This lets a captain
// discover new connections across the original groups as the board empties.
const meanings=new Map<string,Set<string>>();
const readings=new Map<string,Set<string>>();
const roman=new Set<string>();
function link(clues:string[],cards:string[]){
  for(const clue of clues){
    if(!meanings.has(clue))meanings.set(clue,new Set());
    for(const card of cards){
      const key=hindiKeyword(card);
      meanings.get(clue)!.add(key);
      if(!readings.has(key))readings.set(key,new Set());
      readings.get(key)!.add(clue);
    }
  }
}
for(const deck of Object.values(textDecks))for(const t of deck){
  if(t.meaning!==t.topic)roman.add(t.topic);
  link([...new Set([t.meaning,t.topic])],[...t.en,...t.hi,...t.duet]);
}
for(const [clue,...cards] of themes)link([clue],cards);

export const textReadings=(word:string):ReadonlySet<string>|undefined=>readings.get(hindiKeyword(word));
export const connected=(word:string,clue:string)=>!!meanings.get(clue)?.has(hindiKeyword(word));

export function textHint(targets:string[],others:string[],language:string,legal:(s:string)=>boolean,minCount:number){
  const counts=new Map<string,number>();
  for(const card of targets)for(const clue of readings.get(hindiKeyword(card))??[]){
    if(language==='en'&&roman.has(clue))continue;
    counts.set(clue,(counts.get(clue)??0)+1);
  }
  let best:{clue:string,count:number}|undefined;
  for(const [clue,count] of counts){
    if(count<=minCount||count<(best?.count??0))continue;
    if(count===best?.count&&!(language==='hi'&&roman.has(clue)&&!roman.has(best.clue)))continue;
    if(!legal(clue)||others.some(w=>connected(w,clue)))continue;
    best={clue,count};
  }
  return best;
}
