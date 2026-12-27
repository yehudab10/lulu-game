// features/power/plaques.js — 🏷️ HER NAME ON THINGS (roadmap 58, landing 2). The owner: "maybe they can even sponsor
// stuff and put their name on a building or yeshiva or shul or something" + "it would need to be server wide and show
// for everyone custom names on buildings just use the current names filter for that".
//
//  • PLACES (data.js): a bench, the bowling league, the shuls' kiddush room / simcha hall, the yeshiva's dormitory, each
//    hospital's wing. Each has ONE bronze plaque on a brick plinth beside its door (a canvas texture, one group per place,
//    built only in the town she's in — 2–4 at a time, nothing always-on elsewhere).
//  • ✋ at a plaque → a short menu (golden rule 13): put my name on it · read it · change what it says (hers) · 🚩 report
//    (someone else's) · not now. Sponsoring = a pure coin SINK (nothing ever comes back), one sponsor a place, held for
//    `hold` real days, then 1.5× takes it; the hospital wings are forever.
//  • THE TEXT she types: the dedication card shows the plaque itself as she types (drawn, live), checked by the SAME filter
//    as usernames (features/accounts/rules.js › checkText — the username's lists, spaces allowed, ≤ 32); a refused text
//    says why in the filter's own words.
//  • THE DINNER: the host's speech that runs long, the journal ad (a drawn page), the plaque goes up spelt wrong — fixed
//    the next real day. No dinners / deals on Shabbos or Yom Tov.
//  • SERVER-WIDE: the relay's /plaques/* (server/plaques.mjs — on branch ci/power-server, NOT deployed). Asleep until
//    GET /plaques/config answers; then everyone's plaques come from the registry and hers is claimed there first. With
//    no registry: hers from her save, friends' from room notes (golden rule 11 (d)) — re-checked by the filter here too.
import * as THREE from "three";
import { ctx, on, emit, css } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { glyph } from "../../input.js";
import { MP_URL } from "../multiplayer/net.js";
import { DOOR as LANES_DOOR } from "../lanes/data.js";
import { checkText } from "../accounts/rules.js";
import { PLACES, SPONSOR, SPONSOR_LINES as SL, DINNER } from "./data.js";
import * as R from "./rules.js";
import { S, live, abroad, holy, herName, now, note } from "./index.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const PQ = { built: [], town: null, friends: new Map(), ribbons: new Map(), log: [] };
const plog = (ev, d = {}) => { PQ.log.push(Object.assign({ ev, t: Date.now() }, d)); if (PQ.log.length > 50) PQ.log.shift(); };
const meId = () => { try { return (ctx.player && ctx.player.id && ctx.player.id()) || "me"; } catch (e) { return "me"; } };

