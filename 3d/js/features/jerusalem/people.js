// features/jerusalem/people.js — 🧍 JERUSALEM'S PEOPLE ARE PEOPLE (ci/jlm3; the owner, 2026-12-06: "People in Jerusalem streets
// aren't real for some reason and don't have the same types of faces as regular people?"). They were code-built figures
// (geo.js › person: a box body, a ball head — no face, no hair, no motion, nobody to greet). Now everyone who stands or sits
// about the city is one of the crowd's own people (homes/crowd.js › STANDERS: the same rigs, faces, hair, idles + the far
// LOD as Midwood's): the busker's ring, the tour group behind its guide, pairs talking on Yaffo, window-shoppers, families
// and kids waiting at the tram stops, the café tables on Ben Yehuda, the shuk's vendors + shoppers (and the Friday crush) —
// they talk with their hands, shift their weight, turn to look at her, and ✋ SAY HI answers in Jerusalem's own lines.
// Seeded per town (friends see the same people in the same places). The Kotel's people are QUIET (no ✋, no reactions; landing 2).
import { ctx, on } from "../../core/ctx.js";
import { PL } from "../town/plan.js";
import { shukState } from "./clock.js";
import { addStanders, addHold } from "../homes/crowd.js";
import { CROWD_TALK } from "../town/towns/jerusalem-lines.js";
import { OC } from "./oldcity.js";
import { cafeTables } from "./streets.js";
import { CAFE } from "./dolines.js";

// the city's clothes: white shirts + dark trousers, navy, olive, the seminary girls' long skirts, the tourists' brights
const TOP = ["#FFFFFF", "#F4EDE0", "#1F3B5C", "#2E4A3A", "#8D3B2E", "#455A64", "#90CAF9", "#E57373", "#6A1B9A", "#FFB74D", "#263238", "#B0BEC5"];
const BOT = ["#212121", "#263238", "#1A237E", "#3E2723", "#455A64", "#4E342E", "#37474F", "#5D4037"];
const pick = (R, a) => a[Math.floor(R() * a.length)];

// (the shuk is open / in its Friday crush: read once a second, not once a person a frame)
const SK = { t: -9, s: "open" };
const shuk = () => { const now = (ctx.time || 0); if (now - SK.t > 1) { SK.t = now; try { SK.s = shukState(); } catch (e) { SK.s = "open"; } } return SK.s; };
const shukOpen = () => { const s = shuk(); return s === "open" || s === "crush"; };
const shukCrush = () => shuk() === "crush";

