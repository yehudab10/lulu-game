// features/story/moves.js — four more things her hands and feet can do (3d/docs/story/script/how-it-plays.md): LISTEN at a wall, WALK LIKE EVERYBODY, tie a BUNDLE, hold a child's HAND. No meters, no "failed": every one ends,
// and what came of it is a fact the script can ask for. They ease by themselves after a while, and more with "Hiding: more time". The sums of listening and of blending in are plain functions: test storymoves.
import { talk } from "./talk.js";
import { lineId } from "./check.js";
import { sound } from "./sound.js";
import { hold } from "./hold.js";
import { input } from "../../input.js";

// ── listen ──
/** How much of a line her ear gets: ear, crack = places along the wall 0…1 · wide = how forgiving · noise = the house is in the way (0…1), her own breath held or not. → 0…1 */
export const clarity = (ear, crack, wide, noise, held) => Math.max(0, Math.min(1, 1.35 - Math.abs(ear - crack) / wide)) * (1 - noise * (held ? 0.15 : 0.75));
/** Which words come through (the same ones each time for the same line). */
export const through = (text, c) => text.split(" ").map((w, i) => { let h = i * 37 + w.length * 11; for (const x of w) h = (h * 31 + x.charCodeAt(0)) % 997; return c >= 0.96 || h / 997 < c * c; });

// ── like everybody ──
/** How much she is one of them, 0…1. near = metres to the nearest of them · v = her pace, pace = theirs · same = how much she goes their way, −1…1 */
export const alike = (near, v, pace, same) => Math.max(0, Math.min(1, 1.5 - near / 2.2)) * Math.max(0, 1 - Math.abs(v - pace) / (pace * 1.1)) * (0.4 + 0.6 * Math.max(0, same));

