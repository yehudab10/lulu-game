// features/jewels/crooked.js — THE CROOKED SIDE: the stone in HER piece that turns out to be glass (once: whose fault is a scene, and it ends well for whoever is kind to Dovi) · a man on the corner with a coat full of
// watches (mostly glass; what isn't is somebody's) · her glass sold to Karatnik as real · his case with a bad lock (red light, green light, while he polishes). The law, the record and the cop outside are the other
// features' own (ctx.rob, ctx.law, Velvel): no crime system here. Sums: rules.js; every one loses in the long run.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { choose, say as street } from "../../core/dialog.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { pick } from "../interiors/engine.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { COURT } from "../robbery/data.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bell, isShut, hourNow } from "../wallst/clock.js";
import { say, HOOKS } from "./shop.js";
import { solid } from "./mirror.js";
import { LOCK } from "./shop-set.js";
import { S, on as live, has, here, worn, wear, owned, give, lose, putOn } from "./store.js";
import { PIECES, GOODS, pieceOf, placeOf, WHO, FACE } from "./data.js";
import { LOOK, DAY } from "./business.js";
import { shapeOf, stuff } from "./show.js";
import { loadPieces } from "./worn.js";
import { CROOK as C } from "./lines.js";
import * as R from "./rules.js";
export const force = { pass: null, drops: null, good: null, story: null, real: null, wrong: null, roll: null };
const fmt = n => Math.round(n).toLocaleString("en-US"), P = id => pieceOf(id), CHARGE = "THEFT FROM A JEWELER", face = q => ({ ...FACE[q] }), rob = () => ctx.rob && ctx.rob.debug, patience = n => { S.ban = (S.days | 0) + n; saveSoon(); };
if (!COURT.some(c => c.key === CHARGE)) COURT.push({ key: CHARGE, weight: 3, fine: R.N.lift.fine, cop: ["Out of the CASE, your honor. The jeweler heard the glass think.", "She was in the box between the two doors, your honor. She waved."], lulu: ["I was TRYING IT ON! With my SLEEVE!", "There's a sign that says DOVI doesn't touch! It doesn't say LULU!"], arg: "my client was admiring the display, your honor, and the display came with her.", prosecutor: ["Exhibit A: a very clean glass box. The defendant stood in it for eleven minutes.", "The victim sighed, your honor. The stenographer needed a second page."], judge: ["Between two doors. The court has always wanted to see that. Proceed.", "*looks at Mr. Karatnik's photo of his father* …The father is disappointed. So is the court. Proceed."] });

