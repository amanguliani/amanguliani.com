import {extraReadings} from './bridges.ts';
import {connected} from './associations.ts';
import type {Level} from './difficulty.ts';
import {duetPool} from './duet.ts';
import {pictureConcepts,depicts,sceneTags,pictureThemes} from './pictures.ts';
import {links} from './connections.ts';
import {themes} from './deck.ts';
import {hindiKeyword} from './hindi.ts';
import {hindiCards, mixedThemes} from './mixed.ts';
import { words, data } from './weights.ts';

let index: Map<string,number> | undefined;
function vector(key:string) {
  if (!index) index=new Map(words.split(' ').map((w,i)=>[w,i*68]));
  const offset=index.get(key);
  if(offset===undefined) return null;
  const bytes=atob(data.slice(offset,offset+68));
  const out:number[]=[];
  for (let j=0;j<bytes.length;j++) out.push((bytes.charCodeAt(j)>>4)-8, (bytes.charCodeAt(j)&15)-8);
  const norm=Math.hypot(...out)||1;
  return out.map(x=>x/norm);
}

function infer(clue:string):number[]|null {
  const word=clue.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
  const direct=vector(word) || vector(word.replace(/ies$/,'y')) || vector(word.replace(/(ing|ers|er|ed|s|ly|es)$/,''));
  if(direct) return direct;
  // Try to understand compound clues. Unrecognized names still get a fair blind guess.
  for(let i=3;i<=word.length-3;i++) {
    const a=vector(word.slice(0,i)), b=vector(word.slice(i));
    if(a&&b) return a.map((v,j)=>(v+b[j])/2);
  }
  return null;
}

// Vocabulary associations for clues with a broader or related meaning.
const families=[
  'cricket sport sports game play player match batting wicket',
  'rain storm monsoon weather showers wet',
  'festival celebration holiday lights fireworks',
  'hospital doctor medicine illness treatment',
  'school learning education study teacher',
  'ocean sea marine beach sailing aquatic swim',
  'animal pet wildlife zoo forest',
  'fruit food vegetables vegetable cooking kitchen',
  'song music melody tune rhythm dance',
  'wedding marriage bride groom',
  'garden plant flowers green nature',
  'snow ice winter cold',
  'sky flight flying birds',
  'reading writing book education',
  'royal king queen palace',
  'space universe astronomy galaxy',
  'night sleep dreams',
  'fire flame heat hot',
  'jewelry gold silver',
  'travel transport road train journey'
].map(group=>new Set(group.split(' ')));

// Only the submitted clue and public cards are available to the robot.
function cardScores(clue:string,board:string[],level:Level,random=Math.random,visual=false) {
  const hindi=board.some(w=>hindiCards.has(w)||/[\u0900-\u097f]/.test(w));
  const concept=hindi?hindiKeyword(clue):clue;
  const idea=infer(concept);
  // Local associations supplement the English vectors for cultural terms such as gulal.
  // Search every theme using the clue, never the current deal or its answer.
  const association=new Map<string,number>();
  if(hindi){
    // Use the full set of public word associations in both languages.
    for(const {topic,meaning,hi,en} of mixedThemes){
      const direct=clue===topic||concept===meaning;
      const near=hi.includes(clue)||en.includes(concept)||families.some(set=>set.has(concept)&&set.has(meaning));
      const score=direct ? (level==='sharp' ? .45 : .24) : near ? .13 : 0;
      if(score)for(const item of [...hi,...en])association.set(item,Math.max(association.get(item)??0,score));
    }
  }
  if(visual)for(const word of board){
    if(depicts(word,clue)||depicts(word,concept))association.set(word,level==='sharp'?.88:.52);
  }
  for(const row of links){
    if(clue!==row.topic&&concept!==row.meaning)continue;
    for(const item of [...row.en,...row.hi,...duetPool.get(row.meaning)??[]]){
      association.set(item,Math.max(association.get(item)??0,level==='sharp'?.5:.29));
    }
  }
  for(const [topic,...pool] of themes){
    if(topic!==concept)continue;
    for(const w of pool)association.set(w,Math.max(association.get(w)??0,level==='sharp' ? .43 : .22));
  }
  const scores = board.map(word=>{
    const meaning=visual?pictureConcepts.get(word)??word:hindi?hindiKeyword(word):word;
    // English "well" is usually an adverb in training data, कुआँ refers to a water source.
    const v=vector(hindi&&meaning==='well'?'water':meaning);
    const extra=extraReadings([meaning,...meaning.split('-'),...(visual?sceneTags(word):[])]);
    if(extra.has(clue))association.set(word,Math.max(association.get(word)??0,level==='sharp'?.55:.32));
    const cosine=idea && v ? v.reduce((s,x,i)=>s+x*idea[i],0) : 0;
    if(!visual&&connected(word,clue))association.set(word,Math.max(association.get(word)??0,level==='sharp'?.69:.35));
    const jitter=(random()-.5)*(level==='sharp'?.025:level==='easy'?.45:hindi?.38:.29);
    return {word,score:cosine+jitter+(association.get(word)??0)};
  });
  return scores;
}

export function rankCards(clue:string,board:string[],level:Level,random=Math.random,visual=false) {
  const scores=cardScores(clue,board,level,random,visual);
  scores.sort((a,b)=>b.score-a.score);
  return scores.map(item=>item.word);
}

