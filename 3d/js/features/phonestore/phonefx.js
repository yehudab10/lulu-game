// features/phonestore/phonefx.js — WHAT HER PHONE DOES (the model she owns, data.js › PHONES; each keeps the ones below):
//   📷 cams  the town's speed cameras on the 📱 🗺️ Map (ctx.cameras.cams — a lens that's on now is red, off grey)
//   🚓 cops  the cop cars + parked speed traps within TUNE.copsR of her, where they are the moment she opens the Map
//            (ctx.law.near); on the highway a chip under the ring: how many, how close
//   🚗 car   FIND MY CAR: each car she owns that's parked in a town is a place on her Map (ctx.pins, "mine": always shown) —
//            ping it like any place and the beacon walks her there
// Drawn only when the Map draws (pins/map.js › TOWN_LAYERS): nothing per frame. The handset shows the model (its frame's
// finish + the shape of its notch) and her case (a coloured rim); her 3D phone in the car takes the case's colour
// (journey/phone.js asks ctx.phonestore.caseHex()).
import { ctx, on, css } from "../../core/ctx.js";
import { TOWN_LAYERS } from "../pins/map.js";
import { MAP_EXTRAS } from "../phone/apps.js";
import { icon } from "../../core/icons.js";
import { ADDS, TUNE } from "./data.js";
import { SV, can, model, caseHex, live } from "./state.js";

const FX = { cars: new Set(), drawn: { cams: 0, cops: 0 }, log: [] };
export { FX };

