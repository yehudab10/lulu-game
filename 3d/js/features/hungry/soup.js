// features/hungry/soup.js — 🥣 ROUND ONE. The pot goes round. She pours her own with her own hand, sees who comes after her, and before the plates are
// cleared she may pour from her bowl into anybody's. The emptiest bowl is excused. (rules.js: two empty ones, and it's the fullest.)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { Bag } from "../broadway/kit.js";
import { L, byId } from "./data.js";
import * as R from "./rules.js";
import { TB, seatOf } from "./room.js";

const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)), pick = a => a[Math.floor(Math.random() * a.length)];
/** The pot on its cart, and the ladle. */
export function pot(rt, B) {
    const T = B.T, g = new THREE.Group(), b = new Bag(), gold = "#C9A24A"; b.box("#4E2F22", -0.4, 0.4, 0.62, 0.68, -0.32, 0.32).box("#4E2F22", -0.4, 0.4, 0.2, 0.24, -0.32, 0.32); for (const x of [-0.36, 0.36]) for (const z of [-0.28, 0.28]) b.cyl(gold, x, 0.36, z, 0.018, 0.68, { seg: 6 }).cyl("#17131B", x, 0.05, z, 0.05, 0.03, { rx: Math.PI / 2, seg: 10 });
    b.geo(new THREE.LatheGeometry([[0, 0], [0.18, 0], [0.31, 0.12], [0.33, 0.27], [0.36, 0.3], [0.33, 0.31], [0.3, 0.27], [0.285, 0.13], [0.16, 0.02], [0, 0.02]].map(p => new THREE.Vector2(...p)), 22), "#EEF2F5", 0, 0.68, 0); for (const s of [-1, 1]) b.ring(gold, s * 0.37, 0.92, 0, 0.06, 0.014, { seg: 12 });
    g.add(b.mesh(T.own)); const s = new THREE.Mesh(T.own(new THREE.CircleGeometry(1, 24)), T.I.soup.material); s.rotation.x = -Math.PI / 2; g.add(s); rt.add(g);
    const lb = new Bag(); lb.ball("#D5DBE0", 0, 0, 0, 0.075, { half: -1, seg: 12 }).cyl("#D5DBE0", 0, 0.2, 0.07, 0.01, 0.42, { rx: 0.25, seg: 6 }); const ladle = new THREE.Group(); const lm = lb.mesh(T.own, T.own(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }))); ladle.add(lm); ladle.visible = false; rt.add(ladle);
    const stream = new THREE.Mesh(T.own(new THREE.CylinderGeometry(0.014, 0.02, 1, 8)), T.I.soup.material); stream.visible = false; rt.add(stream);
    const P = { g, ladle, stream, n: R.POT, level(n) { P.n = n; const k = Math.max(0, n / R.POT); s.visible = k > 0.004; s.position.y = 0.71 + k * 0.2; const r = 0.17 + 0.12 * Math.min(1, k * 1.6); s.scale.set(r, r, 1); }, pourAt(v, on) { ladle.visible = on != null; stream.visible = !!on; if (on == null) return; ladle.position.set(v.x, v.y + 0.3, v.z); ladle.rotation.z = on ? 0.9 : 0.1; if (on) { stream.position.set(v.x - 0.05, v.y + 0.13, v.z); stream.scale.y = 0.3; } } };
    P.level(R.POT); return P;
}
export const cartAt = id => { const s = seatOf(id); return s.foot ? [0.95, 0.15] : [s.x + Math.sign(s.x) * 0.85, s.z - 0.35]; };
let glugT = 0; export const glug = dt => { if ((glugT -= dt) < 0) { glugT = 0.13; tone(210 + Math.random() * 130, 0.09, "sine", 0.08, 150); noise(0.05, 0.04, 900); } };
/** A finger or ✋ held down. */
export function held() { let on = false, at = null; const dn = e => { if (e.target && e.target.closest && e.target.closest("button, #stickZone")) return; on = true; at = { x: e.clientX, y: e.clientY }; }, up = () => { on = false; }, mv = e => { if (on) at = { x: e.clientX, y: e.clientY }; }; document.addEventListener("pointerdown", dn, true); document.addEventListener("pointerup", up, true); document.addEventListener("pointercancel", up, true); document.addEventListener("pointermove", mv, true); return { get on() { return on || input.interactHeld; }, get finger() { return on ? at : null; }, off() { document.removeEventListener("pointerdown", dn, true); document.removeEventListener("pointerup", up, true); document.removeEventListener("pointercancel", up, true); document.removeEventListener("pointermove", mv, true); } }; }

