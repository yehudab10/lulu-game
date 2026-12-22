// features/cinema/after.js — 🌃 AFTERWARDS: two people come out of every showing and can't agree about it under the marquee (the world's clock: the same two, the same words for everybody),
// they know a face from the screen when they see one; the ticket stubs in the scrapbook; a poster for her wall.
import { ctx, on, css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { reel, POSTERS } from "./films/index.js";
import { showing, dice } from "./clock.js";
import { ORDER } from "./data.js";
import { S } from "./state.js";
import { rung, poster } from "./star.js";

/** What they say, by the film: whole conversations, one line each by turns. */
export const TALK = {
    heshy: [["So the villain is just… Larry?", "He was hungry! It explains EVERYTHING.", "It doesn't explain the cape.", "The cape was cold."], ["A thousand years, and nobody put SUGAR in it.", "That's what I said! I said it OUT LOUD.", "I know. I was next to you."], ["I'd live under those stairs.", "What's the rent?", "THAT'S what I'd ask!"], ["The boy was good.", "The pigeon was better.", "The pigeon had more to work with."]],
    hungry: [["There was more in the BACK?!", "There's always more in the back.", "Then what did I cry for?", "You cried? You were eating."], ["I would've taken the bread.", "The bread is a TRAP.", "I know. I'd have taken it anyway."], ["That's exactly my cousin's wedding.", "Did they fight over the brisket?", "There WAS no brisket. They fought over that."], ["He ruined that tie on purpose.", "The mustard?", "The mustard was INNOCENT."]],
    meir: [["He put it back crooked.", "The moon? It looks fine.", "Look UP. It's to the left.", "…It is to the left."], ["All that, for a kneidel?", "What would YOU do it for?", "A good one? …All that."], ["His mother's right.", "About what?", "I didn't hear what about. She's right."], ["I liked the little ones.", "They're soup.", "Now I feel terrible. And hungry."]],
};
const HER = { 1: ["Don't turn round. It's the one with the plate. TURN ROUND.", "I know you! You walked! In the picture! You walk just like that!"], 2: ["Say it. The LINE. Please. My sister won't believe me.", "It's HER! She said the thing! She said it better in there."], 3: ["You're on the POSTER! You're taller on the poster.", "Can you sign my popcorn? …I'll eat it after. It's a compliment."] };
const O = { P: null, n: null, line: -1, told: {}, err: null, wait: false };
const END = { walk: 2.6, talk: 9, stay: 36 };
/** One bubble, if the street has room for one now (hud.js › the calm budget: one voice at a time, 8 s apart). → did it show? So the two of them share a bubble: what one says and what the other says to that. */
const speak = (p, text, sec) => { const b = ctx.foot.say(p.obj, text, sec), ok = !!(b && b.el && !b.el.classList.contains("calm-off")); if (!ok && ctx.foot.clearSay) ctx.foot.clearSay(p.obj); return ok; };
let wait = 0;

/** The showing that just let out: { n, film, t (seconds since) }, or null. */
export function letOut(o = showing()) { if (o.phase === "out") return { n: o.n, film: o.film, t: o.after || 0 }; return null; }
function clear() { if (!O.P) return; for (const q of O.P) { if (ctx.foot && ctx.foot.clearSay) ctx.foot.clearSay(q.p.obj); q.p.obj.removeFromParent(); } O.P = null; O.line = -1; }
/** Every frame on foot near the door. door = { x, z, nx, nz } or null; open = the house isn't shut. */
export function outside(dt, door, open) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, e = open && door && F && ctx.state === "footRun" && F.lulu ? letOut() : null; if (!e || e.t > END.stay || Math.hypot(F.lulu.obj.position.x - door.x, F.lulu.obj.position.z - door.z) > 36) { if (O.P) clear(); return; }
    if (!O.P) { if (!models.npcMan || !models.npcWoman) { if (!O.wait) { O.wait = true; ensureModels(["npcMan", "npcWoman"]).catch(() => { }).then(() => { O.wait = false; }); } return; } const C = ["#6A1B9A", "#00695C", "#EF6C00", "#283593", "#AD1457"]; O.n = e.n; O.P = [0, 1].map(i => { const p = spawnPerson(dice(e.n, "g" + i) < 0.5 ? "npcMan" : "npcWoman", { colors: { Top: C[Math.floor(dice(e.n, "c" + i) * 5)] } }); ctx.scene.add(p.obj); return { p, i }; }); }
    const tx = door.nz, tz = -door.nx, y = F.lulu.obj.position.y, L_ = TALK[e.film] || TALK.meir, T = L_[Math.floor(dice(e.n, "talk") * L_.length)], out = Math.min(1, e.t / END.walk), off = Math.max(0, e.t - END.stay + 7), k = Math.floor((e.t - END.walk - 0.4) / END.talk), me = F.lulu.obj.position, r = rung(e.film);
    for (const q of O.P) { const s = q.i ? 1 : -1, a = 3.4 + s * 0.62, f = 1.9, w = off * 1.5, ob = q.p.obj, x0 = door.x + door.nx * 0.6, z0 = door.z + door.nz * 0.6, x1 = door.x + tx * a + door.nx * f, z1 = door.z + tz * a + door.nz * f; ob.position.set(x0 + (x1 - x0) * out + tx * w, y0(y), z0 + (z1 - z0) * out + tz * w); const near = Math.hypot(me.x - ob.position.x, me.z - ob.position.z) < 5 && O.known > 0; ob.rotation.y = off > 0 ? Math.atan2(tx, tz) : out < 1 ? Math.atan2(x1 - x0, z1 - z0) : near ? Math.atan2(me.x - ob.position.x, me.z - ob.position.z) : Math.atan2(-s * tx, -s * tz); q.p.update(dt, { walk: out < 1 || off > 0 ? 1.5 : 0, talk: k >= 0 && O.line === k && Math.floor((e.t - END.walk - 0.4 - k * END.talk) / 2.4) === q.i }); }
    if (O.known > 0) O.known -= dt; if ((wait -= dt) > 0) return;
    // (a face from the screen: that comes first, once a showing)
    if (r && S.part[e.film].p && out >= 1 && off <= 0 && !O.told[e.n] && Math.hypot(me.x - O.P[0].p.obj.position.x, me.z - O.P[0].p.obj.position.z) < 5.5) { const q = O.P[Math.floor(dice(e.n, "her") * 2)]; if (!speak(q.p, HER[r][Math.floor(dice(e.n, "h2") * HER[r].length)], 4)) { wait = 1; return; } O.told = { [e.n]: 1 }; O.known = 4.2; O.line = k; q.p.act("point", 1.4); O.last = "her"; return; }
    if (k !== O.line && k >= 0 && k * 2 < T.length && !(O.known > 0)) { const s = T.slice(k * 2, k * 2 + 2).map(q => "– " + q).join("\n"); if (!speak(O.P[k % 2].p, s, 5.6)) { wait = 1; return; } O.line = k; O.last = s; O.P[k % 2].p.act(["shrug", "point", "nod"][Math.floor(dice(e.n, "a" + k) * 3)], 1.2); }
}
const y0 = y => (Math.abs(y) < 0.6 ? y : 0);
export const debug = { O, clear };


