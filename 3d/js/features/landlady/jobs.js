// features/landlady/jobs.js — 🔧 PUT RIGHT WITH HER OWN HANDS: what is wrong in a tenant's house stands there, and there is a clever
// way and a silly way to fix it (nobody tells her which; nothing can be failed, only got wet).
//   drip   close the valve first, or the faucet gets her · fuse  three switches, one is right · goat  chase her, or remember that a
//   goat likes carrots · crib  legs, sides, mattress, in that order or it falls down · paint  three pots: the wall stays that color
// setupJob(rt, job, at, done) → { off() }: at = { lx, bx, bz, kx, doorX, z1, wallM } (realestate/house.js), done(how) once.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const PAINT = { blush: ["Blush Kugel", "#F3C9B5"], sage: ["Sage Advice", "#BFD3B2"], blue: ["Nice Enough Blue", "#B4CFE6"] };
const good = () => { tone(660, 0.1, "triangle", 0.1); tone(990, 0.16, "triangle", 0.1, 0, 0.12); };
const bad = () => tone(180, 0.2, "sawtooth", 0.05, 110);
const click = () => tone(420, 0.05, "square", 0.05);

export function setupJob(rt, job, at, done) {
    const g = new THREE.Group(), J = { job, over: false, tick: null };
    rt.add(g);
    const own = o => { o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); return o; };
    const kit = (fn, x, z) => { const k = new Kit(); fn(k); const o = own(k.build("Landlady_" + job)); o.position.set(x, 0, z); g.add(o); return o; };
    const hers = (l, s = 2.4) => rt.bubble(l, rt.lulu.obj, s);
    const hot = h => rt.hot(Object.assign({ r: 1.1 }, h, { enabled: () => !J.over && !rt.data.llTalk && (!h.enabled || h.enabled()) }));
    const end = () => { if (J.over) return; J.over = true; good(); if (J.undo) J.undo(); rt.burst({ x: rt.lulu.obj.position.x, y: 1.5, z: rt.lulu.obj.position.z }); done("self"); };
    J.off = () => { J.over = true; if (J.undo) J.undo(); g.visible = false; };
    rt.every(0.03, 0.03, () => { if (J.tick && !J.over) J.tick(0.03); }, { gate: false, first: 0.05 });
    const { lx, bx, bz, kx } = at;

    if (job === "drip") {
        const sx = kx + 0.12, sz = bz + 0.35;
        const pool = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.75, 28)), rt.own(new THREE.MeshStandardMaterial({ color: "#7FC4E8", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.72, depthWrite: false })));
        pool.rotation.x = -Math.PI / 2; pool.scale.set(1.25, 0.8, 1); pool.position.set(sx, 0.012, sz + 0.75); g.add(pool);
