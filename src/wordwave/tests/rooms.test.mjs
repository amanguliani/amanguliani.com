import {desiDecks,desiConcepts} from '../game/desi.ts';
import {hapticEvent,incomingChat} from '../app/haptics.ts';
// Node 24. Run with node --test tests/rooms.test.mjs
import {test,mock,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {play} from '../api.ts';
import {MemoryRooms} from '../memory.ts';
import {readFileSync} from 'node:fs';
import {createRoom,act,project} from '../game/engine.ts';
import {rankCards,clueRisk} from '../game/bot.ts';

const rooms=new MemoryRooms();
const POST=request=>play(request,rooms);
// Pin only the starter draw for scripted games. Card shuffles and IDs stay random.
let tosses=[];
const randomBytes=crypto.getRandomValues.bind(crypto);
mock.method(crypto,'getRandomValues',arr=>arr.length===1?arr.fill(tosses.shift()??0):randomBytes(arr));
beforeEach(()=>{tosses=[]});
const keys=Array.from({length:14},()=>crypto.randomUUID());
const call=async(i,action,params={},status=200)=>{
  const res=await POST(new Request('https://test.invalid/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:keys[i],name:'Player'+i,action,...params})}));
  const body=await res.json();
  assert.equal(res.status,status,JSON.stringify(body)); return body;
};
import {raceBoard,conflicts} from '../game/race.ts';
import {hindiCards} from '../game/mixed.ts';
import {hindiKeyword} from '../game/hindi.ts';
const solo=role=>createRoom({action:'solo',name:'Guest',key:keys[0],role},0);
const actAs=(r,i,action,part={},now=0)=>act(r,{action,key:keys[i],id:r.turn?.id,step:r.turn?.guesses.length,...part},now);
const view=(r,i=0)=>project(r,keys[i],'AAAAAA',1,0);
const hidden=(v)=>{
  assert.deepEqual(v.targets,[]);assert.deepEqual(v.opposing,[]);assert.equal(v.black,undefined);
  assert.equal(v.turn.suggestion,undefined);
  for(const forbidden of ['groups','whiteGroups','plan','due','secretHint','answer','keys'])assert(!JSON.stringify(v).includes('"'+forbidden+'":'));
  assert(keys.every(k=>!JSON.stringify(v).includes(k)));
};
test('Six-person shared play rejects stale simultaneous guesses, unauthorized actions and extra guests',async()=>{
  const {code}=await call(0,'create',{mode:'duo',capacity:6});
  for(let i=1;i<6;i++)await call(i,'join',{code});
  for(let i=0;i<6;i++)await call(i,'team',{code,team:i<3?0:1});
  await call(6,'join',{code},400);await call(6,'sync',{code},403);
  await call(1,'start',{code},400);await call(1,'leader',{code,seat:1},400);
  const v=await call(0,'start',{code}),{id}=v.turn;
  assert.equal(v.players.length,6);
  await call(2,'clue',{code,id,clue:'solstice',count:4},400);
  await call(0,'clue',{code,id,clue:'solstice',count:4});
  await call(0,'guess',{code,id,word:v.targets[0],step:0},400);
  for(const i of [1,2,4,5])hidden(await call(i,'sync',{code}));
  const simultaneous=await Promise.allSettled([1,2].map(i=>call(i,'guess',{code,id,word:v.targets[i],step:0})));
  assert.equal(simultaneous.filter(x=>x.status==='fulfilled').length,1);
  assert.match(simultaneous.find(x=>x.status==='rejected').reason.message,/teammate just played/);
  assert(rooms.collisions>0);
  let current=await call(1,'sync',{code});
  assert.equal(current.turn.guesses.length,1);
  await call(1,'guess',{code,id,step:0,word:v.targets[3]},409);
  current=await call(1,'guess',{code,id,step:1,word:v.targets[3]});
  assert.equal(current.score[0],2);
  current=await call(1,'pass',{code,id,step:2});assert.equal(current.turn.team,1);
  await call(1,'leave',{code});
  assert.equal((await call(0,'sync',{code})).phase,'lobby');
});
test('Host transfer, team selection and no co-op multiplayer option',async()=>{
  await call(0,'create',{mode:'bot'},400);
  const r=createRoom({key:keys[0],name:'A',action:'create',language:'en',mode:'captain'},0);
  actAs(r,0,'settings',{level:'sharp'});
  assert.throws(()=>actAs(r,0,'settings',{mode:'bot'}));
  actAs(r,1,'join',{name:'B'});
  actAs(r,0,'team',{team:1});actAs(r,1,'team',{team:0});
  assert.throws(()=>actAs(r,1,'claimHost',{},54999),/active host/);
  actAs(r,1,'sync',{},58000);assert.equal(r.owner,0);
  assert(project(r,keys[1],'AAAAAA',1,58000).canClaim);
  actAs(r,1,'claimHost',{},58000);assert.equal(r.owner,1);
  actAs(r,0,'sync',{},58001);assert.equal(r.owner,1);
  assert.throws(()=>actAs(r,0,'claimHost',{},58001),/active host/);
  actAs(r,1,'start',{},58002);
  assert.equal(view(r,1).team,0);hidden(view(r));
});
test('Roman Hindi spelling variants and English produce equivalent guesses',()=>{
  const pool=['chhaata','cloud','kela','guitar','ghadi','taalaab','sword'];
  const top=clue=>rankCards(clue,pool,'sharp',()=>.5).slice(0,2).sort();
  for(const clue of ['Baarish','Barish','Rain'])assert.deepEqual(top(clue.toLowerCase()),['chhaata','cloud']);
});
test('Lobby choice controls four-player roles and can change before start',async()=>{
  const {code}=await call(0,'create',{mode:'duo'});
  for(let i=1;i<4;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:Math.floor(i/2)});
  await call(2,'settings',{mode:'captain',code},400);
  let v=await call(0,'settings',{mode:'captain',code});
  assert.deepEqual(v.leads,[-1,-1]);
  assert.deepEqual(v.players.map(p=>p.team),[0,0,1,1]);
  v=await call(0,'start',{code});
  assert(!v.giver&&v.turn.clue);
  await call(0,'lobby',{code});
  v=await call(0,'settings',{mode:'duo',code});
  assert.deepEqual(v.leads,[0,2]);
  assert.deepEqual(v.players.map(p=>p.team),[0,0,1,1]);
  v=await call(0,'start',{code});
  assert(v.giver&&!v.turn.clue&&v.targets.length===9);
  assert.equal((await call(2,'sync',{code})).giver,true);
  for(const i of [1,3])hidden(await call(i,'sync',{code}));
});
import {textDecks,textReadings} from '../game/associations.ts';
import {englishDecks} from '../game/english.ts';
const words=groups=>groups.flatMap(g=>g.words);
const teams=(size=2,mode='captain',level='casual')=>{
  const r=createRoom({key:keys[0],name:'Player0',action:'create',mode,level,capacity:size},0);
  for(let i=1;i<size;i++)actAs(r,i,'join',{name:'Player'+i});
  for(let i=0;i<size;i++)actAs(r,i,'team',{team:mode==='duo'?Math.floor(i/Math.ceil(size/2)):i%2});
  actAs(r,0,'start');
  return r;
};
const neutral=r=>r.board.find(w=>![...words(r.groups),...words(r.whiteGroups),r.black].includes(w));

test('5000 deals · 9 and 8 follow the starting side, one black, seven neutrals, legal clues and balanced languages',()=>{
  const byLevel={casual:new Set(),sharp:new Set()};
  for(const level of ['casual','sharp'])for(const mixed of [false,true])for(let n=0;n<1250;n++){
    const starter=n%2;
    const {board,groups,whiteGroups,black}=raceBoard(mixed,level,starter);
    const all=[...groups,...whiteGroups],targets=words(all);
    assert.equal(board.length,25);
    assert.equal(new Set(mixed?board.map(hindiKeyword):board).size,25);
    assert.equal(board.filter(w=>hindiCards.has(w)).length,mixed?12:0);
    assert.equal(words(groups).length,9-starter);assert.equal(words(whiteGroups).length,8+starter);
    assert.equal(new Set([...targets,black]).size,18);
    assert([...targets,black].every(w=>board.includes(w)));
    assert.equal(board.filter(w=>w!==black&&!targets.includes(w)).length,7);
    assert.equal(new Set(all.map(g=>g.clue)).size,all.length);
    for(const {clue,words:cluster} of all){
      byLevel[level].add(clue);
      assert([...textDecks[level],...(mixed?desiDecks[level]:[])].some(t=>t.meaning===clue||t.topic===clue));
      assert(/^[a-z]+$/.test(clue));
      assert(!board.some(w=>conflicts(clue,w,mixed)));
      if(mixed)assert(cluster.some(w=>hindiCards.has(w))&&cluster.some(w=>!hindiCards.has(w)));
    }
    assert(board.every(w=>/^[a-z]+$/.test(w)));
  }
  for(const level of ['casual','sharp'])assert(byLevel[level].size>=35);
});
for(const size of [2,3,4])test('AI Captain has public live picks with '+size+' players, no leaked key and no replay',()=>{
  const r=teams(size),first=view(r,0);
  assert.deepEqual(first.goals,[9,8]);assert.deepEqual(first.leads,[-1,-1]);
  assert(first.turn.clue&&!first.turn.computer);
  for(let i=0;i<size;i++){
    const v=view(r,i);hidden(v);assert.equal(v.team,i%2);
    assert.deepEqual(v.turn,first.turn);
  }
  assert.throws(()=>actAs(r,0,'clue',{clue:'testing',count:3}));
  assert.throws(()=>actAs(r,1,'guess',{word:r.black}));
  const w=words(r.groups)[0];
  actAs(r,0,'guess',{word:w});
  assert.throws(()=>actAs(r,0,'guess',{step:0,word:r.black}));
  assert.deepEqual(view(r,1).turn.guesses,[{word:w,seat:0,side:0,hit:true}]);
  actAs(r,size===2?0:2,'guess',{word:neutral(r)});
  for(let i=0;i<size;i++){
    const v=view(r,i);hidden(v);assert.equal(v.turn.team,1);
    assert.equal(v.history[0].clue,first.turn.clue);assert.equal(v.history[0].reason,'miss');
    assert.equal(v.history[0].guesses.length,2);assert.deepEqual(v.revealed,view(r).revealed);
    assert.deepEqual(v.score,[1,0]);
  }
  assert.throws(()=>actAs(r,1,'guess',{word:w}));
  assert.throws(()=>actAs(r,1,'guess',{word:neutral(r)}));
  const count=r.turn.count;
  for(const word of words(r.whiteGroups).slice(0,count))actAs(r,1,'guess',{word});
  assert.equal(r.turn.team,1);
  actAs(r,size===4?3:1,'guess',{word:words(r.whiteGroups)[count]});
  assert.equal(r.history.at(-1).reason,'bonus');assert.equal(r.turn.team,0);
  assert.equal(r.found[1].length,count+1);
});
test('Opposing picks end a turn, award the owner and can immediately win the game',()=>{
  const r=teams();
  for(const [n,word] of words(r.whiteGroups).entries()){
    actAs(r,0,'guess',{word});
    assert.equal(r.found[1].length,n+1);
    assert.equal(r.history.at(-1).guesses[0].hit,false);
    if(n<7){
      assert.equal(r.history.at(-1).reason,'opponent');
      assert.equal(r.turn.team,1);
      actAs(r,1,'pass');
    }
  }
  assert.equal(r.phase,'end');assert.equal(view(r).winner,1);assert.deepEqual(view(r).score,[0,8]);
  tosses=[1];actAs(r,0,'restart');assert.deepEqual(view(r).goals,[8,9]);assert.equal(r.turn.team,1);
  assert.equal(r.winner,undefined);assert.deepEqual(view(r).revealed,[]);
  hidden(view(r));
});
for(const team of [0,1])test('Black card immediately beats team '+team+' on a bonus and blocks all further actions',()=>{
  const r=teams(4);
  if(team)actAs(r,0,'pass');
  const t=r.turn;
  for(const word of words(team?r.whiteGroups:r.groups).slice(0,t.count))actAs(r,team,'guess',{word});
  assert.equal(t.guesses.length,t.count);assert.equal(r.phase,'round');
  actAs(r,team,'guess',{word:r.black});
  assert.equal(r.phase,'end');
  for(let i=0;i<4;i++){
    const v=view(r,i);assert.equal(v.winner,1-team);assert.equal(v.black,r.black);
    assert.equal(v.history.at(-1).reason,'black');assert.equal(v.revealed.at(-1).side,'black');
    assert.throws(()=>actAs(r,i,'pass'));assert.throws(()=>actAs(r,i,'guess',{word:neutral(r)}));
  }
});
test('Human captains · private keys, public clues and picks, case-insensitive room-wide uniqueness, 9/8 limits, reset on rematch',async()=>{
  const {code}=await call(0,'create',{mode:'duo'});
  await call(0,'start',{code},400);
  for(let i=1;i<=3;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:Math.floor(i/2)});
  await call(0,'leader',{code,seat:3,name:'Player3'});
  const red=await call(0,'start',{code}),white=await call(3,'sync',{code});
  const id=red.turn.id;
  assert.equal(red.targets.length,9);assert.equal(white.targets.length,8);
  assert.equal(red.black,white.black);assert(red.black&&red.board.includes(red.black));
  assert.deepEqual(red.opposing,white.targets);assert.deepEqual(white.opposing,red.targets);
  hidden(await call(2,'sync',{code}));
  for(const count of [0,-1,10,1.1,null,'3'])await call(0,'clue',{code,id,count,clue:'solstice'},400);
  for(const clue of [red.board[0],hindiKeyword(red.targets[0]),'a b','12','हिंदी'])await call(0,'clue',{code,id,count:2,clue},400);
  await call(0,'clue',{code,id,count:4,clue:'Solstice'});
  for(const i of [0,1,2,3])assert.equal((await call(i,'sync',{code})).turn.clue,'Solstice');
  for(let step=0;step<5;step++)await call(1,'guess',{code,id,word:red.targets[step],step});
  let v=await call(2,'sync',{code});
  assert.equal(v.history[0].clue,'Solstice');assert.equal(v.history[0].guesses.length,5);hidden(v);
  const next=v.turn.id;
  assert.match((await call(3,'clue',{code,id:next,clue:' SOLSTICE ',count:2},400)).error,/already/);
  await call(3,'clue',{code,id:next,clue:'siesta',count:9},400);
  await call(3,'clue',{code,id:next,clue:'siesta',count:8});
  await call(2,'pass',{code,id:next,step:0});
  const last=(await call(0,'sync',{code})).turn.id;
  await call(0,'clue',{code,id:last,clue:'solstice',count:2},400);
  await call(0,'clue',{code,id:last,clue:'siesta',count:2},400);
  await call(0,'clue',{code,id:last,clue:'aurora',count:5},400);
  await call(0,'clue',{code,id:last,clue:'aurora',count:4});
  for(let step=0;step<4;step++)v=await call(1,'guess',{code,id:last,word:red.targets[5+step],step});
  assert.equal(v.phase,'end');assert.equal(v.winner,0);assert.deepEqual(v.score,[9,0]);
  tosses=[1];v=await call(0,'restart',{code,id:last});
  assert.equal(v.turn.team,1);assert.deepEqual(v.goals,[8,9]);assert.deepEqual(v.leads,[1,2]);
  assert.equal(v.history.length,0);hidden(v);
  await call(2,'clue',{code,id:v.turn.id,count:9,clue:'solstice'});
});
test('Roman spelling variants are also blocked when a team passes without a guess',()=>{
  const r=teams(4,'duo');
  const [a,b]=r.board.some(w=>conflicts(w,'baarish',true))?['diwali','deepavali']:['baarish','barish'];
  actAs(r,0,'clue',{clue:a,count:3});actAs(r,1,'pass');
  assert.throws(()=>actAs(r,2,'clue',{clue:b,count:1}),/already/);
});
test('AI clues stay unique when all themed clues have been used, across all levels and languages',()=>{
  for(const level of ['easy','casual','sharp'])for(const language of ['mix','en']){
    const r=createRoom({action:'create',name:'A',key:keys[0],mode:'captain',level,language},0);
    actAs(r,1,'join',{name:'B'});actAs(r,0,'team',{team:0});actAs(r,1,'team',{team:1});actAs(r,0,'start');
    const used=new Set();
    for(let i=0;i<20;i++){
      const {clue,count,team}=r.turn;
      assert(clue&&count>=1&&!used.has(clue));used.add(clue);
      assert(!r.board.some(w=>conflicts(w,clue,language==='mix')));
      actAs(r,team,'pass');
    }
  }
});
test('Solo and the AI opponent use separate goals, open picks and clues, and stop on a fatal pick',()=>{
  const r=solo('give'),v=view(r);assert.equal(v.targets.length,9);assert.equal(v.opposing.length,8);
  actAs(r,0,'clue',v.turn.suggestion);
  const t=r.turn;
  t.plan=[v.targets[0],v.black,v.targets[1]];
  actAs(r,0,'sync',{},949);assert.equal(t.guesses.length,0);
  actAs(r,0,'sync',{},950);assert.equal(t.guesses.length,1);
  actAs(r,0,'sync',{},1800);assert.equal(t.guesses.length,2);
  assert.equal(r.phase,'end');assert.equal(view(r).winner,1);assert.equal(t.due,0);
  actAs(r,0,'restart',{role:'guess'});hidden(view(r));
  actAs(r,0,'pass');assert(view(r).turn.clue&&view(r).turn.computer);
  r.turn.plan=[r.black];actAs(r,0,'skip');assert.equal(view(r).winner,0);
});
test('One-device 2 vs 2 hides the key and keeps clues public during handoffs',async()=>{
  const {code}=await call(0,'create',{mode:'duo'});
  let v=await call(0,'local',{code});
  const move=(action,args={})=>call(0,action,{code,id:v.turn.id,step:v.turn.guesses.length,...args});
  for(let team=0;team<2;team++){
    assert(v.handoff&&v.local&&v.giver&&v.team===team);hidden(v);
    v=await move('ready');const answers=v.targets;
    assert(v.giver&&answers.length===9-team&&v.black);
    const captainId=v.turn.id,clue=team?'aurora':'solstice';
    v=await move('clue',{clue,count:2});
    assert.notEqual(v.turn.id,captainId);
    assert(v.handoff&&v.turn.clue===clue&&!v.giver);hidden(v);
    await call(0,'ready',{code,id:captainId},400);
    await call(0,'guess',{code,id:v.turn.id,step:0,word:answers[0]},400);
    v=await move('ready');assert.equal(v.turn.clue,clue);
    assert(!v.turn.computer);hidden(v);
    for(let i=0;i<3;i++)v=await move('guess',{word:answers[i]});
    assert.equal(v.lastTurn.reason,'bonus');assert.equal(v.lastTurn.points,3);
  }
  assert.deepEqual(v.score,[3,3]);
  v=await move('lobby');assert(!v.local&&!v.handoff&&v.phase==='lobby');
});
test('One-device AI Captain returns to online play with the same room code',async()=>{
  const {code}=await call(0,'create',{mode:'captain',level:'sharp'});
  await call(0,'start',{code},400);
  let v=await call(0,'local',{code});assert(v.local&&v.turn.clue&&!v.turn.computer);
  const first=v.turn.clue;
  await call(1,'join',{code},400);
  v=await call(0,'pass',{code,id:v.turn.id,step:0});
  assert(v.handoff&&v.turn.clue!==first&&v.history[0].clue===first);hidden(v);
  v=await call(0,'ready',{code,id:v.turn.id});assert.equal(v.team,1);
  await call(0,'lobby',{code});await call(1,'join',{code});await call(0,'team',{code,team:1});await call(1,'team',{code,team:0});
  v=await call(0,'start',{code});assert.equal(v.owner,v.me);assert.equal(v.team,1);
  assert(v.turn.clue&&!v.local&&!v.handoff);
  const red=await call(1,'sync',{code});assert.equal(red.turn.clue,v.turn.clue);assert.deepEqual(red.board,v.board);
});
test('Random draws allow the same starter twice, persist on sync and set 9 for that side in every mode',()=>{
  for(const mode of ['captain','duo']){
    tosses=[1,1,0,0];
    const r=teams(4,mode);
    for(const [index,first] of [1,1,0,0].entries()){
      if(index)actAs(r,0,'restart');
      assert.equal(r.turn.team,first);
      for(let i=0;i<4;i++){
        actAs(r,i,'sync');
        const v=view(r,i);
        assert.equal(v.starter,first);
        assert.equal(v.goals[first],9);assert.equal(v.goals[1-first],8);
        assert.equal(v.turn.team,first);
      }
      if(mode==='duo')actAs(r,r.leads[first],'clue',{clue:'aurora',count:9});
      const guesser=mode==='captain'?first:r.leads[first]^1;
      actAs(r,guesser,'guess',{word:r.black});
      assert.equal(r.winner,1-first);
    }
    assert.equal(tosses.length,0);
  }
});
test('Blue starts locally and a solo bot can open with a public clue',()=>{
  tosses=[1,1,1];
  for(const mode of ['duo','captain']){
    const r=createRoom({key:keys[0],name:'A',action:'create',mode},0);
    actAs(r,0,'local');const v=view(r);
    assert.equal(v.team,1);assert.deepEqual(v.goals,[8,9]);
    if(mode==='duo'){assert(v.handoff);actAs(r,0,'ready');assert.equal(view(r).targets.length,9)}
    else assert(v.turn.clue);
  }
  const v=view(solo('guess'));
  assert(v.turn.computer&&v.turn.team===1&&v.turn.clue);assert.deepEqual(v.goals,[8,9]);hidden(v);
});
import {PACKS} from '../game/packs.ts';
import {pictures} from '../game/pictures.ts';
test('All seven pack combinations in text and pictures, including all-hyphen English Duet',()=>{
  for(const level of ['easy','casual','sharp'])for(const format of ['text','pictures'])for(let mask=1;mask<8;mask++){
    const packs=PACKS.filter((_,i)=>mask&(1<<i));
    for(let i=0;i<30;i++){
      const {board,groups,whiteGroups,black}=raceBoard(packs.includes('hi'),level,i%2,packs,format);
      assert.equal(new Set(board).size,25);
      const hyphenated=board.filter(w=>w.includes('-'));
      assert(hyphenated.every(w=>/^[a-z]+(-[a-z]+)+$/.test(w)));
      assert(Math.abs(hyphenated.length-(packs.includes('duet')?25/packs.length:0))<1);
      const all=[...groups,...whiteGroups];
      const widths=side=>side.map(g=>g.words.length).sort((a,b)=>b-a);
      const nine=widths(i%2?whiteGroups:groups),eight=widths(i%2?groups:whiteGroups);
      assert.equal(nine.length,eight.length);
      assert(nine.every((size,j)=>size>=eight[j]&&size<=eight[j]+1));
      if(nine.length<4)assert.equal(nine[0],eight[0]);
      assert.equal(new Set([...words(all),black]).size,18);
      assert(all.every(g=>!board.some(w=>conflicts(w,g.clue,packs.includes('hi')))));
      if(format==='pictures'){
        assert(board.every(w=>pictures[w]));assert.equal(new Set(board.map(w=>pictures[w])).size,25);
      }
    }
  }
});
test('12 concurrent joins, capacity, no premature start, team changes, lock, and public picture board',async()=>{
  const {code}=await call(0,'create',{capacity:12,mode:'captain',packs:['duet'],format:'pictures'});
  await Promise.all(Array.from({length:11},(_,i)=>call(i+1,'join',{code})));
  await call(12,'join',{code},400);
  const v=await call(0,'sync',{code});
  assert(v.players.every(p=>p.team===-1));assert.equal(v.capacity,12);
  await call(0,'start',{code},400);
  for(let i=0;i<5;i++)await call(i,'team',{code,team:0});
  const race=await Promise.allSettled([5,6].map(i=>call(i,'team',{code,team:0})));
  assert.equal(race.filter(a=>a.status==='fulfilled').length,1);
  const free=race[0].status==='fulfilled'?6:5;
  await call(free,'team',{code,team:1});
  for(let i=7;i<12;i++)await call(i,'team',{code,team:1});
  await call(0,'team',{code,team:1},400);
  await call(0,'team',{code,team:-1});await call(free,'team',{code,team:0});await call(0,'team',{code,team:1});
  const started=await call(0,'start',{code});
  assert.equal(started.team,1);
  assert.deepEqual(started.packs,['duet']);assert.equal(started.format,'pictures');
  assert(started.board.every(w=>pictures[w]&&w.includes('-')));
  for(let i=0;i<12;i++){
    const p=await call(i,'sync',{code});assert.deepEqual(p.board,started.board);
    assert.deepEqual(p.turn,started.turn);hidden(p);
  }
  await call(4,'team',{code,team:1},400);
  await call(0,'settings',{code,capacity:10},400);
});
test('Validate player counts and deck selection, support resizing and preserve other teams when someone leaves',async()=>{
  for(const capacity of [1,0,4.5,13,'4',null])await call(0,'create',{capacity},400);
  for(const packs of [[],['en','en'],['unknown'],'hi'])await call(0,'create',{packs},400);
  await call(0,'create',{mode:'duo',capacity:3},400);
  const {code}=await call(0,'create',{mode:'captain',capacity:3});
  await call(0,'settings',{code,mode:'duo'},400);await call(0,'settings',{code,format:'bad'},400);
  await call(1,'join',{code});await call(2,'join',{code});
  await call(2,'settings',{code,capacity:6},400);
  await call(0,'settings',{code,capacity:2},400);
  await call(0,'settings',{code,capacity:7,packs:['hi'],format:'text',mode:'duo'});
  for(let i=3;i<7;i++)await call(i,'join',{code});
  for(let i=0;i<7;i++)await call(i,'team',{code,team:i<3?0:1});
  await call(0,'leader',{code,seat:6,name:'Player6'});await call(2,'leave',{code});
  const six=await call(0,'sync',{code});
  assert.equal(six.leads[1],5);assert.equal(six.players[5].name,'Player6');
  await call(0,'start',{code},400);await call(3,'team',{team:0,code});
  const playing=await call(0,'start',{code});assert.equal(playing.language,'hi');
  assert.deepEqual(playing.players.map(p=>p.team),[0,0,0,1,1,1]);
});
test('All legal group sizes support self-selection and rematches rotate through every human captain',()=>{
  for(const mode of ['captain','duo'])for(let count=mode==='duo'?4:2;count<=12;count++){
    const r=teams(count,mode);
    const seen=new Set();
    for(let n=0;n<Math.ceil(count/2);n++){
      if(n)actAs(r,0,'restart');
      const team=r.turn.team,members=r.players.map((p,i)=>p.side===team?i:-1).filter(i=>i>=0);
      if(mode==='duo'){
        r.leads.forEach(i=>seen.add(i));
        assert(r.leads.every((seat,side)=>r.players[seat].side===side));
        actAs(r,r.leads[team],'clue',{clue:'aurora',count:3});
      }
      actAs(r,members.find(i=>i!==r.leads[team]),'guess',{word:r.black});
      assert.equal(r.phase,'end');assert.equal(r.winner,1-team);
    }
    if(mode==='duo')assert.equal(seen.size,count);
  }
});

import {sceneAlt,sceneTags,depicts,pictureThemes} from '../game/pictures.ts';
import {pictureHint} from '../game/bot.ts';
test('All 144 distinct picture cards have descriptions, visual hooks and equivalent pack captions',()=>{
  const files=new Set(Object.values(pictures));
  assert.equal(files.size,144);
  const binary=new Set();
  for(const path of files){
    const buf=readFileSync(new URL('../../../public'+path,import.meta.url));
    assert.equal(buf.subarray(8,12).toString(),'WEBP');
    assert(buf.length>2500);
    binary.add(buf.toString('base64'));
  }
  assert.equal(binary.size,144);
  for(const w of Object.keys(pictures)){
    assert(sceneAlt(w).length>15);
    assert(sceneTags(w).length>=3);
  }
  for(const theme of pictureThemes)for(const [i,en] of theme.en.entries()){
    assert.equal(pictures[en],pictures[theme.hi[i]]);
    assert.equal(pictures[en],pictures[theme.duet[i]]);
  }
});
test('Picture clues connect secondary details. Mixed boards never deal a matching black card for a planned clue',()=>{
  assert(depicts('wave','ocean')&&depicts('lehar','music')&&depicts('high-voltage','sangeet'));
  assert(depicts('rocket','reading')&&depicts('rocket','space'));
  const rank=rankCards('music',['pig','wave','lightning','carrot'],'sharp',()=>.5,true);
  assert.deepEqual(rank.slice(0,2).sort(),['lightning','wave']);
  const hint=pictureHint(['wave','lightning'],['scarf','train'],'train',word=>word==='music',false);
  assert.deepEqual(hint,{clue:'music',count:2});
  assert.equal(pictureHint(['wave','lightning'],['guitar'],'guitar',word=>word==='music',false),undefined);
  for(let i=0;i<500;i++){
    const {board,black,groups,whiteGroups}=raceBoard(true,i%2?'sharp':'casual',i%2,['en','hi','duet'],'pictures');
    for(const g of [...groups,...whiteGroups]){
      assert(!depicts(black,g.clue));
      assert.deepEqual(board.filter(w=>depicts(w,g.clue)).sort(),[...g.words].sort());
    }
  }
});
test('Human picture clues can describe an object even when it is the internal caption. Repeats still fail.',()=>{
  const r=createRoom({key:keys[0],name:'Host',action:'create',mode:'duo',format:'pictures',packs:['en']},0);
  actAs(r,0,'local');actAs(r,0,'ready');
  const clue=r.board[0];
  actAs(r,0,'clue',{clue,count:2});actAs(r,0,'ready');
  hidden(view(r));
  actAs(r,0,'pass');actAs(r,0,'ready');
  assert.throws(()=>actAs(r,0,'clue',{clue,count:3}),/already been used/);
});

import {connected,textHint} from '../game/associations.ts';
import {levels} from '../game/difficulty.ts';
test('Easy saves, syncs, and survives rematches. Hard still allows a nine-card human clue.',async()=>{
  const {code}=await call(0,'create',{mode:'captain',level:'easy'});
  const guest=await call(1,'join',{code});
  assert.equal(guest.level,'easy');
  await call(1,'settings',{code,level:'sharp'},400);
  await call(0,'settings',{code,level:'mediumish'},400);
  assert.equal((await call(0,'settings',{code,level:'sharp'})).level,'sharp');
  assert.equal((await call(1,'sync',{code})).level,'sharp');
  for(const level of levels){
    const r=teams(4,'duo',level);
    actAs(r,0,'clue',{clue:'aphelion',count:9});
    assert.equal(r.turn.count,9);
    actAs(r,1,'guess',{word:r.black});
    actAs(r,0,'restart');
    assert.equal(view(r).level,level);
    assert.equal(view(r).phase,'round');
  }
  for(const role of ['give','guess']){
    const r=createRoom({action:'solo',name:'Solo',role,level:'easy',key:keys[0]},0);
    assert.equal(view(r).level,'easy');
    assert((role==='give'?view(r).turn.suggestion:view(r).turn).count>=3);
  }
});
test('Difficulty changes deals in both formats and the AI trades coverage only for safer clues',t=>{
  let seed=301;
  const random=Math.random;
  t.after(()=>{Math.random=random});
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(const format of ['text','pictures']){
    const matches=format==='text'?connected:depicts;
    const first=[];
    for(const level of levels){
      let coverage=0;
      for(let i=0;i<140;i++){
        const packs=PACKS.filter((_,j)=>((i%7)+1)&(1<<j));
        const r=createRoom({action:'create',name:'Captain',mode:'captain',level,format,packs,key:keys[0]},0);
        actAs(r,0,'local');
        for(let turn=0;turn<2;turn++){
          const {clue,count,team}=r.turn;
          const own=team?r.whiteGroups:r.groups;
          const hits=r.board.filter(w=>matches(w,clue));
          assert.equal(hits.length,count);assert(hits.every(w=>words(own).includes(w)));
          assert(!hits.includes(r.black));
          const rivals=new Set(words(team?r.groups:r.whiteGroups));
          const others=r.board.filter(w=>!words(own).includes(w));
          const risk=(key,items)=>clueRisk(key,items,others,r.black,rivals,format==='pictures');
          for(const group of own)if(group.words.length>count){
            assert(risk(group.clue,group.words)>risk(clue,hits));
          }
          coverage+=count;
          if(turn===0)actAs(r,0,'pass');
        }
      }
      first.push(coverage/280);
    }
    assert(first[0]>first[1]+.4&&first[1]>first[2]+.4,first.join(','));
  }
});
test('Connections can cross the original groups without a difficulty cap and avoid other cards',()=>{
  const targets=['moon','planet','star','rocket','earth','comet'];
  const result=textHint(targets,['desk'],'en',()=>true,3);
  assert.equal(result.count,6);
  assert.equal(textHint(targets,['satellite'],'en',()=>true,5),undefined);
  const r=teams();
  r.groups=[{clue:'time',words:['clock','watch']},{clue:'fruit',words:['grape','mango','banana','apple']},{clue:'travel',words:['train','passport','suitcase']}];
  r.whiteGroups=[{clue:'fire',words:['flame','smoke','match','candle']},{clue:'reading',words:['shelf','page','book','novel']}];
  r.black='tunnel';
  r.board=[...words(r.groups),...words(r.whiteGroups),'tunnel','island','ballet','wing','summer','cube','net','road'];
  r.history=[];r.turn.clue='orchestra';r.turn.count=2;
  for(const word of ['grape','apple','banana'])actAs(r,0,'guess',{word});
  actAs(r,1,'pass');
  assert.equal(r.turn.team,0);
  assert(r.turn.count>=2);
  assert.notEqual(r.turn.clue,'fruit');
});

import {chatLimit,chatLength} from '../game/social.ts';
test('General reaches everyone. Red, Blue and the two human captains have disjoint private channels.',async()=>{
  const {code}=await call(0,'create',{mode:'duo',capacity:6,timer:120});
  for(let i=1;i<6;i++)await call(i,'join',{code});
  const sync=i=>call(i,'sync',{code});
  const say=async(i,channel,message,status=200,extra={})=>{
    const v=await sync(i);
    return call(i,'chat',{code,channel,message,team:v.team,gameNumber:v.gameNumber,chatEpoch:v.chat.epoch,...extra},status);
  };
  assert.equal((await call(0,'team',{code,team:0})).chat.access,null);
  await say(0,'captains','no counterpart',403);
  for(let i=1;i<4;i++)await call(i,'team',{code,team:i%2});
  assert.equal((await sync(0)).chat.access,'captains');
  assert.equal((await sync(1)).chat.access,'captains');
  assert.equal((await sync(2)).chat.access,null);
  await say(4,'team','No seat yet',403);
  await say(2,'team','Only two',403);
  await say(1,'team','captain cannot join',403);
  await say(2,'captains','forged captain',403,{seat:0,captain:true});
  await say(0,'unlisted','invalid',400);
  await say(1,'room','   ',400);
  await say(0,'room','A'.repeat(chatLength+1),400);
  await say(4,'room','Hello, everyone!');
  assert.equal((await call(4,'team',{code,team:0})).chat.access,'team');
  assert.equal((await sync(3)).chat.access,null);
  assert.equal((await call(5,'team',{code,team:1})).chat.access,'team');
  await say(2,'team','forged side',409,{team:1});
  await say(3,'team','old client',409,{chatEpoch:undefined});
  const messages=['captain-red','captain-blue','red-message','blue-message','red-reply','blue-reply'];
  await Promise.all(messages.map((msg,i)=>say(i,i<2?'captains':'team',msg)));
  for(let i=0;i<6;i++){
    const v=await sync(i),captain=i<2,channel=captain?'captains':'team';
    assert.equal(v.chat.room[0].text,'Hello, everyone!');
    assert.equal(v.chat.access,channel);
    assert.deepEqual(v.chat[captain?'team':'captains'],[]);
    assert.equal(v.chat[channel].length,2);
    assert.equal(v.chat[channel].filter(m=>m.mine).length,1);
    assert(v.chat[channel].every(m=>m.captain===captain));
    for(let j=0;j<6;j++)assert.equal(JSON.stringify(v).includes(messages[j]),captain?j<2:j>=2&&i%2===j%2);
    assert(keys.every(k=>!JSON.stringify(v).includes(k)));
    assert(!JSON.stringify(v).includes('"author":'));
  }
  const s=await call(0,'start',{code});
  await Promise.all([say(0,'room','all'),say(2,'team','red in play'),say(3,'team','blue in play'),say(1,'captains','captains in play')]);
  const after=await sync(4);
  hidden(after);
  assert.equal(after.turn.deadline,s.turn.deadline);
  assert.equal(after.turn.id,s.turn.id);
  assert.equal(after.chat.room.at(-1).text,'all');
  assert.equal(after.chat.team.at(-1).text,'red in play');
  assert(!JSON.stringify(after).includes('blue in play'));
  assert(!JSON.stringify(after).includes('captains in play'));
  assert.equal((await sync(0)).chat.captains.at(-1).text,'captains in play');
  await say(0,'team','no peeking',403);
  await say(4,'captains','no peeking',403);
});

const chatAs=(r,i,channel,message,overrides={})=>{
  const v=view(r,i);
  return actAs(r,i,'chat',{channel,message,team:v.team,gameNumber:v.gameNumber,chatEpoch:v.chat.epoch,...overrides});
};
test('Seat reuse and a shuffled captain pair cannot inherit private messages or private drafts',()=>{
  const r=teams(8,'duo');
  for(let i=0;i<chatLimit+3;i++)chatAs(r,1,'team','line '+i);
  assert.equal(view(r,2).chat.team.length,chatLimit);
  assert.equal(view(r,2).chat.team[0].text,'line 3');
  chatAs(r,1,'room','former member');
  chatAs(r,0,'captains','old pair');
  actAs(r,0,'lobby');
  const oldPair=view(r,4).chat.epoch,oldTeam=view(r,2).chat.epoch;
  actAs(r,0,'leader',{seat:1});
  assert.deepEqual(view(r,0).chat.team,[]);
  assert.deepEqual(view(r,1).chat.team,[]);
  assert.deepEqual(view(r,1).chat.captains,[]);
  assert.deepEqual(view(r,4).chat.captains,[]);
  assert.equal(view(r,2).chat.team.length,chatLimit);
  assert.throws(()=>chatAs(r,4,'captains','stale captain send',{chatEpoch:oldPair}),/members changed/);
  assert.throws(()=>chatAs(r,2,'team','stale team send',{chatEpoch:oldTeam}),/members changed/);
  chatAs(r,1,'captains','new pair');
  assert.equal(view(r,4).chat.captains.at(-1).text,'new pair');
  chatAs(r,2,'team','new team');
  assert.deepEqual(view(r,0).chat.team.map(m=>m.text),['new team']);
  assert(!JSON.stringify(view(r,1)).includes('new team'));
  actAs(r,1,'leave');
  actAs(r,8,'join',{name:'Player1'});
  actAs(r,8,'team',{team:0});
  assert.deepEqual(view(r,8).chat.team,[]);
  assert(!view(r,8).chat.room.at(-1).mine);
  assert.deepEqual(view(r,4).chat.team,[]);
  assert.deepEqual(view(r,4).chat.captains,[]);
});
test('AI Captain 2 vs 2 provides a private chat to both pairs, in the lobby and in play',async()=>{
  const {code}=await call(0,'create',{mode:'captain',capacity:4});
  for(let i=1;i<4;i++)await call(i,'join',{code});
  const sync=i=>call(i,'sync',{code});
  const say=async(i,message,status=200,extra={})=>{
    const v=await sync(i);
    return call(i,'chat',{code,channel:'team',message,team:v.team,gameNumber:v.gameNumber,chatEpoch:v.chat.epoch,...extra},status);
  };
  for(let i=0;i<2;i++)assert.equal((await call(i,'team',{code,team:i})).chat.access,null);
  await say(0,'alone',403);
  assert.equal((await call(2,'team',{code,team:0})).chat.access,'team');
  assert.equal((await sync(1)).chat.access,null);
  await say(2,'red lobby');
  assert.equal((await call(3,'team',{code,team:1})).chat.access,'team');
  await say(1,'blue lobby');
  await call(0,'start',{code});
  await Promise.all([say(0,'red game'),say(3,'blue game')]);
  await say(0,'pretend blue',409,{team:1});
  await say(1,'captain spoof',403,{channel:'captains'});
  for(let i=0;i<4;i++){
    const v=await sync(i);
    assert.equal(v.chat.access,'team');
    assert.deepEqual(v.chat.team.map(m=>m.text),i%2?['blue game']:['red game']);
    assert.equal(v.chat.team[0].mine,i===0||i===3);
    assert(!JSON.stringify(v).includes(i%2?'red game':'blue game'));
    assert.deepEqual(v.chat.room,[]);assert.deepEqual(v.chat.captains,[]);
  }
  await call(0,'lobby',{code});
  await call(0,'settings',{code,mode:'duo'});
  for(let i=0;i<4;i++){
    const v=await sync(i);
    assert.equal(v.chat.access,i<2?'captains':null);
    assert.deepEqual(v.chat.team,[]);
    await say(i,'no private team',403);
  }
});
test('An already-open AI pair gains access on sync without inheriting a former lineup’s chat',()=>{
  const r=teams(6,'captain');
  chatAs(r,4,'team','former lineup');
  chatAs(r,3,'team','continuing trio');
  chatAs(r,1,'room','hello');
  actAs(r,0,'lobby');
  actAs(r,4,'team',{team:-1});
  // Simulate a saved room using the old three-person threshold.
  delete r.chat.pairs;
  const epoch=r.chat.private.red.epoch;
  assert(actAs(r,0,'sync'));
  assert.equal(view(r,2).chat.epoch,epoch+1);
  assert.equal(view(r,0).chat.access,'team');
  assert.deepEqual(view(r,2).chat.team,[]);
  assert.equal(view(r,3).chat.team[0].text,'continuing trio');
  assert.equal(view(r,4).chat.room[0].text,'hello');
  chatAs(r,0,'team','new pair');
  actAs(r,2,'sync');
  assert.deepEqual(view(r,2).chat.team.map(m=>m.text),['new pair']);
  assert.throws(()=>chatAs(r,0,'team','stale',{chatEpoch:epoch}),/members changed/);
});
test('Team chat needs two guessers per side. Changing sides or modes protects prior messages.',()=>{
  const r=teams(6,'captain');
  assert.equal(view(r,0).chat.access,'team');
  chatAs(r,0,'team','red private');
  chatAs(r,1,'team','blue private');
  assert.equal(view(r,2).chat.team[0].text,'red private');
  assert.equal(view(r,3).chat.team[0].text,'blue private');
  assert.throws(()=>chatAs(r,0,'captains','no AI here'),/human captains/);
  actAs(r,0,'lobby');
  actAs(r,4,'team',{team:-1});
  assert.equal(view(r,0).chat.access,'team');
  assert.equal(view(r,0).chat.team[0].text,'red private');
  actAs(r,2,'team',{team:-1});
  assert.equal(view(r,0).chat.access,null);
  assert.deepEqual(view(r,0).chat.team,[]);
  assert.throws(()=>chatAs(r,0,'team','one player'),/two guessers/);
  actAs(r,2,'team',{team:0});
  assert.equal(view(r,1).chat.team.length,1);
  actAs(r,5,'team',{team:0});
  actAs(r,4,'team',{team:1});
  assert.deepEqual(view(r,5).chat.team,[]);
  assert.deepEqual(view(r,4).chat.team,[]);
  chatAs(r,5,'team','after swap');
  assert.equal(view(r,0).chat.team.at(-1).text,'after swap');
  actAs(r,0,'settings',{mode:'duo'});
  assert.equal(view(r,0).chat.access,'captains');
  assert.deepEqual(view(r,0).chat.team,[]);
  chatAs(r,1,'captains','human pair');
  actAs(r,0,'settings',{mode:'captain'});
  assert.equal(view(r,0).chat.access,'team');
  assert.deepEqual(view(r,0).chat.team,[]);
  assert.deepEqual(view(r,0).chat.captains,[]);
  assert.equal(view(r,2).chat.team.at(-1).text,'after swap');
});
test('Live rooms upgraded from shared captain/team chat keep General without recycling old private messages',()=>{
  const r=teams(6,'duo');
  const legacy={text:'prior message',side:0,sentAt:0,author:'old-id',seq:1,name:'Old member',captain:true};
  r.chat={room:[{...legacy,text:'general'}],red:[legacy],blue:[legacy]};
  for(let i=0;i<6;i++){
    assert.equal(view(r,i).chat.room[0].text,'general');
    assert(!JSON.stringify(view(r,i)).includes('prior message'));
  }
  chatAs(r,0,'captains','new private');
  chatAs(r,1,'team','new guessers');
  assert.equal(view(r,3).chat.captains[0].text,'new private');
  assert.equal(view(r,2).chat.team[0].text,'new guessers');
});
test('Submitting a clue resets the deadline once. Picks, chat and reconnection never extend guessing.',()=>{
  const r=teams(4,'duo');
  assert.equal(r.timer,90);assert.equal(view(r,0).turn.deadline,90000);
  assert.throws(()=>actAs(r,0,'clue',{clue:'invalid clue',count:5},30000),/one word/);
  assert.equal(r.turn.deadline,90000);
  actAs(r,0,'clue',{clue:'galactic',count:5},31000);
  for(let i=0;i<4;i++)assert.equal(view(r,i).turn.deadline,121000);
  assert.throws(()=>actAs(r,0,'clue',{clue:'repeat',count:5},32000),/clue-giver/);
  const [one,two]=words(r.groups);
  actAs(r,1,'guess',{word:one},65000);actAs(r,2,'chat',{gameNumber:r.gameNumber,channel:'room',message:'Hello'},79000);
  actAs(r,3,'sync',{},90001);
  assert.equal(view(r,3).turn.deadline,121000);
  const id=r.turn.id;
  actAs(r,1,'guess',{word:two},120999);
  assert.equal(r.turn.deadline,121000);
  actAs(r,1,'guess',{word:r.black},121000);
  assert.equal(r.history.at(-1).reason,'timeout');assert.equal(r.history.at(-1).guesses.length,2);
  assert.deepEqual(view(r,2).score,[2,0]);assert.equal(r.turn.team,1);assert.equal(r.turn.deadline,211000);
  actAs(r,0,'sync',{},121000);assert.equal(r.history.length,1);
  assert.throws(()=>actAs(r,1,'guess',{word:two,id},121001),/turn has changed/);
  actAs(r,2,'clue',{clue:'galacticb',count:1},211000);
  assert.equal(r.history.at(-1).clue,'');assert.equal(r.history.at(-1).reason,'timeout');assert.equal(r.turn.team,0);
  assert.equal(r.history.length,2);
});
test('Timer validation, untimed rooms, solo timing, and pausing while a device changes hands',()=>{
  for(const timer of [-1,1,15,420,null,'60'])assert.throws(()=>createRoom({action:'create',key:keys[0],name:'A',timer},0),/turn timer/);
  const r=createRoom({action:'create',mode:'duo',key:keys[0],name:'A',timer:30},0);
  actAs(r,0,'local');assert.equal(view(r).turn.pausedMs,30000);assert.equal(view(r).turn.deadline,0);
  actAs(r,0,'ready',{},60000);actAs(r,0,'clue',{count:3,clue:'hologram'},67000);
  assert.equal(r.turn.pausedMs,30000);
  actAs(r,0,'sync',{},130000);assert.equal(r.history.length,0);
  actAs(r,0,'ready',{},150000);assert.equal(r.turn.deadline,180000);
  assert.throws(()=>actAs(r,0,'chat',{channel:'room',message:'anyone?'},170000),/online/);
  actAs(r,0,'sync',{},179999);assert.equal(r.history.length,0);
  actAs(r,0,'sync',{},180000);assert.equal(r.history.at(-1).reason,'timeout');assert(r.handoff);
  actAs(r,0,'lobby');actAs(r,0,'settings',{timer:0,mode:'captain'});actAs(r,0,'local');
  actAs(r,0,'sync',{},999999);assert.equal(r.history.length,0);assert.equal(view(r).turn.deadline,0);
  const s=createRoom({action:'solo',role:'guess',key:keys[0],name:'A',timer:60},0);
  actAs(s,0,'sync',{},60000);
  assert.equal(s.history.at(-1).reason,'timeout');assert(view(s).turn.computer);
  assert.equal(view(s).turn.deadline,0);assert.equal(solo('guess').timer,0);
});
test('Next game keeps settings and teams, rotates captains and clears all chat, ready checks, picks and clues',async()=>{
  const {code}=await call(0,'create',{mode:'duo',capacity:4,timer:30,level:'easy'});
  for(let i=1;i<4;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:i%2});
  await call(2,'settings',{code,timer:60},400);
  const s=await call(0,'start',{code}),id=s.turn.id;
  const captains=await call(0,'sync',{code});
  await call(0,'chat',{code,gameNumber:s.gameNumber,channel:'captains',team:0,chatEpoch:captains.chat.epoch,message:'only this pair'});
  await call(2,'chat',{code,gameNumber:s.gameNumber,channel:'room',message:'hello'});
  await call(1,'nextReady',{code,id,readyNext:true},400);
  await call(0,'clue',{code,id,clue:'cosmic',count:2});
  const v=await call(2,'guess',{code,id,step:0,word:s.black});
  assert.equal(v.phase,'end');assert.equal(v.turn.deadline,0);
  assert.equal(v.revealed[0].seat,2);assert.equal(v.revealed[0].byTeam,0);
  for(let i=0;i<4;i++){
    const p=await call(i,'sync',{code});
    assert.equal(p.players[p.revealed[0].seat].name,'Player2');
    assert.equal(p.history[0].guesses[0].seat,2);
    assert.equal(JSON.stringify(p).includes('only this pair'),i<2);
  }
  await call(1,'nextReady',{code,id,readyNext:true});
  assert((await call(0,'sync',{code})).players[1].readyNext);
  await call(1,'restart',{code,id},400);
  tosses=[1];
  const next=await call(0,'restart',{code,id});
  assert.equal(next.gameNumber,2);assert.equal(next.level,'easy');assert.equal(next.timer,30);
  assert.equal(next.turn.deadline-next.serverNow,30000);
  assert.equal(next.turn.team,1);assert.deepEqual(next.leads,[2,3]);
  assert.deepEqual(next.score,[0,0]);assert.deepEqual(next.revealed,[]);assert.deepEqual(next.history,[]);
  assert(next.players.every((p,i)=>!p.readyNext&&p.team===i%2));assert.notEqual(next.turn.id,id);
  assert.deepEqual(next.chat.team,[]);assert.deepEqual(next.chat.room,[]);
  for(let i=0;i<4;i++){
    const p=await call(i,'sync',{code});
    assert.equal(p.chat.access,i>=2?'captains':null);
    assert(!JSON.stringify(p).includes('only this pair'));
  }
  assert.deepEqual((await call(3,'sync',{code})).chat.team,[]);
  await call(0,'restart',{code,id},400);
});

