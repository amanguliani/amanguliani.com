import './globals.css';
import {hapticEvent,incomingChat,vibrate} from './haptics';
import './welcome.css';
import './room-tools.css';
import './dark.css';
import {clueWord} from '../game/clues';
import {
  useState,useRef,useEffect,useCallback, type ReactNode,type FormEvent
} from 'react';
import {
  Shuffle, Eye, Vibrate, VibrateOff, MonitorSmartphone, Bot, Check, Skull, Image as Picture, Type, CircleHelp, ChevronDown, ChevronLeft, ChevronRight, Crown, DoorOpen, Gamepad2, Link2,
  LoaderCircle, Lightbulb, History, LogIn, LogOut, Maximize, Minimize, Plus, RefreshCw,
  Send, Trophy, UserRound, UsersRound, Volume2, VolumeX, X, Zap, WifiOff
} from 'lucide-react';
import {clueLog} from '../game/clue-log';
import {type ChatUpdate,Chat,NextGame,Roster,pickedBy,TimerChoice,TurnClock} from './room-tools';
import {defaultTimer,validTimer,type Channel} from '../game/social';
import {DeckArt, Mascot, Logo} from './scenery';
import type {Language} from '../game/hindi';
import type { View, Action } from '../game/engine';
import {defaultPacks,PACKS,packNames,isSelection,languageFor,type Pack,type CardFormat} from '../game/packs';
import {pictures,sceneAlt,sceneTags,pictureThemes} from '../game/pictures';
import {levelNames,levels,isLevel,type Level} from '../game/difficulty';
import {ROOM_LIMIT,sizeFloor,startIssue,teamLimit} from '../game/players';

type Modal='viewer'|'transfer'|'resume'|'clues'|'roster'|'practice'|'create'|'join'|'help'|'leave'|'lobby'|'history'|'invite'|'remove'|null;
type Move = Omit<Action,'key'>;
type SendMove=(m:Move)=>Promise<void>;
const names=(r:View)=>r.mode==='bot'?[r.viewer?'Player':r.solo?'You':'Your team','AI']:['Red','Blue'];
const roomURL=(code:string)=>window.location.origin+window.location.pathname+'?room='+code;
const watchURL=(r:View)=>window.location.origin+window.location.pathname+'?watch#'+r.watchToken;
const pretty=(s:string)=>s?s[0].toUpperCase()+s.slice(1):'';
const keyOf=(code:string)=>'wordwave.room.'+code;
const saved=(k:string)=>{try{return localStorage.getItem(k)||''}catch{return ''}};
const save=(k:string,v:string)=>{try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch{}};

// Only public text cards are retained. Refreshing or transferring a seat
// should not consume another slot in the five-board history.
function recentBoards():string[][]{
  try{
    const boards=JSON.parse(saved('wordwave.boards'));
    return Array.isArray(boards)?boards.filter(row=>Array.isArray(row)&&row.length===25&&
      row.every(w=>typeof w==='string'&&/^[a-z-]{1,32}$/.test(w))).slice(-5):[];
  }catch{return []}
}

