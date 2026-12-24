// features/bossnap/duo.js — 👯 THE BOSS FOR TWO (DARK.md › friends can join, by asking): one is the arms, the other the voice. She asks from the big chair (or 👯 › Missions); whoever says yes comes up to the
// same office. Both play the same script; at every step the one who's ahead waits. The arms' screen is the one that counts springs, doubt and time; the voice picks the words, nods him, coughs over the snore and
// holds the other side of him in the elevator. It is the asker's story: her company, her books; the friend keeps her own turn. The envelope is split, never doubled.
//   d.x.bn (arms)  = [friend, company, step, task, i, A.u, A.v, B.u, B.v (cm), doubt, snores, lean (×100), falls, finished tasks]
//   d.x.bv (voice) = [friend, company, step, coughs, nods, push (×100), what he said to each question (a digit each)]
import { ctx, on } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { BOSS, L } from "./words.js";

const LIFE = 15 * 60000, P = () => ctx.party, roam = () => !!(ctx.group && ctx.group.roaming), KINDS = ["", "shake", "nod", "coffee", "sign", "clap"];
/** ask: who asked whom to which office, until she comes · on: { role, uid, co, step, done, coughs, nods, says, push, gone } while the two of them are at it */
export const D = { ask: null, on: null, sent: "", t: 0, dead: 0 };
const me = () => (P() ? P().uid : ""), name = u => { try { return P().displayName(u); } catch (e) { return "your friend"; } };
const x = u => { try { const p = P().peer(u); return p && P().fresh(p, 8000) && P().members().includes(u) ? p.x || null : null; } catch (e) { return null; } };
export const near = (u, co) => { const q = x(u), a = q && q.in; return Array.isArray(a) && a[0] === "corpOffice" && String(a[1]) === co ? a : null; };
const int = (v, a, b) => Math.max(a, Math.min(b, Number.isFinite(v) ? v | 0 : 0));
/** What the other one says is happening, made safe, or null. */
export function theirs() {
    const d = D.on; if (!d || d.gone) return null; const q = x(d.uid), a = q && (d.role === "arms" ? q.bv : q.bn); if (!Array.isArray(a) || a[0] !== me() || a[1] !== d.co) return null;
    return d.role === "arms" ? { step: int(a[2], 0, 99), coughs: int(a[3], 0, 999), nods: int(a[4], 0, 999), push: int(a[5], -100, 100) / 100, says: typeof a[6] === "string" ? a[6].slice(0, 6) : "" }
        : { step: int(a[2], 0, 99), kind: KINDS[int(a[3], 0, 5)], i: int(a[4], 0, 9), A: [int(a[5], -200, 200) / 100, int(a[6], 0, 300) / 100], B: [int(a[7], -200, 200) / 100, int(a[8], 0, 300) / 100], doubt: int(a[9], 0, 50), snores: int(a[10], 0, 999), lean: int(a[11], -200, 200) / 100, fell: int(a[12], 0, 99), done: int(a[13], 0, 99) };
}
export const MODES = ["", "ride", "table", "out", "lift"]; const mode = N => Math.max(0, MODES.indexOf(N.mode)), cm = v => Math.round(v * 100);
/** What somebody sends about him, whoever it's for (seen.js), or null; one arm out of it. */
export const raw = u => { const q = x(u), a = q && q.bn; return Array.isArray(a) && a.length === 15 && typeof a[0] === "string" && typeof a[1] === "string" ? a : null; };
export const arm = (a, i) => [int(a[i], -200, 200) / 100, int(a[i + 1], 0, 300) / 100];
/** Her own scene, for a friend who's only looking on (N, or null: over). */
export function show(N) { const T = N && N.task, a = N ? ["", N.co, 0, T ? KINDS.indexOf(T.kind) : 0, T ? T.i : 0, N.A ? cm(N.A.u) : 0, N.A ? cm(N.A.v) : 0, N.B ? cm(N.B.u) : 0, N.B ? cm(N.B.v) : 0, 0, 0, 0, 0, 0, mode(N)] : null, s = JSON.stringify(a); if (s === D.shown) return; D.shown = s; try { P().setX("bn", a); } catch (e) { /* left */ } }
/** Every frame of the scene, from play.js. N: its state. */
export function tick(N, dt) {
    const d = D.on; if (!d || d.settled) return; if (!d.gone) { if (theirs()) D.dead = 0; else if ((D.dead += dt) > (d.met ? 5 : 20)) { d.gone = true; try { P().setX(d.role === "arms" ? "bn" : "bv", null); } catch (e) { /* left */ } H.toast(L.duo.gone(name(d.uid)), ""); return; } if (theirs()) d.met = true; }
    if ((D.t -= dt) > 0) return; D.t = 0.1; const c = v => Math.round(v * 100), T = N.task;
    const a = d.role === "arms" ? [d.uid, d.co, d.step, T ? KINDS.indexOf(T.kind) : 0, T ? T.i : 0, N.A ? c(N.A.u) : 0, N.A ? c(N.A.v) : 0, N.B ? c(N.B.u) : 0, N.B ? c(N.B.v) : 0, N.doubt, N.snores | 0, c(N.a.a), N.a.fell | 0, d.done, mode(N)] : [d.uid, d.co, d.step, d.coughs, d.nods, c(d.push), d.says];
    const s = JSON.stringify(a); if (s !== D.sent) { D.sent = s; try { if (d.role === "arms") P().setX("bn", a); else P().setX("bv", a); } catch (e) { /* left */ } }
}
export function begin(role, uid, co) { D.dead = 0; D.sent = ""; D.t = 0; return (D.on = { role, uid, co, step: 0, done: 0, coughs: 0, nods: 0, push: 0, says: "", gone: false, met: false }); }
export function end() { if (!D.on) return; D.on = null; D.ask = null; D.sent = ""; try { P().setX("bn", null); P().setX("bv", null); } catch (e) { /* left */ } }
/** Down in the lobby, both of them: from here on it was the two of them, however long one of them reads. */
export function settle() { if (D.on && D.on.met && !D.on.gone) D.on.settled = true; }
/** The one who's alone again does it all. */
export const both = () => !D.on || D.on.gone;
export const isRole = r => !D.on || D.on.gone || D.on.role === r;

