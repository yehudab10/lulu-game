// features/story/sea/wade.js — SHE WALKS IN: the part of `opening` that is in the player's hands (docs/story/script/1-sea.md, 5). Nothing asks her to. Grandpa gets up, walks in to his knees and holds his hand out behind him, without looking.
// Thumb forward = she walks in, back = she turns round (nobody says a word, he stays where he is). Holding = his hand: whoever holds it stands fast when a swell comes; without it, it carries her back a step.
// Waiting: after a while Noa says one line; after a longer while Uri goes, with Noa on his shoulders, and they take her along. At the chin one more step starts the clock (rise.js).
import * as THREE from "three";
import { at, back, heading, bottom, DEEP } from "./way.js";
import { dress } from "../look/dress.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = x => (x = clamp(x), x * x * (3 - 2 * x));
export const NOA = "Grandpa's getting wet.";
/** his hand, held out behind him */
const BEHIND = a => ({ slow: 1.1, at: V(.25, .93 * a.k, -.40), grip: .15, thumb: .1, elbow: [.6, -.3, -.5] });
/** where they stand when it begins: [along, across] */
const HER = -13.6, CHIN = -.36, KNEES = -9.0, END = { grandpa: [.30, -.42], uri: [.30, .86] };
/** what she carries on her head: a flat basket with a lid of the same weave, tied shut (it does not open) */
function basket() {
    const g = new THREE.Group(), m = c => { const q = new THREE.MeshStandardMaterial({ color: c, roughness: 1, side: THREE.DoubleSide }); q.userData.skin = "basket"; return q; }, P = L => L.map(([r, y]) => new THREE.Vector2(r, y));
    const pot = new THREE.Mesh(new THREE.LatheGeometry(P([[.02, 0], [.13, 0], [.165, .03], [.19, .09], [.198, .14], [.206, .15], [.198, .158]]), 26), m("#94794f")), lid = new THREE.Mesh(new THREE.LatheGeometry(P([[.21, .150], [.205, .165], [.15, .195], [.07, .212], [.018, .215], [.014, .232], [.002, .235]]), 26), m("#a08558")), pad = new THREE.Mesh(new THREE.TorusGeometry(.085, .022, 8, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#8c7556" })), cord = new THREE.Mesh(new THREE.TorusGeometry(.115, .0045, 5, 22).scale(1.8, 1, 1).rotateY(.4), new THREE.MeshStandardMaterial({ color: "#5d4a30" })); cord.position.y = .105; cord.scale.set(1.0, 1.02, 1); pad.position.y = -.008; g.add(pot, lid, pad, cord); g.userData.onHead = -.055; g.scale.setScalar(.84); return g;
}
export function makeWade({ wave }) {
    const st = { s: HER, u: .27, done: false, eye: [HER - 2.6, .1, 3.1, -9, 0], swell: { s: 99, h: 0 }, idle: 0, held: false, stage: "shore", said: 0, taken: false, tools: null }, mats = new Set(), load = basket(); let lit = null, t = 0, next = 9, gs = -13.0, gu = -.95, us = -13.9, uu = 1.25, uGo = false, back_ = 0, turn = 0, chin = 0, armed = false, hand = false, reach = false, carry = 0, speed = 0, up = 0;
    const swellAt = s => { const q = (s - st.swell.s) / (s > st.swell.s ? 1.25 : .75); return st.swell.h * Math.exp(-q * q); };
    /** puts somebody there: this is after the stage's own step, so it is what is drawn */
    const put = (f, s, u, v, dt, { face = 0, y = 0, float = 0 } = {}) => { const [x, z] = at(s, u), h = heading(s) + face, o = f.p.obj; f.x = x; f.z = z; f.y = bottom(s) + y; f.h = h; f.p.obj.userData.speed = v; o.position.set(x, f.y + float, z); o.rotation.y = h; };
    const lift = s => { const d = DEEP - bottom(s); return .07 * clamp((d - 1.1) * 5) + clamp((d - .85) * 2.4) * Math.max(0, swellAt(s) + .4 * wave(...at(s, 0), t)); };
    Object.assign(st, {
        /** (for pictures and tests: everybody already stands in it, to the chin) */ jump() { st.s = CHIN; gs = 0; gu = -.33; us = .3; uu = .95; uGo = true; hand = true; st.stage = "stands"; st.done = st.jumped = true; },
        soak(y) { for (const m of mats) m.uniforms.uWet.value = y; },
        step(dt, G, T) {
            t += dt; const her = G.her, gp = G.folk.get("grandpa"), uri = G.folk.get("uri"), noa = G.folk.get("hadas"), I = st.tools; if (st.over || !her.p.actor || !gp || !uri) return;
            if (!lit) { /* (once: what each of them does with their hands) */ lit = dress(load, {}); her.pose("walk"); her.p.pose("walk"); her.p.hold(load); her.p.actor.arm("R", "hang"); her.p.actor.arm("L", "own", { at: V(.185, 1.66 * her.p.actor.k, .07), grip: .35, thumb: .3, elbow: [.8, -.9, .7] }); gp.p.pose("floor"); for (const f of [her, gp, uri, noa]) if (f && f.p.actor) mats.add(f.p.actor.p.mesh.material);
                if (noa) { noa.p.pose("sit"); const a = noa.p.actor, b = uri.p.actor, sh = 1.36 * b.k; a.sitOn(.27); a.apart = 1.7; a.footL = a.footR = .45; a.lean = .08; st.sit = sh - .27 - .03; for (const [q, g] of [["L", 1], ["R", -1]]) { b.arm(q, "own", { at: V(g * .125, sh - .22, .215), grip: .6, thumb: .5, elbow: [g * .4, -1, -.1] }); a.arm(q, "reach", { grip: .3, thumb: .3, elbow: [g, -.3, -.2], to: () => b.obj.localToWorld(V(g * .075, 1.555 * b.k, .10)) }); } } }
            if (st.jumped) { st.jumped = false; gp.p.pose("walk"); gp.p.actor.arm("L", "own", BEHIND(gp.p.actor)); }
            /* a swell every seven seconds or so, from far out to the shore */ const w = st.swell; if (T <= 0 || T < 5.2) { if ((next -= dt) < 0) { w.s = 11; w.h = .001; next = 7.5 + 2 * Math.sin(t * 1.7); } } if (w.h) { w.s -= 2.7 * dt; w.h = w.s > 6 ? Math.min(.19, w.h + dt * .12) : w.s > -9 ? Math.max(w.h, Math.min(.19, w.h + dt * .12)) : w.h * Math.exp(-dt * 1.6); if (w.s < -13 || T > 6) { w.h *= Math.exp(-dt * 3); if (w.h < .004) { w.h = 0; w.s = 99; } } }
            const depth = DEEP - bottom(st.s), play = T <= 0 && I, down = !!(play && I.hold.down), push = play ? -I.input.moveY : 0, side = play ? I.input.moveX : 0, F = Math.abs(push) > .15 ? push : 0; let v = 0;
            if (play) {
                up += dt; if (st.stage === "shore" && up > 3.2) { gp.p.pose("walk"); st.stage = "goes"; }
                st.idle = F || down ? 0 : st.idle + dt; if (F) st.taken = false;
                if (st.idle > 14 && !st.said && st.stage === "stands" && !I.talk.asideText) { st.said = 1; I.talk.aside(I.name("hadas"), NOA, I.line("hadas", NOA)); }
                if (st.idle > 21 && st.stage === "stands") uGo = true; if (uGo && st.idle > 4 && us > Math.min(st.s - .1, -1.2)) st.taken = true; if (st.s > -7) uGo = true;
                v = st.taken ? .72 : F * mix(1.05, .62, clamp(depth / 1.1)); /* she goes round him, not through him */ if (v > 0 && st.stage !== "stands") v = Math.min(v, Math.max(0, (gs - .7 - st.s) * 2)); back_ = F < 0 ? back_ + dt : 0;
                /* the swell: whoever holds his hand stands */ const hit = depth > .45 && Math.abs(st.s - w.s + .3) < .8 && w.h > .05; st.swept = hit && !st.held && !st.taken; if (st.swept) { v = Math.min(v, 0) - 1.15 * clamp(depth); carry = .5; } else if (hit && st.held) v = Math.min(v, .12); carry = Math.max(0, carry - dt);
            }
            speed += (v - speed) * Math.min(1, dt * 6); if (T <= 0) { st.s = clamp(st.s + speed * dt, -15.5, CHIN); st.u = clamp(st.u - side * .5 * dt * (depth < 1 ? 1 : 0), -.1, .7); if (st.s > -3) st.u += (.27 - st.u) * Math.min(1, dt); } else { /* the one more step */ st.s += (0 - st.s) * Math.min(1, dt * 1.6); st.u += (.27 - st.u) * Math.min(1, dt * 2); speed = Math.min(speed, Math.max(0, -st.s * 1.6)); }
            /* at the chin: one more step */ if (play && st.s >= CHIN - .01) { chin += dt; if (F <= 0) armed = true; st.last = F > 0 && (armed || chin > 1.8) ? (st.last || 0) + dt : 0; if (st.last > .45 || chin > 10 && F >= 0) st.done = true; } else chin = 0;
            /* Grandpa: to his knees; then always a step ahead of her, never back */ let gv = 0; if (st.stage === "goes") { gv = .72 * ease(clamp((up - 4.2) / 1.2)); gs = Math.min(KNEES, gs + gv * dt); gu += (-.38 - gu) * Math.min(1, dt * .8); if (gs >= KNEES) { st.stage = "stands"; gp.p.actor.arm("L", "own", BEHIND(gp.p.actor)); hand = true; } } else if (st.stage === "stands" && T <= 0) { const want = Math.min(st.s + .80, END.grandpa[0] - .36 + .36 * clamp(st.s + 1)), g = clamp(want - gs, 0, 1) * 3; gv = Math.min(.95, g); if (gv < .05) gv = 0; gs += gv * dt; gu += (-.36 - gu) * Math.min(1, dt); } else if (T > 0) { gs += (END.grandpa[0] - gs) * Math.min(1, dt * 1.5); gu += (END.grandpa[1] - gu) * Math.min(1, dt); }
            /* his hand */ const close = hand && Math.hypot(gs - st.s, gu - st.u) < 1.35, hold = T <= 0 ? close && (down || st.taken) : T < 21 && close; st.held = hold; if (hold !== reach) { reach = hold; if (hold) her.p.actor.arm("R", "reach", { slow: .45, grip: .55, thumb: .45, elbow: [-.6, -.5, -.3], to: () => gp.p.actor.palm("L") }); else her.p.actor.arm("R", "hang"); } if (T > 19 && !st.free) { /* (she has forgotten the basket; it stays up there by itself) */ st.free = true; her.p.actor.arm("L", "hang", { slow: 2.2 }); } if (T > 21 && hand) { hand = false; gp.p.actor.arm("L", "hang"); }
            /* Uri, with Noa up there */ let uv = 0; if (uGo) { const d = DEEP - bottom(us), to = T > 0 ? END.uri[0] : Math.min(END.uri[0], st.taken || st.s > -2 ? st.s + .85 : Math.max(st.s + .2, us)); uv = Math.min(.95 - .15 * clamp(d), Math.max(0, (to - us) * 2)); if (uv < .04) uv = 0; us += uv * dt; uu += (END.uri[1] - uu) * Math.min(1, dt * .5); }
            /* facing: going back she turns round */ turn += ((back_ > .25 && !st.swept && carry <= 0 ? Math.PI * .96 : 0) - turn) * Math.min(1, dt * 3.2); const still = 1 - ease((T - 7) / 2.5);
            put(her, st.s, st.u, Math.abs(speed) < .06 ? 0 : Math.abs(speed), dt, { face: turn, float: lift(st.s) * still }); her.face = her.h; her.h = undefined; her.led = Math.abs(speed) < .06 ? 0 : Math.abs(speed); her.p.actor.lean = T > 15 ? her.p.actor.lean : st.swept ? -.12 : .05 * clamp(speed * 2) + .05 * clamp(depth);
            put(gp, gs, gu, gv, dt, { face: st.stage === "shore" ? .3 : 0, float: lift(gs) * still }); put(uri, us, uu, uv, dt, { face: T > 0 ? -.06 : 0, float: lift(us) * still }); if (noa) { const o = uri.p.obj, a = uri.p.actor, z = -.185; put(noa, us, uu, 0, dt, {}); noa.p.obj.position.set(o.position.x + Math.sin(o.rotation.y) * z, o.position.y + st.sit + Math.sin(a.ph * 12.566) * .012 * clamp(uv * 3), o.position.z + Math.cos(o.rotation.y) * z); noa.p.obj.rotation.y = o.rotation.y; }
            /* the eye: behind her, down with her into the water */ const k = ease((-st.s - 1.5) / 9), E = [st.s - 1.38 - 1.15 * k, mix(.02, .30, k), Math.max(bottom(st.s) + 1.56 + .22 * k, bottom(st.s - 2.6 * k) + 1.1), mix(-8, -11, k), 0]; if (!st.saw) { st.saw = 1; st.eye = E; } st.eye = st.eye.map((q, i) => q + (E[i] - q) * Math.min(1, dt * 2.4));
        },
        /** back to how she is everywhere else */ dry(G) { const h = G.her; st.over = true; st.soak(0); h.p.hold(null); h.led = 0; h.pose("stand"); if (h.p.actor) { h.p.actor.arm("both", "hang"); h.p.actor.lookAt = null; h.p.actor.lean = 0; h.p.actor.feel("plain"); } h.awed = false; },
        dispose() { st.soak(0); mats.clear(); load.removeFromParent(); load.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); if (lit && lit.dispose) lit.dispose(); },
    }); return st;
}
/** the chapter's toy: { play: "wade" } */
export const wade = async (G, b, tools) => { const own = G.piece.root.userData.sea; own.wade.tools = tools; await G.until(() => own.wade.done && own.T > 4); own.wade.tools = null; tools.hold.release(); };
export const dry = async G => G.piece.root.userData.sea.wade.dry(G);
