// features/km101/meal.js — 🥗 THE TWENTY SALADS nobody ordered (roadmap 110 part 14). Moshiko brings four at a time and doesn't stop; she picks a
// plate (stick / a finger on it) and ✋ takes a bite. Every bite fills her (the belt on the left), lemonade makes room, a plate left standing
// hurts him — so she slips it to Madam over the wall, while his back is turned. How far she gets, what she leaves and what she says at "I'm full"
// is how he remembers her. Coins only go out.
import * as THREE from "three";
import { ctx, emit, css } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { input } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { dissolve } from "../../core/transition.js";
import { handOver } from "../../core/handover.js";
import { addDish, colorOf } from "../dinner/food.js";
import { EAT, SALADS, LEMON, PRICE, WHO, L } from "./data.js";
import { TABLE, CHAIR, MATE, CAMEL } from "./place.js";
import { S, X } from "./state.js";

for (const s of SALADS) addDish(s.id, s.c);
const pick = a => a[Math.floor(Math.random() * a.length)], rand = ([a, b]) => a + Math.random() * (b - a), sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const TOP = TABLE.top + 0.012;
/** Where the twenty stand (4 across to her × 5 along), the lemonade at her left. */
const SLOT = i => ({ x: TABLE.x + 0.45 - Math.floor(i / 5) * 0.285, z: TABLE.z + (i % 5 - 2) * 0.3 + (Math.floor(i / 5) % 2) * 0.05 });
const JUG = { x: TABLE.x + 0.42, z: TABLE.z + 0.86 };