/** her computer remembers what she got away with (features/computer › the small door to the raid; not there → nothing) */
const note = (what, weight) => { try { const E = ctx.computer && ctx.computer.evidence; if (E && E.add) E.add({ what, weight, by: "jewels", fed: false }); } catch (e) { /* no computer yet */ } };
on("law:verdict", e => { try { const E = ctx.computer && ctx.computer.evidence; if (E && E.answered && e && e.verdict !== "dismissed" && (e.charges || []).some(c => String(c).includes(CHARGE))) E.answered("jewels"); } catch (x) { /* */ } });
/** what Mr. Karatnik still remembers of her glass (it fades: rules.js) · his drops are in today: Dovi says so when she comes in */
const lateNow = () => R.fades(S.late, (S.days | 0) - (S.lateDay | 0)), dropsToday = () => (force.drops != null ? force.drops : R.dropsDay(S.days | 0));
HOOKS.push(rt => { const l = lateNow() >= R.N.pass.laughs ? ["k", C.fake.again] : dropsToday() ? ["d", C.fake.dovi] : null; if (!l || S.eyes === S.days) return; rt.wait(4.5).then(async () => { for (let i = 0; i < 12 && !rt.disposed && (rt.mode || rt.busy || ctx.dialogOpen || rt.data.gate.in < 0.9); i++) await rt.wait(1); if (rt.disposed || rt.mode || rt.busy || ctx.dialogOpen) return; S.eyes = S.days; saveSoon(); rt.bubble(pick(l[1]), rt.byId[l[0]].p.obj, 4, { hold: true }); emit("jewels:eyes", { who: l[0] }); }); });
// ── the stone that turns out to be glass ──
LOOK.push(async (rt, id, what) => {
    const o = S.own[id], p = P(id), k = rt.byId.k, d = rt.byId.d; if (!o) return "stop";
    // a piece out of HIS case, put in HIS hand
    if (o.his) { k.p.act("panic"); sfx.womp(); await say(rt, C.rob.his[1]); lose(id, "his"); patience(R.N.lift.ban); await caught(rt); return "stop"; }
    if (o.fake && o.known !== "glass") {
        if (what === "sell") {
            // what she can see for herself before it's in his hand: his eyes today, the glass, and whether he's still talking about the last one
            const late = lateNow(), drops = dropsToday(), i = await rt.choose("Lulu", `${pick(late >= R.N.pass.laughs ? C.fake.still : drops ? C.fake.drops : C.fake.sharp)}${o.good != null ? " " + pick(o.good ? C.fake.good : C.fake.bad) : ""}`, ["Put it in his hand", "‹ Not today"], { emoji: "💭" }); if (i !== 0 || rt.disposed) return "stop";
            const sees = force.pass != null ? !force.pass : Math.random() < R.seesP({ good: !!o.good, drops, late }), n = R.noPapers(p.price); S.late = late + (sees ? R.N.pass.caught : 1); S.lateDay = S.days; saveSoon();
            if (!sees) { note("Glass sold to a jeweler as a diamond", 2); await say(rt, pick(C.fake.fooled).replace("{n}", fmt(n))); lose(id, "passed"); wallet.add(n); sfx.coin(); emit("jewels:passed", { id, n }); return "stop"; }
            if (late >= R.N.pass.laughs) { k.p.act("facepalm"); await say(rt, pick(C.fake.caught)); const f = Math.min(Math.floor(wallet.coins), R.passFine(p.price)); if (f > 0) wallet.spend(f); lose(id, "taken"); patience(2); sfx.womp(); await rt.say("", C.fake.fine.replace("{n}", fmt(f)), { emoji: "🧾" }); emit("jewels:caught", { id, f }); return "stop"; }
        }
        o.known = "glass"; saveSoon(); tone(1900, 0.2, "sine", 0.05, 500); await say(rt, pick(C.fake.find)); return what === "sell" ? null : "stop";
    }
    if (o.known === "glass" || o.hot || !(o.paid > 0) || S.story || (force.story == null ? !(p.price >= 5000 && S.days >= 2) : !force.story)) return null;
    // hers, bought here, paid for: glass. He sold it; so who?
    S.story = 1; saveSoon(); sfx.womp(); k.p.act("flinch"); await say(rt, pick(C.glass.find)); if (rt.disposed) return "stop"; const i = await rt.choose(WHO.k, "…", C.glass.say, { ...face("k"), person: k }); if (rt.disposed) return "stop";
    if (i === 2) { S.quiet = id; S.quietDay = S.days; o.known = "glass"; o.fake = 1; saveSoon(); await say(rt, pick(C.glass.quiet)); return "stop"; }
    if (i === 0) await say(rt, pick(C.glass.blame)); d.p.act("panic"); k.p.face(d.p.obj.position.x, d.p.obj.position.z, 1, 9); await say(rt, pick(C.glass.dovi), "d"); if (rt.disposed) return "stop"; const j = await rt.choose(WHO.d, "*mouths: PLEASE*", ["Say it was your fault", "Say nothing"], { ...face("d"), person: d }); if (rt.disposed) return "stop";
    if (j === 0) { await rt.say("Lulu", pick(C.glass.cover), { emoji: "💁‍♀️", person: null }); S.dovi = 1; saveSoon(); await say(rt, C.glass.thanks, "d"); emit("jewels:dovi", { owes: true }); } else { await say(rt, pick(C.glass.after)); delete o.loose; S.freeEng = 1; } sfx.clink(); o.known = "real"; saveSoon(); rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z + 0.6 }, ["#FFFFFF", "#BFE8FF"], 18, 1.2, 0.025); return "stop";
});
// she kept quiet: Dovi can't sleep
HOOKS.push(rt => { const id = S.quiet; if (!id || (S.quietDay | 0) >= S.days) return; if (!has(id)) { S.quiet = null; return; } rt.wait(6).then(() => { if (rt.disposed || rt.mode || !has(id)) return; const o = S.own[id]; delete o.fake; o.known = "real"; S.quiet = null; saveSoon(); rt.bubble("*whispers* It was in my LUNCH. I couldn't sleep. The real one's in your bag.", rt.byId.d.p.obj, 4, { hold: true }); sfx.clink(); emit("jewels:dovi", { back: id }); }); });

