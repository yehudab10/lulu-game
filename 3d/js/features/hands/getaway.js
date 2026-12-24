// features/hands/getaway.js — 🚧 A GETAWAY WITH OTHER PEOPLE'S CARS: somebody is being chased past you. You stop your car across the street and lean on the horn: her cops have to stop and
// argue with you for a moment. A friend or a total stranger; nobody is asked, nobody has to. It's a crime and the button says so: they may want a word with YOU.
//   the one who blocks: her car stands still in the road near somebody with cops on her tail → "BLOCK" (the horn). It rides on her update like any hands (key BLOCK, 0 messages).
//   the one who's chased: on HER screen each of her cruisers that comes up to that car stands there `hold` seconds, once a car; a second car further on holds it again, a little less.
// No coins on either side, nothing is taken from anybody, and a car across the street never stops another player: hers is a car like every other (features/multiplayer › the bump rule).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { addTouchButton, input, glyph } from "../../input.js";
import { tone } from "../parking/sfx.js";
import * as H from "../../hud.js";
import { activeUnits, beginChase } from "../law/cops.js";
import { N, ME, setMine, listen } from "./net.js";
import { keyOf, holdFor, riskOf } from "./rules.js";
import { dayLedger } from "../earn/common.js";

export const TUNE = { near: 110, reach: 13, still: 1.0, max: 25, gap: 8 };
export const KEY = keyOf("getaway:block");
const V = { on: 0, who: null, t: 0, cd: 0, see: 0, held: 0, hint: "", thanks: 0, blocks: [], force: null, log: [] }, HOLD = new WeakMap();
const LINES = { cop: ["Ma'am. MA'AM. You can't park like that!", "Move the vehicle! …Which way did she go?", "Is this a U-turn or a decision?"], her: ["Whoever that was: I love you!", "Did you SEE that?! She parked for me!"], me: ["I'm parking! It takes TIME!", "Oh no. My car. In the way. What a shame."] }, pick = a => a[Math.floor(Math.random() * a.length)];
const driving = () => ctx.state === "playing" && !!ctx.car && !(ctx.foot && ctx.foot.active) && !!(ctx.hands && ctx.hands.on);
/** Whoever is running from the cops near me: { x, z, name } | null (a stranger: her heat on her own update; a friend: law's crew). */
function chased() {
    if (V.force) return V.force; const p = ctx.car.pos; let best = null, bd = TUNE.near; const P = ctx.mp && ctx.mp._debug && ctx.mp._debug.peers;
    if (P) for (const id in P) { const q = P[id]; if (!(q.ch > 0) || !q.onScreen || !Number.isFinite(q.drawnX)) continue; const d = Math.hypot(q.drawnX - p.x, q.drawnZ - p.z); if (d < bd) { bd = d; best = { x: q.drawnX, z: q.drawnZ, name: q.name }; } }
    if (ctx.party && ctx.party.active && ctx.law && ctx.law.crew && ctx.law.crew.trouble) for (const u of ctx.party.members()) { const uid = u && u.uid || u; if (uid === ctx.party.uid) continue; const s = ctx.law.crew.trouble(uid); if (!s || !s.chased) continue; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; best = { x: s.x, z: s.z, name: ctx.party.displayName(uid) }; } }
    return best;
}
const can = () => driving() && !V.on && V.cd <= 0 && Math.abs(ctx.car.speed) < TUNE.still && !(ctx.law && ctx.law.chasing) && !!V.who;
addTouchButton({ id: "mhBlock", emoji: "🚧", label: "BLOCK", action: "honk", visible: () => can() });
on("honk", () => { if (!can()) return; V.on = TUNE.max; V.t = 0; if (ctx.mp && ctx.mp.flush) ctx.mp.flush(1); try { H.toast(pick(LINES.me), "", { key: "hands" }); } catch (e) { /* no HUD */ } emit("hands:block", { on: true }); });
function stop(why) {
    if (!V.on) return;
    const t = TUNE.max - V.on; V.on = 0; V.cd = TUNE.gap; setMine(null); emit("hands:block", { on: false, why, t }); if (t < 3) return;
    // (they do write things down: likelier each time she does it in a day)
    const L = dayLedger("block"); L.n++; if (Math.random() < riskOf(L.n - 1)) beginChase("PARKING LIKE THAT ON PURPOSE", { heat: 1, msg: "🚨 YOU! In the car that was IN THE WAY!" });
}