class GameError extends Error {
  status:number;
  constructor(s:string,n:number){super(s);this.status=n}
}
async function request(a:Action):Promise<View>{
  const started=Date.now();
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),9500);
  try{
    const res=await fetch('/api/game',{method:'POST',body:JSON.stringify(a),headers:{'Content-Type':'application/json'},signal:c.signal,cache:'no-store'});
    const data=await res.json() as View & {error?:string};
    if(!res.ok)throw new GameError(data.error||'Try again.',res.status);
    // Translate the server deadline to the device clock for display only.
    if(data.transfer)data.transfer.expires+=Date.now()-data.serverNow;
    if(data.turn?.deadline){
      const received=Date.now();
      data.turn.deadline+=received-data.serverNow-Math.min(400,(received-started)/2);
    }
    return data;
  }catch(e){
    if(e instanceof GameError)throw e;
    throw new GameError('Connection lost. Check your signal and try again.',0)
  }finally{clearTimeout(timer)}
}
function Dialog({children,close,title,move}:{children:ReactNode,close:()=>void,title:string,move?:(delta:number)=>void}){
  const d=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=d.current!; el.showModal(); el.querySelector('input')?.focus(); return ()=>el.close()},[]);
  return <dialog ref={d} onKeyDown={e=>{
    if(move&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
      e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
    }
  }} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} aria-label={title}>
    <div className="dialog-inside">
      <button type="button" className="icon close" aria-label="Close" onClick={close}><X size={20}/></button>
      <h2>{title}</h2>{children}
    </div>
  </dialog>
}
// Wrap only at a syllable boundary when a compact card cannot fit its label.
const wrapAt=new Map<string,number>([
  ['Indradhanush',5],['Madhumakkhi',5],['Mombatti',3],['Pichkari',4],['Gubbaara',3],
  ['Chammach',4],['Rasgulla',3],['Golgappa',3],['Shikshak',4],['Baansuri',4],['Darwaaza',3],
  ['Dastaana',3],['Kabootar',5],['Chattaan',4],['Machhuaara',6],['Angoothi',6],['Singhasan',4],
  ['Chingaari',4],['Khargosh',4],['Dhoomketu',5],['Machhar',3],['Bhanwra',4],['Taaraazu',3],
  ['Almaari',2],['Makkhan',3],['Satellites',5],['Satellite',5],['Treasure',4],['Umbrella',3],
  ['Computer',3],['Mushroom',4],['Elephant',3],['Marshmallow',5],['Mountain',4],['Backpack',4],
  ['Director',5],['Passport',4],['Suitcase',4],['Hospital',3],['Medicine',4],['Confetti',3],
  ['Chocolate',5],['Keyboard',3],['Building',5],['Calendar',3],['Helicopter',4],['Lightning',5],
  ['Ambulance',4],['Blanket',4],['Diamond',3],['Country',4],['Thunder',4],['Chicken',5],
  ['Indradhanush',5],['Mombatti',3],['Pichkari',4],['Gubbaara',3],['Chammach',4],
  ['Rasgulla',3],['Golgappa',3],['Shikshak',4],['Baansuri',4],['Darwaaza',3],
  ['Dastaana',3],['Kabootar',5],['Chattaan',4],['Machhuaara',5],['Angoothi',5],
  ['Singhasan',5],['Chingaari',4],['Khargosh',4],['Khazaana',5],['Madhumakkhi',5],['Dhoomketu',5]
]);
function label(text:string){
  const pos=wrapAt.get(text);
  if(!pos)return text;
  return <>{text.slice(0,pos)}<wbr/>{text.slice(pos)}</>;
}
function Word({word}:{word:string}){
  if(word.includes('-'))return <span className={'single-word compound'+(word.length>13?' long':'')}>
    {pretty(word).split('-').map((part,i,parts)=><span key={i}>{part}{i<parts.length-1&&<>-<wbr/></>}</span>)}
  </span>;
  return <span className="single-word">{label(pretty(word))}</span>;
}
function PackChoice({packs,disabled,choose}:{packs:Pack[],disabled:boolean,choose:(v:Pack[])=>void}){
  return <div className="option-set word-options">
    <div className="label">Word packs <span>{packs.includes('duet')?'Duet · Hyphenated':'Mix and match'}</span></div>
    <div className="pack-options" role="group" aria-label="Word packs">
      {PACKS.map(p=>{
        const on=packs.includes(p);
        return <button key={p} type="button" aria-label={packNames[p]} title={p==='duet'?'Hyphenated English words':p==='hi'?'Hindi in English letters':'English words'} disabled={disabled||(on&&packs.length===1)}
          aria-pressed={on} onClick={()=>choose(on?packs.filter(q=>q!==p):[...packs,p])}>
          {on&&<Check size={15}/>}{packNames[p]}
        </button>
      })}
    </div>
  </div>
}
function FormatChoice({format,disabled,choose}:{format:CardFormat,disabled:boolean,choose:(v:CardFormat)=>void}){
  return <div className="option-set format-options">
    <div className="label">Card style</div>
    <div className="segments" role="group" aria-label="Card style">
      <button type="button" aria-pressed={format==='text'} disabled={disabled} onClick={()=>choose('text')}><Type size={17}/>Text</button>
      <button type="button" aria-pressed={format==='pictures'} disabled={disabled} onClick={()=>choose('pictures')}><Picture size={17}/>Pictures</button>
    </div>
  </div>
}
function Difficulty({value,disabled,choose}:{value:Level,disabled:boolean,choose:(level:Level)=>void}){
  return <div className="option-set difficulty">
    <div className="label">Difficulty</div>
    <div className="segments" role="group" aria-label="Difficulty">
      {levels.map(level=><button type="button" key={level} disabled={disabled} aria-pressed={value===level}
        onClick={()=>choose(level)}>{levelNames[level]}</button>)}
    </div>
  </div>
}
function PictureSample(){
  return <div className="picture-sample">
    <div>{['rocket','fish','wave'].map(w=><img key={w} alt={sceneAlt(w)} src={pictures[w]}/>)}</div>
    <span>Clue any detail. Tap a picture to zoom.</span>
  </div>
}
function Help({language}:{language:Language}){
  return <div className="guide">
    <p>Find all your team’s words to win. A random draw decides who starts with <b>9 cards</b>. The other team has <b>8</b>. If one color starts twice in a row, the other color starts the next game in that room.</p>
    <p>The player count includes the host. Join Red or Blue in the lobby. You can switch until play begins. Keep the teams within one player of each other.</p>
    <p><b>AI Captain</b> gives Red and Blue different clues. Everyone on the active team can guess. The number tells you how many words the clue connects.</p>
    {language==='en'?<div className="example"><b>Fruit · 3</b><span>Apple</span><span>Mango</span><span>Grape</span></div>:
      <div className="example"><b>Fruit · 3</b><span>Apple</span><span>Aam</span><span>Kela</span></div>}
    <p><b>Watch out for the black card.</b> Pick it and the other team wins immediately. Captains can see it marked with a skull.</p>
    <p><b>Guess one at a time.</b> In Text mode each tap is final. In Pictures, tap to zoom and confirm your guess. A neutral card ends your turn. A rival’s word scores for them and ends your turn.</p>
    <p>Open <b>Clues</b> for both teams’ clues and numbers, or <b>History</b> to see who picked each card. A clue can only be used once per game, across both teams.</p>
    <p><b>Try one extra.</b> Get 3 right on a clue of 3 and you can guess a fourth word, even from an earlier clue. You can end your turn early.</p>
    {language!=='en'&&<p>Use English or Hindi in English letters. Clues can connect any mix of words.</p>}
    <p>With <b>Human Captains</b>, one person per team gives clues and everyone else guesses. The host can pick captains using the crowns. Captains rotate on rematches. Invite 4–12 players, or choose <b>AI Captain</b> for 2–12.</p>
    <p>Mix any of the three word packs. <b>English Duet</b> uses hyphenated words such as “runner-up” and “mother-in-law”. <b>Hindi</b> uses English letters, with cards like “Jhumka”, “VadaPav” and “Sholay” drawn from everyday life, food and cinema. In <b>Pictures</b>, a clue can refer to any part of a scene. A rocket flying out of a book could suggest space, stories or adventure. Use the arrows to compare pictures before you guess.</p>
    <p><b>Easy</b> deals big groups with familiar connections. <b>Medium</b> mixes more topics. <b>Hard</b> spreads cards across smaller groups and uses double meanings. Both teams get similarly sized groups. With two AI captains, Wordwave checks the opening clues for balance before play starts. Human captains can always choose any number up to their remaining cards.</p>
    <p><b>Turn timer</b> gives a human captain the full time to send a clue. The clock resets when the clue arrives. Guessers share that second countdown, including the bonus guess. With AI captains, guessing starts immediately. At zero the turn ends. Passing a shared device pauses the clock.</p>
    <p>Tap either score to see both teams. All chat channels clear when a new game starts. <b>General</b> is open to everyone in the room. The two human captains share <b>Captains</b> chat. Two or more guessers on the same side get private <b>Team</b> chat. With an AI captain, both players on a two-person team can chat. Human captains can’t read Team chat.</p>
    <p>After the game, guests can mark themselves ready. The host can start the next game at any time with the same teams and settings.</p>
    <p><b>Playing catch-up?</b> The number beside an AI clue is how many cards that clue connects. You can take one bonus guess. If you’re behind, unfinished clues from earlier turns can give you more optional guesses. Revisit your clues or stop at any time. A wrong guess still ends the turn.</p>
    <p><b>Viewer link</b> Share the live board from the eye button. Viewers can follow the game without taking a seat or seeing chat. If the host leaves or disconnects for 55 seconds, a player can claim host.</p>
    <p><b>Queue a clue</b> while the other team plays. Only you can see it until your turn starts. Edit or cancel it before then. If the other captain uses that word first or the game ends, the queue clears.</p>
    <p><b>Giving clues?</b> Tap your highlighted words or pick a number. Use one word that isn’t on the board. Any of your team’s hidden words can score.</p>
    <p><a className="tech-link" href="/wordwave/docs/guide.html" target="_blank" rel="noopener noreferrer">Original Wordwave technical guide</a></p>
  </div>
}
function Invite({code,copy}:{code:string,copy:()=>void}){
  return <div className="invite">
    <span className="eyebrow">Room code</span><strong>{code}</strong>
    <button className="smallbtn" onClick={copy}><Link2 size={18}/>Copy invite link</button>
  </div>
}
function PlayerCount({value,min=2,disabled,onChange}:{value:number,min?:number,disabled:boolean,onChange:(value:number)=>void}){
  return <label className="player-count">
    <span>Players</span>
    <span className="select-wrap">
      <select aria-label="Number of players" value={value} disabled={disabled} onChange={e=>onChange(Number(e.target.value))}>
        {Array.from({length:ROOM_LIMIT-min+1},(_,index)=>min+index).map(size=>
          <option value={size} key={size}>{size} players</option>)}
      </select>
      <ChevronDown aria-hidden/>
    </span>
  </label>
}
function splitLabel(size:number){
  return Math.ceil(size/2)+' vs '+Math.floor(size/2);
}
type RoomProps={r:View,send:SendMove,busy:boolean};
function Lobby({r,send,busy,copy,remove}:{copy:()=>void,remove:(n:number)=>void}&RoomProps){
  const host=r.owner===r.me,duo=r.mode==='duo',count=r.players.length,sameDevice=count===1;
  const sides=r.players.map(p=>p.team),limit=teamLimit(r.capacity);
  const issue=startIssue(r.mode,sides),optionsDisabled=!host||busy;
  const players=r.players.map((p,i)=>({...p,i})),waiting=players.filter(p=>p.team===-1);
  function rosterEntry({name,i,online,team}:typeof players[number]){
    const lead=team>=0&&r.leads[team]===i;
    return <div className="member" key={name}>
      {team<0&&<UserRound size={15}/>}
      <div className="member-name" title={name+(i===r.owner?' · Host':'')}>
        <b>{name}</b>{i===r.owner&&<small> · Host</small>}{i===r.me&&<small> (you)</small>}{!online&&<small> · Away</small>}
      </div>
      {duo&&team>=0&&<button className="captain-toggle" disabled={optionsDisabled||lead}
        title={lead?name+' is captain':'Make '+name+' captain'} aria-label={lead?name+' is captain':'Make '+name+' captain'}
        aria-pressed={lead} onClick={()=>send({action:'leader',seat:i,name})}><Crown size={17}/></button>}
      {host&&i!==r.me&&<button className="tiny" disabled={busy} onClick={()=>remove(i)} aria-label={'Remove '+name}><X size={15}/></button>}
    </div>;
  }
  return <section className="lobby block">
    <h1>Room lobby</h1>
    <Invite code={r.code} copy={copy}/>
    <div className="team-area">
      <div className="team-heading">
        <h2>Choose a team</h2><span>{count} / {r.capacity} joined</span>
        {host&&<button className="randomize-teams" disabled={busy||sameDevice}
          title={sameDevice?'Waiting for another player':duo?'Shuffle everyone and pick two captains':'Shuffle everyone into balanced teams'}
          onClick={()=>send({action:'randomize'})}><Shuffle/>Randomize teams</button>}
      </div>
      <div className="team-grid">
        {['Red','Blue'].map((color,side)=>{
          const seats=players.filter(p=>p.team===side);
          const mine=r.team===side,full=seats.length>=limit;
          return <section key={color} className={'lineup '+(side?'blue-team':'red-team')+(mine?' joined':'')} aria-label={color+' team'}>
            <h3><UsersRound size={20}/>{color}<span>{seats.length} / {Math.min(limit,r.capacity-players.filter(p=>p.team===1-side).length)}</span></h3>
            <div className="team-seats">{seats.length?seats.map(rosterEntry):<p>Open seats</p>}</div>
            <button className="join-team" disabled={busy||(!mine&&full)} aria-label={mine?'Leave '+color:full?color+' is full':'Join '+color}
              onClick={()=>send({action:'team',team:mine?-1:side})}>
              {mine?'Leave '+color:full?'Team full':'Join '+color}
            </button>
          </section>
        })}
      </div>
      {!!waiting.length&&<div className="choosing"><span>Choosing</span>{waiting.map(rosterEntry)}</div>}
      {duo&&count>1&&<p className="note captain-note"><Crown size={16}/>{host?'Use the crown to choose each captain.':'The crown marks each team’s captain.'}</p>}
    </div>
    <div className="room-settings">
      <div className="option-set">
        <div className="label">Game mode</div>
        <div className="segments mode-list" role="group" aria-label="Game mode">
          <button disabled={optionsDisabled||r.capacity<4} aria-pressed={duo} onClick={()=>send({action:'settings',mode:'duo'})}>Human Captains</button>
          <button disabled={optionsDisabled} aria-pressed={!duo} onClick={()=>send({action:'settings',mode:'captain'})}>AI Captain</button>
        </div>
      </div>
      <PlayerCount value={r.capacity} min={sizeFloor(r.mode,sides)} disabled={optionsDisabled} onChange={capacity=>send({action:'settings',capacity})}/>
      <PackChoice packs={r.packs} disabled={optionsDisabled} choose={packs=>send({action:'settings',packs})}/>
      <FormatChoice format={r.format} disabled={optionsDisabled} choose={format=>send({action:'settings',format})}/>
      <TimerChoice value={r.timer} disabled={optionsDisabled} choose={timer=>send({action:'settings',timer})}/>
      <Difficulty value={r.level} disabled={optionsDisabled} choose={level=>send({action:'settings',level})}/>
    </div>
    {host?<div className="launch">
      <button className="button primary" disabled={busy||(!sameDevice&&!!issue)} onClick={()=>send({action:sameDevice?'local':'start'})}><Gamepad2/>{sameDevice?'Play on one device':'Start game'}</button>
      <p className="subtle" role="status">{sameDevice?'Playing online? Share the room code to invite friends.':issue||'Ready to play. Starting locks the teams.'}</p>
    </div>:<p className="subtle" role="status">{r.team===-1?'Join Red or Blue to play.':issue||(r.owner<0?'Waiting for a host.':'Waiting for '+r.players[r.owner].name+' to start the game.')}</p>}
  </section>
}
const reasonText={timeout:'Time’s up',miss:'Neutral card',bonus:'Bonus hit',pass:'Turn ended',win:'All words found',black:'Black card · Game over',opponent:'Point to the other team'};
function clueText(r:View,entry:{team:number,clue:string}){
  const ai=r.mode==='captain'||(r.mode==='bot'&&(entry.team===1||r.leads[entry.team]===-1));
  return ai?pretty(entry.clue):entry.clue;
}
function clueLabel(r:View,entry:{team:number,clue:string,count:number}){
  return clueText(r,entry)+' · '+entry.count;
}
function Recap({r,index}:{r:View,index:number}){
  const live=index===r.history.length;
  const entry=live?r.turn!:r.history[index],teams=names(r);
  const points=entry.guesses.filter(g=>g.hit).length;
  return <div className="round-log">
    <div className={'log-title '+(entry.team?'blue-ink':'red-ink')}>
      <b>{index+1} · {teams[entry.team]}</b><b>{live?'Now':('+'+points)}</b>
    </div>
    {entry.clue?<div className="log-clue">{clueLabel(r,entry)}</div>:null}
    {!!entry.guesses.length&&<div className="log-words">{entry.guesses.map(g=>
      <span key={g.word} className={g.hit?'aqua':g.side==='black'?'black-pick':'rose'}>
        <b className="picker-log">{pickedBy(r,g.seat,entry.team)}</b>
        {g.hit?<Check/>:g.side==='black'?<Skull/>:<X/>}{r.format==='pictures'&&<img className="log-scene" src={pictures[g.word]} alt={sceneAlt(g.word)}/>}{pretty(g.word)}
        {!g.hit&&typeof g.side==='number'?' · '+teams[g.side]+' +1':''}
      </span>
    )}</div>}
    {!live&&<span className="subtle">{reasonText[r.history[index].reason]}</span>}
  </div>
}
function ClueReview({entry,picturesMode}:{entry:View['history'][number],picturesMode:boolean}){
  const cards=entry.intended;
  if(!cards?.length)return null;
  // A translated or abstract picture clue can refer to a literal scene detail.
  const theme=picturesMode?pictureThemes.find(t=>
    (t.topic===entry.clue||t.hard===entry.clue)&&
    cards.every(({word})=>t.en.includes(word)||t.hi.includes(word)||t.duet.includes(word)))?.meaning:undefined;
  const common=picturesMode&&cards.length>1?sceneTags(cards[0].word).find(tag=>
    cards.every(({word})=>sceneTags(word).includes(tag))):undefined;
  const link=theme??common;
  const hits=new Set(entry.guesses.filter(g=>g.hit).map(g=>g.word));
  const found=cards.filter(card=>hits.has(card.word)).length;
  const extra=[...hits].filter(word=>!cards.some(card=>card.word===word));
  return <div className="clue-review">
    <div className="review-heading"><b>What I meant</b><span>{found} of {cards.length} found this turn</span></div>
    {link&&link!==entry.clue&&<p>Shared theme · <b>{pretty(link)}</b></p>}
    {cards.map(({word,connection})=>
      <div key={word} className="review-card">
        {picturesMode&&<img src={pictures[word]} alt=""/>}
        <div><b>{pretty(word)}</b>
          {picturesMode?<small>{sceneAlt(word)}</small>:connection&&<small>{pretty(connection)}</small>}
        </div>
        {hits.has(word)?<span className="aqua"><Check/>Found</span>:<span>Missed</span>}
      </div>)}
    {extra.length>0&&<p>Also found this turn · {extra.map(pretty).join(', ')}</p>}
  </div>
}