// ── a piece of HIS, on her, in HIS shop ──
HOOKS.push(rt => { const id = Object.values(worn()).find(i => S.own[i].his); if (!id) return; rt.wait(5.5).then(async () => { for (let i = 0; i < 20 && !rt.disposed && (rt.mode || rt.busy || rt.data.gate.in < 0.9); i++) await rt.wait(1); if (rt.disposed || !worn()[placeOf(id)]) return; rt.byId.k.p.act("panic"); sfx.womp(); await say(rt, pick(C.rob.his)); lose(id, "his"); patience(R.N.lift.ban); await caught(rt); }); });

// ── the man with the coat: a few steps from Karatnik's window, all day, every day but one ──
const MAN = { p: null, at: null, flaps: null, open: 0, want: 0, gone: 0, root: null, made: false }, HOURS = [10, 18];
const stock = () => { const l = GOODS.filter(i => !has(i)), d = S.days | 0, out = []; for (let k = 0; k < l.length && out.length < 3; k++) out.push(l[(d * 3 + k * 4) % l.length]); return out.filter((x, i) => out.indexOf(x) === i); };
const asks = id => R.asksFor(id, P(id).price, S.days | 0), good = id => (force.good != null ? force.good : R.goodGlass(id, S.days | 0));
const out = () => live() && !isShut() && hourNow() >= HOURS[0] && hourNow() < HOURS[1] && ctx.time > MAN.gone;
on("wallst:street", async e => {
    if (!e || !e.built) { if (MAN.p) MAN.p.obj.removeFromParent(); for (const x of MAN.own || []) x.dispose(); MAN.p = MAN.at = MAN.flaps = MAN.root = null; return; } try {
        if (!live()) return; const L = ctx.manhattan.plots().find(p => p.id === "regulator"), root = ctx.manhattan.root(); if (!L || !root) return; MAN.root = root; if (!models.npcMan) await ensureModels(["npcMan"]); const M = await loadPieces(); if (MAN.root !== root || MAN.p) return;
        const [fx, fz] = { e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1] }[L.facing], ux = -fz, uz = fx, cx = fx ? (fx > 0 ? L.x1 : L.x0) : (L.x0 + L.x1) / 2, cz = fz ? (fz > 0 ? L.z1 : L.z0) : (L.z0 + L.z1) / 2, u = 19.4, f = 1.0, p = spawnPerson("npcMan", { colors: { Top: "#5b4a3a", Bottom: "#2b2622", Hair: "#2a2320" } }); p.obj.position.set(cx + ux * u + fx * f, 0, cz + uz * u + fz * f); p.obj.rotation.y = Math.atan2(fx, fz); p.obj.name = "CoatMan"; root.add(p.obj);
        // his coat: two flaps on hinges, the goods pinned inside
        const own = MAN.own = [], cloth = new THREE.MeshStandardMaterial({ color: "#4d3d2f", roughness: 0.95, side: THREE.DoubleSide }), lining = new THREE.MeshStandardMaterial({ color: "#7c2f45", roughness: 0.9 }); own.push(cloth, lining); { const back = new THREE.CylinderGeometry(0.235, 0.33, 0.95, 18, 1, true, Math.PI * 0.5, Math.PI), col = new THREE.TorusGeometry(0.115, 0.045, 7, 16, Math.PI * 1.5), sh = new THREE.CylinderGeometry(0.12, 0.236, 0.09, 18, 1, true); own.push(back, col, sh); const a = new THREE.Mesh(back, cloth), b = new THREE.Mesh(col, cloth), c2 = new THREE.Mesh(sh, cloth); a.position.set(0, 0.82, 0); b.position.set(0, 1.34, -0.01); b.rotation.set(-Math.PI / 2, 0, Math.PI * 0.75); c2.position.set(0, 1.315, 0); p.obj.add(a, b, c2); } MAN.flaps = [1, -1].map(s => { const h = new THREE.Group(); h.position.set(s * 0.262, 0.84, 0.0); const o = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.34, 0.93, 9, 1, true, s > 0 ? 0 : -Math.PI * 0.5, Math.PI * 0.5), cloth), i = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.33, 0.90, 9, 1, true, s > 0 ? 0 : -Math.PI * 0.5, Math.PI * 0.5), lining); own.push(o.geometry, i.geometry); o.position.set(-s * 0.262, 0, 0); i.position.set(-s * 0.262, 0, 0); lining.side = THREE.DoubleSide; h.add(o, i); const js = [], m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI); [["w1", "r2", "e4"], ["w3", "b2", "w2"]][s > 0 ? 0 : 1].forEach((id, k) => { const J = shapeOf(M, id, 1), z = 0.15 / Math.max(J.bare.y, J.bare.x); js.push(J.jewel.clone().applyMatrix4(m.compose(new THREE.Vector3(-s * 0.105, 0.26 - k * 0.25, 0.185 - J.bare.z * z * 0.2 + k * 0.022), q.setFromAxisAngle(UP, Math.PI + s * 0.62), new THREE.Vector3(z, z, z * 0.45)))); }); const g = new THREE.Mesh(mergeGeometries(js, false), stuff()); for (const x of js) x.dispose(); own.push(g.geometry); g.visible = false; h.add(g); h.userData = { s, g }; p.obj.add(h); return h; });
        MAN.p = p; MAN.at = { x: p.obj.position.x + fx * 1.15, z: p.obj.position.z + fz * 1.15 };
    } catch (err) { console.error("[jewels] the coat", err); }
});
hook("hud", dt => { const M = MAN; if (!M.p) return; const c = ctx.camera && ctx.camera.position, w = ctx.manhattan.toWorld(M.p.obj.position.x, M.p.obj.position.z), d = c ? Math.hypot(c.x - w.x, c.z - w.z) : 0, v = out() && d < 90; M.p.obj.visible = v; if (!v) return; const me = ctx.foot && ctx.foot.active && ctx.foot.pos, near = me && Math.hypot(me.x - w.x, me.z - w.z) < 4.2; M.open += ((M.want || (near ? 0.35 : 0)) - M.open) * Math.min(1, dt * 7); for (const h of M.flaps) { h.rotation.y = h.userData.s * M.open * 1.9; h.userData.g.visible = M.open > 0.15; } M.p.update(dt, { talk: !!M.want }); if (near && !M.said && !ctx.dialogOpen && ctx.foot.say) { M.said = ctx.time + 60; ctx.foot.say(M.p.obj, pick(C.coat.hi), 3); } if (M.said && ctx.time > M.said) M.said = 0; });
const UP = new THREE.Vector3(0, 1, 0);
// (while it's open the lens stands beside her, on the lining: what he has is the picture)
const _to = new THREE.Vector3(), _at = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(); let shot = 0;
hook("prerender", (dt, cam) => { if (!MAN.p || (!MAN.want && shot < 0.01) || !cam) { if (shot && ctx.foot && ctx.foot.obj) ctx.foot.obj.visible = true; shot = 0; return; } shot += ((MAN.want ? 1 : 0) - shot) * Math.min(1, (dt || 0.016) * 5); const o = MAN.p.obj, r = o.rotation.y, w = ctx.manhattan.toWorld(o.position.x, o.position.z), fx = Math.sin(r), fz = Math.cos(r), port = innerHeight > innerWidth, d = port ? 2.1 : 1.75; _to.set(w.x + fx * d - fz * 0.62, 1.5, w.z + fz * d + fx * 0.62); _at.set(w.x, port ? 0.62 : 0.66, w.z); _m.lookAt(_to, _at, cam.up); _q.setFromRotationMatrix(_m); const k = shot * shot * (3 - 2 * shot); cam.position.lerp(_to, k); cam.quaternion.slerp(_q, k); cam.updateMatrixWorld(); if (ctx.foot && ctx.foot.obj) ctx.foot.obj.visible = shot < 0.5; }, -50);
const names = l => l.map(id => P(id).name).join(" and ");
async function coat() {
    const M = MAN, l = stock(), o = { emoji: "🕶️", color: "#5b4a3a", person: MAN.p }; M.want = 1; noise(0.35, 0.08, 500); try {
        if (!l.length) return void await street(C.coat.who, "You bought me OUT. I have a coat now. Just a coat. It's cold in here.", o);
        const i = await choose(C.coat.who, pick(C.coat.hi), [...l.map(id => `${P(id).name} · ${asks(id)} 💰`), "Hold them to the light", "‹ I'm just walking"], o); let k = i; if (i === l.length) { await street(C.coat.who, pick(C.coat.real), o); sfx.clink(); const g = l.filter(good), b = l.filter(x => !good(x)); await street("Lulu", [g.length ? `${names(g)}: ${pick(C.coat.dances)}` : pick(C.coat.none), g.length && b.length ? `${names(b)}: ${pick(C.coat.bubble)}` : ""].filter(Boolean).join(" "), { emoji: "💁‍♀️" }); emit("jewels:light", { good: g }); k = await choose(C.coat.who, "So? Which one loves you?", [...l.map(id => `${P(id).name} · ${asks(id)} 💰`), "‹ None of them"], o); } const id = l[k]; if (!id) return void await street(C.coat.who, pick(C.coat.no), o); const n = asks(id); if (!canPay(n, "jewels") || !buyExtra("jewels", "coat:" + id, n).ok) return void await street(C.coat.who, pick(C.coat.poor), o);
        const real = force.real != null ? force.real : Math.random() < R.N.coat.real; give(id, 0, real ? { hot: 1, got: S.days | 0 } : { fake: 1, good: good(id) ? 1 : 0 }); putOn(id, "coat"); sfx.coin(); emit("jewels:coat", { id, n, real }); await street(C.coat.who, pick(C.coat.buy), o); M.want = 0; M.gone = ctx.time + 90; if (ctx.foot.say) ctx.foot.say(ctx.foot.obj, pick(C.coat.lulu), 2.6);
    } finally { M.want = 0; if (ctx.foot && ctx.foot.obj) ctx.foot.obj.visible = true; }
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.3, short: "LOOK", pos: () => { if (!MAN.at || !MAN.p || !out() || !ctx.manhattan.in()) return null; const p = ctx.manhattan.toWorld(MAN.at.x, MAN.at.z); return { x: p.x, z: p.z }; }, label: () => "Look inside the man's coat", act: () => coat().catch(e => console.error("[jewels] coat", e)) });
    // somebody's: seized when she's booked · Velvel takes it
    if (ctx.underworld && ctx.underworld.velvelRow) {
        const aged = p => (S.days | 0) - (S.own[p.id].got | 0), n = p => R.hotFor(p.price, aged(p)), l = () => owned().filter(p => S.own[p.id].hot && !S.own[p.id].at).sort((a, b) => n(b) - n(a));
        ctx.underworld.velvelRow(MAN.row = { id: "jewels", label: () => (live() && l().length ? `💎 ${l()[0].name} · he gives ${fmt(n(l()[0]))}` : null), act: async D => { const p = l()[0]; if (!p) return; const c = n(p); if (aged(p) < R.N.hot.cool && await D.choose(pick(C.rob.warm), ["I'll wait", `Sell it now · ${fmt(c)} 💰`], "velvel") !== 1) return; lose(p.id, "fenced"); wallet.add(c); sfx.coin(); emit("jewels:fenced", { id: p.id, n: c }); await D.say("velvel", pick(C.rob.velvel)); } });
    } });
