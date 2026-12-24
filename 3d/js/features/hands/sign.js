// features/hands/sign.js — 🖥️ SEVERAL LAPTOPS, ONE ENORMOUS SIGN: whoever has a Nudnik in her bag and somebody else beside her can open a billboard together; it says what they want for a while, on every
// screen. The billboards, and what one of them says, are features/computer's (ctx.computer.nudnik.signs); without them there's nothing here. Alone she has her own way at the same signs (theirs), so this
// one is only offered while somebody else is near or already typing. It's a crime and the ✋ says so: each one's own trace, in her own file. No coins.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { keyOf } from "./rules.js";

export const TUNE = { near: 45, far: 60, every: 600, need: 40, secs: 480, front: 6.4, friend: 40 };
export const SAYS = [["WE WERE HERE", "And we brought laptops"], ["CALL IMA", "All of you. Today."], ["FREE KUGEL", "Ask anybody. Ask loudly."], ["NICE HATS", "You, there. And you."], ["SLOW DOWN", "No, slower. Slower. Good."], ["TURN AROUND", "You forgot the milk"]];
const V = { h: null, key: "", s: null, t: 0, step: 0, tops: null, force: null };
const api = () => (ctx.computer && ctx.computer.nudnik && ctx.computer.nudnik.signs) || null, holy = () => { try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
/** Is another player on foot near (x, z)? */
function company(x, z) {
    if (V.force) return true; const P = ctx.mp && ctx.mp.drawnPeers ? ctx.mp.drawnPeers([]) : []; if (P.some(p => p.foot && Math.hypot(p.x - x, p.z - z) < TUNE.friend)) return true;
    if (ctx.party && ctx.party.active && ctx.party.remoteCar) for (const u of ctx.party.members()) { const id = u && u.uid || u, r = id !== ctx.party.uid && ctx.party.remoteCar(id); if (r && r.shown && r.foot && Math.hypot(r.x - x, r.z - z) < TUNE.friend) return true; } return false;
}
const GRIPS = Array.from({ length: 6 }, (_, i) => { const x = (i % 2 ? -1 : 1) * (0.5 + Math.floor(i / 2)); return { x, z: TUNE.front - Math.abs(x) * 0.22, h: Math.PI + x * 0.1, high: 0.5 }; });
/** The little machines in their hands: one mesh each, lit on the beat. */
function tops() { const g = new THREE.Group(), body = new THREE.BoxGeometry(0.36, 0.025, 0.25), lid = new THREE.BoxGeometry(0.36, 0.24, 0.02), dark = new THREE.MeshStandardMaterial({ color: "#37474F", roughness: 0.6 }), lit = new THREE.MeshStandardMaterial({ color: "#B2FF59", emissive: "#76FF03", emissiveIntensity: 0.7 });
    const list = GRIPS.map(r => { const o = new THREE.Group(), a = new THREE.Mesh(body, dark), b = new THREE.Mesh(lid, lit); b.position.set(0, 0.12, 0.13); b.rotation.x = 0.3; o.add(a, b); o.position.set(r.x - Math.sin(r.h) * -0.42, 1.0, r.z + Math.cos(r.h) * 0.42); o.rotation.y = r.h; o.visible = false; g.add(o); return o; }); return { g, list, lit, drop() { g.removeFromParent(); body.dispose(); lid.dispose(); dark.dispose(); lit.dispose(); } }; }
function close() { if (V.h) V.h.close(); if (V.tops) V.tops.drop(); V.h = V.tops = V.s = null; V.key = ""; }
function open(s, key) {
    const A = api(), pick = SAYS[parseInt(keyOf(key), 36) % SAYS.length]; V.s = s; V.key = key; V.step = 0; V.tops = tops(); V.tops.g.position.set(s.x, 0, s.z); V.tops.g.rotation.y = s.h; ctx.scene.add(V.tops.g); const say = (title, line, secs) => { try { A.say(s.i, { title, line, secs }); } catch (e) { console.error("[hands] sign", e); } };
    V.h = ctx.hands.open({ id: key, kind: "hold", need: TUNE.need, label: "🖥️ BREAK INTO THE SIGN TOGETHER", word: "TYPE", how: "Type when the ring closes", first: true, look: 0.5, at: { x: s.x, z: s.z, h: s.h }, grips: GRIPS,
        can: () => !!ctx.computer.nudnik.inBag && !!V.h && (V.h.n > 0 || company(s.x, s.z)),
        draw(o) { V.tops.list.forEach((m, i) => { m.visible = !o.over && o.hands.some(x => x.grip === i); }); V.tops.lit.emissiveIntensity = 0.6 + o.beat * 1.4; const n = o.over ? 0 : Math.floor(o.p * 3); if (n > V.step) { V.step = n; say(n === 1 ? "HELLO?" : "WHO IS THIS", n === 1 ? "Is somebody typing" : "Stop typing. All of you.", 40); } },
        done(r) { say(pick[0], pick[1], TUNE.secs); if (r.mine) try { if (ctx.computer.evidence) ctx.computer.evidence.add({ what: "A very large sign that said something else", weight: 1, by: "nudnik" }); } catch (e) { console.error("[hands] sign", e); } emit("hands:sign", { mine: r.mine, n: r.n, says: pick[0], late: r.late }); } });
    if (!V.h) close();
}
hook("tick", dt => {
    if (ctx.paused || (V.t -= dt || 0.016) > 0) return; V.t = 0.5; const A = api(), p = ctx.hands && ctx.hands.on && ctx.state === "footRun" && ctx.foot && ctx.foot.pos && ctx.town && ctx.town.active && !holy() ? ctx.foot.pos : null; if (!A || !p) { if (V.h) close(); return; }
    let L = []; try { L = A.list() || []; } catch (e) { L = []; } let s = null, bd = V.h ? TUNE.far : TUNE.near; for (const q of L) { const d = Math.hypot(q.x - p.x, q.z - p.z) * (V.s && q.id === V.s.id ? 0.8 : 1); if (d < bd) { bd = d; s = q; } }
    const key = s ? `laptops:sign:${s.id}:${Math.floor(ctx.hands.clock() / TUNE.every)}` : ""; if (key === V.key || (V.h && V.h.n)) return; close(); if (s) open(s, key);
}, -10);
on("town:leave", close); on("title", close);
ctx.hands.debug.sign = { V, TUNE, SAYS, close };