import {clueLog} from '../game/clue-log.ts';

test('Clues shows the current and past captains and counts on both devices, skips empty turns and resets for rematches',()=>{
  const r=teams(4,'duo');
  assert.deepEqual(clueLog(view(r)),[]);
  actAs(r,0,'clue',{clue:'stargazers',count:4});
  const red={clue:'stargazers',count:4,giver:'Player0',team:0,number:1,live:true};
  for(let i=0;i<4;i++)assert.deepEqual(clueLog(view(r,i)),[red]);
  actAs(r,1,'pass');red.live=false;
  actAs(r,2,'clue',{clue:'hinterlands',count:3});
  const blue={clue:'hinterlands',count:3,giver:'Player2',team:1,number:2,live:true};
  assert.deepEqual(clueLog(view(r,1)),[blue,red]);
  actAs(r,3,'pass');blue.live=false;
  const at=r.turn.deadline;
  actAs(r,0,'sync',{},at);
  assert.deepEqual(clueLog(view(r,2)),[blue,red]);
  actAs(r,2,'clue',{clue:'enchanted',count:2},at+1);
  actAs(r,3,'guess',{word:r.black},at+2);
  const latest={clue:'enchanted',count:2,giver:'Player2',team:1,number:4,live:false};
  for(let i=0;i<4;i++)assert.deepEqual(clueLog(view(r,i)),[latest,blue,red]);
  actAs(r,0,'restart',{},at+3);
  assert.deepEqual(clueLog(view(r,3)),[]);
  actAs(r,1,'clue',{clue:'stargazers',count:1},at+4);
  assert.equal(clueLog(view(r,3))[0].giver,'Player1');
});