on("law:booked", () => { const l = owned().filter(p => S.own[p.id].hot); if (!l.length) return; for (const p of l) lose(p.id, "seized"); setTimeout(() => { try { if (ctx.foot && ctx.foot.obj && ctx.foot.say) ctx.foot.say(ctx.foot.obj, pick(C.hot), 3); } catch (e) { /* */ } }, 6000); });

// ── his case, the bad lock: slide the glass while he looks down ──
const CASE = { x: 3.85, z: -0.55 }; const loot = () => PIECES.filter(p => p.price <= R.N.lift.of && p.price >= 900 && !has(p.id));
async function caught(rt) {
    const k = rt.byId.k, G = rt.data.gate; rt.lock = true; k.p.act("point"); rt.lulu.act("flinch"); await rt.walkTo(0, LOCK.z1 + 0.6, 4); await rt.walkTo(0, -3.35, 3); if (rt.disposed) return; G.want = 0; G.been = false; G.asked = true; G.col.on = true; sfx.deny(); rt.lulu.obj.rotation.y = 0; rt.faceTo = { x: 0, z: 3 }; await rt.wait(1.4); if (rt.disposed) return; rt.bubble(pick(C.rob.box), rt.lulu.obj, 3.4); await rt.wait(3.6); if (rt.disposed) return; rt.lulu.act("wave"); rt.bubble(C.rob.wave, rt.lulu.obj, 2.4); await rt.wait(2.6); if (rt.disposed) return;
    const Q = rob(); if (Q) { Q.record({ place: KEY, way: "till", take: 0, seen: true, charge: CHARGE, till: true, witnesses: [] }); Q.copOutside([CHARGE]); } patience(R.N.lift.ban); emit("jewels:case", { caught: true }); await rt.leave();
}
const KEY = "karatnik@manhattan";
/** she stands there and only looks: when he polishes, when he looks up (robbery's own "she looked it over": careful.js). Her own words say how it looks */
async function study(rt) {
    const Q = rob(), k = rt.byId.k, A = Q && Q.careful; await rt.walkTo(CASE.x - 0.1, CASE.z, 3); if (rt.disposed) return; rt.lulu.obj.rotation.y = Math.PI / 2; rt.bubble(pick(C.rob.study), rt.lulu.obj, 3); await rt.wait(1.6); if (rt.disposed) return; rt.bubble(pick(C.rob.down), k.p.obj, 1.4); await rt.wait(2.2); if (rt.disposed) return; rt.bubble(pick(C.rob.up), k.p.obj, 1.2); await rt.wait(1.8); if (rt.disposed) return; if (A) { A.caseDone(KEY); rt.bubble(A.oddsLine(Q.riskNow(R.N.lift.risk, KEY, 0)), rt.lulu.obj, 3.4); } emit("jewels:studied", {});
}
async function lift(rt) {
    const Q = rob(), k = rt.byId.k, d = rt.byId.d, l = loot(); if ((S.lock | 0) > S.days || !l.length) return rt.say("", "A new lock. A big one. With a bell on it. And a note: DOVI, THIS MEANS YOU.", { emoji: "🔔" }); await rt.say("Lulu", pick(C.rob.think), { emoji: "💭" }); const owes = S.dovi === 1, o = [...(owes ? C.rob.opts.slice(0, 2) : [C.rob.opts[0]]), C.rob.look, C.rob.opts[2]], i = await rt.choose("Lulu", C.rob.ask, o, { emoji: "💭" }); if (i < 0 || i === o.length - 1 || rt.disposed) return; if (i === o.length - 2) return study(rt); const p = l[Math.floor(Math.random() * l.length)], easy = owes && i === 1; if (easy) { S.dovi = 2; saveSoon(); rt.bubble(pick(C.rob.dovi), d.p.obj, 3); }
    await rt.walkTo(CASE.x - 0.1, CASE.z, 3); if (rt.disposed) return; let n = 0, down = true, t = 1.8, tell = 0, bust = false, w = 0, x = 0; const cam = rt.set.camera, fov0 = cam.fov, to = new THREE.Vector3(), look = new THREE.Vector3(), glass = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.03, 1.3, 0.72)), rt.own(new THREE.MeshStandardMaterial({ color: "#cfeee6", transparent: true, opacity: 0.45, roughness: 0.1, emissive: "#7fd0c0", emissiveIntensity: 0.15 }))); glass.position.set(4.46, 1.6, CASE.z + 0.36); rt.add(glass); const NEED = 4, alert = Q ? Q.riskNow(R.N.lift.risk, KEY, 0) : 0.15; if (Q && Q.S.cased) delete Q.S.cased[KEY]; rt.faceTo = { x: 5, z: CASE.z };
    await rt.runMode({ tap: true, up: "LEAVE IT", prompt: () => (down ? `Slide the glass (${n} of ${NEED})` : "Wait. He's looking."), start() { solid(rt); rt.bubble(C.rob.how, rt.lulu.obj, 3); rt.camFn = (r, dt, snap) => { const q = snap ? 1 : 1 - Math.exp(-dt * 4), port = innerHeight > innerWidth; to.set(port ? 3.55 : 4.05, 1.86, port ? -3.6 : -2.75); look.set(port ? 2.95 : 2.75, port ? 1.05 : 1.22, 1.6); cam.position.lerp(to, q); r.camLook.lerp(look, q); cam.lookAt(r.camLook); cam.fov += ((port ? 50 : 40) - cam.fov) * q; cam.updateProjectionMatrix(); return true; }; k.pose = { walk: 1.3 }; }, update(r, dt, I) {
        t -= dt; w = Math.max(0, w - dt); { const px = k.p.obj.position; if (px.x < 1.95) { px.x += dt * 1.9; k.p.obj.rotation.y = Math.PI / 2; t = 1.6; } else if (k.pose.walk) k.pose = {}; } if (down) { k.p.obj.rotation.y += (-Math.PI * 0.62 - k.p.obj.rotation.y) * Math.min(1, dt * 6); if (t < 0.45 && !tell) { tell = 1; r.bubble(pick(C.rob.up), k.p.obj, 1.1); tone(620, 0.06, "sine", 0.05); } if (t <= 0) { down = false; tell = 0; t = (easy ? 0.6 : 0.9) + Math.random() * 0.9; k.p.lookAt(r.lulu.obj.position.x, r.lulu.obj.position.z, 2); } } else { k.p.face(r.lulu.obj.position.x, r.lulu.obj.position.z, dt, 9); if (t <= 0) { down = true; t = (easy ? 2.2 : 1.3) + Math.random() * (easy ? 1.6 : 1.3) - Math.min(0.5, alert * 0.6); r.bubble(pick(C.rob.down), k.p.obj, 1.2); } }
        if ((I.interact || I.confirm) && w <= 0) { w = 0.32; if (!down) { bust = true; return true; } n++; noise(0.18, 0.05, 1500 + n * 200); r.lulu.act("reach", 0.5); } if (I.back) { n = -1; return true; } x += (Math.max(0, n) / NEED * 0.62 - x) * Math.min(1, dt * 8); glass.position.z = CASE.z + 0.36 - x; return n >= NEED; }, stop() { rt.camFn = null; rt.faceTo = null; cam.fov = fov0; cam.updateProjectionMatrix(); k.pose = {}; glass.removeFromParent(); } });
    if (rt.disposed || n < 0) return; const wrong = bust || (force.wrong != null ? force.wrong : Math.random() < alert * (easy ? 0.4 : 1)); if (wrong) { sfx.womp(); await say(rt, pick(C.rob.caught)); return caught(rt); }
    rt.lulu.act("pocket"); sfx.clink(); note("A piece out of a jeweler's locked case", 2); give(p.id, 0, { hot: 1, his: 1, got: S.days | 0 }); S.lock = S.days + R.N.lift.days; saveSoon(); if (Q) Q.record({ place: KEY, way: "sneak", take: 0, seen: false, till: true, witnesses: [] }); emit("jewels:case", { id: p.id }); emit("stat", { id: "jewelsLifted", n: 1 }); rt.bubble(pick(C.rob.got), rt.lulu.obj, 3); await rt.wait(1.2); if (!rt.disposed) await rt.say("", `${p.name}. It's in her sleeve. It would look lovely anywhere but here.`, { emoji: "💎" });
}
HOOKS.push(rt => { rt.hot({ id: "case", x: CASE.x, z: CASE.z, r: 0.95, label: C.rob.row, enabled: () => !!(ctx.rob && ctx.rob.live && (!S.ban || S.ban <= S.days)), action: r => lift(r) }); });
export const crookedDebug = { MAN, coat, study, lateNow, dropsToday, KEY, lift, caught, stock, asks, force, C, HOURS }; void here; void wear; void DAY; void bell; void street;