// ── asking ──
export const asked = co => (D.ask && D.ask.until > Date.now() && roam() && (!co || D.ask.co === co) ? D.ask : null);
export const friends = () => (roam() ? P().members().filter(u => u !== me() && x(u)) : []);
let sleeper = () => ""; export const bind = fn => { sleeper = fn; };
export function offer() { const w = ctx.group.offer("bossnap.two"); if (w) H.toast(w, ""); return !w; }
const code = () => sleeper();
/** The host tells everybody who's in; which office it is rides on the asker's own snapshot (she's standing in it). */
export function start({ members, me: m, by }) {
    const mine = by === m, uid = members.find(u => u !== m) || "", q = mine ? null : x(by), co = mine ? code() : q && Array.isArray(q.in) && q.in[0] === "corpOffice" ? String(q.in[1]) : ""; if (!uid || !BOSS[co]) return;
    D.ask = { by, uid: mine ? uid : by, co, until: Date.now() + LIFE }; H.toast(mine ? L.duo.yes(name(uid)) : L.duo.come(name(by), BOSS[co].name, co === "aba"), "gold"); if (!mine) try { ctx.pins.ping(co === "aba" ? "midwood:corp_aba" : "midwood:corp_tower", { from: "friend" }); } catch (e) { /* no map */ }
}
const why = () => (!roam() ? "You can only do this with friends." : !code() ? "Stand by a boss who's asleep first." : "");
let reg = false; const register = () => { if (!reg && ctx.group && ctx.group.invitable) reg = ctx.group.invitable({ id: "bossnap.two", icon: "💤", title: "Be the boss's voice", blurb: "He's asleep. One is his arms, the other his voice.", max: 2, canStart: why, start }); }; register(); on("boot", register);