css("power", `
.pw-card { display: flex; align-items: center; gap: 12px; padding: 8px 6px 4px; }
.pw-hat { width: 46px; height: 46px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #8D6E63, #3E2723); display: grid; place-items: center; color: #FFE082; flex: none; }
.pw-hat svg, .pw-hat .ie { width: 26px; height: 26px; }
.pw-who b { display: block; font-size: 20px; } .pw-who small { opacity: .8; }
.pw-ladder { display: flex; gap: 4px; margin: 2px 6px 8px; }
.pw-step { flex: 1; height: 7px; border-radius: 4px; background: rgba(255,255,255,.14); }
.pw-step.on { background: linear-gradient(90deg, #C9A227, #FFE082); } .pw-step.me { box-shadow: 0 0 0 2px #FFE082; }
.pw-dim { opacity: .55; }
.pq-card { max-width: 560px; }
.pq-card h2 { margin-bottom: 2px; } .pq-card .pq-sub { margin: 0 0 6px; opacity: .85; }
.pq-prev { display: block; width: 100%; max-width: 440px; margin: 4px auto 6px; aspect-ratio: 512 / 352; border-radius: 10px; box-shadow: 0 6px 18px rgba(0,0,0,.45); }
.pq-ideas { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 2px 0 6px; }
.pq-ideas .btn { flex: 1 1 140px; max-width: 220px; margin: 0; padding: 7px 10px; font-size: 16px; }
.pq-in { width: 100%; box-sizing: border-box; font: 700 20px var(--font); text-align: center; border-radius: 12px; border: 2px solid #C9A227; background: #fffaf0; color: #3E2723; padding: 7px; }
.pq-in.focus, .pq-in:focus { border-color: #FFB300; box-shadow: 0 0 0 3px rgba(255,179,0,.3); outline: none; }
.pq-why { min-height: 1.3em; margin: 4px 0 2px; font-weight: 700; color: #BF360C; } .pq-why.ok { color: #2E7D32; }
.pq-journal { margin: 4px auto 8px; max-width: 420px; background: #FBF5E6; color: #3E2723; border-radius: 6px; padding: 14px 16px 16px;
  border: 3px double #B8860B; box-shadow: inset 0 0 0 6px #FBF5E6, inset 0 0 0 8px #C9A227, 0 8px 22px rgba(0,0,0,.45); text-align: center; animation: pqIn .5s ease-out; }
.pq-journal .pj-top { letter-spacing: .2em; font: 700 12px Georgia, serif; color: #8D6E63; }
.pq-journal .pj-thx { font: italic 700 22px Georgia, serif; margin: 6px 0 2px; color: #6D4C41; }
.pq-journal .pj-name { font: 700 30px Georgia, serif; color: #4E342E; margin: 4px 0; line-height: 1.1; word-break: break-word; }
.pq-journal .pj-room { font: 600 15px Georgia, serif; } .pq-journal .pj-of { font: italic 13px Georgia, serif; color: #8D6E63; margin-top: 4px; }
.pq-journal .pj-rule { height: 2px; margin: 8px 30px; background: linear-gradient(90deg, transparent, #C9A227, transparent); }
.pq-journal .pj-ads { display: flex; gap: 8px; margin-top: 10px; font: 11px Georgia, serif; color: #6D4C41; }
.pq-journal .pj-ads div { flex: 1; border: 1px solid #D7C39A; padding: 4px; border-radius: 3px; }
@keyframes pqIn { from { transform: translateY(14px) scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
@media (max-width: 420px) { .pq-ideas .btn { flex-basis: 100%; max-width: none; } .pq-journal .pj-name { font-size: 24px; } }
/* the look pass: a phone held sideways / a short window — the plaque on the left, the words + ✓ on the right, no scrolling */
@media (orientation: landscape) and (max-height: 620px) {
  .card.pq-ded { display: grid; grid-template-columns: minmax(0, 44%) minmax(0, 1fr); column-gap: 16px; max-width: min(860px, 96vw); align-items: start; padding-top: 12px; padding-bottom: 12px; }
  .card.pq-ded > * { grid-column: 2; }
  .card.pq-ded > .pq-prev { grid-column: 1; grid-row: 1 / span 6; align-self: center; width: 100%; max-height: calc(100vh - 70px); object-fit: contain; margin: 0; }
  .card.pq-ded h2 { font-size: 22px; margin: 0; } .card.pq-ded .pq-sub { margin: 0 0 4px; font-size: 14px; }
  .card.pq-ded .pq-ideas { gap: 4px; margin: 0 0 4px; } .card.pq-ded .pq-ideas .btn { flex: 1 1 45%; max-width: none; padding: 5px 8px; font-size: 14px; min-height: 0; }
  .card.pq-ded .pq-in { font-size: 17px; padding: 5px; } .card.pq-ded .pq-why { margin: 2px 0; font-size: 14px; }
  .card.pq-ded .menu { margin-top: 2px; gap: 4px; } .card.pq-ded .menu .btn { padding: 7px 10px; font-size: 16px; min-height: 0; }
}
/* the TV: the same two columns at couch distance */
body.tv .card.pq-ded { display: grid; grid-template-columns: minmax(0, 46%) minmax(0, 1fr); column-gap: 28px; max-width: 1500px; align-items: start; }
body.tv .card.pq-ded > * { grid-column: 2; }
body.tv .card.pq-ded > .pq-prev { grid-column: 1; grid-row: 1 / span 6; align-self: center; width: 100%; max-width: none; margin: 0; }
body.tv .card.pq-ded .pq-ideas .btn { flex: 1 1 100%; max-width: none; font-size: 24px; padding: 8px 12px; min-height: 0; }
body.tv .card.pq-ded .pq-in { font-size: 30px; padding: 10px; } body.tv .card.pq-ded .pq-why { font-size: 22px; }
`);