test('AI clue list follows the starting side and never includes a draft or a duplicate final clue',()=>{
  tosses=[1];
  const r=teams(2);
  const first=clueLog(view(r,1))[0];
  assert.equal(first.team,1);assert.equal(first.giver,'AI Captain');
  assert.equal(first.clue,r.turn.clue);assert.equal(first.count,r.turn.count);
  actAs(r,1,'pass');
  const rows=clueLog(view(r,0));
  assert.equal(rows.length,2);assert.equal(rows[0].team,0);assert.equal(rows[0].live,true);
  assert.deepEqual(rows[1],{...first,live:false});
  actAs(r,0,'guess',{word:r.black});
  assert.deepEqual(clueLog(view(r,1)),rows.map(row=>({...row,live:false})));
});

test('Every human turn gets two full timed phases. An untimed game stays untimed.',()=>{
  for(const seconds of [0,30,60,90,120,180]){
    const r=teams(4,'duo');
    actAs(r,0,'lobby');
    actAs(r,0,'settings',{timer:seconds});
    actAs(r,0,'start',{},1000);
    const ms=seconds*1000;
    let now=1000;
    for(let i=0;i<3;i++){
      const seat=i%2?2:0;
      assert.equal(view(r,seat).turn.deadline,ms?now+ms:0);
      now+=ms?ms-1:400000;
      actAs(r,seat,'clue',{clue:['astronomical','holography','saturnine'][i],count:1},now);
      assert.equal(view(r,seat+1).turn.deadline,ms?now+ms:0);
      const choice=words(seat?r.whiteGroups:r.groups).find(w=>!r.found[i%2].includes(w));
      actAs(r,seat+1,'guess',{word:choice},now+500);
      assert.equal(view(r,seat).turn.deadline,ms?now+ms:0);
      now+=1000;
      actAs(r,seat+1,'pass',{},now);
    }
  }
});
test('AI starts the guessing clock immediately on each side',()=>{
  const r=teams(4);
  const start=r.turn.deadline;
  assert.equal(start,90000);assert(r.turn.clue);
  actAs(r,2,'pass',{},start-1);
  assert.equal(r.turn.deadline,179999);assert(r.turn.clue);
  actAs(r,1,'sync',{},179999);
  assert.equal(r.turn.team,0);assert.equal(r.turn.deadline,269999);
});

