// features/bossnap/carry.js — 🙌 OUT WITH HIM: the meeting's over, he isn't awake, and the elevator is on the other side of reception. Four corners of a chair, one sleeping boss (ctx.hands, features/hands › "carry").
// It is one thing on every screen in that office: whoever is up there (a friend, a stranger) sees the chair go by and may take a corner; nobody is asked, nobody has to. No ctx.hands → nothing here, and he's wheeled to the
// elevator between two pictures, as before. No message of its own: that somebody is carrying him, and how far, is what ctx.hands says anyway.
import { ctx, hook } from "../../core/ctx.js";
import { noise, tone } from "../interiors/fx.js";
import { film } from "../interiors/film.js";
import { L } from "./words.js";

const NEED = 15, EVERY = 600;
const PATH = [[-1.75, 3.1], [-1.75, 1.45], [-0.35, 1.2], [-0.1, -1.4], [-0.9, -3.3], [-1.9, -4.55]], LEN = PATH.slice(1).map((q, i) => Math.hypot(q[0] - PATH[i][0], q[1] - PATH[i][1])), ALL = LEN.reduce((a, b) => a + b, 0);
/** Where the chair is at p (0…1), and which way it goes: round the corners, not through them. */
export function pathAt(p) {
    const at = d => { d = Math.max(0, Math.min(ALL, d)); let i = 0; while (i < LEN.length - 1 && d > LEN[i]) d -= LEN[i++]; const k = Math.min(1, d / LEN[i]), a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    const d = p * ALL, a = at(d - 0.45), m = at(d), b = at(d + 0.45), x = (a[0] + m[0] + b[0]) / 3, z = (a[1] + m[1] + b[1]) / 3; return { x, y: 0, z, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
const GRIPS = [{ x: -0.55, z: -0.45, h: 0.5, high: 0.75 }, { x: 0.55, z: -0.45, h: -0.5, high: 0.75 }, { x: -0.6, z: 0.42, h: 0.9, high: 0.75 }, { x: 0.6, z: 0.42, h: -0.9, high: 0.75 }];
/** h: the open thing · mine: her own scene is at it · s: what ctx.hands said last (somebody has him in the air) */
export const C = { h: null, key: "", rt: null, co: "", mine: false, s: null, over: false, told: 0, t: 0 };
/** The lens goes along beside them, on the window side, so the chair, the corners and reception are all in it: one shot for everybody who has a hand on him. */
export const SHOT = { pos: [-4.4, 1.9, 1.2], look: () => LOOK, fov: 46, up: { pos: [-4.4, 2.0, 1.2], look: () => LOOK, fov: 62 } }; const LOOK = [-1.75, 0.95, 3.1];
export function aim(q) { const x = Math.max(-6.4, q.x - 2.5), z = Math.max(-5.6, q.z - 2.3); SHOT.pos[0] = x; SHOT.pos[2] = z; SHOT.up.pos[0] = x - 0.2; SHOT.up.pos[2] = z; LOOK[0] = q.x; LOOK[2] = q.z; return SHOT; }
/** 👀 Reception looks up now and then, by the clock everybody at it shares: nothing moves till she's back at her screen (and the corners go on sinking). → 0 … 1 while she looks, −1 otherwise */
export const LOOKS = { every: 8, at: 5, secs: 1.9 }; export function looks(t) { const u = ((t % LOOKS.every) + LOOKS.every) % LOOKS.every - LOOKS.at; return u >= 0 && u < LOOKS.secs ? u / LOOKS.secs : -1; }
const clock = () => (ctx.hands.clock ? ctx.hands.clock() : Date.now() / 1000);
const busy = () => !!(C.h && !C.h.over && C.h.n > 0);
export const carried = () => (C.s && busy() && !C.mine ? C.s : null);
function shut() { if (C.h) try { C.h.close(); } catch (e) { /* its room is gone */ } C.h = null; C.key = ""; C.s = null; C.rt = null; }
function open(rt, co, key) {
    C.rt = rt; C.co = co; C.key = key; C.s = null; C.over = false; C.told = 0;
    C.h = ctx.hands.open({ id: key, rt, kind: "carry", need: NEED, at: pathAt, grips: GRIPS, reach: 1.5, label: "💤 CARRY THE BOSS OUT", word: "LIFT", how: L.carry.how, can: () => C.mine || busy(),
        pace() { C.paced = true; return looks(clock()) >= 0 ? 0 : 1; },
        draw(s) { C.s = s; aim(s.pose); if (!s.n || s.over || rt.disposed) return; if (C.paced) stare(rt, s); const n = Math.floor(s.p * 3.2); if (n > C.told) { C.told = n; const P = ctx.corp.debug.ST.people, r = P.recep && P.recep.rec, l = L.carry.say[n - 1]; if (r && r.p.obj.visible && l) rt.bubble(l, r.p.obj, 2.8, { hold: true }); } if (Math.random() < 0.012) noise(0.08, 0.05, 420); },
        done() { C.over = true; } }) || null;
    return C.h;
}
function stare(rt, s) {
    const on = looks(clock()) >= 0, P = ctx.corp.debug.ST.people, r = P.recep && P.recep.rec; if (!on) { C.stare = false; return; } if (r) r.p.lookAt(s.pose.x, s.pose.z, 0.4); if (C.stare) return; C.stare = true; C.stares = (C.stares | 0) + 1; tone(620, 0.07, "sine", 0.05);
    const n = C.stares - 1, hers = n % 2 === 1 && C.h && C.h.mine, i = n >> 1; if (hers) rt.bubble(L.carry.still[i % L.carry.still.length], rt.lulu.obj, 1.8, { hold: true }); else if (r && r.p.obj.visible) rt.bubble(L.carry.look[i % L.carry.look.length], r.p.obj, 1.8, { hold: true });      // (one of them at a time)
}
/** Every screen in the office keeps the thing ready (nothing to see, no ✋) as long as nobody has him in the air. */
export function stand(rt, co) {
    if (!ctx.hands || !ctx.hands.on || !ctx.hands.open) { if (C.h) shut(); return null; }
    const key = `bossnap:out:${co}:${Math.floor(clock() / EVERY)}`; if (C.rt === rt && C.h && (C.key === key || busy() || C.mine)) return C.h; shut(); return open(rt, co, key);
}
/** In her own scene: she takes a corner, and it goes on when he's at the elevator. pose(s): the scene moves him. → carried? */
export async function out(rt, co) {
    const h = stand(rt, co); if (!h || h.over) return false; const was = { busy: rt.busy, lock: rt.lock }; C.mine = true; C.s = null; rt.busy = false; rt.lock = false; let tries = 1.5;
    try { await new Promise(res => { C.wait = dt => { if (rt.disposed || C.over || !C.h || C.h !== h) { C.wait = null; res(); return; } if (tries > 0 && !h.mine) { tries -= dt; h.join(); } else if (h.mine) tries = 0; }; }); } finally { C.mine = false; C.wait = null; if (!rt.disposed) { rt.busy = was.busy; rt.lock = was.lock; } }
    return !rt.disposed && C.over;
}
hook("hud", dt => { if (C.wait) try { C.wait(dt || 0.016); } catch (e) { console.error("[bossnap] carry", e); } if (C.rt && C.rt.disposed) { C.F = null; shut(); }
    const helps = !!(C.h && C.h.mine && !C.mine); if (helps && !C.F) (C.F = film(C.rt)).to(SHOT, { k: 3 }); else if (!helps && C.F) { C.F.off(); C.F = null; } });
