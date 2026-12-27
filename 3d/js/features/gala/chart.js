// features/gala/chart.js — 🪑 THE SEATING CHART, on the real tables from above. Twelve faces, four tables, three chairs each. A thumb drags a
// face to a table (or taps a face, then a table); a stick picks one up and puts it down; a mouse does both. Who's picked up shows whose face
// they can't look at, and why. A table that won't work looks it. Any chart may be used: the fight is hers to have.
import * as THREE from "three";
import { css } from "../../core/ctx.js";
import { input } from "../../input.js";
import { phoneEdges } from "../../hud.js";
import { snd } from "../ruckus/sound.js";
import { tone } from "../interiors/fx.js";
import { TABLES, L } from "./data.js";
import { judge, minds, SEATS } from "./rules.js";
import { AT, seatAt } from "./hall.js";

css("galachart", `
#gaChart { position: fixed; inset: 0; z-index: 8; display: none; user-select: none; -webkit-user-select: none; touch-action: none; font-family: var(--font, Fredoka, Arial, sans-serif); color: #2B1B2E; }
#gaChart.on { display: block; animation: gaIn .35s ease-out; } @keyframes gaIn { from { opacity: 0; } }
body.ga-chart #hud .hud-top, body.ga-chart #hud .int-chip, body.ga-chart #stickZone, body.ga-chart .touch-hand, body.ga-chart #hud .pill { opacity: 0 !important; pointer-events: none !important; }
#gaChart button { font: inherit; color: inherit; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: none; }
body.lulu-interior.touch.ga-chart #touchExtra { left: max(10px, env(safe-area-inset-left)) !important; right: auto !important; top: max(8px, env(safe-area-inset-top)) !important; bottom: auto !important; z-index: 9; }
body.lulu-interior.touch.ga-chart #tx_intUp { transform: scale(.72); transform-origin: top left; }
#gaChart .tray { transition: height .2s; position: absolute; border-radius: 20px; background: #FFF8EA; border: 3px solid #2B1B2E; box-shadow: 0 4px 0 #2B1B2E; }
#gaChart .seat { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; border: 3px dashed rgba(43,27,46,.55); background: rgba(255,255,255,.55); transition: transform .15s, background .15s; }
#gaChart .seat.sel { border: 4px solid #FFC107; background: #FFF3C4; transform: scale(1.18); }
#gaChart .tag { position: absolute; transform: translate(-50%, -50%); font-weight: 800; font-size: 12px; letter-spacing: .04em; background: #2B1B2E; color: #FFE3A3; border-radius: 9px; padding: 4px 9px; pointer-events: auto; transition: background .2s; }
#gaChart .tag.no { background: #C62828; color: #fff; } #gaChart .tag.over { background: #FFC107; color: #2B1B2E; }
#gaChart .face { position: absolute; width: var(--f, 52px); height: var(--f, 52px); margin: calc(var(--f, 52px) / -2) 0 0 calc(var(--f, 52px) / -2); left: 0; top: 0; border-radius: 50%; border: 3px solid #2B1B2E; background: #E9DCC3; box-shadow: 0 3px 0 rgba(43,27,46,.8); transition: transform .22s cubic-bezier(.3,1.4,.5,1), border-color .2s, box-shadow .2s; will-change: transform; }
#gaChart .face canvas { width: 100%; height: 100%; border-radius: 50%; display: block; pointer-events: none; }
#gaChart .face.drag { transition: none; z-index: 5; box-shadow: 0 10px 16px rgba(0,0,0,.35); }
#gaChart .face.sel { border-color: #FFC107; box-shadow: 0 0 0 4px #FFC107, 0 4px 0 4px rgba(43,27,46,.8); z-index: 3; } #gaChart .face.foc { box-shadow: 0 0 0 4px #fff, 0 4px 0 4px rgba(43,27,46,.8); z-index: 4; }
#gaChart .face.bad { border-color: #E53935; background: #FFCDD2; } #gaChart .face.bad canvas { animation: gaShake .5s linear infinite; } #gaChart .face.good { border-color: #2E9E57; background: #C8E6C9; } #gaChart .face.foe { box-shadow: 0 0 0 4px #E53935; } #gaChart .face.pal { box-shadow: 0 0 0 4px #43A047; }
#gaChart .face i { position: absolute; right: -7px; top: -8px; width: 24px; height: 24px; display: none; } #gaChart .face.bad i.b, #gaChart .face.good i.g { display: block; }
@keyframes gaShake { 0%, 100% { rotate: 0deg; } 25% { rotate: -5deg; } 75% { rotate: 5deg; } }
#gaChart .card { touch-action: pan-y; transition: top .2s, height .2s; position: absolute; background: #FFF8EA; border: 3px solid #2B1B2E; border-radius: 18px; box-shadow: 0 4px 0 #2B1B2E; padding: 8px 12px; overflow: hidden auto; font-size: 13.5px; line-height: 1.22; }
#gaChart .card h4 { margin: 0 0 5px; font-size: 17px; font-weight: 800; } #gaChart .card p { margin: 0; font-weight: 600; }
#gaChart .card.tight { font-size: 12.3px; line-height: 1.14; padding: 5px 10px; } #gaChart .card.tight h4 { font-size: 15px; margin-bottom: 2px; } #gaChart .card.tight .row { margin-top: 3px; gap: 7px; } #gaChart .card.tight .row canvas { width: 26px; height: 26px; }
#gaChart .card.more { box-shadow: 0 4px 0 #2B1B2E, inset 0 -20px 14px -13px rgba(43,27,46,.35); }
#gaChart .row { text-align: left; display: flex; gap: 8px; align-items: center; margin-top: 5px; font-weight: 600; } #gaChart .row canvas, #gaChart .row b { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 3px solid #E53935; background: #FFCDD2; } #gaChart .row.pal canvas { border-color: #43A047; background: #C8E6C9; }
#gaChart .row.two canvas + canvas { margin-left: -18px; }
#gaChart .row b { width: auto; height: auto; border-radius: 8px; padding: 3px 7px; font-size: 11px; font-weight: 800; background: #C62828; color: #fff; border-color: #C62828; }
#gaChart .go { position: absolute; border-radius: 16px; border: 3px solid #2B1B2E; box-shadow: 0 4px 0 #2B1B2E; font-weight: 800; font-size: 16px; min-height: 46px; background: #FFF3DC; transition: transform .1s, background .2s, opacity .2s; }
#gaChart .go:active { transform: translateY(3px); box-shadow: 0 1px 0 #2B1B2E; } #gaChart .go.main { background: #FFC107; } #gaChart .go.off { opacity: .45; } #gaChart .go.foc { outline: 4px solid #fff; outline-offset: 1px; }
body.tv #gaChart .card { font-size: 20px; } body.tv #gaChart .card h4 { font-size: 26px; } body.tv #gaChart .go { font-size: 24px; } body.tv #gaChart .tag { font-size: 18px; }
`);
const BOLT = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#E53935" stroke="#2B1B2E" stroke-width="2"/><path d="M13.5 4 7.5 13h4l-1.5 7 6.5-9.5h-4z" fill="#FFF176"/></svg>`, HEART = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#43A047" stroke="#2B1B2E" stroke-width="2"/><path d="M12 18 6.5 12.4a3.4 3.4 0 0 1 5.5-3.8 3.4 3.4 0 0 1 5.5 3.8z" fill="#fff"/></svg>`;
const el = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html) e.innerHTML = html; return e; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const copy = c => { const n = document.createElement("canvas"); n.width = n.height = 96; if (c) n.getContext("2d").drawImage(c, 0, 0, 96, 96); return n; };
const _v = new THREE.Vector3();
let root = null;