// Hold the final board constant and pass control to the AI captain.
function lateGame(red,blue=['river'],black='tent',neutrals=['shoe','rug','violin','robot','leaf','tea','fee']){
  const r=teams();
  r.language='en';
  const group=list=>list.map((word,i)=>({clue:['signal','warning','horizon','honey'][i]??'gift',words:[word]}));
  r.groups=group(red);r.whiteGroups=group(blue);
  r.black=black;r.board=[...red,...blue,black,...neutrals];r.history=[];
  r.turn.team=1;r.turn.count=1;r.turn.clue='story';
  return r;
}
test('Look for a real connection first, across groups. Reject a link to the black card, last rival or previous clue.',()=>{
  const r=lateGame(['mirror','camera']);
  actAs(r,1,'pass');
  assert.equal(r.turn.count,2);assert.equal(r.turn.linked,undefined);
  assert.equal(r.turn.clue,'selfie');
  assert.deepEqual(r.turn.intended,['mirror','camera']);
  for(const danger of ['black','opponent','repeat']){
    const x=lateGame(['mirror','camera'],[danger==='opponent'?'phone':'river'],danger==='black'?'phone':'tent');
    if(danger==='repeat')x.turn.clue='selfie';
    actAs(x,1,'pass');
    assert.notEqual(x.turn.clue,'selfie');
    assert.equal(x.turn.count,x.turn.intended.length);
    assert.equal(x.turn.catchUp,undefined);
  }
});
test('A single link stays at one even with four to win and one rival left',()=>{
  const r=lateGame(['guitar','sword','onion','scarf']);
  actAs(r,1,'pass');
  const v=view(r,0);
  assert.equal(v.turn.count,1);
  assert.equal(v.turn.catchUp,undefined);
  assert.equal(clueLog(v)[0].count,1);hidden(v);
  actAs(r,0,'guess',{word:r.turn.intended[0]});
  assert.equal(r.turn.team,0);
  actAs(r,0,'guess',{word:words(r.groups).find(w=>!r.found[0].includes(w))});
  assert.equal(r.turn.team,1);
  assert.equal(r.history.at(-1).reason,'bonus');
  actAs(r,1,'guess',{word:'river'});
  assert.equal(r.phase,'end');
  const review=view(r).history.at(-2);
  assert.equal(review.count,1);
  assert.equal(review.intended.length,1);
  assert.equal(clueLog(view(r))[1].count,1);
  for(const word of ['tent','shoe','river']){
    const x=lateGame(['guitar','sword','onion','scarf']);
    actAs(x,1,'pass');actAs(x,0,'guess',{word});
    if(word==='shoe'){assert.equal(x.turn.team,1);assert.equal(x.turn.count,1)}
    else assert.equal(x.winner,1);
  }
});
test('With one rival card left both captains count only intended cards across all levels, formats and packs',()=>{
  for(const team of [0,1])for(const format of ['text','pictures'])for(const level of levels)for(let bits=1;bits<8;bits++){
    const packs=PACKS.filter((_,i)=>bits&(1<<i));
    tosses=[1-team];
    const r=createRoom({action:'create',mode:'captain',name:'A',key:keys[0],level,format,packs},0);
    actAs(r,1,'join',{name:'B'});actAs(r,0,'team',{team:0});actAs(r,1,'team',{team:1});actAs(r,0,'start');
    const own=words(team?r.whiteGroups:r.groups),rival=words(team?r.groups:r.whiteGroups);
    const n=bits===7?1:bits+1;
    r.found[team]=own.slice(n);r.found[1-team]=rival.slice(1);
    const used=r.turn.clue;
    actAs(r,1-team,'pass');
    const t=r.turn;
    assert.equal(t.team,team);assert(t.count>0&&t.count<=n);assert.notEqual(used,t.clue);
    assert.equal(t.intended.length,t.count);
    assert(t.intended.every(w=>own.slice(0,n).includes(w)));
    assert(!JSON.stringify(view(r,team)).includes('"intended"'));
    assert(!r.board.some(w=>conflicts(w,t.clue,r.language!=='en')));
    const match=format==='text'?connected:depicts;
    assert(!match(r.black,t.clue));assert(!match(rival[0],t.clue));
    assert.equal(t.linked,undefined);
    assert.equal(t.catchUp,undefined);
    assert.equal(view(r,team).turn.count,t.intended.length);
    for(const word of t.intended)actAs(r,team,'guess',{word});
    if(t.count===n)assert.equal(r.winner,team);
    else assert.equal(r.turn.team,team);
  }
});