/** The ladle in her own hand: held, it pours; let go, it stops. l0: what's in the pot · o: { live(mine), stop() } → how much she took */
export async function ladle(X, P, l0, o = {}) {
    const { rt, B } = X, T = B.T, H = held(), bv = T.bowlPos(X.me); let mine = 0, wait = 0.5; P.pourAt(bv, false); rt.lulu.hand = { x: bv.x + 0.12, y: bv.y + 0.34, z: bv.z - 0.1, w: 1, lean: 0.12 };
    await X.mode({ up: L.soup.pass, finger: true, prompt: () => L.soup.pour, id: "hgPour", update(r, dt, In) {
        wait -= dt; const t = B.test && B.test.take, on = t != null ? mine < t - 0.001 : H.on && wait <= 0; if (In.back || (t != null && !on) || (o.stop && o.stop())) return true; const n = on ? Math.min(dt * (B.fast ? 6 : 0.62), R.CAP - mine, l0 - mine, t != null ? t - mine : 9) : 0; mine += n; if (n) { T.soup(X.me, mine); if (o.live) o.live(mine); P.level(l0 - mine); glug(dt); } P.pourAt(bv, n > 0); return false;
    }, stop() { H.off(); } }); X.ok();
    P.pourAt(bv, null); rt.lulu.hand = null; return mine;
}
/** → { out, why, took, gave, bowls } */
export async function soup(X) {
    const { rt, B } = X, T = B.T, gone = X.S.gone.map(g => g.id), O = R.order(gone), P = B.pot = pot(rt, B), w = B.waiters[0], wp = w.p.obj;
    for (const id of O) T.place(id, true); w.p.obj.visible = true; w.stunt = false;
    let cur = "edna"; const cart = { x: 3.2, z: 9.6 }, put = () => { P.g.position.set(cart.x, 0, cart.z); const s = Math.sign(cart.x) || 1; wp.position.set(cart.x + s * 0.05, 0, cart.z + 0.62); wp.rotation.y = Math.PI; }; put();
    const view = (r, tall) => { const s = seatOf(cur), sd = Math.sign(s.x) || 1; return s.foot ? { eye: tall ? [-0.35, 1.95, 3.15] : [-0.5, 1.6, 2.75], look: tall ? [0.32, 0.86, 0.6] : [0.36, 0.92, 0.5], fov: tall ? 56 : 46 } : { eye: tall ? [-sd * 3.0, 2.9, s.z - 2.3] : [-sd * 2.6, 2.35, s.z - 2.0], look: [sd * 1.0, 0.95, s.z], fov: tall ? 62 : 48 }; };
    X.film.shot(view, { inS: 0.7, rate: 2.2 }); await X.house(L.soup.rule);
    const go = async (id, s) => { cur = id; const [x, z] = cartAt(id), far = Math.sign(x) !== Math.sign(cart.x) || id === "lulu"; B.cartWalk = 1; X.tw(cart, { x, z }, far ? s * 1.3 : s, "inOut", put); await X.wait(far ? s * 1.3 : s); B.cartWalk = 0; };
    const b0 = R.before(gone), talk = new Set(["tannen", "edna", "malka", "lazer", "perel", "rivka"]); let left = R.POT;
    const one = async (id, n) => { await go(id, 0.62); const q = B.Q.get(id), v = T.bowlPos(id), k = { v: 0 }; if (talk.has(id)) X.bub(id, q.c.grab, 2.3); if (n > 0.02) { w.p.act("give"); const l0 = left; P.pourAt(v, true); X.tw(k, { v: 1 }, 0.35 + n * 0.45, "linear", () => { T.soup(id, n * k.v); P.level(l0 - n * k.v); glug(0.016); }); await X.wait(0.4 + n * 0.45); left = l0 - n; P.pourAt(v, null); T.soup(id, n); P.level(left); } else if (id === "nochum") { X.bub(id, q.c.grab, 1.8); await X.wait(1.0); } else await X.wait(0.35); if (talk.has(id)) await X.wait(0.7); };
    for (const id of O) { if (id === R.LULU) break; await one(id, b0.bowls[id]); }

    // ── hers ──
    await go("lulu", 0.8); X.lulu(L.soup.turn, 3.2); let mine = 0; const l0 = left;
    for (const id of ["rivka", "nochum", "malka"]) { const q = B.Q.get(id); if (q) q.p.lookAt(0, 0.5, 9); }
    mine = await ladle(X, P, l0);
    left = l0 - mine; X.lulu(mine < 0.03 ? L.soup.noneLulu : pick(L.soup.passed), 2.2); await X.wait(1.1);
    const aft = R.after(gone, Object.assign({}, b0.bowls, { lulu: mine }), left), b = aft.bowls; for (const id of O.slice(O.indexOf(R.LULU) + 1)) await one(id, b[id]);
    B.cartWalk = 1; X.tw(cart, { x: -3.2, z: 11.0 }, 1.2, "in", put); cur = "abish"; X.bub("edna", B.Q.get("edna") ? B.Q.get("edna").c.sip : "", 2.2); await X.wait(1.2); B.cartWalk = 0; P.g.visible = false; w.p.obj.visible = false; w.p.obj.position.set(-8.6, 0, -11);

    const gave = await share(X, b, P, gone);
    return Object.assign(await verdict(X, b), { took: mine, gave, bowls: b });
}
/** The minute before the plates go: from her bowl into anybody's. */
export async function share(X, b, P, gone, G = null) {
    const { rt, B } = X, T = B.T, gave = {}, ME = X.me, ids = (G ? R.order(gone, G.players) : R.order(gone)).filter(i => i !== ME), ring = new THREE.Mesh(T.own(new THREE.TorusGeometry(0.25, 0.018, 6, 28)), T.own(new THREE.MeshBasicMaterial({ color: "#FFE082", toneMapped: false }))); ring.rotation.x = Math.PI / 2; rt.add(ring);
    X.film.shot((r, tall) => (tall ? { eye: [0, 5.7, -1.0], look: [0, 0.6, 4.35], fov: 74 } : { eye: [0, 4.5, -2.1], look: [0, 0.6, 4.3], fov: 56 }), { inS: 0.9, rate: 2.4 }); await X.house(L.soup.share);
    let sel = ids.includes("nochum") ? "nochum" : ids[0], step = 0, busy = null, moved = 0, told = false, hint = 0; const H = held(), V = new THREE.Vector3(), done = new Set(), pos = id => { const s = seatOf(id); return [s.x, s.z]; }, boat = P.ladle; const bp = { x: 0, z: 1.3, k: 0 };
    const near = (dx, dz) => { const [x, z] = pos(sel); let best = null, bs = 1e9; for (const i of ids) { if (i === sel) continue; const [a, c] = pos(i), u = (a - x) * dx + (c - z) * dz, v = Math.abs((a - x) * dz) + Math.abs((c - z) * dx); if (u < 0.2) continue; const s = u + v * 1.4; if (s < bs) { bs = s; best = i; } } if (best) { sel = best; tone(700, 0.04, "triangle", 0.05); } };
    const after = to => { if (done.has(to) || (gave[to] || 0) < 0.12) return; done.add(to); if (!B.Q.has(to)) return; X.bub(to, byId(to).thank, 2.6); B.Q.get(to).p.act("thanks"); if (G) return; let k = 0; for (const [f, t, n] of R.followers(b, to)) { if (done.has(f + ">")) continue; done.add(f + ">"); X.later(1.2 + k++ * 0.9, () => { const m = Math.min(n, b[f]); b[f] -= m; b[t] += m; T.soup(f, b[f]); T.soup(t, b[t]); X.bub(f, byId(f).no, 2.4); B.Q.get(f).p.act("give"); glug(1); }); } };
    X.later(4, () => { if (!done.size && B.Q.has("rivka") && b.nochum < 0.05) X.bub("rivka", "Nochum's bowl is empty. He's ASLEEP. Somebody?", 3); });
    await X.mode({ up: L.soup.done, finger: true, prompt: () => (b[ME] > 0.02 ? fill(L.soup.give, { who: X.short(sel) }) : L.soup.dry), id: "hgShare", update(r, dt, In) {
        const tst = B.test && B.test.give; if (tst) { for (const [id, n] of Object.entries(tst)) { const k = R.give(b, id, n, ME); gave[id] = (gave[id] || 0) + k; T.soup(id, b[id]); T.soup(ME, b[ME]); after(id); } if (G) G.live(gave); return true; } if (B.test && B.test.take != null) return true;
        if (G) { if (G.stop()) return true; G.live(gave); } moved -= dt; const mx = input.moveX, mz = input.moveY; if (Math.hypot(mx, mz) > 0.5) { if (moved <= 0) { moved = 0.3; Math.abs(mx) > Math.abs(mz) ? near(-Math.sign(mx), 0) : near(0, -Math.sign(mz)); } } else moved = Math.min(moved, 0.02);
        if (H.finger && !busy) { let best = null, bs = 95; for (const i of ids) { V.copy(T.bowlPos(i)).project(rt.set.camera); const d = Math.hypot((V.x + 1) / 2 * innerWidth - H.finger.x, (1 - V.y) / 2 * innerHeight - H.finger.y); if (d < bs) { bs = d; best = i; } } if (best) sel = best; }
        const on = H.on && b[ME] > 0.02 && b[sel] < R.CAP, v = T.bowlPos(sel); ring.position.set(v.x, TB.y + 0.02, v.z); ring.scale.setScalar(1 + Math.sin(rt.t * 5) * 0.06);
        const tx = on ? v.x : 0, tz = on ? v.z : 1.3; bp.x += (tx - bp.x) * Math.min(1, dt * 9); bp.z += (tz - bp.z) * Math.min(1, dt * 9); const there = on && Math.hypot(bp.x - v.x, bp.z - v.z) < 0.12; busy = on ? sel : null; boat.scale.setScalar(1.7); P.pourAt(V.set(bp.x, v.y, bp.z), there);
        if (there) { const k = R.give(b, sel, dt * 0.55, ME); gave[sel] = (gave[sel] || 0) + k; T.soup(sel, b[sel]); T.soup(ME, b[ME]); glug(dt); } else if (!on) for (const i of ids) after(i);
        // (nothing left in hers and an empty one across the table: Mr. Tannen has read the rule)
        if (!told && b[ME] < 0.05 && B.Q.has("tannen") && (hint += dt) > 0.7) { told = true; const n = ids.find(i => i !== "abish" && b[i] < 0.05); X.bub("tannen", n ? byId("tannen").hint : "You gave it all away. That's not a strategy. That's a… hm.", 4.2); }
        return !!In.back && !on;
    }, stop() { H.off(); } }); X.ok();
    for (const i of ids) after(i); boat.scale.setScalar(1); P.pourAt(V, null); ring.removeFromParent(); await X.wait(done.size ? 2.2 : 0.3); return gave;
}
/** Spoons down. The light goes from bowl to bowl. */
export async function verdict(X, b) {
    const { B } = X, T = B.T, e = R.emptiest(b), ids = Object.keys(b).sort((x, y) => b[x] - b[y]).slice(0, 4).reverse(); T.look = 1; await X.house(L.soup.clear); let at = ids[0];
    X.film.shot((r, tall) => { const v = T.bowlPos(at), s = Math.sign(v.x); return { eye: [v.x - s * (tall ? 0.7 : 0.85), 2.1, v.z - 1.15], look: [v.x + s * 0.18, 0.92, v.z + 0.05], fov: tall ? 56 : 44 }; }, { inS: 0.5, rate: 4.5 });
    for (const id of e.why === "full" ? e.none.concat([e.out]) : ids.filter(i => i !== e.out).slice(-2).concat([e.out])) { if (e.why === "full" && id === e.out) { await X.house(L.soup.tie[0]); await X.house(L.soup.tie[1]); await X.house(L.soup.tie[2]); } at = id; tone(140, 0.9, "sine", 0.12, 120); await X.wait(1.35); }
    if (e.abish && e.why === "low") { at = "abish"; await X.house(L.soup.abish[0]); await X.house(L.soup.abish[1]); at = e.out; await X.wait(1.0); }
    if (e.why === "low") await X.house(e.out === X.me ? L.soup.her : `${L.soup.lowest} ${X.nameOf(e.out)}.`); return e;
}
void ctx;
