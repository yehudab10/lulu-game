// features/world/lapmap.js — 🌍 ONE WORLD (ci/onemap stage 3): the ONE map of the whole world.
//
// The highway is a 16 km lap (world.js LAP) and every place on it stands once, at a fixed lap metre — so the map is a
// ring: the lap line at the top, the road clockwise, every place a tick with its name, "you are here" (an arrow on the
// ring, or at your town's exit when you're in town) and friends as dots in their colours.
//   lapPlaces()            → [{ addr, name, emoji, m (lap metre), kind }] sorted by m — the same list on every screen
//   ahead(m, from)         → metres from lap metre `from` on to `m` (the road only goes one way)
//   miles(m)               → "3.1 mi"
//   drawLap(cv, { me, dots }) draws into a canvas; me / dots: { m (lap metre), hex?, name?, here? } → the dots (canvas px)
// Used by the 📱 🗺️ Map (solo, phone/apps.js) and the 👯 friends' map on the highway (together/map.js).
import { ctx } from "../../core/ctx.js";
import { LAP, lapS } from "../../world.js";
import { REST } from "../exits/index.js";
import { NAMES } from "../exits/lines.js";
import { GAS_LAP, LOOK_LAP } from "./places.js";
import { mapEntries as roadsideEntries } from "../places/roadside.js";
import { disc, chip } from "./mapicons.js";

let CACHE = null;
/** Every place on the lap, from fixed data (the towns' + JFK's lap metres are planned once, the same everywhere). */
export function lapPlaces() {
    if (CACHE) return CACHE;
    const out = [];
    const T = ctx.town;
    if (T && T.towns && T.exitOf) for (const id of Object.keys(T.towns)) {
        let s = null;
        try { s = T.exitOf(id, 0); } catch (e) { s = null; }
        if (s == null) continue;
        const d = T.towns[id];
        out.push({ addr: "hw:exit:" + id, name: d.name, emoji: d.emoji || "🏙️", m: lapS(s), kind: "town" });
    }
    try { const z = ctx.airport && ctx.airport.zones ? ctx.airport.zones(0, LAP) : []; if (z.length) out.push({ addr: "hw:jfk", name: "JFK", emoji: "✈️", m: lapS(z[0].s), kind: "airport" }); } catch (e) { /* off */ }
    REST.lap.forEach((m, i) => out.push({ addr: "hw:rest:" + i, name: NAMES[i % NAMES.length].short, emoji: "🅿️", m, kind: "rest" }));
    GAS_LAP.forEach((m, i) => out.push({ addr: "hw:gas:" + i, name: "Gas 'n' Go", emoji: "⛽", m, kind: "gas" }));
    LOOK_LAP.forEach((m, i) => out.push({ addr: "hw:lookout:" + i, name: "the Lookout", emoji: "🌄", m, kind: "lookout" }));
    // 🚔🚑 the roadside trooper post + traffic court, Hatzalah, Doc-in-a-Box (features/places/roadside.js — ci/roadside)
    out.push(...roadsideEntries());
    out.sort((a, b) => a.m - b.m);
    // (only cache once the towns' exits could be planned — a world exists)
    if (ctx.world && ctx.world.highway) CACHE = out;
    return out;
}
export const ahead = (m, from) => ((m - from) % LAP + LAP) % LAP;
export const miles = m => `${(Math.max(0, m) / 1609).toFixed(1)} mi`;

/** Where she is on the lap: on the highway her lap metre; in a town its exit's. */
export function myLapM() {
    const T = ctx.town;
    if (T && T.active && T.highwayS != null) return lapS(T.highwayS);
    return lapS(ctx.car ? ctx.car.s : 0);
}

/** What the last drawLap put where (canvas px): the ring, "you are here", the big places' chips (pins/map.js hangs each
 *  town's places off its chip; phone/apps.js puts the pulse over "you are here"). */
export const LAYOUT = { cx: 0, cy: 0, R: 0, W: 0, H: 0, U: 1, me: null, chips: [] };
const BIG = { town: 1, airport: 1, rest: 1 };
// (a town's own emoji isn't in the drawn set: its chip shows the drawn city)
const chipIc = p => p.kind === "town" ? "city" : p.kind === "airport" ? "plane" : p.emoji;
/** Draw the ring into a canvas (sized by the caller). → [{ uid?, x, y }] for the dots drawn.
 *  (ci/phoneui: drawn markers ≥ 18 px, the towns / JFK / rest areas as name chips ON the ring, the next exit in the middle) */
