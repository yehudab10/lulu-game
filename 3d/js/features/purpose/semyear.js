// features/purpose/semyear.js — 🎓 THE SEM YEAR (stage 3e; numbers + words: data.js › SEMYEAR). What she does at the sem
// already counts in the sem's own save (classes sat through, chessed visits, nights home by curfew) — here it ADDS UP:
//   • a star chart on an easel by the notice board in the main building (one star a thing, coloured by its kind) and a
//     📱 › 💬 row "Your sem year · 7 of 20" (the same stars)
//   • at 20: the menaheles' ✋ offers her graduation — in the office, Ima there (she flew in), the reference handed over by
//     hand, confetti — once
//   • the reference: framed over her shelf in her room at Ima's, and ctx.purpose.reference() → true (careers: a licence
//     without the wait)
// Nothing here pays a coin; nothing holy is counted (classes are counted as sat through — never what was learned).
import * as THREE from "three";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { ensureModels, models } from "../../models.js";
import { S as SEM } from "../sem/state.js";
import { MAIN } from "../sem/rooms.js";
import { attach, tw, stageShot, unstage, beep } from "./suitcase.js";
import { SEMYEAR as Y, CASE } from "./data.js";

export const G = store("purposeSem", { grad: 0 });
const X = { live: () => false, busy: false };
const KIND = { cls: "#4AA8FF", ch: "#FF4F9A", cur: "#9B6BFF" };
/** { cls, ch, cur, n, need, stars: [kind…] (capped at need, in the order: classes, chessed, curfews) } */
export function count() {
    const cls = Object.keys(SEM.classes || {}).length, ch = SEM.chessed | 0, cur = SEM.onTime | 0;
    const stars = [];
    for (let i = 0; i < cls; i++) stars.push("cls"); for (let i = 0; i < ch; i++) stars.push("ch"); for (let i = 0; i < cur; i++) stars.push("cur");
    return { cls, ch, cur, n: Math.min(Y.need, cls + ch + cur), need: Y.need, stars: stars.slice(0, Y.need) };
}
const starPath = (g, cx, cy, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };
function drawChart(g, w, h) {
    const c = count();
    g.fillStyle = "#FFF8E7"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b1b2e"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = "#2b1b2e"; g.font = "900 44px Fredoka, Arial Black, Arial"; g.textAlign = "center"; g.fillText("LULU'S YEAR", w / 2, 58);
    g.font = "900 34px Fredoka, Arial"; g.fillStyle = "#C2185B"; g.fillText(`${c.n} of ${c.need}`, w / 2, 100);
    for (let i = 0; i < c.need; i++) {
        const cx = 70 + (i % 5) * ((w - 140) / 4), cy = 150 + Math.floor(i / 5) * 62;
        starPath(g, cx, cy, 24); g.fillStyle = c.stars[i] ? KIND[c.stars[i]] : "#EADFCB"; g.fill(); g.lineWidth = 4; g.strokeStyle = c.stars[i] ? "#2b1b2e" : "#CDBFA6"; g.stroke();
    }
}
/** The easel in the sem's main room. */
function chart(rt) {
    const d = attach(rt), own = d.own;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 400; drawChart(cv.getContext("2d"), 512, 400);
    const tex = own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); g.name = "SemYearChart"; g.position.set(MAIN.BOARDP.x + Y.chart.x, 0, MAIN.BOARDP.z + Y.chart.z);
    const wood = own(new THREE.MeshStandardMaterial({ color: "#8D6E63", roughness: 0.8 }));
    for (const sx of [-1, 1]) { const leg = new THREE.Mesh(own(new THREE.BoxGeometry(0.05, 1.7, 0.05)), wood); leg.position.set(sx * 0.36, 0.84, -0.05 - 0.12); leg.rotation.x = -0.14; g.add(leg); }
    const back = new THREE.Mesh(own(new THREE.BoxGeometry(0.05, 1.6, 0.05)), wood); back.position.set(0, 0.78, -0.42); back.rotation.x = 0.22; g.add(back);
    const board = new THREE.Mesh(own(new THREE.PlaneGeometry(0.92, 0.72)), own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }))); board.position.set(0, 1.28, 0.02); board.rotation.x = -0.12; g.add(board);
    const bk = new THREE.Mesh(own(new THREE.BoxGeometry(0.96, 0.76, 0.03)), wood); bk.position.set(0, 1.28, 0); bk.rotation.x = -0.12; g.add(bk);
    g.scale.setScalar(1.5);
    rt.add(g);
    rt.cols.push({ id: "pSemChart", x0: g.position.x - 0.65, x1: g.position.x + 0.65, z0: g.position.z - 0.7, z1: g.position.z + 0.2, on: true });
    rt.data.pSemChart = { redraw() { drawChart(cv.getContext("2d"), 512, 400); tex.needsUpdate = true; } };
}
on("sem:class", () => { const rt = current(); if (rt && rt.data.pSemChart) rt.data.pSemChart.redraw(); });

