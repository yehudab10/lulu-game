// features/wrecks/work.js — 🔧 THE SHORT JOBS: the junk (carried out piece by piece), the wall (listen first), the leak (in the right order), the wires (three screws),
// the pigeon (he has papers). Nothing can be failed: only done the long way, or the way that comes back.
import * as THREE from "three";
import { input } from "../../input.js";
import { ctx } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { COST, JUNK, KEEP_OK } from "./data.js";
import { HER, PINSKY, PIGEON, WIRES } from "./people.js";
import * as R from "./rules.js";
import { save, pick } from "./state.js";
import * as T from "./things.js";
import { JUNKAT, KEEPAT, WALLX, DRIP, Z0, DOORX, Z1 } from "./plan.js";

export const thud = (f = 90) => { tone(f, 0.18, "sine", 0.22, f * 0.55); tone(f * 3, 0.06, "square", 0.05); };
/** Bring the lens somewhere for as long as a job lasts: from / look are [x, y, z]; upright phones stand further back. → a function that puts it back */
export function lens(rt, from, look, fov = 44, tall = null) {
    const cam = rt.set.camera, f0 = cam.fov, a = new THREE.Vector3(), b = new THREE.Vector3();
    rt.camFn = (r, dt, snap) => { const up = innerWidth < innerHeight, F = up && tall ? tall : { from, look, fov }, k = snap ? 1 : 1 - Math.exp(-dt * 5), g = v => (typeof v === "function" ? v() : v); a.fromArray(g(F.from)); b.fromArray(g(F.look)); cam.position.lerp(a, k); r.camLook.lerp(b, k); cam.lookAt(r.camLook); cam.fov += ((F.fov || fov) - cam.fov) * k; cam.updateProjectionMatrix(); return true; };
    return () => { rt.camFn = null; cam.fov = f0; cam.updateProjectionMatrix(); };
}
export const hint = t => { if (ctx.G) ctx.G.hint = t; };

export function work(rt) {
    const d = rt.data.w, r = d.r, L = rt.lulu.obj, has = j => r.ways[j] != null, fix = d.mode === "fix";
    if (R.jobsOf(r).includes("junk") && !fix) junk(rt, d, r);
    if (has("wall") && (!fix || d.fix.job === "wall")) wall(rt, d, r, fix);
    if (has("leak") && (!fix || d.fix.job === "leak")) leak(rt, d, r, L);
    if (has("lights") && !fix) d.hot({ id: "wrWires", x: -2.05, z: -1.8, r: 0.75, enabled: () => r.ways.lights !== "steady" && !d.carry, label: () => (r.paidWire ? "Open the box with the wires" : `Open the box with the wires · ${COST.wire} 💰`), action: () => wires(rt, d, r) });
    if (has("pigeon") && !fix) pigeon(rt, d, r);
}

// ── 🗑️ ──
function junk(rt, d, r) {
    const drop = where => { rt.luluHold(null); const id = d.carry; d.carry = null; return [id, where]; };
    r.junk.forEach((id, i) => {
        const spot = () => { const n = r.kept.indexOf(id); return n >= 0 ? KEEPAT[Math.min(1, n)] : JUNKAT[i]; };
        const h = d.hot({ id: "wrJunk" + i, r: 0.95, enabled: () => !d.carry && !r.out.includes(id), label: () => `Pick up ${JUNK[id].name}`, action: q => {
            const o = T.junk(id), b = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()), s = Math.min(1, 0.72 / Math.max(b.x, b.y, b.z)), g = new THREE.Group(); o.scale.setScalar(s); o.position.y = -b.y * s * 0.45; g.add(o); o.traverse(m => { if (m.isMesh) rt.own(m.geometry); });
            r.kept = r.kept.filter(k => k !== id); d.carry = id; d.redo(); q.luluHold(g, { y: -0.45, z: 0.24 }); q.bubble(JUNK[id].say, q.lulu.obj, 3.4); tone(300, 0.08, "triangle", 0.08);
        } });
        Object.defineProperties(h, { x: { get: () => spot()[0] }, z: { get: () => spot()[1] + (r.kept.includes(id) ? 0.45 : 0) } });
    });
    d.hot({ id: "wrDump", x: DOORX, z: Z1 - 1.0, r: 1.25, pull: 0.5, enabled: () => !!d.carry, label: () => (r.paidDump ? "Into the dumpster" : `Into the dumpster · ${COST.dumpster} 💰 to have it here`), action: async q => {
        if (!r.paidDump) { if (!d.pay(COST.dumpster)) return; r.paidDump = 1; }
        const [id] = drop(); r.out.push(id); save(); q.lulu.act && q.lulu.act("reach"); [0, 0.12, 0.3].forEach((t, i) => tone([420, 150, 95][i], 0.2, "square", 0.07, 60, t)); d.redo();
        const left = r.junk.length - r.out.length - r.kept.length; if (!left) d.done("junk", null, 1, "That's all of it. The room's twice as big. It ECHOES."); else q.bubble(pick(["CRASH. …It feels good. Is that bad? It feels SO good.", "CLANG! Sorry! Sorry, everybody!", "Goodbye. I never knew you."]), q.lulu.obj, 2.2);
    } });
    d.hot({ id: "wrKeep", x: 3.7, z: Z0 + 1.0, r: 1.15, pull: 0.3, enabled: () => !!d.carry, label: "Keep it, in the corner here", action: q => {
        const [id] = drop(); r.kept.push(id); save(); thud(140); d.redo();
        const left = r.junk.length - r.out.length - r.kept.length; if (!left) d.done("junk", null, 1); else q.bubble(r.kept.length > KEEP_OK ? "It's starting to look like a choice I'm not making." : "Somebody will love that. There's somebody for everything.", q.lulu.obj, 2.8);
    } });
}

