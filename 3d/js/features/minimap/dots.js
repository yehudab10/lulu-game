// features/minimap/dots.js — 🗺️ EVERYTHING THAT MOVES ON IT: her arrow, the way to where she's going, the lights that say "here" (a job, a story, a
// friend she's heading for), the places near her, her parked car, friends with their names, the police that is after her. One small canvas over the
// ground, drawn a dozen times a second (more while she turns). A thing that's off the map waits at its rim, in its direction.
import { ctx } from "../../core/ctx.js";
import { LAP, lapS } from "../../world.js";
import * as PN from "../pins/index.js";
import { locateAll } from "../together/where.js";
import { eachBeacon as eachLight } from "../openworld/marks.js";
import { beacons as JOB } from "../hustle/beacon.js";
import { objectiveAt, OBJ } from "../../hud.js";
import { lapPlaces } from "../world/lapmap.js";
import { disc as discDraw, drawnIcon, warm } from "../world/mapicons.js";
import { INK, PINK, VIOLET } from "../world/mapkit.js";
import { RT, startAt } from "./route.js";

const N = { places: [], at: new Map(), t: 9, town: null, friends: [], named: [], fT: 9, cops: [], cT: 9, car: null, goal: null, drawn: { places: 0, cops: 0, friends: 0, lights: 0, car: 0, edge: 0 } };
export const seen = N;
export function forgetPlaces() { N.at.clear(); N.places.length = 0; N.t = 9; }
const _p = {};
/** A sign on its disc, painted once and kept as a picture: the drawings are SVG, and painting eight of those a dozen times a second is most of the work. */
const KEPT = new Map(); let made = 0;          // (made: how many were painted this time; one new one at a time)
function disc(g, U, x, y, ic, r, ring = null) {
    const k = `${ic}|${r.toFixed(1)}|${ring}|${U}`; let c = KEPT.get(k);
    if (!c) {
        if (made++) return false;
        const h = Math.ceil(r + 3 * U); c = document.createElement("canvas"); c.width = c.height = h * 2; discDraw(c.getContext("2d"), U, h, h, ic, r, ring);
        if (drawnIcon(ic)) { if (KEPT.size > 90) KEPT.clear(); KEPT.set(k, c); }          // (its drawing hasn't come yet: not kept)
    }
    g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); return true;
}
/** The N on the rim, the same way. */
let NN = null;
function north(g, x, y, r) { if (!NN || NN.r !== r) { const h = Math.ceil(r + 1), c = document.createElement("canvas"); c.width = c.height = h * 2; const q = c.getContext("2d"); q.beginPath(); q.arc(h, h, r, 0, 6.2832); q.fillStyle = "rgba(43,27,46,.78)"; q.fill(); q.font = `700 ${r * 1.25}px Fredoka, Arial, sans-serif`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#fff"; q.fillText("N", h, h + r * 0.06); NN = { r, c }; } g.drawImage(NN.c, Math.round(x - NN.c.width / 2), Math.round(y - NN.c.height / 2)); }
const inTown = () => (ctx.town && ctx.town.active ? ctx.town.id : "");

/** The places she could see on it, nearest first (once a second; where a door is, is asked once a visit, a few at a time). */
function places(me, reach) {
    const here = inTown(), out = N.places; out.length = 0; let ask = 6;
    if (here) {
        for (const p of PN.list()) {
            if (p.town !== here || !PN.shown(p) || p.id === PN.ctxCurrent()) continue;
            let w = N.at.get(p.id);
            if (!w || p.at) { if (ask-- <= 0) continue; const t = PN.target(p.id); if (!t || t.kind !== "at") continue; w = { x: t.x, z: t.z }; N.at.set(p.id, w); }
            const d = Math.hypot(w.x - me.x, w.z - me.z); if (d < reach * 1.15) out.push({ x: w.x, z: w.z, d, icon: p.icon, home: p.cat === "mine" });
        }
    } else if (ctx.world && ctx.world.highway && ctx.car) {
        const s = ctx.car.s, m = lapS(s), put = (lap, d, icon, big) => { const off = ((lap - m + LAP * 1.5) % LAP) - LAP / 2; if (Math.abs(off) > reach * 1.5 || out.some(q => Math.abs(q.off - off) < 45 && q.side === Math.sign(d))) return;
            ctx.world.highway.point(s + off, d, _p); out.push({ x: _p.x, z: _p.z, d: Math.hypot(_p.x - me.x, _p.z - me.z), icon, off, side: Math.sign(d), big }); };
        for (const p of lapPlaces()) put(p.m, p.kind === "lookout" ? 16 : 22, p.kind === "town" ? "city" : p.kind === "airport" ? "plane" : p.emoji, true);
        for (const p of PN.list()) if (!p.town && typeof p.lap === "number" && PN.shown(p) && p.id !== PN.ctxCurrent()) put(p.lap, typeof p.d === "number" ? p.d : p.side === -1 ? -22 : 22, p.icon, false);
    }
    out.sort((a, b) => (b.home ? 1 : 0) - (a.home ? 1 : 0) || a.d - b.d); if (out.length > 9) out.length = 9;
}
/** Her own car, left standing while she walks → { x, z } | null. */
function car() {
    if (!(ctx.foot && ctx.foot.active) || !ctx.car || !ctx.car.pos) return null;
    const F = ctx.foot.debug && ctx.foot.debug.F; if (!F || !F.car) return null;
    return ctx.car.pos;
}
/** Every light in the world that says "here": the open world's, and the side jobs' own two. */
function eachBeacon(fn) { eachLight(fn); for (const k in JOB) { const b = JOB[k]; if (b.on) fn("job:" + k, b.group.position.x, b.group.position.z, b.hex); } }
/** Where she is meant to go: what's on a clock, her own ping, what the line at the top is about, a side job's light, the nearest other light. */
function goal(me) {
    const o = objectiveAt(), at = (x, z, hex, key) => ({ x, z, d: Math.hypot(x - me.x, z - me.z), kind: "at", hex, key });
    if (o && o.prio >= OBJ.timed) return at(o.x, o.z, "#FF9A2E", lightAt(o));
    const id = PN.ctxCurrent(), p = id && PN.get(id), t = p && PN.pointerOn() ? PN.target(id) : null;
    if (t && !t.arrived) { t.icon = p.icon; t.hex = VIOLET; t.town = p.town || ""; t.ping = true; return t; }
    if (o) return at(o.x, o.z, "#FF9A2E", lightAt(o));
    if (JOB.target.on) return at(JOB.target.group.position.x, JOB.target.group.position.z, JOB.target.hex, "job:target");
    let b = null; eachBeacon((k, x, z, hex) => { if (/^pin/.test(k)) return; const d = Math.hypot(x - me.x, z - me.z); if (!b || d < b.d) b = at(x, z, hex, k); });
    return b;
}
/** The light that stands where the line at the top points (drawn once, not twice). */
function lightAt(o) { let k = ""; eachBeacon((q, x, z) => { if (Math.hypot(x - o.x, z - o.z) < 3) k = q; }); return k; }
/** The slow half: what is there (called with the seconds since the last time). */
export function gather(dt, me, reach, own = null) {
    let news = false;
    if ((N.t += dt) > 1 || N.town !== inTown()) { if (N.town !== inTown()) { N.town = inTown(); N.at.clear(); } N.t = 0; news = true; places(me, reach); warm(N.places.map(p => p.icon)); }
    N.goal = own || goal(me); N.car = car();
    if ((N.fT += dt) > 0.25) { N.fT = 0; N.friends = ctx.party && ctx.party.active ? together(locateAll(), drivenBy) : N.friends.length ? [] : N.friends; }
    // (the police only while they're after her: as close as she could hear a siren. Who isn't chasing her isn't shown; the best phones know more, on their own Map)
    const L = ctx.law; if ((N.cT += dt) > 0.15) { N.cT = 0; N.cops = L && L.chasing && L.near ? L.near(me.x, me.z, Math.min(reach * 1.25, 190)).filter(u => u.chase) : N.cops.length ? [] : N.cops; }
    return news;
}

/** Whose car a friend sits in (d.x.rd), "" = her own. */
const drivenBy = uid => { const p = ctx.party.peer(uid); return p && p.x && typeof p.x.rd === "string" ? p.x.rd : ""; };
/** Friends in ONE car are one dot, the driver's, with how many are in it (n); so are friends who are at one spot because the same door or the same way out
 *  leads to them all. (Who sits in HER car isn't in the list at all: together/where.js) */
export function together(list, rd) {
    const out = [];
    for (const f of list) { f.n = 1; f.car = rd(f.uid) || f.uid; }
    for (const f of list) if (f.car === f.uid) out.push(f);
    for (const f of list) { if (f.car === f.uid) continue; const h = out.find(o => o.car === f.car); if (h) h.n++; else out.push(f); }          // (the driver isn't to be seen from here: the first of her passengers stands for the car)
    for (let i = 0; i < out.length; i++) for (let j = out.length - 1; j > i; j--) { const a = out[i], b = out[j]; if (a.kind !== "here" && b.kind === a.kind && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1) { a.n += b.n; out.splice(j, 1); } }
    return out;
}
/** A name that fits by a dot: whole when it's short, else its first word, else cut with an ellipsis. */
export function shortName(name) {
    const s = String(name || "").trim(), L = Array.from(s); if (L.length <= 10) return s;
    const w = s.split(/\s+/)[0] + (/\s\d$/.test(s) ? s.slice(-2) : ""), n = Array.from(w).length; return n > 2 && n <= 10 ? w : L.slice(0, 9).join("").trim() + "…";          // (two of one name: "Kugel Kid 2" is "Kugel 2")
}
/** Where a name goes: under its dot, over it, beside it: the first place that's all on the map, clear of her arrow, the N and the names already there
 *  (and of the signs, when it can be). It stays where it was as long as it can. None = no name (the friend's own pointer says it already). */
const SLOT = new Map(), WIDE = new Map(), _b = { x: 0, y: 0 };
function spotFor(f, x, y, r, w, h, clear) {
    const at = i => { _b.x = i === 2 ? x + r + 2 + w / 2 : i === 3 ? x - r - 2 - w / 2 : x; _b.y = i === 0 ? y - r - 1 - h / 2 : i === 1 ? y + r + 1 + h / 2 : y; };
    const was = SLOT.get(f.uid); for (let strict = 1; strict >= 0; strict--) for (let j = was == null ? 0 : -1; j < 4; j++) { const i = j < 0 ? was : j; at(i); if (clear(_b.x, _b.y, w / 2, h / 2, strict)) { if (SLOT.size > 40) SLOT.clear(); SLOT.set(f.uid, i); return true; } }
    SLOT.delete(f.uid); return false;
}

/** V = { g, D (side, CSS px), U (canvas px per CSS px), fx, fy (where she is on it), z (CSS px per metre), H (what's up), x, z0 (her) , face, foot, t, pal } */
export function draw(V) {
    made = 0;
    const { g, D, U: U0, fx, fy, z, H } = V, F = Math.max(1, D / 172), U = U0, pr = (D < 130 ? 7.5 : 9) * F, W = D * U,          // (F: a big map on a television has big signs on it)
        R = D / 2, co = Math.cos(H), si = Math.sin(H), n = N.drawn; n.places = n.cops = n.friends = n.lights = n.car = n.edge = 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(W / 2, W / 2, (R - 2) * U, 0, 6.2832); g.clip();
    const put = (x, zz, o) => { const ux = -(x - V.x), uy = -(zz - V.z0); o.x = fx + (ux * co - uy * si) * z; o.y = fy + (ux * si + uy * co) * z; return o; };
    // the way there
    if (RT.n > 1) {
        g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); const s = startAt(); put(s.x, s.z, _p); g.moveTo(_p.x * U, _p.y * U);
        for (let i = RT.i + 1; i < RT.n; i++) { put(RT.pts[i].x, RT.pts[i].z, _p); g.lineTo(_p.x * U, _p.y * U); }
        const hex = N.goal && N.goal.hex || VIOLET; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 6.4 * F * U; g.stroke(); g.strokeStyle = hex; g.lineWidth = 4 * F * U; g.stroke();
    }
    /** On the map where it is, or at the rim in its direction → 1 on it, 2 at the rim, 0 not at all. */
    const place = (x, zz, r, rim) => {
        put(x, zz, _p); const dx = _p.x - R, dy = _p.y - R, q = Math.hypot(dx, dy); let m = R - r - 3;
        if (q <= m) return 1; m -= r * 0.75; if (!rim) return q < R + r ? 1 : 0;
        // from her, along the way it lies, to the rim
        const ax = _p.x - fx, ay = _p.y - fy, bx = fx - R, by = fy - R, a = ax * ax + ay * ay, b = 2 * (ax * bx + ay * by), c = bx * bx + by * by - m * m, u = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a || 1);
        _p.x = fx + ax * u; _p.y = fy + ay * u; n.edge++; return 2;
    };
    const used = V.used; used.length = 0; const free = (x, y, r) => { for (let i = 0; i < used.length; i += 3) if (Math.hypot(used[i] - x, used[i + 1] - y) < used[i + 2] + r) return false; return true; }, take = (x, y, r) => used.push(x, y, r);
    const G = N.goal;
    // what matters most takes its room first, and is drawn last
    /** At the rim: a small horn behind the sign, pointing out to where it is. */
    const horn = (x, y, r, hex) => { const a = Math.atan2(y - fy, x - fx), c = Math.cos(a), q = Math.sin(a), t = r * 1.75, w = r * 0.8; g.beginPath(); g.moveTo((x + c * t) * U, (y + q * t) * U); g.lineTo((x + c * r * 0.5 - q * w) * U, (y + q * r * 0.5 + c * w) * U); g.lineTo((x + c * r * 0.5 + q * w) * U, (y + q * r * 0.5 - c * w) * U); g.closePath(); g.fillStyle = hex; g.fill(); g.lineWidth = 1.2 * U; g.strokeStyle = "#fff"; g.stroke(); };
    let gm = 0, gx = 0, gy = 0; if (G) { gm = place(G.px != null ? G.px : G.x, G.pz != null ? G.pz : G.z, pr + 2, true); gx = _p.x; gy = _p.y; take(gx, gy, pr + 3); }
    let cm = 0, cx = 0, cy = 0; if (N.car && Math.hypot(N.car.x - V.x, N.car.z - V.z0) > 4) { cm = place(N.car.x, N.car.z, pr, true); cx = _p.x; cy = _p.y; if (cm === 1 || free(cx, cy, pr)) take(cx, cy, pr); else cm = 0; }
    take(fx, fy, 8 * F);
    let left = D < 130 ? 3 : 9; for (const q of N.places) { if (!left) break; if (place(q.x, q.z, pr, false) !== 1 || !free(_p.x, _p.y, pr - 1)) continue; take(_p.x, _p.y, pr); disc(g, U, _p.x * U, _p.y * U, q.icon, pr * U, q.home ? PINK : null); n.places++; left--; }          // (a phone's map: her home and the nearest, the rest is on the big one)
    for (const u of N.cops) {
        const m = place(u.x, u.z, 7 * F, true); if (!m) continue; n.cops++; if (m === 2) horn(_p.x, _p.y, 6 * F, "#2A6BFF");
        const on = Math.floor(V.t * 4 + n.cops) % 2, x = _p.x * U, y = _p.y * U; g.beginPath(); g.arc(x, y, 9 * F * U, 0, 6.2832); g.fillStyle = on ? "rgba(255,40,70,.35)" : "rgba(40,110,255,.35)"; g.fill();
        g.beginPath(); g.arc(x, y, 5 * F * U, 0, 6.2832); g.fillStyle = on ? "#FF2846" : "#2A6BFF"; g.fill(); g.lineWidth = 1.6 * U; g.strokeStyle = "#fff"; g.stroke();
    }
    if (cm) { if (cm === 2) horn(cx, cy, pr * 0.85, PINK); disc(g, U, cx * U, cy * U, "car", (cm === 2 ? 0.85 : 1) * pr * U, PINK); n.car = cm; }
    // friends: the dots first, then the names, each where it can be read
    const northA = V.north + H, nX = R + Math.sin(northA) * (R - 9 * F), nY = R - Math.cos(northA) * (R - 9 * F), names = N.named; names.length = 0; let on = 0;
    for (const f of N.friends) {
        const many = f.n > 1, r = (many ? 7.5 : 5.5) * F, m = place(f.x, f.z, r, true); f.m = m; if (!m) continue; n.friends++; if (m === 2) horn(_p.x, _p.y, r, f.hex); f.sx = _p.x; f.sy = _p.y; const x = _p.x * U, y = _p.y * U;
        g.beginPath(); g.arc(x, y, r * U, 0, 6.2832); g.fillStyle = f.hex; g.fill(); g.lineWidth = 2 * U; g.strokeStyle = "#fff"; g.stroke();
        if (many) { g.font = `700 ${10 * F * U}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 2.4 * U; g.strokeStyle = INK; g.strokeText(f.n, x, y + 0.6 * U); g.fillStyle = "#fff"; g.fillText(f.n, x, y + 0.6 * U); }
    }
    if (n.friends) {
        const px = 9.5 * F, h = px + 2, off = (x, y, hw, hh, cx, cy, r) => { const dx = Math.max(0, Math.abs(cx - x) - hw), dy = Math.max(0, Math.abs(cy - y) - hh); return dx * dx + dy * dy >= r * r; };
        const clear = (x, y, hw, hh, strict) => {
            if (Math.hypot(Math.abs(x - R) + hw, Math.abs(y - R) + hh) > R - 3 || !off(x, y, hw, hh, fx, fy, 11 * F) || !off(x, y, hw, hh, nX, nY, 7 * F)) return false;
            for (const q of names) if (Math.abs(q.x - x) < q.w / 2 + hw && Math.abs(q.y - y) < q.h / 2 + hh) return false;
            for (const q of N.friends) if (q.m && !off(x, y, hw, hh, q.sx, q.sy, 5.5 * F)) return false;
            if (strict) for (let i = 0; i < used.length; i += 3) if (!off(x, y, hw, hh, used[i], used[i + 1], used[i + 2])) return false;
            return true;
        };
        g.font = `700 ${px * U}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
        for (const f of N.friends) {
            if (f.m !== 1 || on >= 4 || Math.hypot(f.sx - fx, f.sy - fy) < 9 * F) continue;          // (right beside her: her arrow is over the dot, a name would only be in its way)
            const s = shortName(f.name), k = s + px; let w = WIDE.get(k); if (!w) { w = g.measureText(s).width / U + 3; if (WIDE.size > 60) WIDE.clear(); WIDE.set(k, w); }
            if (!spotFor(f, f.sx, f.sy, (f.n > 1 ? 7.5 : 5.5) * F + 1, w, h, clear)) continue;
            on++; names.push({ uid: f.uid, s, x: _b.x, y: _b.y, w, h }); g.lineWidth = 3 * U; g.strokeStyle = "rgba(255,255,255,.94)"; g.strokeText(s, _b.x * U, _b.y * U); g.fillStyle = INK; g.fillText(s, _b.x * U, _b.y * U);
        }
    }
    eachBeacon((k, x, zz, hex) => { if (k === "pin" || (G && G.key === k)) return; if (place(x, zz, 5, false) !== 1) return; n.lights++; g.beginPath(); g.arc(_p.x * U, _p.y * U, 5 * F * U, 0, 6.2832); g.fillStyle = hex; g.fill(); g.lineWidth = 2 * U; g.strokeStyle = "#fff"; g.stroke(); });
    if (gm) {
        n.lights++; const x = gx * U, y = gy * U, puls = 1 + 0.12 * Math.sin(V.t * 5); g.beginPath(); g.arc(x, y, (pr + 4.5) * puls * U, 0, 6.2832); g.globalAlpha = 0.32; g.fillStyle = G.hex; g.fill(); g.globalAlpha = 1;
        if (gm === 2) horn(gx, gy, pr + 1.5, G.hex); if (G.icon) disc(g, U, x, y, G.icon, (pr + 1.5) * U, G.hex); else { g.beginPath(); g.arc(x, y, pr * 0.8 * U, 0, 6.2832); g.fillStyle = G.hex; g.fill(); g.lineWidth = 2.4 * U; g.strokeStyle = "#fff"; g.stroke(); }
    }
    // north, a small mark on the rim
    if (free(nX, nY, 5 * F)) north(g, nX * U, nY * U, 6.4 * F * U);
    // her
    g.translate(fx * U, fy * U); g.beginPath(); g.arc(0, 0, 11 * F * U, 0, 6.2832); g.fillStyle = "rgba(233,30,99,.2)"; g.fill(); g.rotate(H - V.face); g.scale(U * F, U * F); g.lineJoin = "round";
    g.beginPath(); g.moveTo(0, -9); g.lineTo(6.6, 7); g.lineTo(0, 3.6); g.lineTo(-6.6, 7); g.closePath(); g.lineWidth = 3.4; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = PINK; g.fill();
    g.restore();
    return made < 2;          // (false: a sign was left for the next time)
}
