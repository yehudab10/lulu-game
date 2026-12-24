// features/jewels/shop.js — 💎 KARATNIK, THE ROOM AS IT'S PLAYED: the box between the two doors (one opens only when the other is shut; he looks at her over his glasses first), the velvet trays that come up on the
// counter, a piece tried on in the mirror — on HER, large — and a man who sighs before every price. What the business side adds (a loan, a repair…) comes in through addBusiness.
import * as THREE from "three";
import { ctx, emit, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { wallet, saveSoon } from "../../core/save.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { buyExtra, canPay } from "../garage/buy.js";
import { dress } from "../clothes/wear.js";
import { kit } from "../wallst/kit.js";
import { ROOMS, NAMES } from "../wallst/data.js";
import { SHOP, WHO, FACE, PIECES, PLACES, TRAYS, L, pieceOf, placeOf } from "./data.js";
import { S, on, has, here, worn, code, putOn, takeOff, give, worth, shine } from "./store.js";
import { loadPieces, codeOf } from "./worn.js";
import { buildSet, W, D, H, LOCK, TOP, CZ } from "./shop-set.js";
import { standOf } from "./show.js";
import { lens, solid, POSES } from "./mirror.js";
const fmt = n => Math.round(n).toLocaleString("en-US");
ROOMS[SHOP.key] = SHOP.room; NAMES[SHOP.key] = SHOP.name; SHARED[SHOP.room] = () => "wallst"; kit("jewels_shopkit", D);
export const force = { less: null };          // (tests)

// ── the bar beside the tray and the mirror: the piece's name, what he says, two or three things to do ──
css("jewels-bar", `
.jw-bar { position: fixed; z-index: 30; right: max(14px, env(safe-area-inset-right)); top: 50%; width: min(336px, 40vw); transform: translateY(-50%); background: linear-gradient(#fffaf0, #f6ead2); color: #33261a; border-radius: 22px; padding: 14px 16px 12px;
  box-shadow: 0 0 0 3px #c9a227, 0 10px 34px rgba(20, 8, 2, .45); font-family: var(--font); animation: jwIn .28s cubic-bezier(.2, .9, .3, 1.1) both; }
.jw-bar.out { animation: jwOut .2s ease-in both; } @keyframes jwIn { from { opacity: 0; translate: 30px 0; } } @keyframes jwOut { to { opacity: 0; translate: 30px 0; } }
.jw-bar h3 { margin: 0; font: 700 21px/1.15 Georgia, serif; color: #0f3d33; text-wrap: balance; } .jw-bar p { margin: 6px 0 10px; font-size: 14.5px; line-height: 1.35; min-height: 3.9em; } .jw-bar p em { color: #8a6a2c; }
.jw-bar p.her { min-height: 0; margin: -4px 0 10px; font-weight: 700; color: #b0305c; } .jw-bar p.her::before { content: "Lulu: "; opacity: .7; }
.jw-top { display: flex; align-items: center; gap: 8px; } .jw-top h3 { flex: 1; } .jw-tag { background: #0f3d33; color: #f0d070; font-weight: 700; font-size: 12px; border-radius: 99px; padding: 3px 10px; white-space: nowrap; }
.jw-nav { flex: none; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #0f3d33; color: #f0d070; font: 700 24px/1 var(--font); cursor: pointer; } .jw-nav:active { transform: scale(.92); }
.jw-btns { display: flex; flex-wrap: wrap; gap: 8px; } .jw-btns button { flex: 1 1 46%; min-height: 46px; border: 0; border-radius: 14px; background: #e5d5b0; color: #33261a; font: 700 15px/1.15 var(--font); padding: 6px 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; }
.jw-btns button.main { flex-basis: 100%; background: linear-gradient(#d9b23c, #c0931f); color: #2a1a05; } .jw-btns button.on { outline: 3px solid #0f3d33; outline-offset: 2px; } .jw-btns button:active { transform: scale(.97); } .jw-btns .ic { width: 18px; height: 18px; }
@media (max-aspect-ratio: 1/1) { .jw-bar { left: 10px; right: 10px; top: auto; bottom: max(12px, env(safe-area-inset-bottom)); width: auto; transform: none; } .jw-bar p { min-height: 2.7em; } @keyframes jwIn { from { opacity: 0; translate: 0 40px; } } @keyframes jwOut { to { opacity: 0; translate: 0 40px; } } }
@media (max-height: 460px) { .jw-bar { padding: 9px 12px 9px; width: min(300px, 38vw); } .jw-bar h3 { font-size: 17px; } .jw-bar p { font-size: 13px; margin: 4px 0 7px; min-height: 3.9em; } .jw-btns { gap: 6px; } .jw-btns button { min-height: 38px; font-size: 13.5px; } .jw-nav { width: 38px; height: 38px; } }
body.tv .jw-bar { width: 520px; padding: 24px; } body.tv .jw-bar h3 { font-size: 32px; } body.tv .jw-bar p { font-size: 22px; } body.tv .jw-btns button { font-size: 22px; min-height: 64px; }
body.jw-busy #touch, body.jw-busy .hud-slot.right { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .jw-bar, .jw-bar.out { animation: none; } }
`);
export const BAR = { el: null, btns: [], at: 0, act: null };
/** A small card beside the picture: { name, tag, line, nav, btns: [{ id, label, main }] } ; press(id) is called for a tap, or for ✕ on the lit one */
export function bar(o, press) {
    let e = BAR.el; if (!e) { e = BAR.el = document.createElement("div"); e.className = "jw-bar"; document.body.append(e); document.body.classList.add("jw-busy"); e.addEventListener("click", ev => { const b = ev.target.closest("[data-jw]"); if (b && BAR.act) { ev.stopPropagation(); BAR.act(b.dataset.jw); } }); e.addEventListener("pointerdown", ev => ev.stopPropagation()); }
    const same = BAR.btns.map(b => b.id).join() === o.btns.map(b => b.id).join(); if (!same) BAR.at = 0; BAR.btns = o.btns; BAR.act = press; const pad = input.device !== "touch";
    e.innerHTML = `<div class="jw-top">${o.nav ? `<button class="jw-nav" data-jw="prev" aria-label="The one before">‹</button>` : ""}<h3>${o.name}</h3>${o.tag ? `<span class="jw-tag">${o.tag}</span>` : ""}${o.nav ? `<button class="jw-nav" data-jw="next" aria-label="The next one">›</button>` : ""}</div><p>${String(o.line).replace(/\*([^*]+)\*/g, "<em>$1</em>")}</p>${o.her ? `<p class="her">${String(o.her).replace(/\*([^*]+)\*/g, "<em>$1</em>")}</p>` : ""}<div class="jw-btns">${o.btns.map((b, i) => `<button data-jw="${b.id}" class="${b.main ? "main" : ""}${pad && i === BAR.at ? " on" : ""}">${pad && i === BAR.at ? glyph("confirm") + " " : ""}${b.label}</button>`).join("")}</div>`;
}
export function barOff() { const e = BAR.el; if (!e) return; BAR.el = null; BAR.btns = []; BAR.act = null; document.body.classList.remove("jw-busy"); e.classList.add("out"); setTimeout(() => e.remove(), 220); }
/** the pad and the keys on it → what was pressed, or null */
export function barKeys(P) { const B = BAR.btns; if (!BAR.el || !B.length) return null; const mv = P.down ? 1 : P.up ? -1 : 0; if (mv) { BAR.at = (BAR.at + mv + B.length) % B.length; return "focus"; } if (P.navLeft || P.left) return "prev"; if (P.navRight || P.right) return "next"; if (P.confirm || P.interact) return B[BAR.at].id; if (P.back) return "back"; return null; }

// ── the trays ──
const SIZE = { n: 0.30, e: 0.13, h: 0.21, p: 0.115, b: 0.15, w: 0.15, r: 0.15 }, STEP = { neck: 0.30, head: 0.235, hand: 0.205, pin: 0.21 };
const ask = (rt, p) => Math.round(p.price * (rt.data.less[p.id] || 1) / 10) * 10;
const priceLine = (p, n) => pick(p.price >= 14000 ? L.big : L.price)(fmt(n) + (n === 1 ? " coin" : " coins"));
const sighs = () => { tone(300, 0.7, "sine", 0.05, 170); noise(0.7, 0.035, 700); };
async function tray(rt, T, start = null) {
    const M = await loadPieces(); if (rt.disposed) return; const list = PIECES.filter(p => T.places.includes(placeOf(p.id))).sort((a, b) => T.places.indexOf(placeOf(a.id)) - T.places.indexOf(placeOf(b.id)) || a.price - b.price), cx = T.x - 0.96, step = STEP[T.id], x = i => cx + (i - (list.length - 1) / 2) * -step, g = new THREE.Group(), k = rt.byId.k, d = rt.byId.d;
    // (she stands on the customer's side: from there "left to right" is falling x)
    const board = new THREE.Mesh(rt.own(new THREE.BoxGeometry(list.length * step + 0.12, 0.025, 0.36)), rt.own(new THREE.MeshStandardMaterial({ color: "#5b2a4e", roughness: 0.95 }))), rim = new THREE.Mesh(rt.own(new THREE.BoxGeometry(list.length * step + 0.17, 0.018, 0.41)), rt.own(new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.5 }))); board.position.set(cx, 0.016, 0); rim.position.set(cx, 0.008, 0); g.add(rim, board);
    const st = list.map((p, i) => { const s = standOf(M, p.id, SIZE[placeOf(p.id)]); s.position.set(x(i), 0.028, 0); s.rotation.y = Math.PI; g.add(s); return s; }); g.position.set(0, TOP - 0.35, CZ - 0.02); rt.add(g);
    let hers = ""; let i = Math.max(0, start ? list.findIndex(p => p.id === start) : 0), said = null, asked = rt.data.asked, up = 0, out = false, t = 0, spin = 0, onHer = false, stop = null, busy = 0, first = true; const o = rt.lulu.obj, home = k ? { x: k.p.obj.position.x } : null, base = ctx.clothes.current(), cam = rt.set.camera, fov0 = cam.fov, to = new THREE.Vector3(), look = new THREE.Vector3();
    const P0 = () => list[i], wearing = id => worn()[placeOf(id)] === id;
    const paint = line => { const p = P0(), mine = has(p.id), n = ask(rt, p), known = asked[p.id]; if (line) said = line; const b = [];
        if (mine) { b.push(!here(p.id) ? null : wearing(p.id) ? { id: "off", label: "Take it off", main: true } : { id: "on", label: "Put it on", main: true }); if (!onHer && here(p.id)) b.push({ id: "try", label: "See it in the mirror" }); if (onHer) b.push({ id: "tray", label: "‹ Back to the tray" }); }
        else if (!onHer) { b.push({ id: "try", label: "Try it on", main: true }, known ? { id: "buy", label: `Buy it · ${fmt(n)} 💰` } : { id: "ask", label: "Ask the price" }); }
        else { b.push(known ? { id: "buy", label: `Buy it · ${fmt(n)} 💰`, main: true } : { id: "ask", label: "Ask the price", main: true }); if (known) b.push({ id: "less", label: "Ask for less" }); b.push({ id: "tray", label: "‹ Back to the tray" }); }
        if (!onHer) b.push({ id: "done", label: "‹ Put the tray away" }); bar({ name: p.name, tag: mine ? "Yours" : known ? `${fmt(n)}` : "", line: said || p.line, her: onHer ? hers : "", nav: list.length > 1, btns: b.filter(Boolean) }, press); };
    const show = () => { const p = P0(), w = worn(), pl = placeOf(p.id); w[pl] = p.id; const c = codeOf(Object.fromEntries(Object.entries(w).map(([a, id]) => [a, +id.slice(1)]))); dress(o, { ...base, jw: c }); if (o.userData.doll == null && ctx.jewels.hangNear) ctx.jewels.hangNear(o, c); };
    const mirror = v => { if (v === onHer) return; onHer = v; rt.luluPose = v ? { mood: "smile" } : null; if (v) { show(); stop = lens(rt, () => BAR.el, () => placeOf(P0().id)); S.tried = (S.tried | 0) + 1; saveSoon(); hers = pick(P0().heavy ? L.heavy : L.mirror); tone(1500, 0.16, "sine", 0.05, 2100); } else { if (stop) stop(); stop = null; rt.camFn = trayCam; dress(o); } emit("jewels:try", { id: P0().id, on: v }); };
    const go = n => { i = (i + n + list.length) % list.length; said = null; sfx.click(); if (onHer) { hers = pick(P0().heavy ? L.heavy : L.mirror); show(); emit("jewels:try", { id: P0().id, on: true }); } paint(); };
    const press = id => {
        if (busy > 0 || out) return; const p = P0(), n = ask(rt, p);
        if (id === "prev" || id === "next") return go(id === "next" ? 1 : -1); if (id === "back") { if (onHer) { mirror(false); paint(); } else out = true; return; } if (id === "done") { out = true; return; }
        if (id === "try") { mirror(true); said = null; return paint(); } if (id === "tray") { mirror(false); said = null; return paint(); }
        if (id === "on" || id === "off") { if (id === "on") putOn(p.id, "shop"); else takeOff(placeOf(p.id), "shop"); sfx.clink(); if (onHer) mirror(false); return paint(id === "on" ? pick(L.bought) : L.clean); }
        if (id === "ask") { asked[p.id] = 1; sighs(); busy = 0.55; if (k) k.p.act("sigh"); paint(pick(L.sigh)); rt.wait(0.95).then(() => { if (!rt.disposed && !out && P0() === p) { paint(priceLine(p, ask(rt, p))); tone(520, 0.08, "triangle", 0.08, 392); } }); return; }
        if (id === "less") { if (rt.data.less[p.id]) { sighs(); return paint(pick(L.less.again)); } const yes = force.less != null ? force.less : Math.random() < 0.55; rt.data.less[p.id] = yes ? 0.92 : 1.05; sighs(); if (k) k.p.act(yes ? "facepalm" : "no"); return paint(`${pick(yes ? L.less.yes : L.less.no)} ${fmt(ask(rt, p))}.`); }
        if (id === "buy") {
            if (!canPay(n, "jewels") || !buyExtra("jewels", p.id, n).ok) { sfx.deny(); if (k) k.p.act("shrug"); return paint(pick(L.poor)); }
            give(p.id, n); if (onHer) mirror(false); putOn(p.id, "bought"); sfx.fanfare(); sfx.coin(); if (rt.lulu.act) rt.lulu.act("cheer" in rt.lulu ? "clap" : "clap"); const q = st[i].getWorldPosition(new THREE.Vector3()); rt.burst({ x: q.x, y: q.y + 0.15, z: q.z - 0.1 }, ["#FFFFFF", "#FFE9A8", "#BFE8FF"], 26, 1.5, 0.028); emit("stat", { id: "jewelsBought", n: 1 }); if (k) k.p.act("give"); rt.data.bought = true; return paint(p.box ? L.box : pick(L.bought));
        }
    };
    // a finger on the tray: a tap on a piece picks it (on the one that's up: she tries it on), a swipe goes along
    let fx = null, fy = 0; const v3 = new THREE.Vector3(), fDown = e => { fx = e.target.closest && e.target.closest(".jw-bar, button") ? null : e.clientX; fy = e.clientY; }, fUp = e => { if (fx == null || onHer || out) { fx = null; return; } const dx = e.clientX - fx, moved = Math.hypot(dx, e.clientY - fy); fx = null; if (Math.abs(dx) > 40) return press(dx < 0 ? "next" : "prev"); if (moved > 14) return; let b = -1, bd = 90; st.forEach((s, j) => { s.getWorldPosition(v3); v3.y += SIZE[placeOf(list[j].id)] * 0.5; v3.project(cam); if (v3.z > 1) return; const d2 = Math.hypot((v3.x + 1) / 2 * innerWidth - e.clientX, ((1 - v3.y) / 2 * innerHeight - e.clientY) * 0.6); if (d2 < bd) { bd = d2; b = j; } }); if (b < 0) return; if (b === i) { const q = P0(); return press(has(q.id) && wearing(q.id) ? "off" : "try"); } go(b - i); };
    const trayCam = (r, dt, snap) => { const q = snap ? 1 : 1 - Math.exp(-dt * 5.5), port = innerHeight > innerWidth, px = x(i), s = SIZE[placeOf(P0().id)], dist = (port ? 0.95 : 0.80) * (s > 0.25 ? 1.12 : s < 0.14 ? 0.72 : 0.9); to.set(px + (port ? 0 : -0.10 * dist), TOP + 0.10 + s * 0.5 + dist * 0.42, CZ - dist); look.set(px + (port ? 0 : -0.10 * dist), TOP + s * 0.5 - (port ? 0.10 * dist : 0), CZ); cam.position.lerp(to, q); r.camLook.lerp(look, q); cam.lookAt(r.camLook); cam.fov += ((port ? 44 : 38) - cam.fov) * q; cam.updateProjectionMatrix(); return true; };
    await rt.runMode({
        start() { addEventListener("pointerdown", fDown); addEventListener("pointerup", fUp); sfx.click(); noise(0.25, 0.05, 420); paint(); solid(rt); rt.camFn = trayCam; },
        update(r, dt, P) {
            t += dt; busy = Math.max(0, busy - dt); if (out) { up = Math.max(0, up - dt * 4); g.position.y = TOP - 0.35 + 0.35 * up; if (up <= 0) return true; return false; } up = Math.min(1, up + dt * 3); const e = 1 - (1 - up) ** 3; g.position.y = TOP - 0.35 + 0.35 * e; spin += dt;
            st.forEach((s, j) => { const a = j === i, k2 = a ? 1.18 : 1; s.scale.setScalar(s.scale.x + (k2 - s.scale.x) * Math.min(1, dt * 9)); s.position.y = 0.028 + (a ? 0.012 : 0) * e; s.rotation.y = Math.PI + (a ? Math.sin(spin * 1.1) * 0.42 : 0); s.visible = !(onHer && a); });
            if (k) { const want = x(i) * 0.55 + cx * 0.45 + 0.5, dx = want - k.p.obj.position.x; if (Math.abs(dx) > 0.06) { k.p.obj.position.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 1.5); k.pose = { walk: 1.1 }; k.p.obj.rotation.y += Math.atan2(Math.sin((dx > 0 ? Math.PI / 2 : -Math.PI / 2) - k.p.obj.rotation.y), Math.cos((dx > 0 ? Math.PI / 2 : -Math.PI / 2) - k.p.obj.rotation.y)) * Math.min(1, dt * 8); } else { k.pose = {}; k.p.face(px(), CZ, dt, 5); } } first = false;
            const a = barKeys(P); if (a === "focus") paint(); else if (a) press(a); return false;
            function px() { return x(i); }
        },
        stop() { removeEventListener("pointerdown", fDown); removeEventListener("pointerup", fUp); rt.luluPose = null; if (onHer) { onHer = false; if (stop) stop(); } rt.camFn = null; cam.fov = fov0; cam.updateProjectionMatrix(); barOff(); g.removeFromParent(); if (!rt.disposed) dress(o); rt.lulu.hand = null; if (k) { k.pose = {}; k.home2 = home; } },
    });
    if (rt.disposed) return; if (k) k.p.face(o.position.x, o.position.z, 1, 8); rt.faceTo = null; if (!rt.data.bought && !rt.data.dv && d && Math.random() < 0.6) { rt.data.dv = 1; rt.bubble(pick(L.dovi), d.p.obj, 2.4); }
}