test('Neither color starts three boards in a row, even across a trip to the lobby',()=>{
  for(const side of [0,1]){
    tosses=Array(8).fill(side);
    const r=teams(4);
    for(let i=0;i<8;i++){
      if(i===2){
        actAs(r,0,'lobby');actAs(r,0,'start');
      }else if(i)actAs(r,0,'restart');
      const s=i%3===2?1-side:side;
      assert.equal(r.turn.team,s);
      for(let p=0;p<4;p++){
        actAs(r,p,'sync');
        const v=view(r,p);
        assert.equal(v.starter,s);assert.equal(v.goals[s],9);assert.equal(v.goals[1-s],8);
        assert.equal(v.openingRun,undefined);
      }
      actAs(r,s,'guess',{word:r.black});
    }
  }
});

test('Private transfer is single use, preserves the live seat and revokes the old key',async()=>{
  const {code}=await call(0,'create',{mode:'captain',capacity:2,timer:0});
  await call(1,'join',{code});
  for(const team of [0,1])await call(team,'team',{team,code});
  const v=await call(0,'start',{code});
  await call(0,'chat',{code,gameNumber:v.gameNumber,channel:'room',message:'hello'});
  const {transfer:{token}}=await call(0,'transfer',{code});
  assert.equal(token.length,10);
  assert(!JSON.stringify(await call(1,'sync',{code})).includes(token));
  await call(1,'redeem',{code,token},400);
  await call(2,'redeem',{code,token:'wrong'},400);
  const results=await Promise.all([2,3].map(i=>POST(new Request('https://test.invalid/api/game',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({key:keys[i],action:'redeem',code,token})
  }))));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);
  const moved=await results.find(r=>r.ok).json();
  assert.equal(moved.me,v.me);
  assert.equal(moved.team,v.team);
  assert.equal(moved.me,moved.owner);
  assert.equal(moved.turn.id,v.turn.id);
  assert.deepEqual(moved.board,v.board);
  assert(moved.chat.room[0].mine);
  assert(!moved.transfer);
  await call(0,'sync',{code},403);
  await call(4,'redeem',{code,token},400);
});
test('Expired and cancelled transfer codes do not replace a player',()=>{
  const r=solo('give');
  actAs(r,0,'transfer');
  const {token,expires}=view(r).transfer;
  assert.throws(()=>actAs(r,1,'redeem',{token},expires),/expired/);
  actAs(r,0,'cancelTransfer');
  assert.throws(()=>actAs(r,1,'redeem',{token}),/expired/);
  assert.equal(view(r).me,0);
});

