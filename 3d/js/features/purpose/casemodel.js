// features/purpose/casemodel.js — 🧳 THE SUITCASE AS A THING (stage 3a): a pink hard-shell clamshell on four wheels with a
// telescopic handle, a TKA tag and her sticker — code-built, 7 draw calls. It stands, it's wheeled (tilted, wheels turning),
// it lies open with what she bought IN it (a 2 × 2 tray in economy, 2 × 4 in business). Also the airport furniture it
// needs: the bag drop (scale → belt → the rubber flaps) and Ben Gurion's carousel.
//   makeCase(own, { big }) → { obj, setHandle(k), setOpen(k), setLie(k), roll(m), setItems(meshes), slots }
//   bagDrop(rt, own, { x, z, len, cap }) → { scale: {x, y, z}, end: {x, y, z}, run(k), flap(k), show(n, cap) }
//   carousel(rt, own, { x, z, len, r }) → { at(s) → {x, y, z, ry}, P (perimeter), tick(t), bags }
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const LOOK = { w: 0.44, h: 0.62, d: 0.25, y0: 0.075, pink: "#F2679A", rib: "#D94E84", dark: "#B0306A", trim: "#39424A", chrome: "#D5DDE2", lining: "#FBD3E2", strap: "#C2185B" };

const tint = (g, c) => {
    const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
};
const flat = g => (g.index ? g.toNonIndexed() : g);
const box = (w, h, d, c, x, y, z) => tint(flat(new THREE.BoxGeometry(w, h, d)).translate(x, y, z), c);
const cylX = (r, len, c, x, y, z, seg = 12) => tint(flat(new THREE.CylinderGeometry(r, r, len, seg)).rotateZ(Math.PI / 2).translate(x, y, z), c);
function merged(parts, own, mat) {
    for (const g of parts) { if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
    const geo = own(mergeGeometries(parts, false));
    for (const g of parts) g.dispose();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
}
function roundRect(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = 0;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
}
/** Half a shell: the rounded slab from z = 0 out to z = depth (bevelled on the far face only looks right from outside). */
function half(w, h, depth, c) {
    const bev = 0.022;
    const g = new THREE.ExtrudeGeometry(roundRect(w - bev * 2, h - bev * 2, 0.07), { depth: depth - bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 5 });
    g.translate(0, bev, 0);
    return tint(flat(g), c);
}
function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.25); g.bezierCurveTo(x - s, y + s * 0.8, x, y + s * 1.1, x, y + s * 1.35); g.bezierCurveTo(x, y + s * 1.1, x + s, y + s * 0.8, x + s, y + s * 0.25); g.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3); g.fill(); g.stroke(); };

