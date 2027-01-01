import {clueWord} from './clues.ts';
import {shuffle} from './deck.ts';
import {isSelection,languageFor,defaultPacks,type CardFormat,type Pack} from './packs.ts';
import {minPlayers,ROOM_LIMIT,sizeFloor,startIssue,teamLimit} from './players.ts';
import {conflicts,raceBoard,type Group,type RecentDeal} from './race.ts';
import {canonicalHindi,type Language} from './hindi.ts';
import {rankCards,clueRisk,newAssociation,pictureHint,clueQuality} from './bot.ts';
import {isLevel,type Level} from './difficulty.ts';
import {textHint,connected,clueConnection} from './associations.ts';
import {depicts,sceneTags} from './pictures.ts';
import {closingHint} from './finish.ts';

import {reactionChoices,type Reaction,chatLength,chatLimit,defaultTimer,validTimer,type Channel,type PrivateStream,type ChatLine,type Streams} from './social.ts';

type Person={key:string,transfer?:{token:string,expires:number},name:string,seen:number,side:number,privateSince?:number,author?:string,readyNext?:boolean};
type Match='captain'|'bot'|'duo';

type Role='give'|'guess';
type Finish='timeout'|'miss'|'bonus'|'pass'|'win'|'black'|'opponent';
type Side=number|'black'|'neutral';
type Guess={word:string,seat:number,hit:boolean,side:Side};
type Play={intended?:string[],team:number,clue:string,count:number,linked?:number,guesses:Guess[]};
type QueuedClue={team:number,clue:string,count:number,cards?:string[]};
type Turn=Play & {queued?:QueuedClue,catchUp?:number,id:string,plan:string[],due:number,deadline?:number,pausedMs?:number};
type Recap=Play & {reason:Finish};
export type Room={
  watchToken?:string,
  recent?:RecentDeal[],
  timer?:number,chat?:Streams,gameNumber?:number,openingRun?:{side:number,length:number},
  rules:2,players:Person[],capacity?:number,owner:number,mode:Match,level:Level,language:Language,packs?:Pack[],format?:CardFormat,solo:boolean,
  phase:'lobby'|'round'|'end',leads:number[],starter:number,role:Role,
  board:string[],black?:string,winner?:number,groups:Group[],whiteGroups?:Group[],handoff?:boolean,turn:Turn|null,history:Recap[],found:string[][],missed:string[][]
};
export type Action={
  cards?:string[],seq?:number,reaction?:Reaction,active?:boolean,
  recentCards?:string[][],
  token?:string,gameNumber?:number,
  timer?:number,channel?:Channel,chatEpoch?:number,message?:string,readyNext?:boolean,
  action:string,key:string,team?:number,capacity?:number,code?:string,name?:string,seat?:number,id?:string,role?:Role,step?:number,
  language?:Language,packs?:Pack[],format?:CardFormat,mode?:Match,level?:Level,clue?:string,count?:number,word?:string
};
export class Problem extends Error {
  status:number;
  constructor(message:string,status=400) {super(message);this.status=status}
}
function check(value:unknown,message:string,status=400):asserts value{
  if(!value)throw new Problem(message,status);
}
function makePlayer(a:Action,now:number):Person{
  const name=typeof a.name==='string'?a.name.trim().replace(/\s+/g,' '):'';
  check(name.length>=1&&name.length<=16&&!/[\x00-\x1F\u202A-\u202E\u2066-\u2069]/.test(name),'Enter a nickname of 1–16 characters.');
  return {key:a.key,name,seen:now,side:-1};
}
function resetLeads(r:Room,keep=false){
  r.leads=[0,1].map(side=>{
    if(r.mode!=='duo')return -1;
    const current=r.leads[side];
    if(keep&&r.players[current]?.side===side)return current;
    return r.players.findIndex(p=>p.side===side);
  });
}
function randomizeTeams(r:Room){
  check(r.players.length>=2,'At least two players need to join.');
  // Shuffle seat numbers, keeping host rights, device transfers and chat
  // identities attached to the same players. Either color can get the extra seat.
  const seats=shuffle(r.players.map((_,i)=>i));
  let first=Math.random()<.5?0:1;
  const side=(i:number)=>(first+i)%2;
  if(seats.length===2){
    if(r.players[seats[0]].side===first&&r.players[seats[1]].side===1-first)first=1-first;
  }else{
    // Swapping colors alone would leave everyone with the same teammates.
    const previous=r.players[seats[0]].side;
    if(previous>=0&&seats.every((seat,i)=>r.players[seat].side===(previous+i)%2)){
      [seats[0],seats[1]]=[seats[1],seats[0]];
    }
  }
  r.leads=[-1,-1];
  seats.forEach((seat,i)=>{
    const team=side(i);
    r.players[seat].side=team;
    if(r.mode==='duo'&&i<2)r.leads[team]=seat;
  });
}
function configure(r:Room,a:Action){
  if(a.timer!==undefined){
    check(validTimer(a.timer),'Choose a listed turn timer.');
    r.timer=a.timer;
  }
  const mode=a.mode??r.mode;
  const size=a.capacity===undefined?r.capacity??4:a.capacity;
  check(Number.isInteger(size)&&size>=minPlayers(mode)&&size<=ROOM_LIMIT,
    'Choose between '+minPlayers(mode)+' and '+ROOM_LIMIT+' players.');
  check(size>=r.players.length,'The room already has more players than that.');
  check(size>=sizeFloor(mode,r.players.map(p=>p.side)),'Switch teams before reducing the room size.');
  r.capacity=size;
  if(a.packs!==undefined){
    check(isSelection(a.packs),'Choose at least one word pack.');
    r.packs=a.packs;r.language=languageFor(a.packs);
  }else if(a.language!==undefined){
    check(['en','hi','mix'].includes(a.language),'Pick a word pack.');
    r.language=a.language;r.packs=a.language==='mix'?defaultPacks:[a.language];
  }
  if(a.format!==undefined){
    check(a.format==='text'||a.format==='pictures','Choose Text or Pictures.');
    r.format=a.format;
  }
  if(a.mode!==undefined){
    check(a.mode==='duo'||a.mode==='captain','Choose Human Captains or AI Captain.');
    if(a.mode!==r.mode){r.mode=a.mode;resetLeads(r)}
  }
  if(a.level!==undefined){check(isLevel(a.level),'Unknown difficulty.');r.level=a.level}
  if(a.role!==undefined){check(a.role==='give'||a.role==='guess','Choose a role.');r.role=a.role}
}
function clearBoard(r:Room){
  if(!r.solo&&r.mode==='bot'){r.mode='captain';for(const p of r.players)p.side=-1}
  for(const p of r.players)delete p.readyNext;
  r.board=[];delete r.black;delete r.winner;r.groups=[];r.whiteGroups=[];r.handoff=false;r.history=[];r.turn=null;r.found=[[],[]];r.missed=[[],[]];r.phase='lobby';
}
export function createRoom(a:Action,now=Date.now()):Room{
  const r:Room={rules:2,watchToken:crypto.randomUUID(),timer:a.action==='solo'?0:defaultTimer,players:[makePlayer(a,now)],owner:0,mode:'captain',level:'casual',language:'mix',
    solo:a.action==='solo',phase:'lobby',role:'guess',leads:[0,2],starter:0,board:[],groups:[],
    turn:null,history:[],found:[[],[]],missed:[[],[]]};
  configure(r,a);
  // The creator may supply only previously displayed words. Ignore malformed
  // preferences and never accept an answer key or team assignments.
  if(Array.isArray(a.recentCards)){
    r.recent=a.recentCards.slice(-5).filter(cards=>Array.isArray(cards)&&cards.length===25&&
      cards.every(w=>typeof w==='string'&&/^[a-z-]{1,32}$/.test(w))).map(cards=>({cards,clues:[]}));
  }
  if(r.solo)r.mode='bot';
  resetLeads(r);
  if(r.solo)start(r,now);
  return r;
}