// ── the two doors ──
function doors(rt) {
    const G = rt.data.gate = { in: 0, out: 0, want: 0, t: 0, asked: false, said: false, col: { id: "inner", x0: -LOCK.x, x1: LOCK.x, z0: LOCK.z1 - 0.08, z1: LOCK.z1 + 0.08, on: true }, hot: null }; rt.cols.push(G.col); const k = rt.byId.k;
    const buzz = async () => { if (G.asked) return; G.asked = true; if (S.ban > S.days) { rt.bubble(pick(L.gate.banned), k.p.obj, 2.8); k.p.act("no"); G.no = true; return; } const v = shine(), c = S.visits <= 1 ? L.gate.first : v >= 4 ? L.gate.rich : S.spent > 0 ? L.gate.known : L.gate.any, line = rt.data.gateLine || pick(c); rt.bubble(line, k.p.obj, 2.6); k.p.lookAt(rt.lulu.obj.position.x, rt.lulu.obj.position.z, 4); await rt.wait(rt.data.gateWait || (S.spent > 0 ? 0.9 : 1.5)); if (rt.disposed) return; k.p.act("reach"); await rt.wait(0.35); if (rt.disposed) return; for (let i = 0; i < 9; i++) tone(118, 0.05, "square", 0.07, 112, i * 0.05); G.want = 1; };
    G.hot = rt.hot({ id: "buzzer", x: 0.55, z: LOCK.z1 - 0.55, r: 1.5, label: "Press the buzzer", enabled: () => !G.want && rt.lulu.obj.position.z < LOCK.z1 && !G.asked, action: () => { for (let i = 0; i < 4; i++) tone(140, 0.05, "square", 0.05, 130, i * 0.05); rt.lulu.act("reach"); return buzz(); } });
    G.buzz = buzz; rt.wait(3.4).then(() => { if (!rt.disposed) buzz(); });          // (nobody has to find a button to get in)
}
function doorTick(rt, dt) {
    const G = rt.data.gate; if (!G) return; const z = rt.lulu.obj.position.z, inside = z > LOCK.z1 + 0.35, box = z < LOCK.z1 - 0.3; if (inside && !G.been) { G.been = true; }
    // (one at a time: in the box on her way out, the inner one shuts behind her before the outer one opens)
    if (G.been && box && G.want) { G.want = 0; G.leaving = true; if (S.visits <= 2 && !G.both) { G.both = true; rt.bubble(L.gate.both, rt.byId.k.p.obj, 3.4); } } if (G.been && !box && !G.want) { G.want = 1; G.leaving = false; } const w = G.want ? 1 : 0; G.in += Math.sign(w - G.in) * Math.min(Math.abs(w - G.in), dt * 2.6); G.out += ((G.leaving && G.in < 0.03 ? 1 : 0) - G.out) * Math.min(1, dt * 7); G.col.on = G.in < 0.7 && !(G.been && Math.abs(z - LOCK.z1) < 0.5); const e = G.in * G.in * (3 - 2 * G.in); rt.data.inner.position.x = -2.0 * e; rt.data.outer.position.x = 2.0 * G.out;
}

