// features/athome/lastpicture.js — 7.9 THE LAST PICTURE (season 2, chapter 7; docs/next/home/cold.md): storymode.html?storymode=1&athome=lastpicture&ending=told | kept | nothing (&from=room | bell | card)
// What all three endings have in common: ten seconds of early light in front of the house · her living room in the evening, everything as the player has it · from below, quietly, the bell, two short ones · the end card, and one sentence.
// From the bell on nobody says a word. Nobody has to do anything: every ✋ goes on by itself. What lies in between is the ending's, a file each: lasttold.js (A), lastkept.js (B), lastnothing.js (C).
//
// AN ENDING is a class with these five; S is this scene, a room of hers (stays.js: S.L Lulu, S.life.p where she is, S.sits(), S.get(kind), S.place(), S.lamp_, S.flat, S.stove, S.R.own(x) thrown away with it, S.set the picture)
//     need()             what it fetches, a promise (exported from the file, beside the class)
//     new Ending(S)      nothing's drawn yet
//     sets()             before one sees the room: who's in it and where. Lulu on the couch: S.sits(). Lulu not in it: S.L.obj.visible = false
//     async plays()      from the second ring on, till its last picture has been seen. (S.seen_() earlier, if it's clear earlier.) That picture stays there, and lives, behind the card
//     every(dt, use)     once a picture, all the time · away()   it's over, everything's thrown away
//   what S has for it, on top of what every room has:
//     S.eye(f | null)    f(camera): the lens of her room is the ending's, once a picture · null: the still picture again. S.stands: where the still picture is taken from ({ p, q, fov })
//     S.looks(view)      another picture instead of the room: { show(), update(dt), camera } (camera: for the ✋) · S.hand(where, most) → true if somebody pressed: works with all three of them
//     S.wall(on)         her fourth wall, the window's, seen from inside, and the ceiling · S.opens(k)   her front door, 0 … 1, and the hall behind it · S.bell(vol)   two short ones · S.dark(k)
//     S.wide · S.calm    (calm: the lens stays level and doesn't swing round: S.calm → a cut)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { glyph } from "../../input.js";
import { promptAt } from "../fivemin/night.js";
import * as DOOR from "../fivemin/door.js";
import { knows } from "../fivemin/know.js";
import { Kit } from "../decor/props.js";
import { Stays, V3, lerp, soft } from "./stays.js";
import { hers } from "./chapter.js";
import { dark } from "./closes.js";
import { tone, noise } from "./sound.js";
/** Seconds: the still picture before it rings · from the first ring to the ending · the last picture before the card · the title comes, stays, goes · dark · the sentence comes, stays, goes */
export const T = { still: 3.2, rings: 1.1, last: 1.6, in: 1.2, title: 4.4, out: 1.1, black: 0.5, line: 4.2, end: 0.9 };
export const TITLE = "MAKE YOURSELF AT HOME.", LINE = "The spot out front is yours in the regular game, too. So's the lamp.", SIGN = "THIS SPOT IS FOR\nPEOPLE WHO COME OVER.";
const FILES = { told: () => import("./lasttold.js"), kept: () => import("./lastkept.js"), nothing: () => import("./lastnothing.js") };
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), which = o => [o.ending, Q.get("ending"), knows("curb") || knows("ending"), "nothing"].find(e => FILES[e]);
export const need = async (o = {}) => { const [M] = await Promise.all([FILES[which(o)](), import("./settle.js"), import("./lastmorning.js").then(q => q.need())]); await M.need(); };
export async function open(o = {}) { await need(o); const way = which(o), M = await FILES[way](), B = await import("./lastmorning.js"); const s = await hers({ ...o, make: class extends LastPicture { constructor(q) { super(q, way, M.Ending, B.Morning); } } });
    // (every shader, picture and shape is on the graphics card before it begins, also the street that only comes later: nothing stands still while the lens turns round)
    const { warm } = await import("./slideshape.js"); if (s && s.dawn) { await warm({ set: s.dawn.street }, 2); await warm({ set: s.dawn.hall }, 1); } if (s) await warm(s); return s; }
/** What goes across to the regular game, once per save (door.js › give, if it's there already) → true if something was hers for the first time just now */
const gives = () => { try { const f = DOOR["give"], n = f && f({ sign: SIGN }); return !!(n && n.length); } catch (e) { console.error("[story] give", e); return false; } };

