// features/apartments/elevator.js — 🛗 THE ELEVATOR, really ridden: she steps in, the panel comes up, the doors close, the number over them moves, the doors
// open on her floor. While she's in it the lens stands behind the cab and looks through its back wall at her, whoever rides along, and the doors.
// It can't keep her: the doors are open until a floor is pressed and open again at the end of every ride, whatever happens; ○ / Backspace / Esc / "Step out" on the panel (☰ pauses, as everywhere; the panel is there again after it), or
// nobody pressing anything for a while, and she walks out.
//   openCab(rt, host) → a promise { floor } (null: she stayed where she was)      host = { at(), floors() from the lobby up to PH, label(f), swap(f),
//                       mine(f), rider(from, to) → { step(dt), say() } | null, shabbos(), already() }
//   E.stopAt(floor): from outside: it stops there next, whatever was pressed (in the middle of a ride too). → a promise of the arrival
import { css } from "../../core/ctx.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { SHAFT } from "./parts.js";
import { LOBBYF, PENTHOUSE } from "./data.js";

css("apartments-panel", `
.card.apt-panel { width: min(430px, 94vw); max-height: 74vh; overflow-y: auto; padding: 12px 14px; background: linear-gradient(160deg, #E2C577, #B8923F 55%, #9A7730); border: 3px solid #7A5C22; }
body.apt-ride .screen { background: none; align-items: flex-end; justify-content: flex-end; padding: 0 max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) 12px; }
.apt-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; color: #2B1B0E; font-weight: 700; font-size: 16px; margin: 0 2px 8px; text-align: left; }
.apt-now { background: #1A1410; color: #FFB347; font: 700 24px "Courier New", monospace; border-radius: 8px; padding: 3px 12px; min-width: 62px; text-align: center; }
.apt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(58px, 1fr)); gap: 8px; }
.apt-b { position: relative; min-height: 50px; border-radius: 50px; border: 3px solid #6E5320; background: radial-gradient(circle at 40% 30%, #FFFDF4, #F0E2B8); color: #2B1B0E; font: 700 20px Fredoka, sans-serif; cursor: pointer; }
.apt-b.focus { outline: 4px solid #E91E63; outline-offset: 1px; } .apt-b.here { background: #FFB347; } .apt-b.mine::after { content: ""; position: absolute; right: 5px; top: 5px; width: 11px; height: 11px; border-radius: 9px; background: #E91E63; }
.apt-panel .menu { margin-top: 9px; } .apt-panel .menu .btn { padding: 8px 16px; font-size: 16px; min-height: 46px; }
@media (max-height: 460px) { .card.apt-panel { width: min(360px, 46vw); max-height: 92vh; } .apt-grid { grid-template-columns: repeat(auto-fill, minmax(52px, 1fr)); gap: 6px; } .apt-b { min-height: 46px; font-size: 18px; } }
`);

const T = { close: 0.75, open: 0.8, hold: 0.45, idle: 40 };
/** Seconds between two floors, n storeys apart: a few more for a long way, never long. */
export const rideTime = n => Math.min(6, 1.5 + Math.abs(n) * 0.32);
export const E = { rt: null, phase: null, want: null, wait: [], rides: 0, T,
    stopAt(floor) { E.want = floor; return new Promise(res => E.wait.push({ floor, res })); } };
const arrived = f => { const w = E.wait; E.wait = []; for (const x of w) x.floor === f ? x.res(f) : E.wait.push(x); };

/** The ride's lens: behind the cab, far enough for this screen to hold all of it; while the panel is up it moves over, so she isn't behind it. */
const LENS = { k: 0 };
export function cabLens(rt, dt = 0, snap) {
    const c = rt.set.camera, a = innerWidth / Math.max(1, innerHeight), up = a < 0.8, f = up ? 62 : 44, d = up ? 2.9 : 2.5, w = E.phase === "panel" ? 1 : 0;
    LENS.k += (w - LENS.k) * (snap || dt <= 0 ? 0 : 1 - Math.exp(-dt * 6)); const x = up ? 0 : 0.25 - 1.15 * LENS.k, y = up ? -0.95 * LENS.k : 0;
    if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } c.position.set(x, 1.62 + y, SHAFT.z0 - d); c.lookAt(x, (up ? 1.2 : 1.38) + y, SHAFT.z1); return true;
}
function panel(host, pick) {
    const here = host.at(), list = [...host.floors()].reverse();
    const b = f => `<button class="apt-b${f === here ? " here" : ""}${host.mine(f) ? " mine" : ""}" data-f="${f}" aria-label="${f === LOBBYF ? "Lobby" : "Floor " + f}">${host.label(f)}</button>`;
    const card = H.showScreen(`<div class="apt-top"><span>${host.shabbos() ? "It stops at every floor today. Where do you get off?" : "Which floor?"}</span><span class="apt-now">${host.label(here)}</span></div><div class="apt-grid">${list.map(b).join("")}</div>`,
        [{ label: `Step out ${glyph("back")}`, cls: "alt", action: () => pick(null) }], { onBack: () => pick(null), cls: "apt-panel", focus: Math.max(0, list.indexOf(here)) });
    for (const e of card.querySelectorAll(".apt-b")) e.addEventListener("click", () => pick(e.dataset.f === PENTHOUSE.label ? e.dataset.f : +e.dataset.f));
    return card;
}
const shut = () => { if (H.screenOpen() && H.screenCard().querySelector(".apt-grid")) H.hideScreen(); };

