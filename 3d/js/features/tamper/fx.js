// features/tamper/fx.js — what a flag LOOKS like (built when a flag goes live near her, gone when it ends): the dark
// block's shade + the porch flashlights' beams, the flood's water sheet + jet + spray (or the winter ice + a frozen jet),
// the open box / cabinet door, the lens smear, the hold ring, the ZAP's sparks + frizzy hair. Cheap: shared geometries
// + materials (made once), no per-frame allocations, nothing always-on.
import * as THREE from "three";

let G = null;
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
/** The shared pieces (made on first use). */
export function shared() {
    if (G) return G;
    const glow = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const beamTex = canvasTex(8, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.3, "rgba(255,255,255,0.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const ripple = canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = "#9fd3f2"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2;
        for (let i = 0; i < 22; i++) { const x = (i * 37) % w, y = (i * 53) % h, r = 6 + (i % 5) * 4; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); g.stroke(); }
    });
    ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping; ripple.repeat.set(3, 3);
    // a soft edge for the water / the ice / the dark shade (an alpha map: white middle → black rim)
    const soft = canvasTex(64, 64, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "#fff"); gr.addColorStop(0.62, "#fff"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    soft.colorSpace = THREE.NoColorSpace;
    const ice = canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = "#e3f4fb"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 1.5;
        for (let i = 0; i < 16; i++) { g.beginPath(); const x = (i * 41) % w, y = (i * 29) % h; g.moveTo(x, y); g.lineTo(x + 18 - (i % 3) * 12, y + 10 + (i % 4) * 6); g.lineTo(x + 30, y - 4); g.stroke(); }
    });
    ice.wrapS = ice.wrapT = THREE.RepeatWrapping; ice.repeat.set(2, 2);
    // a beam: a cone with its tip at the origin, pointing down −y (a flashlight hung off an arm)
    const beamGeo = new THREE.ConeGeometry(1.05, 6.5, 16, 1, true);
    beamGeo.translate(0, -3.25, 0); beamGeo.rotateX(Math.PI);          // (apex up at y 0 → flipped: apex at 0, wide end at −6.5)
    beamGeo.translate(0, 0, 0);
    G = {
        glow, beamTex, ripple, ice,
        beamGeo,
        beamMat: new THREE.MeshBasicMaterial({ color: "#fff3c4", map: beamTex, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
        poolMat: new THREE.MeshBasicMaterial({ color: "#fff1b8", map: glow, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }),
        torchGeo: new THREE.CylinderGeometry(0.035, 0.045, 0.22, 8),
        torchMat: new THREE.MeshStandardMaterial({ color: "#263238", roughness: 0.5 }),
        disc: (() => { const g = new THREE.CircleGeometry(1, 40); g.rotateX(-Math.PI / 2); return g; })(),
        shadeMat: new THREE.MeshBasicMaterial({ color: "#05070c", alphaMap: soft, transparent: true, opacity: 0.4, depthWrite: false }),
        waterMat: new THREE.MeshStandardMaterial({ color: "#8fcdf2", map: ripple, alphaMap: soft, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
        iceMat: new THREE.MeshStandardMaterial({ color: "#eaf7ff", map: ice, alphaMap: soft, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
        dropMat: new THREE.PointsMaterial({ color: "#eef9ff", map: glow, size: 0.6, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true }),
        jetMat: new THREE.MeshStandardMaterial({ color: "#d6f0ff", roughness: 0.1, transparent: true, opacity: 0.78, depthWrite: false, emissive: "#7fb8d8", emissiveIntensity: 0.25 }),
        frozenMat: new THREE.MeshStandardMaterial({ color: "#dff3ff", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85, emissive: "#9fd6f5", emissiveIntensity: 0.25 }),
        doorGeo: new THREE.BoxGeometry(0.5, 0.66, 0.02),
        doorMat: new THREE.MeshStandardMaterial({ color: "#8C959C", roughness: 0.6 }),
        cabDoorMat: new THREE.MeshStandardMaterial({ color: "#587665", roughness: 0.6 }),
        guts: new THREE.MeshStandardMaterial({ color: "#20262b", roughness: 0.8, emissive: "#ff5252", emissiveIntensity: 0 }),
        smearMat: new THREE.MeshStandardMaterial({ color: "#F48FB1", roughness: 0.4, transparent: true, opacity: 0.95, emissive: "#F48FB1", emissiveIntensity: 0.15 }),
        sparkMat: new THREE.PointsMaterial({ color: "#FFF176", map: glow, size: 0.3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
        frizzMat: new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.9 }),
    };
    return G;
}

/** A flashlight in a neighbour's hand: the torch + its beam (parented to the arm: the beam follows the point). */
export function torch(arm) {
    const S = shared(), g = new THREE.Group();
    const t = new THREE.Mesh(S.torchGeo, S.torchMat); t.position.y = -0.47; g.add(t);
    const b = new THREE.Mesh(S.beamGeo, S.beamMat); b.position.y = -0.55; b.renderOrder = 3; g.add(b);
    arm.add(g);
    return g;
}
/** A soft pool of light on the ground where a beam lands (world). */
export function pool() { const S = shared(); const m = new THREE.Mesh(S.disc, S.poolMat); m.scale.set(1.6, 1, 1.6); m.renderOrder = 2; return m; }

/** The flood (a water sheet + a jet + drops) or the winter ice (a sheet + a frozen jet). Local frame of the town root. */
export function flood(site, frozen) {
    const S = shared(), g = new THREE.Group();
    const sheet = new THREE.Mesh(S.disc, frozen ? S.iceMat : S.waterMat);
    sheet.position.set(site.fx, 0.05, site.fz); sheet.scale.set(Math.abs(site.jx) > 0.5 ? 8 : 11, 1, Math.abs(site.jx) > 0.5 ? 11 : 8); sheet.renderOrder = 1;
    g.add(sheet); g.userData.sheet = sheet;
    // the jet: an arc from the nozzle into the street
    const nx = site.lx + site.jx * 0.3, nz = site.lz + site.jz * 0.3;
    const pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(nx + site.jx * u * 5.5, 0.42 + Math.sin(u * Math.PI) * 2.1 - u * 0.4, nz + site.jz * u * 5.5)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, frozen ? 0.17 : 0.15, 8, false), frozen ? S.frozenMat : S.jetMat);
    g.add(tube); g.userData.tube = tube;
    if (frozen) {
        // icicles under the frozen arc
        for (let i = 3; i <= 10; i += 1) { const p = curve.getPoint(i / 12); const ic = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3 + (i % 3) * 0.15, 5), S.frozenMat); ic.rotation.x = Math.PI; ic.position.set(p.x, p.y - 0.2, p.z); g.add(ic); }
    } else {
        const N = 240, pos = new Float32Array(N * 3), seed = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) { seed[i * 3] = Math.random(); seed[i * 3 + 1] = (Math.random() - 0.5) * 2; seed[i * 3 + 2] = (Math.random() - 0.5) * 2; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const pts2 = new THREE.Points(geo, S.dropMat); pts2.frustumCulled = false;
        g.add(pts2);
        g.userData.drops = { pts: pts2, pos, seed, nx, nz, jx: site.jx, jz: site.jz };
    }
    return g;
}
/** Per frame: the spray moves, the water ripples. */
export function floodTick(g, t) {
    const d = g.userData.drops, sh = g.userData.sheet;
    if (sh && sh.material.map) { sh.material.map.offset.x = (t * 0.05) % 1; sh.material.map.offset.y = (t * 0.03) % 1; }
    if (!d) return;
    const N = d.pos.length / 3;
    for (let i = 0; i < N; i++) {
        const u = (d.seed[i * 3] + t * 0.9) % 1, sp = 0.25 + u * 0.9;
        d.pos[i * 3] = d.nx + d.jx * u * 6 + d.seed[i * 3 + 1] * sp * (d.jz !== 0 ? 1 : 0.35) + d.seed[i * 3 + 2] * 0.2;
        d.pos[i * 3 + 1] = Math.max(0.06, 0.42 + Math.sin(u * Math.PI) * 2.2 - u * 0.6 + d.seed[i * 3 + 2] * sp * 0.3);
        d.pos[i * 3 + 2] = d.nz + d.jz * u * 6 + d.seed[i * 3 + 1] * sp * (d.jx !== 0 ? 1 : 0.35);
    }
    d.pts.geometry.attributes.position.needsUpdate = true;
}
/** Drop a group built here (its own geometries; the shared ones stay). */
export function dropGroup(g) {
    if (!g) return;
    if (g.parent) g.parent.remove(g);
    const S = G;
    g.traverse(o => { if ((o.isMesh || o.isPoints) && o.geometry && S && o.geometry !== S.disc && o.geometry !== S.beamGeo && o.geometry !== S.torchGeo && o.geometry !== S.doorGeo) o.geometry.dispose(); });
}

/** The dark block's shade: a big soft dark disc on the ground (the street reads DARK, not just "no lamps"). */
export function shade(r) { const S = shared(); const m = new THREE.Mesh(S.disc, S.shadeMat); m.scale.set(r, 1, r); m.position.y = 0.045; m.renderOrder = 1; return m; }

/** An open door (a box's / a cabinet's) hanging off its hinge — the sign other players see too. */
export function openDoor(site) {
    const S = shared(), g = new THREE.Group();
    g.position.set(site.lx, 0, site.lz); g.rotation.y = site.yaw;
    if (site.kind === "box") {
        const inside = new THREE.Mesh(S.doorGeo, S.guts); inside.position.set(0, 1.35, 0.15); g.add(inside);
        const hinge = new THREE.Group(); hinge.position.set(-0.25, 1.35, 0.17); g.add(hinge);
        const d = new THREE.Mesh(S.doorGeo, S.doorMat); d.position.x = 0.25; hinge.add(d); hinge.rotation.y = -1.9;
        g.userData.hinge = hinge;
    } else if (site.kind === "cabinet") {
        const inside = new THREE.Mesh(S.doorGeo, S.guts); inside.scale.set(1.6, 1.6, 1); inside.position.set(0, 0.68, 0.25); g.add(inside);
        const hinge = new THREE.Group(); hinge.position.set(-0.4, 0.68, 0.27); g.add(hinge);
        const d = new THREE.Mesh(S.doorGeo, S.cabDoorMat); d.scale.set(0.8, 1.66, 1); d.position.x = 0.2; hinge.add(d); hinge.rotation.y = -1.7;
        g.userData.hinge = hinge;
    }
    return g;
}
/** The pink smear on a camera's lens (a child of the camera's pole group, in its frame: the lens is at y 4.0, z 0.56). */
export function smear() {
    const S = shared(), g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), S.smearMat); a.position.set(0, 4.0, 0.59); g.add(a);
    for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.12 + i * 0.05), S.smearMat); d.position.set(-0.07 + i * 0.07, 3.86 - i * 0.03, 0.592); g.add(d); }
    return g;
}