// ── 🔨 which one is holding something up? ──
function wall(rt, d, r, fix) {
    const heard = d.heard = r.knocked || (r.knocked = {}), bad = () => WALLX[1 - r.good];
    WALLX.forEach((x, i) => {
        const side = i ? -0.72 : 0.72;
        d.hot({ id: "wrKnock" + i, x: x + side, z: -1.75, r: 0.72, enabled: () => !d.carry && !fix && r.ways.wall === "walls", label: () => (heard[i] ? "Swing the hammer" : "Knock on the wall"), action: async q => {
            if (!heard[i]) { heard[i] = 1; save(); const ok = i === r.good; for (let n = 0; n < 2; n++) tone(ok ? 330 : 105, ok ? 0.09 : 0.2, ok ? "triangle" : "sine", ok ? 0.12 : 0.24, ok ? 300 : 80, n * 0.28); await q.wait(0.5); q.bubble(ok ? "Tok, tok. Hollow. There's nothing in there but sixty years of air." : "TUNK. TUNK. …It knocked BACK. No. That one's holding something. Something heavy, in slippers.", q.lulu.obj, 3.6); if (heard[0] && heard[1] && r.marks.wall == null) { d.done("wall", "walls", 1, ""); q.wait(0.1).then(() => q.bubble("I've listened to both. They can stay like this. Or one of them can't.", q.lulu.obj, 3.4)); } return; }
            await swing(rt, d, r, i);
        } });
    });
    const at = { x: { get: bad }, z: { get: () => -0.45 } };
    for (const [id, how, l, n, line] of [["wrBeam", "beam", "Put in a beam", COST.beam, PINSKY.beam], ["wrBroom", "broom", "Put a broomstick under him", COST.broom, PINSKY.broom]]) {
        const h = d.hot({ id, r: 0.8, enabled: () => (r.ways.wall === "hole" || (r.ways.wall === "broom" && how === "beam")) && !(fix && how === "broom"), label: `${l} · ${n} 💰`, action: q => { if (!d.pay(n)) return; thud(how === "beam" ? 70 : 260); d.done("wall", how, 1, how === "beam" ? "That's not going anywhere. Neither is he." : "It's a broom. It's holding up a man. It's doing GREAT."); q.wait(1.2).then(() => { if (!q.disposed && q.byId.pinsky) q.bubble(line, q.byId.pinsky.p.obj, 3.6); }); } });
        Object.defineProperties(h, { x: { get: () => bad() + (how === "beam" ? -0.7 : 0.7) }, z: at.z });
    }
}
async function swing(rt, d, r, i) {
    const x = WALLX[i], side = i ? -1 : 1, L = rt.lulu.obj, P = d.pw[i], k = new Kit(); k.cyl(0.022, 0.026, 0.95, "#A1724A", 0, 0.25, 0); k.box(0.16, 0.15, 0.34, "#546E7A", 0, 0.72, 0); const ham = k.build("Hammer"); ham.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); rt.luluHold(ham, { y: -0.42, z: 0.06, rx: 0.5 });
    const J = [0, 1, 2, 3, 4, 5].map(n => d.parts["j" + n]).filter(o => o && Math.abs(o.position.x - x) < 4); for (const o of J) o.visible = false;
    const st = d.st = { hits: 0, t: 0, sw: 0, over: 0 }, back = lens(rt, [x + side * 3.6, 1.9, 1.9], [x, 1.15, -1.3], 46, { from: [x + side * 3.4, 2.2, 3.4], look: [x, 1.2, -1.2], fov: 56 }); hint("One swing at a time");
    await rt.runMode({ tap: true, up: "PUT IT DOWN", prompt: () => (st.over ? "" : "Swing"), update(q, dt, In) {
        st.t += dt; L.position.set(x + side * 0.85, 0, -1.35); L.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; const arm = q.lulu.limbs && q.lulu.limbs.Arm_R; if (st.over) return (st.over += dt) > 1.0; if (In.back && !st.sw) return true;
        if ((In.interact || In.confirm) && !st.sw && st.t > 0.3) { st.sw = 0.001; tone(190, 0.2, "sine", 0.05, 420); }
        if (st.sw) { st.sw += dt; const a = st.sw < 0.26 ? -2.6 * (st.sw / 0.26) : -2.6 + 3.4 * Math.min(1, (st.sw - 0.26) / 0.1); if (arm) arm.rotation.x = a; if (st.sw > 0.36 && !st.did) { st.did = 1; const n = st.hits++; P.rows[3 - n].visible = false; thud(85); tone(1200, 0.12, "sawtooth", 0.04, 300); q.burst({ x, y: 2.4 - n * 0.7, z: -1.3 }, ["#B4AB8C", "#A8563D", "#D8CFB2"], 26, 3, 0.09); if (q.lulu.act) q.lulu.act("flinch", 0.2); } if (st.sw > 0.62) { st.sw = 0; st.did = 0; if (st.hits >= 4) st.over = 0.001; } }
        return false;
    } });
    for (const o of J) o.visible = true; rt.luluHold(null); back(); hint(""); if (rt.disposed) return; if (st.hits && st.hits < 4) { for (const q of P.rows) q.visible = true; rt.bubble("…I'll put those back. Nobody saw. It was the wall's idea.", L, 2.6); return; } if (!st.hits) return;
    if (i === r.good) { d.done("wall", "open", 1, "You can see all the way through! It's one big… it's a SPACE."); return; }
    for (let n = 0; n < 5; n++) tone(130 - n * 14, 0.3, "sawtooth", 0.07, 50, n * 0.11); d.done("wall", "hole", 0, "…Uh oh."); rt.burst({ x, y: 2.6, z: -1.2 }, ["#8D6E4C", "#D8CFB2"], 40, 2.4, 0.1); await rt.wait(1.3); if (rt.disposed) return; const q = rt.byId.pinsky;
    await rt.say(PINSKY.name, PINSKY.fall, { emoji: PINSKY.emoji, color: PINSKY.color, person: q }); await rt.say(PINSKY.name, PINSKY.ask, { emoji: PINSKY.emoji, color: PINSKY.color, person: q });
}

