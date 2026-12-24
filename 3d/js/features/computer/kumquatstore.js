// features/computer/kumquatstore.js — 🍊 KUMQUAT'S COMPUTERS IN KUMQUAT'S STORES (roadmap 118): half of the right-hand table on Kings Hwy (phonestore/room.js) and in the flagship at
// Kumquat Park (campus/rooms.js) — both rooms call shelf(rt). A buy is two presses on the shops' own card; the Maven Bar when one is cracked. Overpriced, and proud of it.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { wallet, saveSoon } from "../../core/save.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import * as kit from "../shops/kit.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { laptop, deskComputer } from "./model.js";
import { SV, R, GONE, buy, buyExtraThing, putOnDesk, bag } from "./state.js";
import { svgOf } from "./kumquatmodel.js";

const pick = a => a[Math.floor(Math.random() * a.length)], M3 = R.MODELS.filter(m => m.sys === "kumquat");
export const KS = {
    title: "KUMQUAT · Computers", look: "💻 Look at the computers", row: "💻 A computer", cracked: "🩹 My screen is cracked",
    hi: ["You're going to ask what it does. It doesn't DO. It IS.", "We removed the buttons. Then we removed the reasons for the buttons.", "It has one hole. We're very proud of the hole."],
    warm: ["Oh. Is that a… Dreidel, in your bag? Is it warm? I can feel it from here.", "I'm not judging. My grandfather had a Dreidel. He also had a stove. Same thing."],
    bought: ["Mazel tov. Open it at home. Slowly. People film it.", "It's yours. The box is also yours. People keep the box."], desk: "We'll carry it to your desk. It rolls, so we carry it carefully.",
    stand: "Mazel tov on the Stand. Now it stands. Before, it was only a computer.", plug: "It goes in the hole. Don't ask me what it does next. It's in the hole. It looks right.", poor: "Take your time. It's not a price, it's a direction.",
    fix: ["Number forty-seven? We're serving twelve. …You're lucky. Thirteen through forty-six went home.", "Ah. It's not cracked. It's OPEN. But for 240 coins we can close it."], fixYes: n => `Close it for ${n} coins`, fixNo: "I'll look at the crack", fixed: ["Like new. We gave you a new one. We always give a new one.", "Done. I breathed on it. Then we gave you another one."], notOurs: "That's a Dreidel. We can recycle it. I'm sorry, I meant: how nice.",
};
/** Where they stand on the table (both rooms have the same one). */
const AT = { slice: [2.62, 0.02], zest: [2.62, 0.66], whole: [2.8, 1.24] };
export function shelf(rt) {
    const show = rt.data.pcs = {};
    for (const m of M3) {
        const [x, z] = AT[m.id], C = m.kind === "laptop" ? laptop(rt, m) : deskComputer(rt, m, { stand: true }), h = new THREE.Group(), k = m.kind === "laptop" ? 1.2 : 1.05; C.light(true); if (C.lid) C.lid.rotation.x = C.open; C.g.scale.multiplyScalar(k); h.add(C.g); h.position.set(x, 0.925, z); h.rotation.y = -Math.PI / 2; rt.add(h); show[m.id] = { h, k: 0 };
        const c = canvasPlane(rt.set, 0.3, 0.13, (g, w, hh) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, hh); drawLines(g, m.name.replace("Kumquat ", "").toUpperCase(), w / 2, hh * 0.36, hh * 0.27, "#4A3428", { maxW: w * 0.94 }); drawLines(g, m.price.toLocaleString("en-US"), w / 2, hh * 0.74, hh * 0.26, "#E8590C"); }, { px: 220 }); c.mesh.position.set(2.24, 0.925, z); c.mesh.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); rt.add(c.mesh);
    }
    rt.hot({ id: "computers", x: 1.7, z: 0.7, r: 1.0, label: KS.look, action: r => card(r) });
    rt.timers.push({ once: true, t: 5.5, gate: false, fn: () => { const o = rt.byId.maven; if (o && !rt.disposed && !rt.busy && bag().some(id => R.BY_ID[id].sys === "dreidel")) rt.bubble(pick(KS.warm), o.p.obj, 4); } });
}
const cracked = () => SV.own.filter(id => SV.hurt[id] && !GONE.is(id) && !R.gone(SV, id));
/** What a Maven's menu gets beside the phones and the cases: [[label, action(rt)]] */
export function rows() { return [[KS.row, card]].concat(cracked().length ? [[KS.cracked, fix]] : []); }
export async function fix(rt) {
    const p = rt.byId.maven, o = { emoji: "🍊", color: "#FF8A3D", person: p }, who = p ? p.name || "The Maven" : "The Maven", id = cracked().find(x => R.BY_ID[x].sys === "kumquat"), n = R.CARRY.bar; if (!id) return rt.say(who, KS.notOurs, o);
    const i = await rt.choose(who, KS.fix[0], [KS.fixYes(n), KS.fixNo], o); if (i !== 0 || rt.disposed) return null; if (!wallet.spend(n)) return rt.say(who, KS.poor, o); delete SV.hurt[id]; saveSoon(); kit.till(); return rt.say(who, pick(KS.fixed), o);
}
export function card(rt) {
    const say = t => { const o = rt.byId.maven2 || rt.byId.maven; if (o && !rt.disposed) rt.bubble(t, o.p.obj, 3.4); }, show = rt.data.pcs || {}; let f = null, look = 0.62; say(pick(KS.hi));
    const out = ["shopper"].map(id => rt.byId[id]).filter(Boolean), seen = v => { rt.lulu.obj.visible = v; for (const p of out) p.p.obj.visible = v; };
    return rt.runMode({
        start() {
            // (from close by, across the aisle: the card has the lower half of an upright phone)
            seen(false); rt.camFn = r => { const c = r.set.camera, up = c.aspect < 1, z = f && AT[f] ? AT[f][1] : 0.62; look += (z - look) * 0.12; c.position.set(up ? 0.35 : 1.05, 1.76, 0.62 + (look - 0.62) * 0.5); c.lookAt(2.8, up ? 0.4 : 0.72, up ? look : 0.62 + (look - 0.62) * 0.4); if (c.fov !== 50) { c.fov = 50; c.updateProjectionMatrix(); } return true; };
            openCard({ title: `<span class="pst-t">KUMQUAT</span> · Computers`, focus: (M3.find(m => !SV.own.includes(m.id)) || M3[0]).id, head: () => { const n = M3.filter(m => SV.own.includes(m.id)).length; return n ? `Yours: <b>${M3.filter(m => SV.own.includes(m.id)).map(m => m.name.replace("Kumquat ", "")).join(", ")}</b>` : "All your apps are on it already. There's nothing to set up."; }, onFocus: id => { f = id; }, onPoor: () => say(KS.poor),
                tiles: M3.map(m => ({ id: m.id, kind: "computer", icon: svgOf(m), name: m.name.replace("Kumquat ", ""), price: () => (SV.own.includes(m.id) ? null : m.price), state: () => (SV.own.includes(m.id) ? (SV.desk === m.id || R.where(SV, m.id) === "bag" ? "placed" : "owned") : "buy"),
                    desc: () => `<span class="sp-eff">${m.does}</span> <span class="sp-has">room for ${m.room} apps</span><br><small>${m.line}</small>`, act: () => { if (SV.own.includes(m.id) && m.where === "desk" && SV.desk !== m.id && putOnDesk(m.id)) { tone(660, 0.06, "triangle", 0.07); say(KS.desk); } },
                    buy: () => { const r = buy(m.id); if (r.ok) { kit.till(); rt.data.did = true; const s = show[m.id]; if (s) rt.burst({ x: s.h.position.x, y: 1.5, z: s.h.position.z }, ["#FF8A3D", "#FFFFFF", "#43A047"], 18, 1.9, 0.05); say(m.where === "bag" ? pick(KS.bought) : KS.desk); H.toast(`🍊 ${m.name}`, "gold", { prio: 3, key: "kumquatpc" }); } return r; } }))
                    .concat(R.EXTRAS.filter(x => x.for.some(id => SV.own.includes(id))).map(x => ({ id: x.id, kind: "computer", icon: x.id === "stand" ? STAND : PLUG, name: x.name, price: () => (SV.extra.includes(x.id) ? null : x.price), state: () => (SV.extra.includes(x.id) ? "placed" : "buy"),
                        desc: () => `<span class="sp-eff">${x.does}</span><br><small>${x.line}</small>`, buy: () => { const r = buyExtraThing(x.id); if (r.ok) { kit.till(); rt.data.did = true; say(KS[x.id]); } return r; } }))) });
        },
        update(r, dt, I) { for (const id of Object.keys(show)) { const s = show[id]; s.k += ((f === id ? 1 : 0) - s.k) * Math.min(1, dt * 7); s.h.position.y = 0.925 + s.k * 0.09; s.h.rotation.y = -Math.PI / 2 + s.k * Math.sin((rt.t || 0) * 1.5) * 0.35; } return !cardTick(I); },
        stop() { if (cardOpen()) closeCard(true); f = null; rt.camFn = null; rt.orbiting = false; seen(true); for (const s of Object.values(show)) { s.k = 0; s.h.position.y = 0.925; s.h.rotation.y = -Math.PI / 2; } },
    });
}
const STAND = `<svg viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="24" cy="29" rx="17" ry="6" fill="#F3EEE6" stroke="#4A3428" stroke-width="1.6"/><ellipse cx="24" cy="24" rx="13" ry="5" fill="#fff" stroke="#4A3428" stroke-width="1.6"/><ellipse cx="24" cy="24" rx="7" ry="2.4" fill="#D9CDBD"/></svg>`;
const PLUG = `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M10 20h12" stroke="#4A3428" stroke-width="4" stroke-linecap="round"/><path d="M22 12h12a8 8 0 0 1 0 16H22z" fill="#FF8A3D" stroke="#4A3428" stroke-width="1.6"/><path d="M42 20q5 0 4 9" stroke="#4A3428" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
export const kstoreDebug = { KS, shelf, card, fix, rows, AT };
