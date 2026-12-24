// features/wrecks/show.js — 🪧 WHO COMES: three people who put their heads in while she works, one after another; and the open house, where they walk through the rooms and talk about
// what is really there. Then she sells to one of them, in their own language, or to cousin Getzel, or to nobody. Mr. Pinsky, too, when the wrong wall went.
import { ctx } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { COLORS, THINGS, SLOTS, JOBS, TUNE } from "./data.js";
import { BUYERS, GETZEL, HER, PINSKY, BACK } from "./people.js";
import * as R from "./rules.js";
import { S, holy, roll, pick, fmt, fill, save } from "./state.js";
import { sell, keep, answer, left } from "./engine.js";
import { DOORX, Z0, Z1, W, WALLX, AT, KEEPAT, BATH, DRIP } from "./plan.js";

const IN = [DOORX, Z1 - 0.75], LANE = 0.6, NM = b => BUYERS[b].one || BUYERS[b].name;
const gone = (rt, id) => { const p = rt.byId[id]; if (!p) return; p.p.obj.removeFromParent(); rt.people.splice(rt.people.indexOf(p), 1); delete rt.byId[id]; };
/** One of them comes in. → a walker: go(x, z) walks through the doorways, not the walls */
function guest(rt, b, id = "g_" + b) {
    const B = BUYERS[b], q = rt.person(id, B.key, { x: IN[0], z: IN[1], ry: Math.PI }, { name: NM(b), colors: B.colors, collide: false }), m = B.mate ? rt.person(id + "_m", B.mate.key, { x: IN[0] + 0.5, z: IN[1] + 0.15, ry: Math.PI }, { name: B.name, colors: B.mate.colors, collide: false }) : null;
    const G = { b, id, q, m, way: [], say: 0, x: IN[0], z: IN[1] }; (rt.data.w.guests || (rt.data.w.guests = [])).push(G);
    G.go = (x, z) => { const room = v => Math.round(v / W), a = room(G.x), c = room(x); G.way = a === c ? [[x, z]] : [[G.x, LANE], [x, LANE], [x, z]]; return new Promise(res => { G.res = res; }); };
    G.out = async () => { await G.go(IN[0], IN[1]); drop(rt, G); };
    return G;
}
function drop(rt, G) { const L = rt.data.w.guests, i = L.indexOf(G); if (i >= 0) L.splice(i, 1); gone(rt, G.id); gone(rt, G.id + "_m"); }
const LOOK = (G, q) => G.q.p.face(q[0], q[1], 0.3, 6);

/** Where a thing they care about is, to walk up to: [x, z, what they look at]. */
function where(r, f) {
    const w = { shag: [1.2, 0.6], layers: [1.2, 0.6], paper: [0.8, 0.7], rawwood: [0.8, 0.7], wood: [0.8, 0.7], open: [WALLX[r.good], -0.5], walls: [WALLX[1] - 0.9, -0.9], drip: [DRIP + 0.2, -1.5], painted: [DRIP + 0.4, -1.5], dry: [DRIP + 0.4, -1.5], flicker: [-1.5, -1.3], steady: [-1.5, -1.3], tubin: [-4.2, 0.9], board: [-4.2, 0.9], carp: [-4.2, 0.5], tubout: [BATH, -1.6], pigeon: [4.8, -1.8], cousins: [4.8, -1.6], lease: [4.1, -1.8], box: [5.1, -1.8] }[f]; if (w) return w;
    if (f.startsWith("k:")) { const n = r.kept.indexOf(f.slice(2)), p = KEEPAT[Math.min(1, Math.max(0, n))]; return [p[0] + (p[0] > 5 ? -0.7 : 0.5), p[1] + 1.0]; }
    for (const s of SLOTS) if (r.put[s] && THINGS[s].o[r.put[s]].tags.includes(f)) { const a = s === "table" && r.ways.tub && r.ways.tub !== "tubout" ? AT.tableIn : AT[s]; return s === "pic" ? [a[0] - 0.9, -1.5] : [a[0] + (a[0] > 5 ? -1.2 : 1.0), a[1] + 1.0]; }
    for (const [m, x] of [["living", 0.4], ["bed", 5.2], ["kitchen", -6.4]]) if (r.paint[m] && COLORS[r.paint[m][0]].tag === f) return [x, -1.4];
    return [0.4, 0.4];
}
/** What b has to say on the way round: the three things that matter most to them, of what is there. */
export function remarks(r, b) { const B = BUYERS[b], F = R.facts(r); return Object.keys(F).filter(f => B.tour[f]).map(f => [Math.abs((B.likes[f] || 0) - ((B.hates || {})[f] || 0)) + 0.01, f]).sort((x, y) => y[0] - x[0]).slice(0, 3).map(x => x[1]); }