const local=(r:Room)=>r.mode!=='bot'&&r.players.length===1&&r.phase!=='lobby';
const teamFor=(r:Room,seat:number)=>local(r)?r.turn!.team:r.mode==='bot'?0:r.players[seat].side;
function nextCaptain(r:Room,side:number){
  const seats=r.players.map((_,i)=>i).filter(i=>teamFor(r,i)===side);
  return seats[(seats.indexOf(r.leads[side])+1)%seats.length];
}
const givesClue=(r:Room,seat:number)=>local(r)?r.mode==='duo'&&!r.turn!.clue:r.leads[teamFor(r,seat)]===seat;
const teamBot=(r:Room,team:number)=>r.mode==='bot'&&team===1;
const groupsFor=(r:Room,team:number)=>team===1&&r.whiteGroups?.length?r.whiteGroups:r.groups;
const targets=(r:Room,team:number)=>groupsFor(r,team).flatMap(g=>g.words);
const goal=(r:Room,team:number)=>targets(r,team).length;
const clueKey=(r:Room,s:string)=>r.language==='en'?clueWord(s):canonicalHindi(clueWord(s));
const hasClue=(r:Room,s:string)=>r.history.some(h=>clueKey(r,h.clue)===clueKey(r,s));
// Existing boards from the previous release have no black card. Finish those
// on their original tracks without exposing previously private moves.
function played(r:Room,team:number,word:string){
  return r.black?r.found.some(xs=>xs.includes(word))||r.missed.some(xs=>xs.includes(word)):
    r.found[team].includes(word)||r.missed[team].includes(word);
}
function groupHint(r:Room,team:number,excluded?:Set<string>){
  const used=new Set(r.history.map(h=>clueKey(r,h.clue)));
  const remaining=targets(r,team).filter(w=>!played(r,team,w));
  const legal=(word:string)=>!excluded?.has(word)&&!used.has(clueKey(r,word))&&!r.board.some(w=>conflicts(w,word,r.language!=='en'));
  const other=r.board.filter(w=>!remaining.includes(w)&&!played(r,team,w));
  const visual=r.format==='pictures';
  const matches=visual?depicts:connected;
  // Recount after every pick, including bonus guesses or gifts from the
  // opposite team. Older boards may predate new distractor associations.
  let best:{clue:string,count:number,intended:string[]}|undefined;
  for(const g of groupsFor(r,team)){
    const intended=remaining.filter(w=>matches(w,g.clue));
    const count=intended.length;
    if(count>(best?.count??0)&&legal(g.clue)&&
      !other.some(w=>matches(w,g.clue)))best={clue:g.clue,count,intended};
  }
  const recentClues=r.recent?.slice(0,-1).flatMap(d=>d.clues)??[];
  const rivals=new Set(targets(r,1-team).filter(w=>!played(r,1-team,w)));
  const quality=visual?undefined:clueQuality(remaining,other,r.black,recentClues);
  const tried=new Set<string>();
  const available=(clue:string)=>!tried.has(clue)&&legal(clue);
  const utility=(pick:NonNullable<typeof best>)=>pick.count-clueRisk(pick.clue,pick.intended,other,r.black,rivals,visual);
  let high=-Infinity;
  // Try broad clues first. Stop once even a perfect narrower clue cannot
  // improve the score. Bound retries on particularly ambiguous boards.
  if(best){
    high=utility(best);
    tried.add(best.clue);
  }
  for(let attempt=0;attempt<8;attempt++){
    const group=visual?pictureHint(remaining,other,r.black,available,r.language==='hi'):
      textHint(remaining,other,r.language,available,Math.max(0,Math.ceil(high)-1),quality);
    if(!group||group.count<high)break;
    tried.add(group.clue);
    const candidate={...group,intended:remaining.filter(w=>matches(w,group.clue))};
    const score=utility(candidate);
    if(score>high||(score===high&&quality&&best&&quality(group.clue)>quality(best.clue))){
      best=candidate;
      high=score;
    }
    if(high>=group.count)break;
  }
  return {best,legal,matches,remaining,other,rivals,visual};
}
function hint(r:Room,team:number){
  const group=groupHint(r,team);
  let {best}=group;
  const {legal,matches,remaining,other,rivals,visual}=group;
  const safe=(clue:string)=>legal(clue)&&!other.some(w=>matches(w,clue));
  // Compare cards still needed, since the starting team has an extra card.
  // Use only the opponent’s most recent turn to estimate their next run.
  const behind=remaining.length-rivals.size;
  const last=r.history.at(-1);
  const run=last&&last.team!==team?last.guesses.filter(g=>g.hit).length:0;
  const threatened=rivals.size===1||(behind>0&&(rivals.size<=3||run>=rivals.size));
  const ai=!!r.black&&(r.mode==='captain'||teamBot(r,team)||r.leads[team]===-1);
  const chase=ai&&(threatened||behind>=3);
  // Look for fresh connections while leaving earlier clues available for extra picks.
  if(r.black&&remaining.length>1&&best?.count!==remaining.length&&
    (chase||rivals.size<=3||remaining.length<=3||best?.count===1)){
    const closing=closingHint({targets:remaining,others:other,black:r.black,rivals,visual,
      language:r.language,legal,preferred:best,previous:r.history.filter(h=>h.team===team&&h.clue).map(h=>clueWord(h.clue))});
    if(closing&&(!chase||closing.count>=(best?.count??0)))best=closing;
  }
  if(!best){
    const fresh=newAssociation(remaining,other,r.black,r.language!=='en',safe,rivals);
    check(fresh.clue,'No unused clues remain. Start a fresh board.');
    best=fresh;
  }
  // A clue's number always describes its own cards. Only unfinished
  // earlier clues from this team can extend play beyond the normal bonus.
  if(chase){
    const prior=new Set(r.history.flatMap(h=>h.team===team&&h.clue?h.intended??[]:[]));
    const unfinished=remaining.filter(w=>prior.has(w)&&!best.intended.includes(w));
    const limit=Math.min(threatened?remaining.length:behind,best.count+unfinished.length);
    if(limit>best.count+1)return {...best,catchUp:limit};
  }
  return best;
}
type Option={clue:string,intended:string[]};
export type CaptainChoice=(board:{
  language:Language,black:string,opposing:string[],neutral:string[],options:Option[],
  tags?:Record<string,string[]>
})=>Promise<number>;