// ══ THE REGISTRY: who is on each place ═══════════════════════════════════════════════════════════════════════════
// precedence: the server's registry (when it's up) › her own save › a friend's room note
const SV = { on: false, base: "", list: new Map(), probeAt: -1e12, listAt: -1e12, town: null, cfg: null };
/** The record on place `id` → { id, text, by, at, price, tier, mine, src } | null */
export function recordOf(id) {
    const P = R.placeById(id);
    if (!P) return null;
    let r = null, src = "";
    if (SV.on && SV.list.has(id)) { r = SV.list.get(id); src = "server"; }
    else if (S.plaques[id]) { r = S.plaques[id]; src = "me"; }
    else if (PQ.friends.has(id)) { r = PQ.friends.get(id); src = "friend"; }
    if (!r) return null;
    const mine = src === "me" || (r.by && (r.by === meId() || r.by === "me"));
    return Object.assign({}, r, { mine, src });
}
/** What the plaque on `id` reads now (misspelt the first day; a reported one: the safe name). */
export function textOf(id, t = now()) {
    const r = recordOf(id);
    if (!r) return "";
    const h = S.hidden[id];
    if (h && h.text === r.text && !r.mine) return h.alt;
    return R.shown(r, t);
}
export const mine = () => PLACES.filter(P => { const r = recordOf(P.id); return r && r.mine; }).map(P => Object.assign({ text: textOf(P.id) }, P));

// ══ THE DRAWING: a bronze plaque on a canvas (the same picture in the world and on the card) ═════════════════════════
function fitFont(g, text, maxW, size, min, face) {
    let s = size;
    for (; s > min; s -= 2) { g.font = `${face.replace("{s}", s)}`; if (g.measureText(text).width <= maxW) break; }
    return s;
}
function wrap2(g, text, maxW, face, size) {
    g.font = face.replace("{s}", size);
    if (g.measureText(text).width <= maxW) return [text];
    const w = text.split(" ");
    for (let k = Math.ceil(w.length / 2); k < w.length; k++) {
        const a = w.slice(0, k).join(" "), b = w.slice(k).join(" ");
        if (g.measureText(a).width <= maxW) return [a, b];
    }
    return [text];
}
/** Paint the plaque for place P with `text` ("" = no name yet) onto 2D context g (W×H, 512×352). */
export function paint(g, P, text, W = 512, H0 = 352) {
    const k = W / 512, H = H0;
    g.save(); g.scale(k, k);
    // the bronze: a warm gradient, a bevelled edge, four bolts
    // (a LIGHT polished bronze — the look pass: from the sidewalk the old dark one was a brown rectangle)
    const bg = g.createLinearGradient(0, 0, 512, 352);
    bg.addColorStop(0, "#F0CF86"); bg.addColorStop(0.45, "#D9AA55"); bg.addColorStop(0.55, "#E4BA68"); bg.addColorStop(1, "#B8873A");
    g.fillStyle = "#5A3A12"; g.fillRect(0, 0, 512, 352);
    g.fillStyle = bg; g.fillRect(8, 8, 496, 336);
    g.strokeStyle = "rgba(255,236,170,.55)"; g.lineWidth = 3; g.strokeRect(22, 22, 468, 308);
    g.strokeStyle = "rgba(60,35,5,.6)"; g.lineWidth = 2; g.strokeRect(26, 26, 460, 300);
    for (const [x, y] of [[40, 40], [472, 40], [40, 312], [472, 312]]) {
        const rg = g.createRadialGradient(x - 2, y - 2, 1, x, y, 9); rg.addColorStop(0, "#FFF0C0"); rg.addColorStop(1, "#6B4614");
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
    }
    // engraved text: a dark cut with a light lip under it
    const cut = (t, y, face, s, a = 1) => {
        g.font = face.replace("{s}", s); g.textAlign = "center"; g.textBaseline = "middle";
        g.globalAlpha = a;
        g.fillStyle = "rgba(255,246,210,.7)"; g.fillText(t, 256, y + 1.6);
        g.fillStyle = "#2B1600"; g.fillText(t, 256, y);
        g.globalAlpha = 1;
    };
    const SERIF = "700 {s}px Georgia, 'Times New Roman', serif", ITAL = "italic 600 {s}px Georgia, serif";
    cut(P.room.toUpperCase(), 66, SERIF, fitFont(g, P.room.toUpperCase(), 420, 30, 16, SERIF));
    // a little rule
    g.fillStyle = "rgba(60,35,5,.55)"; g.fillRect(176, 88, 160, 2); g.fillStyle = "rgba(255,240,190,.5)"; g.fillRect(176, 90, 160, 1);
    if (text) {
        cut(/^in (honou?r|memory) of/i.test(text) ? "is dedicated" : "is dedicated by", 112, ITAL, 20);
        // THE NAME is the plaque: as big as it fits (≤ 66 px — readable from the street), else two big lines
        const s = fitFont(g, text, 440, 66, 34, SERIF);
        let lines = [text], ls = 56;
        if (s < 52) { lines = wrap2(g, text, 440, SERIF, 56); if (lines.length < 2) { lines = wrap2(g, text, 440, SERIF, 44); ls = 44; } }
        if (lines.length === 2) { const a = fitFont(g, lines[0], 440, ls, 30, SERIF), b = fitFont(g, lines[1], 440, ls, 30, SERIF), k2 = Math.min(a, b); cut(lines[0], 164, SERIF, k2); cut(lines[1], 164 + k2 * 1.08, SERIF, k2); }
        else cut(text, 190, SERIF, s);
    } else {
        cut("is waiting for a name", 150, ITAL, 24, 0.85);
        g.setLineDash([10, 8]); g.strokeStyle = "rgba(60,35,5,.45)"; g.lineWidth = 2; g.strokeRect(90, 172, 332, 56); g.setLineDash([]);
        cut("your name here", 200, ITAL, 26, 0.6);
    }
    g.fillStyle = "rgba(60,35,5,.55)"; g.fillRect(146, 262, 220, 2);
    cut(P.of, 290, ITAL, fitFont(g, P.of, 420, 20, 14, ITAL));
    g.restore();
}

