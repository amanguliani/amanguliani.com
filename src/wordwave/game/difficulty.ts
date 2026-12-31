// Keep the saved Medium and Hard values compatible with existing rooms.
export const levels=['easy','casual','sharp'] as const;
export type Level=typeof levels[number];
export const levelNames:Record<Level,string>={easy:'Easy',casual:'Medium',sharp:'Hard'};
export const isLevel=(v:unknown):v is Level=>levels.some(key=>key===v);
