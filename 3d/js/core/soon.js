// core/soon.js — ⏳ A MOMENT LATER, NOT ALL AT ONCE (ci/glowup6). When she drives into a town a handful of features each put up their own thing for it (a game
// machine's painted sides, a helipad, the shop windows' cards), all in the frame she crossed the line. None of it is within arm's reach that very moment.
//   soon("chopper", fn)   runs fn in one of the next frames, one job a frame (more only while a few ms are left); the same name again = the newer one only
//   gone("chopper")       forgets it: she left before it was its turn. Everything waiting is forgotten when she leaves a town and when a run starts.
import { hook, on } from "./ctx.js";
import { FrameTime } from "./groups.js";

const Q = new Map(), T = new FrameTime(4);
export function soon(name, fn) { Q.delete(name); Q.set(name, fn); }
/** The same, for a tick that asks every frame until it stands: it keeps its place in the line. */
export const soonOnce = (name, fn) => { if (!Q.has(name)) Q.set(name, fn); };
export const gone = name => Q.delete(name);
export const waiting = () => [...Q.keys()];
hook("tick", () => {
    if (!Q.size) return;
    T.frame();
    for (const [name, fn] of Q) { if (!T.may()) return; Q.delete(name); try { T.spend(fn); } catch (e) { console.error("[soon] " + name, e); } }
});
for (const e of ["town:leave", "title"]) on(e, () => Q.clear());
hook("runStart", () => Q.clear(), 900);          // (before anybody else's: the run that begins at home enters her town in there)