/** The suitcase. `own` registers a geometry / material / texture for disposal (rt.own). big = business class. */
export function makeCase(own, { big = false } = {}) {
    const K = LOOK, sc = big ? 1.16 : 1, w = K.w, h = K.h, hd = K.d / 2;
    const obj = new THREE.Group(); obj.name = "LuluSuitcase";
    const tiltG = new THREE.Group(); obj.add(tiltG);                 // (leans about the wheels when she pulls it)
    const lieG = new THREE.Group(); lieG.position.y = K.y0; tiltG.add(lieG);    // (lies on its back to open)
    obj.scale.setScalar(sc);
    const shellMat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }));
    // the back half (z < 0): shell + ribs + wheel housings + the wheels' forks
    const back = [half(w, h, hd, K.pink).rotateY(Math.PI)];
    for (const x of [-0.13, 0, 0.13]) back.push(box(0.035, h - 0.16, 0.012, K.rib, x, h / 2, -hd - 0.002));
    back.push(box(w + 0.006, h - 0.1, 0.016, K.dark, 0, h / 2, -0.008));       // the zip, all round
    for (const x of [-1, 1]) for (const z of [-1, 1]) back.push(box(0.07, 0.05, 0.07, K.trim, x * (w / 2 - 0.055), -0.012, z * (hd - 0.035)));
    const body = merged(back, own, shellMat); lieG.add(body);
    // the wheels (their own mesh: they turn)
    const wheels = [];
    const wMat = own(new THREE.MeshStandardMaterial({ color: "#23282D", roughness: 0.6 }));
    const wGeo = own(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 12).rotateZ(Math.PI / 2));
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(wGeo, wMat); m.position.set(x * (w / 2 - 0.055), 0.036 - K.y0, z * (hd - 0.035)); lieG.add(m); wheels.push(m); }
    // the front half = the lid, hinged down the left edge (the spine)
    const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, 0); lieG.add(hinge);
    const front = [half(w, h, hd, K.pink).translate(w / 2, 0, 0)];
    for (const x of [-0.13, 0, 0.13]) front.push(box(0.035, h - 0.16, 0.012, K.rib, x + w / 2, h / 2, hd + 0.002));
    front.push(box(0.11, 0.03, 0.02, K.trim, w / 2, h - 0.085, hd + 0.006));   // the lock
    const lid = merged(front, own, shellMat); hinge.add(lid);
    // her sticker on the lid (a heart + LULU) and the linings inside
    const stTex = own(canvasTex(128, 128, (g, W) => {
        g.clearRect(0, 0, W, W); g.fillStyle = "#fff"; g.strokeStyle = "#2b1b2e"; g.lineWidth = 6; g.lineJoin = "round";
        g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.stroke();
        g.fillStyle = "#FF4F9A"; heart(g, 64, 30, 26);
        g.fillStyle = "#2b1b2e"; g.font = "900 26px Fredoka, Arial"; g.textAlign = "center"; g.fillText("LULU", 64, 104);
    }));
    const sticker = new THREE.Mesh(own(new THREE.PlaneGeometry(0.15, 0.15)), own(new THREE.MeshStandardMaterial({ map: stTex, transparent: true, roughness: 0.6 })));
    sticker.position.set(w / 2 + 0.09, h * 0.34, hd + 0.012); sticker.rotation.z = -0.22; hinge.add(sticker);
    const linMat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
    const inner = (zs, straps) => {
        const p = [tint(flat(new THREE.PlaneGeometry(w - 0.07, h - 0.07)).translate(0, h / 2, 0), K.lining)];
        if (straps) for (const s of [-1, 1]) p.push(tint(flat(new THREE.PlaneGeometry(0.03, h * 0.78)).rotateZ(s * 0.62).translate(0, h / 2, 0.002), K.strap));
        const m = merged(p, own, linMat); m.castShadow = false; m.position.z = zs; return m;
    };
    const linBack = inner(0.004, false); lieG.add(linBack);
    const linLid = inner(-0.004, true); linLid.position.x = w / 2; linLid.rotation.y = Math.PI; hinge.add(linLid);
    linBack.visible = linLid.visible = false;
    // the telescopic handle (slides up out of the back) + the grab handle on top
    const hG = new THREE.Group(); hG.position.set(0, h - 0.02, -hd + 0.035); lieG.add(hG);
    const chrome = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5 }));
    const HL = 0.42;
    const handle = merged([box(0.016, HL, 0.016, K.chrome, -0.085, HL / 2, 0), box(0.016, HL, 0.016, K.chrome, 0.085, HL / 2, 0), box(0.23, 0.04, 0.035, K.trim, 0, HL + 0.012, 0)], own, chrome);
    hG.add(handle);
    const top = merged([box(0.16, 0.022, 0.03, K.trim, 0, h + 0.03, 0.02), box(0.02, 0.03, 0.03, K.trim, -0.07, h + 0.012, 0.02), box(0.02, 0.03, 0.03, K.trim, 0.07, h + 0.012, 0.02)], own, chrome);
    lieG.add(top);
    // the tag on the top handle (business: gold "PRIORITY")
    const tagTex = own(canvasTex(96, 128, (g, W, H) => {
        g.fillStyle = big ? "#FFD54F" : "#FFFFFF"; g.fillRect(0, 0, W, H);
        g.fillStyle = "#1A237E"; g.fillRect(0, 0, W, 40); g.fillStyle = "#FFD54F"; g.font = "900 30px Arial"; g.textAlign = "center"; g.fillText("TKA", W / 2, 31);
        g.fillStyle = "#1A237E"; g.font = "900 34px Arial"; g.fillText("TLV", W / 2, 84);
        g.font = "700 15px Arial"; g.fillText(big ? "PRIORITY" : "ECONOMY", W / 2, 112);
    }));
    const tag = new THREE.Mesh(own(new THREE.PlaneGeometry(0.075, 0.1)), own(new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.7, side: THREE.DoubleSide })));
    tag.position.set(0.11, h - 0.03, hd * 0.3 + 0.02); tag.rotation.set(0.1, 0.5, -0.2); lieG.add(tag);
    // what's inside: a grid of slots on the back half's tray (z up when it lies open)
    const cols = 2, rows = big ? 4 : 2, slots = [], inside = new THREE.Group(); lieG.add(inside);
    const cw = (w - 0.1) / cols, ch = (h - 0.1) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push({ x: -w / 2 + 0.05 + cw * (c + 0.5), y: h - 0.05 - ch * (r + 0.5), s: Math.min(cw, ch) });
    const S = { open: 0, lie: 0, handle: 1, spin: 0 };
    const api = {
        obj, slots, big, sc, state: S, inside,
        /** 0 = pushed in · 1 = pulled out */
        setHandle(k) { S.handle = k; hG.scale.y = 0.06 + 0.94 * k; handle.visible = k > 0.02; },
        /** 0 = upright · 1 = lying on its back (the lid up) */
        setLie(k) { S.lie = k; lieG.rotation.x = -Math.PI / 2 * k; lieG.position.set(0, K.y0 * (1 - k) + (hd + 0.01) * k, (h / 2) * k); },
        /** 0 = shut · 1 = the lid thrown right back */
        setOpen(k) { S.open = k; hinge.rotation.y = -1.95 * k; linBack.visible = linLid.visible = k > 0.03; inside.visible = k > 0.03; tag.visible = k < 0.5; },
        /** Lean it toward the hand that pulls it (radians) — about the back wheels. */
        setTilt(a) { tiltG.rotation.x = a; },
        /** It rolled `m` metres. */
        roll(m) { S.spin += m / 0.036; for (const wh of wheels) wh.rotation.x = S.spin; },
        /** Put these meshes in the slots (each one's own size ≈ 1 unit: scaled to the slot). */
        setItems(meshes) {
            while (inside.children.length) inside.remove(inside.children[0]);
            meshes.slice(0, slots.length).forEach((m, i) => { const s = slots[i]; const g = new THREE.Group(); g.position.set(s.x, s.y - s.s * 0.12, 0.03); g.rotation.x = 0.5; g.scale.setScalar(s.s * 1.05); g.add(m); inside.add(g); });
        },
    };
    api.setHandle(1); api.setLie(0); api.setOpen(0);
    return api;
}

