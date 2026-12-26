// features/careers/market.js — 🧺 THE SUNDAY FARMERS' MARKET (plan §6.10: "a world-clock street market" in Midwood).
// Sundays, 8 to 3 by the world's clock (the same morning for everyone online: ctx.worldDate), five stalls stand along
// Midwood's Ocean Parkway walk (from the town's `bench` spot; the E 8th St lot is the Parking Challenge's): striped awnings on poles, tables of drawn produce in crates, a
// vendor behind each who looks up, chats, waves. The middle stall is KUGEL ACRES' — hers when she farms: ✋ there sells
// her crates at the market's better price (MK.mult × the day's farm price, the same price for everyone on a world date)
// through the SAME 500-a-day career cap as Yankel's stand. Anyone else: a stallholder's one line and a taste.
// Built only while she's in Midwood on a market morning; gone when she leaves or the market packs up. Nothing is sent:
// the market is on the world clock, so every player in Midwood sees the same stalls at the same time (golden rule 11 (a)).
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { canvasTex } from "../../world.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import * as FM from "./farming.js";
import FARMER from "./roles/farmer.js";
import { S, K, now, live, payCareer, ledger } from "./engine.js";
import { CAREER_DAY } from "./data.js";

/** When + where + how much better than Yankel's stand. */
export const MK = { day: 0, from: 8, to: 15, town: "midwood", spot: "bench", mult: 1.25, n: 1.6, u0: 9, gap: 3.4, force: {}, G: null, people: [], built: false, stats: { sold: 0, tastes: 0 } };
const STALLS = [
    { name: "BUBBE'S HONEY", awn: ["#F9A825", "#FFF8E1"], goods: ["#F9A825", "#FFB300", "#FFD54F"], who: { key: "npcWoman", name: "Bubbe Raizy", colors: { Top: "#8D6E63", Bottom: "#4E342E" } },
      line: "Honey from a man in Monsey. The bees are frum. Don't ask me how." },
    { name: "THE PICKLE GUY", awn: ["#2E7D32", "#E8F5E9"], goods: ["#558B2F", "#7CB342", "#33691E"], who: { key: "npcMan", name: "Pinny's cousin", colors: { Top: "#33691E", Bottom: "#1B5E20" } },
      line: "Pinny's my cousin. My pickles are better. Don't tell Pinny." },
    { name: "KUGEL ACRES", awn: ["#C62828", "#FFEBEE"], goods: ["#7CB342", "#E53935", "#FB8C00"], who: null, hers: true,
      line: "Farmer Yankel's stall. \"If you farm with me, you sell here. Better price on a Sunday. People are in a good mood.\"" },
    { name: "SOURDOUGH SHMULY", awn: ["#6D4C41", "#EFEBE9"], goods: ["#A1887F", "#8D6E63", "#D7CCC8"], who: { key: "npcMan", name: "Shmuly", colors: { Top: "#B0BEC5", Bottom: "#3E2723" } },
      line: "The starter's older than me. It has a name. It's Feivel." },
    { name: "FLOWERS BY FAIGY", awn: ["#AD1457", "#FCE4EC"], goods: ["#EC407A", "#FFEB3B", "#AB47BC"], who: { key: "npcWoman", name: "Faigy", colors: { Top: "#F48FB1", Bottom: "#5C6BC0" } },
      line: "For your mother. For your mother-in-law. Different bunches. Trust me." },
];
const on_ = () => live("farm") && live("farmx");
const farmer = () => !!S().roles.farmer;
const wdate = () => (MK.force.date ? new Date(MK.force.date) : K.clock != null || !ctx.worldDate ? new Date(now()) : ctx.worldDate());
/** Is the market up right now? (Sunday, 8–3, by the world's clock; not on a Yom Tov Sunday) */
export function open() {
    if (MK.force.open != null) return !!MK.force.open;
    if (!MK.force.date && holyNow()) return false;
    const d = wdate(), h = d.getHours();
    return d.getDay() === MK.day && h >= MK.from && h < MK.to;
}
const dateKey = () => { const d = wdate(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

// ── the stalls, drawn ──
const std = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
function awning(a, b) {
    return canvasTex(128, 64, g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 16, 0, 16, 64); } g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 56, 128, 8); });
}
function signTex(text, bg, fg) {
    return canvasTex(256, 64, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = fg; g.font = "700 26px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        let s = 26; while (g.measureText(text).width > 236 && s > 12) { s -= 2; g.font = `700 ${s}px Fredoka, Arial, sans-serif`; } g.fillText(text, 128, 33); });
}
function stall(def) {
    const g = new THREE.Group(); g.name = "MarketStall";
    const wood = std("#8D6E63"), pole = std("#5D4037");
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.1), wood); top.position.y = 0.9; top.castShadow = true; g.add(top);
    for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.07), pole); l.position.set(x, 0.45, z); g.add(l); }
    for (const [x, z] of [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 6), pole); l.position.set(x, 1.2, z); g.add(l); }
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.5), new THREE.MeshStandardMaterial({ map: awning(def.awn[0], def.awn[1]), side: THREE.DoubleSide, roughness: 0.9 }));
    aw.rotation.x = -Math.PI / 2 + 0.22; aw.position.set(0, 2.38, 0); aw.castShadow = true; g.add(aw);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), readBoth(new THREE.MeshBasicMaterial({ map: signTex(def.name, def.awn[1], def.awn[0]), side: THREE.DoubleSide })));
    sign.position.set(0, 2.05, 0.66); g.add(sign);
    // crates of drawn goods on the table
    const crate = std("#A1887F"), ball = new THREE.SphereGeometry(1, 8, 6);
    for (let k = 0; k < 3; k++) {
        const cx = -0.8 + k * 0.8, c = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.5), crate); c.position.set(cx, 1.03, 0.1); g.add(c);
        const m = std(def.goods[k % def.goods.length]);
        for (let j = 0; j < 7; j++) { const b = new THREE.Mesh(ball, m); b.scale.setScalar(0.075 + (j % 3) * 0.01); b.position.set(cx - 0.21 + (j % 4) * 0.14, 1.16 + (j > 3 ? 0.06 : 0), 0.0 + ((j * 5) % 3) * 0.12); g.add(b); }
    }
    return g;
}
function build() {
    drop();
    const sp = ctx.town && ctx.town.spot ? ctx.town.spot(MK.spot) : null;
    if (!sp) return;
    const G = new THREE.Group(); G.name = "SundayMarket";
    const ux = sp.ux != null ? sp.ux : 1, uz = sp.uz != null ? sp.uz : 0, nx = sp.nx != null ? sp.nx : 0, nz = sp.nz != null ? sp.nz : 1;
    const face = Math.atan2(-nx, -nz);           // (the stalls' fronts face the walk, their backs to the kerb)
    MK.stalls = [];
    STALLS.forEach((def, i) => {
        const u = MK.u0 + i * MK.gap, x = sp.x + ux * u + nx * MK.n, z = sp.z + uz * u + nz * MK.n;
        const s = stall(def); s.position.set(x, 0, z); s.rotation.y = face; G.add(s);
        const fx = Math.sin(face), fz = Math.cos(face);
        MK.stalls.push({ def, x, z, fx, fz, front: { x: x + fx * 1.4, z: z + fz * 1.4 } });
    });
    ctx.scene.add(G);
    MK.G = G; MK.built = true; MK.town = ctx.town.id;
    // the stallholders (behind their tables, facing out), once their models are in
    ensureModels(["npcMan", "npcWoman"]).then(() => {
        if (MK.G !== G) return;
        for (const st of MK.stalls) {
            if (!st.def.who) continue;
            try {
                const p = spawnPerson(st.def.who.key, { colors: st.def.who.colors });
                p.obj.position.set(st.x - st.fx * 0.9, 0, st.z - st.fz * 0.9); p.obj.rotation.y = Math.atan2(st.fx, st.fz);
                ctx.scene.add(p.obj); MK.people.push({ p, st, t: Math.random() * 4 });
            } catch (e) { /* model missing */ }
        }
    }).catch(() => {});
}
function drop() {
    if (MK.G) { MK.G.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); MK.G.removeFromParent(); }
    for (const x of MK.people) x.p.obj.removeFromParent();
    MK.G = null; MK.people = []; MK.stalls = []; MK.built = false;
}