export const show = {
    setup(rt) {
        const d = rt.data.w, r = d.r; d.popT = 9; show.worked(rt);
        d.hot({ id: "wrSign", easy: 1, x: -0.35, z: 1.95, r: 0.75, enabled: () => !d.carry, label: () => (r.open ? "Take the sign in" : "The sign for the lawn"), action: q => sign(q, d, r) });
        // (she came back while the sign was out: they're due again)
        r.open = 0;
    },
    /** Something got done: somebody saw her through the window. */
    worked(rt) { const d = rt.data.w, r = d.r, n = Object.keys(r.marks).length + (r.marks.paint != null ? 0 : 0); d.due = d.mode === "mine" ? r.buyers.filter((b, i) => r.heard[b] == null && n > i) : []; if (d.due.length) d.popT = Math.max(d.popT || 0, 5); },
    /** 🪑 Upstairs, in the middle of the room, all at once. */
    pinsky(rt, x) { const at = rt.byId.pinsky; if (x == null) { if (at) gone(rt, "pinsky"); return; } if (at) return; rt.person("pinsky", PINSKY.key, { x, z: -1.45, ry: 0.2 }, { name: PINSKY.name, colors: PINSKY.colors, y: 2.84, collide: false, pose: {} }); },
    fixSetup(rt) {
        const d = rt.data.w, b = d.fix, B = BUYERS[b.b]; rt.person("owner", B.key, { x: DOORX - 1.6, z: 1.5, ry: 2.6 }, { name: NM(b.b), colors: B.colors });
        rt.wait(1).then(() => { if (!rt.disposed) rt.bubble(B.back, rt.byId.owner.p.obj, 4, { hold: true }); });
        rt.hot({ id: "wrOwner", who: "owner", x: DOORX - 1.6, z: 1.5, r: 1.2, label: `💬 ${NM(b.b)}`, action: q => q.say(NM(b.b), b.job === "wall" ? "It's the broom. It was ALWAYS the broom. Where did you find a broom that tall?" : "Under the paint. It's all under the paint. I've been putting out bowls.", { emoji: B.emoji, color: B.color, person: q.byId.owner }) });
    },
    async fixed(rt) { const d = rt.data.w, b = d.fix; if (d.over) return; d.over = 1; answer(b.id, "fixed"); const B = BUYERS[b.b]; [660, 880, 990].forEach((f, i) => tone(f, 0.1, "triangle", 0.1, 0, i * 0.1)); await rt.wait(0.9); if (rt.disposed) return; await rt.say(NM(b.b), BACK.fixed, { emoji: B.emoji, color: B.color, person: rt.byId.owner }); if (!rt.disposed) rt.leave(); },
    tick(rt, dt) {
        const d = rt.data.w;
        for (const G of (d.guests || []).slice()) {
            let v = 0; if (G.way.length) { const [x, z] = G.way[0], dx = x - G.x, dz = z - G.z, l = Math.hypot(dx, dz); if (l < 0.05) { G.way.shift(); if (!G.way.length && G.res) { const f = G.res; G.res = null; f(); } } else { v = G.fast || 1.9; const s = Math.min(l, v * dt); G.x += dx / l * s; G.z += dz / l * s; G.h = Math.atan2(dx, dz); } }
            const o = G.q.p.obj; o.position.set(G.x, 0, G.z); if (v) o.rotation.y = G.h; else if (G.face) { const a = Math.atan2(G.face[0] - G.x, G.face[1] - G.z); o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * Math.min(1, dt * 5); } G.q.pose.walk = v;
            if (G.m) { const p = G.m.p.obj, tx = G.x - 0.62, tz = G.z + 0.22, l = Math.hypot(tx - p.position.x, tz - p.position.z), s = Math.min(l, 2.1 * dt); if (l > 0.03) { p.position.x += (tx - p.position.x) / l * s; p.position.z += (tz - p.position.z) / l * s; p.rotation.y = Math.atan2(tx - p.position.x, tz - p.position.z) || p.rotation.y; } else p.rotation.y = o.rotation.y; G.m.pose.walk = l > 0.05 ? 1.9 : 0; }
        }
        // somebody puts their head in
        if (d.mode !== "mine" || d.touring || rt.mode || rt.busy || ctx.dialogOpen || holy() || !d.due || !d.due.length || d.carry) return;
        if ((d.guests || []).length) return; if ((d.popT -= dt) > 0) return; d.popT = 16; pop(rt, d, d.due.shift());
    },
    over(rt) { const d = rt.data.w; if (d && d.r) d.r.open = 0; },
};
/** A head in the door: one thing they'd like, and another if she asks. */
async function pop(rt, d, b) {
    const r = d.r, B = BUYERS[b], G = guest(rt, b); r.heard[b] = 0; save(); tone(180, 0.06, "square", 0.07); tone(180, 0.06, "square", 0.07, 0, 0.16);
    await G.go(DOORX - 0.55, 1.35); if (rt.disposed) return; G.face = [0, -1]; rt.bubble(B.pop[0], G.q.p.obj, Math.max(4, B.pop[0].length / 14), { hold: true });
    const h = rt.hot({ id: "wrPop", who: G.id, track: true, x: G.x, z: G.z, r: 1.5, enabled: () => !d.carry && !!rt.byId[G.id], label: `💬 ${B.name}`, action: async q => { G.face = [q.lulu.obj.position.x, q.lulu.obj.position.z]; r.heard[b] = 1; save(); G.asked = 1; await q.say(NM(b), B.pop[1], { emoji: B.emoji, color: B.color, person: G.q }); G.left = 1.5; } });
    G.left = 24; while (!rt.disposed && (G.left -= 0.25) > 0) { await rt.wait(0.25); if (G.asked && !rt.busy) G.left = Math.min(G.left, 1.5); if (rt.busy) G.left = Math.max(G.left, 2); } if (rt.disposed) return; rt.hots.splice(rt.hots.indexOf(h), 1); G.face = null; await G.out();
}