// Reinterpret a missed scene using a different visible detail. Use only
// associations safe for the black card, preferring unambiguous multi-picks.
export function pictureHint(targets:string[],others:string[],black:string|undefined,legal:(s:string)=>boolean,hindiOnly:boolean):{clue:string,count:number}|undefined{
  const choices=new Set<string>();
  for(const t of pictureThemes){
    if(hindiOnly)choices.add(t.topic);
    else{choices.add(t.meaning);choices.add(t.hard)}
  }
  if(!hindiOnly)for(const word of targets)for(const tag of sceneTags(word))choices.add(tag);
  let result:{clue:string,count:number}|undefined;
  for(const clue of choices){
    const count=targets.filter(w=>depicts(w,clue)).length;
    if(count<=(result?.count??0)||(black&&depicts(black,clue)))continue;
    if(!others.some(w=>depicts(w,clue))&&legal(clue))result={clue,count};
  }
  if(hindiOnly){
    const extra=pictureHint(targets,others,black,legal,false);
    if(extra&&extra.count>(result?.count??0))return extra;
  }
  return result;
}

// After a missed group or a pass, choose a new association. Prefer a word
// that strongly relates to a remaining target and poorly to the black card.
const cluePool=Array.from(new Set([
  ...themes.flat(),...links.flatMap(t=>[t.meaning,...t.en]),...mixedThemes.flatMap(t=>[t.meaning,...t.en]),...families.flatMap(f=>[...f]),
  ...'sunrise sunset shine glow coast salty candy schoolwork classroom lessons sparkle stadium goalpost fans meadow spicy flavour snack brunch steaming cooking pets wings underground travel pedal journey royal throne sunlight breeze sandcastle holiday shade raincoat rhythm melody concert tropical stripes autumn blossom bedtime fluffy wooden shiny round smooth giant tiny feathers crunchy fresh morning cute wild tail uniform playground station doctor clothes health treat'.split(' ')
])).filter(w=>/^[a-z]{2,24}$/.test(w));
export const similarity=(a:number[]|null,b:number[]|null)=>{
  if(!a||!b)return 0;
  let value=0;
  for(let i=0;i<a.length;i++)value+=a[i]*b[i];
  return value;
};
let vectors:{word:string,v:number[]|null}[]|undefined;
export const embedding=vector;
export function clueVectors(){
  return vectors??=cluePool.map(word=>({word,v:vector(word)}));
}
export function newAssociation(targets:string[],others:string[],black:string|undefined,mixed:boolean,legal:(s:string)=>boolean,rivals:Set<string>){
  const vectors=clueVectors();
  const encode=(word:string)=>vector(mixed?hindiKeyword(word):word);
  const own=targets.map(encode),rest=others.map(encode);
  const linked=new Map<string,Set<number>>();
  const connect=(row:string[])=>{
    for(let i=0;i<targets.length;i++)if(row.includes(targets[i])){
      for(const w of row){
        if(!linked.has(w))linked.set(w,new Set());
        linked.get(w)!.add(i);
      }
    }
  };
  for(const row of themes)connect(row);
  for(const row of links)connect([row.meaning,...row.en,...duetPool.get(row.meaning)??[],...(mixed?row.hi:[])]);
  if(mixed)for(const t of mixedThemes)connect([t.meaning,...t.en,...t.hi]);
  let best=-Infinity,clue='',intended:string[]=[];
  for(const {word,v} of vectors){
    const near=linked.get(word);
    const scores=own.map((a,i)=>similarity(a,v)+(near?.has(i) ? .19 : 0));
    const values=[...scores].sort((a,b)=>b-a);
    const risk=Math.max(.1,...rest.map((a,i)=>similarity(a,v)*(others[i]===black?1.8:rivals.has(others[i])?1.3:1)));
    const score=values[0]-.68*risk+.18*Math.max(0,(values[1]??0)-risk);
    if(score>best&&legal(word)){
      clue=word;best=score;
      const cutoff=Math.max(.54,risk+.18,values[0]-.12);
      intended=targets.filter((_,i)=>scores[i]>cutoff);
      if(!intended.length)intended=[targets[scores.indexOf(values[0])]];
    }
  }
  return {clue,count:intended.length,intended};
}

// Compare equally broad clues by their weakest intended link and strongest
// distraction. Missing vectors are neutral, curated associations still work.
export function clueQuality(targets:string[],others:string[],black:string|undefined,recent:string[]){
  const profile=(word:string)=>({word,v:vector(hindiKeyword(word)),extra:extraReadings([word,hindiKeyword(word)])});
  const own=targets.map(profile),rest=others.map(profile);
  const used=new Set(recent);
  return (clue:string)=>{
    const v=vector(hindiKeyword(clue));
    let weakest=1,risk=0;
    for(const card of own)if(connected(card.word,clue)){
      weakest=Math.min(weakest,similarity(v,card.v));
    }
    for(const card of rest){
      const score=card.extra.has(clue)?1:similarity(v,card.v);
      risk=Math.max(risk,score*(card.word===black?1.6:1));
    }
    return weakest-risk-(used.has(clue)?.3:0);
  };
}

// Preview a guess without jitter. Compare the weakest intended card with
// every live distractor, requiring more separation for costlier mistakes.
export function clueRisk(clue:string,intended:string[],others:string[],black:string|undefined,rivals:Set<string>,visual:boolean){
  const scores=cardScores(clue,[...intended,...others],'sharp',()=>.5,visual);
  const weakest=Math.min(...scores.slice(0,intended.length).map(item=>item.score));
  let risk=0;
  for(const {word,score} of scores.slice(intended.length)){
    const margin=word===black?.36:rivals.has(word)?.24:.16;
    const cost=word===black?6:rivals.has(word)?3:1.5;
    risk=Math.max(risk,cost*Math.min(1,(score+margin-weakest)/margin));
  }
  return risk;
}
