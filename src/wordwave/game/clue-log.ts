import type {View} from './engine.ts';

// Build the list only from the public clues the server sent to this player.
// At game end the final turn is already in history.
export function clueLog(r:View){
  const turns=[...r.history, ...(r.phase==='round'&&r.turn?[r.turn]:[])];
  return turns.flatMap(({clue,count,linked,team},index)=>{
    if(!clue)return [];
    const ai=r.mode==='captain'||(r.mode==='bot'&&(team===1||r.leads[team]<0));
    const giver=ai?'AI Captain':r.local?'Captain':r.players[r.leads[team]]?.name??'Captain';
    return [{number:index+1,team,clue,count,...(linked?{linked}:{}),giver,live:index===r.history.length}];
  }).reverse();
}
