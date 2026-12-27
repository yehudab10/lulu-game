// features/oneinch/street.js — 🏠 BY DAY, IN FRONT OF IT: Mr. Grubman with a tape, then with a theory, then with two pounds of sugar; Mrs. Shpitz from his other building, who stands
// where it's warm; a sign that wants an expert; and how it ends: a suitcase, a museum, or a man who knows.
// Cost: one merged mesh + a sheet at one house, two people, only within 55 m.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { Bag, Sheet, words, TAU } from "../bunker/kit.js";
import { GRUB, TENANT, TEN, DAY, EXPERT, SELL, LIKES, WISE, HER, DEAL } from "./data.js";
import { S, R, F, live, rest, night, inTown, onFoot, rec, his, LIVE, pick, fill, fmt, spend, did, next, herSay, wallet, saveSoon } from "./state.js";

export const V = { g: null, sheet: null, key: "", cols: [], him: null, ten: null, busy: false, dist: 1e9, hailH: 0, hailT: 0 };
const herPos = () => (onFoot() ? ctx.foot.pos : null), face = r => Math.atan2(r.nx, r.nz);
/** From the front walk: x along the street, z out toward it. */
export const at = (r, x, z) => { const a = face(r); return { x: r.ap.x + Math.cos(a) * x + Math.sin(a) * z, z: r.ap.z - Math.sin(a) * x + Math.cos(a) * z }; };
const HIM = { x: -1.15, z: 0.35 }, TENS = { x: 2.7, z: 2.0 }, CLEAR = [TENS, { x: 2.5, z: 0.9 }, { x: 3.6, z: 0.9 }, { x: 3.6, z: 2.6 }, { x: 1.4, z: 2.6 }, { x: -3.6, z: 1.8 }];      // (not with her head in the kerb tree's leaves)
const tens = r => CLEAR.find(P => { const q = at(r, P.x, P.z); return !(ctx.town.treeAt && ctx.town.treeAt(q.x, q.z)); }) || TENS;
const mood = () => (rest() ? "rest" : night() ? "night" : S.end || (S.met || S.moves ? R.mood(S) : "calm"));
function sign(b, sh, x, z, L, bg, fg) { for (const s of [-0.5, 0.5]) b.box(0.06, 1.15, 0.06, "#8D6E63", x + s, 0.55, z); sh.add(1.4, 0.78, x, 1.12, z + 0.045, 0, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); words(g, L[0], w / 2, h * 0.36, h * 0.3, fg, w * 0.9); words(g, L[1], w / 2, h * 0.72, h * 0.16, fg, w * 0.9); }, { px: 150 }); b.box(1.46, 0.84, 0.04, "#6D4C41", x, 1.12, z); }
function build(r) {
    drop(); const m = mood(), b = new Bag(), sh = V.sheet = new Sheet(512, 256), g = V.g = new THREE.Group(); g.name = "OneInch"; g.position.set(r.ap.x, 0.03, r.ap.z); g.rotation.y = face(r); let any = false;
    const tape = (x0, x1, z) => { b.beam([x0, 0.035, z], [x1, 0.035, z], 0.03, "#F2C94C", 0.09); b.cyl(0.09, 0.09, 0.05, "#C62828", x1 + 0.08, 0.05, z, {}, 14); };
    if (["tape", "theory", "sugar", "chalk", "sit", "fond"].includes(m)) { any = true; tape(-2.7, 0.4, 0.95); }
    if (["sugar", "chalk", "sit"].includes(m)) { b.torus(0.8, 0.05, "#FFFFFF", -2.5, 0.03, 0.2, { rx: Math.PI / 2, sz: 0.4 }, TAU, 26); for (let i = 0; i < 2; i++) { b.box(0.24, 0.36, 0.15, "#F7F3E8", -3.4 + i * 0.3, 0.19, 0.4); b.box(0.245, 0.12, 0.155, "#5F8A9C", -3.4 + i * 0.3, 0.2, 0.4); } }
    if (["chalk", "sit"].includes(m)) { b.box(0.42, 0.05, 0.42, "#8A6242", -2.5, 0.47, 0.2); for (const a of [-0.17, 0.17]) for (const c of [-0.17, 0.17]) b.box(0.045, 0.46, 0.045, "#6B4A34", -2.5 + a, 0.23, 0.2 + c); b.box(0.42, 0.5, 0.05, "#8A6242", -2.5, 0.75, 0.0); b.beam([-2.72, 0.62, 0.42], [-2.28, 0.62, 0.42], 0.03, "#D9CDB4"); b.beam([-2.72, 0.35, 0.42], [-2.28, 0.72, 0.42], 0.03, "#D9CDB4"); }
    if (R.wantsExpert(S) && m !== "night" && m !== "rest" && !S.end) { any = true; sign(b, sh, 1.75, 0.2, EXPERT.sign, "#FFF8E1", "#5D4037"); }
    if (S.end === "sells") { any = true; sign(b, sh, 1.75, 0.2, SELL.sign, "#FFFFFF", "#B71C1C"); b.box(0.7, 0.46, 0.24, "#6D4C41", -2.1, 0.24, 0.35); b.box(0.72, 0.05, 0.26, "#4E342E", -2.1, 0.3, 0.35); b.box(0.2, 0.05, 0.05, "#D4AF37", -2.1, 0.5, 0.35); b.box(0.5, 0.34, 0.2, "#7A5A8A", -2.9, 0.18, 0.4); }
    if (S.end === "likes") { any = true; sign(b, sh, 1.75, 0.2, LIKES.sign, "#FCE4EC", "#AD1457"); for (const s of [-1.05, 1.05]) { b.cyl(0.05, 0.05, 0.95, "#C9A646", s, 0.48, 0.5); b.ball(0.075, "#C9A646", s, 0.98, 0.5); b.beam([s, 0.8, 0.5], [s * 2.3, 0.8, 0.5], 0.05, "#B71C1C"); b.cyl(0.05, 0.05, 0.95, "#C9A646", s * 2.3, 0.48, 0.5); } }
    if (!any && !b.parts.solid.length) { drop(); return; } g.add(b.build("OneInchStuff", { shadow: true })); if (sh.q.length) g.add(sh.mesh(0.2)); ctx.scene.add(g);
    if (V.sheet.q.length && ctx.town.addCollider) { const q = at(r, 1.75, 0.2); V.cols.push(ctx.town.addCollider({ x: q.x, z: q.z, r: 0.5, kind: "prop" })); }
}
function drop() { for (const c of V.cols) if (c) c.off = true; V.cols.length = 0; if (V.sheet) { V.sheet.dispose(); V.sheet = null; } if (V.g) { V.g.removeFromParent(); V.g.traverse(o => { if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose(); }); V.g = null; } }
function off(k) { if (V[k]) { V[k].p.obj.removeFromParent(); V[k] = null; } }
function person(k, W, r, P, h) { if (V[k]) return; if (!models[W.key]) { ensureModels([W.key]).catch(() => 0); return; } const p = spawnPerson(W.key, { colors: W.look }), q = at(r, P.x, P.z); p.obj.position.set(q.x, 0.03, q.z); p.obj.rotation.y = h; p.obj.name = "OneInch_" + k; ctx.scene.add(p.obj); V[k] = { p, x: q.x, z: q.z, W, h };
    if (k === "ten") { const b = new Bag(); b.torus(0.19, 0.075, "#C65B5B", 0, 1.32, 0.02, { rx: Math.PI / 2 }, TAU, 16); b.box(0.13, 0.42, 0.05, "#C65B5B", 0.1, 1.08, 0.2); b.cyl(0.3, 0.42, 0.62, "#8E6BA8", 0, 0.98, 0, { m: "solid" }, 14); p.obj.add(b.build("Blanket", { shadow: true })); }
    if (k === "him") { const b = new Bag(); b.box(0.1, 0.1, 0.06, "#C62828", 0, 0, 0); b.box(0.02, 0.42, 0.04, "#F2C94C", 0, -0.24, 0.02); const t = b.build("Tape"), a = p.limbs && p.limbs.Arm_R; t.position.set(0, -0.47, 0.05); if (a && S.moves) a.add(t); } }