// Called before committing a newly generated AI turn. Keep special endgame
// calls and human suggestions local, and never replace a published clue.
export async function refineCaptain(r:Room,choose:CaptainChoice){
  const t=r.turn;
  if(!t?.intended?.length||!r.black||t.linked||t.catchUp||t.guesses.length||r.phase!=='round')return;
  const {team}=t;
  const open=r.board.filter(w=>!played(r,team,w));
  const opponents=new Set(targets(r,1-team).filter(w=>open.includes(w)));
  const own=new Set(targets(r,team));
  const others=open.filter(w=>!own.has(w));
  const needed=open.length-others.length;
  if(opponents.size===1||needed===t.count)return;
  const visual=r.format==='pictures';
  const risk=(pick:Option)=>clueRisk(pick.clue,pick.intended,others,r.black,opponents,visual);
  const options:Option[]=[{clue:t.clue,intended:t.intended}];
  const limit=risk(options[0]);
  const excluded=new Set([t.clue]);
  for(let i=0;i<5&&options.length<4;i++){
    const {best:alt}=groupHint(r,team,excluded);
    if(!alt)break;
    excluded.add(alt.clue);
    // Keep the opening widths checked at deal time, including the reply.
    if(alt.count<(r.history.length<2||needed>opponents.size?t.count:Math.max(1,t.count-1)))break;
    if(!r.history.length&&openingGap(r,alt)>1)continue;
    if(risk(alt)<=limit)options.push({clue:alt.clue,intended:alt.intended});
  }
  if(options.length<2)return;
  const start=Date.now();
  let index=0;
  try{
    index=await choose({language:r.language,black:r.black,opposing:[...opponents],
      neutral:others.filter(w=>!opponents.has(w)&&w!==r.black),options,
      ...(visual?{tags:Object.fromEntries(open.map(w=>[w,[...sceneTags(w)]]))}:{})});
  }catch{
    console.warn('Wordwave Workers AI unavailable, keeping local clue');
  }
  const elapsed=Math.max(0,Date.now()-start);
  if(t.deadline)t.deadline+=elapsed;
  if(t.due)t.due+=elapsed;
  if(!Number.isInteger(index)||index<=0||index>=options.length)return;
  const selected=options[index];
  Object.assign(t,selected,{count:selected.intended.length});
  rememberClue(r,t.clue);
  if(teamBot(r,team))planGuesses(r,t,Date.now());
}
// Check real clue links, not optional guesses. Cross-theme readings and
// hazards can change the counts even when both deals have matching groups.
function openingGap(r:Room,opening:Option){
  const {starter}=r;
  const count=opening.intended.length;
  const reply=(hits:string[])=>{
    const found:string[][]=[[],[]];
    found[starter]=hits;
    const guesses=hits.map(word=>({word,seat:-1,hit:true,side:starter}));
    const history:Recap[]=[{team:starter,clue:opening.clue,count,guesses,reason:'pass'}];
    return hint({...r,found,history},1-starter).intended.length;
  };
  return Math.max(Math.abs(count-reply([])),Math.abs(count-reply(opening.intended)));
}