// ── 💧 the valve, the wrench, the plaster ──
function leak(rt, d, r, L) {
    let turns = 0; d.water = 1; const on = () => r.ways.leak !== "dry" && !d.carry, open = () => (r.ways.leak === "painted" ? "The paint's bubbling. Under it: the pipe" : "");
    d.hot({ id: "wrValve", x: -6.4, z: -1.75, r: 0.6, enabled: on, label: () => (d.water ? "Close the valve" : "Open the valve"), action: q => { tone(420, 0.05, "square", 0.05); if (d.water) { d.water = 0; q.bubble("It stopped. The whole STREET sounds quieter.", L, 2.2); return; } d.water = 1; if (turns >= 3 && r.ways.leak !== "dry") q.bubble(d.plaster ? "Dry." : "Not a drop. …The wall still looks like a map of somewhere sad. It needs plaster.", L, 3); else q.bubble("And it drips. Of course it drips.", L, 2); } });
    d.hot({ id: "wrPipe", x: DRIP, z: -1.75, r: 0.55, enabled: () => on() && turns < 3, label: () => (turns ? "One more turn" : open() || "Tighten the pipe"), action: q => {
        if (r.ways.leak === "painted") { d.redoTo && 0; r.ways.leak = "drip"; d.redo(); }
        if (d.water) { tone(700, 0.3, "sawtooth", 0.05, 200); q.burst({ x: DRIP, y: 2.3, z: -2.2 }, ["#7FC4E8", "#B3E5FC", "#E1F5FE"], 40, 3.4, 0.08); if (q.lulu.act) q.lulu.act("flinch"); q.bubble(pick(["PFFFFT! …In the ear. The WATER. The water should be off. That's what the valve is for.", "It's in my shoe. It went UP my sleeve and it's in my SHOE."]), L, 3); d.wet = (d.wet || 0) + 1; return; }
        turns++; tone(260 + turns * 70, 0.12, "triangle", 0.1); if (q.lulu.act) q.lulu.act("reach"); q.bubble(["Righty… it won't move. It MOVED.", "It's groaning. We're both groaning.", "Tight. That's tight. Now the hole in the wall."][turns - 1], L, 2);
    } });
    d.hot({ id: "wrPlaster", x: DRIP + 0.62, z: -1.75, r: 0.5, enabled: () => on() && turns >= 3, label: `Plaster it · ${COST.plaster} 💰`, action: async q => { if (!d.pay(COST.plaster)) return; await smooth(rt, d); if (rt.disposed) return; d.water = 1; d.done("leak", "dry", d.wet > 2 ? 0.9 : 1, "It's dry. I'm not. The WALL's dry."); } });
    if (d.mode !== "fix") d.hot({ id: "wrCover", x: DRIP + 0.62, z: -1.75, r: 0.5, enabled: () => on() && turns < 3 && r.ways.leak === "drip", label: `Paint over the stain · ${COST.cover} 💰`, action: q => { if (!d.pay(COST.cover)) return; tone(500, 0.2, "sine", 0.05, 350); q.lulu.act && q.lulu.act("reach"); d.done("leak", "painted", 1, "What leak? I don't see a leak. …I can HEAR one."); } });
}
/** Plaster on, and a flat hand: back and forth until it's smooth. */
async function smooth(rt, d) {
    const L = rt.lulu.obj, pk = d.pic(1.05, 0.8, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#EFEAD8"; g.fillRect(0, 0, w, h); }, DRIP + 0.34, 1.75, Z0 + 0.06), st = d.st = { p: 0, x: 0, last: 0 }, back = lens(rt, [DRIP + 0.9, 1.9, 0.2], [DRIP + 0.42, 1.72, Z0], 46, { from: [DRIP + 0.6, 1.9, 1.0], look: [DRIP + 0.42, 1.65, Z0], fov: 52 }); hint("Back and forth, till it's smooth");
    const lumps = Array.from({ length: 26 }, (_, i) => [((i * 47) % 97) / 97, ((i * 31) % 89) / 89, 0.03 + (i % 4) * 0.014]); const draw = () => pk.redraw((g, w, h) => { g.fillStyle = "#EFEAD8"; g.fillRect(0, 0, w, h); lumps.forEach(([x, y, s], i) => { const k = Math.max(0, 1 - st.p * 1.3 + (i % 5) * 0.06); if (k <= 0.02) return; g.fillStyle = "rgba(120,104,70,.55)"; g.beginPath(); g.arc(x * w + 3, y * h + 3, s * w * k * 1.4, 0, 7); g.fill(); g.fillStyle = "#FBF7E9"; g.beginPath(); g.arc(x * w, y * h, s * w * k * 1.4, 0, 7); g.fill(); }); }); draw();
    let px = null; const mv = e => { if (px != null) st.drag = (st.drag || 0) + Math.abs(e.clientX - px) / innerWidth; px = e.buttons || e.pointerType === "touch" ? e.clientX : null; }, up = () => { px = null; }; addEventListener("pointermove", mv, true); addEventListener("pointerup", up, true); rt.onGone(() => { removeEventListener("pointermove", mv, true); removeEventListener("pointerup", up, true); });
    await rt.runMode({ up: "GOOD ENOUGH", update(q, dt, In) { L.position.set(DRIP + 0.42 + st.x * 0.4, 0, Z0 + 0.75); L.rotation.y = Math.PI; const arm = q.lulu.limbs && q.lulu.limbs.Arm_R; if (arm) arm.rotation.x = -2.1; const mx = input.moveX || 0, sg = Math.abs(mx) > 0.35 ? Math.sign(mx) : 0; st.x += ((sg || Math.sin((st.p) * 30) * (st.drag ? 1 : 0)) * 0.7 - st.x) * Math.min(1, dt * 7); if (sg && sg !== st.last) { st.last = sg; st.p += 0.115; tone(240 + st.p * 200, 0.14, "sawtooth", 0.022, 180); draw(); } if (st.drag > 0.12) { st.p += st.drag * 0.42; st.drag = 0; tone(240 + st.p * 200, 0.12, "sawtooth", 0.02, 180); draw(); } return st.p >= 1 || !!In.back; } });
    removeEventListener("pointermove", mv, true); removeEventListener("pointerup", up, true); back(); hint(""); pk.mesh.removeFromParent();
}

// ── 💡 three wires, three screws ──
async function wires(rt, d, r) {
    if (!d.pay(r.paidWire ? 0 : COST.wire)) return; r.paidWire = 1; const L = rt.lulu.obj, C = ["#E53935", "#FDD835", "#43A047"], X = -2.2, Y = 1.5, g = new THREE.Group(); g.position.set(X, Y, Z0 + 0.11); rt.add(g); if (d.parts.wires) d.parts.wires.visible = false;
    const k = new Kit(); k.box(1.05, 0.9, 0.05, "#607D8B", 0, 0, -0.03); k.box(0.95, 0.8, 0.02, "#263238", 0, 0, 0); for (let i = 0; i < 3; i++) { k.cyl(0.05, 0.05, 0.05, "#FFC107", -0.3 + i * 0.3, 0.17, 0.03, { rx: Math.PI / 2 }, 14); k.box(0.07, 0.012, 0.012, "#6D4C41", -0.3 + i * 0.3, 0.17, 0.06, { rz: i }); } const bx = k.build("Box"); bx.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); g.add(bx);
    const sg = d.pic(0.95, 0.16, 320, (q, w, h) => { q.fillStyle = "#263238"; q.fillRect(0, 0, w, h); q.fillStyle = "#FFF8E1"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = `700 ${h * 0.5}px Fredoka, Arial`; WIRES.screws.forEach((t, i) => q.fillText(t, w * (0.5 + (i - 1) * 0.316), h * 0.55)); }, X, Y + 0.32, Z0 + 0.128);
    const wire = C.map((c, i) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }))); g.add(m); return { m, end: new THREE.Vector3(-0.3 + i * 0.3, -0.1, 0.12), to: null }; });
    // (which screw each wire belongs to: the same in this house whatever she tries)
    const right = R.draw([0, 1, 2], 3, r.seed + "|wires"), st = d.st = { w: 0, s: 1, t: 0, over: 0, cool: 0, hold: 0 }, shape = q => { const i = wire.indexOf(q), a = new THREE.Vector3(-0.3 + i * 0.3, -0.42, 0.02), mid = new THREE.Vector3((a.x + q.end.x) / 2 + 0.05, -0.24, 0.16); q.m.geometry.dispose(); q.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, q.end]), 12, 0.018, 6); };
    wire.forEach(shape); const back = lens(rt, [X + 0.15, Y + 0.15, Z0 + 1.75], [X, Y, Z0], 44, { from: [X, Y + 0.1, Z0 + 2.3], look: [X, Y - 0.1, Z0], fov: 50 }), home = q => { const i = wire.indexOf(q); q.end.set(-0.3 + i * 0.3, -0.1, 0.12); shape(q); }; hint("Left, right: which screw?");
    const cur = () => wire[st.w]; await rt.runMode({ up: "CLOSE THE BOX", prompt: () => (st.over ? "" : `Fasten the ${["red", "yellow", "green"][st.w]} one to ${WIRES.screws[st.s] === "?" ? "the third screw" : WIRES.screws[st.s]}`), update(q, dt, In) {
        st.t += dt; L.position.set(X + 0.95, 0, Z0 + 0.95); L.rotation.y = Math.PI + 0.5; if (st.over) return (st.over += dt) > 1.4; if (In.back) return true; const mx = input.moveX || 0; if ((st.cool -= dt) <= 0 && Math.abs(mx) > 0.45) { let n = st.s; do n = (n + (mx > 0 ? 1 : 2)) % 3; while (wire.some(w => w.to === n)); if (n !== st.s) tone(520, 0.03, "square", 0.03); st.s = n; st.cool = 0.32; } if (st.off > 0) { st.off -= dt; if (st.off <= 0) d.dark = 0; return false; }
        const w = cur(), tx = -0.3 + st.s * 0.3; w.end.x += (tx - w.end.x) * Math.min(1, dt * 9); w.end.y += (0.05 + Math.sin(st.t * 4) * 0.015 - w.end.y) * Math.min(1, dt * 9); shape(w);
        if ((In.interact || In.confirm) && st.t > 0.4) { if (right[st.w] === st.s) { w.to = st.s; w.end.set(tx, 0.17, 0.07); shape(w); tone(780, 0.07, "triangle", 0.1); tone(1040, 0.1, "triangle", 0.1, 0, 0.08); st.w++; if (st.w >= 3) { st.over = 0.001; } else { st.s = [0, 1, 2].find(n => !wire.some(z => z.to === n)); } } else { st.miss = (st.miss || 0) + 1; home(w); if (st.s === 1) { tone(660, 0.35, "sine", 0.16); tone(520, 0.5, "sine", 0.16, 0, 0.35); q.bubble(WIRES.wrong.bell, L, 2.6); } else if (st.s === 2) { [392, 494, 587, 494, 659, 587].forEach((f, i) => tone(f, 0.12, "square", 0.04, 0, i * 0.13)); q.bubble(WIRES.wrong.radio, L, 2.8); } else { tone(1900, 0.06, "sawtooth", 0.09, 90); q.burst({ x: X, y: Y + 0.15, z: Z0 + 0.3 }, ["#FFF59D", "#FFFFFF"], 14, 2, 0.04); st.off = 0.7; q.bubble(WIRES.wrong.dark, L, 2.6); } } }
        return false;
    } });
    back(); hint(""); g.removeFromParent(); sg.mesh.removeFromParent(); for (const w of wire) w.m.geometry.dispose(); if (rt.disposed) return; if (st.w >= 3) d.done("lights", "steady", 1, WIRES.ok); else d.redo();
}