test('Haptics follow confirmed plays once and ignore chat, repeated syncs and stale views',async()=>{
  const {code}=await call(0,'create',{mode:'duo',capacity:4,timer:0,format:'pictures'});
  for(let i=1;i<4;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:i<2?0:1});
  tosses.push(0);
  const start=await call(0,'start',{code}),id=start.turn.id;
  const clue=await call(0,'clue',{code,id,clue:'oasis',count:2});
  assert.equal(hapticEvent(start,clue),'clue');
  assert.equal(hapticEvent(clue,clue),undefined);
  const chat=await call(0,'chat',{code,gameNumber:start.gameNumber,channel:'room',message:'test'});
  assert.equal(hapticEvent(clue,chat),undefined);
  assert.equal(hapticEvent(chat,clue),undefined);
  const hit=await call(1,'guess',{code,id,step:0,word:start.targets[0]});
  assert.equal(hapticEvent(chat,hit),'correct');
  const pass=await call(1,'pass',{code,id,step:1});
  assert.equal(hapticEvent(hit,pass),'turn');
  const next=await call(2,'clue',{code,id:pass.turn.id,clue:'forest',count:1});
  assert.equal(hapticEvent(pass,next),'clue');
  const end=await call(3,'guess',{code,id:pass.turn.id,step:0,word:start.black});
  assert.equal(hapticEvent(next,end),'gameOver');
  assert.equal(hapticEvent(end,await call(3,'sync',{code})),undefined);
});
test('Timeout takes priority over the incoming AI clue',()=>{
  const r=createRoom({action:'solo',name:'Player',key:keys[0],role:'guess',timer:60},0);
  const before=view(r);
  actAs(r,0,'sync',{},r.turn.deadline+1);
  const after={...view(r),revision:2};
  assert(after.turn.clue);
  assert.equal(hapticEvent(before,after),'timeout');
});

test('English vocabulary has 3,000+ distinct playable words with alternate readings',()=>{
  const all=new Set();
  for(const level of levels){
    for(const t of englishDecks[level]){
      assert(t.hi.every(w=>hindiCards.has(w)));
      for(const {clue,words} of t.readings){
        assert.match(clue,/^[a-z]{2,24}$/);
        assert.equal(words.length,new Set(words).size);
        for(const w of words){
          assert.match(w,/^[a-z]+$/);
          assert(!hindiCards.has(w));
          assert(connected(w,clue)&&connected(w,t.meaning));
          assert(!conflicts(w,t.meaning,false)&&!conflicts(w,clue,false));
        }
      }
    }
    const cards=new Set(textDecks[level].flatMap(t=>t.en));
    assert(cards.size>=1000);
    for(const word of cards){
      all.add(word);
      assert([...textReadings(word)].filter(c=>!conflicts(c,word,false)).length>=2,word);
    }
  }
  assert(all.size>=3000);
});
test('Rematches and lobby restarts avoid the last five English boards without exposing room history',()=>{
  for(const level of levels){
    const r=createRoom({action:'create',key:keys[0],name:'Host',mode:'captain',packs:['en'],level},0);
    actAs(r,1,'join',{name:'Other'});
    for(let i=0;i<2;i++)actAs(r,i,'team',{team:i});
    const history=[];
    for(let n=0;n<15;n++){
      if(n%2===0){
        if(n)actAs(r,0,'lobby');
        actAs(r,0,'start');
      }else{
        actAs(r,r.turn.team,'guess',{word:r.black});
        actAs(r,0,'restart');
      }
      const recent=new Set(history.slice(-5).flat());
      assert(!r.board.some(w=>recent.has(w)));
      assert.equal(r.recent.length,Math.min(n+1,5));
      assert(!('recent' in view(r)));
      history.push(r.board);
    }
  }
});
test('New practice games can skip the last five boards from this browser',async()=>{
  const recentCards=[];
  for(let n=0;n<8;n++){
    const v=await call(0,'solo',{role:'guess',packs:['en'],recentCards});
    assert(!v.board.some(w=>recentCards.flat().includes(w)));
    recentCards.push(v.board);
    if(recentCards.length>5)recentCards.shift();
  }
});
test('AI can narrow a shared theme and discard readings that also match a hazard',()=>{
  const targets=['pistachio','cashew','almond'];
  const best=textHint(targets,['sunflower'],'en',()=>true,0);
  assert.equal(best.count,3);
  assert(!connected('sunflower',best.clue));
  assert.equal(textHint(targets,['walnut'],'en',()=>true,2),undefined);
  for(const clue of ['robbery','river','finance'])assert(connected('bank',clue));
});

test('Only finished games reveal what each AI captain meant, including cards nobody picked',()=>{
  for(const format of ['text','pictures']){
    const r=createRoom({action:'create',key:keys[0],name:'Host',mode:'captain',format,packs:['en']},0);
    actAs(r,1,'join',{name:'Guest'});
    for(let i=0;i<2;i++)actAs(r,i,'team',{team:i});
    actAs(r,0,'start');
    const intended=[...r.turn.intended],match=format==='text'?connected:depicts;
    assert.equal(intended.length,r.turn.count);
    assert.deepEqual([...intended].sort(),r.board.filter(w=>match(w,r.turn.clue)).sort());
    actAs(r,0,'guess',{word:intended[0]});
    actAs(r,0,'pass');
    const blue=[...r.turn.intended];
    for(const player of [0,1])assert(!JSON.stringify(view(r,player)).includes('"intended"'));
    actAs(r,1,'guess',{word:r.black});
    for(const player of [0,1]){
      const recap=view(r,player).history;
      assert.deepEqual(recap[0].intended.map(c=>c.word),intended);
      assert.equal(recap[0].guesses.length,1);
      assert.deepEqual(recap[1].intended.map(c=>c.word),blue);
      assert(!recap[1].intended.some(c=>c.word===r.black));
    }
    actAs(r,0,'restart');
    assert.deepEqual(view(r).history,[]);
    assert(!JSON.stringify(view(r)).includes('"intended"'));
  }
});
test('Practice suggestions and human clues never claim AI targets',()=>{
  const practice=solo('give');
  assert(!JSON.stringify(view(practice)).includes('"intended"'));
  const r=teams(4,'duo');
  actAs(r,0,'clue',{clue:'telescopebeam',count:2});
  actAs(r,1,'guess',{word:r.black});
  assert.equal(view(r,1).history[0].intended,undefined);
});
test('Passing repeatedly preserves single-use AI clue associations through fallback turns',()=>{
  const r=teams();
  for(let i=0;i<18;i++){
    const t=r.turn,own=words(t.team?r.whiteGroups:r.groups);
    assert.equal(t.intended.length,t.count);
    assert(t.intended.every(w=>own.includes(w)));
    actAs(r,t.team,'pass');
  }
  actAs(r,r.turn.team,'guess',{word:r.black});
  assert(view(r).history.every(t=>t.intended.length===t.count));
});

test('A fresh board clears every chat, rejects delayed sends and resets private read cutoffs',()=>{
  const r=teams(6,'duo');
  for(const [i,channel] of [[0,'room'],[0,'captains'],[1,'team'],[4,'team']])chatAs(r,i,channel,'old game');
  const old=view(r,1);
  actAs(r,0,'lobby');
  actAs(r,0,'leader',{seat:1});
  chatAs(r,0,'team','lobby only');
  actAs(r,0,'start');
  for(let i=0;i<6;i++){
    const {chat}=view(r,i);
    for(const channel of ['room','team','captains'])assert.deepEqual(chat[channel],[]);
  }
  for(const channel of ['room','team','captains']){
    assert.throws(()=>chatAs(r,1,channel,'late',{gameNumber:old.gameNumber}),/game changed/);
  }
  chatAs(r,2,'team','new team');
  assert.deepEqual(view(r,0).chat.team.map(m=>m.text),['new team']);
  chatAs(r,1,'captains','new pair');
  assert.deepEqual(view(r,3).chat.captains.map(m=>m.text),['new pair']);
  chatAs(r,0,'room','new game');
  assert.deepEqual(view(r,5).chat.room.map(m=>m.text),['new game']);
});

test('Chat alerts only for fresh incoming messages in a continuing audience',()=>{
  const r=teams(8,'duo');
  const snapshot=(revision,i=2)=>({...view(r,i),revision});
  const before=snapshot(1),captain=snapshot(1,0);
  chatAs(r,1,'team','private');
  const received=snapshot(2);
  assert(incomingChat(before,received));
  assert(!incomingChat(captain,snapshot(2,0)));
  assert(!incomingChat(before,{...received,chat:{...received.chat,epoch:999}}));
  assert(!incomingChat(received,snapshot(3)));
  chatAs(r,2,'room','mine');
  const sent=snapshot(4);
  assert(!incomingChat(received,sent));
  chatAs(r,0,'room','hello');
  chatAs(r,2,'room','reply');
  const latest=snapshot(6);
  assert(incomingChat(sent,latest));
  assert(!incomingChat(before,{...latest,gameNumber:999}));
  assert(!incomingChat(latest,before));
});

test('An equally tempting wrong guess costs most on black, then rival, then neutral',()=>{
  const risk=(black,rivals)=>clueRisk('fruit',['apple'],['banana'],black,new Set(rivals),false);
  const neutral=risk('desk',[]),rival=risk('desk',['banana']);
  assert(neutral>0&&rival>neutral&&risk('banana',[])>rival);
});

import {cloudflareCaptain} from '../cloudflare.ts';
import {refineCaptain} from '../game/engine.ts';

test('Desi cards work across levels, with cultural readings specific to the intended words',()=>{
  assert(desiConcepts.size>=270);
  for(const level of levels){
    for(const theme of desiDecks[level]){
      assert.equal(new Set(theme.hi).size,6);
      for(const word of theme.hi){
        assert.match(word,/^[a-z]+$/);
        assert(hindiCards.has(word)&&connected(word,theme.topic),word);
      }
    }
  }
  assert(connected('sholay','bollywood'));
  assert(!connected('embers','bollywood'));
  assert(connected('vadapav','mumbai'));
  assert(connected('jhumka','shringar'));
});

