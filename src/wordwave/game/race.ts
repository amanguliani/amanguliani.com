import {BOARD_SIZE,shuffle} from './deck.ts';
import {connected,textDecks} from './associations.ts';
import type {Level} from './difficulty.ts';
import {hindiKeyword} from './hindi.ts';
import {pictures,pictureThemes,primaryThemes,depicts} from './pictures.ts';
import {PACKS,type CardFormat,type Pack} from './packs.ts';

export type Group={clue:string,words:string[]};
export function conflicts(a:string,b:string,mixed:boolean){
  const same=(x:string,y:string)=>x===y||x+'s'===y||y+'s'===x;
  const matches=(w:string,c:string)=>same(w,c)||w.includes('-')&&(same(w.replaceAll('-',''),c)||w.split('-').some(part=>same(part,c)));
  return matches(a,b)||matches(b,a)||mixed&&same(hindiKeyword(a),hindiKeyword(b));
}

// Change the mix of the deal, never the number a captain is allowed to give.
// Both teams draw from the same number of themes, so neither gets a free
// turn's advantage. Two related cards are guaranteed per theme. Shuffle
// each team's remaining cards between them, keeping the piles within two.
function dealSizes(level:Level,available:number,attempt:number){
  const roll=Math.random();
  const count=attempt>=4?4:level==='easy'?(roll<.82?2:3):
    level==='sharp'?(roll<.8?4:3):roll<.08?2:roll<.87?3:4;
  const n=Math.max(count,Math.ceil(9/available));
  function split(total:number){
    const piles=Array<number>(n).fill(2);
    for(let left=total-2*n;left>0;left--){
      const limit=Math.min(available,Math.min(...piles)+2);
      const choices=piles.map((_,i)=>i).filter(i=>piles[i]<limit);
      piles[choices[Math.floor(Math.random()*choices.length)]]++;
    }
    return shuffle(piles);
  }
  return [split(9),split(8)];
}

// Rotate packs within each clue. Across 25 cards the active packs differ by
// at most one card. The first side gets nine targets regardless of its color.
export function raceBoard(mixed:boolean,level:Level='casual',starter=0,
  selected:Pack[]=mixed?['en','hi']:['en'],format:CardFormat='text'){
  const packs=PACKS.filter(p=>selected.includes(p));
  const visual=format==='pictures';
  const allTopics=visual?(level==='easy'?primaryThemes:pictureThemes).map(t=>({...t,meaning:level==='sharp'?t.hard:t.meaning})):textDecks[level];
  const available=packs.length===1?Math.max(...allTopics.map(t=>t[packs[0]].length)):9;
  const key=(w:string)=>visual?pictures[w]:mixed?hindiKeyword(w):w;
  const schedule=Array.from({length:BOARD_SIZE},(_,i)=>packs[i%packs.length]);
  // Give the first side an extra Hindi target when playing a bilingual pair.
  if(packs.length===2&&mixed){
    for(let i=0;i<17;i++)schedule[i]=packs[(i+1)%2];
    schedule[17]=packs[0];
  }
  for(let attempt=0;attempt<6;attempt++){
    const topics=shuffle(allTopics);
    const [sizes1,sizes2]=dealSizes(level,available,attempt);
    const sizes=[...sizes1,...sizes2];
    const groups:Group[]=[],cards:string[]=[];
    const used=new Set<string>(),blocked=new Set<string>();
    // Only the intended group should carry an AI clue's known visual details.
    // In particular, don't accidentally deal a matching picture as the black card.
    const relates=(w:string,clue:string)=>conflicts(w,clue,mixed)||(visual?depicts(w,clue):connected(w,clue));
    const fits=(w:string)=>w!=='jungle'&&!!key(w)&&!used.has(key(w))&&!blocked.has(key(w))&&
      !groups.some(g=>relates(w,g.clue));
    const add=(w:string)=>{cards.push(w);used.add(key(w))};
    for(const t of topics){
      const clue=mixed&&(packs.length===1||Math.random()<.5)?t.topic:t.meaning;
      if(groups.some(g=>g.clue===clue)||cards.some(w=>relates(w,clue)))continue;
      const size=sizes[groups.length],matches:string[]=[];
      for(const p of schedule.slice(cards.length,cards.length+size)){
        const word=shuffle(t[p]).find(w=>fits(w)&&!conflicts(w,clue,mixed)&&!matches.some(m=>key(m)===key(w)));
        if(!word)break;
        matches.push(word);
      }
      if(matches.length!==size)continue;
      matches.forEach(add);
      groups.push({clue,words:shuffle(matches)});
      for(const p of packs)for(const w of t[p])blocked.add(key(w));
      if(groups.length===sizes.length)break;
    }
    if(groups.length!==sizes.length)continue;
    while(cards.length<BOARD_SIZE){
      const pack=schedule[cards.length];
      let candidate:string|undefined;
      for(const t of shuffle(topics)){
        candidate=shuffle(t[pack]).find(fits);
        if(candidate)break;
      }
      if(!candidate)break;
      add(candidate);
    }
    if(cards.length!==BOARD_SIZE)continue;
    const nine=groups.slice(0,sizes1.length),eight=groups.slice(sizes1.length);
    return {board:shuffle(cards),black:shuffle(cards.slice(17))[0],groups:starter?eight:nine,whiteGroups:starter?nine:eight};
  }
  throw new Error('Unable to complete a board with the selected packs');
}