// ══ THE WORLD: a plinth + the plaque beside each place's door (only in the town she's in) ══════════════════════════
let brickMat = null, capMat = null;
function mats() {
    if (!brickMat) {
        brickMat = new THREE.MeshStandardMaterial({ color: "#8E4A32", roughness: 0.9 });
        capMat = new THREE.MeshStandardMaterial({ color: "#D8CFC0", roughness: 0.7 });
    }
}
/** Where place P's plaque stands in this town: { x, z, nx, nz (toward the street), ux, uz } | null. */
export function standOf(P) {
    const T = ctx.town;
    if (!T || !T.active || T.id !== P.town) return null;
    let sp = null;
    if (P.lanes) {
        const plan = T.plan;
        if (!plan || !plan.world) return null;
        const w = plan.world(LANES_DOOR.x, LANES_DOOR.z, {});
        const road = ctx.world && ctx.world.road;
        let nx = 0, nz = 1;
        if (road && road.nearest) { const n = road.nearest(w.x, w.z, undefined, {}); const c = n && road.point(n.s, 0, {}); if (c) { const d = Math.hypot(c.x - w.x, c.z - w.z) || 1; nx = (c.x - w.x) / d; nz = (c.z - w.z) / d; } }
        sp = { x: w.x + nx * 2.4, z: w.z + nz * 2.4, nx, nz, ux: -nz, uz: nx };
    } else {
        const s = T.spot && T.spot(P.spot);
        if (!s) return null;
        if (s.nx != null) sp = { x: s.x, z: s.z, nx: s.nx, nz: s.nz, ux: s.ux, uz: s.uz };
        else if (s.rot != null) { const nx = Math.sin(s.rot), nz = Math.cos(s.rot); sp = { x: s.x, z: s.z, nx, nz, ux: nz, uz: -nx }; }     // (a bench: only its facing)
        else return null;
    }
    return { x: sp.x + sp.ux * P.along + sp.nx * P.out, z: sp.z + sp.uz * P.along + sp.nz * P.out, nx: sp.nx, nz: sp.nz, ux: sp.ux, uz: sp.uz };
}
function buildOne(P) {
    const at = standOf(P);
    if (!at) return null;
    mats();
    const g = new THREE.Group();
    g.position.set(at.x, 0, at.z);
    g.rotation.y = Math.atan2(at.nx, at.nz);           // local +z faces the street
    // (the look pass: a MONUMENT sign, ~2 m of bronze facing the street — a friend driving past reads whose name it is;
    //  the bench keeps a small brass plate on a post)
    const big = P.tier >= 4, small = P.tier <= 1;
    const w = small ? 0.9 : big ? 2.3 : 1.9, d = small ? 0.12 : 0.34;
    const h = small ? 1.05 : (w - 0.12) * 352 / 512 + (big ? 0.75 : 0.6);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), small ? capMat : brickMat);
    plinth.position.y = h / 2; g.add(plinth);
    if (!small) { const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.08, d + 0.12), capMat); cap.position.y = h + 0.04; g.add(cap); }
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 352;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const pw = w - 0.12, ph = pw * 352 / 512;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.15, roughness: 0.5, color: "#ffffff", emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.28 }));
    plate.position.set(0, small ? h - ph / 2 - 0.06 : h - ph / 2 - 0.1, d / 2 + 0.006);
    g.add(plate);
    ctx.scene.add(g);
    const B = { P, g, cv, tex, plate, at, drawn: null, rm: null };
    draw(B);
    if (ctx.foot && ctx.foot.addSpot) B.rm = ctx.foot.addSpot(spotFor(B));
    return B;
}
function draw(B, force = false) {
    const t = textOf(B.P.id);
    if (!force && B.drawn === t) return;
    B.drawn = t;
    const g = B.cv.getContext("2d");
    paint(g, B.P, t);
    B.tex.needsUpdate = true;
}
function disposeAll() {
    for (const B of PQ.built) {
        if (B.rm) B.rm();
        ctx.scene.remove(B.g);
        B.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== brickMat && o.material !== capMat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } } });
    }
    PQ.built = []; PQ.town = null;
}
/** (Re)build the plaques of the town she's in (switch on, a US town). */
export function refresh() {
    disposeAll();
    if (!live() || abroad() || !ctx.town || !ctx.town.active || !ctx.scene) return 0;
    PQ.town = ctx.town.id;
    for (const P of PLACES) if (P.town === PQ.town) { try { const B = buildOne(P); if (B) PQ.built.push(B); } catch (e) { console.warn("[power] plaque", P.id, e); } }
    plog("build", { town: PQ.town, n: PQ.built.length });
    return PQ.built.length;
}
export const redraw = () => { for (const B of PQ.built) draw(B); };
on("town:enter", () => { setTimeout(() => { refresh(); share(); listSoon(); }, 0); });
on("town:leave", () => disposeAll());
let tickT = 0;
on("boot", () => setInterval(() => { if (PQ.built.length && (++tickT % 20 === 0)) redraw(); }, 1000));   // (the misspelt day ends; a friend's note)