// ── 🐦 he has papers ──
function pigeon(rt, d, r) {
    const L = rt.lulu.obj, on = () => r.ways.pigeon !== "box" && !d.carry; let shoos = 0;
    d.hot({ id: "wrLease", x: 3.8, z: -1.95, r: 0.62, enabled: () => !d.carry && !(r.ways.pigeon === "lease" || r.ways.pigeon === "box"), label: () => (d.readLease ? "Sign his lease again" : "Read what's on the wall"), action: async q => { if (!d.readLease) { d.readLease = 1; await q.say("A piece of paper", PIGEON.lease, { emoji: "📜", color: "#8D6E63" }); return; } tone(900, 0.2, "sawtooth", 0.02, 700); d.done("pigeon", "lease", 1, PIGEON.sign); } });
    d.hot({ id: "wrShoo", x: 4.62, z: -1.95, r: 0.62, enabled: () => on() && r.ways.pigeon !== "lease" && shoos < 3, label: "Shoo!", action: async q => { shoos++; d.fly = 1; const B = [0, 1, 2, 3, 4, 5, 6].map(i => d.parts["bird" + i]).filter(Boolean); for (let i = 0; i < 6; i++) tone(500 + (i % 2) * 120, 0.05, "square", 0.03, 0, i * 0.07); for (let t = 0; t < 1; t += 0.05) { B.forEach((b, i) => { b.position.y += 0.09; b.position.x += Math.sin(t * 9 + i) * 0.09; b.position.z += 0.05; }); await q.wait(0.045); if (rt.disposed) return; } await q.wait(1); if (rt.disposed) return; d.fly = 0; d.birds = [2, 4, 7][shoos - 1]; if (shoos >= 3) { d.done("pigeon", "cousins", 1, PIGEON.shoo[2]); return; } d.redo(); q.bubble(PIGEON.shoo[shoos - 1], L, 3); for (let i = 0; i < d.birds; i++) tone(240, 0.18, "sine", 0.06, 200, i * 0.12); } });
    d.hot({ id: "wrBox", x: 5.4, z: -1.75, r: 0.66, enabled: on, label: `Build him something better · ${COST.box} 💰`, action: async () => { if (!d.pay(r.paidBox ? 0 : COST.box)) return; r.paidBox = 1; const m = await nails(rt, d); if (rt.disposed || m == null) return; d.birds = 0; d.done("pigeon", "box", m, pick(PIGEON.box)); } });
}
/** Three nails: the hammer comes down by itself, she says when. → 0…1 | null (walked away) */
async function nails(rt, d) {
    const L = rt.lulu.obj, X = 4.75, Y = 0.98, Z = Z0 + 0.95, h = T.birdhouse(); if (d.parts.tbed) d.parts.tbed.visible = false; h.position.set(X, 0.72, Z); h.rotation.y = 0.35; rt.add(h); h.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); const k = new Kit(); k.box(0.95, 0.7, 0.6, "#8D6E63", 0, 0.35, 0); const bench = k.build("Bench"); bench.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); bench.position.set(X, 0, Z); rt.add(bench);
    const nk = new Kit(); for (let i = 0; i < 1; i++) { nk.cyl(0.012, 0.012, 0.16, "#CFD8DC", 0, 0, 0, { m: "shiny" }, 8); nk.cyl(0.03, 0.03, 0.012, "#ECEFF1", 0, 0.08, 0, { m: "shiny" }, 10); } const nail = nk.build("Nail"); nail.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); rt.add(nail);
    const hk = new Kit(); hk.box(0.12, 0.1, 0.24, "#546E7A", 0, 0, 0); hk.cyl(0.016, 0.02, 0.42, "#A1724A", 0.22, 0, -0.02, { rz: Math.PI / 2 }); const ham = hk.build("Ham"); ham.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); rt.add(ham);
    const mk = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.09, 0.012, 6, 24)), rt.own(new THREE.MeshBasicMaterial({ color: "#9CCC65", toneMapped: false }))); mk.rotation.x = Math.PI / 2; rt.add(mk);
    const NX = [-0.18, 0.02, 0.2], st = d.st = { i: 0, t: 0, in: 0, down: 0, bent: 0, hits: 0, over: 0 }, top = Y + 0.24, back = lens(rt, [X + 0.5, 1.85, Z + 1.7], [X, 1.12, Z], 42, { from: [X + 0.3, 2.0, Z + 2.2], look: [X, 1.08, Z], fov: 50 }); hint("Hit it when the hammer is over the nail"); let quit = false;
    await rt.runMode({ tap: true, up: "HE CAN WAIT", prompt: () => (st.over ? "" : "Hit it"), update(q, dt, In) {
        st.t += dt; L.position.set(X - 0.95, 0, Z + 0.1); L.rotation.y = Math.PI / 2; if (st.over) return (st.over += dt) > 0.9; if (In.back) { quit = true; return true; } const nx = X + NX[st.i], sway = Math.sin(st.t * (2.3 + st.i * 0.5)) * 0.34; nail.position.set(nx, top + 0.07 - st.in * 0.045, Z + 0.02); nail.rotation.z = st.bend || 0; mk.position.set(nx, top + 0.16 - st.in * 0.045, Z + 0.02); const over = Math.abs(sway) < 0.085; mk.material.color.set(over ? "#9CCC65" : "#FFB74D");
        if (st.down > 0) { st.down -= dt; ham.position.y = top + 0.1 + Math.abs(st.down - 0.09) * 2.2; if (st.down <= 0) st.down = 0; } else ham.position.set(nx + sway, top + 0.42, Z + 0.02);
        if ((In.interact || In.confirm) && st.t > 0.4 && !st.down) { st.down = 0.18; if (over) { st.in++; tone(880 + st.in * 120, 0.06, "square", 0.09, 500); q.burst({ x: nx, y: top + 0.1, z: Z }, ["#FFE082"], 5, 1.4, 0.03); if (st.in >= 3) { st.in = 0; st.bend = 0; st.i++; if (st.i >= 3) { st.i = 2; st.over = 0.001; nail.visible = false; [660, 880, 1175].forEach((f, n) => tone(f, 0.1, "triangle", 0.1, 0, n * 0.09)); } } } else { st.bent++; st.bend = (st.bend || 0) + 0.25; thud(200); if (st.bent < 4) q.bubble(["Thumb. That was my THUMB.", "It bent. Nails BEND?", "He's watching. He's judging. He's a PIGEON."][st.bent - 1], L, 1.8); } }
        return false;
    } });
    back(); hint(""); for (const o of [h, bench, nail, ham, mk]) o.removeFromParent(); if (d.parts.tbed) d.parts.tbed.visible = true; return quit ? null : Math.max(0.7, 1 - st.bent * 0.05);
}
void HER;
