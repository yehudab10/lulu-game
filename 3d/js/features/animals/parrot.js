// features/animals/parrot.js — 🦜 IT REPEATS WHAT IT HEARD (roadmap 89 ③). With her while something happens, the parrot remembers it
// (≤ JOB.parrot.keep things, a few real days, in her save) and says it later, in a room, in front of whoever is in charge (doors.js plays the
// exchange): told once, then it's out. A crooked thing said aloud is a deed the block heard, and a shopkeeper who heard "put it in the bag" watches.
// A parrot that has just been fed has its mouth full (JOB.parrot.quiet). On the sidewalk it repeats what it hears through a front door:
// nobody's home; something in there nobody should hear. No coins, nothing sent: a line said to her.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { W, worldApi } from "../pets/world.js";
import { WORLD } from "../pets/data.js";
import { JOB, HEARD, GOSSIP } from "./jobs-data.js";
import { herSay } from "./mind.js";
import { LS, dayNo } from "./loose.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)];
export const PR = { gossipT: 12, quiet: -1e9, force: {}, log: [], last: "", doors: new Map() };
const withHer = () => { const p = ctx.animals && ctx.animals.on && ctx.pets.active(); return !!(p && p.species === "parrot"); };
const mem = () => { const S = LS.store; if (!S) return []; if (!Array.isArray(S.heard)) S.heard = []; return S.heard; };
/** Something happened with the parrot on her shoulder. */
export function hear(k) {
    if (!HEARD[k] || !withHer()) return false;
    const M = mem(), i = M.findIndex(x => x.k === k); if (i >= 0) M.splice(i, 1);
    M.push({ k, d: dayNo() }); while (M.length > JOB.parrot.keep) M.shift(); saveSoon(); return true;
}
on("homes:enter", e => { if (e && e.mode !== "guest") hear("sneak"); });
on("homes:guest", () => hear("guest"));
on("homes:caught", () => hear("home"));
on("shops:lift", () => hear("lift"));
on("secrets:seen", () => hear("secret"));
on("law:arrest", () => hear("arrest"));
on("law:bust", () => hear("chase"));
on("perks:give", e => { if (e && e.id === "fed") hear("fed"); });
on("pets:fed", e => { if (e && e.pet && e.pet.species === "parrot") PR.quiet = ctx.time || 0; });
on("run:start", () => { PR.quiet = -1e9; PR.doors.clear(); });
/** What it says in this room, if anything: { says, back, told() } | null. (The newest first: it's proud of it.) */
export function repeat() {
    const M = mem(); if (!M.length || !withHer()) return null;
    if ((ctx.time || 0) - PR.quiet < JOB.parrot.quiet && !PR.force.talk) return null;
    if (!(PR.force.talk || Math.random() < JOB.parrot.odds)) return null;
    const t = dayNo(); for (let i = M.length - 1; i >= 0; i--) if (t - M[i].d > JOB.parrot.day || !HEARD[M[i].k]) M.splice(i, 1);
    const m = M[M.length - 1]; if (!m) return null; const H = HEARD[m.k];
    return { k: m.k, says: pickOf(H.says), back: pickOf(H.back), told() {
        const i = M.indexOf(m); if (i >= 0) M.splice(i, 1); saveSoon(); PR.log.push({ told: m.k }); if (PR.log.length > 20) PR.log.shift();
        emit("animals:told", { what: m.k }); if (H.bad && ctx.react && ctx.react.did) try { ctx.react.did("parrotTold", { crooked: 1 }, [], "block"); } catch (e) { /* react is off */ }
    } };
}
/** On the sidewalk: through the front door. */
export function parrotTick(dt) {
    const c = W.comp; if (!c || !c.shoulder || W.where !== "shoulder" || ctx.state !== "footRun" || (ctx.engaged && ctx.engaged()) || ctx.dialogOpen) return;
    if ((PR.gossipT -= dt) > 0) return; PR.gossipT = 2.5;
    const H = ctx.homes, me = ctx.foot.pos; if (!H || !H.doors || !me || (ctx.time || 0) - PR.quiet < JOB.parrot.quiet) return;
    let best = null, bd = JOB.parrot.doorR; for (const h of H.doors()) { const d = Math.hypot(h.ap.x - me.x, h.ap.z - me.z); if (d < bd && !((ctx.time || 0) - (PR.doors.get(h.id) || -1e9) < 900)) { bd = d; best = h; } }
    if (!best) return; let what = "scene";
    const f = ctx.secrets && ctx.secrets.findAt ? ctx.secrets.findAt(best.id) : null, sc = H.sceneAt(best.id);
    if (f && !ctx.secrets.seen()[f.key]) what = "secret"; else if (sc && sc.here && sc.here.length === 0) what = "empty"; else if (Math.random() > 0.25) { PR.doors.set(best.id, ctx.time || 0); return; }
    PR.doors.set(best.id, ctx.time || 0); PR.gossipT = JOB.parrot.gossip; W.parrotT = WORLD.parrotGap; PR.last = what; PR.log.push({ gossip: what, door: best.id });
    const line = pickOf(GOSSIP[what]).replace(/\{name\}/g, String(best.name || "Goldberg").replace(/^the /i, ""));
    c.act("speak", 1.6); worldApi.voice("parrot"); try { ctx.foot.say(c.group, line, 2.8, { own: true }); } catch (e) { /* no bubbles */ }
    emit("animals:job", { job: "gossip", sp: "parrot", what }); if (what !== "scene") setTimeout(() => { if (ctx.state === "footRun") herSay(pickOf(GOSSIP.her), 2.6); }, 2600);
}