test('Cloudflare requires credentials, sends only the shortlist, and rejects arbitrary text',async()=>{
  assert.equal(cloudflareCaptain(),undefined);
  const account='a'.repeat(32);
  const board={options:[{clue:'meal',intended:['bread']},{clue:'fruit',intended:['apple']}]};
  for(const [status,content,expected,outcome] of [
    [200,'1',1,'accepted'],[200,'0',0,'accepted'],[200,'1. apple',0,'invalid'],
    [429,'1',0,'http-429'],[503,'1',0,'http-503']
  ]){
    const reports=[];
    const choose=cloudflareCaptain(account,'private',async(url,init)=>{
      assert(url.includes('/accounts/'+account+'/ai/run/@cf/google/gemma-4-26b-a4b-it'));
      assert.equal(init.headers.Authorization,'Bearer private');
      assert(init.signal instanceof AbortSignal);
      assert.deepEqual(JSON.parse(JSON.parse(init.body).messages[1].content),board);
      return Response.json({success:true,result:{choices:[{message:{content}}]}},{status});
    },status=>reports.push(status));
    assert.equal(await choose(board),expected);
    assert.deepEqual(reports,['pending',outcome]);
  }
});

test('A new AI turn can select a verified alternative, syncs do not call the model, failures preserve the local clue',async()=>{
  const db=new MemoryRooms();
  let prompts=[];
  const invoke=async(action,extra={})=>{
    const response=await play(new Request('https://test.invalid/',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,key:keys[0],name:'SecretNickname',...extra})}),db,async board=>{
        prompts.push(board);return 1;
      });
    assert.equal(response.status,200);
    return response.json();
  };
  let v;
  for(let i=0;i<15&&!prompts.length;i++)v=await invoke('solo',{role:'guess',packs:['hi']});
  assert.equal(prompts.length,1);
  const prompt=prompts[0];
  assert(!JSON.stringify(prompt).includes('SecretNickname'));
  assert.deepEqual(Object.keys(prompt).sort(),['black','language','neutral','opposing','options']);
  const chosen=prompt.options[1];
  assert.equal(v.turn.clue,chosen.clue);
  assert.equal(v.turn.count,chosen.intended.length);
  hidden(v);
  await invoke('sync',{code:v.code});
  assert.equal(prompts.length,1);
  const r=(await db.read(v.code)).row.state;
  assert.deepEqual(r.turn.intended,chosen.intended);
  Object.assign(r.turn,prompt.options[0],{count:prompt.options[0].intended.length});
  const original=structuredClone(r.turn);
  let attempts=0;
  for(const value of [-1,99,1.5,null]){
    await refineCaptain(r,async()=>{attempts++;if(value===null)throw new Error('Timeout');return value});
    assert.deepEqual(r.turn,original);
  }
  assert.equal(attempts,4);
});

test('A trailing team can close a large gap with extra correct picks, without inflating the clue',()=>{
  const red=['guitar','sword','onion','scarf','planet','mouse','clock','river','truck'];
  const blue=['book','salt','shoe','bank'];
  const board=()=>{
    const r=lateGame(red,blue,'tent',['bread','rug','violin','robot','leaf','tea','fee']);
    for(const [i,word] of red.slice(0,5).entries()){
      const clue=['strings','blade','vegetable','winter','space'][i];
      r.history.push({team:0,clue,count:1,intended:[word],guesses:[],reason:'pass'});
    }
    return r;
  };
  const r=board();
  actAs(r,1,'pass');
  const v=view(r);
  hidden(v);
  assert.equal(v.turn.catchUp,5);
  assert.equal(v.turn.count,r.turn.intended.length);
  assert(v.turn.count+1<5);
  for(const word of red.slice(0,5)){
    assert.equal(r.turn.team,0);
    actAs(r,0,'guess',{word});
  }
  assert.equal(r.turn.team,1);
  assert.equal(r.history.at(-1).reason,'bonus');
  assert.equal(r.turn.catchUp,undefined);
  assert.equal(r.turn.linked,undefined);
  for(const word of ['tent','bread','book',null]){
    const x=board();
    actAs(x,1,'pass');
    for(const hit of red.slice(0,x.turn.count+1))actAs(x,0,'guess',{word:hit});
    assert.equal(x.turn.team,0);
    if(word)actAs(x,0,'guess',{word});else actAs(x,0,'pass');
    if(word==='tent')assert.equal(x.winner,1);
    else assert.equal(x.turn.team,1);
    if(word==='book')assert.deepEqual(x.found[1],['book']);
  }
});

test('Even after a long opposing streak the first reply has no unearned extra picks',()=>{
  for(const team of [0,1])for(const format of ['text','pictures'])for(const left of [2,3,4]){
    tosses=[1-team];
    const r=createRoom({action:'create',mode:'captain',name:'A',key:keys[0],format,level:'sharp'},0);
    actAs(r,1,'join',{name:'B'});actAs(r,0,'team',{team:0});actAs(r,1,'team',{team:1});actAs(r,0,'start');
    const own=words(team?r.whiteGroups:r.groups),rivals=words(team?r.groups:r.whiteGroups);
    if(left===4){
      r.turn.count=4;
      for(const word of rivals.slice(0,5))actAs(r,1-team,'guess',{word});
    }else{
      r.found[1-team]=rivals.slice(left);
      actAs(r,1-team,'pass');
    }
    const v=view(r,team);
    hidden(v);
    assert.equal(v.turn.count,r.turn.intended.length);
    assert.equal(v.turn.catchUp,undefined);
    assert.equal(v.turn.linked,undefined);
    assert(r.turn.intended.every(w=>own.includes(w)));
  }
});


test('AI opening clues stay competitive after a pass or a clean sweep of the first clue',t=>{
  const random=Math.random;
  let seed=7646;
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  t.after(()=>{Math.random=random});
  for(const level of levels)for(const format of ['text','pictures'])for(let mask=1;mask<=7;mask++){
    const packs=PACKS.filter((_,i)=>mask&(1<<i));
    for(const starter of [0,1]){
      tosses=[starter];
      const r=createRoom({action:'create',mode:'captain',name:'A',key:keys[0],level,format,packs},0);
      actAs(r,0,'local');
      const opening=r.turn.intended;
      for(const picks of [[],opening]){
        const game=structuredClone(r);
        for(const word of picks)actAs(game,0,'guess',{word});
        actAs(game,0,'pass');
        assert.equal(game.turn.team,1-starter);
        const linked=game.turn.count;
        assert.equal(linked,game.turn.intended.length);
        assert(Math.abs(opening.length-linked)<=1);
      }
    }
  }
});


test('Catch-up picks count distinct unfinished earlier targets only, without exposing them',()=>{
  const r=lateGame(['guitar','sword','onion','scarf','planet','mouse']);
  const prior=(team,clue,intended)=>({team,clue,count:intended.length,intended,guesses:[],reason:'pass'});
  r.history.push(prior(0,'strings',['guitar']),prior(0,'music',['guitar']),
    prior(0,'weapon',['sword']),prior(0,'vegetable',['onion']),prior(0,'space',['planet']),
    prior(1,'winter',['scarf']));
  r.found[0]=['planet'];
  actAs(r,1,'pass');
  const v=view(r);
  hidden(v);
  assert.equal(v.turn.count,r.turn.intended.length);
  assert.equal(v.turn.catchUp,new Set([...r.turn.intended,'guitar','sword','onion']).size);
  assert.equal(clueLog(v)[0].count,v.turn.count);
});

test('Existing win attempts show the original link count in both live and historical clues',()=>{
  const r=lateGame(['guitar','sword','onion','scarf']);
  actAs(r,1,'pass');
  Object.assign(r.turn,{count:4,linked:1});
  assert.equal(view(r).turn.count,1);
  assert.equal(clueLog(view(r))[0].count,1);
  actAs(r,0,'guess',{word:'guitar'});
  actAs(r,0,'guess',{word:'sword'});
  assert.equal(r.turn.team,1);
  assert.equal(view(r).history.at(-1).count,1);
});

test('Workers AI accepts wrapped and direct completions but rejects errors, truncated and out-of-range choices',async()=>{
  const board={options:[{},{}]};
  const completion={choices:[{message:{content:'1'},finish_reason:'stop'}]};
  for(const [body,expected] of [
    [completion,1],[{result:{response:1},success:true},1],
    [{result:completion,success:false},0],
    [{choices:[{message:{content:'1'},finish_reason:'length'}]},0],
    [{result:{response:'2'},success:true},0],
    [{result:{response:'-1'},success:true},0],
  ]){
    const choose=cloudflareCaptain('b'.repeat(32),'test',async()=>Response.json(body));
    assert.equal(await choose(board),expected);
  }
});

test('Viewer links are read-only, hide private state and follow games without taking seats',async()=>{
  const {code,watchToken}=await call(0,'create',{mode:'duo',capacity:4,format:'pictures'});
  await call(9,'shareView',{code},403);
  await call(0,'shareView',{code});
  const watch=()=>call(9,'watch',{key:watchToken});
  const lobby=await watch();
  assert.equal(lobby.viewer,true);assert.equal(lobby.players.length,1);
  assert.notEqual(lobby.code,code);
  await call(0,'watch',{code},404);
  for(const action of ['join','sync','team','claimHost','transfer','chat','leave','start']){
    await call(9,action,{code,key:watchToken},403);
  }
  for(let i=1;i<4;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:i<2?0:1});
  const game=await call(0,'start',{code});
  const {id}=game.turn;
  await call(0,'clue',{code,id,clue:'xylophonic',count:2});
  const captain=await call(0,'transfer',{code});
  await call(0,'chat',{code,channel:'captains',message:'do not share',team:0,chatEpoch:captain.chat.epoch,gameNumber:game.gameNumber});
  await call(0,'chat',{code,channel:'room',message:'also private',gameNumber:game.gameNumber});
  const before=await rooms.read(code);
  const v=await watch();
  assert.deepEqual(await rooms.read(code),before);
  assert.equal(v.turn.clue,'xylophonic');
  assert.equal(v.turn.count,2);assert.deepEqual(v.board,game.board);
  assert.equal(v.players.length,4);assert.equal(v.canClaim,false);assert.equal(v.giver,false);
  assert.equal(v.watchToken,undefined);assert.equal(v.transfer,undefined);
  assert.deepEqual(v.chat,{room:[],team:[],captains:[],access:null,epoch:0});
  hidden(v);
  await call(9,'guess',{code,key:watchToken,id,step:0,word:game.targets[0]},403);
  await call(1,'guess',{code,id,step:0,word:game.targets[0]});
  assert.deepEqual((await watch()).score,[1,0]);
  await call(1,'guess',{code,id,step:1,word:game.black});
  const end=await watch();
  hidden(end);assert.equal(end.winner,1);
  await call(0,'restart',{code,id});
  const next=await watch();
  assert.equal(next.gameNumber,v.gameNumber+1);assert.deepEqual(next.history,[]);
});

test('Only one remaining player can claim a vacant room, even with simultaneous requests',async()=>{
  const {code,watchToken}=await call(0,'create',{mode:'captain',capacity:4});
  for(let i=1;i<=2;i++)await call(i,'join',{code});
  await call(0,'leave',{code});
  const open=await call(1,'sync',{code});
  assert.equal(open.owner,-1);assert(open.canClaim);
  await call(0,'claimHost',{code},403);
  await call(3,'claimHost',{code,key:watchToken},403);
  const claims=await Promise.all([1,2].map(i=>POST(new Request('https://test.invalid/api/game',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'claimHost',code,key:keys[i]})
  }))));
  assert.deepEqual(claims.map(res=>res.status).sort(),[200,409]);
  const winner=claims.findIndex(res=>res.ok)+1;
  const v=await call(winner,'settings',{code,capacity:6});
  assert.equal(v.owner,v.me);assert(!v.canClaim);
  await call(3-winner,'settings',{code,capacity:8},400);
});

test('Leaving as host keeps a playable board and correct pick attribution; missing teams return to lobby',()=>{
  const r=teams(4);
  const picks=words(r.groups);
  actAs(r,0,'guess',{word:picks[0]});
  actAs(r,2,'guess',{word:picks[1]});
  const id=r.turn.id;
  assert(view(r).keepsMatch);
  actAs(r,0,'leave');
  assert.equal(r.owner,-1);assert.equal(r.turn.id,id);
  assert.deepEqual(r.turn.guesses.map(g=>g.seat),[-2,1]);
  actAs(r,2,'claimHost');
  assert.equal(r.owner,1);assert.equal(r.turn.id,id);
  assert.deepEqual(view(r,2).score,[2,0]);
  actAs(r,2,'leave');
  assert.equal(r.phase,'lobby');assert.equal(r.owner,-1);
  actAs(r,1,'claimHost');
  assert.equal(r.owner,0);
  const duo=teams(6,'duo');
  actAs(duo,0,'leave');
  assert.equal(duo.phase,'round');
  assert(view(duo,1).giver);hidden(view(duo,2));
  actAs(duo,3,'claimHost');assert.equal(view(duo,3).owner,view(duo,3).me);
});