// ══ ✋ AT A PLAQUE: the short menu (golden rule 13) ════════════════════════════════════════════════════════════════
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
function spotFor(B) {
    return {
        r: 2.2, short: "PLAQUE",
        pos() { return live() && onFoot() ? { x: B.at.x + B.at.nx * 0.9, z: B.at.z + B.at.nz * 0.9 } : null; },
        label() { const r = recordOf(B.P.id); return !r ? SL.empty(B.P) : r.mine ? SL.mine(B.P) : SL.theirs(B.P); },
        act() { atPlaque(B.P.id); },
    };
}
const host = P => ({ emoji: P.kind === "wing" ? "🏥" : P.kind === "league" ? "🎳" : P.kind === "bench" ? "🌳" : "🎩", color: "#5D4037" });
export async function atPlaque(id) {
    const P = R.placeById(id);
    if (!P || ctx.dialogOpen || !live()) return;
    const r = recordOf(id), O = host(P), who = P.host.split(",")[0];
    const ops = [];
    if (r) ops.push([SL.opts.read, "read"]);
    if (r && r.mine) ops.push([SL.opts.change, "change"]);
    else ops.push([SL.opts.sponsor, "sponsor"]);
    if (r && !r.mine) ops.push([SL.opts.report, "report"]);
    ops.push([SL.opts.nah, "nah"]);
    const q = !r ? SL.ask(P) : r.mine ? SL.yours(P) : `${P.host}: "${P.room} — ${textOf(id)}. A lovely family."`;
    const i = await choose(who, q, ops.map(o => o[0]), O);
    const a = i >= 0 && ops[i] ? ops[i][1] : "nah";
    plog("menu", { id, a });
    if (a === "read") { await say(who, `"${P.room} — dedicated by ${textOf(id)}." ${r && r.mine ? "We polish it on Thursdays." : "Nice people. I think."}`, O); return atPlaque(id); }
    if (a === "report") { report(id); await say(who, SL.reported, O); return; }
    if (a === "sponsor") return sponsorFlow(P, r);
    if (a === "change") return changeFlow(P, r);
}
async function sponsorFlow(P, r) {
    const O = host(P), who = P.host.split(",")[0];
    if (holy()) { await say(who, DINNER.shabbos, O); return; }
    const q = R.quote(P, r, r && r.mine ? r.by : meId(), now());
    if (!q.ok) { await say(who, q.why === "held" ? SL.held(P, q.days) : q.why === "forever" ? SL.forever(P) : SL.yours(P), O); return; }
    if (r) { const j = await choose(who, SL.askOutbid(P, q.price), [SL.opts.sponsor, SL.opts.nah], O); if (j !== 0) return; }
    if (!canPay(q.price)) { await say(who, SL.broke(Object.assign({}, P, { price: q.price })), O); return; }
    const text = await dedicationCard(P, q.price, r && r.mine ? r.text : "");
    if (!text) return;
    await sponsor(P.id, text, q.price);
}
async function changeFlow(P, r) {
    const day = Math.floor(now() / 86400000);
    if (S.edits[P.id] === day) { await say(P.host.split(",")[0], "The engraver comes once a day. He came. He's resting.", host(P)); return; }
    const text = await dedicationCard(P, 0, r.text);
    if (!text || text === r.text) return;
    const ok = await serverText(P.id, text);
    if (!ok) { H.toast("The plaque office is busy. Try again in a moment.", "", { key: "power" }); return; }
    S.edits[P.id] = day;
    if (S.plaques[P.id]) S.plaques[P.id] = Object.assign({}, S.plaques[P.id], { text, at: now() - SPONSOR.misspeltMs });   // (a change is engraved right)
    saveSoon(); redraw(); share();
    plog("change", { id: P.id });
}
const canPay = n => wallet.coins >= n || !!(ctx.bank && ctx.bank.open && ctx.bank.balance + wallet.coins >= n);
function payFor(n) {
    if (wallet.coins < n && ctx.bank && ctx.bank.cover) ctx.bank.cover(n - wallet.coins, "sponsor");
    return wallet.spend(n);
}