function GameLog({r,initial,close}:{r:View,initial:'clues'|'history',close:()=>void}){
  const [tab,setTab]=useState(initial);
  const clues=clueLog(r),teams=names(r);
  const tabs=useRef<HTMLDivElement>(null);
  return <Dialog title="Game log" close={close}>
    <TurnClock r={r}/>
    <div ref={tabs} className="segments log-tabs" role="tablist" aria-label="Game log" onKeyDown={e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const next=e.key==='Home'?'clues':e.key==='End'?'history':tab==='clues'?'history':'clues';
      setTab(next);
      tabs.current?.querySelector<HTMLButtonElement>('#tab-'+next)?.focus();
    }}>
      {(['clues','history'] as const).map(key=>
        <button key={key} type="button" id={'tab-'+key} role="tab" aria-selected={tab===key} aria-controls={'panel-'+key}
          tabIndex={tab===key?0:-1} onClick={()=>setTab(key)}>
          {key==='clues'?<><Lightbulb/>Clues</>:<><History/>History</>}
        </button>)}
    </div>
    <div role="tabpanel" id="panel-clues" aria-labelledby="tab-clues" hidden={tab!=='clues'} className="log-scroll" tabIndex={0}>
      {clues.length?<ol className="clue-list" reversed>
        {clues.map(c=><li key={c.number} className={c.team?'blue-team':'red-team'}>
          <div className="clue-speaker">
            <span>{teams[c.team]} · {c.giver}</span>
            {c.live?<strong>Now</strong>:<small>Turn {c.number}</small>}
          </div>
          <div className="clue-text"><b>{clueText(r,c)}</b><span aria-label={c.count+(c.count===1?' card':' cards')}>{c.count}</span></div>
          {r.phase==='end'&&<ClueReview entry={r.history[c.number-1]} picturesMode={r.format==='pictures'}/>}
        </li>)}
      </ol>:<p className="empty-log">The first clue will appear here as soon as it’s given.</p>}
    </div>
    <div role="tabpanel" id="panel-history" aria-labelledby="tab-history" hidden={tab!=='history'} className="log-scroll" tabIndex={0}>
      {tab==='history'&&<div className="history">
        {r.phase==='round'&&r.turn?.clue&&<Recap r={r} index={r.history.length}/>}
        {r.history.map((_,i)=><Recap key={i} r={r} index={r.history.length-i-1}/>)}
        {!r.history.length&&!r.turn?.clue&&<p className="empty-log">Clues and picks will appear here.</p>}
      </div>}
    </div>
  </Dialog>
}
function ClueForm({r,send,busy,count,setCount,queueCards}:RoomProps & {queueCards?:string[],count:number,setCount:(n:number)=>void}){
  const max=r.goal-r.score[r.team],hint=r.turn?.suggestion,unit=r.format==='pictures'?'picture':'word';
  const queue=!!queueCards;
  const label=queue?r.queued?'Update':'Queue':'Give clue';
  const [typed,setTyped]=useState(r.queued?.clue??'');
  const word=clueWord(typed);
  const repeated=!!word&&(r.history.some(h=>clueWord(h.clue)===word)||(queue&&clueWord(r.turn?.clue??'')===word));
  const unchanged=r.queued&&typed.trim()===r.queued.clue&&count===r.queued.count&&
    (r.queued.cards??[]).join(' ')===(queueCards??[]).join(' ');
  return <>
    <form className="give" aria-label={queue?'Queue a clue':'Give a clue'} onSubmit={e=>{
      e.preventDefault();
      void send({action:queue?'queueClue':'clue',clue:typed,count,cards:queueCards?.length?queueCards:undefined});
    }}>
      <input aria-label="One-word clue" placeholder="One-word clue" autoComplete="off" autoCapitalize="none" spellCheck={false}
        maxLength={24} value={typed} onChange={e=>setTyped(e.target.value)}/>
      <div className="number">
        <select aria-label={'Number of '+unit+'s'} value={count} onChange={e=>setCount(Number(e.target.value))}>
          {Array.from({length:max},(_,i)=><option key={i} value={i+1}>{i+1} {unit}{i?'s':''}</option>)}
        </select>
        <ChevronDown size={16}/>
      </div>
      <button className="button primary" disabled={busy||repeated||unchanged||!word}><Lightbulb size={18}/>{label}</button>
    </form>
    {repeated&&<span role="alert" className="repeat-warning">That clue has already been used. Try another word.</span>}
    {hint&&<button className="textbtn exampleClue" disabled={busy} onClick={()=>{setTyped(pretty(hint.clue));setCount(hint.count)}}><Zap size={16}/>Try a suggested clue</button>}
  </>
}
function TurnSummary({r,entry}:{r:View,entry:View['history'][number]}){
  const last=entry.guesses.at(-1),teams=names(r);
  if(entry.reason==='timeout')return <>{teams[entry.team]} · Time’s up · +{entry.points}</>;
  if(last&&entry.reason==='black')return <>{pickedBy(r,last.seat,entry.team)} picked the black card · {pretty(last.word)}</>;
  if(last&&typeof last.side==='number'&&!last.hit)return <>{pretty(last.word)} · {teams[last.side]} +1</>;
  if(last&&entry.reason==='miss')return <>{pretty(last.word)} · Neutral</>;
  return <>{teams[entry.team]} · {clueLabel(r,entry)} · +{entry.points}</>;
}
function WinBurst(){
  const colors=['#55f4d5','#ffd166','#ff91b5','#b4a8ff'];
  return <div className="win-burst" aria-hidden>{Array.from({length:36},(_,i)=>
    <i key={i} style={{left:(i*29%100)+'%',background:colors[i%4],animationDelay:(i*7%17)*.055+'s',animationDuration:(1.2+(i*7%13)*.065)+'s'}}/>
  )}</div>
}
function MatchBoard({r,send,busy,history,clues,openLobby,roster}:{roster:()=>void,history:()=>void,clues:()=>void,openLobby:()=>void}&RoomProps){
  const t=r.turn!,captain=r.mode==='captain',teams=names(r),end=r.phase==='end',mine=t.team===r.team,
    giver=r.giver,host=r.owner===r.me,ask=mine&&giver&&!t.clue&&!end,
    guess=mine&&!giver&&!!t.clue&&!end,step=t.guesses.length,bonus=step===t.count&&!!t.clue,
    last=r.history.at(-1),activeName=r.players[r.leads[t.team]]?.name,won=r.winner===r.team,
    winningTeam=teams[r.winner??t.team],active=teams[t.team];
  const max=r.viewer?0:r.goal-r.score[r.team],normal=Math.min(3,max);
  const showRosters=!r.local&&!r.solo&&r.mode!=='bot';
  const visual=r.format==='pictures';
  const [zoom,setZoom]=useState<{index:number,step:number}|null>(null);
  const focus=zoom&&zoom.step===step?r.board[zoom.index]:undefined;
  const [marked,setMarked]=useState<string[]>([]);
  const [count,setCount]=useState(normal);
  function mark(word:string){
    const next=marked.includes(word)?marked.filter(w=>w!==word):[...marked,word];
    setMarked(next);setCount(next.length||normal);
  }
  function manualCount(n:number){setMarked([]);setCount(n)}
  const waiting=!end&&!mine;
  const canQueue=waiting&&giver&&!r.local;
  const [editing,setEditing]=useState(false);
  const composing=ask||(canQueue&&editing);
  function startQueue(){
    setMarked(r.queued?.cards??[]);
    setCount(r.queued?.count??normal);
    setEditing(true);
  }
  const lastGuess=t.guesses.at(-1);
  const canRevisit=r.history.some(h=>h.team===t.team&&h.clue);
  const progress=step+' of '+t.count+' correct';
  const revisit=<button className="revisit" onClick={clues} aria-haspopup="dialog" title="See all clues">Revisit</button>;
  const bonusPrompt=canRevisit?<>Bonus guess · {revisit} or stop</>:'Bonus guess · Take one more or stop';
  const extra=t.catchUp&&step>=t.count?t.catchUp-step:0;
  const catchUpPrompt=extra>0?<>{extra} optional {extra===1?'pick':'picks'} · {revisit} or stop</>:null;
  function browse(delta:number){
    if(zoom)setZoom({index:(zoom.index+delta+r.board.length)%r.board.length,step});
  }
  const focusPick=focus&&r.revealed.find(g=>g.word===focus);
  const focusTeam=focus&&r.targets.includes(focus)?r.team:focus&&r.opposing.includes(focus)?1-r.team:null;
  const focusStatus=focusPick?(typeof focusPick.side==='number'?teams[focusPick.side]+' · Found':focusPick.side==='black'?'Black card':'Neutral card'):
    focus&&focus===r.black?'Black card':focusTeam!==null?(teams[focusTeam]==='You'?'Your card':teams[focusTeam]+' card'):r.black?'Neutral card':'';
  const advice=ask?(marked.length?marked.length+' selected · Only you can see your picks.':visual?'Tap a picture to zoom and select your cards.':'Tap your team’s cards to set the number.'):
    !t.clue?'Waiting for a clue…':
    catchUpPrompt?catchUpPrompt:guess?bonus?bonusPrompt:step?progress+' · Pick another card':visual?'Tap to zoom. Confirm to guess.': 'Pick one at a time. Avoid the black card.':
    bonus?'One bonus guess available.':step?step+' of '+t.count+' correct':t.computer?'Waiting for the computer’s pick…':'Waiting for a pick…';
  const scheme='captains '+((r.winner??t.team)===1?'blue-turn':'red-turn');
  if(r.handoff)return <section className={'match race pass-device '+scheme}>
    {captain?<Bot aria-hidden/>:giver?<Crown aria-hidden/>:<UsersRound aria-hidden/>}
    {r.lastTurn&&<p className="note" role="status"><TurnSummary r={r} entry={r.lastTurn}/></p>}
    <h1>Pass to {active}{captain?'':giver?'’s captain':'’s guesser'}</h1>
    <p>{!r.history.length&&active+' starts · '}Red {r.score[0]}/{r.goals[0]} · Blue {r.score[1]}/{r.goals[1]}</p>
    {giver?<p className="note">Only the captain should see the hidden cards.</p>:
      <p className="public-clue">{clueLabel(r,t)}</p>}
    <button className="button primary" disabled={busy} onClick={()=>send({action:'ready'})}>{giver?'Show '+active+'’s '+(visual?'pictures':'words'):'Guess for '+active}</button>
    <button className="textbtn" onClick={history}><History size={17}/>Turn history</button>
    <button className="textbtn" onClick={openLobby}>Back to lobby</button>
  </section>;
  return <section className={'match race '+scheme+(visual?' illustrated':'')}>
    {end&&(won||r.local)&&<WinBurst/>}
    <div className="scoreboard">
      {teams.map((name,i)=>{
        const members=r.players.filter(p=>p.team===i).map(p=>p.name).join(', ');
        const classes='side side'+i+((r.winner??t.team)===i?' playing':'');
        const content=<>{r.mode!=='bot'?<UsersRound/>:<Mascot bot={!!i}/>}
          <span className="team">{name}{showRosters&&<>{r.team===i&&<span className="you-tag"> · You</span>}<ChevronDown/><small>{members}</small></>}</span>
          <strong key={r.score[i]}>{r.score[i]}<small>/{r.goals[i]}</small></strong>
        </>;
        return showRosters?<button key={i} className={classes} title={members} aria-haspopup="dialog"
          aria-label={name+' team, '+r.score[i]+' of '+r.goals[i]+'. View teams'} onClick={roster}>{content}</button>:
          <div className={classes} key={i}>{content}</div>;
      })}
      <div className="board-log">
        <button title="Clues" aria-label="Clues" aria-haspopup="dialog" onClick={clues}><Lightbulb/><span>Clues</span></button>
        <button title="Turn history" aria-label="Turn history" aria-haspopup="dialog" onClick={history}><History/><span>History</span></button>
      </div>
    </div>
    <div className={ask?'stage giving-clue':'stage'} aria-live={ask?'off':'polite'} aria-atomic="true">
      {!end&&<div className="captain-caption">{captain?<Bot/>:ask?<Crown/>:<UsersRound/>}
        {captain?'AI Captain · ':''}{active}{!r.history.length&&!step?(active==='You'?' start':' starts'):ask?' · Captain':t.clue?' to guess':' · Captain’s turn'}
        <TurnClock r={r}/>
      </div>}
      {end?<><h1><Trophy className="gold"/>{winningTeam==='You'?'You win!':winningTeam+' wins!'}</h1>
        {last&&<p className={'highlight '+(last.reason==='black'?'fatal':'')}>{last.reason==='black'&&<Skull size={16}/>}<TurnSummary r={r} entry={last}/></p>}
        {!r.viewer&&<NextGame r={r} busy={busy} send={send} review={clues}/>}</>:
        ask?<><ClueForm r={r} send={send} busy={busy} count={count} setCount={manualCount}/>
          <p aria-live="polite">{advice}</p></>:
        <><h1>{t.clue?<><span>{clueText(r,t)}</span><b className="count-pill">{t.count}</b></>:activeName?activeName+' is thinking…':'Waiting for '+active}</h1>
          <p className={bonus||extra?'bonus':''}>{(bonus||!!extra)&&<Zap size={15} fill="currentColor"/>}{advice}</p></>}
    </div>
    {canQueue&&<div className={'clue-queue giving-clue '+(r.team?'blue-team':'red-team')}>
      {editing?<><div className="queue-row">
        <b><Crown/>Your next clue</b>
        <button type="button" disabled={busy} onClick={()=>setEditing(false)}>{r.queued?'Discard edits':'Close'}</button>
      </div>
      <ClueForm r={r} send={send} busy={busy} count={count} setCount={manualCount} queueCards={marked}/>
      <p>{r.queued?'Your saved clue stays queued until you update it.':'Only you can see this until your turn starts.'}</p></>:
      r.queued?<div className="queue-row">
        <b role="status"><Check/>Queued · {clueLabel(r,r.queued)}</b>
        <button disabled={busy} onClick={startQueue}>Edit</button>
        <button disabled={busy} onClick={()=>send({action:'cancelClue'})}>Cancel</button>
      </div>:<button className="smallbtn" onClick={startQueue}><Lightbulb/>Queue next clue</button>}
    </div>}
    <div className="board square" role="group" aria-label={visual?'5 by 5 picture board':'5 by 5 word board'}>
      {r.board.map((word,index)=>{
        const flipped=r.revealed.find(g=>g.word===word),target=r.targets.includes(word),rival=r.opposing.includes(word),
          fatal=r.black===word||flipped?.side==='black',markable=composing&&target&&!flipped,picked=markable&&marked.includes(word),
          side=flipped?.side??(target?r.team:rival?1-r.team:null),colored=typeof side==='number',
          state=fatal?'fatal-card':flipped?(colored?'found owner'+side:'missed'):target?'target key'+side:rival?'rival-key key'+side:'',
          desc=fatal?'black card':flipped?(colored?teams[side]+', found':'neutral'):target?teams[r.team]+', target':rival?teams[1-r.team]+', opponent’s word':'';
        const picker=flipped?pickedBy(r,flipped.seat,flipped.byTeam):'';
        return <button key={word} title={picker?'Picked by '+picker:undefined} className={'card '+state+(picked?' marked':'')+
          (word===lastGuess?.word?' latest':word===last?.guesses.at(-1)?.word?' recent':'')}
          aria-haspopup={visual?'dialog':undefined}
          aria-label={(visual?'View picture '+(index+1)+'. '+sceneAlt(word):pretty(word))+(desc?', '+desc:'')+(picker?', picked by '+picker:'')}
          disabled={busy||(!visual&&((!guess&&!markable)||!!flipped))} aria-pressed={markable?picked:undefined}
          onClick={()=>visual?setZoom({index,step}):markable?mark(word):send({action:'guess',step,word})}>
          {visual?<img className="scene" src={pictures[word]} alt="" draggable={false}/>:<Word word={word}/>}{visual&&!flipped&&!fatal&&colored&&<span className="team-dot" aria-hidden>{target?<Crown/>:null}</span>}
          {picker&&<span className="picker-name" aria-hidden>{picker}</span>}
          {fatal?<Skull/>:flipped?(colored?<Check/>:<X/>):picked?<small>{marked.indexOf(word)+1}</small>:null}
        </button>
      })}
    </div>
    {visual&&focus&&zoom&&<Dialog title={t.clue&&!end?clueLabel(r,t):'Picture '+(zoom.index+1)} close={()=>setZoom(null)} move={browse}>
      <div className="scene-view">
        <img className="large-scene" key={focus} src={pictures[focus]} alt={sceneAlt(focus)}/>
        <div className="scene-nav">
          <button type="button" className="icon" aria-label="Previous picture" onClick={()=>browse(-1)}><ChevronLeft/></button>
          <span aria-live="polite">{focusStatus||'Picture'} · {zoom.index+1} / {r.board.length}</span>
          <button type="button" className="icon" aria-label="Next picture" onClick={()=>browse(1)}><ChevronRight/></button>
        </div>
        {focusPick&&<span className="picked-zoom">Picked by {pickedBy(r,focusPick.seat,focusPick.byTeam)}</span>}
        <TurnClock r={r}/>
        {guess&&!focusPick?<button className="button primary" disabled={busy} onClick={()=>{setZoom(null);void send({action:'guess',step,word:focus})}}>Guess this picture</button>:
          composing&&focusTeam===r.team&&!focusPick?<button className="button primary" onClick={()=>{mark(focus);setZoom(null)}}>{marked.includes(focus)?'Deselect picture':'Select for clue'}</button>:
          <button className="smallbtn" onClick={()=>setZoom(null)}>Back to board</button>}
      </div>
    </Dialog>}
    {!ask&&<div className="playbar">
      {end?<>
        {host&&r.solo&&<button className="textbtn" disabled={busy} onClick={()=>send({action:'restart',role:giver?'guess':'give'})}>{giver?'Try guessing':'Try giving clues'}</button>}
        {host&&!r.solo&&<button className="textbtn" onClick={()=>send({action:'lobby'})}>Back to lobby</button>}
      </>:
        guess?<div className="guess-actions">
          <span aria-live="polite">{step?<><Check/> {pretty(lastGuess!.word)} · +1</>:last?<TurnSummary r={r} entry={last}/>:r.goal+(visual?' pictures to find':' words to find')}</span>
          <button className="smallbtn" disabled={busy} onClick={()=>send({action:'pass',step})}>End turn</button>
        </div>:
        <div className="guess-actions">
          <span aria-live="polite">{t.computer&&<LoaderCircle className="spin"/>}
            {lastGuess?pretty(lastGuess.word)+' · +1':last?<TurnSummary r={r} entry={last}/>:r.viewer?'Watching '+active:waiting?'Your team is up next':t.clue?'Your team is guessing':'Waiting for a clue'}
          </span>
          {t.computer&&host&&<button className="smallbtn" disabled={busy} onClick={()=>send({action:'skip'})}>Skip ahead</button>}
        </div>}
    </div>}
    {r.shared&&giver&&!end&&<div className="key-guide"><span className={r.team?'blue-ink':'red-ink'}>Your {visual?'pictures':'words'} · {r.team?'Blue':'Red'}</span><span className={r.team?'red-ink':'blue-ink'}>Rival · {r.team?'Red':'Blue'}</span><span><Skull size={15}/> Instant loss</span></div>}
    {host&&!r.solo&&r.players.length===1&&!end&&<button className="textbtn backlobby" onClick={openLobby}>Back to lobby</button>}
  </section>
}