export function drawLap(cv, { me = null, dots = [] } = {}) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, U = cv.__u || 1;
    g.clearRect(0, 0, W, H);
    // the ground: a soft green with a lighter middle
    const bg = g.createRadialGradient(W / 2, H / 2, 10 * U, W / 2, H / 2, Math.max(W, H) * 0.7);
    bg.addColorStop(0, "#F2F7EC"); bg.addColorStop(1, "#DCEBD3"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.5, R = Math.min(W * 0.34, H * 0.36);
    const at = (m, r = R) => { const a = m / LAP * Math.PI * 2 - Math.PI / 2; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a }; };
    Object.assign(LAYOUT, { cx, cy, R, W, H, U, me: null, chips: [] });
    // a faint compass rose in the middle
    g.save(); g.translate(cx, cy); g.globalAlpha = 0.1; g.fillStyle = "#2b1b2e";
    for (let k = 0; k < 8; k++) { const l = (k % 2 ? 0.34 : 0.56) * R; g.beginPath(); g.moveTo(0, -l); g.lineTo(5 * U, 0); g.lineTo(0, 0); g.lineTo(-5 * U, 0); g.closePath(); g.fill(); g.rotate(Math.PI / 4); }
    g.restore();
    // the road: a dark edge, the grey asphalt, the yellow dashes
    g.strokeStyle = "#7d7782"; g.lineWidth = 15 * U; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#a7a1ab"; g.lineWidth = 12 * U; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#FFD54F"; g.lineWidth = 1.6 * U; g.setLineDash([5 * U, 7 * U]); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    // the lap line: a little chequered strip across the road
    { const p = at(0), q = 3 * U; g.save(); g.translate(p.x, p.y);
      for (let i = -2; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#2b1b2e" : "#fff"; g.fillRect(j * q - q, i * q, q, q); }
      g.restore(); }
    const places = lapPlaces();
    // the small pull-ins: a drawn marker on a white disc just outside the road
    const small = [];
    for (const p of places) if (!BIG[p.kind]) {
        let o = at(p.m, R + 19 * U);
        for (let k = 1; k < 4 && small.some(q => Math.hypot(q.x - o.x, q.y - o.y) < 18 * U); k++) o = at(p.m, R + (19 + 19 * k) * U);      // (two close together: one steps out)
        small.push(o); disc(g, U, o.x, o.y, p.emoji, 9.5 * U);
    }
    // the big ones: a name chip ON the ring at the exit (pushed in / out a little when two would touch)
    const boxes = [];
    for (const p of places) {
        if (!BIG[p.kind]) continue;
        const name = p.kind === "rest" ? "Rest area" : p.name;
        let o = at(p.m), b = null;
        for (const dr of [0, -24, 24, -46, 46]) {
            const q = at(p.m, R + dr * U);
            g.save(); g.globalAlpha = 0; b = chip(g, U, q.x, q.y, chipIc(p), name, W, H, { font: p.kind === "rest" ? 9.5 : 11 }); g.restore();
            if (!boxes.some(z => b.x < z.x + z.w + 2 * U && z.x < b.x + b.w + 2 * U && b.y < z.y + z.h + 2 * U && z.y < b.y + b.h + 2 * U)) { o = q; break; }
        }
        b = chip(g, U, o.x, o.y, chipIc(p), name, W, H, { font: p.kind === "rest" ? 9.5 : 11, fill: p.kind === "town" ? "#FFF3D6" : p.kind === "airport" ? "#E3F1FF" : "#fff" });
        boxes.push(b);
        LAYOUT.chips.push({ addr: p.addr, kind: p.kind, m: p.m, name: p.name, box: b });
    }
    const pts = [];
    for (const d of dots) {
        if (d.m == null) continue;
        const p = at(d.m, R + (d.here ? 0 : -16 * U));
        g.fillStyle = d.hex || "#E91E63"; g.strokeStyle = "#fff"; g.lineWidth = 2 * U;
        g.beginPath(); g.arc(p.x, p.y, 6 * U, 0, Math.PI * 2); g.fill(); g.stroke();
        if (d.name) { g.font = `700 ${10 * U}px Fredoka, Arial, sans-serif`; g.fillStyle = "#2b1b2e"; g.textAlign = "center"; g.fillText(d.name, p.x, p.y - 12 * U); }
        pts.push({ uid: d.uid, x: p.x, y: p.y });
    }
    if (me && me.m != null) {
        // the next exit up the road, in the middle of the ring
        const nx = places.filter(p => BIG[p.kind]).map(p => ({ p, d: ahead(p.m, me.m) })).filter(x => x.d > 40).sort((a, b) => a.d - b.d)[0];
        if (nx) {
            g.textAlign = "center"; g.textBaseline = "middle";
            g.font = `700 ${8.5 * U}px Fredoka, Arial, sans-serif`; g.fillStyle = "rgba(43,27,46,.55)"; g.fillText("NEXT EXIT", cx, cy - 22 * U);
            chip(g, U, cx, cy - 4 * U, chipIc(nx.p), nx.p.kind === "rest" ? "Rest area" : nx.p.name, W, H, { font: 12 });
            g.font = `700 ${15 * U}px Fredoka, Arial, sans-serif`; g.fillStyle = "#2b1b2e"; g.textAlign = "center"; g.fillText(miles(nx.d), cx, cy + 20 * U);
        }
        // "you are here": a big white arrow on the ring, pointing along the road (clockwise); the phone pulses a ring over it
        const p = at(me.m), h = p.a + Math.PI / 2, s = 11 * U;
        g.save(); g.translate(p.x, p.y); g.rotate(h);
        g.fillStyle = "rgba(233,30,99,.22)"; g.beginPath(); g.arc(0, 0, s * 1.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#E91E63"; g.strokeStyle = "#fff"; g.lineWidth = 2.5 * U; g.lineJoin = "round";
        g.beginPath(); g.moveTo(s * 1.3, 0); g.lineTo(-s, s * 0.9); g.lineTo(-s * 0.4, 0); g.lineTo(-s, -s * 0.9); g.closePath(); g.stroke(); g.fill();
        g.restore();
        LAYOUT.me = { x: p.x, y: p.y };
    }
    return pts;
}
