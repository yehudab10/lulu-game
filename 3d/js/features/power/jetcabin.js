// features/power/jetcabin.js — ✈️ N-LULU's CABIN (roadmap 58 landing 4): a small code-built room on the interiors engine,
// like TKA's cabin but hers: four big cream club seats (hers faces aft down an OPEN aisle — the lens is aft, so nothing tall
// stands between it and her), a couch along the wall, the windows on both sides
// with the clouds going past, a side table with the snack, Captain Bracha at the door. She sits; ✋ in her seat = one menu
// (the snack · look out · sleep till we land · ‹ just sit). After the flight (shorter than TKA's: no lines, no cart), the
// captain's line, and she lands — `ctx.abroad.landed` from behind the travel card, exactly as the TKA cabin does.
// Draws: the shell + furniture baked (1), the windows (1, one sky texture), the captain (a person), the snack (2).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { input } from "../../input.js";
import { kit, transit } from "../abroad/kit.js";
import { JET, JET_CABIN as JC } from "./data.js";

const X0 = -3.9, X1 = 3.9, ZW = -1.25, ZF = 1.25, CEIL = 2.05;
export const JCB = { room: null, landed: null, log: [], hold: false, rows: [] };   // rows: ci/highlife — { label(rt) → "" | text, act(rt) } added to the in-flight menu     // (hold: tests only — keeps her aloft for a picture)
const CV = new THREE.Vector3(), CT = new THREE.Vector3(), CL = new THREE.Vector3();

const def = defineInterior({
    id: "powerJet", name: "the jet", short: "the jet", emoji: "✈️",
    title: "✈️ N-LULU · PRIVATE", tagline: "No lines. A little towel.",
    model: "homesKit", models: ["npcWoman", "npcMan"],         // (npcMan: ci/highlife's guest aboard)
    music: "../story-relax.mp3", light: "indoor", sky: "#BFD8F2",
    cam: { dist: 3.2, height: 1.9, lookY: 0.9, fixed: true }, walkSpeed: 2.0, noWalkOut: true, sharedLife: false,
    build, tick, luluPost, dispose,
});