export class LastPicture extends Stays {
    constructor(o, way, Ending, Morning) { super({ ...o, hour: 1 }); this.way = way; this.wide = innerWidth >= innerHeight; this.calm = !!(Q.get("calm") || save3d.settings && save3d.settings.calm) || matchMedia("(prefers-reduced-motion: reduce)").matches; this.lens_ = null; this.stands = { p: new V3(), q: new THREE.Quaternion(), fov: 50 }; this.part = "morning"; this.end_ = new Ending(this); this.Morning = Morning; this.from_ = Q.get("from") || ""; }
    sets() {
        const c = this.set.camera; c.near = 0.06; c.far = 480; c.updateProjectionMatrix(); this.shows(19, 40); this.fourth(); this.doorway(); this.end_.sets(); if (!this.from_) this.dawn = new this.Morning(this); if (this.dawn) this.looks(this.dawn);
    }
    script() {
        return async () => {
            if (this.dawn) { await this.dawn.plays(); this.looks(null); this.dawn.drops(); this.dawn = null; }
            this.part = "still"; await this.wait(this.from_ === "bell" ? 0.6 : T.still); if (this.from_ !== "card") { this.part = "bell"; this.bell(0.6); await this.wait(T.rings); this.part = "ending"; await this.end_.plays(); } this.seen_(); await this.wait(T.last); await this.card(); this.ends();
        };
    }
    /** The last picture is there: from here on it's hers, whether she waits for the card or not */
    seen_() { if (this.saw) return; this.saw = true; this.booked = gives(); }
    async card() {
        this.part = "card"; const el = this.el = document.createElement("div"), put = (t, css) => { const s = document.createElement("span"); s.textContent = t; s.style.cssText = "display:block;transition:opacity .9s;opacity:0;text-wrap:balance;" + css; el.append(s); void s.offsetWidth; return s; };
        el.id = "ahEnd"; const w = this.wide;          /* (upright over their heads, sideways at their feet, in one line: nobody has it across the face) */ el.style.cssText = `position:fixed;inset:0;display:flex;align-items:${w ? "flex-end" : "flex-start"};justify-content:center;text-align:center;padding:${w ? "0 4vw 6vh" : "max(7vh, calc(env(safe-area-inset-top) + 3vh)) 7vw 0"};z-index:28;pointer-events:none;color:#fdf6e6;font-family:Fredoka,system-ui,sans-serif`; document.body.append(el);
        const a = put(TITLE, `font-weight:700;font-size:${w ? "clamp(26px,min(6vw,13vh),84px);white-space:nowrap" : "clamp(34px,min(11.5vw,7vh),84px)"};line-height:1.06;letter-spacing:.01em;text-shadow:0 2px 26px rgba(11,8,7,.75)`); a.style.opacity = 1; await this.Z.over(T.in, k => dark(0.58 * soft(k))); await this.wait(T.title - 1); a.style.opacity = 0; await this.Z.over(T.out, k => dark(lerp(0.58, 1, soft(k)))); a.remove(); await this.wait(T.black);
        if (this.booked) { el.style.alignItems = "center"; el.style.padding = "0 7vw"; const b = put(LINE, "font-weight:600;font-size:24px;line-height:1.45;max-width:21em"); b.style.opacity = 1; await this.wait(T.line); b.style.opacity = 0; await this.wait(T.end); }
    }
    // ── what the endings use ──
    eye(f) { this.lens_ = f; }
    dark(k) { dark(k); }
    /** the house phone: two short ones (evening.js) */
    bell(vol = 1) { this.rang = (this.rang || 0) + 1; for (const w of [0, 0.42]) { tone(92, 0.17, "square", 0.045 * vol, 0, w); noise(0.17, 0.03 * vol, 900, w); } }
    /** the wall one always looks through: its window, the bar across the panes, the ceiling (bare.js has it the same way) */
    fourth() {
        const F = this.flat, V = F.V, own = this.R.own; this.front_ = F.g.children.filter(o => o !== V.view.g && (o === V.pane || o.isMesh && o.name !== "Rooms" && o.position.z < -2.5)); V.view.g.visible = false; const w = V.win; this.win = { x: -w.x, y: w.y, w: w.w, h: w.h, z: 2.8 };
        const k = new Kit(); k.box(19, 0.14, 5.9, "#F3ECDF", 0, 2.78, 0); const roof = k.build("Ceiling", { shadow: false }), b = new Kit(); b.box(w.w, 0.06, 0.08, "#FBFAF6", -w.x, w.y, 2.86); const bar = b.build("Bar", { shadow: false }); for (const o of [roof, bar]) { o.traverse(m => m.geometry && own(m.geometry)); this.set.add(o); } this.front_.push(bar, roof); this.wall(false);
    }
    wall(on) { this.walled = on; for (const o of this.front_) o.visible = on; for (const o of [this.flat.shade, this.flat.patch]) if (o) o.visible = !on; }
    /** Her door: the leaf hangs on its hinges, and behind it there's a piece of the hall, warm */
    doorway() {
        const F = this.flat, D = F.door, own = this.R.own, P = this.leaf = new THREE.Group(); D.updateWorldMatrix(true, true); const x = this.doorX = D.getWorldPosition(new V3()).x; P.position.set(-0.48, 0, 0); D.add(P); D.updateWorldMatrix(true, true); for (const o of [...D.children]) if (o !== P && (o.name === "Leaf" || !o.isMesh && Math.abs(o.position.x + 0.48) < 0.01)) P.attach(o);
        this.plank = []; F.g.traverse(o => { if (o.isMesh && o.name === "Rooms" && o.material.color && o.material.color.getHexString() === "4a2e1e") this.plank.push(o); });
        const k = new Kit(), z = -2.97, c = { wall: "#DCCDAE", wood: "#7A5A3A", rug: "#7C2430" }; k.box(4.4, 0.04, 2.1, "#A98A63", x, -0.025, z - 1.05); k.box(4.4, 0.014, 1.2, c.rug, x, 0.004, z - 1.0); for (const s of [-1, 1]) k.box(4.4, 0.016, 0.05, "#D7B768", x, 0.005, z - 1.0 + s * 0.52); k.box(4.4, 2.7, 0.08, c.wall, x, 1.35, z - 2.05); k.box(4.4, 0.95, 0.04, c.wood, x, 0.475, z - 2.0); k.box(4.4, 0.05, 0.07, "#F1E9D8", x, 0.97, z - 1.99); for (const s of [-1, 1]) k.box(0.08, 2.7, 2.1, c.wall, x + s * 2.2, 1.35, z - 1.0); k.box(4.4, 0.06, 2.1, "#EFE8DA", x, 2.70, z - 1.05); k.ball(0.11, "#FFE7B4", x - 0.75, 1.95, z - 1.88, { m: "glow" }); k.box(0.10, 0.20, 0.06, "#B8923F", x - 0.75, 1.80, z - 1.96);
        const h = this.hall = k.build("Hall", { shadow: false }); h.traverse(m => m.geometry && own(m.geometry)); this.set.add(h); const l = this.hallLight = new THREE.PointLight("#FFDDA6", 0, 6, 1.4); l.position.set(x + 0.35, 2.05, z - 0.22); this.set.add(l); this.opens(0);
    }
    opens(k) { this.ajar_ = k; this.leaf.rotation.y = -1.75 * k; this.hall.visible = k > 0.002; for (const o of this.plank) o.visible = !this.hall.visible; this.hallLight.intensity = 7 * Math.min(1, k * 1.6); }
    update(dt, P) {
        super.update(dt, P); if (this.gone) return; const c = this.set.camera, V = this.seen; if (V && V.set && (!ctx.view || ctx.view.scene !== V.set.scene)) V.show();          /* (the room shows itself when the scene begins, after sets(): then the morning would never be seen) */ if (!this.lens_) { const s = this.stands; s.p.copy(c.position); s.q.copy(c.quaternion); s.fov = c.fov; } else { const f = c.fov; this.lens_(c); if (Math.abs(c.fov - f) > 1e-4) c.updateProjectionMatrix(); c.updateMatrixWorld(); }
        const w = this.asks && this.asks.where, cam = V ? V.camera : c; if (w && !ctx.paused && (V || this.lens_) && cam) promptAt(glyph("interact"), typeof w === "function" ? w() : w, cam, 0);
    }
    every(dt, use) { this.end_.every(dt, use); }
    away() { dark(0); if (this.el) this.el.remove(); if (this.dawn) this.dawn.drops(); if (this.end_.away) this.end_.away(); }
}
