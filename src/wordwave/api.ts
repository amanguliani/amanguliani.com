import { ROOM_LIMIT } from './game/players.ts';

import { refineCaptain, type CaptainChoice, act, createRoom, project, Problem, type Room, type Action } from './game/engine.ts';

const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const expired=()=>new Problem('Room not found or expired. Check your invite code.',404);
export const ttl=24*60*60*1000;
export type Row = {revision:number, updated:number, state:Room|null, watchRoom?:string}
export interface Rooms {
  read(code:string):Promise<{row:Row,etag:string}|null>
  save(code:string,row:Row,etag?:string):Promise<boolean>
}
export async function play(request:Request, rooms:Rooms, choose?:CaptainChoice){
  if(request.method!=='POST')return reply({error:'POST required.'},405);
  try {
    if (!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'JSON required.'},415);
    const body=await request.text();
    if(body.length>5000)return reply({error:'Move too long.'},413);
    const a:Action=JSON.parse(body);
    if(typeof a?.key!=='string'||!/^[a-f0-9-]{36}$/.test(a.key))throw new Problem('Invalid session.');

    const now=Date.now();
    if(a.action==='create'||a.action==='solo'){
      const r=createRoom(a,now);
      if(choose)await refineCaptain(r,choose);
      for(let attempt=0;attempt<4;attempt++){
        const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%alphabet.length]).join('');
        if(await rooms.save(code,{revision:1,updated:now,state:r})) return reply(project(r,a.key,code,1));
      }
      throw new Problem('Could not create a room. Please try again.',503);
    }
    // A viewer gets an opaque link, never the six-character player invite.
    // The separate lookup expires with the store's regular cleanup.
    const watching=a.action==='watch';
    const link=watching?(await rooms.read('watch-'+a.key))?.row:undefined;
    if(watching&&(!link||link.updated<now-ttl))throw new Problem('This viewer link has expired.',404);
    const code=watching?link?.watchRoom??'':String(a.code||'').toUpperCase().trim();
    if(!/^[A-Z0-9]{6}$/.test(code))throw expired();
    // A competing chat write can force a retry of the same turn.
    let first:{key:string,result:Promise<number>}|undefined;
    const cached:CaptainChoice=async board=>{
      if(!choose)return 0;
      const key=JSON.stringify(board);
      first??={key,result:choose(board)};
      // A competing redeal can change the entire shortlist. Never reuse
      // an index on a different board or spend a second call on this move.
      return first.key===key?first.result:0;
    };
    // Recheck both the clock and authorization on every conflicting write.
    for(let attempt=0;attempt<ROOM_LIMIT+2;attempt++){
      const data=await rooms.read(code);
      const now=Date.now();
      if(!data?.row.state||data.row.updated<now-ttl) throw expired();
      const {row,etag}=data;
      const r=data.row.state;
      // Watch requests never update presence, advance the clock or write a room.
      if(watching)return reply(project(r,a.key,'viewer',row.revision,now,true));
      if(a.action==='shareView'){
        const view=project(r,a.key,code,row.revision,now);
        if(!r.watchToken)throw new Problem('Refresh this room to create a viewer link.',409);
        const alias='watch-'+r.watchToken;
        const previous=await rooms.read(alias);
        const saved=await rooms.save(alias,{state:null,watchRoom:code,updated:now,
          revision:(previous?.row.revision??0)+1},previous?.etag);
        if(!saved&&(await rooms.read(alias))?.row.watchRoom!==code)throw new Problem('Try sharing again.',409);
        return reply(view);
      }
      const prior=r.turn?.id;
      const changed=act(r,a,now);
      if(!changed) return reply(project(r,a.key,code,row.revision,now));
      if(choose&&r.players.length&&r.turn?.id!==prior)await refineCaptain(r,cached);
      // An empty room becomes a tombstone so a concurrent join cannot be deleted.
      if(await rooms.save(code,{revision:row.revision+1,updated:now,state:r.players.length?r:null},etag)){
        if(a.action==='leave')return reply({left:true});
        return reply(project(r,a.key,code,row.revision+1,now));
      }
    }
    throw new Problem('The room is busy. Try your move again.',409);
  } catch(err) {
    if(err instanceof Problem)return reply({error:err.message},err.status);
    if(err instanceof SyntaxError)return reply({error:'Invalid game request.'},400);
    console.error('Game service error',err instanceof Error?err.message:'Unknown');
    return reply({error:'The room service is unavailable. Please retry.'},503);
  }
}