export function makeMoves(G, { script, beats, name, thingName, facts }) {
    const easy = () => (G.set.gentle ? 1.6 : 1);
    return {
        /** { listen: [{ who, t, at: 0…1, must }], id, ear } */
        async listen(b) {
            let ear = b.ear ?? 0.5, breath = 1, good = 0, t0 = 0; G.stick(true); await G.sleep(0.3);
            let breathed = 0; for (const L of b.listen) {
                if (L.move) for (const [w, at, pose] of L.move) G.stand(w, at, pose); if (L.say) { talk.heard(null); G.speaks(L.who, true); (G.act && G.act.line(G.sceneIs, L.who, L.t), talk.aside(name(L.who), L.t, lineId(L.who, L.t))); await G.until(() => !talk.asideText); G.speaks(L.who, false); continue; }
                const long = 2.6 + L.t.length * 0.075; let t = 0, best = through(L.t, 0); const words = L.t.split(" ");
                await G.until(dt => {
                    t += dt; t0 += dt; ear = Math.max(0, Math.min(1, ear + input.moveX * dt * 0.45)); const held = hold.down && breath > 0; if (held) breathed += dt; breath = Math.max(0, Math.min(1, breath + (held ? -dt / 5 : dt / 3))); const noise = Math.max(0, Math.sin(t0 * 0.9) * 1.6 - 0.75);
                    const c = clarity(ear, L.at ?? 0.5, (0.22 + (L.must ? t * 0.05 : 0)) * easy(), noise, held), now = through(L.t, c); best = best.map((x, i) => x || now[i]); talk.heard(name(L.who), words, best, ear, noise > 0.2 && !held); return t > long && (!L.must || best.every(Boolean)) && (best.every(Boolean) ? t > long * 0.7 : true); });
                if (G.act) G.act.line(G.sceneIs, L.who, L.t);      /* (what it does to the faces on this side, once it's been understood) */ if (best.filter(Boolean).length > words.length * 0.7) good++; if (L.id) facts["heard_" + L.id] = best.every(Boolean) ? 1 : 0; await G.sleep(0.5);
            }
            talk.heard(null); G.stick(false); facts["heard_" + b.id] = good; facts["breath_" + b.id] = breathed > t0 * 0.4 ? 1 : 0;
        },
        /** { blend: { to, pace }, id, goal, greet: [beats], unseen, seen }: the crowd is up already; she walks with it to `to`. */
        async blend(b, id) {
            const B = b.blend, [x, z] = G.at(B.to), pace = B.pace || 0.9; let out = 0, seen = false, stuck = 0, best = 1e9, stop = false; talk.goal(b.goal || ""); G.mark = [x, z]; G.walk(true);
            const step = dt => {
                const her = G.her, n = G.nearCrowd(her.x, her.z), v = her.speed, same = v > 0.1 && n ? Math.sin(her.face) * n.dx + Math.cos(her.face) * n.dz : 0, a = n ? alike(n.d, v, pace, same) : 0.6; out = Math.max(0, Math.min(1, out + (0.5 - a) * dt * (a < 0.5 ? (hold.down ? 0.35 : 0.6) / easy() : 0.9))); G.gap(out);
                const q = Math.hypot(her.x - x, her.z - z); if (q < best - 0.3) { best = q; stuck = 0; } else stuck += dt; if (stuck > 30) G.offer("help", "Take me there", () => { G.fadeNow(1); her.put(x, z, her.face); G.fade(0, 0.8); }); if (out >= 1 && !seen) { seen = stop = true; return true; } return q < 1.4; };
            await G.until(step); if (stop && seen) { G.walk(false); out = 0.4; if (b.greet) { const r = await beats(b.greet, id); if (r) return r; } G.walk(true); talk.goal(b.goal || ""); G.mark = [x, z]; stop = false; await G.until(dt => { const r = step(dt); return r; }); }
            G.gap(0); G.unoffer("help"); G.mark = null; talk.goal(""); G.walk(false); facts["seen_" + b.id] = seen ? 1 : 0; return beats((seen ? b.seen : b.unseen) || [], id);
        },
        /** { bundle: [things], on: "cloth", room: 7, goal }: what lies on the cloth when it's tied comes along; the rest stays where she put it. A thing's `big` = 1…3. says: { thing: [[who, line]…] } when it's put there; back: a thing a child puts back, once; alone: what's packed for her if she does nothing at all. */
        async bundle(b) {
            const [cx, cz] = G.at(b.on), on = [], big = id => script.things[id].big || 1, slot = i => [cx - 0.36 + (i % 4) * 0.24, cz - 0.55 + Math.floor(i / 4) * 0.24, 0, 0.05], lay = () => on.forEach((id, i) => G.drop(id, slot(i))); const queue = [], spoke = new Set(); let backIn = 0, backs = 0, alone = 0, off = false; const top = () => (b.back && on.includes(b.back) && backs < 2 ? b.back : on[on.length - 1]); const put = id => { if (b.says && b.says[id] && !spoke.has(id)) { spoke.add(id); queue.push(...b.says[id]); } }; let tied = false, still = 0, tie = 0, tight = false; talk.goal(b.goal || ""); G.walk(true);
            for (const id of b.bundle) { const t = G.things.get(id); if (t && facts["in_" + id]) on.push(id); } lay();
            await G.until(dt => {
                if (queue.length && !talk.asideText) { const [w, t] = queue.shift(); (G.act && G.act.line(G.sceneIs, w, t), talk.aside(name(w), t, lineId(w, t))); } if (G.her.speed > 0.1) off = false; alone = G.her.speed > 0.05 || hold.long ? 0 : alone + dt; if (b.alone && alone > 45) { for (const id of b.alone) if (!on.includes(id) && G.things.has(id)) on.push(id); if (backIn > 0 && !on.includes(b.back)) on.push(b.back); G.carry = G.carry.filter(id => !on.includes(id)); lay(); return true; }
                if (backIn > 0 && (backIn -= dt) <= 0 && !on.includes(b.back)) { G.carry = G.carry.filter(x => x !== b.back); G.drop(b.back, slot(on.length)); on.push(b.back); sound.one("cloth"); }
                const her = G.her, at = Math.hypot(her.x - cx, her.z - cz) < 1.15, hand = G.carry.filter(x => b.bundle.includes(x)), last = hand[hand.length - 1]; still = her.speed < 0.05 ? still + dt : 0;
                const loose = b.bundle.filter(id => !on.includes(id) && !G.carry.includes(id) && G.things.has(id)).map(id => { const p = G.at(G.things.get(id).at); return { id, q: Math.hypot(her.x - p[0], her.z - p[1]) }; }).filter(t => t.q < 1.1).sort((p, q) => p.q - q.q)[0];
                if (at && last && !off) G.offer("use", `Put ${thingName(last)} on the cloth`, () => { G.drop(last, slot(on.length)); on.push(last); sound.one("cloth"); tight = false; put(last); });
                else if (at && on.length && tight) G.offer("use", `Take ${thingName(top())} off`, () => { const o = top(); off = true; on.splice(on.indexOf(o), 1); facts["off_" + o] = 1; if (o === b.back && backs++) { G.binThing(o); facts["kept_" + o] = 1; } else { G.take(o); if (o === b.back) backIn = 2.2; } lay(); sound.one("cloth"); tight = false; });
                else if (at && on.length) { G.offer("use", tie > 0 ? "Pull…" : "Tie the corners (hold)", null); tie = hold.down ? tie + dt : Math.max(0, tie - dt * 0.08); if (tie > 1.3) { tie = 0; sound.one("cloth"); if (on.reduce((n, id) => n + big(id), 0) > (b.room || 7)) { tight = true; talk.note("The corners don't meet.", 2.2); } else tied = true; } }
                else if (loose && G.carry.length < 2) G.offer("use", `Take ${thingName(loose.id)}`, () => { G.take(loose.id); sound.one("cloth"); }); else if (last && still > 0.6) G.offer("use", `Put ${thingName(last)} down here`, () => { G.drop(last, [+(her.x + Math.sin(her.face) * 0.5).toFixed(2), +(her.z + Math.cos(her.face) * 0.5).toFixed(2), 0, 0.05]); sound.one("cloth"); }); else G.unoffer("use");
                return tied; });
            G.unoffer("use"); talk.goal(""); G.walk(false); for (const id of G.carry.filter(x => b.bundle.includes(x))) G.drop(id, [+(G.her.x + 0.5).toFixed(2), +G.her.z.toFixed(2), 0, 0.05]); for (const id of b.bundle) facts["in_" + id] = on.includes(id) ? 1 : 0; for (const id of on) G.binThing(id); if (b.as) G.take(b.as);
        },
        /** { led: "mose", to, goal }: the other way round, a big hand has hers. Held (the button), they go; let go, and he stops, waits, and after a while takes it again himself. */
        async led(b) {
            const f = G.folk.get(b.led), [x, z, turn] = G.at(b.to); let idle = 0; talk.goal(b.goal || ""); await G.until(dt => {
                const her = G.her, on = hold.down || idle > 7, q = Math.hypot(x - f.x, z - f.z), a = Math.atan2(x - f.x, z - f.z); idle = hold.long ? 0 : idle + dt; if (idle > 14) idle = 0;
                if (on && q > 0.15) { const v = 1.0; f.x += Math.sin(a) * v * dt; f.z += Math.cos(a) * v * dt; f.h = a; f.pace = v; f.pose("walk"); } else { f.pace = 0; f.pose("stand"); }
                const hx = f.x + Math.sin(f.h + Math.PI / 2) * 0.45, hz = f.z + Math.cos(f.h + Math.PI / 2) * 0.45, d = Math.hypot(hx - her.x, hz - her.z); if (on && d > 0.02) { const s = Math.min(d, 1.8 * dt); her.x += (hx - her.x) / d * s; her.z += (hz - her.z) / d * s; her.face = f.h; } her.p.look(f.x, f.y + 1.5, f.z); f.p.obj.position.set(f.x, G.y(f.x, f.z, f.y), f.z); return q <= 0.15; });
            f.pace = 0; f.pose("stand"); if (turn != null) f.h = turn * Math.PI / 180; G.her.p.look(null); talk.goal("");
        },
        /** { hand: "luna", wants: [spots], id }: from now on the button takes her hand. { hand: false } = it's over. Steps each frame through G.child. */
        hand(b) {
            if (!b.hand) { const c = G.child; if (c) { G.child = null; c.clasp(false); G.halt(c.f); facts["lost_" + c.id] = c.lost; } return; } const f = G.folk.get(b.hand); let apart = 0, off = null, back = 0;
            const C = { f, who: b.hand, wants: b.wants || [], id: b.id || b.hand, lost: 0, held: false, /* (real people really hold hands: she with her left, the child with the right) */ clasp(on) { if (on === !!C.was) return; C.was = on; const p = G.her.p, q = f.p; if (p.clasp) p.clasp(on ? q : null, "L"); if (q.clasp) q.clasp(on ? p : null, "R"); }, def: { hand: b.hand, wants: b.wants, id: b.id },
                step(dt) {
                    const her = G.her, q = Math.hypot(f.x - her.x, f.z - her.z), near = q < 1.7; C.held = hold.down && near && !G.offered; if (C.held) { apart = 0; off = null; back = 0; } else apart += dt;
                    let x, z, v; if (C.held) { const a = her.face + Math.PI / 2; x = her.x + Math.sin(a) * 0.45; z = her.z + Math.cos(a) * 0.45; v = 2.4; } else if (off) { [x, z] = off; v = 1.3; back += dt; if (q > 6 && !C.lost) C.lost = 1; if (back > 9 || (near && apart > 2.5 && back > 3)) { off = null; apart = 0; } } else { x = her.x - Math.sin(her.face) * 0.9; z = her.z - Math.cos(her.face) * 0.9; v = apart > 3 ? 0.8 : 1.7; if (apart > 5) { const w = C.wants.map(s => G.at(s)).filter(p => Math.hypot(p[0] - f.x, p[1] - f.z) < 9)[0]; if (w) { off = w; back = 0; } else if (apart > 9) apart = 0; } }
                    const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d > (C.held ? 0.05 : 0.7)) { const s = Math.min(d, v * dt); f.x += dx / d * s; f.z += dz / d * s; f.h += Math.atan2(Math.sin(Math.atan2(dx, dz) - f.h), Math.cos(Math.atan2(dx, dz) - f.h)) * Math.min(1, dt * 8); f.pace = v; } else f.pace = 0; if (C.held && her.speed > 0.1) f.h = her.face; f.pose(f.pace > 0.1 ? "walk" : "stand"); C.clasp(C.held && Math.hypot(f.x - her.x, f.z - her.z) < 0.8);
                } };
            G.child = C;
        },
    };
}