LIVE.push(() => {
    const r = rec(); if (!r || !r.ap || (S.end && !his())) { clear(); return; } const me = herPos(), d = V.dist = me ? Math.hypot(me.x - r.ap.x, me.z - r.ap.z) : 1e9; if (d > 60) { clear(); return; }
    const k = [Math.round(r.ap.x), mood(), R.wantsExpert(S), S.end].join("|"); if (k !== V.key) { V.key = k; off("him"); build(r); } const day = !night() && !rest(); if (day) { person("him", GRUB, r, HIM, face(r) + 0.5); person("ten", TENANT, r, V.ten ? TENS : tens(r), face(r) - 0.7); } else { off("him"); off("ten"); } if (day && !S.met && d < 16) { S.met = 1; saveSoon(); pin(r); } if (S.met) pin(r);
});
function clear() { drop(); off("him"); off("ten"); V.key = ""; V.dist = 1e9; }
function pin(r) { if (V.pin === S.id + S.end) return; try { const l = ctx.town.plan.local(r.ap.x, r.ap.z, {}); ctx.pins.add({ id: "midwood:grubman", town: "midwood", local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon: "📏", name: S.end === "likes" ? "The House That Moves" : "Mr. Grubman's house", get sub() { return S.end === "sells" ? "for sale. restless" : S.end === "likes" ? "come in. sit. wait" : "everything is exactly where he put it"; }, hidden: () => !live() || !S.met || (S.end && !his()) }); V.pin = S.id + S.end; } catch (e) { V.pin = S.id + S.end; } }
on("town:leave", clear); on("title", clear);
hook("prerender", dt => {
    if (!V.him && !V.ten) return; dt = Math.min(0.1, dt || 0.016); const me = herPos();
    for (const k of ["him", "ten"]) { const c = V[k]; if (!c) continue; const d = me ? Math.hypot(me.x - c.x, me.z - c.z) : 99; if (d < 5 || V.busy === k) { if (me) c.p.face(me.x, me.z, dt, 4); } else c.p.obj.rotation.y += Math.atan2(Math.sin(c.h - c.p.obj.rotation.y), Math.cos(c.h - c.p.obj.rotation.y)) * Math.min(1, dt * 3); if (!c.p.acting && !V.busy && Math.random() < dt * 0.25) c.p.act(k === "ten" ? "sigh" : S.end === "likes" ? "clap" : S.end === "sells" ? "look" : S.moves ? pick(["place", "look", "shrug"]) : "look"); c.p.update(dt, { talk: V.busy === k && ctx.dialogOpen });
        if (!V.busy && !ctx.dialogOpen && d < 7 && !c.said) { c.said = 1; const t = k === "ten" ? (S.end ? null : S.heard ? null : TEN.hail) : S.end === "sells" ? SELL.hi[0] : S.end === "likes" ? next("lk", LIKES.hi) : S.end === "wise" ? WISE.hi[0] : S.moves ? next("d_" + mood(), DAY[mood()] || DAY.odd) : null; if (t) ctx.foot.say(c.p.obj, t, Math.max(3.2, t.length / 16)); } }
});
const O = c => ({ emoji: c.W.emoji, color: c.W.color, person: c.p }), tell = (c, t) => say(c.W.name, t, O(c)), ask = (c, q, a) => choose(c.W.name, q, a, O(c));
/** 📏 */
export async function talkHim() {
    const c = V.him; if (V.busy || !c) return; V.busy = "him"; try { ctx.foot.clearSay(c.p.obj); } catch (e) { /* */ }
    try {
        { const w = ctx.weave && ctx.weave.aside ? ctx.weave.aside("grubman") : ""; if (w) await tell(c, w); }
        if (S.end === "sells") return void await sell(c); if (S.end === "likes") { await tell(c, next("likes", LIKES.hi)); if (!S.said.gift) { S.said.gift = 1; const i = await ask(c, "Well? Sit or stand?", [LIKES.ask, "‹ I'll wait outside"]); if (i === 0) await tell(c, LIKES.no); await tell(c, LIKES.gift); try { ctx.perks && ctx.perks.give("charm", { from: "Mr. Grubman's tape" }); } catch (e) { /* */ } did("gift", {}); } return; }
        if (S.end === "wise") return void await wise(c); const m = mood(), L = DAY[m] || DAY.odd; await tell(c, next("t_" + m, L));
        const M = DAY.menu, r = rec(), rows = [[M.ask, async () => tell(c, next("t_" + m, L))]]; if (R.wantsExpert(S)) rows.push([M.expert, () => expert(c)]); rows.push([M.bye, null]); const i = await ask(c, S.moves ? "What are you looking at my floor for?" : "Everything's where I put it. You I didn't put.", rows.map(q => q[0])); if (i >= 0 && rows[i][1]) await rows[i][1](); void r;
    } catch (e) { console.error("[oneinch] talk", e); } finally { V.busy = false; V.key = ""; }
}
export async function expert(c) {
    for (const l of EXPERT.hi) await tell(c, l); c.p.act("place"); const i = await ask(c, EXPERT.ask, EXPERT.menu); if (i < 0) return; const n = R.expert(S, i); if (n) { wallet.add(n); saveSoon(); await tell(c, EXPERT.re[i]); H.toast(`+${n} 💰`, "gold"); await tell(c, EXPERT.fee); did("expert", { how: i }); if (S.end) did("end", { how: S.end }); }
}
export async function sell(c) {
    const r = rec(); if (!r) return; const worth = ctx.realestate.valueOf(r) || r.price, n = R.price(worth); for (const l of SELL.hi) await tell(c, l);
    const i = await ask(c, `${fmt(n)}. The realtor said ${fmt(worth)}. The realtor didn't have to SLEEP there.`, [fill(DAY.menu.buy, { n: fmt(n) }), DAY.menu.bye]); if (i !== 0) return; if (wallet.coins < n) return void await tell(c, fill(SELL.poor, { have: fmt(wallet.coins) })); if (!wallet.spend(n)) return;
    S.end = "bought"; r.family = false; let ok = false; try { ok = await ctx.realestate.adopt(S.id, { paid: n, worth, good: 1 }); } catch (e) { console.error("[oneinch] deed", e); } if (!ok) { S.end = "sells"; wallet.add(n); saveSoon(); return void await tell(c, "The office says not today. Come back. Don't let it go anywhere."); }
    S.paid = n; H.toast(`−${fmt(n)} 💰`, "red"); [523, 659, 784].forEach((f, k) => tone(f, 0.16, "triangle", 0.09, 0, k * 0.12)); did("bought", { id: S.id, n, worth, address: r.address, street: r.street }); for (const l of SELL.bye) await tell(c, l); herSay(HER.bought, 4); try { ctx.homes.refresh(); } catch (e) { /* */ }
}
async function wise(c) {
    if (S.truce) return void await tell(c, WISE.end); await tell(c, WISE.hi[0]); await tell(c, WISE.hi[1]); const i = await ask(c, WISE.ask, WISE.menu.map(t => fill(t, { n: DEAL.truce })));
    if (i === 0) { if (!spend(DEAL.truce)) return void await tell(c, fill(WISE.poor, { have: fmt(wallet.coins) })); S.truce = 1; S.hers = 0; did("truce", {}); for (const l of WISE.truce) await tell(c, l); } else if (i === 1) { S.hers++; saveSoon(); await tell(c, WISE.on[S.hers % 2]); }
}
export async function talkTen() {
    const c = V.ten; if (V.busy || !c) return; V.busy = "ten"; try { ctx.foot.clearSay(c.p.obj); } catch (e) { /* */ }
    try { if (S.end) { const L = TEN.after[S.end] || TEN.after.sells; return void await tell(c, next("ten", L)); } if (!S.heard) { S.heard = 1; for (const l of TEN.first) await tell(c, l); for (const l of TEN.why) await tell(c, l); did("heard", {}); } for (let k = 0; k < 5; k++) { const i = await ask(c, next("tq", TEN.why), TEN.menu); if (i !== 0 && i !== 1) return; await tell(c, TEN.idea[i]); } } catch (e) { console.error("[oneinch] talk", e); } finally { V.busy = false; }
}
const near = k => { const p = herPos(), c = V[k]; return p && c && !V.busy && !ctx.dialogOpen && Math.hypot(p.x - c.x, p.z - c.z) < 1.9 ? c : null; };
on("boot", () => { if (!ctx.foot || !ctx.foot.addSpot) return; ctx.foot.addSpot({ r: 1.9, first: true, short: "TALK", pos: () => near("him"), label: () => "💬 MR. GRUBMAN", act: () => { talkHim(); } }); ctx.foot.addSpot({ r: 1.9, first: true, short: "TALK", pos: () => near("ten"), label: () => (S.heard ? "💬 MRS. SHPITZ" : "💬 THE WOMAN IN THE BLANKET"), act: () => { talkTen(); } }); }); void F;