/** Everyone who stands or sits about Jerusalem (local frame) — the crowd draws them. */
export function standers(R) {
    const out = [];
    const add = (x, z, h, o = {}) => {
        const look = o.look || (R() < 0.5 ? "woman" : R() < 0.6 ? "man" : "bochur");
        out.push(Object.assign({ x, z, h, look, top: look === "bochur" ? "#FFFFFF" : pick(R, TOP), bot: look === "bochur" ? "#212121" : pick(R, BOT) }, o, { look }));
    };
    const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    // ── Ben Yehuda (local x = along it from Yaffo, z = across) ──
    // the busker's ring: a half circle listening to him (def.people's busker stands at along 46, the +z side)
    const bx = 46, bz = 5.6;
    for (let i = 0; i < 7; i++) {
        const a = -1.2 + i * (2.4 / 6), r = 2.5 + (i % 2) * 0.6, x = bx + Math.sin(a) * r, z = bz - Math.cos(a) * r;
        add(x, z, face(x, z, bx, bz), { look: i === 3 ? "kid" : undefined, lines: CROWD_TALK.busker });
    }
    // a tour group on Ben Yehuda: the guide talking with her hands, a dozen tourists in red caps' colours facing her
    const gx = 76, gz = -1.6;
    add(gx, gz, -Math.PI / 2, { look: "woman", chat: true, top: "#FF7043", bot: "#455A64", lines: CROWD_TALK.guide });
    for (let i = 0; i < 9; i++) {
        const row = Math.floor(i / 4), col = i % 4, x = gx - 2.4 - row * 1.0 - (col % 2) * 0.2, z = gz - 1.5 + col * 1.0 + row * 0.25;
        add(x, z, face(x, z, gx, gz), { look: i === 5 ? "kid" : i % 3 === 0 ? "man" : "woman", top: i % 3 ? "#FFFFFF" : "#90CAF9", bot: i % 2 ? "#5D4037" : "#1A237E", lines: CROWD_TALK.tourist });
    }
    // the café tables: one to three at each, on the chairs, facing the table (streets.js builds the tables at these spots)
    // (ci/jlm3 landing 3: who sits at each is do.js's — dolines.js CAFE.tables › people[].looks: she sits with them)
    for (const t of cafeTables()) {
        const who = CAFE.people[CAFE.tables[t.i]] || {}, looks = who.looks || [];
        [0, Math.PI, Math.PI / 2, Math.PI * 1.5].slice(0, t.sat).forEach((a0, i) => {
            const a = a0 + 0.2, x = t.u + Math.sin(a) * 0.8, zz = t.z + Math.cos(a) * 0.8;
            add(x, zz, a + Math.PI, { sit: true, chat: t.sat > 1 && i < 2, look: looks[i] || (i === 2 && t.u % 4 === 0 ? "kid" : undefined), lines: CROWD_TALK.cafe });
        });
    }
    // seminary girls on a break (def.spots.seminary is along 84 on the −z side): three in long skirts, talking
    for (let i = 0; i < 3; i++) { const x = 88 + i * 0.8, z = -5.2 + (i % 2) * 0.7; add(x, z, face(x, z, 88.8, -4.6), { look: "woman", chat: true, top: ["#FFFFFF", "#90CAF9", "#F8BBD0"][i], bot: "#263238", lines: CROWD_TALK.seminary }); }
    // ── Yaffo St (local x across, z along) ──
    const Y = PL.byName && PL.byName["Yaffo St"];
    if (Y) for (let u = Y.a0 + 18, k = 0; u < Y.a1 - 14; u += 24, k++) for (const sd of [-1, 1]) {
        if (Math.abs(u) < 14 || (k + (sd > 0 ? 1 : 0)) % 3 === 2) continue;
        const z = u + ((k * 5) % 7) - 3;
        if ((k + sd) % 2) { const x = Y.c + sd * (Y.walk - 0.9); add(x, z, sd > 0 ? Math.PI / 2 : -Math.PI / 2); }          // (looking in a window)
        else {
            // two (sometimes a family: + a kid) stopped to talk
            const xm = Y.c + sd * (Y.walk - 2.4);
            add(xm, z, 0, { chat: true }); add(xm, z + 1.0, Math.PI, { chat: true });
            if (k % 3 === 0) add(xm + sd * 0.7, z + 0.5, sd > 0 ? -Math.PI / 2 : Math.PI / 2, { look: "kid" });
        }
    }
    // people waiting at every tram stop: on the island, clear of the bench + the doors' line, a family at some
    const RL = PL.def && PL.def.rail;
    if (RL && RL.stations) RL.stations.forEach((sd, k) => {
        const n = 3 + (k % 3);
        for (let i = 0; i < n; i++) {
            const dz = [4.5, 7.5, -6.5, 10.5, -9.5][i], x = RL.x + ((i + k) % 2 ? -0.35 : 0.3);
            add(x, sd.z + dz, ((i + k) % 2 ? 0 : Math.PI) + (R() - 0.5) * 0.6, { look: i === 3 ? "kid" : undefined, chat: i === 1, lines: CROWD_TALK.tram });
        }
    });
    // ── the shuk (Machane Yehuda St: local x along it, z across) — open / the Friday crush only ──
    const L = shukLane();
    if (L) {
        let n = 0;
        for (const s of [-1, 1]) for (let x = L.x1 - 1.7; x >= L.x0 + 1.7; x -= 3.4, n++) {
            if (VENDOR_X.some(v => v.s === s && Math.abs(v.x - x) < 2)) continue;       // (the four who sell are core/people's — shuk.js)
            if (n % 2) continue;                                                          // (every other stall: a vendor out front of it)
            add(x + 0.4, L.z + s * (L.front + 1.6), s > 0 ? Math.PI : 0, { look: n % 5 === 0 ? "bochur" : R() < 0.6 ? "man" : "woman", show: shukOpen, chat: n % 3 === 0, lines: CROWD_TALK.vendor });
        }
        let p2 = 0;
        for (let x = L.x0 + 5; x < L.x1 - 3; x += 5.2) {
            const z = L.z + ((p2 * 7) % 5 - 2) * 0.55, s = p2 % 2 ? 1 : -1;
            add(x, z, s > 0 ? 0 : Math.PI, { show: shukOpen, look: p2 % 6 === 2 ? "kid" : undefined, lines: CROWD_TALK.shopper });
            p2++;
        }
        // the Friday crush: the lane full, shoulder to shoulder at the counters
        let q = 0;
        for (let x = L.x0 + 3; x < L.x1 - 2; x += 3.1) for (const s of [-1, 1]) {
            if ((q++ % 3) === 1) continue;
            const z = L.z + s * (L.front - 1.2 - ((q * 7) % 5) * 0.12);
            add(x + ((q * 13) % 7) * 0.1, z, s > 0 ? 0 : Math.PI, { show: shukCrush, look: q % 7 === 3 ? "kid" : undefined, lines: CROWD_TALK.crush });
        }
    }
    // ── the Kotel plaza: people praying at the Wall (clusters at the stones, a few further back; the men's section +x of
    //    the mechitza, the women's −x) and a few visitors standing in the upper plaza looking at it. All QUIET: no ✋, no
    //    reactions, nobody turns to her — ci/jlm3 landing 2 (they were faceless code-built figures)
    const K = OC.plaza, MX = OC.mechitza, WZ = K.z1;
    const spread = (xa, xb, n, o) => {
        const pts = [];
        for (let tries = 0; pts.length < n && tries < 800; tries++) {
            const near = R() < 0.7, x = xa + R() * (xb - xa), z = near ? WZ - 0.9 - R() * 2.6 : WZ - 5 - R() * 9;
            if (pts.some(q => Math.hypot(q.x - x, q.z - z) < (near ? 0.95 : 1.8))) continue;
            pts.push({ x, z });
            add(x, z, (R() - 0.5) * 0.3, Object.assign({ quiet: true, pray: true }, o(pts.length)));
        }
    };
    spread(MX + 1.3, K.x - 2, 26, i => ({ look: i % 3 ? "bochur" : "man", top: i % 2 ? "#F2F2F2" : "#1E1E1E", bot: "#1C1C1C" }));
    spread(-K.x + 2, MX - 1.3, 18, i => ({ look: "woman", top: ["#BFD3E6", "#EFE6D2", "#F8BBD0", "#B0BEC5", "#FFFFFF"][i % 5], bot: ["#1F2D63", "#5D4037", "#263238"][i % 3] }));
    for (let i = 0; i < 10; i++) {
        const x = -K.x + 6 + R() * (K.x * 2 - 12), z = K.z0 + 8 + R() * (OC.part - K.z0 - 12);
        add(x, z, (R() - 0.5) * 0.5, { quiet: true, look: i === 4 ? "kid" : undefined, top: pick(R, TOP) });
    }
    for (const fn of MORE) { try { fn(add, R); } catch (e) { console.error("[jerusalem] more people", e); } }
    return out;
}
// (the shuk lane's geometry — shuk.js › lane(), repeated here so the crowd can spawn before the stalls are built)
const VENDOR_X = [{ x: -14, s: -1 }, { x: -30, s: 1 }, { x: -50, s: -1 }, { x: -72, s: 1 }];
function shukLane() {
    const st = PL.byName && PL.byName["Machane Yehuda St"];
    if (!st) return null;
    const yaf = PL.byName["Yaffo St"], agr = PL.byName["Agrippas St"];
    return { z: st.c, x0: st.a0 + (agr ? agr.outer : 6) + 1, x1: st.a1 - (yaf ? yaf.outer : 6) - 1.5, front: st.outer + 0.9 };
}
// (ci/il-street: another feature's own people in the same crowd — the falafel stands' queues: fn(add, R); add(x, z, heading, { show, look, lines… }))
const MORE = [];
export function addMore(fn) { MORE.push(fn); }
addStanders("jerusalem", standers);
// 🚦 walkers wait at the trackway's edge while a tram is coming (or passing) — crowd.js › HOLDS (ci/jlm3)
export function tramHold(lx, lz) {
    const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T, RL = T && T.rail;
    if (!RL || !RL.street || Math.abs(lx - RL.x) > 5.0) return false;
    for (const tr of T.trains) {
        if (!tr.obj.visible || tr.state === "wait") continue;
        const along = (lz - tr.z) * tr.cfg.dir;
        if (along > -tr.half - 3 && along < tr.half + 40) return true;
    }
    return false;
}
addHold("jerusalem", tramHold);
on("town:leave", () => { SK.t = -9; });