/** his glasses, half way down his nose: he looks over them */
function glasses(rt, q) {
    const p = q.p, B = p.bones && p.bones.Head || p.limbs.Head || p.limbs.Body; if (!B) return; p.obj.updateMatrixWorld(true); const inv = p.obj.matrixWorld.clone().invert(), b = new THREE.Box3(), v = new THREE.Vector3(); let n = 0; p.obj.traverse(o => { if (!o.isMesh || !/eye/i.test((o.material && o.material.name) || "")) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); b.expandByPoint(v.applyMatrix4(o.matrixWorld).applyMatrix4(inv)); n++; } });
    const y = n ? (b.min.y + b.max.y) / 2 - 0.045 : 1.505, z = n ? b.max.z + 0.018 : 0.2, x = n ? Math.max(0.05, (b.max.x - b.min.x) * 0.32) : 0.07, g = new THREE.Group(), m = rt.own(new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.3, metalness: 0.6 })), t = rt.own(new THREE.TorusGeometry(0.036, 0.005, 6, 18)), c = rt.own(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 5)); for (const s of [-1, 1]) { const o = new THREE.Mesh(t, m); o.position.set(s * x, 0, 0); g.add(o); } const br = new THREE.Mesh(c, m); br.rotation.z = Math.PI / 2; g.add(br); g.name = "Glasses";
    const M = new THREE.Matrix4().makeTranslation(0, y, z).premultiply(p.obj.matrixWorld); M.premultiply(B.matrixWorld.clone().invert()).decompose(g.position, g.quaternion, g.scale); B.add(g);
}