/** G: { ids, seat: [table | −1], feuds, likes, face(id) → canvas, name(id) } → "in" | "her" | "later" */
export async function chart(rt, G) {
    if (root) root.remove(); root = el("div"); root.id = "gaChart"; document.body.appendChild(root); document.body.classList.add("ga-chart");
    // chairs: [guest index | −1] per table (the table is what counts; the chair is where the face goes)
    const chairs = TABLES.map(() => new Array(SEATS).fill(-1)); G.ids.forEach((_, i) => { const t = G.seat[i]; if (t >= 0) { const s = chairs[t].indexOf(-1); if (s >= 0) chairs[t][s] = i; else G.seat[i] = -1; } });
    const tray = el("div", "tray"), card = el("div", "card"), her = el("button", "go", L.chartHer), go = el("button", "go main", L.chartDone), tags = TABLES.map(t => el("button", "tag", t.tag)), seats = TABLES.map(() => Array.from({ length: SEATS }, () => el("button", "seat")));
    root.append(tray, ...tags, ...seats.flat(), card, her, go);
    const faces = G.ids.map((id, i) => { const b = el("button", "face"); b.appendChild(copy(G.face(id))); b.appendChild(el("i", "b", BOLT)); b.appendChild(el("i", "g", HEART)); b.setAttribute("aria-label", G.name(id)); b.dataset.i = i; root.appendChild(b); return b; });
    const S = { sel: -1, foc: null, drag: null, res: null, J: null, key: "", box: {}, px: null, w: 0 }, up = () => innerHeight > innerWidth;

    // ── where everything is ──
    const cam = { h: 14, x: 0, z: 0.9, fov: 40 };
    /** Who's still standing, in order: the tray is as tall as they need (at least a row), the card has the rest. */
    const standing = () => G.ids.map((_, i) => i).filter(i => !whereIs(i)), rowsFor = cols => (!standing().length && !(S.sel >= 0 && input.device !== "touch") ? 0 : Math.max(1, Math.ceil(standing().length / cols)));          // (nobody left standing: no empty box; a stick that holds somebody may still put them back)
    function layout() {
        const W = innerWidth, H = innerHeight, u = up(), sa = 12, E = phoneEdges(), R = Math.max(sa + 4, E.r), Lf = Math.max(10, E.l), sb = Math.max(sa, E.b - 12), CW = Math.min(400, (W - (R > 16 ? R + Lf : 0)) * (R > 16 ? 0.44 : 0.42));          /* (an iPhone on its side: neither the chairs nor "They can come in" under its camera) */ S.w = W + H * 1e4; S.e = E.l + E.r + E.b; const f = u ? Math.min(58, (W - 60) / 6.6) : Math.min(54, H / 7.2, (CW - 24) / 6.1); root.style.setProperty("--f", f + "px"); S.f = f;
        if (u) { const tw = W - 2 * sa, full = f * 2 + 34, cy = H - 58 - sb, ch0 = Math.min(188, H * 0.223), ty = cy - ch0 - 12 - full - 6, r = S.rows = rowsFor(6), th = r > 1 ? full : r ? f + 20 : 0, ch = ch0 + full - th; S.box = { board: [8, 62, W - 8, ty - 8], tray: [sa, ty, tw, th, 6], card: [sa, cy - ch - 6, tw, ch], her: [sa, cy, tw * 0.34, 48], go: [sa + tw * 0.34 + 10, cy, tw * 0.66 - 10, 48] }; }
        else { const cw = CW, x = W - cw - R, cols = 6, r = S.rows = rowsFor(cols), th = r ? f * r + 10 * r + 6 : -9, by = H - 48 - sb; S.box = { board: [Lf, 10, x - 12, H - 10], tray: [x, sa, cw, th, cols], card: [x, sa + th + 9, cw, by - 10 - (sa + th + 9)], her: [x, by, cw * 0.32, 46], go: [x + cw * 0.32 + 9, by, cw * 0.68 - 9, 46] }; }
        const put = (e, b) => { e.style.left = b[0] + "px"; e.style.top = b[1] + "px"; e.style.width = b[2] + "px"; e.style.height = b[3] + "px"; }; tray.style.display = S.rows ? "" : "none"; put(tray, S.box.tray); put(card, S.box.card); put(her, S.box.her); put(go, S.box.go);
        fit(); S.px = null;
    }
    /** The lens straight above, so the four tables fill their part of the picture. */
    function fit() {
        const W = innerWidth, H = innerHeight, [x0, y0, x1, y1] = S.box.board, tan = Math.tan(cam.fov * Math.PI / 360), m = 2.15, X = 3.0 + m, Z0 = -1.5 - m, Z1 = 3.3 + m, kx = 2 * X / (x1 - x0), kz = (Z1 - Z0) / (y1 - y0), k = Math.max(kx, kz);          // (metres a pixel)
        cam.h = k * H / (2 * tan) + 0.76; cam.x = ((x0 + x1) / 2 - W / 2) * k; cam.z = (Z0 + Z1) / 2 + ((y0 + y1) / 2 - H / 2) * k;
    }
    const proj = (x, z, y = 0.9) => { const c = rt.set.camera; _v.set(x, y, z).project(c); return [(_v.x * 0.5 + 0.5) * innerWidth, (-_v.y * 0.5 + 0.5) * innerHeight]; };
    const home = i => { const [x, y, w, h, cols] = S.box.tray, k = Math.max(0, standing().indexOf(i)); return [x + 5 + ((w - 16) / cols) * (k % cols + 0.5), y + (h / S.rows) * (Math.floor(k / cols) + 0.5)]; };
    function place() {
        S.px = TABLES.map((_, t) => Array.from({ length: SEATS }, (_, s) => { const q = seatAt(t, s); return proj(AT[t][0] + (q.x - AT[t][0]) * 0.98, AT[t][1] + (q.z - AT[t][1]) * 0.98); }));
        TABLES.forEach((_, t) => { const p = proj(...AT[t]); tags[t].style.left = p[0] + "px"; tags[t].style.top = p[1] + "px"; seats[t].forEach((e, s) => { e.style.left = S.px[t][s][0] + "px"; e.style.top = S.px[t][s][1] + "px"; }); });
        faces.forEach((e, i) => { if (S.drag && S.drag.i === i && S.drag.moved) return; const [x, y] = posOf(i); e.style.transform = `translate(${x}px, ${y}px)`; });
    }
    const whereIs = i => { for (let t = 0; t < TABLES.length; t++) { const s = chairs[t].indexOf(i); if (s >= 0) return [t, s]; } return null; };
    const posOf = i => { const w = whereIs(i); return w ? S.px[w[0]][w[1]] : home(i); };

    // ── what's true now ──
    function refresh(sound) {
        G.ids.forEach((_, i) => { const w = whereIs(i); G.seat[i] = w ? w[0] : -1; }); const J = S.J = judge(G.ids, G.seat, G.feuds, G.likes), sel = S.sel >= 0 ? G.ids[S.sel] : null;
        faces.forEach((e, i) => { const id = G.ids[i]; e.classList.toggle("bad", J.faces[i] < 0); e.classList.toggle("good", J.faces[i] > 0); e.classList.toggle("sel", S.sel === i); e.classList.toggle("foe", !!sel && G.feuds.some(f => (f.a === sel && f.b === id) || (f.b === sel && f.a === id))); e.classList.toggle("pal", !!sel && G.likes.some(f => (f.a === sel && f.b === id) || (f.b === sel && f.a === id))); });
        const m = sel && minds(sel); tags.forEach((e, t) => e.classList.toggle("no", !!m && TABLES[t].id === m[0])); go.classList.toggle("off", G.seat.some(t => t < 0)); draw(sel); if (S.px) { if (rowsFor(S.box.tray[4]) !== S.rows) { const px = S.px; layout(); S.px = px; if (sel) room(); } place(); } focus(); if (sound) sound();
    }
    function draw(sel) {
        card.textContent = ""; if (!sel) { const J = S.J, all = G.seat.every(t => t >= 0); card.append(el("h4", "", "The chart")); const p = el("p"); p.textContent = S.word || (all ? (J.bad.length ? pick(L.chartSay.bad) : J.grumps.length ? pick(L.chartSay.ok) : L.allGood) : input.device === "touch" ? L.chartHint.touch : L.chart); card.append(p);
            // (everybody sits: who will be sorry, and why. The lightning over a face said that something was wrong, not what)
            if (all && (J.bad.length || J.grumps.length)) { for (const f of J.bad) { const q = el("div", "row foe two"), t = el("span"); t.textContent = f.why; q.append(copy(G.face(f.a)), copy(G.face(f.b)), t); card.append(q); } for (const m of J.grumps) { const q = el("div", "row"), b = el("b"), t = el("span"); b.textContent = TABLES[m.t].tag; t.textContent = m.why; q.append(copy(G.face(m.id)), b, t); card.append(q); } room(); return; }
            card.classList.remove("tight", "more"); S.read = 0; return; }
        const h = el("h4"); h.textContent = G.name(sel); card.append(h); const row = (id, why, c) => { const r = el("div", "row " + c), s = el("span"); s.textContent = why; r.append(copy(G.face(id)), s); card.append(r); };
        for (const f of G.feuds) if (f.a === sel || f.b === sel) row(f.a === sel ? f.b : f.a, f.why, "foe"); const m = minds(sel); if (m) { const r = el("div", "row"), b = el("b"), s = el("span"); b.textContent = TABLES.find(t => t.id === m[0]).tag; s.textContent = m[1]; r.append(b, s); card.append(r); }
        for (const f of G.likes) if (f.a === sel || f.b === sel) row(f.a === sel ? f.b : f.a, f.why, "pal"); if (card.children.length === 1) { const p = el("p"); p.textContent = "Sits anywhere. Eats anything. I wish I had twelve of them."; card.append(p); } room();
    }
    /** All of it in the card: smaller first; if that isn't enough it scrolls (by a finger, and slowly by itself for a stick). */
    function room() { card.classList.remove("tight", "more"); card.scrollTop = 0; S.read = 0; const over = () => card.scrollHeight > S.box.card[3] - 5; if (over()) card.classList.add("tight"); if (over()) { card.classList.add("more"); S.read = 0.001; } }
    const thunk = () => tone(320, 0.07, "triangle", 0.12, 200), lift = () => tone(420, 0.06, "sine", 0.08, 640);
    /** Guest i to table t (chair s, or the first free one, or the nearest to x, y): whoever sat there goes where i came from. */
    function sit(i, t, s = -1, x = null, y = null) {
        const from = whereIs(i); if (from && from[0] === t && s < 0) return refresh(thunk); if (s < 0) { s = chairs[t].indexOf(-1); if (s < 0) { let b = 1e9; S.px[t].forEach((p, k) => { const d = x == null ? k : Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; s = k; } }); } }
        const other = chairs[t][s]; if (from) chairs[from[0]][from[1]] = -1; chairs[t][s] = i; if (other >= 0 && other !== i && from) chairs[from[0]][from[1]] = other; S.word = ""; S.sel = -1; const was = S.J.bad.length; refresh(thunk);
        const bad = S.J.bad.length > was || S.J.faces[i] < 0; if (bad) { snd("slap"); S.word = pick(L.chartSay.bad); draw(null); } else if (!chairs[t].includes(-1)) { S.word = S.J.bad.some(f => f.t === t) || (S.J.bad.length && G.seat.every(q => q >= 0)) ? pick(L.chartSay.bad) : S.J.good.some(f => f.t === t) ? pick(L.chartSay.good) : pick(L.chartSay.ok); if (G.seat.every(q => q >= 0) && !S.J.bad.length && !S.J.grumps.length) { S.word = L.allGood; snd("crack"); } draw(null); }
    }
    const stand = i => { const w = whereIs(i); if (w) chairs[w[0]][w[1]] = -1; S.sel = -1; refresh(lift); };

    // ── a finger, a mouse ──
    const tableAt = (x, y) => { let b = -1, d0 = S.f * 1.9 + 14; S.px && TABLES.forEach((_, t) => { const p = proj(...AT[t]), d = Math.hypot(p[0] - x, p[1] - y); if (d < d0) { d0 = d; b = t; } S.px[t].forEach(q => { const e = Math.hypot(q[0] - x, q[1] - y); if (e < Math.min(d0, S.f)) { d0 = e; b = t; } }); }); return b; };
    root.addEventListener("pointerdown", e => {
        e.stopPropagation(); S.foc = null; const f = e.target.closest(".face"); if (f) { e.preventDefault(); const i = +f.dataset.i; S.drag = { i, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; try { root.setPointerCapture(e.pointerId); } catch (x) { /* */ } return; }
        if (e.target.closest(".go")) return; if (S.sel >= 0) { const t = tableAt(e.clientX, e.clientY); if (t >= 0) { e.preventDefault(); sit(S.sel, t, -1, e.clientX, e.clientY); return; } if (!e.target.closest(".card")) { S.sel = -1; refresh(); } }
    });
    root.addEventListener("pointermove", e => { const D = S.drag; if (!D || D.id !== e.pointerId) return; if (!D.moved && Math.hypot(e.clientX - D.x, e.clientY - D.y) > 7) { D.moved = true; S.sel = D.i; S.word = ""; refresh(lift); faces[D.i].classList.add("drag"); } if (D.moved) { faces[D.i].style.transform = `translate(${e.clientX}px, ${e.clientY - S.f * 0.35}px) scale(1.12)`; const t = tableAt(e.clientX, e.clientY - S.f * 0.35); tags.forEach((q, k) => q.classList.toggle("over", k === t)); } });
    const drop = e => { const D = S.drag; if (!D || D.id !== e.pointerId) return; S.drag = null; faces[D.i].classList.remove("drag"); tags.forEach(q => q.classList.remove("over")); if (!D.moved) { S.sel = S.sel === D.i ? -1 : D.i; S.word = ""; refresh(lift); return; } const t = e.type === "pointercancel" ? -1 : tableAt(e.clientX, e.clientY - S.f * 0.35); if (t >= 0) sit(D.i, t, -1, e.clientX, e.clientY - S.f * 0.35); else stand(D.i); };
    root.addEventListener("pointerup", drop); root.addEventListener("pointercancel", drop);
    card.addEventListener("pointerdown", () => { if (S.read) S.read = -1e9; });          // (she's reading: hands off)
    const press = b => { if (b === go) { if (G.seat.some(t => t < 0)) { S.word = "Somebody is still standing. They'll stand there all night. They'll write about it."; S.sel = -1; refresh(); snd("squeak"); return; } S.res = "in"; } else S.res = "her"; };
    her.addEventListener("click", () => press(her)); go.addEventListener("click", () => press(go));

    // ── a stick, keys ──
    const items = () => { const L_ = faces.map((e, i) => ({ e, i, p: posOf(i) })); if (S.sel >= 0) return seats.flatMap((r, t) => r.map((e, s) => ({ e: chairs[t][s] >= 0 ? faces[chairs[t][s]] : e, t, s, p: S.px[t][s] }))).concat([{ e: tray, tray: true, p: [S.box.tray[0] + S.box.tray[2] / 2, S.box.tray[1] + S.box.tray[3] / 2] }]); const c = b => [b[0] + b[2] / 2, b[1] + b[3] / 2]; return L_.concat([{ e: her, b: her, p: c(S.box.her) }, { e: go, b: go, p: c(S.box.go) }]); };
    const sameItem = (a, b) => !!a && !!b && (a.i != null ? a.i === b.i : a.t != null ? a.t === b.t && a.s === b.s : a.b ? a.b === b.b : a.tray === b.tray && !!a.tray);
    function focus() { for (const e of root.querySelectorAll(".foc, .seat.sel")) e.classList.remove("foc", "sel"); if (!S.foc || input.device === "touch") return; const it = items().find(q => sameItem(q, S.foc)); if (!it) return; it.e.classList.add(it.e.classList.contains("seat") ? "sel" : "foc"); }
    function move(dx, dy) { const I = items(), cur = I.find(q => sameItem(q, S.foc)); if (!cur) { S.foc = I[0]; focus(); if (I[0].i != null) draw(G.ids[I[0].i]); return; } let b = null, bs = 1e9; for (const q of I) { if (q === cur) continue; const x = q.p[0] - cur.p[0], y = q.p[1] - cur.p[1], along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (along < 6) continue; const s = along + off * 2.2; if (s < bs) { bs = s; b = q; } } if (b) { S.foc = b; tone(520, 0.03, "sine", 0.05, 560); focus(); if (S.sel < 0) draw(b.i != null ? G.ids[b.i] : null); } }

    const cam3 = rt.set.camera, fov0 = cam3.fov, up0 = cam3.up.clone(); const wasFn = rt.camFn; layout();
    const eye = new THREE.Vector3(), from = cam3.position.clone(), qa = cam3.quaternion.clone(), qb = new THREE.Quaternion(), M = new THREE.Matrix4(); let k = 0;
    M.lookAt(new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1)); qb.setFromRotationMatrix(M);
    rt.camFn = (r, dt, snap) => { k = snap ? 1 : Math.min(1, k + dt / 1.1); const u = k * k * (3 - 2 * k); eye.set(cam.x, cam.h, cam.z); cam3.position.lerpVectors(from, eye, u); cam3.quaternion.slerpQuaternions(qa, qb, u); const f = fov0 + (cam.fov - fov0) * u; if (Math.abs(cam3.fov - f) > 0.01) { cam3.fov = f; cam3.updateProjectionMatrix(); } cam3.updateMatrixWorld(); return true; };
    root.style.visibility = "hidden";
    try {
        await rt.runMode({ up: "LATER", update(r, dt, P) {
            if (k < 1) return false; const E = (S.n = (S.n || 0) + 1) % 15 ? null : phoneEdges(); if (innerWidth + innerHeight * 1e4 !== S.w || (E && E.l + E.r + E.b !== S.e)) {          /* (a phone that is turned tells its new edges a moment after its new size) */ layout(); cam3.position.set(cam.x, cam.h, cam.z); cam3.updateMatrixWorld(); } if (!S.px) { cam3.updateMatrixWorld(); root.style.visibility = ""; root.classList.add("on"); S.px = []; place(); refresh(); }
            const x = (P.navRight || P.right ? 1 : 0) - (P.navLeft || P.left ? 1 : 0), y = (P.navDown || P.down ? 1 : 0) - (P.navUp || P.up ? 1 : 0); if (x || y) move(x, x ? 0 : y);
            if ((P.confirm || P.interact) && input.device !== "touch") { const it = S.foc && items().find(q => sameItem(q, S.foc)); if (!it) move(0, 1); else if (it.b) press(it.b); else if (it.tray) { stand(S.sel); S.foc = null; move(0, 1); } else if (it.t != null) { const i = S.sel; sit(i, it.t, it.s); S.foc = { i }; focus(); } else { S.sel = it.i; const w = whereIs(it.i); S.foc = w ? { t: w[0], s: w[1] } : { t: 0, s: 0 }; refresh(lift); } }
            if (P.back) { if (S.sel >= 0) { const i = S.sel; S.sel = -1; S.foc = { i }; refresh(); } else S.res = "later"; } if (S.read > 0) { S.read += dt; if (S.read > 2.2) { card.scrollTop += dt * 16; if (card.scrollTop + card.clientHeight >= card.scrollHeight - 1) card.classList.remove("more"); } } return !!S.res;
        } });
    } finally { document.body.classList.remove("ga-chart"); if (root) { root.remove(); root = null; } if (!rt.disposed) { cam3.up.copy(up0); cam3.fov = fov0; cam3.updateProjectionMatrix(); rt.camFn = wasFn || null; } }
    return S.res || "later";
}
export const closeChart = () => { document.body.classList.remove("ga-chart"); if (root) { root.remove(); root = null; } };
export const chartDebug = { get on() { return !!root; } };