function openingDeal(r:Room){
  const draw=()=>raceBoard(r.language!=='en',r.level,r.starter,r.packs,r.format,r.recent);
  let best=draw();
  if(r.mode!=='captain'&&!(r.mode==='bot'&&r.leads[0]===-1))return best;
  let gap=Infinity;
  // Retry only lopsided deals, keeping the closest playable board if a
  // limited pack can't improve. Never change the starter or weaken safety.
  for(let i=0;i<5&&gap>1;i++){
    const deal=i===0?best:draw();
    const preview={...r,...deal,recent:[...r.recent??[],{cards:deal.board,clues:[]}]};
    const difference=openingGap(preview,hint(preview,r.starter));
    if(difference<gap){best=deal;gap=difference}
  }
  return best;
}

function start(r:Room,now:number){
  clearBoard(r);
  r.gameNumber=(r.gameNumber??0)+1;
  // Reset all audiences together. The new game starts its own sequence
  // numbers, so old membership cutoffs must not hide its first messages.
  delete r.chat;
  for(const player of r.players)delete player.privateSince;
  // One server-side draw per board. Remember the streak across both rematch
  // paths, including a return to the lobby where starter itself is reset.
  const last=r.openingRun;
  const draw=crypto.getRandomValues(new Uint8Array(1))[0]&1;
  r.starter=last&&last.length>=2?1-last.side:draw;
  r.openingRun={side:r.starter,length:last?.side===r.starter?last.length+1:1};
  if(r.mode==='captain'||(r.mode==='duo'&&r.players.length===1))resetLeads(r);
  else if(r.players.length===1)r.leads[0]=r.role==='guess'?-1:0;
  const deal=openingDeal(r);
  const clues=[...deal.groups,...deal.whiteGroups].map(g=>g.clue);
  r.recent=[...(r.recent??[]).slice(-4),{cards:deal.board,clues}];
  r.board=deal.board;r.black=deal.black;r.groups=deal.groups;r.whiteGroups=deal.whiteGroups;r.phase='round';
  begin(r,r.starter,now);
}
function rememberClue(r:Room,clue:string){
  const clues=r.recent?.at(-1)?.clues;
  const word=clueWord(clue);
  if(clues&&clues.length<40&&!clues.includes(word))clues.push(word);
}
function begin(r:Room,team:number,now:number){
  // A queue belongs only to the turn immediately before this one.
  const next=r.turn?.queued;
  const turn:Turn={id:crypto.randomUUID(),team,clue:'',count:0,guesses:[],plan:[],due:0};
  r.turn=turn;
  r.handoff=local(r)&&(r.mode==='duo'||r.history.length>0);
  if(r.mode==='captain'||(r.mode==='bot'&&(team===1||r.leads[team]===-1)))Object.assign(turn,hint(r,team));
  else if(next?.team===team&&r.leads[team]>=0&&!hasClue(r,next.clue)){
    // The opponent may have uncovered one of the selected cards.
    const remaining=goal(r,team)-r.found[team].length;
    const count=next.cards?.filter(w=>!played(r,team,w)).length??Math.min(next.count,remaining);
    if(count>0){turn.clue=next.clue;turn.count=count}
  }
  if(turn.clue)rememberClue(r,turn.clue);
  if(teamBot(r,team)||(turn.clue&&r.solo&&r.leads[team]>=0))planGuesses(r,turn,now);
  else startPhaseClock(r,turn,now);
}
// A clue and the team's guesses are separately timed phases. Only entering
// a phase grants its full allowance. Passing the device does not spend time.
function startPhaseClock(r:Room,t:Turn,now:number){
  delete t.deadline;delete t.pausedMs;
  if(!r.timer)return;
  if(r.handoff)t.pausedMs=r.timer*1000;
  else t.deadline=now+r.timer*1000;
}
// The guessing bot has only a clue, the public unplayed cards and its own
// past clues. Its ranking never receives the answer key or the other team's moves.
function planGuesses(r:Room,t:Turn,now:number){
  const open=r.board.filter(w=>!played(r,t.team,w));
  const opponent=teamBot(r,t.team);
  const strength=opponent?r.level:'sharp';
  const ranked=rankCards(clueWord(t.clue),open,strength,Math.random,r.format==='pictures');
  t.plan=ranked.slice(0,t.linked??t.count);
  // Revisit unfinished public clues for optional picks.
  // The guesser never receives the captain's list of targets.
  const limit=t.catchUp??t.count+1;
  for(let i=r.history.length-1;i>=0&&t.plan.length<limit;i--){
    const prior=r.history[i];
    if(prior.team!==t.team||!prior.clue)continue;
    const missing=(prior.linked??prior.count)-prior.guesses.filter(g=>g.hit).length;
    if(missing<=0)continue;
    const extras=ranked.filter(w=>!t.plan.includes(w));
    if(!extras.length)break;
    const picks=rankCards(clueWord(prior.clue),extras,strength,Math.random,r.format==='pictures');
    t.plan.push(...picks.slice(0,Math.min(missing,limit-t.plan.length)));
  }
  delete t.deadline;
  t.due=now+(opponent?1250:950);
}
function finish(r:Room,t:Turn,reason:Finish,now:number,winner?:number){
  const {team,clue,count,guesses,intended}=t;
  r.history.push({team,clue,count,intended,...(t.linked?{linked:t.linked}:{}),guesses,reason});
  if(winner!==undefined){
    delete t.queued;delete t.deadline;delete t.pausedMs;
    r.winner=winner;r.phase='end';t.plan=[];t.due=0;r.handoff=false;return;
  }
  begin(r,1-team,now);
}
function reveal(r:Room,t:Turn,seat:number,word:string,now:number){
  const {team}=t,other=1-team;
  check(r.board.includes(word)&&!played(r,team,word),'Choose an open card.');
  const side:Side=word===r.black?'black':targets(r,team).includes(word)?team:
    r.black&&targets(r,other).includes(word)?other:'neutral';
  t.guesses.push({word,seat,hit:side===team,side});
  if(side==='black')return finish(r,t,'black',now,other);
  if(side==='neutral'){
    r.missed[team].push(word);
    return finish(r,t,'miss',now);
  }
  r.found[side].push(word);
  if(r.found[side].length===goal(r,side))return finish(r,t,'win',now,side);
  if(side!==team)return finish(r,t,'opponent',now);
  // Old in-flight win attempts used count as the goal, linked as the clue.
  if(t.guesses.length>=(t.catchUp??(t.linked??t.count)+1))finish(r,t,'bonus',now);
  else if(seat<0&&t.plan.length===0)finish(r,t,'pass',now);
}
// Advance once, when the first authenticated request observes expiry.
function timedOut(r:Room,now:number){
  const t=r.turn;
  if(r.phase!=='round'||!t?.deadline||now<t.deadline)return false;
  finish(r,t,'timeout',now);
  return true;
}
function advance(r:Room,now:number,skip=false){
  if(timedOut(r,now))return true;
  const t=r.turn;
  if(!t||!t.due||r.phase!=='round')return false;
  let changed=false;
  while(r.turn===t&&t.due&&(skip||t.due<=now)){
    const time=skip?now:t.due;
    t.due=time+850;
    reveal(r,t,-1,t.plan.shift()!,now);
    changed=true;
  }
  return changed;
}
const hostVacant=(r:Room,now:number)=>r.owner<0||now-r.players[r.owner].seen>=55_000;
function canContinue(r:Room,seat:number){
  if(r.phase==='lobby'||seat!==r.owner||r.solo||r.mode==='bot')return false;
  const sides=r.players.filter((_,i)=>i!==seat).map(p=>p.side);
  return [0,1].every(side=>sides.filter(s=>s===side).length>=(r.mode==='duo'?2:1));
}
function remove(r:Room,seat:number){
  check(Number.isInteger(seat)&&r.players[seat],'This seat is empty.');
  const keep=canContinue(r,seat);
  if(r.turn?.queued&&r.leads[r.turn.queued.team]===seat)delete r.turn.queued;
  r.players.splice(seat,1);
  r.leads=r.leads.map(i=>i===seat?-1:i>seat?i-1:i);
  if(r.owner===seat)r.owner=-1;
  else if(r.owner>seat)r.owner--;
  if(keep){
    // Seats shift on departure. Keep completed picks attributed correctly,
    // including the final turn which can also be in the history.
    const guesses=new Set([...r.history.flatMap(h=>h.guesses),...(r.turn?.guesses??[])]);
    for(const g of guesses)if(g.seat>=seat)g.seat=g.seat===seat?-2:g.seat-1;
    resetLeads(r,true);
    return;
  }
  clearBoard(r);resetLeads(r,true);r.starter=0;
}
// Only the server chooses the audience. In human-led games, each captain
// belongs to the shared captain pair and never to a guesser conversation.
const streams=['red','blue','captains'] as const;
function privateGroups(r:Room):Record<PrivateStream,Person[]>{
  const groups:Record<PrivateStream,Person[]>={red:[],blue:[],captains:[]};
  if(r.solo||local(r)||r.mode==='bot')return groups;
  const captains=r.mode==='duo'?r.leads.map(i=>r.players[i]):[];
  if(captains[0]?.side===0&&captains[1]?.side===1)groups.captains=captains;
  // An AI captain takes no human seat. Count only the people who can chat.
  for(const [side,key] of (['red','blue'] as const).entries()){
    const guessers=r.players.filter(p=>p.side===side&&!captains.includes(p));
    if(guessers.length>=2)groups[key]=guessers;
  }
  return groups;
}
function privateStream(r:Room,person:Person){
  const groups=privateGroups(r);
  return streams.find(key=>groups[key].includes(person));
}
// Keep continuing guessers' history and exclude older messages for new members.
// When either captain changes, both get a fresh conversation. Epochs reject
// late private sends addressed to a previous group, including after a retry.
function updateGroups(r:Room,before:ReturnType<typeof privateGroups>){
  const after=privateGroups(r);
  for(const key of streams){
    const group=after[key],old=before[key];
    if(group.length===old.length&&group.every((p,i)=>p===old[i]))continue;
    const chat=r.chat??={room:[],pairs:true};
    const threads=chat.private??={};
    const thread=threads[key]??={epoch:0,lines:[]};
    thread.epoch++;
    for(const p of group)if(key==='captains'||!old.includes(p)){
      p.privateSince=thread.lines.at(-1)?.seq??0;
    }
  }
}
function post(r:Room,a:Action,seat:number,now:number){
  check(!r.solo&&!local(r),'Chat is available in online rooms.');
  check(a.gameNumber===(r.gameNumber??0),'The game changed. Refresh the room before sending.',409);
  check(a.channel==='room'||a.channel==='team'||a.channel==='captains','Choose a chat channel.');
  const p=r.players[seat];
  const chat=r.chat??={room:[],pairs:true};
  let list=chat.room;
  if(a.channel!=='room'){
    const stream=privateStream(r,p);
    if(a.channel==='captains')check(stream==='captains','Only the two human captains can chat here.',403);
    else check(stream==='red'||stream==='blue','Team chat requires at least two guessers on your side.',403);
    const threads=chat.private??={};
    const thread=threads[stream]??={epoch:0,lines:[]};
    check(a.team===p.side&&a.chatEpoch===thread.epoch,'The chat members changed. Reopen chat before sending.',409);
    list=thread.lines;
  }
  if(a.action==='react'){
    const emoji=a.reaction;
    check(emoji&&reactionChoices.includes(emoji)&&typeof a.active==='boolean','Choose a reaction.');
    const line=list.find(m=>m.seq===a.seq);
    check(line&&(a.channel==='room'||line.seq>(p.privateSince??0)),'Message no longer available.',409);
    // A stable author follows a device transfer, never a reused seat.
    const author=p.author??=crypto.randomUUID();
    const reactions=line.reactions??={};
    const people=new Set(reactions[emoji]);
    if(a.active)people.add(author);else people.delete(author);
    if(people.size)reactions[emoji]=[...people];else delete reactions[emoji];
    return;
  }
  const text=typeof a.message==='string'?a.message.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,' ').trim():'';
  check(text.length>0&&text.length<=chatLength,'Write a message of up to '+chatLength+' characters.');
  p.author??=crypto.randomUUID();
  list.push({seq:(list.at(-1)?.seq??0)+1,sentAt:now,text,name:p.name,author:p.author,
    side:p.side,captain:r.mode==='duo'&&r.leads[p.side]===seat});
  if(list.length>chatLimit)list.shift();
}
function visibleChat(r:Room,me:number){
  if(me<0)return {access:null,epoch:0,room:[],team:[],captains:[]};
  const p=r.players[me];
  const clean=({author,reactions,...line}:ChatLine)=>({
    ...line,mine:author===p.author,
    reactions:reactionChoices.flatMap(emoji=>{
      const people=reactions?.[emoji];
      return people?.length?[{emoji,count:people.length,mine:!!p.author&&people.includes(p.author)}]:[];
    })
  });
  const stream=privateStream(r,p);
  const thread=stream?r.chat?.private?.[stream]:undefined;
  const messages=(thread?.lines??[]).filter(m=>m.seq>(p.privateSince??0)).map(clean);
  const access:Exclude<Channel,'room'>|null=stream==='captains'?'captains':stream?'team':null;
  return {
    access,epoch:thread?.epoch??0,
    room:r.solo||local(r)?[]:(r.chat?.room??[]).map(clean),
    team:access==='team'?messages:[],captains:access==='captains'?messages:[]
  };
}