/** Put her name on place `id` (the server first when it's up; then the coins; then the dinner). → bool */
export async function sponsor(id, text, price, opts = {}) {
    const P = R.placeById(id);
    if (!P || !live() || abroad() || holy()) return false;
    const d = R.dedication(text);
    if (d.why) { plog("refused", { id, why: d.why }); return false; }
    const cl = await serverClaim(id, d.text, price);
    if (!cl.ok) { await say(P.host.split(",")[0], cl.why === "held" ? SL.held(P, cl.days || 1) : cl.why === "text" ? (cl.w || "We can't engrave that one.") : cl.why === "cap" ? "Three names up already? Leave some glory for the rest of the town." : cl.why === "price" ? "The price went up while we were talking. Ask me again." : "Somebody just took it. Today of all days.", host(P)); return false; }
    if (!payFor(price)) { serverRelease(id); return false; }
    S.plaques[id] = R.take(P, meId(), d.text, price, now());
    saveSoon();
    if (SV.on) SV.list.set(id, Object.assign({}, S.plaques[id]));
    emit("power:sponsor", { id, price });
    emit("stat", { id: "powerSponsor", n: 1 });
    note("sponsor", { id, price });
    plog("sponsor", { id, price });
    redraw(); share();
    if (!opts.skipDinner) await dinner(P, d.text);
    return true;
}

// ══ THE DINNER: the speech that runs long, the journal ad, the plaque spelt wrong ═════════════════════════════════════
export async function dinner(P, text) {
    const who = P.host.split(",")[0], O = host(P), n = herName();
    emit("power:dinner", { id: P.id, phase: "start" });
    await say("", DINNER.room, O);
    for (const l of DINNER.speech) await say(who, l(n, text, P), O);
    await journal(P, text);
    await say("", DINNER.plaqueWrong(text, R.misspell(text)), O);
    emit("power:dinner", { id: P.id, phase: "end" });
}
export const journalHtml = (P, text) => `<div class="pq-journal"><div class="pj-top">THE ANNUAL DINNER · ${esc(P.of.toUpperCase())}</div>
  <div class="pj-thx">With heartfelt thanks</div><div class="pj-rule"></div>
  <div class="pj-name">${esc(text)}</div><div class="pj-room">${esc(P.room)}</div><div class="pj-of">Guest of honor: ${esc(herName())}</div><div class="pj-rule"></div>
  <div class="pj-of">${esc(P.of)} — and ${esc(P.by)}</div>
  <div class="pj-ads"><div>Mazel tov!<br>— the Kugelman family</div><div>Best wishes<br>— Sal Mazel, Mazelati</div><div>Our honoree!<br>— everyone at table 9</div></div></div>`;
function journal(P, text) {
    return new Promise(res => {
        if (!ctx.foot || !ctx.foot.script) { res(); return; }
        let open = true;
        const close = () => { if (!open) return; open = false; H.hideScreen(); res(); };
        H.showScreen(`<h2>The dinner journal</h2>${journalHtml(P, text)}`, [{ label: `Continue ${glyph("confirm")}`, id: "pqJournalOk", action: close }], { onBack: close, cls: "pq-card", focus: 0 });
        ctx.foot.script({ update(dt, Pd) { if (!open) return false; if (!H.screenOpen() || !H.screenCard().querySelector(".pq-journal")) { open = false; res(); return false; } H.menuInput(Pd); return open; }, abort() { if (H.screenOpen() && H.screenCard().querySelector(".pq-journal")) close(); else if (open) { open = false; res(); } } });
    });
}