/** more business at the counter: { id, order, label(rt), when(rt), run(rt) } */
export const BUSINESS = []; export const addBusiness = b => { BUSINESS.push(b); BUSINESS.sort((x, y) => (x.order || 50) - (y.order || 50)); };
export const say = (rt, line, who = "k") => rt.say(WHO[who], line, { ...FACE[who], person: rt.byId[who] });
async function talk(rt) {
    const l = BUSINESS.filter(b => { try { return !b.when || b.when(rt); } catch (e) { return false; } }); if (!l.length) return say(rt, pick(L.kar));
    for (let first = true; !rt.disposed; first = false) { const i = await rt.choose(WHO.k, first ? pick(["Sit. Don't sit. What is it?", "*puts down the loupe* …Yes.", "Talk. I listen with this ear, the other one is for the door."]) : "What else?", [...l.map(b => (typeof b.label === "function" ? b.label(rt) : b.label)), "‹ Nothing, thanks"], { ...FACE.k, person: rt.byId.k }); const b = l[i]; if (!b) return; if ((await b.run(rt)) === "stop") return; }
}
defineInterior({
    id: SHOP.room, needs: () => !!PRE.M, name: "Karatnik's", short: "the jeweler", emoji: "💎", title: "💎 KARATNIK", tagline: "diamonds · gold · sighs", model: "jewels_shopkit", models: ["npcMan"], music: "../story-relax.mp3", light: "indoor", sky: "#0d2e27", ceil: H - 0.3,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.3, z1: D / 2 - 0.35 }, cam: { dist: 4.6, height: 2.6, lookY: 0.7 },
    build(rt) {
        rt.data.less = {}; rt.data.asked = {}; S.visits = (S.visits | 0) + 1; saveSoon(); const M = PRE.M; buildSet(rt, M);
        rt.person("k", "npcMan", { x: -0.6, z: 2.75, ry: Math.PI }, { name: WHO.k, colors: { Top: "#3a2c24", Bottom: "#241c17", Hair: "#c9c4bb" } }); rt.person("d", "npcMan", { x: -4.25, z: 2.95, ry: Math.PI * 0.82 }, { name: WHO.d, colors: { Top: "#3f6b8c", Bottom: "#2b3640", Hair: "#5d3a1f" }, scale: 0.97 }); glasses(rt, rt.byId.k); doors(rt);
        for (const T of TRAYS) rt.hot({ id: "tray_" + T.id, x: T.x - 0.96, z: CZ - 0.75, r: 1.05, label: T.label, action: r => tray(r, T) });
        rt.hot({ id: "talk", x: 3.05, z: CZ - 0.8, r: 1.0, who: "k", label: "💬 Mr. Karatnik", action: r => talk(r) }); rt.hot({ id: "dovi", x: -4.35, z: CZ - 0.75, r: 0.85, label: "💬 Dovi", action: r => say(r, pick(L.dovi), "d") });
        rt.every(11, 17, r => { if (r.busy || r.mode) return; const d = r.byId.d, k = r.byId.k; if (Math.random() < 0.55 && d) { d.p.act("reach", 1.4); r.bubble(pick(L.dovi), d.p.obj, 2.2); r.wait(1.5).then(() => { if (!r.disposed && !r.mode) r.bubble(pick(["Dovi.", "DOVI.", "Dovi, hands."]), k.p.obj, 1.6); }); } else r.bubble(pick(L.kar), k.p.obj, 3); }, { first: 9 });
        rt.data.home = { x: rt.byId.k.p.obj.position.x, z: rt.byId.k.p.obj.position.z }; for (const f of HOOKS) try { f(rt); } catch (e) { console.error("[jewels] room", e); }
    },
    tick(rt, dt) { doorTick(rt, dt); },
});
/** the room needs the pieces' shapes: fetched on the way in (index.js › walk in), or it waits at the door */
export const PRE = { M: null }; export const ready = () => loadPieces().then(m => { PRE.M = m; return m; });
export const HOOKS = []; export const shopDebug = { tray, talk, force, BAR, ask, doorTick };
export { POSES };