/** The cars that stand in the way for me now: [{ uid, x, z }]. */
function blocks() {
    if (V.force && V.force.blocks) return V.force.blocks; const out = [], m = N.heard.get(KEY), t = performance.now(), P = ctx.mp && ctx.mp._debug && ctx.mp._debug.peers; if (!m) return out;
    for (const h of m.values()) { if (t - h.at > 3500) continue; const q = h.mp && P && P[h.mp], rc = h.pt && ctx.party && ctx.party.active && ctx.party.remoteCar ? ctx.party.remoteCar(h.pt) : null; if (rc && rc.shown && !rc.foot) out.push({ uid: h.uid, x: rc.x, z: rc.z }); else if (q && q.onScreen && q.m === 0 && Number.isFinite(q.drawnX)) out.push({ uid: h.uid, x: q.drawnX, z: q.drawnZ }); }
    return out;
}
hook("update", dt => {
    if (!ctx.hands || !ctx.hands.on || !ctx.car) return; if (V.cd > 0) V.cd -= dt;
    if ((V.see -= dt) <= 0) { V.see = 0.3; V.who = driving() && !(ctx.law && ctx.law.chasing) ? chased() : null; if (ctx.law && ctx.law.chasing) { listen(); V.blocks = blocks(); } else V.blocks = []; }
    // (no button on a pad or the keyboard: the line at the bottom says which one, while it's there to press)
    { const say = input.device !== "touch" && can() ? `${glyph("honk")} block the street for her (they'll want a word with you)` : "", G = ctx.G; if (G && say !== V.hint) { if (say ? !G.hint : G.hint === V.hint) { G.hint = say; V.hint = say; } else if (!say) V.hint = ""; } }
    if (V.on) {
        V.on -= dt; V.t += dt; if (!driving() || Math.abs(ctx.car.speed) > 2.5 || V.on <= 0 || (!V.who && V.t > 2)) { stop(V.on <= 0 ? "late" : "off"); return; } setMine({ key: KEY, uid: ME, grip: 0, w: V.t, q: 9 });
    }
    if (!V.blocks.length) return;
    for (const u of activeUnits()) {
        const c = u.car; let S = HOLD.get(c); if (!S) HOLD.set(c, S = new Set()); if (u.heldT > 0) continue;
        for (const b of V.blocks) { if (S.has(b.uid) || Math.hypot(b.x - c.x, b.z - c.z) > TUNE.reach) continue; u.heldT = holdFor(S.size); S.add(b.uid); V.held++; if (ctx.foot && ctx.foot.say && c.obj) try { ctx.foot.say(c.obj, pick(LINES.cop), 2.6, { cls: "cop" }); } catch (e) { /* no bubble */ } tone(300, 0.1, "square", 0.08, 220); emit("hands:held", { n: V.held }); break; }
    }
}, -30);
on("cop:chase", e => { if (!e) return; if (e.active) { V.held = 0; return; } if (V.held && e.result !== "busted" && ctx.time - V.thanks > 20) { V.thanks = ctx.time; V.held = 0; try { if (ctx.mp && ctx.mp.emote) ctx.mp.emote(6); H.toast(pick(LINES.her), "pink", { key: "hands" }); } catch (x) { /* alone */ } } });
ctx.hands.debug.getaway = { V, TUNE, KEY, can, chased, blocks, stop };
