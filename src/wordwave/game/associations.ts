import {desiDecks} from './desi.ts';
import {crossReadings,englishDecks} from './english.ts';
import {themes} from './deck.ts';
import {decks} from './connections.ts';
import {easyThemes} from './easy.ts';
import {duetPool} from './duet.ts';
import {hindiCards} from './mixed.ts';
import {hindiKeyword} from './hindi.ts';

const withCompounds=(level:keyof typeof decks)=>decks[level].map(t=>({...t,duet:duetPool.get(t.meaning)!}));
export const originalDecks={easy:easyThemes,casual:withCompounds('casual'),sharp:withCompounds('sharp')};

// Keep the original pools available to games without English selected.
export const textDecks={
  easy:[...originalDecks.easy,...englishDecks.easy],
  casual:[...originalDecks.casual,...englishDecks.casual],
  sharp:[...originalDecks.sharp,...englishDecks.sharp],
};

// Index every known reading independently of the deal. This lets a captain
// discover new connections across the original groups as the board empties.
const readings=new Map<string,Set<string>>();
const roman=new Set<string>();
function link(clues:string[],cards:string[]){
  for(const clue of clues){
    for(const card of cards){
      const key=hindiKeyword(card);
      if(!readings.has(key))readings.set(key,new Set());
      readings.get(key)!.add(clue);
    }
  }
}
for(const deck of Object.values(textDecks))for(const t of deck){
  if(t.meaning!==t.topic)roman.add(t.topic);
  link([...new Set([t.meaning,t.topic])],[...t.en,...t.hi,...t.duet]);
}
for(const deck of Object.values(englishDecks))for(const t of deck){
  for(const part of t.readings)link([part.clue],part.words);
}
for(const [clue,...cards] of [...themes,...crossReadings])link([clue],cards);

// Keep cultural readings specific to actual cards. A film title should
// not give its Bollywood association to every synonym of its translation.
const specific=new Map<string,Set<string>>();
for(const deck of Object.values(desiDecks))for(const t of deck){
  roman.add(t.topic);
  for(const word of [...t.hi,...t.en,...t.duet]){
    const options=specific.get(word)??new Set(readings.get(hindiKeyword(word)));
    options.add(t.topic);
    specific.set(word,options);
  }
}
export const textReadings=(word:string):ReadonlySet<string>|undefined=>specific.get(word)??readings.get(hindiKeyword(word));
export const connected=(word:string,clue:string)=>!!textReadings(word)?.has(clue);

export function textHint(targets:string[],others:string[],language:string,legal:(s:string)=>boolean,minCount:number,quality?:(clue:string)=>number){
  const counts=new Map<string,number>();
  for(const card of targets)for(const clue of textReadings(card)??[]){
    if(language==='en'&&roman.has(clue))continue;
    counts.set(clue,(counts.get(clue)??0)+1);
  }
  let best:{clue:string,count:number}|undefined;
  let bestQuality=-Infinity;
  for(const [clue,count] of counts){
    if(count<=minCount||count<(best?.count??0))continue;
    if(!legal(clue)||others.some(w=>connected(w,clue)))continue;
    const score=(quality?.(clue)??0)+(language==='hi'&&roman.has(clue)?1:0);
    if(count===best?.count&&score<=bestQuality)continue;
    bestQuality=score;
    best={clue,count};
  }
  return best;
}

// Plain-language context for the post-game review. Only describe a narrower
// reading when the card and clue actually came from the same theme.
const subtopics=new Map<string,Map<string,string>>();
for(const deck of Object.values(englishDecks))for(const theme of deck){
  const cards=subtopics.get(theme.meaning)??new Map<string,string>();
  for(const part of theme.readings)for(const word of part.words){
    if(!cards.has(word))cards.set(word,part.clue);
  }
  subtopics.set(theme.meaning,cards);
}
export function clueConnection(word:string,clue:string){
  const topic=subtopics.get(clue)?.get(word);
  if(topic&&topic!==word&&topic!==clue)return topic;
  const translation=hindiKeyword(word);
  if(hindiCards.has(word)&&translation!==word&&translation!==clue)return translation;
  return undefined;
}
