// features/crime — 👀 HER CRIME, SHOWN (ci/crimefix; the coordinator, 2026-11-29: town crimes run with friends around —
// each crime is the business of the player who started it). What moves in one of her crimes rides along so the players
// near her see it, as scenery — nothing to earn, nothing to steer, nobody else charged:
//
//   the 🛒 cart she's riding (cart.js)  ·  the 📦 porch pirate running off with a box near her (porch.js)
//
//   strangers (EVERYONE)  ctx.mp.showMine("crime_cart" / "crime_pirate") — on her update as d.ec (net.js), drawn by
//                         ghosts.js like the other encounter puppets
//   a 🎉 party            the party draws friends itself (no d.ec in a party), so: d.x.cs = ≤ 3 × [code, x×10, z×10,
//                         h×100] (code 1 cart · 2 pirate) and each friend in the same town draws them here
// Pay, caps and charges stay each player's own (common.js payCapped / footCrime on HER screen): a friend who watches
// earns nothing and is never charged — unless she joins in through a crime for two (features/partners).
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, cloneWithColors, ensureModels } from "../../models.js";
import { CART, makeCart } from "./cart.js";
import { PORCH } from "./porch.js";

const CODE = { cart: 1, pirate: 2 }, MODEL = { 1: "crimeCart", 2: "uw_pickpocket" };
/** The procedural cart as a model entry (once; its own geometry — never the town's cart's), so puppets can clone it. */
function cartModel() { if (!models.crimeCart) models.crimeCart = makeCart([]); return models.crimeCart; }

/** What of her crimes is moving right now: [{ code, x, z, h }]. */
export function mine() {
    const out = [];
    const o = CART.obj;
    if (o && CART.ride) out.push({ code: CODE.cart, x: o.position.x, z: o.position.z, h: o.rotation.y });
    const E = PORCH.E, p = E && E.p;
    if (p && p.obj && p.obj.parent && E.phase !== "dropped") out.push({ code: CODE.pirate, x: p.obj.position.x, z: p.obj.position.z, h: p.obj.rotation.y });
    return out;
}

// ── strangers: the encounter puppets (net.js) ──
on("boot", () => {
    const mp = ctx.mp;
    if (!mp || !mp.showMine) return;
    cartModel();
    mp.showMine("crime_cart", { model: "crimeCart", source: () => { const l = mine().filter(e => e.code === CODE.cart); return l.length ? l : null; } });
    mp.showMine("crime_pirate", { model: "uw_pickpocket", source: () => { const l = mine().filter(e => e.code === CODE.pirate); return l.length ? l : null; } });
});

// ── a 🎉 party: publish mine, draw my friends' ──
const SH = { sendT: 0, sent: "", pup: new Map() };
const party = () => (ctx.party && ctx.party.active ? ctx.party : null);
const zone = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
function publish(dt) {
    const pt = party();
    if (!pt) { SH.sent = ""; return; }
    if ((SH.sendT += dt) < 0.2) return;
    SH.sendT = 0;
    const l = zone() ? mine().slice(0, 3) : [];
    const a = l.length ? l.flatMap(e => [e.code, Math.round(e.x * 10), Math.round(e.z * 10), Math.round(((e.h % 6.2832) + 6.2832) % 6.2832 * 100)]) : null;
    const k = a ? a.join(",") : "";
    if (k !== SH.sent) { SH.sent = k; try { pt.setX("cs", a); } catch (e) { /* left */ } }
}
function puppet(code) {
    const mk = MODEL[code];
    if (code === CODE.cart) cartModel();
    if (!models[mk]) { ensureModels([mk]).catch(() => { }); return null; }
    const obj = cloneWithColors(models[mk]);
    obj.userData.crimeShow = true;
    ctx.scene.add(obj);
    return { obj, code, placed: false };
}
function draw(dt) {
    const want = new Map(), pt = party(), z = zone();
    if (pt && z) {
        for (const u of pt.members()) {
            if (u === pt.uid) continue;
            const p = pt.peer(u);
            if (!p || !pt.fresh(p, 6000) || !p.x || p.x.z !== z || !Array.isArray(p.x.cs)) continue;
            const a = p.x.cs;
            for (let i = 0; i + 3 < a.length && i < 12; i += 4) if (MODEL[a[i]] && [a[i + 1], a[i + 2], a[i + 3]].every(Number.isFinite)) want.set(`${u}:${i / 4}`, a.slice(i, i + 4));
        }
    }
    for (const [k, P] of SH.pup) if (!want.has(k) || want.get(k)[0] !== P.code) { P.obj.removeFromParent(); SH.pup.delete(k); }
    for (const [k, a] of want) {
        let P = SH.pup.get(k);
        if (!P) { P = puppet(a[0]); if (!P) continue; SH.pup.set(k, P); }
        const o = P.obj, tx = a[1] / 10, tz = a[2] / 10, h = a[3] / 100, s = P.placed ? Math.min(1, dt * 8) : 1;
        o.position.x += (tx - o.position.x) * s; o.position.z += (tz - o.position.z) * s; o.position.y = 0;
        const dh = ((h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += P.placed ? dh * Math.min(1, dt * 6) : dh;
        P.placed = true;
    }
}
function clear() { for (const P of SH.pup.values()) P.obj.removeFromParent(); SH.pup.clear(); }
hook("hud", dt => {
    if (ctx.state !== "playing" && ctx.state !== "footRun") { if (SH.pup.size) clear(); return; }
    try { publish(dt || 0); draw(dt || 0); } catch (e) { console.error("[crime show]", e); }
});
on("town:leave", clear);
on("state", ({ to }) => { if (to !== "playing" && to !== "footRun" && SH.pup.size) clear(); });
on("title", clear);
export const showDebug = { SH, mine, puppets: () => [...SH.pup.entries()].map(([k, P]) => ({ key: k, code: P.code, x: +P.obj.position.x.toFixed(1), z: +P.obj.position.z.toFixed(1) })) };
