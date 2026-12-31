'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ChevronDown,Check,Crown,LockKeyhole,MessageCircle,MessagesSquare,Play,Send,Timer,UsersRound,X} from 'lucide-react';
import {timers,chatLength,type Channel} from '../game/social';
import type {View,Action} from '../game/engine';

const timeLabel=(sec:number)=>Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');

export function TimerChoice({value,disabled,choose}:{value:number,disabled:boolean,choose:(value:number)=>void}){
  return <label className="option-set timer-choice">
    <span>Turn timer</span>
    <span className="select-wrap">
      <select aria-label="Turn timer" value={value} disabled={disabled} onChange={e=>choose(Number(e.target.value))}>
        {timers.map(s=><option key={s} value={s}>{s?timeLabel(s):'Off'}</option>)}
      </select>
      <ChevronDown aria-hidden/>
    </span>
  </label>
}

// The server owns the deadline. Display the remaining time from the latest
// response, even after a tab has been backgrounded or the device sleeps.
export function TurnClock({r}:{r:View}){
  const deadline=r.turn?.deadline??0;
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{
    if(!deadline)return;
    setNow(Date.now());
    const interval=setInterval(()=>setNow(Date.now()),250);
    return ()=>clearInterval(interval);
  },[deadline]);
  const seconds=Math.max(0,Math.ceil((deadline-now)/1000));
  if(!deadline||r.phase!=='round')return null;
  const phase=r.turn?.clue?'Guess':'Clue';
  return <span title={phase+' timer'} className={'turn-clock'+(seconds<=10?' urgent':'')} role="timer" aria-live="off" aria-label={phase+' time remaining'}>
    <Timer aria-hidden/><span className="clock-phase">{phase}</span>{timeLabel(seconds)}
  </span>
}

type SendMove=(m:Omit<Action,'key'>)=>Promise<void>;
export function NextGame({r,busy,send}:{r:View,busy:boolean,send:SendMove}){
  const host=r.me===r.owner,ready=r.players[r.me].readyNext;
  const guests=r.players.filter((_,i)=>i!==r.owner);
  const count=guests.filter(p=>p.readyNext).length;
  return <div className="next-game">
    {host?<button className="button primary" disabled={busy} onClick={()=>send({action:'restart'})}>
      <Play size={16} fill="currentColor"/>Start next game
    </button>:<button className="smallbtn" disabled={busy} aria-pressed={ready}
      onClick={()=>send({action:'nextReady',readyNext:!ready})}>
      <Check/>{ready?'Ready!':'Ready for next game'}
    </button>}
    {!!guests.length&&<span>{count}/{guests.length} {guests.length===1?'guest':'guests'} ready{!host?' · '+r.players[r.owner].name+' starts the game':''}</span>}
  </div>
}

