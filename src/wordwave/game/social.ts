// Seconds per phase, separately for giving the clue and guessing. The zero option leaves the clock off.
export const timers=[0,30,60,90,120,180] as const;
export const defaultTimer=90;
export const validTimer=(n:unknown):n is number=>timers.some(v=>v===n);
export const chatLength=280;
export const chatLimit=60;
export type Channel='room'|'team'|'captains';
export type PrivateStream='red'|'blue'|'captains';
export type ChatLine={
  seq:number,sentAt:number,name:string,side:number,captain:boolean,text:string,author:string
};
// Legacy red/blue messages included captains and belong to neither new audience.
export type Streams={room:ChatLine[],pairs?:true,private?:Partial<Record<PrivateStream,{epoch:number,lines:ChatLine[]}>>};