function Transfer({room,send,busy}:{room:View,send:SendMove,busy:boolean}){
  const [now,setNow]=useState(Date.now);
  const [copied,setCopied]=useState(false);
  const transfer=room.transfer;
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[]);
  const remaining=transfer?Math.ceil((transfer.expires-now)/1000):0;
  const code=transfer?[room.code,transfer.token.slice(0,5),transfer.token.slice(5)].join('-'):'';
  return <div className="entry transfer">
    <p>On the new device, open <b>amanguliani.com/wordwave</b> and choose <b>Resume from another device</b>.</p>
    <p>Anyone with this code can take your seat. You’ll disconnect here when the new device joins. The game clock keeps running.</p>
    {remaining>0?<><input aria-label="Private transfer code" readOnly value={code} onFocus={e=>e.target.select()}/>
      <p>Expires in {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</p>
      <button className="button primary" onClick={async e=>{
        const input=e.currentTarget.parentElement?.querySelector('input');
        try{await navigator.clipboard.writeText(code);setCopied(true)}catch{input?.select()}
      }}>{copied?'Copied':'Copy code'}</button>
      <button className="textbtn" disabled={busy} onClick={()=>send({action:'cancelTransfer'})}>Cancel transfer</button>
    </>:<button className="button primary" disabled={busy} onClick={()=>{setCopied(false);void send({action:'transfer'})}}>Get private code</button>}
  </div>
}

