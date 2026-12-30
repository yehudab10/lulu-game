// features/fivemin/ringmusic.js — ONE BAND FOR THE WHOLE WEDDING (chapter 3.7 to 3.9): the hall, the street and the bench are places of their own, and the music goes on from one into the next. get(): it's there and plays. leave(): this place is over; if nobody asks for it soon, it stops.
import { band } from "./band.js";
let B = null, off = 0;
export const get = () => { clearTimeout(off); if (!B || B.over || B.dead) { if (B) B.stop(); B = band(); B.start(); } return B; };
export function leave(sec = 1.2) { clearTimeout(off); off = setTimeout(stop, sec * 1000); }
export function stop() { clearTimeout(off); if (B) B.stop(); B = null; }