test('Watching a one-device handoff or a solo captain never reveals their key',()=>{
  for(const r of [solo('give'),createRoom({action:'create',mode:'duo',name:'Local',key:keys[0]},0)]){
    if(!r.solo)actAs(r,0,'local');
    const v=project(r,r.watchToken,'AAAAAA',1,0,true);
    assert(!v.handoff&&!v.giver&&v.viewer);hidden(v);
  }
});

const reactAs=(r,i,channel,seq,reaction,active=true,overrides={})=>{
  const v=view(r,i);
  return actAs(r,i,'react',{channel,seq,reaction,active,team:v.team,gameNumber:v.gameNumber,chatEpoch:v.chat.epoch,...overrides});
};

test('Reaction counts sync without a new message, author IDs or duplicate votes',async()=>{
  const {code}=await call(0,'create',{mode:'captain',capacity:3});
  for(const i of [1,2])await call(i,'join',{code});
  const shared={code,channel:'room',gameNumber:0};
  const before=await call(0,'chat',{...shared,message:'close one'});
  const reaction={...shared,seq:1,reaction:'😂',active:true};
  await Promise.all([1,2].map(i=>call(i,'react',reaction)));
  const after=await call(0,'sync',{code});
  assert(!incomingChat(before,after));
  assert.equal(after.chat.room.length,1);
  assert.deepEqual(after.chat.room[0].reactions,[{emoji:'😂',count:2,mine:false}]);
  const duplicate=await call(1,'react',reaction);
  assert.deepEqual(duplicate.chat.room[0].reactions,[{emoji:'😂',count:2,mine:true}]);
  const {row:{state}}=await rooms.read(code);
  for(const player of state.players)assert(!JSON.stringify(after).includes(player.author));
  const {transfer}=await call(1,'transfer',{code});
  const moved=await call(3,'redeem',{code,token:transfer.token});
  assert(moved.chat.room[0].reactions[0].mine);
  await call(3,'react',{...reaction,active:false});
  const cleared=await call(2,'react',{...reaction,active:false});
  assert.deepEqual(cleared.chat.room[0].reactions,[]);
  await call(0,'react',{...reaction,reaction:'wrong'},400);
  await call(0,'react',{...reaction,seq:999},409);
  await call(0,'react',{...reaction,key:before.watchToken},403);
});

test('Private reactions respect the audience, membership cutoffs, retention and game resets',()=>{
  const r=teams(8,'duo');
  chatAs(r,1,'team','red only');
  chatAs(r,0,'captains','captains only');
  reactAs(r,2,'team',1,'🔥');reactAs(r,4,'captains',1,'❤️');
  assert.equal(view(r,1).chat.team[0].reactions[0].emoji,'🔥');
  assert.equal(view(r,0).chat.captains[0].reactions[0].emoji,'❤️');
  assert(!JSON.stringify(view(r,5)).includes('🔥'));
  assert.throws(()=>reactAs(r,0,'team',1,'😂'),/guessers/);
  assert.throws(()=>reactAs(r,1,'captains',1,'😂'),/captains/);
  const old=view(r,2);
  actAs(r,0,'lobby');actAs(r,0,'leader',{seat:1});
  assert.throws(()=>reactAs(r,0,'team',1,'👍'),/available/);
  assert.throws(()=>reactAs(r,1,'captains',1,'👍'),/available/);
  assert.throws(()=>reactAs(r,2,'team',1,'👍',true,{chatEpoch:old.chat.epoch}),/changed/);
  actAs(r,0,'start');
  chatAs(r,2,'team','new game');
  assert.throws(()=>reactAs(r,2,'team',1,'👍',true,{gameNumber:old.gameNumber}),/game changed/);
  assert.deepEqual(view(r,2).chat.team[0].reactions,[]);
  for(let i=0;i<chatLimit;i++)chatAs(r,2,'team','newer');
  assert.throws(()=>reactAs(r,2,'team',1,'👍'),/available/);
});

test('A waiting captain can privately queue, change, transfer and cancel a clue before it goes live',async()=>{
  const {code,watchToken}=await call(0,'create',{mode:'duo',capacity:4,timer:90});
  for(let i=1;i<4;i++)await call(i,'join',{code});
  for(let i=0;i<4;i++)await call(i,'team',{code,team:i<2?0:1});
  await call(0,'shareView',{code});
  const v=await call(0,'start',{code});
  const id=v.turn.id;
  const queued={code,id,clue:'nightfall',count:2};
  for(const i of [0,1,3])await call(i,'queueClue',queued,400);
  const saved=await call(2,'queueClue',queued);
  assert.equal(saved.queued.clue,'nightfall');
  assert.equal(saved.turn.deadline,v.turn.deadline);
  assert.equal(saved.turn.clue,'');
  assert.equal(clueLog(saved).length,0);
  for(const other of [await call(0,'sync',{code}),await call(3,'sync',{code}),await call(5,'watch',{key:watchToken})]){
    assert(!JSON.stringify(other).includes('nightfall'));
    assert(!other.queued);
  }
  await call(2,'queueClue',{...queued,clue:'sunspot'});
  const {transfer}=await call(2,'transfer',{code});
  const moved=await call(6,'redeem',{code,token:transfer.token});
  assert.equal(moved.queued.clue,'sunspot');
  assert.equal((await call(6,'cancelClue',{code,id})).queued,undefined);
  await call(0,'clue',{code,id,clue:'evergreen',count:1});
  await call(6,'queueClue',{...queued,clue:'evergreen'},400);
  await call(6,'queueClue',queued);
  const next=await call(1,'pass',{code,id,step:0});
  assert.equal(next.turn.clue,'nightfall');
  assert.equal(next.turn.count,2);
  assert.equal(next.queued,undefined);
  assert.deepEqual(clueLog(next).map(c=>c.clue),['nightfall','evergreen']);
  await call(6,'cancelClue',{code,id},400);
  await call(6,'clue',{code,id:next.turn.id,clue:'sunspot',count:1},400);
});

test('Queued clues respect active clues, deadlines, selected card reveals and game endings',()=>{
  const game=()=>{
    const r=teams(4,'duo');
    const cards=words(r.whiteGroups).slice(0,2);
    actAs(r,2,'queueClue',{clue:'nightfall',count:2,cards});
    return {r,cards};
  };
  const {r}=game();
  actAs(r,0,'clue',{clue:'Nightfall',count:2});
  assert(!view(r,2).queued);
  actAs(r,1,'pass');
  assert.equal(r.turn.clue,'');
  for(const selected of [1,2]){
    const {r,cards}=game();
    actAs(r,2,'queueClue',{clue:'daylight',count:selected,cards:cards.slice(0,selected)});
    actAs(r,0,'clue',{clue:'sunspot',count:1});
    actAs(r,1,'guess',{word:cards[0]});
    assert.equal(r.turn.count,selected-1);
    assert.equal(r.turn.clue,selected===1?'':'daylight');
  }
  const timed=game().r;
  actAs(timed,1,'sync',{},90000);
  assert.equal(timed.turn.clue,'nightfall');assert.equal(timed.turn.deadline,180000);
  assert.equal(timed.history.length,1);
  for(const black of [true,false]){
    const {r}=game();
    const red=words(r.groups);
    r.found[0]=red.slice(1);
    actAs(r,0,'clue',{clue:'sunspot',count:1});
    actAs(r,1,'guess',{word:black?r.black:red[0]});
    assert.equal(r.phase,'end');
    assert.equal(r.winner,black?1:0);
    assert(!r.turn.queued);
    assert(!JSON.stringify(view(r,2)).includes('nightfall'));
    actAs(r,0,'restart');
    assert(!r.turn.queued&&!r.turn.clue);
  }
});

test('Queued selections must be valid and cannot survive a captain leaving',()=>{
  tosses=[1];
  const r=teams(6,'duo');
  const word=words(r.groups)[0];
  for(const cards of [[r.black],[word,word],words(r.whiteGroups).slice(0,1)]) {
    assert.throws(()=>actAs(r,0,'queueClue',{clue:'nightfall',count:cards.length,cards}),/remaining cards/);
  }
  actAs(r,0,'queueClue',{clue:'nightfall',count:1,cards:[word]});
  actAs(r,0,'leave');
  assert.equal(r.phase,'round');
  assert(!r.turn.queued);
  assert(!view(r,1).queued);
});

test('Randomize balances everyone already joined, keeps seats and lets hosts reshuffle before starting',()=>{
  for(const mode of ['captain','duo'])for(let n=2;n<=12;n++){
    const r=createRoom({key:keys[0],name:'Host',action:'create',mode,capacity:12},0);
    assert.throws(()=>actAs(r,0,'randomize'),/two players/);
    for(let i=1;i<n;i++)actAs(r,i,'join',{name:'Player'+i});
    actAs(r,1,'team',{team:0});
    assert.throws(()=>actAs(r,1,'randomize'),/Only the host/);
    for(let round=0;round<4;round++){
      const before=r.players.map(p=>p.side);
      actAs(r,0,'randomize');
      assert.equal(r.owner,0);assert.equal(r.phase,'lobby');
      assert.deepEqual(r.players.map(p=>p.key),keys.slice(0,n));
      const sides=r.players.map(p=>p.side);
      assert(sides.every(team=>team===0||team===1));
      assert(Math.abs(sides.filter(side=>side===0).length-n/2)<=.5);
      assert.notDeepEqual(sides,before);
      if(n>2)assert.notDeepEqual(sides,before.map(side=>1-side));
      if(mode==='duo')assert.deepEqual(r.leads.map(i=>sides[i]),[0,1]);
      else assert.deepEqual(r.leads,[-1,-1]);
    }
    if(mode==='duo'&&n<4){assert.throws(()=>actAs(r,0,'start'),/at least two/);continue}
    const captains=[...r.leads];
    actAs(r,0,'start');
    assert.deepEqual(r.leads,captains);
    assert.throws(()=>actAs(r,0,'randomize'),/already started/);
  }
});

test('Randomizing does not expose old team chat or reset general chat',()=>{
  const r=teams(8);
  actAs(r,0,'lobby');
  chatAs(r,0,'room','hello everyone');
  chatAs(r,0,'team','red only');
  chatAs(r,1,'team','blue only');
  actAs(r,0,'randomize');
  for(let i=0;i<8;i++){
    const v=view(r,i);
    assert.equal(v.chat.room[0].text,'hello everyone');
    if(v.team!==i%2)assert.deepEqual(v.chat.team,[]);
    assert(!v.chat.team.some(line=>line.text===(v.team?'red only':'blue only')));
  }
});

test('captain formatting survives queue, turn and history while comparisons ignore punctuation and case',()=>{
  const r=teams(4,'duo');
  const card=r.board.find(w=>/^[a-z]{2,12}$/.test(w));
  assert.throws(()=>actAs(r,0,'clue',{clue:card.toUpperCase().split('').join('.'),count:1}),/board/);
  actAs(r,2,'queueClue',{clue:'iPhone',count:2});
  assert.equal(view(r,2).queued.clue,'iPhone');
  actAs(r,0,'clue',{clue:' U.S.A. ',count:1});
  assert.equal(view(r,1).turn.clue,'U.S.A.');
  actAs(r,1,'pass');
  assert.equal(view(r,3).history[0].clue,'U.S.A.');
  assert.equal(view(r,3).turn.clue,'iPhone');
  assert.throws(()=>actAs(r,0,'queueClue',{clue:'usa',count:2}),/already/);
  actAs(r,0,'queueClue',{clue:'O’Neill-Smith',count:1});
  assert.equal(view(r,0).queued.clue,'O’Neill-Smith');
});
