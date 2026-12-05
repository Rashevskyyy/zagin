import type { battleGrid } from './battle-pixels';

type Grid = ReturnType<typeof battleGrid>;
type Point = [number, number];
export const ULT_VFX = {
  wall:     {kind:'rampart', life:.68, color:'#a9c5ed'},
  berserk:  {kind:'rifts', life:.57, color:'#f19c83'},
  hymn:     {kind:'chimes', life:.84, color:'#ffe0a2'},
  sunflare: {kind:'sun', life:.62, color:'#ffce7f'},
  flurry:   {kind:'blades', life:.57, color:'#d5b9eb'},
  deathmark:{kind:'seal', life:.72, color:'#d9a3e6'},
  volley:   {kind:'arrows', life:.59, color:'#d7efae'},
  pack:     {kind:'tracks', life:.75, color:'#d5d9bb'},
  meteor:   {kind:'meteor', life:.69, color:'#ffb07b'},
  freeze:   {kind:'frost', life:.66, color:'#bdefff'},
  mountain: {kind:'monolith', life:.75, color:'#d9c49b'},
  downpour: {kind:'rain', life:.84, color:'#9ee9dc'},
} as const;
export type UltStamp = (typeof ULT_VFX)[keyof typeof ULT_VFX]['kind'];
const stamps={
  rampart:'shield',rifts:'break',chimes:'rune',sun:'sun',blades:'dagger',seal:'shadow',
  arrows:'arrow',tracks:'impact',meteor:'fire',frost:'ice',monolith:'hammer',rain:'water',
} as const;

// Presentation only. Damage, danger zones and the action timeline stay in combat.
export function paintUltimate(g:CanvasRenderingContext2D,p:Grid,kind:UltStamp,x:number,y:number,t:number,_c:string){
  const k=Math.max(0,Math.min(1,t));
  const swell=1-(1-k)**3;
  const base=kind==='rampart'?118:kind==='seal'?101:kind==='monolith'?130:108;
  g.globalAlpha=Math.min(1,(1-k)*2.7);
  p.sprite(stamps[kind],x,y,base*(.62+.48*swell));
}