// ── the Map: speed cameras + cop cars (the town map) ──
function camGlyph(g, U, x, y, armed) {
    g.save(); g.translate(x, y); g.scale(U, U);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(-8, -5, 17, 12, 3); g.fill();
    g.fillStyle = armed ? "#37474F" : "#90A4AE"; g.beginPath(); g.roundRect(-9, -7, 17, 12, 3); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(-0.5, -1, 3.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = armed ? "#E53935" : "#607D8B"; g.beginPath(); g.arc(-0.5, -1, 2.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = armed ? "#FFCA28" : "#CFD8DC"; g.fillRect(4, -9, 4, 2.5);
    g.restore();
}
function copGlyph(g, U, x, y, h, chase) {
    g.save(); g.translate(x, y); g.rotate(h); g.scale(U, U);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(-4, -7, 9, 15, 3); g.fill();
    g.fillStyle = "#1A237E"; g.beginPath(); g.roundRect(-5, -8, 10, 16, 3); g.fill();
    g.fillStyle = "#fff"; g.fillRect(-5, -2, 10, 4);
    g.fillStyle = chase ? "#FF1744" : "#E53935"; g.fillRect(-4, -3.6, 4, 1.8);
    g.fillStyle = chase ? "#2979FF" : "#1E88E5"; g.fillRect(0, -3.6, 4, 1.8);
    g.restore();
}
TOWN_LAYERS.push({
    id: "phonestore",
    draw(g, px, py, U, T) {
        FX.drawn.cams = 0; FX.drawn.cops = 0;
        if (!live()) return;
        if (can("cams") && ctx.cameras) {
            const cams = ctx.cameras.cams || [];
            cams.forEach((c, i) => {
                if (c.town !== T.id || !Number.isFinite(c.x)) return;
                let armed = true; try { armed = ctx.cameras.sees ? ctx.cameras.sees(i) : c.armed !== false; } catch (e) { /* */ }
                camGlyph(g, U, px(c.x, c.z), py(c.x, c.z), armed); FX.drawn.cams++;
            });
        }
        if (can("cops") && ctx.law && ctx.law.near) {
            const me = herPos();
            if (me) for (const u of ctx.law.near(me.x, me.z, TUNE.copsR)) { copGlyph(g, U, px(u.x, u.z), py(u.x, u.z), -(u.h || 0) - ((T.plan && T.plan.ROT) || 0), u.chase); FX.drawn.cops++; }
        }
    },
});
function herPos() {
    if (ctx.foot && ctx.foot.active && ctx.foot.pos) return ctx.foot.pos;
    return ctx.car && ctx.car.pos ? ctx.car.pos : null;
}
// (on the highway: one small row under the ring — how many cop cars are near her, how close the nearest)
MAP_EXTRAS.push({
    id: "phonestore",
    html() {
        if (!live() || !can("cops") || (ctx.town && ctx.town.active) || !ctx.law || !ctx.law.near) return "";
        const me = herPos(); if (!me) return "";
        const list = ctx.law.near(me.x, me.z, TUNE.copsR);
        const near = list.reduce((d, u) => Math.min(d, Math.hypot(u.x - me.x, u.z - me.z)), 1e9);
        return `<div class="lp-row pst-cops"><span class="lp-av" style="--c:#1A237E">${icon("cop")}</span><span class="lp-tx"><b>${list.length ? `${list.length} cop car${list.length > 1 ? "s" : ""} near you` : "No cops near you"}</b><small>${model().name}</small></span>${list.length ? `<span class="lp-meta">${Math.round(near)} m</span>` : ""}</div>`;
    },
});

// ── 🚗 Find My Car: her parked cars as places on her Map ──
export function syncCars() {
    const want = new Map();
    if (live() && can("car") && ctx.cars && ctx.cars.list && ctx.pins && ctx.pins.add) {
        try {
            for (const c of ctx.cars.list()) {
                if (!c.town || c.lx == null || c.lz == null) continue;
                want.set("phonestore:car:" + c.key, { name: `Your ${c.name}`, town: c.town, local: [+(+c.lx).toFixed(1), +(+c.lz).toFixed(1)] });
            }
        } catch (e) { console.error("[phonestore] cars", e); }
    }
    for (const id of FX.cars) if (!want.has(id)) { try { ctx.pins.remove(id); } catch (e) { /* */ } FX.cars.delete(id); }
    for (const [id, p] of want) {
        try { ctx.pins.add({ id, name: p.name, icon: "🚗", cat: "mine", town: p.town, local: p.local, sub: ADDS.car.name }); FX.cars.add(id); } catch (e) { /* */ }
    }
    return [...FX.cars];
}
for (const ev of ["phone:open", "cars:change", "phonestore:model", "town:enter", "foot:start"]) on(ev, () => { try { syncCars(); } catch (e) { /* */ } });

// ── the handset: the model's frame + front, her case ──
css("phonestore-handset", `
body .card.lphone.pst-m { background: linear-gradient(150deg, var(--pf1), var(--pf2) 58%, #120a16); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--pf1) 70%, #fff), inset 0 0 0 5px #120a16, 0 22px 60px rgba(0, 0, 0, .55); }
body .card.lphone.pst-case { outline: 6px solid var(--pcase); outline-offset: -1px; }
body .card.lphone.pst-glitter { outline-style: dotted; }
body .card.lphone.pst-f-notch .lp-notch { width: 108px; height: 22px; border-radius: 0 0 14px 14px; margin-top: -8px; }
body .card.lphone.pst-f-island .lp-notch { width: 60px; height: 18px; position: relative; }
body .card.lphone.pst-f-island .lp-notch::after { content: ""; position: absolute; right: 9px; top: 5px; width: 8px; height: 8px; border-radius: 50%; background: #2c2f4a; box-shadow: inset 0 0 0 2px #0e0f1a; }
body .card.lphone.pst-gold { box-shadow: inset 0 0 0 2px #f3dca0, inset 0 0 0 5px #120a16, 0 0 0 1px #8a6d2f, 0 22px 60px rgba(0, 0, 0, .55); }
.pst-ph svg { filter: drop-shadow(0 2px 2px rgba(0,0,0,.25)); }
.pst-t { letter-spacing: .08em; font-weight: 700; color: #E8590C; }
`);
export function dressHandset(card = document.querySelector(".card.lphone")) {
    if (!card) return false;
    for (const c of [...card.classList]) if (c.startsWith("pst-")) card.classList.remove(c);
    if (!live()) return false;
    const m = model(), hex = caseHex();
    if (m.id !== "mini") {
        card.classList.add("pst-m", "pst-f-" + m.front);
        card.style.setProperty("--pf1", m.finish[0]); card.style.setProperty("--pf2", m.finish[1]);
        if (m.id === "k7max") card.classList.add("pst-gold");
    }
    if (hex) { card.classList.add("pst-case"); card.style.setProperty("--pcase", hex); if (SV.case === "glitter") card.classList.add("pst-glitter"); }
    card.dataset.pmodel = m.id;
    return true;
}
on("phone:open", () => { try { dressHandset(); } catch (e) { console.error("[phonestore] handset", e); } });
on("phonestore:case", () => { try { dressHandset(); } catch (e) { /* */ } });
on("phonestore:model", () => { try { dressHandset(); } catch (e) { /* */ } });