// ── 🪧 ──
async function sign(rt, d, r) {
    if (d.touring) return; const me = { emoji: "🪧", color: "#C2185B", person: { p: rt.lulu, pose: {} } };
    if (holy()) { rt.bubble(HER.holy, rt.lulu.obj, 3); return; } const g = R.getzel(r, S.hot), L = left(r);
    const i = await rt.choose("Lulu", L.length ? pick(["It's not finished. It's never finished. It's a HOUSE.", "There's still a list. The list knows where I am."]) : "It's ready. I'm not. It's ready.", ["Put out OPEN HOUSE", `Call cousin Getzel · ${fmt(g)} 💰, he doesn't look`, "I'm keeping this one", "‹ Not yet"], me);
    if (i === 0) return tour(rt, d, r);
    if (i === 1) { const j = await rt.choose(GETZEL.name, pick(GETZEL.hi), [`Sold · ${fmt(g)} 💰`, "‹ Look at it first, Getzel"], { emoji: GETZEL.emoji, color: GETZEL.color }); if (j !== 0) return; await rt.say(GETZEL.name, GETZEL.done, { emoji: GETZEL.emoji, color: GETZEL.color }); return sold(rt, d, "getzel", g); }
    if (i === 2) { const K = R.kept(r), j = await rt.choose("Lulu", `Mine. In the realtor's book it's worth ${fmt(K.worth)} now, and somebody would pay good rent to live here.`, ["It's mine", "‹ No, somebody should have it"], me); if (j !== 0) return; d.over = 1; const why = await keep(d.id); if (why) { d.over = 0; rt.bubble("The town clerk says somebody else has papers for this door. It's a sale or nothing.", rt.lulu.obj, 4); return; } party(rt); rt.bubble(HER.keep, rt.lulu.obj, 3.4); await rt.wait(3); if (!rt.disposed) rt.leave(); }
}
function party(rt) { const p = rt.lulu.obj.position; for (let i = 0; i < 3; i++) rt.wait(i * 0.3).then(() => { if (!rt.disposed) rt.burst({ x: p.x + (i - 1) * 0.6, y: 2, z: p.z }); }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.11, 0, i * 0.11)); if (rt.lulu.act) rt.lulu.act("cheer", 1.4); }
async function sold(rt, d, b, n) { if (d.over) return; d.over = 1; const o = sell(d.id, b, n); if (!o) return; party(rt); rt.bubble(o.net > 0 ? HER.sold : "I sold a house! …I sold it for less than I put in it. The house won.", rt.lulu.obj, 3.6); await rt.wait(3.2); if (!rt.disposed) rt.leave(); }
/** All three, through all three rooms. */
async function tour(rt, d, r) {
    d.touring = 1; r.open = 1; const again = !!r.seen; r.hag = r.hag || {}; for (const G of (d.guests || []).slice()) drop(rt, G); if (rt.data.w.guests) d.guests.length = 0; for (const h of rt.hots.slice()) if (h.id === "wrPop") rt.hots.splice(rt.hots.indexOf(h), 1); rt.bubble("It's open! Come in! Mind the… just mind.", rt.lulu.obj, 2.6);
    const one = async (b, i) => {
        await rt.wait(0.6 + i * 2.2); if (rt.disposed) return; const G = guest(rt, b), B = BUYERS[b], L = remarks(r, b); G.fast = d.quick ? 9 : 0; tone(620, 0.08, "sine", 0.08);
        for (const f of L) { const [x, z] = where(r, f); await G.go(x + (i - 1) * 0.28, z + (i % 2) * 0.22); if (rt.disposed) return; G.face = [x, z - 1.4]; await rt.wait(0.4); rt.bubble(B.tour[f], G.q.p.obj, d.quick ? 0.4 : Math.max(2.8, B.tour[f].length / 17), { hold: true }); await rt.wait(d.quick ? 0.2 : Math.max(2.9, B.tour[f].length / 17 + 0.2)); if (rt.disposed) return; }
        // (and one of them may put a hand on the wall)
        for (const j of R.covers(r)) if (!(r.found || {})[j] && roll() < TUNE.cover.find) { const [x, z] = j === "wall" ? [WALLX[1 - r.good] + 0.9, 0] : where(r, "painted"); await G.go(x, z); if (rt.disposed) return; G.face = [x - (j === "wall" ? 1 : 0), z - 1]; (r.found || (r.found = {}))[j] = 1; tone(105, 0.2, "sine", 0.22); await rt.wait(0.4); rt.bubble(j === "wall" ? "This is a broom. …Good afternoon. There's a MAN up there." : "Knock, knock. …It's WET. The wall is wet. Under the paint, the wall is WET.", G.q.p.obj, 4, { hold: true }); await rt.wait(d.quick ? 0.2 : 4); if (rt.disposed) return; }
        await G.go(-1.45 + i * 1.4, -0.35 - (i % 2) * 0.3); if (rt.disposed) return; G.face = [0.2, 3]; G.ready = 1;
        rt.hot({ id: "wrBuy_" + b, who: G.id, track: true, x: G.x, z: G.z, r: 1.35, enabled: () => !d.over && !!rt.byId[G.id], label: `💬 ${B.name}`, action: q => deal(q, d, r, G, again) });
    };
    await Promise.all(r.buyers.map(one)); if (rt.disposed) return; r.seen = 1; save(); if (!d.over) rt.bubble("They're all looking at me. This is the part where I'm a businesswoman.", rt.lulu.obj, 3);
    rt.hot({ id: "wrEnd", x: -0.35, z: 1.95, r: 0.6, pull: -0.4, enabled: () => !d.over && !!d.touring, label: "Nobody today. Take the sign in", action: async q => { for (const G of (d.guests || []).slice()) G.out(); for (const h of q.hots.slice()) if (/^wrBuy_|^wrEnd/.test(h.id)) q.hots.splice(q.hots.indexOf(h), 1); d.touring = 0; r.open = 0; r.hag = {}; q.bubble("Thank you for coming! It isn't you! It's the house! It's a LITTLE you!", q.lulu.obj, 3); } });
}
/** One of them, and what she says back. */
async function deal(rt, d, r, G, again) {
    const b = G.b, B = BUYERS[b], o = { emoji: B.emoji, color: B.color, person: G.q }, t = R.taste(r, b), P = h => R.offer(r, b, { hot: S.hot, haggle: h, again }); G.face = [rt.lulu.obj.position.x, rt.lulu.obj.position.z];
    if (!r.hag[b]) {
        await rt.say(NM(b), B.sum[t < 0.4 ? 0 : t < 0.75 ? 1 : 2], o); const A = B.deal.a, order = R.draw(["0", "1", "2"], 3, r.seed + b).map(Number), i = await rt.choose(NM(b), `${fmt(P("plain"))} coins. ${B.deal.ask}`, order.map(k => A[k][0]).concat("‹ Let me think"), o); if (i < 0 || i > 2 || rt.disposed) return;
        const a = A[order[i]]; if (a[1] === "good" && rt.lulu.act) rt.lulu.act("thanks"); await rt.say(NM(b), a[2], o); r.hag[b] = a[1];
    }
    const n = P(r.hag[b]), j = await rt.choose(NM(b), `${fmt(n)} coins. For the house.`, [`Sold · ${fmt(n)} 💰`, "‹ I'll ask the others"], o); if (j !== 0 || d.over) return;
    for (const Q of (d.guests || []).slice()) if (Q !== G) Q.out(); await sold(rt, d, b, n);
}
ctx.wrecks.debug.show = { remarks, where };
void Z0; void LOOK; void fill; void JOBS;