export function act(r:Room,a:Action,now=Date.now()){
  check(a.key!==r.watchToken,'Viewer links are read-only.',403);
  const needsToken=!r.watchToken;
  // An existing AI pair may have an inactive thread from a different lineup.
  // Treat the two players as newly admitted, preserving other conversations.
  const upgrade=!!r.chat&&!r.chat.pairs;
  if(upgrade&&r.chat){
    if(r.mode==='captain'){
      const previous=privateGroups(r);
      if(previous.red.length===2)previous.red=[];
      if(previous.blue.length===2)previous.blue=[];
      updateGroups(r,previous);
    }
    r.chat.pairs=true;
  }
  // Compare actual people, not seat numbers, which may shift when someone leaves.
  const before=['randomize','team','leader','remove','leave','settings','start','local','restart','lobby'].includes(a.action)
    ?privateGroups(r):null;
  const changed=applyAction(r,a,now);
  if(changed&&before)updateGroups(r,before);
  if(needsToken)r.watchToken=crypto.randomUUID();
  return changed||upgrade||needsToken;
}
function validateClue(r:Room,a:Action,team:number){
  const clue=typeof a.clue==='string'?a.clue.trim():'';
  const word=clueWord(clue);
  check(clue.length<=24&&word.length>=2&&/^[a-zA-Z]+(?:[-‑.'’][a-zA-Z]+)*\.?$/.test(clue),
    'Give one word of up to 24 characters with at least two English letters.');
  // Picture labels are hidden until a guess. A clue can describe any visible detail.
  check(r.format==='pictures'||!r.board.some(w=>conflicts(w,word,r.language!=='en')||conflicts(w,clue.toLowerCase(),r.language!=='en')),'Choose a clue that isn’t on the board.');
  check(!hasClue(r,clue),'That clue has already been used. Try a different word.');
  const remaining=goal(r,team)-r.found[team].length;
  check(typeof a.count==='number'&&Number.isInteger(a.count)&&a.count>0&&a.count<=remaining,'Pick a number from 1 to '+remaining+'.');
  return {clue,count:a.count};
}
function applyAction(r:Room,a:Action,now:number){
  check(r.rules===2,'This game used the old rules. Start a new board.',410);
  // Keep any match already in progress on its original sides. Old lobbies
  // and new arrivals choose their teams explicitly.
  r.players.forEach((p,i)=>{
    if(p.side===undefined)p.side=r.phase==='lobby'?-1:r.mode==='duo'?Math.floor(i/2):i%2;
  });
  // Existing co-op rounds can finish. Their next lobby uses AI Captain.
  if(!r.solo&&r.mode==='bot'&&r.phase==='lobby'){r.mode='captain';resetLeads(r)}
  const seat=r.players.findIndex(p=>p.key===a.key);
  if(a.action==='redeem'){
    check(seat===-1,'This device already has a seat in this room.');
    const player=r.players.find(p=>p.transfer && p.transfer.expires>now && p.transfer.token===a.token);
    if(!player)throw new Problem('Invalid or expired transfer code. Get a new code on your original device.');
    // Rotate the credential in place. Team membership, authorship and host rights stay intact.
    player.key=a.key;
    player.seen=now;
    delete player.transfer;
    advance(r,now);
    return true;
  }
  if(a.action==='join'&&seat===-1){
    check(!r.solo&&r.phase==='lobby','This game has already started.');
    check(r.players.length<(r.capacity??4),'Room full. Ask the host to increase the player count.');
    const player=makePlayer(a,now);
    check(!r.players.some(p=>p.name.toLowerCase()===player.name.toLowerCase()),'That nickname is taken.');
    r.players.push(player);
    return true;
  }
  check(seat>=0,'Your seat is no longer in this room.',403);
  if(a.action==='claimHost'){
    check(seat!==r.owner&&hostVacant(r,now),'The room already has an active host.',409);
    r.owner=seat;
    r.players[seat].seen=now;
    return true;
  }
  const ping=now-r.players[seat].seen>14000;
  if(ping||a.action!=='sync')r.players[seat].seen=now;
  if(a.action==='sync'||a.action==='join')return advance(r,now)||ping;
  if(a.action==='transfer'||a.action==='cancelTransfer'){
    if(a.action==='transfer'){
      const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const token=Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n%32]).join('');
      r.players[seat].transfer={token,expires:now+300_000};
    }else delete r.players[seat].transfer;
    advance(r,now);
    return true;
  }
  if(a.action==='leave'){remove(r,seat);return true}
  if(a.action==='chat'||a.action==='react'){post(r,a,seat,now);advance(r,now);return true}
  if(a.action==='nextReady'){
    check(r.phase==='end'&&r.turn?.id===a.id&&typeof a.readyNext==='boolean','Check the current game.');
    r.players[seat].readyNext=a.readyNext;return true;
  }
  if(a.action==='team'){
    check(r.phase==='lobby'&&!r.solo,'Teams are locked during a game.');
    const side=a.team;
    check(side===0||side===1||side===-1,'Choose Red or Blue.');
    if(side!==-1&&r.players[seat].side!==side){
      check(r.players.filter(p=>p.side===side).length<teamLimit(r.capacity??4),'That team is full. Pick the other team.');
    }
    r.players[seat].side=side;resetLeads(r,true);return true;
  }
  const host=seat===r.owner;
  if(['randomize','start','settings','local','lobby','restart','remove','leader'].includes(a.action)){
    check(host,'Only the host can do that.');
    if(a.action==='lobby'){
      check(!r.solo,'Exit practice to create a room.');
      clearBoard(r);resetLeads(r);r.starter=0;return true;
    }
    if(a.action==='restart'){
      check(r.phase==='end'&&r.turn?.id===a.id,'Finish this game first.');
      if(r.solo)configure(r,{action:a.action,key:a.key,role:a.role});
      else if(r.mode==='bot'){clearBoard(r);resetLeads(r);return true}
      else if(r.mode==='duo'&&!local(r))r.leads=[nextCaptain(r,0),nextCaptain(r,1)];
      start(r,now);return true;
    }
    check(r.phase==='lobby','This game has already started.');
    if(a.action==='randomize'){randomizeTeams(r);return true}
    if(a.action==='remove'){
      check(typeof a.seat==='number'&&a.seat!==seat&&r.players[a.seat]?.name===a.name,'Check the player list.');
      remove(r,a.seat);return true;
    }
    if(a.action==='leader'){
      check(r.mode!=='captain','The AI gives clues for both teams.');
      check(typeof a.seat==='number'&&Number.isInteger(a.seat)&&r.players[a.seat],'Choose a player.');
      check(r.players[a.seat].side>=0,'That player needs to choose a team.');
      if(a.name!==undefined)check(r.players[a.seat].name===a.name,'Check the player list.');
      r.leads[teamFor(r,a.seat)]=a.seat;return true;
    }
    if(a.action==='settings'){configure(r,a);return true}
    if(a.action==='local'){
      check(r.mode!=='bot'&&r.players.length===1,'Start one-device play before others join.');
      start(r,now);return true;
    }
    const issue=startIssue(r.mode,r.players.map(p=>p.side));
    check(!issue,issue);
    resetLeads(r,true);
    start(r,now);return true;
  }
  const t=r.turn;
  check(r.phase==='round'&&t&&t.id===a.id,'The turn has changed. Check the board again.');
  // A late move settles the expired turn and never touches the new one.
  if(timedOut(r,now))return true;
  if(a.action==='ready'){
    check(local(r)&&r.handoff,'This team is already playing.');
    if(t.pausedMs){t.deadline=now+t.pausedMs;delete t.pausedMs}
    r.handoff=false;return true;
  }
  check(!r.handoff,'Pass the device to the next team first.');
  if(a.action==='skip'){
    check(host&&t.due,'There is no computer turn to skip.');
    return advance(r,now,true);
  }
  const team=teamFor(r,seat);
  const giver=givesClue(r,seat);
  if(a.action==='queueClue'||a.action==='cancelClue'){
    check(giver&&!local(r)&&team!==t.team,'Only the waiting captain can queue a clue.');
    if(a.action==='cancelClue'){delete t.queued;return true}
    const {clue,count}=validateClue(r,a,team);
    check(!t.clue||clueKey(r,clue)!==clueKey(r,t.clue),'That clue is already in play.');
    if(a.cards!==undefined){
      const own=targets(r,team);
      check(Array.isArray(a.cards)&&a.cards.length===count&&new Set(a.cards).size===count&&
        a.cards.every(w=>own.includes(w)&&!played(r,team,w)),'Select only your remaining cards.');
    }
    t.queued={team,clue,count,cards:a.cards};
    return true;
  }
  check(team===t.team,'Wait for your team’s turn.');
  if(a.action==='clue'){
    check(giver&&!t.clue,'Only the clue-giver can send one clue per turn.');
    const {clue,count}=validateClue(r,a,team);
    // The active captain has priority. Never reveal a private queued word
    // by refusing it as a duplicate before it has actually been played.
    if(t.queued&&clueKey(r,t.queued.clue)===clueKey(r,clue))delete t.queued;
    t.clue=clue;t.count=count;rememberClue(r,clue);
    if(local(r)){
      // Split the captain and guesser views and invalidate any late captain actions.
      t.id=crypto.randomUUID();r.handoff=true;
    }
    if(!local(r)&&r.players.length===1)planGuesses(r,t,now);
    else startPhaseClock(r,t,now);
    return true;
  }
  check(!giver&&!t.due&&t.clue,'Wait for your clue before guessing.');
  check(a.action==="guess"||a.action==="pass","Pick one card or end your turn.");
  // Recheck the turn and step on every database retry. Two people tapping
  // at once can never spend two guesses on an outdated board.
  check(a.step===t.guesses.length,'A teammate just played. Check the board.',409);
  if(a.action==='pass'){finish(r,t,'pass',now);return true}
  check(a.action==='guess'&&typeof a.word==='string','Pick one card.');
  reveal(r,t,seat,a.word,now);return true;
}