export async function openCab(rt, host) {
    const cab = rt.data.apt.cab, L = rt.lulu.obj, d = { t: 0, ph: "panel", idle: 0, from: host.at(), to: null, up: false, got: undefined, rider: null };
    const cam = rt.set.camera, fov = cam.fov, order = f => Math.max(0, host.floors().indexOf(f));
    E.rt = rt; E.phase = "panel"; document.body.classList.add("apt-ride");
    const pick = f => { if (d.ph !== "panel") return; d.got = f; };
    const done = () => { shut(); document.body.classList.remove("apt-ride"); if (rt.camFn === cabLens) rt.camFn = null; cam.fov = fov; cam.updateProjectionMatrix(); E.phase = null; E.rt = null; };
    rt.onGone(() => { document.body.classList.remove("apt-ride"); E.phase = null; E.rt = null; });
    LENS.k = 1; rt.camFn = cabLens; L.position.set(-0.5, 0, -5.1); L.rotation.y = 0.9;
    await rt.runMode({
        start() { panel(host, pick); },
        update(r, dt, P) {
            d.t += dt; L.position.x = -0.5; L.position.z = -5.1;
            if (d.ph === "panel") {
                cab.open(Math.min(1, cab.k + dt / T.open));
                if (E.want != null) d.got = E.want;
                if (d.got === undefined) { if (!H.screenOpen() || !H.screenCard().querySelector(".apt-grid")) return true; d.idle += dt; if (input9(P)) d.idle = 0; H.menuInput(P); return d.idle > T.idle; }
                const f = E.want != null ? E.want : d.got; if (f == null) return true;
                if (f === host.at()) { E.want = null; arrived(f); shut(); host.already(); return true; }
                shut(); d.to = f; d.t = 0; d.ph = "close"; E.phase = "ride"; E.rides++; d.rider = host.rider(d.from, f); noise(0.5, 0.05, 420); return false;
            }
            if (d.rider && d.rider.step) d.rider.step(dt);
            if (d.ph === "close") { cab.open(Math.max(0, 1 - Math.max(0, d.t - (d.rider ? 0.7 : 0)) / T.close)); if (cab.k <= 0) { d.ph = "go"; d.t = 0; d.p = order(d.from); d.sw = false; if (d.rider) d.rider.say(); tone(110, 0.5, "sine", 0.05, 140); } return false; }
            if (d.ph === "go") {
                if (E.want != null && E.want !== d.to) d.to = E.want;
                const a = d.p0 != null ? d.p0 : (d.p0 = d.p), b = order(d.to), dir = Math.sign(b - a), D = Math.max(rideTime(b - a), d.rider ? 3.2 : 0), k = Math.min(1, d.t / D), e = k * k * (3 - 2 * k), p = a + (b - a) * e;
                const i = Math.round(p), f = host.floors()[i]; cab.num(k >= 1 ? host.label(d.to) : host.label(f), k >= 1 ? 0 : dir);
                if (i !== d.i) { d.i = i; tone(880, 0.05, "sine", host.shabbos() ? 0.06 : 0.025); } const u = ((p % 1) + 1) % 1; cab.pass(k < 1 ? (dir > 0 ? u : 1 - u) : -1); cab.g.position.y = k < 1 ? Math.sin(d.t * 31) * 0.004 : 0;
                if (!d.sw && k > 0.3) { d.sw = true; d.on = d.to; host.swap(d.to); }
                if (k >= 1) { if (d.on !== d.to) host.swap(d.to); d.ph = "open"; d.t = 0; E.want = null; sfx.bell(); } return false;
            }
            cab.open(Math.min(1, d.t / T.open)); return d.t > T.open + T.hold;
        },
        stop() { if (d.ph === "close" || d.ph === "go") { if (d.to != null) host.swap(d.to); cab.num(host.label(host.at())); } cab.pass(-1); cab.g.position.y = 0; cab.open(1); done(); },
    });
    if (d.to != null) arrived(d.to);
    return { floor: d.to, rider: d.rider };
}
const input9 = P => !!(P && (P.up || P.down || P.left || P.right || P.confirm || P.interact || P.back));
