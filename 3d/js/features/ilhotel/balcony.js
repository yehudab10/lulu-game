// features/ilhotel/balcony.js — 🌅 the balcony itself (ci/polish-away, step 16). "Step out on the balcony" was the lens at the glass: a picture
// of the sea with nobody in it. Now there's a floor, a glass rail with her towel on it, a chair, a cold lemonade, and Lulu at the rail.
import * as THREE from "three";

/** Build it outside the glass (zGlass), centred on x: 3 m deep. → { stand: {x, z}, lens(aspect) → { pos, at, fov } } */
export function buildBalcony(rt, x, zGlass) {
    const own = o => (rt.own ? rt.own(o) : o), g = new THREE.Group(), D = 3.0, W = 5.2, R = zGlass - D; g.name = "ILBalcony"; g.userData.view = "balcony";
    const M = {}, mat = c => M[c] || (M[c] = own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })));
    const box = (w, h, d, bx, by, bz, m) => { const o = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), typeof m === "string" ? mat(m) : m); o.position.set(bx, by, bz); g.add(o); return o; };
    // (the floor is unlit, its shade set by the hour: the room's floor shading is a picture of the room and turns anything outside it black)
    const fm = own(new THREE.MeshBasicMaterial({ color: "#D2C8B4" }));
    box(W, 0.16, D, x, -0.08, zGlass - D / 2, fm);
    for (let i = 1; i < 6; i++) box(W, 0.004, 0.02, x, 0.003, zGlass - D * i / 6, "#C2B7A3");
    const glass = own(new THREE.MeshStandardMaterial({ color: "#BFE3F0", transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false }));
    box(W, 0.92, 0.03, x, 0.5, R + 0.05, glass);
    box(W, 0.06, 0.1, x, 1.0, R + 0.05, "#FFFFFF");
    // (open at both ends: the rail goes round, no walls to stand between her and the sea)
    for (const s of [-1, 1]) { box(0.03, 0.92, D, x + s * W / 2, 0.5, zGlass - D / 2, glass); box(0.1, 0.06, D, x + s * W / 2, 1.0, zGlass - D / 2, "#FFFFFF"); }
    for (let i = 0; i <= 4; i++) box(0.05, 1.0, 0.05, x - W / 2 + 0.1 + i * (W - 0.2) / 4, 0.5, R + 0.05, "#CFD8DC");
    // her towel over the rail (stripes), front and back
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(0.12, s < 0 ? 0.62 : 0.5, 0.02, x + 1.15 + i * 0.12, 1.03 - (s < 0 ? 0.31 : 0.25), R + 0.05 + s * 0.065, i % 2 ? "#FFFFFF" : "#FF8A65");
    // a low chair + a round table with a lemonade (a slice, a straw)
    const cx = x + 1.65, cz = zGlass - 1.0;
    box(0.7, 0.08, 0.7, cx, 0.36, cz, "#29B6F6"); const b = box(0.7, 0.75, 0.07, cx, 0.7, cz + 0.36, "#29B6F6"); b.rotation.x = 0.25;
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.36, 0.05, cx + a * 0.3, 0.18, cz + c * 0.3, "#FFFFFF");
    const cyl = (r0, r1, h, bx, by, bz, m) => { const o = new THREE.Mesh(own(new THREE.CylinderGeometry(r0, r1, h, 16)), typeof m === "string" ? mat(m) : m); o.position.set(bx, by, bz); g.add(o); return o; };
    const tx = x + 0.95, tz = zGlass - 1.45;
    cyl(0.3, 0.3, 0.04, tx, 0.62, tz, "#FFFFFF"); cyl(0.03, 0.03, 0.6, tx, 0.31, tz, "#CFD8DC"); cyl(0.16, 0.18, 0.03, tx, 0.015, tz, "#CFD8DC");
    cyl(0.055, 0.045, 0.17, tx, 0.725, tz, "#FFE36E"); cyl(0.045, 0.045, 0.012, tx + 0.05, 0.815, tz, "#FBC02D").rotation.z = 1.2; cyl(0.007, 0.007, 0.24, tx - 0.02, 0.8, tz, "#EC407A").rotation.z = 0.25;
    rt.add(g);
    return {
        group: g, shade(phase) { fm.color.set(phase === "night" ? "#4A4B5E" : phase === "dusk" ? "#C99B80" : "#D2C8B4"); }, stand: { x: x - 0.03, z: R + 0.45 },
        lens(aspect) {
                const up = aspect < 1, bx = x, bz = R;      // (high enough to have the beach far below in it, and the horizon over her head)
            return up ? { pos: [bx - 1.0, 2.3, bz + 2.6], at: [bx - 0.15, 0.4, bz - 1.2], fov: 62 } : { pos: [bx - 1.1, 1.95, bz + 1.75], at: [bx - 0.35, 0.68, bz - 1.9], fov: 52 };
        },
    };
}