/** Sparks (the ZAP): a short burst of points. → { obj, tick(dt) → alive } */
export function sparks(x, y, z) {
    const S = shared(), N = 40, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = (Math.random() - 0.5) * 5; vel[i * 3 + 1] = Math.random() * 4 + 1; vel[i * 3 + 2] = (Math.random() - 0.5) * 5; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const obj = new THREE.Points(geo, S.sparkMat); obj.frustumCulled = false;
    let t = 0;
    return { obj, tick(dt) {
        t += dt;
        for (let i = 0; i < N; i++) { vel[i * 3 + 1] -= 9 * dt; pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] = Math.max(0.03, pos[i * 3 + 1] + vel[i * 3 + 1] * dt); pos[i * 3 + 2] += vel[i * 3 + 2] * dt; }
        geo.attributes.position.needsUpdate = true;
        return t < 0.9;
    } };
}
/** Frizzy hair after a ZAP: little tufts sticking out all round her head (a child of her model). */
export function frizz() {
    const S = shared(), g = new THREE.Group(), geo = new THREE.ConeGeometry(0.05, 0.22, 5);
    for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, up = 0.35 + (i % 3) * 0.25;
        const m = new THREE.Mesh(geo, S.frizzMat);
        m.position.set(Math.sin(a) * 0.14, 1.52 + up * 0.12, Math.cos(a) * 0.14);
        m.rotation.set(Math.cos(a) * (1.2 - up), 0, -Math.sin(a) * (1.2 - up));
        g.add(m);
    }
    g.userData.ownGeo = geo;
    return g;
}

/** The HOLD ring over the thing (a sprite; redrawn only when the fill moves on). */
export function ring() {
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    sp.scale.set(0.75, 0.75, 1); sp.renderOrder = 10;
    let last = -1;
    sp.userData.set = k => {
        const q = Math.round(k * 40);
        if (q === last) return;
        last = q;
        const g = c.getContext("2d");
        g.clearRect(0, 0, 96, 96);
        g.lineWidth = 12; g.lineCap = "round";
        g.strokeStyle = "rgba(20,24,32,0.55)"; g.beginPath(); g.arc(48, 48, 34, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "#FFD54F"; g.beginPath(); g.arc(48, 48, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, k)); g.stroke();
        g.fillStyle = k >= 1 ? "#FFD54F" : "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(48, 48, 10 + 8 * k, 0, Math.PI * 2); g.fill();
        tex.needsUpdate = true;
    };
    sp.userData.drop = () => { tex.dispose(); sp.material.dispose(); if (sp.parent) sp.parent.remove(sp); };
    sp.userData.set(0);
    return sp;
}