// ── ✋ a stall ──
function nearStall() {
    if (!MK.built || !ctx.foot || !ctx.foot.active || ctx.state !== "footRun" || ctx.dialogOpen) return null;
    const p = ctx.foot.pos;
    let best = null, bd = 1.9;
    for (const st of MK.stalls) { const d = Math.hypot(p.x - st.front.x, p.z - st.front.z); if (d < bd) { bd = d; best = st; } }
    return best;
}
let cur = null;
const spot = {
    r: 1.9, short: "STALL",
    pos() { cur = nearStall(); return cur ? cur.front : null; },
    label() { return !cur ? null : cur.def.hers && farmer() ? `🧺 SELL AT ${cur.def.name}` : `💬 ${cur.def.name}`; },
    act() { if (cur) use(cur); },
};
/** Sell her crates at the market (her stall). → { units, coins } | a reason string */
export function sellHere() {
    const f = S().farm, t = now();
    if (!FM.crateCount(f)) return "empty";
    const room = Math.max(0, CAREER_DAY - Math.max(ledger().w | 0, ledger().coins | 0));      // (his cash for the day: the full-pay room — ci/limits)
    const r = FM.sell(f, t, dateKey(), room, MK.mult);
    if (!r.units) return "capped";
    const p = payCareer(r.coins, "careers:market");
    saveSoon(); MK.stats.sold += r.units;
    emit("careers:farm", { a: "market", units: r.units, coins: p.n });
    emit("earn:job", { kind: "career", id: "farmer", phase: "done", pay: p.n });
    return { units: r.units, coins: p.n };
}
async function use(st) {
    const { say } = await import("../../core/dialog.js");
    const who = st.def.who ? st.def.who.name : "Farmer Yankel";
    if (st.def.hers && farmer()) {
        const r = sellHere();
        const L = FARMER.L;
        const line = r === "empty" ? "No crates? Pick something first. The people want CUCUMBERS." : r === "capped" ? (L.capped || "That's all I can pay today.")
            : `${r.units} crate${r.units === 1 ? "" : "s"}, sold before you could say \"organic\". +${r.coins} 💰. Sunday prices!`;
        if (!K.quiet) await say(`🧺 ${who}`, line, { emoji: "🧺", color: "#C62828" });
        return;
    }
    MK.stats.tastes++;
    emit("stat", { id: "marketTastes", n: 1 });
    const pp = MK.people.find(x => x.st === st);
    if (pp) try { pp.p.act("wave"); } catch (e) { /* */ }
    if (!K.quiet) await say(`🧺 ${who}`, st.def.line, { emoji: "🧺", color: st.def.awn[0], person: pp ? pp.p : undefined });
}
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });

// ── up / down with the town + the clock; the stallholders' idle ──
hook("hud", dt => {
    const want = on_() && ctx.town && ctx.town.active && ctx.town.id === "midwood" && open();
    if (want && !MK.built) build();
    else if (!want && MK.built) drop();
    if (!MK.built) return;
    const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    for (const x of MK.people) {
        x.t -= dt;
        const close = me && Math.hypot(me.x - x.p.obj.position.x, me.z - x.p.obj.position.z) < 6;
        if (x.t <= 0) { x.t = 3 + Math.random() * 4; try { x.p.act(close ? "wave" : ["look", "gab", "nod", "shrug"][Math.floor(Math.random() * 4)]); } catch (e) { /* */ } }
        try { x.p.update(dt, { talk: !!close }); } catch (e) { /* */ }
    }
});
on("town:leave", drop);
on("run:start", drop);

export const marketDebug = { MK, STALLS, open, build, drop, sellHere, spot, nearStall, use };