const messageTime=(at:number)=>new Date(at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
type SendChat=(channel:Channel,text:string)=>Promise<void>;
export function Chat({r,post}:{r:View,post:SendChat}){
  const [open,setOpen]=useState(false);
  const [channel,setChannel]=useState<Channel>('room');
  const [drafts,setDrafts]=useState({room:'',team:'',captains:''});
  const [sending,setSending]=useState(false),[error,setError]=useState('');
  const [seen,setSeen]=useState({room:0,team:0,captains:0});
  const dialog=useRef<HTMLDialogElement>(null),list=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null);
  const follow=useRef(true),previous=useRef('');
  const teamName=r.team===0?'Red':'Blue';
  const channels:Channel[]=r.chat.access?['room',r.chat.access]:['room'];
  const labels={room:'General',team:'Team',captains:'Captains'};
  const audience=channel==='captains'?'Red and Blue captains only':
    channel==='team'?teamName+' guessers only · No captains':'Everyone in this room';
  const otherCaptain=r.players[r.leads[1-r.team]]?.name;
  const placeholder=channel==='team'?'Message '+teamName+' guessers':
    channel==='captains'?'Message the other captain':'Message everyone';
  const hint=channel==='captains'?'Only you and '+otherCaptain+' can read this conversation.':
    channel==='team'?'Only guessers on your side can read these messages.':
    r.chat.access||r.team<0?'Send a message to both teams.':
    r.leads[r.team]===r.me?'Private chat opens when both captains have joined.':
    'Team chat opens when your side has at least two guessers.';
  const messages=r.chat[channel],last=messages.at(-1);
  const unread=(key:Channel)=>r.chat[key].filter(m=>!m.mine&&m.seq>seen[key]).length;
  const total=channels.reduce((sum,key)=>sum+unread(key),0);

  useEffect(()=>{
    const panel=dialog.current!;
    if(!open){panel.close();previous.current='';return}
    const wide=window.matchMedia('(min-width: 1140px)');
    const show=()=>{
      panel.close();
      if(wide.matches)panel.show();else panel.showModal();
    };
    show();wide.addEventListener('change',show);
    return ()=>{wide.removeEventListener('change',show);panel.close()};
  },[open]);
  useEffect(()=>{
    if(!open)return;
    if(last)setSeen(old=>({...old,[channel]:last.seq}));
    if(list.current&&(follow.current||last?.mine||previous.current!==channel)){
      list.current.scrollTop=list.current.scrollHeight;
      follow.current=true;
    }
    previous.current=channel;
  },[open,channel,last?.seq,last?.mine]);
  async function submit(event:FormEvent){
    event.preventDefault();
    const message=drafts[channel].trim();
    if(!message||sending)return;
    setSending(true);setError('');
    try{
      await post(channel,message);
      setDrafts(old=>old[channel]===drafts[channel]?{...old,[channel]:''}:old);
      input.current?.focus();
    }catch(e){setError(e instanceof Error?e.message:'Message could not be sent.')}
    finally{setSending(false)}
  }
  const close=()=>setOpen(false);
  const badge=(n:number)=>n>0?<b className="unread">{n>99?'99+':n}</b>:null;
  return <>
    <button type="button" className="utility chat-button" aria-label={total?'Chat, '+total+' unread':'Chat'}
      aria-expanded={open} aria-controls="chat-panel" title="Chat" onClick={()=>setOpen(!open)}>
      <MessageCircle/><span>Chat</span>{badge(total)}
    </button>
    <dialog ref={dialog} id="chat-panel" className="chat-panel" aria-label="Chat"
      onClick={e=>{if(e.currentTarget===e.target)close()}} onCancel={e=>{e.preventDefault();close()}}
      onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close()}}}>
      <div className={'chat-inner '+(channel==='team'?(r.team===0?'red-team':'blue-team'):channel==='captains'?'captain-chat':'public-chat')}>
        <div className="chat-heading">
          <h2>Chat</h2>
          {open&&r.phase==='round'&&<><span className="chat-team">{r.turn?.team===0?'Red':'Blue'} turn</span><TurnClock r={r}/></>}
          <button className="icon" aria-label="Close chat" onClick={close}><X/></button>
        </div>
        <div className="segments chat-tabs" role="group" aria-label="Chat channels">
          {channels.map(key=>
            <button key={key} type="button" aria-pressed={key===channel}
              onClick={()=>{setChannel(key);setError('')}}>
              {key==='room'?<UsersRound/>:key==='captains'?<Crown/>:<LockKeyhole/>}{labels[key]}{badge(unread(key))}
            </button>)}
        </div>
        <p className="chat-audience">{channel!=='room'&&<LockKeyhole aria-hidden/>}{audience}</p>
        <div className="messages" ref={list} role="log" aria-live="polite" aria-label={labels[channel]+' messages'}
          onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<48}}>
          {!messages.length&&<div className="chat-empty">
            {channel==='room'?<MessagesSquare/>:channel==='captains'?<Crown/>:<LockKeyhole/>}
            <b>{channel==='room'?'Say hello':channel==='captains'?'Captains only':'Talk strategy'}</b>
            <p>{hint}</p>
          </div>}
          {messages.map(m=><div key={channel+m.seq} className={'chat-line'+(m.mine?' mine':'')}>
            <div className="sender">
              <b className={m.side===0?'red-ink':m.side===1?'blue-ink':''}>{m.captain&&<Crown aria-label="Captain"/>}{m.mine?'You':m.name}</b>
              <time dateTime={new Date(m.sentAt).toISOString()}>{messageTime(m.sentAt)}</time>
            </div>
            <div className="bubble" dir="auto">{m.text}</div>
          </div>)}
        </div>
        {error&&<p className="error" role="alert">{error}</p>}
        <form className="compose" onSubmit={submit}>
          <input ref={input} value={drafts[channel]} aria-label={labels[channel]+' message'}
            autoComplete="off" maxLength={chatLength} enterKeyHint="send"
            placeholder={placeholder}
            onChange={e=>setDrafts({...drafts,[channel]:e.target.value})}/>
          <button aria-label="Send message" disabled={sending||!drafts[channel].trim()}><Send/></button>
        </form>
      </div>
    </dialog>
  </>;
}

export function pickedBy(r:View,seat:number,team:number){
  if(r.local)return team===0?'Red team':'Blue team';
  if(seat<0)return 'AI';
  return r.players[seat]?.name??'Player';
}

export function Roster({r}:{r:View}){
  return <div className="roster">
    {['Red','Blue'].map((color,team)=><section className={'lineup '+(team?'blue-team':'red-team')} key={team}>
      <h3><UsersRound/>{color} team</h3>
      {r.mode==='captain'&&<div className="roster-row"><b><Crown/>AI Captain</b></div>}
      {r.players.map((p,i)=>p.team===team&&<div className="roster-row" key={i}>
        <b>{p.name}{i===r.me&&<small> (you)</small>}</b>
        {r.leads[team]===i?<span className="leader"><Crown/>Captain</span>:<span>Guesser</span>}
        {!p.online&&<small>Away</small>}
      </div>)}
    </section>)}
  </div>
}