// ── the stubs ──
/** Seen to the end: a stub (the last 48 are kept). */
export function stub(e) { const s = e.seat || {}, L_ = S.stubs || (S.stubs = []); L_.push({ f: e.film, d: e.at || Date.now(), s: s.balcony ? "BALCONY" : "HGFEDCBA"[s.r] + ((s.i | 0) + 1), w: String(e.with || "").slice(0, 24) }); if (L_.length > 48) L_.splice(0, L_.length - 48); saveSoon(); if (ORDER.every(f => S.seen[f]) && ctx.decor && ctx.decor.grant && !ctx.decor.owns("art", "dent_poster")) { ctx.decor.grant("art", "dent_poster"); S.gift = 1; } }
css("dentstubs", `.dent-stubs { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; padding: 6px 2px 12px; } .dent-stub { position: relative; display: grid; grid-template-columns: 54px 1fr; background: #F6E7C4; color: #2B1B2E; border-radius: 7px; overflow: hidden; box-shadow: 0 3px 0 rgba(43,27,46,.35); min-height: 78px; -webkit-mask: radial-gradient(circle 7px at 54px 0, #0000 98%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 7px at 54px 100%, #0000 98%, #000) 0 100% / 100% 51% no-repeat; mask: radial-gradient(circle 7px at 54px 0, #0000 98%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 7px at 54px 100%, #0000 98%, #000) 0 100% / 100% 51% no-repeat; }
.dent-stub i { font-style: normal; writing-mode: vertical-rl; transform: rotate(180deg); text-align: center; background: #96202E; color: #FFE9A8; font: 700 13px/54px Georgia, serif; letter-spacing: 2px; } .dent-stub div { padding: 9px 11px 8px 14px; border-left: 2px dashed rgba(43,27,46,.3); text-align: left; } .dent-stub b { display: block; font: 700 16px/1.15 Georgia, serif; } .dent-stub small { display: block; margin-top: 4px; font-size: 13px; opacity: .8; } .dent-stub u { text-decoration: none; color: #96202E; font-weight: 700; }`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export function page() { const L_ = (S.stubs || []).slice().reverse(); return `<div class="dent-stubs">${L_.map((q, i) => `<div class="dent-stub" style="rotate:${((i * 37) % 5 - 2) * 0.5}deg"><i>THE DENT</i><div><b>${esc(FILM(q.f))}</b><small>${esc(new Date(q.d).toLocaleDateString(undefined, { month: "short", day: "numeric" }))} · seat <u>${esc(q.s)}</u>${q.w ? `<br>with ${esc(q.w)}` : ""}</small></div></div>`).join("")}</div>`; }
const FILM = f => (POSTERS[f] ? reel(f).title : "A picture");
const tab = () => { if (S.stubs && S.stubs.length && ctx.meta && ctx.meta.addScrapbookTab) ctx.meta.addScrapbookTab({ id: "dent", icon: "🎟️", name: "Ticket stubs", render: page }); };
on("cinema:seen", e => { stub(e); tab(); });
on("boot", () => {
    tab(); if (!ctx.meta || !ctx.meta.addBadge) return; const n = () => ORDER.filter(f => S.seen[f]).length;
    ctx.meta.addBadge({ id: "dentAll", icon: "🎬", name: "Seen everything they've got", desc: "Watch all three pictures at the Dent", prog: () => [n(), ORDER.length] });
    ctx.meta.addBadge({ id: "dentStar", icon: "🌟", name: "That's HER!", desc: "Sit in the Dent while you're up on the screen", prog: () => [Object.values(S.part || {}).some(p => p.p) ? 1 : 0, 1] });
    ctx.meta.addBadge({ id: "dentHands", icon: "🎞️", name: "You've got hands", desc: "Thread the Dent's film 3 times when it jams", prog: () => [Math.min(3, S.fixed | 0), 3] });
});
/** For her wall (decor › art › dent_poster): her own poster, or the picture she's seen the most. A canvas; no() changes when it does. */
export function picture() { const c = poster(); if (c) return c; const f = ORDER.slice().sort((a, b) => (S.seen[b] | 0) - (S.seen[a] | 0))[0], k = document.createElement("canvas"); k.width = 512; k.height = 748; POSTERS[f](k.getContext("2d"), 512, 748); return k; }
export const pictureNo = () => (S.poster ? `${S.poster.film}${S.poster.n}${poster() ? "" : "w"}` : ORDER.slice().sort((a, b) => (S.seen[b] | 0) - (S.seen[a] | 0))[0]);

