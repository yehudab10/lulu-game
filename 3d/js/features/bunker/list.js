// features/bunker/list.js — 📋 THE GUEST LIST: a clipboard on the wall by the beds. She writes who comes down; the names go on the beds; and by the time she's up the
// ladder everybody knows. This file: who she could write down, the clipboard, Ima's visit with Cousin Hershel. word.js: what people say about it upstairs.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { ensureModels, models } from "../../models.js";
import * as H from "../../hud.js";
import { tone, noise } from "../interiors/fx.js";
import { Bag, words } from "./kit.js";
import { put, W } from "./walls.js";
import { SV, LS, R, pick, saveSoon } from "./state.js";
import { GUESTS, LL, ROOM_FOR } from "./people.js";

const visited = id => { const v = save3d.f.interiors && save3d.f.interiors.visits; return !!(v && v[id] > 0); };
/** Everybody she could write down today: family, the people whose rooms she's been in, her tenants. */
export function known() {
    const out = []; if (SV.pf === "stays") out.push("pfeffer"); if (LS.did.krantz === "on" || LS.on.includes("krantz")) out.push("krantz"); if (LS.did.hershel) out.push("hershel");
    for (const g of GUESTS) if (g.kin || g.id === "birnbaum" || g.id === "kvetchman" || visited(g.needs || (g.room && g.room[0]))) out.push(g.id);
    try { const L = ctx.landlady && ctx.landlady.debug, P = L && L.PEOPLE; if (P) for (const h of Object.values(L.S.homes).slice(0, 4)) { const n = P[h.who] && P[h.who].short; if (n) { LS.names["t:" + h.who] = n; out.push("t:" + h.who); } } } catch (e) { /* no tenants */ }
    return out;
}
css("bunker-list", `
.card.bk-clip { background: #9A6B43; border: 0; border-radius: 18px; padding: 34px 12px 12px; width: min(760px, 100%); max-height: min(92vh, 720px); position: relative; overflow: visible; }
.bk-clip::before { content: ""; position: absolute; left: 50%; top: -12px; width: 128px; height: 40px; transform: translateX(-50%); border-radius: 12px 12px 6px 6px; background: linear-gradient(#DDE3DF, #8FA39A); box-shadow: 0 3px 0 #5F6F66; }
.bk-paper { background: #FFFBEF; border-radius: 6px; padding: 12px 14px 8px; color: #33403D; box-shadow: 0 2px 8px rgba(0,0,0,.25); }
.bk-paper h3 { margin: 0; font: 800 22px/1.1 var(--font); color: #A8503C; letter-spacing: .02em; } .bk-paper h3 small { display: block; font-size: 13px; color: #6d5a50; font-weight: 700; }
.bk-beds { display: flex; gap: 4px; margin: 8px 0 8px; } .bk-beds i { flex: 1; height: 34px; border-radius: 5px; background: #EDE4CC; position: relative; overflow: hidden; } .bk-beds i::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 5px; background: #8A5A34; } .bk-beds svg { width: 100%; height: 32px; display: block; } .bk-beds i.in { animation: bkIn .28s ease-out; } @keyframes bkIn { from { transform: translateY(-14px) scale(.7); } }
.bk-who { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 6px; max-height: 44vh; overflow-y: auto; padding: 3px; }
.bk-who button { display: flex; align-items: center; gap: 7px; min-height: 48px; padding: 4px 9px 4px 5px; border: 2px solid #E3D8BC; border-radius: 12px; background: #fff; color: #33403D; font: 700 14px/1.15 var(--font); text-align: left; position: relative; }
.bk-who button svg { width: 34px; height: 34px; flex: none; } .bk-who button span small { display: block; font-size: 12px; color: #7d6a5c; font-weight: 700; } .bk-who button.on { background: #E6F2DA; border-color: #6FA854; padding-right: 26px; } .bk-who button.on::after { content: ""; position: absolute; right: 9px; top: 50%; width: 9px; height: 16px; border: solid #3E8E41; border-width: 0 4px 4px 0; transform: translateY(-62%) rotate(42deg); }
.bk-who button.focus { outline: 4px solid #F2A33A; outline-offset: 1px; } .bk-who button.no { animation: bkNo .3s; } @keyframes bkNo { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
.bk-say { min-height: 21px; margin: 6px 2px 0; font: 700 14px/1.3 var(--font); color: #A8503C; }
.card.bk-clip .menu { flex-direction: row; justify-content: center; gap: 8px; margin-top: 10px; } .card.bk-clip .menu .btn { flex: 1 1 0; max-width: 240px; margin: 0; }
@media (max-height: 460px) { .card.bk-clip { padding: 22px 10px 8px; } .bk-beds i, .bk-beds svg { height: 24px; } .bk-who { max-height: 34vh; } .bk-paper { padding: 7px 12px 5px; } .bk-paper h3 { font-size: 18px; } .bk-paper h3 small { display: inline; margin-left: 8px; } }
body.tv .bk-who button { font-size: 22px; min-height: 70px; } body.tv .bk-paper h3 { font-size: 34px; } body.tv .bk-say { font-size: 22px; }
`);
/** A little portrait: skin, hair, what they wear. */
export function face(g, n = 0) { const c = g.look, w = /woman|ima|avigail/i.test(g.key) || (g.id === "fayge" && n !== 1), h = c.Hair; return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 40c0-9 6-12 14-12s14 3 14 12z" fill="${c.Top}"/>${w ? `<path d="M8 19c0-10 5-15 12-15s12 5 12 15v9H8z" fill="${h}"/>` : ""}<circle cx="20" cy="18" r="9.500" fill="${c.Skin}"/>${w ? `<path d="M10 17c1-9 5-11 10-11s9 2 10 11c-5-1-8-3-10-6-2 3-5 5-10 6z" fill="${h}"/>` : `<path d="M10.500 15c1-7 5-9 9.500-9s8.500 2 9.500 9c-4-2-15-2-19 0z" fill="${h}"/><path d="M13 8.500c2-4 12-4 14 0-4-1.500-10-1.500-14 0z" fill="#2F3670"/>`}<circle cx="16.500" cy="18.500" r="1.300" fill="#2b1b2e"/><circle cx="23.500" cy="18.500" r="1.300" fill="#2b1b2e"/><path d="M16.500 23q3.500 2.600 7 0" stroke="#2b1b2e" stroke-width="1.300" fill="none" stroke-linecap="round"/></svg>`; }
const LULU = { id: "lulu", key: "npcWoman", look: { Top: "#29B6F6", Hair: "#8A4B22", Skin: "#F3C9A5" } };

/** The clipboard, in her hands. → a mode for the room */
export function clipboard(rt, done) {
    const K = known(), draft = LS.on.filter(id => K.includes(id) || R.guest(id, LS)), l = { ...LS, on: draft.slice() }; let open = true, card = null, sel = "";
    const say = t => { card.querySelector(".bk-say").textContent = t; };
    const paint = fresh => {
        const heads = [`<i>${face(LULU)}</i>`]; for (const id of l.on) { const g = R.guest(id, l); for (let i = 0; i < R.bedsOf(id, l); i++) heads.push(`<i class="${id === fresh ? "in" : ""}">${face(g, i)}</i>`); } while (heads.length < ROOM_FOR) heads.push("<i></i>"); card.querySelector(".bk-beds").innerHTML = heads.join("");
        for (const b of card.querySelectorAll("[data-g]")) { const on = l.on.includes(b.dataset.g); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }
    };
    const tap = b => { const id = b.dataset.g, g = R.guest(id, l), i = l.on.indexOf(id); if (id === "pfeffer" && i >= 0) return say(R.guest(id, l).off[0]); if (i >= 0) { l.on.splice(i, 1); tone(300, 0.08, "triangle", 0.07, 180); noise(0.12, 0.05, 3200); say(""); paint(); return; } if (!R.fits(l, id)) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); tone(170, 0.14, "square", 0.05, 110); return say(LL.full); } l.on.push(id); tone(520 + l.on.length * 45, 0.07, "triangle", 0.08); noise(0.1, 0.05, 4200); say(R.freeBeds(l) ? "" : "That's eleven."); void g; paint(id); };
    if (SV.pf === "stays" && !l.on.includes("pfeffer")) l.on.unshift("pfeffer"); while (R.taken(l) > ROOM_FOR) l.on.pop();
    const shut = signed => { if (!open) return; open = false; if (H.screenOpen() && H.screenCard().classList.contains("bk-clip")) H.hideScreen(); sel = signed ? "yes" : ""; };
    return rt.runMode({
        start() {
            rt.focusAt = new THREE.Vector3(CLIP.x, CLIP.y, CLIP.z); tone(700, 0.05, "triangle", 0.06); const html = `<div class="bk-paper"><h3>${LL.clip[0]}<small>${LL.clip[1]}</small></h3><div class="bk-beds"></div><div class="bk-who">${K.map(id => { const g = R.guest(id, l), n = R.bedsOf(id, l); return `<button data-g="${id}">${face(g)}<span>${g.short || g.name}<small>${n === 0 ? "in the bathroom" : n === 1 ? "one bed" : n + " beds"}</small></span></button>`; }).join("")}</div><div class="bk-say"></div></div>`;
            card = H.showScreen(html, [{ label: LL.sign, cls: "pink", action: () => shut(true) }, { label: "Put it back", cls: "alt", action: () => shut(false) }], { onBack: () => shut(false), cls: "bk-clip" }); for (const b of card.querySelectorAll("[data-g]")) b.addEventListener("click", () => tap(b)); paint();
        },
        update(r, dt, P) { if (!open) return true; if (!H.screenOpen() || !H.screenCard().classList.contains("bk-clip")) { open = false; return true; } H.menuInput(P); return !open; },
        stop() { if (H.screenOpen() && H.screenCard().classList.contains("bk-clip")) H.hideScreen(); open = false; rt.focusAt = null; if (sel && !rt.disposed) { const n = R.sign(LS, l.on, K); LS.at = Date.now(); saveSoon(); noise(0.35, 0.05, 3600); done(n); emit("bunker:list", { n: LS.on.length, beds: R.taken(LS), first: LS.signed === 1, alone: !LS.on.length }); } },
    });
}
export const CLIP = { x: W - 0.06, y: 1.52, z: -0.4 };
/** Its nail on the wall, the ✋, the names on the beds; Ima, if she's come to see. */
export function hang(rt, sheet, plate, drill = false) {
    const k = new Bag(), { x, y, z } = CLIP; k.box(0.03, 0.62, 0.46, "#9A6B43", x, y, z); k.box(0.012, 0.52, 0.4, "#FFFBEF", x - 0.02, y - 0.03, z); k.box(0.04, 0.07, 0.17, "#B0BEB6", x - 0.02, y + 0.29, z); k.cyl(0.012, 0.012, 0.3, "#F2A33A", x - 0.05, y - 0.2, z + 0.28, { rx: 0.15 }, 7); put(rt, k, "BunkerClipboard");
    const paper = (g, w, h) => { g.fillStyle = "#FFFBEF"; g.fillRect(0, 0, w, h); words(g, "WHO COMES DOWN", w / 2, h * 0.07, h * 0.065, "#A8503C", w * 0.9); const P = R.plates(LS); P.forEach((n, i) => { const q = h * (0.16 + i * 0.075); g.strokeStyle = "rgba(60,80,120,.25)"; g.lineWidth = 1; g.beginPath(); g.moveTo(w * 0.06, q + h * 0.032); g.lineTo(w * 0.94, q + h * 0.032); g.stroke(); g.textAlign = "left"; g.font = `700 ${h * 0.052}px Fredoka, Arial, sans-serif`; g.fillStyle = "#33403D"; g.fillText(`${i + 1}. ${n || (LS.signed ? "" : "?")}`, w * 0.09, q); }); };
    sheet.add(0.38, 0.5, x - 0.03, y - 0.03, z, -Math.PI / 2, paper, { px: 300, name: "clip" });
    const fresh = () => { R.plates(LS).forEach((n, i) => sheet.redraw("bed" + i, plate(i, false, n))); sheet.redraw("clip"); }; fresh();
    rt.hot({ id: "bk_list", x: x - 0.75, z, r: 1.15, label: () => (LS.signed ? "📋 Change the list" : "📋 Write down who comes"), action: () => clipboard(rt, n => { fresh(); rt.lulu.act("write"); rt.bubble(!LS.on.length ? LL.none : pick(LL.done), rt.lulu.obj, 3); void n; }) });
    if (drill) { rt.hots = rt.hots.filter(h => h.id !== "bk_list"); return fresh; } if (LS.on.includes("ima") && !LS.did.hershel && LS.seen > 0) cousin(rt, fresh).catch(e => console.warn("[bunker] cousin", e));
    return fresh;
}

