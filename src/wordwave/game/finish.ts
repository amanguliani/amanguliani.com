import {desiDecks} from './desi.ts';
import {textReadings} from './associations.ts';
import {depicts,pictureConcepts,sceneTags,pictureThemes} from './pictures.ts';
import {hindiKeyword} from './hindi.ts';
import {links} from './connections.ts';
import {mixedThemes} from './mixed.ts';
import {embedding,similarity,clueVectors} from './bot.ts';

import {bridgeClues,extraReadings} from './bridges.ts';

const english=new Set([...links,...mixedThemes].map(t=>t.meaning));
const roman=new Set([...links,...mixedThemes,...pictureThemes].map(t=>t.topic).filter(t=>!english.has(t)));
for(const deck of Object.values(desiDecks))for(const t of deck)roman.add(t.topic);
const extra=new Set([...bridgeClues,...english,...pictureThemes.flatMap(t=>[t.meaning,t.hard])]);
const stop=new Set('for the and with out off over under back well self made high low one two'.split(' '));

type Hint={clue:string,count:number};
type Options={
  targets:string[],others:string[],black?:string,rivals:Set<string>,visual:boolean,language:string,
  legal:(s:string)=>boolean,previous:string[],preferred?:Hint
};

// Consider every open card, including the rival's last point and the black
// card. Give priority to a real finish, then to covering cards that haven't
// already been signalled. No answer locations are part of the returned play.
type FinishHint=Hint & {intended:string[]};
export function closingHint(o:Options):FinishHint|undefined{
  const {targets,others,black,rivals,visual,language,legal,previous,preferred}=o;
  const urgent=rivals.size===1;
  function profile(word:string){
    const concept=visual?pictureConcepts.get(word)??word:language==='en'?word:hindiKeyword(word);
    const parts=concept.split('-').filter(w=>w.length>2&&!stop.has(w));
    const related=extraReadings([concept,...parts,...(visual?sceneTags(word):[])]);
    const readings=visual?undefined:textReadings(word);
    const vectors=parts.map(embedding).filter(v=>v!==null);
    const direct=(clue:string)=>related.has(clue)||(visual?depicts(word,clue):!!readings?.has(clue));
    return {word,direct,vectors,hinted:previous.some(direct)};
  }
  const own=targets.map(profile),rest=others.map(profile);
  const options=new Map(clueVectors().map(c=>[c.word,c.v]));
  const add=(w:string)=>{if(!options.has(w))options.set(w,embedding(w))};
  for(const word of extra)add(word);
  if(language!=='en')for(const word of roman)add(word);
  if(!visual)for(const word of targets)for(const clue of textReadings(word)??[]){
    if(language!=='en'||!roman.has(clue))add(clue);
  }
  if(visual)for(const w of targets)for(const tag of sceneTags(w))add(tag);
  if(preferred)add(preferred.clue);

  let best:FinishHint|undefined,high=-Infinity;
  for(const [clue,v] of options){
    if(!/^[a-z]{2,24}$/.test(clue))continue;
    const strength=(card:ReturnType<typeof profile>)=>{
      if(card.direct(clue))return 1;
      let score=0;
      if(v)for(const vec of card.vectors)score=Math.max(score,similarity(v,vec));
      return score;
    };
    const scores=own.map(strength);
    // Under pressure accept a broader semantic link only with a clear margin
    // over every distractor. Always reject a known direct link to a hazard.
    const threshold=urgent ? .50 : rivals.size<=3 ? .56 : .62;
    if(!scores.some(s=>s>=threshold))continue;
    let danger=0;
    for(const card of rest){
      const s=strength(card);
      danger=Math.max(danger,s*(card.word===black?1.50:rivals.has(card.word)?1.23:1));
      if(danger>=1)break;
    }
    if(danger>=1)continue;
    let count=0,strong=0,fresh=0,confidence=0;
    for(let i=0;i<scores.length;i++){
      const s=scores[i];
      if(s<Math.max(threshold,danger+.13))continue;
      count++;
      if(s===1)strong++;
      if(!own[i].hinted)fresh++;
      confidence+=s;
    }
    if(!count)continue;
    const finish=count===own.length;
    const score=(finish?12:0)+count*2+strong+fresh*.85+confidence/count-danger*2+
      (clue===preferred?.clue ? .35:0)+(language==='hi'&&roman.has(clue) ? .25:0);
    if(score>high&&legal(clue)){
      high=score;
      best={clue,count,intended:targets.filter((_,i)=>scores[i]>=Math.max(threshold,danger+.13))};
    }
  }
  return best;
}