// (the kitchen's own faucet, over the counter's sink)
        const dropG = rt.own(new THREE.SphereGeometry(0.028, 8, 6)), dropM = rt.own(new THREE.MeshStandardMaterial({ color: "#6EC1EE", roughness: 0.05 }));
        const drops = [0, 1, 2].map(i => { const m = new THREE.Mesh(dropG, dropM); m.position.set(sx, 1.2 - i * 0.4, sz + 0.09); g.add(m); return m; });
        let water = true, turns = 0;
        J.tick = dt => { for (const d of drops) { d.visible = water; d.position.y -= dt * 2.1; if (d.position.y < 0.05) { d.position.y = 1.2; if (d === drops[0]) tone(415, 0.03, "sine", 0.03); } } };
        hot({ id: "ll_valve", x: sx - 0.75, z: sz + 0.85, r: 0.75, label: () => (water ? "Close the valve" : "Open the valve"), action: r => {
            water = !water; click();
            if (!water) { r.bubble("The valve is closed. The dripping stopped. Feels like cheating.", r.lulu.obj, 2.2); return; }
            if (turns >= 3) end(); else hers("And it drips again. Right. The faucet itself.");
        } });
        hot({ id: "ll_tap", x: sx + 0.15, z: sz + 0.85, r: 0.75, label: () => (turns >= 3 ? "Looks tight" : "Tighten the faucet"), action: r => {
            if (water) {        // (the silly way: it gets her)
                bad(); r.particles.burst({ x: sx, y: 1.2, z: sz + 0.5 }, ["#7FC4E8", "#B3E5FC", "#E1F5FE"], 34, 3.2, 0.07);
                pool.scale.multiplyScalar(1.12);
                hers(pick(["*pfffft* …In the eye. The water should be OFF first. Everybody knows that. Now I know that.", "I'm soaked. It's personal now.", "It got the ceiling. How did it get the CEILING?"]), 3); return;
            }
            if (turns >= 3) { hers("It's tight. Now let the water back on."); return; }
            turns++; tone(300 + turns * 60, 0.09, "triangle", 0.08);
            hers(["Righty… tighty.", "One more.", "That's it. Now the water back on."][turns - 1], 1.8);
        } });
    } else if (job === "fuse") {
        const lights = []; rt.set.scene.traverse(o => { if (o.isLight) lights.push([o, o.intensity]); });
        const level = rt.set.keyLevel; rt.set.keyLevel = level * 0.16;      // (the room's key light is set from here every frame)
        for (const [l, v] of lights) l.intensity = v * 0.16;
        J.undo = () => { rt.set.keyLevel = level; for (const [l, v] of lights) l.intensity = v; J.undo = null; };
        const px = lx + 0.35, pz = bz + 0.1, right = Math.floor(Math.random() * 3), names = ["The big switch", "The switch with tape on it", "The switch that says NO"];
        kit(k => { k.box(0.6, 0.8, 0.08, "#90A4AE", 0, 1.45, 0); for (let i = 0; i < 3; i++) { k.box(0.1, 0.22, 0.06, ["#37474F", "#FDD835", "#E53935"][i], -0.18 + i * 0.18, 1.45, 0.06); } k.ball(0.03, "#FF5252", 0, 1.76, 0.06, { m: "glow" }); }, px, pz);
        names.forEach((n, i) => hot({ id: "ll_sw" + i, x: px - 0.75 + i * 0.75, z: pz + 1.45, r: 0.5, label: n, action: r => {
            click();
            if (i === right) { hers("LIGHT! I'm an electrician now."); end(); return; }
            bad(); hers(pick(["*somewhere, a neighbor yells* HEY!", "Something started humming. Something big. Not that one.", "The house next door just went dark. Sorry!", "That was the doorbell. For the whole block."]), 2.6);
        } }));
    } else if (job === "goat") {
        const S = [{ x: lx - 1.6, z: 0.4 }, { x: bx - 0.3, z: 0.6 }, { x: kx + 0.6, z: 0.9 }, { x: lx + 1.2, z: 1.2 }], P = { x: S[0].x, z: S[0].z }, HALL = 0.6;
        let i = 0, runs = 0, carrot = false, a = null, way = [];
        const holder = new THREE.Group(); g.add(holder); holder.position.set(P.x, 0, P.z);
        Promise.all([import("../farm/animals.js"), import("../pets/rig.js"), import("../farm/species.js")]).then(([m, rig, sp]) => { if (!m.hasKit()) m.useKit(rig, sp.defineFarmSpecies); if (rt.disposed || J.over) return; a = m.make("goat", { look: "patch", scale: 1.2 }); holder.add(a.group); J.animal = a; }).catch(e => console.warn("[landlady] goat", e));
        const go = to => { way = Math.abs(to.x - P.x) > 3 ? [{ x: P.x, z: HALL }, { x: to.x, z: HALL }, to] : [to]; };
        const bleat = () => { tone(520, 0.28, "sawtooth", 0.05, 430); };
        let near = 0;
        J.tick = dt => {
            const L = rt.lulu.obj.position;
            if (carrot) { const d = Math.hypot(L.x - P.x, L.z - P.z); way = d > 1.15 ? [{ x: L.x, z: L.z }] : []; }
            let v = 0;
            if (way.length) {
                const t = way[0], dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz), sp = carrot ? 2.6 : 5.2;
                if (d < 0.1) way.shift(); else { v = sp; P.x += dx / d * Math.min(d, sp * dt); P.z += dz / d * Math.min(d, sp * dt); holder.rotation.y = Math.atan2(dx, dz); }
            }
            holder.position.set(P.x, 0, P.z);
            if (a) { a.pose(v > 0.1 ? "walk" : carrot ? "look" : "eat"); a.update(dt, v); }
            if (carrot && L.z > at.z1 - 1.6 && Math.abs(L.x - at.doorX) < 1.6 && Math.hypot(L.x - P.x, L.z - P.z) < 1.9) { near += dt; if (near > 0.25) { rt.luluHold(null); hers("Out you go! …She took the carrot AND my sleeve."); holder.visible = false; end(); } }
        };
        const spot = { id: "ll_goat", r: 1.35, label: () => (carrot ? "Come on, girl" : "Grab the goat"), action: () => {
            bleat();
            if (carrot) { hers("This way! To the door!"); return; }
            if (++runs >= 4) { hers("GOTCHA! …She let me. I saw her face."); holder.visible = false; end(); return; }
            i = (i + 1) % S.length; go(S[i]);
            hers(pick(["Too fast! She's a goat with a plan.", "She went through my LEGS.", "Okay. What does a goat want more than freedom?"]), 2.4);
        } };
        const h = hot(spot); Object.defineProperties(h, { x: { get: () => P.x }, z: { get: () => P.z } });
        hot({ id: "ll_carrot", x: kx + 1.0, z: bz + 1.35, r: 1.0, enabled: () => !carrot, label: "Is there a carrot in the fridge?", action: r => {
            carrot = true; good(); const k = new Kit(); k.cyl(0.05, 0.012, 0.28, "#FB8C00", 0, -0.05, 0); k.ball(0.05, "#43A047", 0, 0.12, 0);
            r.luluHold(own(k.build("Carrot")), { y: -0.36, z: 0.06 }); J.undo = () => { r.luluHold(null); J.undo = null; };      // (Moish came, or the goat stays: the carrot stayed in her hand)
            hers("A carrot. Hello, Bissel. Look what I have. Look what's walking to the DOOR.", 3);
        } });
    } else if (job === "crib") {
        const cx = bx + 0.7, cz = 0.4, W = "#D7A86E", got = [], parts = [["legs", "The legs"], ["sides", "The sides"], ["mattress", "The mattress"]], spotOf = [[-1.5, 1.2], [0.1, 1.75], [1.6, 1.2]];
        const pile = {}, built = {};
        pile.legs = kit(k => { for (let n = 0; n < 4; n++) k.box(0.06, 0.06, 0.62, W, n * 0.1 - 0.15, 0.04 + (n % 2) * 0.06, 0, { ry: n * 0.12 }); }, cx + spotOf[0][0], cz + spotOf[0][1]);
        pile.sides = kit(k => { for (let n = 0; n < 2; n++) { k.box(1.0, 0.05, 0.06, W, 0, 0.05 + n * 0.09, -0.22); k.box(1.0, 0.05, 0.06, W, 0, 0.05 + n * 0.09, 0.22); for (let m = 0; m < 7; m++) k.box(0.03, 0.04, 0.44, W, -0.42 + m * 0.14, 0.05 + n * 0.09, 0); } }, cx + spotOf[1][0], cz + spotOf[1][1]);
        pile.mattress = kit(k => { k.box(0.95, 0.1, 0.5, "#E3F2FD", 0, 0.06, 0); k.box(0.24, 0.07, 0.34, "#F8BBD0", -0.32, 0.14, 0); }, cx + spotOf[2][0], cz + spotOf[2][1]);
        const B = (id, fn) => { built[id] = kit(fn, cx, cz - 0.9); built[id].visible = false; };
        B("legs", k => { for (const sx of [-0.5, 0.5]) for (const s of [-0.27, 0.27]) k.box(0.07, 0.95, 0.07, W, sx, 0.475, s); });
        B("sides", k => { for (const s of [-0.27, 0.27]) { k.box(1.0, 0.05, 0.05, W, 0, 0.92, s); k.box(1.0, 0.05, 0.05, W, 0, 0.4, s); for (let m = 0; m < 7; m++) k.box(0.03, 0.5, 0.03, W, -0.42 + m * 0.14, 0.66, s); } for (const sx of [-0.5, 0.5]) { k.box(0.05, 0.05, 0.5, W, sx, 0.92, 0); k.box(0.05, 0.05, 0.5, W, sx, 0.4, 0); } });
        B("mattress", k => { k.box(0.93, 0.1, 0.48, "#E3F2FD", 0, 0.47, 0); k.box(0.24, 0.07, 0.34, "#F8BBD0", -0.3, 0.55, 0); });
        parts.forEach(([id, n], i) => hot({ id: "ll_" + id, x: cx + spotOf[i][0], z: cz + spotOf[i][1], r: 0.85, label: n, enabled: () => !got.includes(id), action: () => {
            if (i !== got.length) {        // (the silly way: down it comes)
                bad(); for (const k of got.splice(0)) { built[k].visible = false; pile[k].visible = true; }
                hers(id === "mattress" ? "The mattress first! …It's on the floor. That's a bed for a dog." : "No legs. It fell over. It looked at me first.", 2.8); return;
            }
            got.push(id); pile[id].visible = false; built[id].visible = true; tone(340 + got.length * 90, 0.08, "triangle", 0.09);
            if (got.length === 3) { hers("A crib! And one screw left over. I'm putting it in my pocket. Nobody saw."); end(); } else hers(["Legs. It stands! Like a table with no table.", "Sides. Now it's a very small jail."][got.length - 1], 2);
        } }));
    } else if (job === "paint") {
        Object.entries(PAINT).forEach(([id, [name, c]], i) => {
            const x = lx - 1.4 + i * 1.1, z = bz + 1.75;
            kit(k => { k.cyl(0.15, 0.15, 0.24, "#ECEFF1", 0, 0.12, 0); k.cyl(0.135, 0.135, 0.02, c, 0, 0.245, 0); k.box(0.05, 0.02, 0.4, "#8D6E63", 0.1, 0.27, 0.05, { ry: 0.5 }); }, x, z);
            hot({ id: "ll_paint_" + id, x, z: z + 0.35, r: 0.6, label: name, action: () => {
                if (at.wallM) at.wallM.color.set(c);
                J.paint = id; hers(`${name}. On the wall, on my hands, a little on the ceiling.`); end();
            } });
        });
    }
    return J;
}