// ── the bag drop: a steel scale, a short rubber belt, the flaps it disappears through, a small screen ──
export function bagDrop(rt, own, { x, z, len = 2.0, ry = 0 }) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.name = "BagDrop";
    const steel = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.35 }));
    const W = 0.66, H = 0.3;
    // (local: the scale at z = 0, the belt runs toward −z, the flaps at −len)
    const parts = [box(W + 0.1, H, 0.74, "#B8C2C9", 0, H / 2, 0), box(W + 0.1, H - 0.02, len, "#A9B4BC", 0, (H - 0.02) / 2, -0.37 - len / 2),
        box(0.05, 0.1, len + 0.74, "#7D8A93", -(W + 0.1) / 2, H + 0.03, -len / 2), box(0.05, 0.1, len + 0.74, "#7D8A93", (W + 0.1) / 2, H + 0.03, -len / 2),
        box(W - 0.06, 0.012, 0.6, "#F2C230", 0, H + 0.004, 0),
        // the housing it rolls into
        box(W + 0.36, 1.25, 0.5, "#8E9BA5", 0, 0.625, -0.37 - len - 0.25), box(W + 0.4, 0.08, 0.56, "#1A237E", 0, 1.29, -0.37 - len - 0.25), box(W + 0.02, 0.62, 0.03, "#20262B", 0, H + 0.33, -0.37 - len + 0.012),
        // the screen's post
        box(0.05, 1.05, 0.05, "#7D8A93", W / 2 + 0.22, 0.525, 0.18)];
    g.add(merged(parts, own, steel));
    // the belt's rubber: a canvas of chevrons that scrolls
    const bt = own(canvasTex(64, 128, (c, w2, h2) => { c.fillStyle = "#22272B"; c.fillRect(0, 0, w2, h2); c.strokeStyle = "#3A4249"; c.lineWidth = 5; for (let y = -10; y < h2 + 20; y += 32) { c.beginPath(); c.moveTo(4, y + 14); c.lineTo(w2 / 2, y); c.lineTo(w2 - 4, y + 14); c.stroke(); } }));
    bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1, len * 2.4);
    const belt = new THREE.Mesh(own(new THREE.PlaneGeometry(W - 0.04, len + 0.1)), own(new THREE.MeshStandardMaterial({ map: bt, roughness: 0.85 })));
    belt.rotation.x = -Math.PI / 2; belt.position.set(0, H - 0.008, -0.37 - len / 2 + 0.04); belt.receiveShadow = true; g.add(belt);
    // the rubber flaps (five strips that swing when a bag goes through)
    const flaps = [], fMat = own(new THREE.MeshStandardMaterial({ color: "#2E353B", roughness: 0.8, side: THREE.DoubleSide })), fGeo = own(new THREE.PlaneGeometry(W / 5 - 0.012, 0.6).translate(0, -0.3, 0));
    for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(fGeo, fMat); f.position.set(-W / 2 + W / 10 + i * W / 5, H + 0.64, -0.37 - len + 0.04); g.add(f); flaps.push(f); }
    // the screen: her bag's slots, drawn (economy 4 · business 8), lit when it's weighed
    const sc = document.createElement("canvas"); sc.width = 256; sc.height = 160;
    const st = own(new THREE.CanvasTexture(sc)); st.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(own(new THREE.PlaneGeometry(0.46, 0.29)), own(new THREE.MeshStandardMaterial({ map: st, emissive: "#ffffff", emissiveMap: st, emissiveIntensity: 0.55, roughness: 0.4 })));
    screen.position.set(W / 2 + 0.22, 1.2, 0.2); screen.rotation.y = -0.5; screen.rotation.x = -0.12; g.add(screen);
    const back = new THREE.Mesh(own(new THREE.BoxGeometry(0.5, 0.33, 0.04)), own(new THREE.MeshStandardMaterial({ color: "#20262B", roughness: 0.5 })));
    back.position.copy(screen.position); back.rotation.copy(screen.rotation); back.translateZ(-0.025); g.add(back);
    /** What the screen says, read in a glance: idle "BAG DROP" · weighed "HOLDS 4" / "3 OF 4" · sent "✓ TO TLV". */
    const show = (n = -1, cap = 0, city = "TLV", sent = false) => {
        const c = sc.getContext("2d"); c.fillStyle = sent ? "#0E2B1C" : "#0E1A2B"; c.fillRect(0, 0, 256, 160);
        c.fillStyle = "#FFD54F"; c.font = "900 30px Arial"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("TKA", 14, 36);
        c.textAlign = "center";
        if (sent) { c.strokeStyle = "#69F0AE"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(34, 96); c.lineTo(62, 124); c.lineTo(104, 70); c.stroke(); c.fillStyle = "#FFFFFF"; c.font = "900 44px Arial"; c.fillText("TO " + city, 176, 112); }
        else if (cap) { c.fillStyle = "#FFFFFF"; c.font = "900 30px Arial"; c.fillText(n > 0 ? "INSIDE" : "HOLDS", 128, 76); c.fillStyle = "#69F0AE"; c.font = "900 62px Arial"; c.fillText(n > 0 ? `${n} OF ${cap}` : `${cap} THINGS`, 128, 138); }
        else { c.fillStyle = "#FFFFFF"; c.font = "900 40px Arial"; c.fillText("BAG DROP", 128, 104); }
        st.needsUpdate = true;
    };
    show();
    rt.add(g);
    g.updateMatrixWorld(true);
    const world = (lx, ly, lz) => g.localToWorld(new THREE.Vector3(lx, ly, lz));
    return {
        obj: g, top: H, scale: world(0, H, 0), end: world(0, H, -0.37 - len - 0.2), ry, show,
        /** Scroll the belt by `m` metres. */
        run(m) { bt.offset.y += m * 2.4 / 1; },
        /** Swing the flaps: k 0…1…0 */
        flap(k) { flaps.forEach((f, i) => { f.rotation.x = -k * (0.9 + 0.25 * Math.sin(i * 2.1)); }); },
    };
}