// ══ THE DEDICATION CARD: the plaque itself, live as she types ═════════════════════════════════════════════════════════
export const CARD = { open: false, seq: 0 };
export function dedicationCard(P, price, start = "") {
    return new Promise(res => {
        if (!ctx.foot || !ctx.foot.script || H.screenOpen()) { res(null); return; }
        const seq = ++CARD.seq;
        CARD.open = true;
        const me = herName();
        const ideas = [me, `The ${me} Family`, "In honor of Bubby & Zeidy"].filter(s => !checkText(s));
        const done = v => { if (seq !== CARD.seq || !CARD.open) return; CARD.open = false; H.hideScreen(); res(v); };
        const card = H.showScreen(`<h2>${esc(P.room)}</h2><p class="pq-sub">What should it say?</p>
            <canvas class="pq-prev" id="pqPrev" width="512" height="352"></canvas>
            <div class="pq-ideas">${ideas.map((s, i) => `<button class="btn nav" id="pqIdea${i}" data-t="${esc(s)}">${esc(s)}</button>`).join("")}</div>
            <input class="pq-in nav" id="pqIn" maxlength="32" placeholder="Or type your own" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(start)}">
            <p class="pq-why" id="pqWhy"></p>`,
            [{ label: price ? `Put it on the plaque · ${price.toLocaleString("en-US")} coins` : "Engrave it", id: "pqUse", action: () => use() },
             { label: `Back ${glyph("back")}`, id: "pqBack", cls: "alt", action: () => done(null) }],
            { onBack: () => done(null), cls: "pq-card pq-ded", focus: "pqIdea0" });
        const cv = card.querySelector("#pqPrev"), inp = card.querySelector("#pqIn"), why = card.querySelector("#pqWhy");
        const show = () => {
            const d = R.dedication(inp.value);
            try { paint(cv.getContext("2d"), P, d.why ? "" : d.text); } catch (e) { /* */ }
            why.textContent = !inp.value.trim() ? "" : d.why || "✓ That reads nicely.";
            why.className = "pq-why" + (!d.why && inp.value.trim() ? " ok" : "");
            return d;
        };
        const use = () => { const d = show(); if (!inp.value.trim()) { why.textContent = "Type a name, or tap one of the ideas."; H.setFocus("pqIn"); return; } if (d.why) return; done(d.text); };
        card.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.t; show(); H.setFocus("pqUse"); }));
        inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); use(); } if (e.key === "Escape") inp.blur(); });
        inp.addEventListener("click", () => inp.focus());
        inp.addEventListener("input", show);
        show();
        CARD.use = use; CARD.input = inp; CARD.close = () => done(null);
        ctx.foot.script({ update(dt, Pd) { if (seq !== CARD.seq || !CARD.open) return false; if (!H.screenOpen() || !H.screenCard().querySelector("#pqPrev")) { CARD.open = false; res(null); return false; } H.menuInput(Pd); return true; }, abort() { if (H.screenOpen() && H.screenCard().querySelector("#pqPrev")) done(null); else if (seq === CARD.seq && CARD.open) { CARD.open = false; res(null); } } });
    });
}

// ══ 🚩 REPORT ══════════════════════════════════════════════════════════════════════════════════════════════════════
export function report(id) {
    const r = recordOf(id);
    if (!r || r.mine) return false;
    S.hidden[id] = { text: r.text, alt: R.replaced() };
    saveSoon();
    serverReport(id);
    plog("report", { id });
    emit("power:report", { id });
    redraw();
    return true;
}