css("km101", `
#kmBelt { position: fixed; left: max(14px, env(safe-area-inset-left)); top: 50%; transform: translateY(-50%) scale(.9); opacity: 0; transition: opacity .3s, transform .3s; z-index: 30; pointer-events: none; }
#kmBelt.on { opacity: 1; transform: translateY(-50%); }
#kmBelt svg { width: 92px; height: 92px; display: block; filter: drop-shadow(0 3px 0 rgba(43,27,46,.35)); }
#kmBelt .kb-n { font: 800 17px var(--font, Fredoka, Arial, sans-serif); color: #fff; text-align: center; text-shadow: 0 2px 3px rgba(0,0,0,.65); margin-top: -4px; }
#kmGive { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: 34%; z-index: 40; opacity: 0; pointer-events: none; transition: opacity .25s, transform .2s; border: 0; border-radius: 18px; padding: 10px 16px; min-height: 46px; font: 700 16px var(--font, Fredoka, Arial, sans-serif); color: #2b1b2e; background: #FFF8EE; box-shadow: 0 4px 0 rgba(43,27,46,.35); display: flex; gap: 8px; align-items: center; }
#kmGive.on { opacity: 1; pointer-events: auto; } #kmGive:active { transform: translateY(2px); } #kmGive.eye { background: #FFD0C2; } #kmGive svg { width: 30px; height: 30px; } #kmGive kbd { font: 700 13px inherit; opacity: .6; }
@media (max-height: 460px) { #kmBelt { left: max(10px, env(safe-area-inset-left)); top: 60%; } #kmBelt svg { width: 72px; height: 72px; } }
@media (orientation: portrait) { #kmBelt { top: 30%; } #kmGive { bottom: 16%; } }
body.tv #kmBelt svg { width: 150px; height: 150px; } body.tv #kmBelt .kb-n { font-size: 28px; } body.tv #kmGive { font-size: 26px; }
`);
const el = (tag, id) => { let e = document.getElementById(id); if (!e) { e = document.createElement(tag); e.id = id; document.body.appendChild(e); } return e; };
/** Her belt: the pin moves hole by hole as she fills up; at the last hole she's full. */
function belt(k, n) {
    const e = el("div", "kmBelt"), w = 20 + 9 * k, c = k > 0.8 ? "#E0573E" : k > 0.5 ? "#E8A53A" : "#58B368";
    e.innerHTML = `<svg viewBox="0 0 96 96"><ellipse cx="48" cy="48" rx="${w + 9}" ry="${27 + 6 * k}" fill="#4FC3E8" stroke="#2b1b2e" stroke-width="3"/><path d="M${48 - w - 9} 46 Q48 ${58 + 5 * k} ${48 + w + 9} 46 v11 Q48 ${69 + 5 * k} ${48 - w - 9} 57z" fill="#8A5630" stroke="#2b1b2e" stroke-width="3"/><rect x="38" y="${49 + 4 * k}" width="20" height="17" rx="4" fill="${c}" stroke="#2b1b2e" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${62 + i * 5}" cy="${59 + 3 * k - i * 0.9}" r="1.8" fill="${k * 5 > i ? c : "#2b1b2e"}"/>`).join("")}</svg><div class="kb-n">${n} of 20</div>`;
    e.classList.add("on");
}
const CAMEL_SVG = `<svg viewBox="0 0 32 32"><path d="M4 26v-9c0-3 2-5 5-5 1-4 6-4 7 0h2c2 0 3-1 3-3V7c0-2 1-3 3-3h3l2 3-2 2h-2v6c0 3-2 5-5 5v6h-3v-5h-7v5z" fill="#D9A45E" stroke="#2b1b2e" stroke-width="2" stroke-linejoin="round"/></svg>`;

/** Which chair is hers (a friend may have the first one). */
export function seatFor(rt) { const M = ctx.together && ctx.together.mates ? ctx.together.mates() : []; for (const c of [CHAIR, ...MATE]) if (!M.some(m => Math.hypot(m.x - c.x, m.z - c.z) < 0.5)) return c; return CHAIR; }
const as = (rt, id) => ({ emoji: WHO[id].emoji, color: WHO[id].color, person: rt.byId[id] });

/** The whole meal. `quick` tests: nothing. → resolves when she's up again */
export async function meal(rt) {
    const d = rt.data; if (d.C) return; const me = rt.lulu, cook = rt.byId.moshiko, P = as(rt, "moshiko");
    const m = d.meal = { plates: [], n: 0, tasted: 0, full: 0, sel: -1, gave: 0, caught: 0, trips: 0, lemon: 0, bite: null, give: null, watch: false, t: 0 };
    dissolve(() => { d.C = Object.assign({}, seatFor(rt)); rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true }; d.shot = "talk"; rt.camFn = lens; });
    try {
        await rt.walkNpc("moshiko", [[5.0, 1.0], [4.6, 0.6]]); if (rt.disposed) return;
        const back = L.greetBack[S.last]; const i = await rt.choose(WHO.moshiko.name, S.n && back ? back : pick(L.greet), L.greetRows, P); if (rt.disposed) return;
        await rt.say(WHO.moshiko.name, i === 1 ? L.small : i === 2 ? L.look : L.menu, P); if (rt.disposed) return;
        d.owe = PRICE.meal; d.shot = "seat"; bringing(rt, m); put(rt, m, "lemon"); belt(0, 0);
        await eating(rt, m); if (rt.disposed) return; m.over = true; el("div", "kmBelt").classList.remove("on"); el("button", "kmGive").classList.remove("on");
        await ending(rt, m, P); if (rt.disposed) return; await pay(rt, P); if (rt.disposed) return;
        S.n++; S.best = Math.max(S.best, m.tasted); if (m.tasted >= 20 && !S.all) { S.all = true; if (d.wall) d.wall.mesh.visible = true; } saveSoon();
        if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { mins: PRICE.fedMins, from: L.title }); emit("km101:meal", { tasted: m.tasted, left: leftovers(m), gave: m.gave, caught: m.caught, last: S.last });
    } catch (e) { console.error("[km101] meal", e); }
    finally { m.over = true; if (!rt.disposed) up(rt); }
}
function up(rt) {
    const d = rt.data; el("div", "kmBelt").classList.remove("on"); el("button", "kmGive").classList.remove("on");
    dissolve(() => { const C = d.C; d.C = null; d.food.take("k:"); d.fork.visible = d.ring.visible = d.jug.visible = false; rt.lulu.hand = null; rt.camFn = null; rt.luluPose = null; d.meal = null; if (C) rt.lulu.obj.position.set(C === CHAIR || C.x > 7 ? 7.6 : C.x, 0, C.x > 7 ? 1.2 : C.z + 0.7); });
    rt.walkNpc("moshiko", [[2.6, 0.2], [0.6, -4.0]], Math.PI);
}
/** One more thing on the table: plate i, or the jug. */
function put(rt, m, what) {
    const d = rt.data; if (what === "lemon") { d.jug.position.set(JUG.x, TOP, JUG.z); d.jug.visible = true; m.lemon = EAT.glasses; m.plates.push({ lemon: true, x: JUG.x, z: JUG.z, k: 1 }); return; }
    const s = SALADS[m.n], p = SLOT(m.n), q = { s, i: m.n, id: "k:" + s.id, x: p.x, z: p.z, k: 1, tasted: false }; m.n++; m.plates.push(q);
    d.food.put(q.id, { x: q.x, y: TOP, z: q.z, r: 0.125, ry: Math.PI / 2, kind: s.id, rim: "#EADFC2" }); tone(520 + (m.n % 5) * 60, 0.05, "triangle", 0.06);
    if (m.sel < 0) m.sel = m.plates.indexOf(q);
}
/** Moshiko: to the kitchen, back with a tray, four plates down, again; in between he stands at the hatch, turned to the grill or to her. */
async function bringing(rt, m) {
    const d = rt.data, cook = rt.byId.moshiko, stop = () => rt.disposed || m.over, fast = X.fast || 1;
    while (!stop() && m.n < 20) {
        await rt.walkNpc("moshiko", [[3.0, 0.4], [0.9, -4.0]], Math.PI); if (stop()) return; m.watch = false; await rt.wait((m.trips ? 1.6 : 0.4) / fast); if (stop()) return;
        d.tray.visible = true; await rt.walkNpc("moshiko", [[3.0, 0.4], [4.95, 0.5]]); if (stop()) { d.tray.visible = false; return; }
        m.watch = true; rt.bubble(L.bring[m.trips % L.bring.length], cook.p.obj, 3, { hold: true });
        for (let i = 0; i < EAT.trip && m.n < 20; i++) { put(rt, m); await rt.wait(0.22 / fast); if (stop()) return; } d.tray.visible = false; m.trips++; await rt.wait(1.3 / fast);
        for (let q = 0; q < 2 && !stop() && m.n < 20 && untasted(m) > 3; q++) await atHatch(rt, m, fast);
    }
    while (!stop()) await atHatch(rt, m, fast);
}
async function atHatch(rt, m, fast) {
    const cook = rt.byId.moshiko, stop = () => rt.disposed || m.over; if (stop()) return; if (cook.p.obj.position.z > -3) await rt.walkNpc("moshiko", [[3.0, 0.4], [0.9, -4.0]], Math.PI); if (stop()) return;
    m.watch = false; cook.want = Math.PI; await rt.wait(rand(EAT.away) / fast); if (stop()) return;
    cook.want = 0.95; await rt.wait(0.55 / fast); if (stop()) return; m.watch = true;
    const q = m.plates.find(p => p.tasted && p.k > 0.3); if (q && Math.random() < 0.4) rt.bubble(pick(L.tasted).replace("{x}", q.s.name), cook.p.obj, 2.8, { hold: true });
    await rt.wait(rand(EAT.look) / fast); if (!stop()) { m.watch = false; cook.want = Math.PI; }
}
const untasted = m => m.plates.filter(p => p.s && !p.tasted && p.k > 0).length;
export const leftovers = m => m.plates.filter(p => p.s && p.k > 0.02).length;
/** Is there anything on it? An empty plate gets no ring and no words. */
const has = (m, p) => !!p && (p.lemon ? m.lemon > 0 : p.k > 0.02);
/** The next plate worth pointing at: an untasted one, nearest; none left = one with something still on it (the lemonade only when she picks it). */
function next(m) { const c = m.plates[m.sel] || TABLE; let b = -1, best = 99; m.plates.forEach((p, i) => { if (p.lemon || !has(m, p)) return; const k = Math.hypot(p.x - c.x, p.z - c.z) + (p.tasted ? 10 : 0); if (k < best) { best = k; b = i; } }); if (b >= 0) m.sel = b; }
/** The stick moves the ring to the plate in that direction (up on the screen = away from her = −x; right on the screen = her left = … the lens looks at her). */
function steer(m, sx, sz) { const c = m.plates[m.sel]; if (!c) return; let b = -1, best = 99; m.plates.forEach((p, i) => { if (i === m.sel || (!p.lemon && p.k <= 0.02) || (p.lemon && !m.lemon)) return; const dx = p.x - c.x, dz = p.z - c.z, l = Math.hypot(dx, dz), dot = (dx * sx + dz * sz) / (l || 1); if (dot > 0.6 && l * (2 - dot) < best) { best = l * (2 - dot); b = i; } }); if (b >= 0) { m.sel = b; tone(760, 0.03, "triangle", 0.04); } }

function eating(rt, m) {
    const d = rt.data, give = el("button", "kmGive"), V = new THREE.Vector3(); let tapAt = null, held = 0;
    const down = e => { const t = e.target; if (ctx.dialogOpen || (t && t.closest && t.closest("button, a, input"))) return; const cam = rt.set.camera; let b = -1, best = 0.012; m.plates.forEach((p, i) => { if ((!p.lemon && p.k <= 0.02) || (p.lemon && !m.lemon)) return; V.set(p.x, TOP + 0.03, p.z).project(cam); const x = (V.x + 1) / 2, y = (1 - V.y) / 2, q = ((x - e.clientX / innerWidth) * cam.aspect) ** 2 + (y - e.clientY / innerHeight) ** 2; if (q < best) { best = q; b = i; } }); if (b >= 0) { m.sel = b; tapAt = b; } };
    const click = () => { m.wantGive = true; }; give.innerHTML = `${CAMEL_SVG}<span>Slip it to Madam</span>`; give.onclick = click; document.addEventListener("pointerdown", down, true);
    return rt.runMode({
        up: "ENOUGH", finger: true,
        prompt: () => { const p = m.plates[m.sel]; return m.bite || m.give || !has(m, p) ? "" : p.lemon ? "Drink the lemonade" : (p.tasted ? "Finish the " : "Taste the ") + p.s.name; },
        update(r, dt, P) {
            m.t += dt; if (P.back) { m.quit = true; return true; }
            const sx = input.moveX || 0, sy = input.moveY || 0; held -= dt; if (Math.hypot(sx, sy) > 0.55) { if (held <= 0) { steer(m, sy, sx); held = 0.24; } } else held = 0;
            if (!m.bite && !m.give && !has(m, m.plates[m.sel])) next(m); const p = m.plates[m.sel], cook = rt.byId.moshiko, canGive = p && p.s && p.tasted && p.k > 0.02 && !m.bite && !m.give;
            give.classList.toggle("on", !!canGive); give.classList.toggle("eye", m.watch); d.ring.visible = !!p && (has(m, p) || !!m.bite || !!m.give); if (p) d.ring.position.set(p.x, TOP + 0.004, p.z);
            if (!m.bite && !m.give && p) {
                if (canGive && (m.wantGive || P.item || P.fire)) { m.give = { t: 0, p }; tone(300, 0.08, "sine", 0.05); }
                else if (P.interact || P.confirm || tapAt === m.sel) { if (p.lemon) { if (m.lemon) { m.lemon--; m.bite = { t: 0, p }; } } else if (p.k > 0.02) m.bite = { t: 0, p }; }
            }
            m.wantGive = false; tapAt = null; const f = X.fast || 1;
            if (m.bite) {
                const b = m.bite, t0 = b.t; b.t += dt * f; const at = EAT.bite * 0.4, mouth = EAT.bite * 0.75;
                if (t0 < at && b.t >= at && b.p.s) { b.p.k = Math.max(0, b.p.k - 1 / EAT.bites); d.food.left(b.p.id, b.p.k); tone(1250, 0.04, "triangle", 0.05); }
                if (t0 < mouth && b.t >= mouth) {
                    tone(240, 0.07, "sine", 0.06); if (b.p.lemon) { m.full = Math.max(0, m.full - EAT.lemon); rt.bubble(LEMON, rt.lulu.obj, 2.6); if (!m.lemon) d.jug.visible = false; }
                    else { m.full += EAT.full[b.p.s.w]; if (!b.p.tasted) { b.p.tasted = true; m.tasted++; if (m.tasted % 3 === 1 || m.tasted > 18) rt.bubble(b.p.s.say, rt.lulu.obj, 2.8); } }
                    belt(Math.min(1, m.full), m.tasted);
                }
                if (b.t >= EAT.bite) { m.bite = null; if (b.p.lemon || b.p.tasted) next(m); if (m.full >= 1) { m.stuffed = true; return true; } if (m.tasted >= 20) return true; }
            }
            if (m.give) {
                const g = m.give, t0 = g.t; g.t += dt * f; d.chew = g.t < EAT.give ? sm(g.t / EAT.give) : 1;
                if (t0 < EAT.give && g.t >= EAT.give) {
                    if (m.watch) { m.caught++; g.t = 9; rt.bubble(pick(L.caught), cook.p.obj, 3.2, { hold: true }); cook.pose = { point: true }; rt.wait(1.6).then(() => { cook.pose = {}; }); g.p.k = 1; d.food.left(g.p.id, 1); const o = m.plates.find(q => q.s && q.k <= 0.02); if (o) { o.k = 1; d.food.left(o.id, 1); } tone(160, 0.25, "sawtooth", 0.05); }
                    else { m.gave++; g.p.k = 0; d.food.left(g.p.id, 0); if (m.gave % 2 === 1) rt.bubble(pick(L.gave), d.camel, 2.6); tone(190, 0.12, "sine", 0.07); }
                }
                if (g.t >= EAT.give + 0.5) { m.give = null; next(m); }
            }
            return false;
        },
        stop() { document.removeEventListener("pointerdown", down, true); give.onclick = null; give.classList.remove("on"); d.ring.visible = false; m.bite = m.give = null; },
    });
}
async function ending(rt, m, P) {
    const d = rt.data, cook = rt.byId.moshiko; m.over = true; await rt.walkNpc("moshiko", [[3.2, 0.6], [4.7, 0.7]]); if (rt.disposed) return; d.shot = "talk"; const name = WHO.moshiko.name;
    if (m.tasted >= 20) { S.last = "all"; rt.lulu.act && rt.lulu.act("cheer"); for (const f of [523, 659, 784]) { tone(f, 0.16, "triangle", 0.09); await rt.wait(0.14); } return rt.say(name, L.all, P); }
    if (m.quit && !m.stuffed && m.tasted < 4) { S.last = "insulted"; return rt.say(name, L.early, P); }
    const i = await rt.choose(name, L.full, L.fullRows, P); if (rt.disposed) return; const box = i === 1;
    await rt.say(name, L.fullSay[Math.max(0, i)], P); if (rt.disposed) return;
    S.last = ["insulted", "box", "mother", "camel"][Math.max(0, i)]; if (i <= 0 && leftovers(m) <= 5) S.last = "mother";
    if (box) { S.box = true; saveSoon(); handOver({ from: cook.p, to: rt.lulu, then: "pocket" }); await rt.wait(0.9); }
    if (i === 3) d.nod = 2;
}
async function pay(rt, P) {
    const n = PRICE.meal, name = WHO.moshiko.name, d = rt.data;
    if (wallet.coins < n) { await rt.say(name, L.poor, P); if (rt.disposed) return; d.owe = 0; S.peeled++; saveSoon(); for (let i = 0; i < 7; i++) { tone(700 + (i % 3) * 90, 0.04, "square", 0.03); await rt.wait(0.16); if (rt.disposed) return; } return rt.say(name, L.peeled, P); }
    const i = await rt.choose(name, L.bill(n), L.billRows(n).slice(0, wallet.coins >= n + 3 ? 2 : 1), P); if (rt.disposed) return; rt.pay(n + (i === 1 ? 3 : 0)); d.owe = 0; await rt.say(name, i === 1 ? L.tipped : L.paid, P);
}
/** Walking out in the middle: the pita is still the pita. */
export async function beforeLeave(rt) { if (rt.data.owe > 0) await pay(rt, as(rt, "moshiko")); }

// ── her hand and the fork ──
const HAND = { x: 0, y: 0, z: 0, w: 1, lean: 0 }, _t = new THREE.Vector3(), _v = new THREE.Vector3();
export function handTick(rt) {
    const d = rt.data, C = d.C, m = d.meal, me = rt.lulu; if (!C || !m || m.over || d.shot !== "seat") { if (me.hand === HAND) me.hand = null; d.fork.visible = false; return; }
    const s = Math.sin(C.ry), c = Math.cos(C.ry), at = (u, f) => ({ x: C.x - c * u + s * f, z: C.z + s * u + c * f }), rest = at(0.28, 0.4), mouth = at(0.05, 0.24); let x = rest.x, z = rest.z, y = TOP + 0.1, u = 0, tgt = null;
    const b = m.bite, g = m.give;
    if (b) { const T = EAT.bite, a = sm(b.t / (T * 0.38)), q = sm((b.t - T * 0.42) / (T * 0.33)), e = sm((b.t - T * 0.78) / (T * 0.22)); tgt = b.p; const px = tgt.x + (C.x - tgt.x) * 0.2, pz = tgt.z + (C.z - tgt.z) * 0.2; x += (px - x) * a; z += (pz - z) * a; y += (TOP + 0.1 - y) * a; x += (mouth.x - x) * q; z += (mouth.z - z) * q; y += (0.92 - y) * q; x += (rest.x - x) * e; z += (rest.z - z) * e; y += (TOP + 0.1 - y) * e; u = q * (1 - e); d.bit.visible = b.t > T * 0.4 && b.t < T * 0.76; if (b.p.s) d.bit.material.color.set(colorOf(b.p.s.id)); else d.bit.material.color.set("#F3E27A"); }
    else if (g) { const q = sm(g.t / EAT.give) * (1 - sm((g.t - EAT.give) / 0.45)); x += (C.x + 0.35 - x) * q; z += (C.z + 0.42 - z) * q; y += (1.25 - y) * q; d.bit.visible = q > 0.1 && g.t < EAT.give; if (g.p.s) d.bit.material.color.set(colorOf(g.p.s.id)); } else d.bit.visible = false;
    Object.assign(HAND, { x, y, z }); me.hand = HAND; d.fork.visible = !(b && b.p.lemon);
    if (tgt) _t.set(tgt.x, TOP + 0.03, tgt.z); else _t.set(C.x + s * 0.8, TOP + 0.05, C.z + c * 0.8 - 0.1); _v.set(C.x + s * 0.05, 0.95, C.z + c * 0.05); _t.lerp(_v, u); d.fork.position.set(x, y + 0.015, z); d.fork.lookAt(_t);
}
// ── the lens at her table: the plates in front, her behind them, Madam over her shoulder, the desert behind Madam ──
const E = new THREE.Vector3(), A = new THREE.Vector3(), AT = new THREE.Vector3();
const SHOT = { seat: { wide: [4.0, 1.98, -1.5, 7.35, 1.2, -0.42, 56], up: [3.75, 2.35, -1.25, 7.1, 1.22, -0.5, 66] }, talk: { wide: [6.35, 1.72, -3.7, 6.1, 0.62, 0.2, 52], up: [6.1, 2.1, -5.3, 6.0, 0.35, 0.2, 64] } };
export function lens(rt, dt, snap) {
    const d = rt.data, cam = rt.set.camera; if (!d.C) return false; const v = SHOT[d.shot === "talk" ? "talk" : "seat"][cam.aspect < 1 ? "up" : "wide"], cut = snap || d.lensOf !== d.C || d.lensShot !== d.shot; d.lensOf = d.C; d.lensShot = d.shot;
    const lx = input.lookX || 0; E.set(v[0], v[1], v[2]); A.set(v[3], v[4], v[5] + lx * 0.8); const k = cut ? 1 : 1 - Math.exp(-dt * 4); cam.position.lerp(E, k); if (cut) AT.copy(A); else AT.lerp(A, k); cam.lookAt(AT); if (Math.abs(cam.fov - v[6]) > 0.05) { cam.fov = v[6]; cam.updateProjectionMatrix(); } return true;
}
void CAMEL;