// ── Ben Gurion's carousel: a stadium of rubber plates going round an island with TKA's flight on it, bags riding it ──
export function carousel(rt, own, { x, z, len = 1.7, r = 0.62, bags = 6 }) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.name = "Carousel";
    const stadium = (L, R) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -R); s.lineTo(L / 2, -R); s.absarc(L / 2, 0, R, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L / 2, R); s.absarc(-L / 2, 0, R, Math.PI / 2, Math.PI * 1.5, false); return s; };
    const ext = (shape, h, y, c) => tint(flat(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 })).rotateX(-Math.PI / 2).translate(0, y, 0), c);
    const BW = 0.5, R0 = r + BW / 2, R1 = r - BW / 2, Y = 0.42;
    const ring = stadium(len, R0); ring.holes.push(stadium(len, R1));
    const steel = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 }));
    g.add(merged([ext(stadium(len, R0 + 0.05), Y - 0.03, 0, "#AEB9C1"), ext(stadium(len, R0 + 0.07), 0.05, 0, "#F2C230"), ext(stadium(len, R1 - 0.0), 0.36, Y - 0.02, "#C9D1D7"), ext(stadium(len, R1 - 0.05), 0.03, Y + 0.34, "#1A237E")], own, steel));
    const plates = own(canvasTex(128, 128, (c, w2) => { c.fillStyle = "#262B30"; c.fillRect(0, 0, w2, w2); c.strokeStyle = "#3B434A"; c.lineWidth = 4; for (let i = 0; i < w2; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 10, w2); c.stroke(); } }));
    plates.wrapS = plates.wrapT = THREE.RepeatWrapping; plates.repeat.set(3, 3);
    const beltGeo = own(flat(new THREE.ShapeGeometry(ring, 10)).rotateX(-Math.PI / 2).translate(0, Y, 0));
    const belt = new THREE.Mesh(beltGeo, own(new THREE.MeshStandardMaterial({ map: plates, roughness: 0.85 }))); belt.receiveShadow = true; g.add(belt);
    // the flight on a plate across the island's near end, both faces (drawn: a plane, TKA 18, NEW YORK)
    const tex = own(canvasTex(256, 128, (c, w2, h2) => {
        c.fillStyle = "#101820"; c.fillRect(0, 0, w2, h2);
        c.save(); c.translate(8, 4); c.scale(0.44, 0.44);
        c.fillStyle = "#FFD54F"; c.beginPath(); c.moveTo(34, 64); c.lineTo(92, 50); c.lineTo(116, 20); c.lineTo(128, 20); c.lineTo(118, 52); c.lineTo(150, 56); c.lineTo(160, 44); c.lineTo(168, 44); c.lineTo(164, 64); c.lineTo(168, 84); c.lineTo(160, 84); c.lineTo(150, 72); c.lineTo(118, 76); c.lineTo(128, 108); c.lineTo(116, 108); c.lineTo(92, 78); c.closePath(); c.fill(); c.restore();
        c.font = "900 46px Arial"; c.textBaseline = "middle"; c.fillStyle = "#FFFFFF"; c.fillText("TKA 18", 88, 36); c.fillStyle = "#FFD54F"; c.font = "900 38px Arial"; c.textAlign = "center"; c.fillText("NEW YORK", w2 / 2, 94);
    }));
    const sm = own(new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.45, roughness: 0.5 })), sg = own(new THREE.PlaneGeometry(0.92, 0.46));
    for (const s of [1, -1]) { const m = new THREE.Mesh(sg, sm); m.position.set(-len / 2 + 0.1 - s * 0.022, Y + 0.34 + 0.5, 0); m.rotation.y = -s * Math.PI / 2; g.add(m); }
    const post = new THREE.Mesh(own(new THREE.BoxGeometry(0.04, 0.54, 1.0)), own(new THREE.MeshStandardMaterial({ color: "#20262B" }))); post.position.set(-len / 2 + 0.1, Y + 0.84, 0); g.add(post);
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(own(new THREE.BoxGeometry(0.04, 0.3, 0.04)), post.material); leg.position.set(-len / 2 + 0.1, Y + 0.48, s * 0.3); g.add(leg); }
    // other people's bags: one instanced mesh (a rounded slab lying on the plates), a colour each
    const N = bags, COLS = ["#1E88E5", "#263238", "#8E24AA", "#B08D57", "#2E7D32", "#E53935", "#546E7A", "#F9A825"];
    const bg = own(new THREE.ExtrudeGeometry(roundRect(0.36, 0.5, 0.06), { depth: 0.17, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, 0.02, 0.25));
    const inst = new THREE.InstancedMesh(bg, own(new THREE.MeshStandardMaterial({ roughness: 0.5 })), N); inst.castShadow = true;
    const col = new THREE.Color(); for (let i = 0; i < N; i++) inst.setColorAt(i, col.set(COLS[i % COLS.length]));
    g.add(inst);
    rt.add(g);
    const P = 2 * len + 2 * Math.PI * r;
    /** The point `s` metres round the belt (local) → { x, y, z, ry } in the room. */
    const at = s => {
        s = ((s % P) + P) % P;
        let lx, lz, ry;
        if (s < len) { lx = -len / 2 + s; lz = r; ry = Math.PI / 2; }
        else if (s < len + Math.PI * r) { const a = (s - len) / r; lx = len / 2 + Math.sin(a) * r; lz = Math.cos(a) * r; ry = Math.PI / 2 + a; }
        else if (s < 2 * len + Math.PI * r) { lx = len / 2 - (s - len - Math.PI * r); lz = -r; ry = -Math.PI / 2; }
        else { const a = (s - 2 * len - Math.PI * r) / r; lx = -len / 2 - Math.sin(a) * r; lz = -Math.cos(a) * r; ry = -Math.PI / 2 + a; }
        return { x: x + lx, y: Y, z: z + lz, ry };
    };
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
    const OFF = [0.0, 0.17, 0.3, 0.48, 0.63, 0.8, 0.9, 0.4];
    return {
        obj: g, P, at, Y, speed: 0.42,
        /** Move the belt's bags to time t (s). */
        tick(t) {
            for (let i = 0; i < N; i++) {
                const p = at(t * this.speed + OFF[i] * P);
                E.set(0, p.ry + (i % 2 ? 0.3 : -0.2), 0); Q.setFromEuler(E); V.set(p.x - x, p.y, p.z - z);
                M.compose(V, Q, ONE.setScalar(0.85 + (i % 3) * 0.12)); inst.setMatrixAt(i, M);
            }
            inst.instanceMatrix.needsUpdate = true;
        },
    };
}