// A suggested clue goes to a human captain. Never send the private record
// of what the bot would have chosen or attribute their final clue to the bot.
function suggestion(r:Room,team:number){
  const {clue,count}=hint(r,team);
  return {clue,count};
}
export function project(r:Room,key:string,code:string,revision:number,now=Date.now(),viewer=false){
  // A viewer is never a player, including in a room with a vacant host (-1).
  const me=viewer?-2:r.players.findIndex(p=>p.key===key);
  if(viewer)check(!!r.watchToken&&r.watchToken===key,'Invalid viewer link.',403);
  else check(me>=0,'Your seat is no longer in this room.',403);
  const team=viewer?-1:teamFor(r,me),t=r.turn,end=r.phase==='end',mine=t?.team===team&&!r.handoff;
  const giver=!viewer&&givesClue(r,me),last=r.history.at(-1),showKey=!viewer&&((giver&&!r.handoff)||end);
  const shared=!!r.black,visible=shared||mine||end;
  const winner=end?(r.winner??t!.team):undefined;
  const history=r.history.map(h=>({
    ...(end&&!viewer&&h.intended?{intended:h.intended.map(word=>({
      word,connection:r.format==='pictures'?undefined:clueConnection(word,h.clue),
    }))}:{}),
    team:h.team,points:h.guesses.filter(g=>g.hit).length,reason:h.reason,
    // Older rooms stored a win target in count and the clue size in linked.
    clue:shared||h.team===team||end?h.clue:'',count:shared||h.team===team||end?(h.linked??h.count):0,
    guesses:shared||h.team===team||end?h.guesses:[]
  }));
  const guesses=t&&visible?t.guesses:[];
  const picks=(moves:Guess[],byTeam:number)=>moves.map(g=>({
    word:g.word,seat:g.seat,byTeam,side:g.side??(g.hit?byTeam:'neutral')
  }));
  const revealed=[...history.flatMap(h=>picks(h.guesses,h.team)),...(end||!t?[]:picks(guesses,t.team))];
  return {
    packs:r.packs??(r.language==='en'?['en' as const]:defaultPacks),format:r.format??'text',
    queued:!end&&giver&&t?.queued?.team===team?t.queued:undefined,
    viewer,watchToken:viewer?undefined:r.watchToken,
    canClaim:!viewer&&me!==r.owner&&hostVacant(r,now),
    keepsMatch:!viewer&&canContinue(r,me),
    transfer:!viewer&&(r.players[me].transfer?.expires??0)>now?r.players[me].transfer:undefined,
    chat:visibleChat(r,me),serverNow:now,timer:r.timer??0,gameNumber:r.gameNumber??(r.turn?1:0),
    revision,me,team,code,giver,capacity:r.capacity??4,local:local(r),handoff:!viewer&&!!r.handoff,language:r.language,owner:r.owner,level:r.level,mode:r.mode,solo:r.solo,
    lastTurn:!viewer&&r.handoff&&last&&(r.mode==='captain'||giver)?history.at(-1):undefined,
    phase:r.phase,leads:r.leads,role:r.role,goals:[goal(r,0),goal(r,1)],goal:viewer?0:goal(r,team),score:r.found.map(x=>x.length),
    players:r.players.map((p,i)=>({name:p.name,readyNext:!!p.readyNext,team:teamFor(r,i),online:now-p.seen<40000})),
    board:r.board,shared,winner,starter:r.starter,revealed,found:r.found[team]??[],missed:r.missed[team]??[],
    targets:giveTargets(r,team,showKey),opposing:giveTargets(r,1-team,showKey&&shared),
    black:showKey?r.black:undefined,
    turn:t?{id:t.id,team:t.team,computer:!!t.due,deadline:t.deadline??0,pausedMs:t.pausedMs??0,
      clue:visible?t.clue:'',count:visible?(t.linked??t.count):0,
      ...(visible&&t.catchUp?{catchUp:t.catchUp}:{}),guesses,
      suggestion:r.mode==='bot'&&r.players.length===1&&giver&&mine&&!t.clue&&!end?suggestion(r,team):undefined}:null,
    history
  };
}
// Preserve board order so the positions of targets never disclose their groups.
function giveTargets(r:Room,team:number,show:boolean){
  if(!show)return [];
  const all=targets(r,team);
  return r.board.filter(w=>all.includes(w));
}
export type View=ReturnType<typeof project>;
