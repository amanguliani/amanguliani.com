// Capacity includes the host. In an odd room either team can take the extra seat.
export const ROOM_LIMIT=12;
export const minPlayers=(mode:string)=>mode==='duo'?4:2;
export const teamLimit=(capacity:number)=>Math.ceil(capacity/2);
export function sizeFloor(mode:string,sides:number[]){
  const largest=Math.max(...[0,1].map(side=>sides.filter(s=>s===side).length));
  return Math.max(sides.length,minPlayers(mode),largest*2-1);
}
export function startIssue(mode:string,sides:number[]){
  const red=sides.filter(n=>n===0).length,blue=sides.filter(n=>n===1).length;
  if(red+blue!==sides.length)return 'Everyone needs to pick a team.';
  if(mode==='duo'&&Math.min(red,blue)<2)return 'Human captains need at least two players per team.';
  if(Math.min(red,blue)<1)return 'Both teams need a player.';
  if(Math.abs(red-blue)>1)return 'Balance the teams so they differ by at most one player.';
  return '';
}