function skyTexture() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#3F7FCF"); gr.addColorStop(0.6, "#A9D3F5"); gr.addColorStop(1, "#EAF5FD");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
    g.fillStyle = "rgba(255,255,255,0.95)";
    for (let i = 0; i < 8; i++) { const x = (i * 67) % 512, y = 72 + (i * 29) % 36; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 15, y - (k % 2) * 6, 21, 10, 0, 0, Math.PI * 2); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    return t;
}

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, o = rt.opts, B = kit(rt);
    // the room's sign (the engine shows a capitalised name as it is — the title would be title-cased to "N-Lulu")
    const own = o.owned !== false;
    def.name = `${own ? JET.tail : JET.charterTail}\u2002·\u2002${own ? "Private" : "Charter"}`;
    def.title = `✈️ ${def.name.toUpperCase()}`;
    d.dir = o.dir || "out"; d.t = 0; d.phase = "seat"; d.slept = false; d.ate = false;
    d.flight = ctx.TEST ? JC.testFlight : JC.flight;
    const set = rt.set; set.hemi.color.set("#FFF6E8"); set.hemi.groundColor.set("#9A9088"); set.hemi.intensity = 1.6; set.sun.intensity = 0.9;
    rt.pointLight("jet1", "#FFF1DC", 3, 9, 1.6, true);
    // the shell: a cream carpet, a walnut strip, white walls with a pink pinstripe (hers), a rounded ceiling (two tilted panels)
    B.box(X1 - X0, 0.08, ZF - ZW, "#E8DCC4", 0, -0.04, 0);
    B.box(X1 - X0, 0.01, 0.5, "#C9B48F", 0, 0.005, 0);
    for (const [z, s] of [[ZW, -1], [ZF, 1]]) {
        B.box(X1 - X0, CEIL, 0.12, "#F6F3EE", 0, CEIL / 2, z + s * 0.06);
        B.box(X1 - X0, 0.05, 0.02, "#E91E63", 0, 0.62, z - s * 0.005);              // her pinstripe
        B.box(X1 - X0, 0.12, 0.2, "#6D4C41", 0, 0.68, z - s * 0.1);                  // the walnut ledge under the windows
    }
    for (const s of [-1, 1]) { const p = B.box(X1 - X0, 0.05, 1.5, "#FBF8F2", 0, CEIL + 0.22, s * 0.62); p.rotation.x = s * 0.32; }
    B.box(0.14, CEIL + 0.5, ZF - ZW, "#EDE7DC", X0, (CEIL + 0.5) / 2, 0);            // the cockpit bulkhead
    B.box(0.14, CEIL + 0.5, ZF - ZW, "#EDE7DC", X1, (CEIL + 0.5) / 2, 0);            // the washroom's wall at the back
    B.box(0.04, 1.9, 0.86, "#CFC6B8", X0 + 0.09, 0.95, ZF - 0.62);                   // the door (cockpit side, by the captain)
    // the registration on the cockpit bulkhead, facing down the cabin (the camera's end): hers, or the charter's
    B.sign([o.owned === false ? JET.charterTail : JET.tail], X0 + 0.08, 1.62, -0.35, 1.2, 0.36, { bg: "#FBF8F2", fg: o.owned === false ? "#37474F" : "#AD1457", font: 90, ry: Math.PI / 2 });
    // four big club seats (cream leather, walnut arms). Her row: her seat facing aft, the table, then the aisle open down to
    // the couch — the seat that would face her turns side-on against the windows, so nothing tall stands between the lens
    // (aft, by the washroom) and her. The far row: a facing pair + its table.
    d.seats = [];
    const seat = (x, z, ry) => {                                   // ry 0 = facing +x (aft); the box kit bakes each rotated box
        const c = Math.cos(ry), s = Math.sin(ry), at = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
        let p = at(0, 0); B.box(0.78, 0.42, 0.74, "#F3E7CF", p[0], 0.21, p[1], ry);            // the cushion block
        p = at(-0.37, 0); B.box(0.18, 1.12, 0.8, "#EFE0C2", p[0], 0.82, p[1], ry);             // the back (a tall club chair)
        p = at(-0.25, 0); B.box(0.2, 0.2, 0.62, "#F8EEDB", p[0], 1.2, p[1], ry);               // the headrest cushion
        for (const az of [-0.4, 0.4]) { p = at(0, az); B.box(0.78, 0.14, 0.08, "#6D4C41", p[0], 0.5, p[1], ry); }   // the arms
        d.seats.push({ x, z, ry: ry + Math.PI / 2 });
    };
    seat(-2.3, -0.68, 0);                                          // hers: by the window, facing aft down the aisle
    seat(-0.55, -0.8, -Math.PI / 2);                               // side-on, its back to the windows
    seat(-2.3, 0.68, 0); seat(-0.9, 0.68, Math.PI);                // the far pair
    for (const z of [-0.68, 0.68]) { B.box(0.5, 0.05, 0.5, "#6D4C41", -1.6, 0.62, z); B.box(0.08, 0.6, 0.08, "#4E342E", -1.6, 0.3, z); }
    // the couch along the far wall (three cushions) + the side table with the snack at its aft end
    const CX = 0.65;                                               // (forward, by the far pair: a low run of cushions, not a block by the lens)
    B.box(2.0, 0.4, 0.7, "#F3E7CF", CX, 0.2, ZF - 0.4);
    B.box(2.0, 0.6, 0.16, "#EFE0C2", CX, 0.56, ZF - 0.08);
    for (const x of [CX - 0.64, CX, CX + 0.64]) B.box(0.6, 0.08, 0.6, "#F8EEDB", x, 0.44, ZF - 0.42);
    const SX = 1.98;
    B.box(0.55, 0.55, 0.45, "#6D4C41", SX, 0.27, ZF - 0.3);
    B.bake();
    // the snack: a little bowl + the rugelach (two small meshes)
    d.snack = new THREE.Group();
    const bowl = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.14, 0.09, 0.07, 14)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.4 })));
    bowl.position.set(SX, 0.59, ZF - 0.3); d.snack.add(bowl);
    const rg = []; for (let i = 0; i < 5; i++) { const g = new THREE.TorusGeometry(0.035, 0.018, 6, 10, Math.PI * 1.3); g.rotateX(Math.PI / 2); g.translate(SX + Math.cos(i * 1.3) * 0.06, 0.64, ZF - 0.3 + Math.sin(i * 1.3) * 0.06); rg.push(g); }
    const rug = new THREE.Mesh(rt.own(mergeGeometries(rg)), rt.own(new THREE.MeshStandardMaterial({ color: "#8D5524", roughness: 0.7 })));
    for (const g of rg) g.dispose();
    d.snack.add(rug); rt.add(d.snack);
    // the windows: ovals on both walls, ONE merged mesh sharing one scrolling sky
    d.sky = rt.own(skyTexture());
    const wg = [];
    for (let x = X0 + 0.9; x < X1 - 0.5; x += 1.05) for (const [z, s] of [[ZW + 0.005, 1], [ZF - 0.005, -1]]) {
        const g = new THREE.CircleGeometry(0.22, 18); g.scale(1, 1.3, 1); if (s < 0) g.rotateY(Math.PI); g.translate(x, 1.12, z); wg.push(g);
    }
    const wm = new THREE.Mesh(rt.own(mergeGeometries(wg)), rt.own(new THREE.MeshBasicMaterial({ map: d.sky })));
    for (const g of wg) g.dispose();
    rt.add(wm);
    // Captain Bracha at the door
    d.captain = rt.person("bracha", "npcWoman", { x: X0 + 0.55, z: ZF - 0.55, ry: Math.PI / 2 }, { name: JET.pilot, colors: { Top: "#1A237E", Bottom: "#1A237E" }, collide: false });
    // Lulu in her seat (the forward-facing one by the window)
    d.mine = d.seats[0];
    rt.bounds = { x0: X0 + 0.3, x1: X1 - 0.3, z0: ZW + 0.3, z1: ZF - 0.3 };
    rt.lulu.obj.position.set(d.mine.x + 0.4, 0, 0); rt.lulu.obj.rotation.y = d.mine.ry;
    d.sit = { x: d.mine.x - 0.04, z: d.mine.z, ry: d.mine.ry };
    rt.luluPose = { sit: true };
    rt.wait(0.8).then(() => { if (!rt.disposed) rt.bubble(pick(JC.hello), d.captain.p.obj, 3); });
    rt.hot({ id: "jetSeat", x: d.mine.x, z: d.mine.z, r: 1.6, label: () => "✈️ In flight", action: r => menu(r) });
    rt.askLeave = async () => { await rt.say(JET.pilot, JC.noLeave, { emoji: "✈️", color: "#1A237E" }); };
    rt.updateCamera = (dt, snap) => cam(rt, dt, snap);
    JCB.room = rt;
    emit("power:jet", { phase: "cabin", dir: d.dir });
}
async function menu(rt) {
    const d = rt.data;
    const opts = [], acts = [];
    if (!d.ate) { opts.push(JC.rows.snack); acts.push(async r => { d.ate = true; d.snack.visible = false; await r.say(JET.pilot, JC.snack, { emoji: "✈️", color: "#1A237E" }); }); }
    for (const x of JCB.rows) { let l = ""; try { l = x.label(rt) || ""; } catch (e) { /* */ } if (l) { opts.push(l); acts.push(r => x.act(r)); } }
    opts.push(JC.rows.look); acts.push(r => r.say("Lulu", pick(JC.window), { emoji: "🪟" }));
    if (d.t > 3) { opts.push(JC.rows.sleep); acts.push(r => land(r, true)); }
    const i = await rt.choose("✈️ N-LULU", d.dir === "out" ? "JFK → TLV" : "TLV → JFK", opts.concat([JC.rows.sit]), { emoji: "✈️", color: "#1A237E" });
    if (rt.disposed || i < 0 || i >= acts.length) return;
    await acts[i](rt);
}
/** Down we come: Ben Gurion (out) / JFK (home), behind the travel card — the same call the TKA cabin makes. */
export function land(rt, slept = false) {
    const d = rt.data;
    if (d.phase === "landing") return;
    d.phase = "landing"; d.slept = slept;
    JCB.landed = { dir: d.dir, slept: true, biz: true, at: Date.now() };
    JCB.log.push(JCB.landed); if (JCB.log.length > 20) JCB.log.shift();
    // (as the TKA cabin since ci/jfk2: out of the door and UP the jet bridge — abroad's one entry — then the terminal)
    const info = JCB.landed, here = d.dir === "out" ? "🛬 Ben Gurion" : "🛬 JFK", f = rt.opts.f;
    const landed = () => { if (ctx.abroad && ctx.abroad.landed) ctx.abroad.landed(info); };
    const off = () => (f && ctx.abroad && typeof ctx.abroad.bridge === "function"
        ? ctx.abroad.bridge({ way: "off", f, line: here, sub: d.dir === "out" ? "Arrivals · passport control" : "Arrivals", next: landed })
        : landed());
    rt.opts.exit = () => transit(off, here, f ? f.no : "N-LULU", 0.9);
    rt.leave();
}
function tick(rt, dt) {
    const d = rt.data;
    if (!d.sky) return;
    d.t += dt;
    d.sky.offset.x = (d.sky.offset.x + dt * 0.05) % 1;
    if (d.phase === "seat" && d.t > d.flight && !ctx.dialogOpen && !rt.busy && !JCB.hold) {
        d.phase = "captain";
        rt.say(JET.pilot, d.dir === "out" ? JC.landTLV : JC.landJFK, { emoji: "✈️", color: "#1A237E" }).then(() => { if (!rt.disposed) land(rt, false); });
    }
}
function luluPost(rt) {
    const d = rt.data, o = rt.lulu.obj;
    if (!d.sit) return;
    o.position.set(d.sit.x, -0.24, d.sit.z);          // (the sit pose bends her legs under the long skirt, not her height: sunk into the deep club chair) o.rotation.y = d.sit.ry; rt.vel.set(0, 0, 0);
}
function dispose() { JCB.room = null; }
/** The room's own lens: from the back corner down the cabin (sideways) / closer and higher (a phone upright). */
function cam(rt, dt, snap) {
    const d = rt.data, c = rt.set.camera, up = c.aspect < 1;
    const lx = input.lookX || 0, ly = input.lookY || 0;
    // (both from the aft end, down the open aisle: her facing us in her club seat with her table, the windows + clouds on both
    //  walls, the couch + the snack along the far wall, the far pair, the captain at the cockpit door — nothing tall between)
    const sh = d.camZ || 0;                                        // (ci/highlife: a guest on the couch → the upright lens slides toward the far wall)
    if (up) { CV.set(3.45, 1.72, -0.25 + sh); CT.set(-2.0 + lx * 1.2, 0.85 + ly * 0.5, -0.35 + sh); }
    else { CV.set(3.45, 1.72, -0.2); CT.set(-1.6 + lx * 1.4, 0.9 + ly * 0.5, -0.05); }
    const fov = up ? 64 : 56;
    const k = snap ? 1 : 1 - Math.exp(-dt * 6);
    c.position.lerp(CV, k);
    if (snap) CL.copy(CT); else CL.lerp(CT, k);
    c.lookAt(CL);
    if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
}
export { def as jetCabinDef };