export default function Home(){
  const [capacity,setCapacity]=useState(4);
  const [timer,setTimer]=useState(defaultTimer),[practiceTimer,setPracticeTimer]=useState(0);
  function chooseTimer(seconds:number,practice=false){
    (practice?setPracticeTimer:setTimer)(seconds);
    save(practice?'wordwave.practiceTimer':'wordwave.turnTimer',String(seconds));
  }
  const [mode,setMode]=useState<'duo'|'captain'|null>(null);
  const [level,setLevel]=useState<Level>('casual');
  function chooseLevel(value:Level){setLevel(value);save('wordwave.difficulty',value)}
  const [packs,setPacks]=useState<Pack[]>(defaultPacks);
  const [format,setFormat]=useState<CardFormat>('text');
  const language=languageFor(packs);
  function choosePacks(next:Pack[]){setPacks(next);save('wordwave.packs',next.join(','))}
  function chooseFormat(next:CardFormat){setFormat(next);save('wordwave.style',next)}
  const [haptics,setHaptics]=useState(()=>saved('wordwave.haptics')!=='off');
  const hapticsEnabled=useRef(haptics);
  function toggleHaptics(){
    const enabled=!hapticsEnabled.current;
    hapticsEnabled.current=enabled;
    setHaptics(enabled);
    save('wordwave.haptics',enabled?'on':'off');
    vibrate(enabled?'clue':'off');
    setNotice(enabled?'Haptics on':'Haptics off');
  }
  const [pass,setPass]=useState('');
  const [r,setRoom]=useState<View|null>(null), [modal,setModal]=useState<Modal>(null), [code,setCode]=useState(''),
    [name,setName]=useState(''),[busy,setBusy]=useState(false),[sound,setSound]=useState(true),[full,setFull]=useState(false),
    [loading,setLoading]=useState(false), [error,setError]=useState(''), [notice,setNotice]=useState(''),
    [offline,setOffline]=useState(false),[target,setTarget]=useState({seat:0,name:''}),[canFull,setCanFull]=useState(false);
  const channel=useRef({code:'',key:''}), lock=useRef(false),ctx=useRef<AudioContext|null>(null),
    current=useRef<View|null>(null), audio=useRef(true);
  const open=(m:Modal)=>{if(m==='create')setMode(capacity<4?'captain':null);setModal(m);setError('')};
  const close=()=>{if(!lock.current){open(null);if(!r&&window.location.search.includes('room='))window.history.replaceState({},'',window.location.pathname)}};
  // A restored room may receive messages before the first user gesture.
  // Unlock audio on interaction without queuing earlier notifications.
  const unlockAudio=useCallback(()=>{
    if(!audio.current||!window.AudioContext)return;
    try{
      const ac=ctx.current??(ctx.current=new AudioContext());
      if(ac.state==='suspended')void ac.resume().catch(()=>{});
    }catch{}
  },[]);
  const beep=useCallback((success=false,hits=0,chat=false)=>{
    if(!audio.current||!window.AudioContext)return;
    try{
      if(!chat)unlockAudio();
      const ac=ctx.current;
      if(!ac||(chat&&ac.state!=='running'))return;
      if(chat){
        const time=ac.currentTime;
        for(const [delay,hz] of [[0,880],[.085,1175]]){
          const osc=ac.createOscillator(),gain=ac.createGain(),start=time+delay;
          osc.frequency.value=hz;
          gain.gain.setValueAtTime(0,start);
          gain.gain.linearRampToValueAtTime(.04,start+.008);
          gain.gain.exponentialRampToValueAtTime(.0001,start+.18);
          osc.connect(gain);gain.connect(ac.destination);osc.start(start);osc.stop(start+.19);
        }
        return;
      }
      const osc=ac.createOscillator(),gain=ac.createGain(),time=ac.currentTime;
      osc.type='sine';osc.frequency.setValueAtTime(success?430+Math.min(hits,5)*44:350,time);
      osc.frequency.exponentialRampToValueAtTime(success?820+Math.min(hits,5)*64:175,time+(success?.14:.06));
      gain.gain.setValueAtTime(.055,time);gain.gain.exponentialRampToValueAtTime(.0001,time+(success?.28:.11));
      osc.connect(gain);gain.connect(ac.destination);osc.start(time);osc.stop(time+.3);
    }catch{}
  },[unlockAudio]);
  const display=useCallback((v:View)=>{
    const prev=current.current;
    if(prev&&prev.code===v.code&&(prev.revision>v.revision||(prev.revision===v.revision&&prev.serverNow>v.serverNow)))return;
    if(prev&&prev.code===v.code){
      if(prev.queued&&!v.queued&&v.phase==='round'&&v.gameNumber===prev.gameNumber){
        if(v.turn&&clueWord(v.turn.clue)===clueWord(prev.queued.clue)&&v.turn.team!==v.team)setNotice('The other captain used your word. Queue a new clue.');
        else if(v.turn?.team===v.team&&!v.turn.clue)setNotice('Your selected cards were revealed. Give a new clue.');
      }
      const chat=!document.hidden&&incomingChat(prev,v);
      if(chat)beep(false,0,true);
      if(hapticsEnabled.current){
        const event=hapticEvent(prev,v);
        if(event)vibrate(event);
        else if(chat)vibrate('chat');
      }
      if(v.gameNumber>prev.gameNumber&&v.phase==='round'){
        setModal(m=>m==='history'||m==='clues'?null:m);
        const starter=names(v)[v.starter];
        setNotice(starter+(starter==='You'?' start':' starts')+' · '+v.goals[v.starter]+' cards');
      }
      if(v.history.length>prev.history.length&&v.history.at(-1)?.reason==='timeout'){
        beep(false);setNotice('Time’s up!');
      }
      else if(v.history.length>prev.history.length&&['black','opponent','miss'].includes(v.history.at(-1)!.reason))beep(false);
      else if(v.handoff&&v.lastTurn?.reason==='bonus')beep(true,v.lastTurn.points);
      else if(v.missed.length>prev.missed.length)beep(false);
      else if(v.found.length>prev.found.length||(!prev.turn?.clue&&v.turn?.clue)||(!prev.turn&&v.turn))beep(true,v.turn?.guesses.length);
    }
    if(!v.viewer&&v.format==='text'&&v.board.length===25&&
      (prev?.code!==v.code||prev.gameNumber!==v.gameNumber)){
      const boards=recentBoards().filter(row=>row.join(' ')!==v.board.join(' '));
      save('wordwave.boards',JSON.stringify([...boards.slice(-4),v.board]));
    }
    current.current=v;setRoom(v);setOffline(false);
  },[beep]);
  const exit=useCallback(()=>{
    if(channel.current.code&&!current.current?.viewer)save(keyOf(channel.current.code),'');
    channel.current={code:'',key:''};current.current=null;
    setRoom(null);setCode('');setModal(null);setOffline(false);setError('');setLoading(false);
    window.history.replaceState({},'',window.location.pathname);
  },[]);
  useEffect(()=>{
    const syncFull=()=>setFull(!!document.fullscreenElement);
    setCanFull(document.fullscreenEnabled);document.addEventListener('fullscreenchange',syncFull);
    audio.current=saved('wordwave.sound')!=='off';setSound(audio.current);setName(saved('wordwave.name'));
    const query=new URLSearchParams(window.location.search);
    const savedPacks=saved('wordwave.packs').split(',');
    const lang=query.get('lang');
    const initial:Pack[]=lang==='en'||lang==='hi'?[lang]:lang==='mix'?defaultPacks:isSelection(savedPacks)?savedPacks:saved('wordwave.deck')==='en'?['en']:defaultPacks;
    const style=saved('wordwave.style')==='pictures'?'pictures':'text';
    setPacks(initial);setFormat(style);
    const lastTimer=Number(saved('wordwave.turnTimer')||defaultTimer);
    const practiceTime=Number(saved('wordwave.practiceTimer'));
    if(validTimer(lastTimer))setTimer(lastTimer);
    if(validTimer(practiceTime))setPracticeTimer(practiceTime);
    const lastLevel=saved('wordwave.difficulty');
    const difficulty=isLevel(lastLevel)?lastLevel:'casual';
    setLevel(difficulty);
    const c=query.get('room')?.trim().toUpperCase()||'';
    if(query.has('watch')){
      const session={code:'viewer',key:window.location.hash.slice(1)};
      channel.current=session;
      setLoading(true);
      request({...session,action:'watch'}).then(v=>{
        if(channel.current===session)display(v);
      }).catch(e=>{
        if(channel.current===session)setError(e instanceof GameError&&e.status===0?e.message:'This viewer link is invalid or expired.');
      }).finally(()=>setLoading(false));
    }else if(!c&&query.get('practice')==='1'){
      void startSolo(query.get('role')==='give'?'give':'guess',initial,difficulty,saved('wordwave.name'),style,validTimer(practiceTime)?practiceTime:0);
    }
    if(c&&!query.has('watch')){
      setCode(c.slice(0,6));
      const key=saved(keyOf(c));
      if(key){
        setLoading(true);
        const session={key,code:c};
        channel.current=session;
        request({...session,action:'sync'}).then(v=>{if(channel.current===session)display(v)}).catch(e=>{
          if(channel.current!==session)return;
          if([403,404,410].includes(e.status))save(keyOf(c),'');
          if(e instanceof GameError&&e.status===410){exit();setNotice(e.message);return}
          setModal('join');setError(e.message);
        }).finally(()=>setLoading(false));
      }else setModal('join');
    }
    return ()=>document.removeEventListener('fullscreenchange',syncFull);
  },[display]);
  const roomCode=r?.code,computer=!!r?.turn?.computer,noGuests=!r?.viewer&&(r?.solo||r?.local)&&!r?.transfer,timed=!!r?.turn?.deadline,turnId=r?.turn?.id;
  useEffect(()=>{
    if(!roomCode||(noGuests&&!computer&&!timed))return;
    const session=channel.current;let alive=true,timer:ReturnType<typeof setTimeout>,pending=false;
    function schedule(){
      const room=current.current;
      const deadline=room?.turn?.deadline;
      // Use the existing room sync for chat. Poll faster during a conversation
      // without running a second timer or speeding up inactive rooms.
      const chatting=room&&[room.chat.room,room.chat.team,room.chat.captains].some(lines=>{
        const last=lines.at(-1);
        return last&&room.serverNow-last.sentAt<15_000;
      });
      const delay=deadline&&!room?.viewer?Math.max(180,deadline-Date.now()+70):Infinity;
      const interval=noGuests&&!computer?delay:Math.min(delay,document.hidden?8000:computer?500:chatting?650:1100);
      timer=setTimeout(poll,Number.isFinite(interval)?interval:1100);
    }
    async function poll(){
      if(!alive||pending||channel.current!==session)return;
      clearTimeout(timer);pending=true;
      try{
        const v=await request({...session,action:current.current?.viewer?'watch':'sync'});
        if(alive&&channel.current===session)display(v);
      }catch(e){
        if(alive&&channel.current===session){
          if(e instanceof GameError&&[403,404,410].includes(e.status)){exit();setNotice(e.message);return}
          setOffline(true);
        }
      }finally{
        pending=false;
        if(alive&&session===channel.current)schedule();
      }
    }
    schedule();
    const resume=()=>{if(!document.hidden)void poll()};
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('online',resume);
    window.addEventListener('focus',resume);
    return ()=>{
      alive=false;clearTimeout(timer);
      document.removeEventListener('visibilitychange',resume);
      window.removeEventListener('online',resume);
      window.removeEventListener('focus',resume);
    };
  },[roomCode,noGuests,computer,turnId,timed,display,exit]);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),3400);return()=>clearTimeout(timer)},[notice]);
  useEffect(()=>{if(r?.phase){setError('');setModal(m=>m==='transfer'||m==='viewer'||m==='help'||(m==='history'||m==='clues')&&r.phase!=='lobby'||m==='roster'&&r.phase==='round'?m:null)}},[r?.turn?.id,r?.phase]);
  const send:SendMove=async(m)=>{
    if(lock.current||r?.viewer)return;
    lock.current=true;setBusy(true);setError('');
    const entering=['create','join','solo','redeem'].includes(m.action),c=m.code||'',
      session=entering?{key:(c?saved(keyOf(c)):'')||crypto.randomUUID(),code:c}:channel.current;
    try{
      const recentCards=m.action==='create'||m.action==='solo'?recentBoards():undefined;
      const v=await request({...session,id:r?.turn?.id,...m,recentCards}).catch(async err=>{
        // A lost response can follow a successful single-use redemption.
        // Keep the same key so refreshing the room can recover the seat.
        if(m.action!=='redeem'||!(err instanceof GameError)||err.status!==0)throw err;
        save(keyOf(c),session.key);
        return request({...session,action:'sync'});
      });
      if(!entering&&session!==channel.current)return;
      if(m.action==='leave'){exit();return}
      if(entering){
        save(keyOf(v.code),session.key);if(m.action!=='solo')save('wordwave.name',v.players[v.me].name);
        channel.current={code:v.code,key:session.key};
        window.history.replaceState({},'',roomURL(v.code));
        setCode(v.code);setPass('');
      }
      if(v.owner===v.me&&m.action==='settings'){
        if(m.timer!==undefined)chooseTimer(v.timer);
        if(m.packs)choosePacks(v.packs);
        if(m.format)chooseFormat(v.format);
        if(m.level){setLevel(v.level);save('wordwave.difficulty',v.level)}
      }
      if(m.action==='randomize')setNotice(v.mode==='duo'?'Teams and captains randomized.':'Teams randomized.');
      if(m.action==='claimHost')setNotice('You’re now the host.');
      display(v);setModal(m.action==='shareView'?'viewer':m.action==='transfer'?'transfer':null);
    }catch(err){
      if(err instanceof GameError&&(err.status===403||err.status===404)&&m.action==='join')save(keyOf(c),'');
      if(err instanceof GameError&&[403,404,410].includes(err.status)&&!entering){exit();setNotice(err.message)}
      else if(err instanceof GameError&&err.status===409)setNotice(err.message)
      else setError(err instanceof Error?err.message:'Try again.')
    }finally{lock.current=false;setBusy(false)}
  };
  async function postChat(audience:Channel,update:ChatUpdate){
    const session=channel.current;
    const next=await request({...session,...update,gameNumber:r?.gameNumber,channel:audience,team:r?.team,chatEpoch:r?.chat.epoch});
    if(session===channel.current)display(next);
  }
  function startSolo(role:'guess'|'give',deck=packs,difficulty=level,nick=name,style=format,seconds=practiceTimer){
    return send({action:'solo',name:nick.trim()||'You',role,packs:deck,format:style,level:difficulty,timer:seconds});
  }
  async function invite(){
    if(!r)return;
    try{await navigator.clipboard.writeText(roomURL(r.code));setNotice('Invite link copied!')}
    catch{open('invite')}
  }
  function submit(e:FormEvent){
    e.preventDefault();if(!name.trim())return;
    if(modal==='create'&&mode)void send({action:'create',name,packs,format,mode,level,capacity,timer});
    else if(modal==='join')void send({action:'join',name,code});
  }
  const host=!!r&&r.owner===r.me;
  const resume=<button type="button" className="textbtn resume-seat" disabled={busy}
    onClick={()=>{setPass('');open('resume')}}><MonitorSmartphone/>Resume from another device</button>;
  const alert=error?<p className="error" role="alert">{error}</p>:null;
  return <main className={r?'game':'home'} onKeyDownCapture={unlockAudio} onClickCapture={e=>{
    unlockAudio();
    if((e.target as HTMLElement).closest('button:not(:disabled):not(.sound):not(.haptics):not(.card):not(.compose button)'))beep()
  }}>
    <header>
      {!r?<Logo/>:<><button className="utility" onClick={()=>r.viewer?exit():open('leave')}><LogOut size={18}/>{r.viewer?'Exit':'Leave'}</button>
        {r.viewer?<span className="watching"><Eye/>Viewing</span>:<Logo mini/>}</>}
      <div className="tools">
        {r?.watchToken&&<button className="icon share-view" title="Share viewer link" aria-label="Share viewer link" disabled={busy} onClick={()=>send({action:'shareView'})}><Eye/></button>}
        {r&&!r.viewer&&<button className="utility switch-device" title="Switch device" aria-label="Switch device"
          onClick={()=>open('transfer')}><MonitorSmartphone/><span>Switch device</span></button>}
        <button className={r?'icon':'help'} onClick={()=>open('help')} title="How to play" aria-label="How to play"><CircleHelp/>{!r&&<span>How to play</span>}</button>
        {r&&typeof navigator.vibrate==='function'&&<button className="icon haptics" onClick={toggleHaptics}
          aria-label="Haptics" aria-pressed={haptics} title={haptics?'Disable haptics':'Enable haptics'}>
          {haptics?<Vibrate/>:<VibrateOff/>}
        </button>}
        <button className="icon sound" onClick={()=>{audio.current=!sound;setSound(!sound);save('wordwave.sound',sound?'off':'on');beep(true)}} title={sound?'Mute sound':'Enable sound'} aria-label={sound?'Mute sound':'Enable sound'}>{sound?<Volume2/>:<VolumeX/>}</button>
        {canFull&&<button className="icon fullscreen" title="Toggle fullscreen" aria-label="Toggle fullscreen" onClick={async()=>{
          try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
          catch{setNotice('Fullscreen is unavailable in this browser.')}
        }}>{full?<Minimize/>:<Maximize/>}</button>}
      </div>
    </header>
    {!r?<div className="landing">
      <DeckArt mixed={language!=='en'}/>
      <h1>One clue. <em>Two teams.</em></h1>
      <p className="tagline">Find your team’s hidden words first.</p>
      {loading?<p className="returning"><LoaderCircle className="spin"/> Rejoining room…</p>:<>
        <div className="start-room">
          <button className="start" disabled={busy} onClick={()=>open('create')}><Plus/>Create room</button>
          <button className="join" disabled={busy} onClick={()=>{setCode('');open('join')}}><LogIn/>Join room</button>
        </div>
        <button className="solo-start" disabled={busy} onClick={()=>open('practice')}>{busy&&!modal?<LoaderCircle className="spin"/>:<Bot/>}{busy&&!modal?'Dealing cards…':'Practice with AI'}</button>
        {resume}
        {!modal&&alert}
      </>}
    </div>:
    <div className="play-area">
      <div className="gamebody">
      {r.canClaim&&<div className="host-vacancy" role="status">
        <span>{r.owner<0?'The host left.':'The host is offline.'}</span>
        <button className="smallbtn" disabled={busy} onClick={()=>send({action:'claimHost'})}><Crown/>Claim host</button>
      </div>}
      {r.phase==='lobby'&&r.viewer?<section className="lobby block viewer-lobby">
        <h1>Waiting for the game</h1>
        <p>The live board will appear here when play starts.</p>
        <Roster r={r}/>
      </section>:r.phase==='lobby'?<Lobby r={r} send={send} busy={busy} copy={invite} remove={(seat)=>{setTarget({seat,name:r.players[seat].name});open('remove')}}/>:
        <MatchBoard key={r.turn?.id+JSON.stringify(r.queued)} r={r} roster={()=>open('roster')} send={send} busy={busy} openLobby={()=>open('lobby')} history={()=>open('history')} clues={()=>open('clues')}/>}
      {!modal&&alert}
      {offline&&<p className="network"><WifiOff size={16}/>Reconnecting…</p>}
      </div>
      {!r.viewer&&!r.solo&&!r.local&&<Chat key={[r.code,r.gameNumber,r.team,r.chat.access,r.chat.epoch].join('-')} r={r} post={postChat}/>}
    </div>}
    {notice&&<div className="toast" role="status">{notice}</div>}
    {modal==='roster'&&r&&<Dialog title="Teams" close={close}><TurnClock r={r}/><Roster r={r}/></Dialog>}
    {modal==='help'&&<Dialog title="How to play" close={close}><Help language={r?.language??language}/><button className="button primary" onClick={close}>Got it</button></Dialog>}
    {modal==='practice'&&<Dialog title="Practice with AI" close={close}>
      <div className="stack">
        <PackChoice packs={packs} choose={choosePacks} disabled={busy}/>
        <FormatChoice format={format} choose={chooseFormat} disabled={busy}/>
        {format==='pictures'&&<PictureSample/>}
        <div className="round-options">
          <Difficulty value={level} disabled={busy} choose={chooseLevel}/>
          <TimerChoice value={practiceTimer} disabled={busy} choose={v=>chooseTimer(v,true)}/>
        </div>
      </div>
      <div className="practice-menu">
        <button disabled={busy} onClick={()=>startSolo('give')}><Send/><span>Give clues<small>Your AI teammate guesses.</small></span></button>
        <button disabled={busy} onClick={()=>startSolo('guess')}><Gamepad2/><span>Guess {format==='pictures'?'pictures':'words'}<small>Your AI teammate gives clues.</small></span></button>
      </div>
      {alert}
    </Dialog>}
    {(modal==='join'||modal==='create')&&<Dialog title={modal==='join'?'Join room':'Create room'} close={close}>
      <form onSubmit={submit} className="entry">
        <div className={modal==='create'?'room-fields':''}>
          <label>Your nickname<input autoFocus autoComplete="nickname" required maxLength={16} value={name} onChange={e=>setName(e.target.value)} placeholder="Enter a name"/></label>
          {modal==='create'&&<PlayerCount value={capacity} disabled={busy} onChange={size=>{setCapacity(size);if(size<4)setMode('captain')}}/>}
        </div>
        {modal==='create'&&<>
          <div className="stack">
            <div className="label">Choose a game mode</div>
            <div className="pick-mode" role="group" aria-label="Choose a game mode">
              <button type="button" aria-pressed={mode==='duo'} disabled={busy||capacity<4} onClick={()=>setMode('duo')}>
                <UsersRound/><span>Human Captains <small>{capacity>=4?splitLabel(capacity):'4+ players'}</small><em>One person per team gives clues.</em></span>
                <i aria-hidden>{mode==='duo'&&<Check/>}</i>
              </button>
              <button type="button" aria-pressed={mode==='captain'} disabled={busy} onClick={()=>setMode('captain')}>
                <Bot/><span>AI Captain <small>{splitLabel(capacity)}</small><em>AI gives clues. Everyone guesses.</em></span>
                <i aria-hidden>{mode==='captain'&&<Check/>}</i>
              </button>
            </div>
          </div>
          <PackChoice packs={packs} choose={choosePacks} disabled={busy}/>
          <FormatChoice format={format} choose={chooseFormat} disabled={busy}/>
          {format==='pictures'&&<PictureSample/>}
          <div className="round-options">
            <Difficulty value={level} disabled={busy} choose={chooseLevel}/>
            <TimerChoice value={timer} disabled={busy} choose={chooseTimer}/>
          </div>
        </>}
        {modal==='join'&&<label>Room code<input className="code" autoCapitalize="characters" autoComplete="off" maxLength={6} value={code} onChange={e=>setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))} placeholder="ABC123" required/></label>}
        {alert}<button className="button primary" disabled={busy||!name.trim()||(modal==='create'&&!mode)||(modal==='join'&&code.length!==6)}>{busy?<LoaderCircle className="spin"/>:modal==='join'?<LogIn/>:<Plus/>}{modal==='join'?'Join room':'Create room'}</button>
        {modal==='join'&&resume}
      </form>
    </Dialog>}
    {modal==='transfer'&&r&&<Dialog title="Switch device" close={close}>
      <Transfer room={r} send={send} busy={busy}/>{alert}
    </Dialog>}
    {modal==='resume'&&<Dialog title="Resume your game" close={close}>
      <form className="entry" onSubmit={e=>{
        e.preventDefault();
        if(pass.length===16)void send({action:'redeem',code:pass.slice(0,6),token:pass.slice(6)});
      }}>
        <p>On your other device, choose <b>Switch device</b> and get a private code. Keep the game open there until you’re back in.</p>
        <label>Transfer code<input value={pass} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          placeholder="ABC123-ABCDE-FG234" onChange={e=>setPass(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16))}/></label>
        {alert}<button className="button primary" disabled={busy||pass.length!==16}>Resume game</button>
      </form>
    </Dialog>}
    {modal==='viewer'&&r&&<Dialog title="Share viewer link" close={close}>
      <p>Anyone with this link can watch the board, scores and clues without taking a seat. Chat and hidden cards stay private. The link covers rematches and expires 24 hours after you last share it.</p>
      <input aria-label="Viewer link" readOnly value={watchURL(r)} onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()}/>
      <button className="button primary" onClick={async()=>{
        try{await navigator.clipboard.writeText(watchURL(r));setNotice('Viewer link copied!');close()}
        catch{setNotice('Select the link above to copy it.')}
      }}><Link2/>Copy viewer link</button>
    </Dialog>}
    {modal==='invite'&&r&&<Dialog title="Invite friends" close={close}><p>Copy this link or share the room code <b>{r.code}</b>.</p><input readOnly autoFocus onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()} value={roomURL(r.code)}/></Dialog>}
    {(modal==='history'||modal==='clues')&&r&&<GameLog r={r} initial={modal} close={close}/>}
    {modal==='remove'&&r&&<Dialog title="Remove player?" close={close}><p>{target.name} will leave the lobby and their seat will reopen.</p>
      {alert}<button className="button pink" disabled={busy} onClick={()=>send({action:'remove',...target})}>Remove player</button>
      <button className="textbtn" onClick={close}>Cancel</button></Dialog>}
    {modal==='leave'&&r&&<Dialog title={r.local?'End this game?':r.solo||r.players.length===1&&r.phase!=='lobby'?'Exit practice?':'Leave room?'} close={close}>
      <p>{r.local?'Leaving ends this game for both teams.':r.solo||r.players.length===1&&r.phase!=='lobby'?'This will end your practice game.':r.phase==='lobby'?'You can rejoin while a seat is open.':r.keepsMatch?'The board will stay open. Another player can claim host.':'Leaving will end this match and return the other players to the lobby.'}</p>
      {alert}
      <button className="button pink" disabled={busy} onClick={()=>send({action:'leave'})}><DoorOpen size={22}/>{r.solo?'Exit practice':'Leave room'}</button>
      {host&&!r.solo&&r.phase!=='lobby'&&<button className="textbtn" disabled={busy} onClick={()=>open('lobby')}><RefreshCw size={17}/>{r.players.length===1?'Back to lobby':'Return everyone to lobby'}</button>}
      <button className="textbtn" onClick={close}>Cancel</button>
    </Dialog>}
    {modal==='lobby'&&<Dialog title={r?.players.length===1&&!r.local?'End practice?':'End this match?'} close={close}><p>{r?.players.length===1?'You’ll return to the same lobby with a fresh score.':'All players will go back to the lobby and scores will reset.'}</p>{alert}<button className="button primary" onClick={()=>send({action:'lobby'})}>Return to lobby</button><button className="textbtn" onClick={close}>Cancel</button></Dialog>}
  </main>
}
