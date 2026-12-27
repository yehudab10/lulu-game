// features/broadway/watch.js — 💺 IN HER SEAT: the picture (her eyes, or the opera glasses), the words under the stage, and what she can do about what
// she sees: clap in time, laugh, unwrap the loudest candy in New York, shout something, stand up. The cast hears it; so does Mr. Fein.
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import * as H_ from "../../hud.js";
import { H, L } from "./data.js";
import { SY } from "./stage.js";
import { SFX, applause, babble } from "./sound.js";

css("broadway", `
#bwCap { position: fixed; left: 50%; bottom: calc(max(14px, env(safe-area-inset-bottom)) + var(--bw-up, 0px)); transform: translate(-50%, 8px); width: max-content; max-width: min(760px, calc(100vw - 28px)); text-align: center; color: #FFF8E9;
  font: 600 21px/1.28 var(--font); padding: 7px 18px 9px; border-radius: 16px; background: rgba(18, 8, 16, .74); opacity: 0; transition: opacity .16s, transform .16s; pointer-events: none; z-index: 6; text-wrap: balance; }
#bwCap.on { opacity: 1; transform: translate(-50%, 0); }
#bwCap b { display: block; font-size: 13px; font-weight: 700; letter-spacing: .03em; opacity: .95; }
#bwCap i { font-style: normal; } #bwCap.sung i { opacity: .55; transition: opacity .12s, color .12s; } #bwCap.sung i.o { opacity: 1; color: var(--ink2, #FFE082); } #bwCap.sung i.n { display: inline-block; opacity: 1; color: #fff; transform: translateY(-3px); }
.bw-acts { position: fixed; z-index: 7; display: flex; gap: 7px; right: calc(max(12px, env(safe-area-inset-right)) + 4px); bottom: max(12px, env(safe-area-inset-bottom)); flex-direction: column; opacity: 0; transition: opacity .25s; pointer-events: none; }
.bw-acts.on { opacity: 1; } .bw-acts.on button { pointer-events: auto; }
.bw-acts button { width: min(52px, 11.6vh); height: min(52px, 11.6vh); border-radius: 50%; border: 3px solid #2B1B2E; background: #FFF3DC; padding: 0; display: grid; place-items: center; box-shadow: 0 3px 0 #2B1B2E; transition: transform .1s, background .15s, opacity .2s; cursor: pointer; position: relative; }
.bw-acts button svg { width: 66%; height: 66%; display: block; } .bw-acts button.down, .bw-acts button:active { transform: translateY(3px) scale(.94); box-shadow: 0 0 0 #2B1B2E; } .bw-acts button.sel { background: #FFD54F; } .bw-acts button.hit { background: #69F0AE; } .bw-acts button.no { display: none; }
.bw-acts button.call { animation: bwCall .5s infinite alternate; background: #FF80AB; } @keyframes bwCall { to { transform: scale(1.12); } }
@media (orientation: portrait) { .bw-acts button { width: 52px; height: 52px; } .bw-acts { flex-direction: row; right: auto; left: 50%; top: auto; bottom: calc(max(14px, env(safe-area-inset-bottom)) + 4px); transform: translateX(-50%); } body.bw-seat { --bw-up: 78px; } #bwCap { font-size: 19px; } }
@media (orientation: landscape) { body.bw-hint.bw-seat { --bw-up: 46px; } body.tv.bw-hint.bw-seat { --bw-up: 66px; } body.bw-seat #tx_intUp { position: fixed; left: calc(max(12px, env(safe-area-inset-left)) + 2px); right: auto; top: 96px; bottom: auto; } }
/* (standing in the hall with a finger: the words lay on the stick and on LEAVE — between the thumbs, over the ✋ line) */
@media (orientation: landscape) { body.touch.lulu-interior:not(.bw-seat):not(.bw-play):not(.dentshoot) { --bw-up: 42px; } body.touch.lulu-interior:not(.bw-seat):not(.bw-play):not(.dentshoot) #bwCap { max-width: calc(100vw - 2 * (190px + env(safe-area-inset-left))); font-size: 17px; } }
@media (orientation: portrait) { body.touch.lulu-interior:not(.bw-seat):not(.bw-play):not(.dentshoot) { --bw-up: 188px; } body.touch.lulu-interior:not(.bw-seat):not(.bw-play):not(.dentshoot) #bwCap { font-size: 17px; } }
/* (standing in the hall with a keyboard or a controller: "E Sit here" lay under the words) */ body.lulu-interior:not(.touch):not(.bw-seat):not(.bw-play):not(.dentshoot) { --bw-up: 98px; } body.tv.lulu-interior:not(.touch):not(.bw-seat):not(.bw-play):not(.dentshoot) { --bw-up: 160px; }
@media (orientation: portrait) { body.bw-hint .bw-acts { bottom: calc(max(14px, env(safe-area-inset-bottom)) + 52px); } body.bw-hint.bw-seat { --bw-up: 126px; } }
body.tv #bwCap { font-size: 32px; } body.tv #bwCap b { font-size: 20px; } body.tv .bw-acts button { width: 74px; height: 74px; } 
body.bw-seat #hud .int-chip, body.bw-seat #stickZone { opacity: 0; } body.bw-dark #hud .hud-top { opacity: .28; transition: opacity .6s; }
`);
export const svg = s => `<svg viewBox="0 0 40 40" fill="none" stroke="#2B1B2E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
export const ICON = {
    clap: svg(`<path d="M13 21 8 14c-1-2 1-4 3-2l6 7" fill="#FFCC9E"/><path d="M12 22 20 10c1.400-2 4.200-.4 3 2l-3 6 5-7c1.500-2 4.200-.2 3 2l-4 7 3.500-4c1.600-1.700 4 .1 2.800 2.200L25 29c-3 5-9 6-12.500 2S9.500 25 12 22Z" fill="#FFCC9E"/><path d="M30 6l1.500-3M34 10l3-1.500M8 7 6 4" stroke="#FF7043"/>`),
    laugh: svg(`<circle cx="20" cy="20" r="15" fill="#FFD54F"/><path d="M10 17c1.500-3 5-3 6 0M24 17c1.500-3 5-3 6 0"/><path d="M11 22h18c0 6-4 9.500-9 9.500S11 28 11 22Z" fill="#fff"/><path d="M15 29.500c2.500-3 7.500-3 10 0" stroke="#E53935"/>`),
    candy: svg(`<circle cx="20" cy="20" r="8.500" fill="#FF5C8A"/><path d="M13 16 4 10l2 9-3 6 10-1M27 24l9 6-2-9 3-6-10 1" fill="#FFB3CE"/><path d="M15 17c3 1 6 4 7 8M20 13c3 2 6 6 7 9" stroke="#fff"/>`),
    shout: svg(`<path d="M6 17v7h5l14 8V9L11 17Z" fill="#40C4FF"/><path d="M12 25l2 9h5l-2-7" fill="#fff"/><path d="M29 15c2 2.500 2 8 0 10M33 11c4 5 4 13 0 18"/>`),
    glasses: svg(`<circle cx="12" cy="23" r="8.500" fill="#B3E5FC"/><circle cx="28" cy="23" r="8.500" fill="#B3E5FC"/><path d="M8 15l2-7h5l2 9M32 15l-2-7h-5l-2 9" fill="#D9A93A"/><path d="M9 21c1-2 2.500-3 4-3M25 21c1-2 2.500-3 4-3" stroke="#fff"/>`),
    stand: svg(`<circle cx="20" cy="8" r="5" fill="#FFCC9E"/><path d="M20 14v12M20 26l-5 10M20 26l5 10M20 17 9 9M20 17 31 9"/><path d="M5 5l2 2M35 5l-2 2M3 13h3M37 13h-3" stroke="#FF7043"/>`),
};
const cap = document.createElement("div"); cap.id = "bwCap"; cap.setAttribute("aria-live", "off"); document.body.appendChild(cap);
const bar = document.createElement("div"); bar.id = "bwActs"; bar.className = "bw-acts"; document.body.appendChild(bar);
const ACTS = ["clap", "laugh", "candy", "shout", "glasses", "stand"], NAMES = { clap: "Clap", laugh: "Laugh", candy: "Unwrap a candy", shout: "Shout something", glasses: "Opera glasses", stand: "Stand up and cheer" };
const BTN = {}; let queue = [];
for (const id of ACTS) { const b = BTN[id] = document.createElement("button"); b.innerHTML = ICON[id]; b.setAttribute("aria-label", NAMES[id]); b.dataset.act = id; b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(id); }); bar.appendChild(b); }

/** The words under the stage. */
export class Caption {
    constructor() { this.cur = null; this.aside = null; }
    /** Somebody else's word, over the show's for `d` seconds (Mr. Fein, a neighbour, the answer to a heckle). */
    say(name, text, d = 2.6, ink = "#C5E3A0") { this.aside = { name, text, ink, d, t: 0 }; }
    show(line, cast, t, dt) {
        const a = this.aside; if (a) { a.t += dt; if (a.t > a.d) this.aside = null; }
        const L_ = this.aside ? this.aside : line; if (L_ !== this.cur) { this.cur = L_; if (!L_) cap.classList.remove("on"); else { const c = L_ === this.aside ? { name: L_.name, ink: L_.ink } : L_.all ? { name: "Everybody", ink: "#FFE082" } : cast[L_.who] || { name: L_.who, ink: "#FFE082" }; cap.textContent = ""; const b = document.createElement("b"); b.textContent = c.name; b.style.color = c.ink || "#FFE082"; cap.appendChild(b); cap.style.setProperty("--ink2", c.ink || "#FFE082"); const w = L_.text.split(" "); let n = 0; this.W = []; w.forEach((x, i) => { const e = document.createElement("i"); e.textContent = x; cap.appendChild(e); if (i < w.length - 1) cap.appendChild(document.createTextNode(" ")); const q = Math.max(1, (x.toLowerCase().match(/[aeiouy]+/g) || [1]).length) + (/[.,!?…]$/.test(x) ? 0.8 : 0); this.W.push([n, n + q, e]); n += q; }); this.n = n; cap.classList.toggle("sung", !!L_.sung); cap.classList.add("on"); } }
        // (sung: each word as it's sung — by its share of the line's syllables)
        if (L_ && L_.sung && this.W) { const u = (t - L_.t) / L_.d * this.n; for (const [a0, b0, e] of this.W) { const now = u >= a0 && u < b0, past = u >= b0; if (e._s !== (now ? 2 : past ? 1 : 0)) { e._s = now ? 2 : past ? 1 : 0; e.className = now ? "n" : past ? "o" : ""; } } }
    }
    clear() { this.cur = this.aside = null; cap.classList.remove("on"); }
}
const _t = new THREE.Vector3(), _e = new THREE.Vector3(), _l = new THREE.Vector3();
/** Where her eyes are for a seat { x, z, box }. */
export function eyeOf(seat, out) { const y = seat.box ? H.box.y : -H.rake * Math.max(0, Math.min(1, (seat.z - (H.zw + 1)) / (H.rail - H.zw - 1))); return seat.box ? out.set(seat.x + Math.sign(seat.x) * 0.1, y + 1.95, seat.z - 1.35) : out.set(seat.x * 0.94, y + 1.95, seat.z - 1.7); }
/**
 * The seat's mode for rt.runMode. o: { seat, now() → { t, on, len, P }, stage(), cap, strikes, done(why), bits … } → mode
 */
export function seatMode(rt, o) {
    const S = { sel: 0, t: 0, lx: 0, ly: 0, fov: 40, look: new THREE.Vector3(o.seat.x * 0.3, SY + 2.4, 8), zoom: 0, zoomK: 1, clapT: 9, laughT: 9, stand: false, pose: null, poseT: 0, spirit: 0.4, eye: new THREE.Vector3(), first: true, hits: 0 };
    queue = []; bar.classList.add("on"); document.body.classList.add("bw-seat"); rt.data.seatS = S;
    const pad = () => input.device !== "touch";
    const press = id => {
        const st = o.stage(), b = BTN[id]; b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120);
        if (id === "glasses") { S.zoom = S.zoom ? 0 : 1; SFX.pop(); return; }
        S.pose = id; S.poseT = id === "clap" ? 0.75 : id === "stand" ? 1e9 : 1.4;
        if (id === "clap") { S.clapT = 0; applause(0.8, 0.22); const q = st && st.beat != null ? Math.abs(st.beat - Math.round(st.beat)) : null; if (q != null && q < 0.2) { S.hits++; S.spirit = Math.min(1, S.spirit + 0.035); b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 200); } }
        if (id === "laugh") { S.laughT = 0; for (let i = 0; i < 4; i++) setTimeout(() => babble("ha", { f: 330 - i * 14, size: 1.2, d: 0.13 }, 0.2), i * 150); }
        if (id === "stand") { S.stand = !S.stand; if (!S.stand) S.pose = null; }
        o.act(id, S);
    };
    rt.camFn = (r, dt, snap) => camera(r, dt, snap, S, o);
    return {
        up: true,
        update(r, dt, P) {
            S.t += dt; S.clapT += dt; S.laughT += dt; const st = o.stage();
            if (P.back) return o.leave(S) !== false;
            // the pad: ◄ ► picks, ✕ / ✋ does it · the keys 1 … 6
            BTN.candy.classList.toggle("no", !o.candies()); BTN.stand.classList.toggle("no", !o.canStand()); 
            const vis = ACTS.filter(id => !BTN[id].classList.contains("no")); if (P.navRight || P.right) S.sel = (S.sel + 1) % vis.length; if (P.navLeft || P.left) S.sel = (S.sel + vis.length - 1) % vis.length; if (S.sel >= vis.length) S.sel = 0;
            { const c = !!(o.called && o.called()); if (c && !S.wasCalled) S.sel = Math.max(0, vis.indexOf("stand")); S.wasCalled = c; }      // (pointed at: the one press is the yes)
            if (P.interact || P.confirm) press(vis[S.sel]); while (queue.length) press(queue.shift());
            for (const id of ACTS) BTN[id].classList.toggle("sel", pad() && vis[S.sel] === id); BTN.stand.classList.toggle("call", !!S.wasCalled);
            if (S.poseT > 0 && (S.poseT -= dt) <= 0) S.pose = null;
            // (the hall follows her a little: they like a leader)
            const m = st && st.mood; if (m) { if (S.clapT < 0.9) m.clap = Math.max(m.clap, 0.16 + S.spirit * 0.2); if (S.laughT < 1.2 && m.laugh > 0.1) m.laugh = Math.min(1, m.laugh + 0.2); }
            if (!(o.up && o.up())) r.luluPose = S.stand ? { cheer: true } : S.pose === "clap" ? { sit: true, clap: true } : S.pose === "laugh" ? { sit: true, cheer: false } : { sit: true };
            if (S.pose === "laugh" && r.lulu.acting !== "laugh") r.lulu.act("laugh"); if (S.pose === "candy" && r.lulu.acting !== "squeeze") r.lulu.act("squeeze", 1.4); if (S.pose === "shout" && r.lulu.acting !== "point") r.lulu.act("point", 1.2);
            return o.tick(dt, S) === true;
        },
        stop(r) { bar.classList.remove("on"); document.body.classList.remove("bw-seat", "bw-dark", "bw-hint"); r.camFn = null; r.luluPose = null; r.data.seatS = null; o.cap.clear(); },
    };
}
function camera(rt, dt, snap, S, o) {
    const cam = rt.set.camera, asp = window.innerWidth / Math.max(1, window.innerHeight), st = o.stage(), now = o.now(); eyeOf(o.seat, _e); const up = o.up && o.up();
    let x = 0, y = 2.4, w = 13; if (up) { x = rt.lulu.obj.position.x * 0.6; y = 1.7; w = 6.6; } else if (st && now && (now.on || now.t > now.len)) { x = st.camX; y = st.camY; w = st.camW; } else { x = 0; y = 3.1; w = 17; }
    // (a phone held upright can't show the whole stage: it follows whoever is speaking)
    const wp = asp < 1 ? Math.min(w, 5.0 + Math.max(0, w - 5) * 0.12) : Math.min(w, 12); if (asp < 1 && w > 5.2 && st && st.line && !st.line.all && st.A[st.line.who]) x += (st.A[st.line.who].p.obj.position.x - x) * 0.8;
    S.zoomK += ((S.zoom ? 0.5 : 1) - S.zoomK) * (1 - Math.exp(-dt * 6)); const V = Math.max(w / 1.72 * (1 + 0.2 * Math.max(0, Math.min(1, (w - 8) / 3))), 2.7, wp / asp) * S.zoomK;
    const k = snap ? 1 : 1 - Math.exp(-dt * 6); S.lx += ((input.lookX || 0) * 1.0 + (input.moveX || 0) * 0.8 - S.lx) * k; S.ly += ((input.lookY || 0) * 0.5 - (input.moveY || 0) * 0.3 - S.ly) * k;
    // upright: the action sits a little above the middle, the words + buttons are below it
    _t.set(x, SY + y - (asp < 1 ? V * 0.1 : V * 0.045), 8); const kk = S.first || snap ? 1 : 1 - Math.exp(-dt * 5); S.look.lerp(_t, kk); S.eye.lerp(_e, S.first ? 1 : 1 - Math.exp(-dt * 4)); if (S.stand) S.eye.y += 0.02;
    const d = S.look.distanceTo(S.eye), f = 2 * Math.atan(V / 2 / d) * 180 / Math.PI; S.fov += (f - S.fov) * kk; S.first = false;
    if (Math.abs(cam.fov - S.fov) > 0.01) { cam.fov = S.fov; cam.updateProjectionMatrix(); }
    cam.position.copy(S.eye); _l.copy(S.look); const f0 = Math.max(0.5, S.fov / 45); _l.x -= S.lx * 7 * f0; _l.y -= S.ly * 5 * f0; cam.lookAt(_l); return true;
}
export const hintText = () => (input.device === "touch" ? "" : `${glyph("interact")} clap · ◄ ► something else · ${glyph("back")} get up`);
export { H_ as hud, BTN };