// ══ 🌍 FRIENDS: room notes (no server change) — her plaques in this town + her ribbon ═══════════════════════════════
function share() {
    try {
        if (!ctx.mp || !ctx.mp.note || !ctx.mp.memoryOn || !ctx.mp.memoryOn() || !ctx.town || !ctx.town.active) return;
        for (const P of PLACES) {
            if (P.town !== ctx.town.id || !S.plaques[P.id]) continue;
            const k = ctx.mp.memKey("pq", P.id), r = S.plaques[P.id];
            if (k) ctx.mp.note(k, { pq: 1, i: P.id, t: r.text.slice(0, 40), a: r.at }, 1800000);
        }
    } catch (e) { console.warn("[power] share", e); }
}
export function shareRibbon(rb) {
    try {
        if (!ctx.mp || !ctx.mp.note || !ctx.mp.memoryOn || !ctx.mp.memoryOn()) return;
        const k = ctx.mp.memKey("rb", rb.town);
        if (k) ctx.mp.note(k, { rb: 1, w: rb.town, n: String(rb.name).slice(0, 24), a: rb.at }, 1800000);
    } catch (e) { /* */ }
}
on("mp:note", ({ k, d, mine: own } = {}) => {
    if (own || !d) return;
    if (d.pq === 1 && R.placeById(d.i) && typeof d.t === "string" && !checkText(d.t)) {        // (the filter again, here)
        PQ.friends.set(d.i, { id: d.i, text: d.t, by: "friend", at: +d.a || 0, price: 0 });
        redraw();
    }
    if (d.rb === 1 && typeof d.n === "string" && !checkText(d.n) && Number.isFinite(+d.a)) PQ.ribbons.set(d.w, { name: d.n, at: +d.a });
});
export function friendRibbon(town) { const r = PQ.ribbons.get(town); return r && now() - r.at < 86400000 ? r.name : ""; }
setInterval(() => { if (live() && PQ.built.length) share(); }, 25 * 60000);

// ══ THE SERVER (server/plaques.mjs — not deployed yet: everything below stays asleep on a 404) ═════════════════════
function base() {
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.mp && ctx.mp.online === false) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
const who = () => (ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null);
async function req(path, body) {
    const b = SV.base || base();
    if (!b) throw new Error("off");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
        const r = await fetch(b + path, body ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({}, who(), body)), signal: ctl && ctl.signal } : { cache: "no-store", signal: ctl && ctl.signal });
        return { st: r.status, j: await r.json().catch(() => null) };
    } finally { clearTimeout(tm); }
}
/** Is the registry up? (once a session, + every 10 min while off) */
export async function probe() {
    SV.probeAt = performance.now();
    if (!base() || !who()) { SV.on = false; return false; }
    try {
        const r = await req("/plaques/config");
        SV.on = r.st === 200 && !!(r.j && r.j.cfg) && !r.j.off;
        if (SV.on) { SV.base = base(); SV.cfg = r.j.cfg; }
    } catch (e) { SV.on = false; }
    plog("probe", { on: SV.on });
    return SV.on;
}
async function list(town) {
    SV.listAt = performance.now(); SV.town = town;
    try {
        const w = who();
        const r = await req(`/plaques/list?town=${encodeURIComponent(town)}${w ? `&pid=${encodeURIComponent(w.pid)}` : ""}`);
        if (r.st === 200 && r.j && Array.isArray(r.j.list)) {
            for (const P of PLACES) if (P.town === town) SV.list.delete(P.id);
            for (const x of r.j.list.slice(0, 40)) {
                const rec = R.sane({ id: x.id, text: x.text, by: x.mine ? meId() : String(x.o || "someone"), at: x.at, price: x.price });
                if (rec && rec.id.startsWith(town === "midwood" ? "mw:" : "lw:") && !checkText(rec.text)) SV.list.set(rec.id, rec);
            }
            redraw();
        }
    } catch (e) { /* offline: keep the last list */ }
}
async function listSoon() {
    if (!live() || !ctx.town || !ctx.town.active) return;
    if (!SV.on && performance.now() - SV.probeAt > 600000) await probe();
    if (SV.on) list(ctx.town.id);
}
async function serverClaim(id, text, price) {
    if (!SV.on) return { ok: true, local: true };
    try {
        const r = await req("/plaques/claim", { id, text, price });
        if (r.st === 200 && r.j) return r.j.ok ? { ok: true } : { ok: false, why: r.j.why, days: r.j.days, w: r.j.w };
        return r.st === 429 ? { ok: false, why: "rate" } : { ok: true, local: true };
    } catch (e) { return { ok: true, local: true }; }
}
async function serverRelease(id) { if (SV.on) try { await req("/plaques/release", { id }); } catch (e) { /* */ } }
async function serverText(id, text) {
    if (!SV.on) return true;
    try { const r = await req("/plaques/text", { id, text }); return !!(r.st === 200 && r.j && r.j.ok); } catch (e) { return false; }
}
async function serverReport(id) { if (SV.on) try { await req("/plaques/report", { id }); } catch (e) { /* */ } }

export const api = {
    PLACES, recordOf, textOf, mine, sponsor, report, refresh, redraw, atPlaque, paint, journalHtml, standOf,
    get built() { return PQ.built.map(B => ({ id: B.P.id, x: B.at.x, z: B.at.z, nx: B.at.nx, nz: B.at.nz, text: B.drawn })); },
    debug: { PQ, SV, CARD, probe, list, dinner, dedicationCard },
};
