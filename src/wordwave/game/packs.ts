export const PACKS=['en','duet','hi'] as const;
export type Pack=typeof PACKS[number];
export type CardFormat='text'|'pictures';
export const packNames={en:'English',duet:'English Duet',hi:'Hindi'};
export const defaultPacks:Pack[]=['en','hi'];
export function isSelection(v:unknown):v is Pack[]{
  return Array.isArray(v)&&v.length>0&&v.length<=PACKS.length&&new Set(v).size===v.length&&v.every(p=>PACKS.includes(p));
}
export function languageFor(packs:Pack[]){
  return packs.includes('hi')?packs.length===1?'hi':'mix':'en';
}