/** Who could come off for `id` → crossed off, or "" (nobody). io: choose(q, labels) */
export async function whom(io, id) { const L = R.could(LS, id); if (!L.length) return null; const i = await io.choose(LL.whom, L.slice(0, 5).map(o => R.guest(o, LS).short || R.guest(o, LS).name).concat([LL.nobody])); return i < 0 || i >= Math.min(5, L.length) ? null : L[i]; }

// ── Ima has come to see the beds, and she hasn't come alone ──
async function cousin(rt, fresh) {
    await ensureModels(["imaPerson", "npcMan"]).catch(() => { }); if (rt.disposed || !models.imaPerson) return; const c = R.guest("hershel").look;
    rt.person("ima", "imaPerson", { x: 2.2, z: 3.0, ry: Math.PI - 0.5 }, { name: "Ima" }); rt.person("hershel", "npcMan", { x: 3.2, z: 2.6, ry: Math.PI - 0.7 }, { name: "Cousin Hershel", colors: c }); rt.timers.push({ once: true, t: 3.2, gate: false, fn: () => { if (!rt.disposed && !rt.busy) { rt.byId.ima.p.act("wave"); rt.bubble(LL.cousin[0], rt.byId.ima.p.obj, 5, { hold: true }); } } }); rt.every(11, 16, r => { if (!r.busy && !r.mode && !LS.did.hershel) r.bubble(LL.beds[0], r.byId.ima.p.obj, 3.6); }, { first: 13 });
    const hot = rt.hot({ id: "bk_ima", x: 2.0, z: 2.1, r: 1.7, who: "ima", label: "💜 Ima", action: async () => {
        const o = { emoji: "💜", color: "#7E57C2", person: rt.byId.ima }, tell = t => rt.say("Ima", t, o), io = { choose: (q, L) => rt.choose("Ima", q, L, o) }; if (LS.did.hershel) return tell(LL.beds[0]);
        await tell(LL.cousin[1]); let i = await rt.choose("Ima", "So?", LL.cousinAsk, o); if (i < 0) return; const bed = async () => { if (!R.fits(LS, "hershel")) { const off = await whom(io, "hershel"); if (!off) return false; R.squeeze(LS, "hershel", off); } else R.squeeze(LS, "hershel"); LS.did.hershel = "bed"; return true; };
        if (i === 1) { await tell(LL.cousinR[1]); const j = await rt.choose("Ima", "I'm standing.", LL.cousin2, o); if (j !== 1) { if (!await bed()) return; await tell(LL.cousin2R[0]); } else { LS.did.hershel = "no"; LS.on = LS.on.filter(q => q !== "ima"); LS.mood.ima = -1; await tell(LL.cousin2R[1]); } }
        else if (i === 2) { LS.did.hershel = "bath"; if (!LS.on.includes("hershel")) LS.on.push("hershel"); LS.mood.hershel = 1; await tell(LL.cousinR[2]); }
        else { if (!await bed()) return; await tell(LL.cousinR[0]); await rt.say("Cousin Hershel", R.guest("hershel").on[0], { emoji: "🧢", person: rt.byId.hershel }); }
        saveSoon(); fresh(); emit("bunker:cousin", { how: LS.did.hershel }); hot.enabled = () => false; if (LS.did.hershel === "bath") { rt.data.sheet.redraw("bath", rt.data.occupied); rt.data.bath.busy = true; } leave(rt);
    } });
}
/** They go up again (one after the other; it's a ladder). */
function leave(rt) { ["ima", "hershel"].forEach((id, i) => { if (id === "hershel" && LS.did.hershel === "bath") { const h = rt.byId.hershel; h.collide = false; h.faceLulu = false; walkOff(h, [[4.2, 0.4], [4.28, -4.2], [4.28, -4.9]], 0.4); return; } const p = rt.byId[id]; p.collide = false; p.faceLulu = false; walkOff(p, [[2.4, 0.4], [0.3, -2.8], [0, -4.4], [0, -10.6]], 0.5 + i * 1.6, true); }); }
export function walkOff(rec, path, wait = 0, ladder = false) { rec.pose = {}; let up = 0; rec.post = (q, dt) => { const o = q.obj.position; if ((wait -= dt) > 0) return; const g = path[0]; if (!g) { if (!ladder) { q.obj.visible = false; return; } if (!up) q.act("ladder", 3); up += dt; o.y += dt * 1.1; q.obj.rotation.y = Math.PI; if (o.y > 3) q.obj.visible = false; return; } const dx = g[0] - o.x, dz = g[1] - o.z, d = Math.hypot(dx, dz); if (d < 0.1) { path.shift(); return; } const s = Math.min(d, dt * 1.7); o.x += dx / d * s; o.z += dz / d * s; q.obj.rotation.y = Math.atan2(dx, dz); }; }