/** The certificate: a rolled scroll with a lime ribbon. */
function scroll(own) {
    const g = new THREE.Group();
    const roll = new THREE.Mesh(own(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 12).rotateZ(Math.PI / 2)), own(new THREE.MeshStandardMaterial({ color: "#FFF8E7", roughness: 0.7 }))); g.add(roll);
    const rb = new THREE.Mesh(own(new THREE.CylinderGeometry(0.039, 0.039, 0.05, 12).rotateZ(Math.PI / 2)), own(new THREE.MeshStandardMaterial({ color: "#B4D800", roughness: 0.5 }))); g.add(rb);
    roll.castShadow = true;
    return g;
}
async function graduate(rt) {
    if (X.busy || G.grad) return;
    X.busy = true;
    try {
        const d = attach(rt), o = rt.lulu.obj, M = rt.byId.menaheles, sp = { emoji: "🗂️", person: M };
        if (!models.imaPerson) { try { await ensureModels(["imaPerson"]); } catch (e) { /* she's there in words */ } }
        if (rt.disposed) return;
        const mp = M.p.obj.position;
        let ima = null;
        try { if (models.imaPerson) ima = rt.person("imaGrad", "imaPerson", { x: mp.x - 1.5, z: mp.z + 1.7, ry: 1.57 }, { name: "Ima", pose: {}, colors: { Bottom: "#55457E" } }); } catch (e) { ima = null; }
        await rt.walkTo(mp.x + 0.1, mp.z + 1.8, 3);
        if (rt.disposed) return;
        d.face = Math.atan2(mp.x - o.position.x, mp.z - o.position.z);
        await rt.say(M.name || "The menaheles", Y.ask, sp);
        if (rt.disposed) return;
        // the reference, by hand: out of her hands into Lulu's
        G.grad = Date.now(); saveSoon();
        const sc = scroll(d.own); rt.add(sc);
        const from = new THREE.Vector3(mp.x + (o.position.x - mp.x) * 0.3, 1.05, mp.z + (o.position.z - mp.z) * 0.3), to = new THREE.Vector3(o.position.x + Math.sin(d.face) * 0.34, 0.98, o.position.z + Math.cos(d.face) * 0.34);
        sc.position.copy(from);
        try { M.p.act && M.p.act("give"); } catch (e) { /* */ }
        // (a wordless beat, staged from the side: the scroll passes over, she holds it up, confetti, Ima claps — THEN the words)
        stageShot(rt, { x: (o.position.x + mp.x) / 2, z: (o.position.z + mp.z) / 2 }, { x: mp.x - 1.2, z: mp.z + 0.9 }, { secs: 9, dist: 3.0, height: 1.5, lookY: 1.05, lean: 0.12, land: 0.8, from: Math.PI / 2, over: true, swing: [0.12, -0.12, 0.3, -0.3, 0.5, -0.5], avoid: [{ x: o.position.x, z: o.position.z }] });
        await rt.wait(ctx.TEST && !X.slow ? 0.1 : 0.9);
        beep(990, 0.08);
        await tw(d, 0.8, k => { sc.position.lerpVectors(from, to, k); sc.position.y += Math.sin(k * Math.PI) * 0.15; d.lift = 0.75 * k; });
        d.lift = 0; d.carry = sc;
        try { rt.burst(new THREE.Vector3(o.position.x, 2.2, o.position.z), ["#B4D800", "#FF4F9A", "#FFD54F", "#4AA8FF"], 26, 2.6, 0.06); } catch (e) { /* */ }
        beep(1320, 0.14);
        if (ima) { try { ima.p.act && ima.p.act("clap"); } catch (e) { /* */ } }
        await rt.wait(ctx.TEST && !X.slow ? 0.1 : 1.3);
        // (…and she turns to Ima, who steps in for the hug)
        if (ima && !rt.disposed) {
            const ip = ima.p.obj.position, i0 = ip.clone();
            d.face = Math.atan2(ip.x - o.position.x, ip.z - o.position.z);
            await tw(d, 0.6, k => { ip.x = i0.x + (o.position.x - 0.62 - i0.x) * k; ip.z = i0.z + (o.position.z - i0.z) * k; });
            try { ima.p.act && ima.p.act("hug"); } catch (e) { /* */ }
        }
        await rt.wait(ctx.TEST && !X.slow ? 0.2 : 1.8);
        unstage();
        if (rt.disposed) return;
        await rt.say(M.name || "The menaheles", Y.hand, sp);
        if (rt.disposed) return;
        if (ima) { await rt.say("Ima", Y.ima, { emoji: "👩", person: ima }); try { ima.p.act && ima.p.act("hug"); } catch (e) { /* */ } }
        if (rt.disposed) return;
        // 🧥 the hoodie: hers, and ON her — a reward you can see
        try {
            if (ctx.clothes && ctx.clothes.give && ctx.clothes.wear) {
                await rt.say(M.name || "The menaheles", Y.hoodie, sp);
                ctx.clothes.give("sem_hoodie");
                ctx.clothes.wear(Object.assign({}, ctx.clothes.current ? ctx.clothes.current() : {}, { top: "sem_hoodie" }), "gift");
            }
        } catch (e) { console.warn("[purpose] hoodie", e); }
        if (rt.disposed) return;
        rt.bubble(Y.lulu, o, 3);
        emit("purpose:graduated", {});
        emit("stat", { id: "purposeGraduated", n: 1 });
        await rt.wait(2.2);
        d.face = null; d.carry = null; sc.removeFromParent();
    } finally { X.busy = false; }
}
on("interior:enter", e => {
    if (!e || !X.live()) return;
    try {
        const rt = current();
        if (!rt) return;
        if (e.id === "semMain" && SEM.enrolled) {
            chart(rt);
            const h = rt.hots.find(x => x.id === "semOffice");
            if (h && !h._purposeGrad) {
                h._purposeGrad = true;
                const act = h.action, lab = h.label, ready = () => X.live() && !G.grad && count().n >= Y.need;
                h.label = r => (ready() ? Y.gradYes : typeof lab === "function" ? lab(r) : lab);
                h.action = async (r, hh) => {
                    if (!ready()) return act(r, hh);
                    const k = await r.choose(r.byId.menaheles.name || "The menaheles", "…Yes?", [Y.gradYes, Y.gradNo], { emoji: "🗂️", person: r.byId.menaheles });
                    if (r.disposed) return;
                    if (k === 1) return act(r, hh);
                    if (k === 0) return graduate(r);
                };
            }
        }
        // the reference, framed over her shelf in her room at Ima's
        if (e.id === "luluHome" && G.grad) {
            const d = attach(rt), own = d.own, F = CASE.luluHome.shelf;
            const cv = document.createElement("canvas"); cv.width = 256; cv.height = 320; const g = cv.getContext("2d");
            g.fillStyle = "#FFF8E7"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#B4D800"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 292);
            g.fillStyle = "#2b1b2e"; g.textAlign = "center"; g.font = "900 22px Arial"; g.fillText(Y.letter[0], 128, 70); g.font = "900 30px Arial"; g.fillStyle = "#C2185B"; g.fillText(Y.letter[1], 128, 118);
            g.fillStyle = "#2b1b2e"; g.font = "700 19px Arial"; g.fillText(Y.letter[2], 128, 178); g.fillText(Y.letter[3], 128, 206);
            g.fillStyle = "#C62828"; g.beginPath(); g.arc(190, 258, 24, 0, 7); g.fill(); g.fillStyle = "#FFE082"; starPath(g, 190, 258, 14); g.fill();
            const tex = own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace;
            const fr = new THREE.Mesh(own(new THREE.BoxGeometry(0.62, 0.77, 0.03)), own(new THREE.MeshStandardMaterial({ color: "#8D6E63", roughness: 0.6 }))); fr.position.set(F.x, 1.9, F.z - 0.16); rt.add(fr);
            const pl = new THREE.Mesh(own(new THREE.PlaneGeometry(0.54, 0.68)), own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }))); pl.position.set(F.x, 1.9, F.z - 0.14); rt.add(pl);
            // (the first time she's home with it: one eased look at what she earned)
            if (!G.seen) { G.seen = 1; saveSoon(); rt.wait(1.4).then(() => { if (!rt.disposed) { stageShot(rt, { x: F.x, z: F.z }, { x: F.x, z: F.z - 1 }, { secs: 4.5, dist: 2.3, height: 1.7, lookY: 1.75, lean: 0, from: 0.25, land: 0.75 }); rt.bubble(Y.lulu, rt.lulu.obj, 3.4); } }); }
        }
    } catch (err) { console.error("[purpose] sem year", err); }
});
css("purposeSem", `.ps-stars { display: grid; grid-template-columns: repeat(5, 34px); gap: 8px; justify-content: center; margin: 12px auto; }
.ps-stars svg { width: 34px; height: 34px; }`);
const STAR = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8l-5.8 3.3 1.4-6.4L2.7 9.3l6.5-.7z" fill="${c || "#EADFCB"}" stroke="${c ? "#2b1b2e" : "#CDBFA6"}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
export function initSemYear(live) {
    X.live = live;
    on("boot", () => {
        try {
            if (!ctx.phone || !ctx.phone.addPin) return;
            ctx.phone.addPin({ id: "purposeSem", order: 58, visible: () => X.live() && !!SEM.enrolled,
                row: () => { const c = count(); return { icon: "🎓", color: "#7CB342", title: Y.row, sub: G.grad ? Y.done.replace(/^🎓 /, "") : `${c.n} of ${c.need}` }; },
                render(el) { const c = count(); el.innerHTML = `<div class="lp-card pc-card"><h4>${Y.row} · ${c.n} of ${c.need}</h4><div class="ps-stars" role="img" aria-label="${c.n} of ${c.need}">${Array.from({ length: c.need }, (_, i) => STAR(c.stars[i] ? KIND[c.stars[i]] : "")).join("")}</div><p class="lp-fine">${G.grad ? Y.done : Y.legend}</p></div>`; } });
        } catch (e) { console.warn("[purpose] sem pin", e); }
    });
}
/** The reference letter is hers (careers reads this: ctx.purpose.reference()). */
export const reference = () => X.live() && !!G.grad;
export const SEMYEAR_DBG = { G, X, SEM, count, graduate, Y };
