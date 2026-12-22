// features/works/site.js — a building site: the painted hoarding with peepholes, the hole and its heap, a digger, the site hut,
// then scaffolding, a crane with something on its hook and a crew who mostly hold cups. What's going up inside is the
// real thing, drawn from the ground up (ride.js › rise). No state: update(dt, t, pct) says how far along it is.
import * as THREE from "three";
import { Bag, TAU, words, board } from "./parts.js";

const { sin, cos, PI } = Math;
/** w × d (the lot), tall: what's being built. name: painted on the hoarding. → { group, update(dt, t, pct, on), men } */
export function buildSite({ name, tall, pal, hw = 14.6, zf = 12.6, zb = -15.6, cz = -2, spawn, permit = true, matte = x => x }) {
    const group = new THREE.Group(); group.name = "works_site"; const k = new Bag(), mz = (zf + zb) / 2, A = pal[0], B = "#F3E3C3";
    // the hoarding: painted sheets, a gap with a chain on the right, peepholes at three heights
    const sheet = (x, z, ry, i) => k.sub(b => { b.box(1.98, 2.1, 0.08, i % 2 ? A : B, 0, 1.1, 0); b.box(2.0, 0.1, 0.13, pal[2], 0, 2.16, 0); if (i % 3 === 0) { b.cyl(0.17, 0.17, 0.1, "#2B1B2E", 0.3, 0.85 + (i % 4) * 0.25, 0, { rx: PI / 2 }, 12); b.torus(0.18, 0.03, "#FFFFFF", 0.3, 0.85 + (i % 4) * 0.25, 0.05, {}, TAU, 12); } }, x, 0, z, { ry });
    let n = 0; for (let x = -hw + 1; x < hw; x += 2) if (Math.abs(x - 9.4) > 1.9) sheet(x, zf, 0, n++); for (let z = zf - 1; z > zb; z -= 2) { sheet(-hw, z, PI / 2, n++); sheet(hw, z, PI / 2, n++); } for (let x = -hw + 1; x < hw; x += 2) sheet(x, zb, 0, n++);
    for (let i = 0; i < 9; i++) k.torus(0.1, 0.03, "#90A4AE", 7.6 + i * 0.42, 1.0 - sin(i / 8 * PI) * 0.35, zf, { rx: i % 2 ? PI / 2 : 0 }, TAU, 8);
    // the hut, a cement mixer, planks, cones, a barrow
    k.box(3.6, 2.3, 2.2, "#F2C230", -11.6, 1.3, zf - 2.6); k.box(3.8, 0.14, 2.4, "#37474F", -11.6, 2.5, zf - 2.6); k.box(0.8, 1.6, 0.06, "#37474F", -12.4, 1.0, zf - 1.48); k.box(1.1, 0.7, 0.06, "#B3E5FC", -10.9, 1.5, zf - 1.48); for (let i = 0; i < 7; i++) k.box(3.4, 0.12, 0.4, i % 2 ? "#E0B97A" : "#C99B68", 10.6 + (i % 3) * 0.08, 0.1 + i * 0.13, zf - 6 - (i % 2) * 0.2, { ry: 0.1 });
    for (const x of [7.2, 11.6]) { k.cone(0.24, 0.65, "#FF7043", x, 0.4, zf + 0.8, {}, 10); k.box(0.52, 0.07, 0.52, "#FF7043", x, 0.05, zf + 0.8); k.cyl(0.13, 0.165, 0.14, "#FFFFFF", x, 0.42, zf + 0.8, {}, 10); }
    group.add(matte(k.build("works_hoarding", { shadow: true })));
    const nm = board(9.4, 1.7, 768, (g, w, h) => { g.fillStyle = "#FFF8E7"; g.fillRect(0, 0, w, h); g.strokeStyle = pal[0]; g.lineWidth = 10; g.strokeRect(9, 9, w - 18, h - 18); words(g, name, w / 2, h * 0.38, h * 0.4, pal[0], w * 0.9); words(g, permit ? "OPENING SOON. THIS TIME WE MEAN IT." : "NOTHING IS HAPPENING HERE", w / 2, h * 0.75, h * 0.18, "#2B1B2E", w * 0.88); }); nm.position.set(-3.6, 3.15, zf + 0.12); group.add(nm);
    const pb = new Bag(); for (const x of [-7.8, 0.6]) pb.box(0.16, 4.0, 0.16, "#5D4037", x, 2.0, zf); pb.box(9.6, 1.9, 0.1, "#5D4037", -3.6, 3.15, zf + 0.04);
    // the hole: dark earth, a heap, two pipes, puddle
    const h = new Bag(); h.cyl(8.4, 8.8, 0.06, "#8D6E4F", 0, 0.05, cz, {}, 26); h.cyl(6.2, 6.4, 0.05, "#5D4330", 0, 0.1, cz, {}, 22); h.cyl(4.2, 4.2, 0.04, "#3E2C1F", 0, 0.14, cz, {}, 18); h.cone(2.7, 2.0, "#8D6E4F", 9.4, 0.9, cz - 5.2, {}, 12); h.cone(1.8, 1.4, "#7A5C40", 11.4, 0.65, cz - 3.4, {}, 10); h.cyl(1.0, 1.1, 0.03, "#7FB6D6", -3.6, 0.13, cz + 3.4, { sx: 1.5 }, 14); h.cyl(0.4, 0.4, 3.4, "#90A4AE", -8.6, 0.42, cz - 4, { rz: PI / 2, ry: 0.4 }, 12); h.cyl(0.4, 0.4, 3.4, "#90A4AE", -8.4, 0.42, cz - 5.1, { rz: PI / 2, ry: 0.4 }, 12);
    const hole = matte(pb.build("works_board")); group.add(hole); const pit = matte(h.build("works_pit")); group.add(pit);
    // the digger: a body that turns, an arm that dips
    const d = new Bag(); for (const z of [-0.95, 0.95]) { d.box(3.2, 0.7, 0.6, "#37474F", 0, 0.4, z); for (let i = 0; i < 4; i++) d.cyl(0.26, 0.26, 0.66, "#90A4AE", -1.1 + i * 0.74, 0.4, z, { rx: PI / 2 }, 10); }
    const base = matte(d.build("works_digger")); base.position.set(5.6, 0.08, cz + 3.2); base.rotation.y = 0.5; const u = new Bag(); u.box(2.4, 0.9, 2.0, "#F2A33A", -0.4, 0.65, 0); u.box(1.1, 1.3, 1.0, "#F2C230", 0.35, 1.6, -0.45); u.box(0.9, 0.7, 0.06, "#B3E5FC", 0.38, 1.75, 0.08); u.box(0.06, 0.7, 0.8, "#B3E5FC", 0.92, 1.75, -0.45); u.box(0.8, 0.8, 1.9, "#37474F", -1.5, 0.75, 0);
    const top = matte(u.build("works_cab")); top.position.y = 0.72; base.add(top); const a1 = new Bag(); a1.beam([0, 0, 0], [2.4, 1.6, 0], 0.34, "#F2A33A"); const arm = matte(a1.build("works_arm")); arm.position.set(0.8, 0.9, 0.5); top.add(arm); const a2 = new Bag(); a2.beam([0, 0, 0], [1.1, -2.1, 0], 0.26, "#E08E2B"); a2.box(0.8, 0.7, 0.9, "#546E7A", 0.95, -2.35, 0); for (let i = 0; i < 3; i++) a2.cone(0.09, 0.3, "#CFD8DC", 1.2, -2.8, -0.3 + i * 0.3, { rx: PI }, 5); const fore = matte(a2.build("works_bucket")); fore.position.set(2.4, 1.6, 0); arm.add(fore); group.add(base);
    // the scaffold: a cage of pipes with plank floors round what's going up
    const f = new Bag(), sh = Math.min(tall, 13), sx = 8.6, sz = 6.6, lv = Math.max(2, Math.floor(sh / 2.4)); for (const x of [-sx, -sx / 3, sx / 3, sx]) for (const z of [-sz, sz]) f.box(0.1, sh, 0.1, "#B0BEC5", x, sh / 2, cz + z); for (const z of [0]) for (const x of [-sx, sx]) f.box(0.1, sh, 0.1, "#B0BEC5", x, sh / 2, cz + z);
    for (let i = 1; i <= lv; i++) { const y = i * sh / lv; for (const z of [-sz, sz]) { f.box(sx * 2, 0.08, 0.08, "#B0BEC5", 0, y, cz + z); f.box(sx * 2, 0.07, 0.8, i % 2 ? "#D9AE7B" : "#C99B68", 0, y - 0.1, cz + z + Math.sign(z) * 0.4); f.beam([-sx / 3 * (i % 2 ? 1 : 3), y - sh / lv, cz + z], [sx / 3 * (i % 2 ? 3 : -1), y, cz + z], 0.06, "#90A4AE"); } for (const x of [-sx, sx]) f.box(0.08, 0.08, sz * 2, "#B0BEC5", x, y, cz); } for (let i = 0; i < 3; i++) f.box(2.6, 1.7, 0.04, ["#81D4FA", "#A5D6A7", "#FFCC80"][i], -5.6 + i * 5.4, Math.min(sh - 1, 2.2 + (i % 2) * 2.4), cz + sz + 0.85);
    const cage = matte(f.rising().build("works_scaffold")); group.add(cage);
    // the crane: a mast at the back, a jib that swings, a hook with a bathtub's worth of something
    const c = new Bag(), ch = Math.min(26, Math.max(11, tall + 4)); for (let y = 0; y < ch; y += 1.3) for (let q = 0; q < 4; q++) { const s = [[-1, -1], [1, -1], [1, 1], [-1, 1]], [x0, z0] = s[q], [x1, z1] = s[(q + 1) % 4]; c.beam([x0 * 0.45, y, z0 * 0.45], [x1 * 0.45, Math.min(ch, y + 1.3), z1 * 0.45], 0.08, "#F2C230"); } for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) c.box(0.13, ch, 0.13, "#F2C230", x, ch / 2, z); c.box(2.6, 0.5, 2.6, "#90A4AE", 0, 0.25, 0);
    const crane = new THREE.Group(); crane.add(matte(c.build("works_crane"))); crane.position.set(-11.6, 0, zb + 3.2); const j = new Bag(); j.box(15, 0.16, 0.16, "#F2C230", 5, 0, 0.35); j.box(15, 0.16, 0.16, "#F2C230", 5, 0, -0.35); j.box(15, 0.16, 0.16, "#F2C230", 5, 0.9, 0); for (let i = 0; i < 15; i++) j.beam([-2.4 + i, 0, i % 2 ? 0.35 : -0.35], [-1.9 + i, 0.9, 0], 0.07, "#F2C230"); j.box(1.4, 1.1, 1.2, "#546E7A", -2.2, -0.5, 0); j.box(1.0, 1.1, 1.0, "#F2A33A", 0.2, -0.6, 0.9); j.box(0.8, 0.5, 0.05, "#B3E5FC", 0.2, -0.5, 1.42);
    const jib = matte(j.build("works_jib")); jib.position.y = ch + 0.2; crane.add(jib); const hk = new Bag(); hk.box(0.05, 1, 0.05, "#37474F", 0, 0.5, 0); const rope = matte(hk.build("works_rope")); jib.add(rope); const ld = new Bag(); ld.box(2.2, 0.2, 1.2, pal[1], 0, 0, 0); ld.box(2.2, 0.2, 0.2, pal[0], 0, 0.22, 0.5); ld.box(2.2, 0.2, 0.2, pal[0], 0, 0.22, -0.5); ld.beam([-1, 0.2, 0], [0, 1.1, 0], 0.04, "#37474F"); ld.beam([1, 0.2, 0], [0, 1.1, 0], 0.04, "#37474F"); const load = matte(ld.build("works_load")); jib.add(load); group.add(crane);
    // the crew
    const hat = new Bag(); hat.ball(0.19, "#FDD835", 0, 0, 0, { sy: 0.75 }, 10); hat.cyl(0.25, 0.25, 0.03, "#FDD835", 0, -0.02, 0.03, {}, 12);
    const men = spawn ? [[3.2, cz + 5.4, 2.6], [-2.6, cz + 6.2, 0.3], [-10.2, zf - 0.9 - 0.9, 0.2]].map(([x, z, ry], i) => { const p = spawn(["#EF6C00", "#FBC02D", "#EF6C00"][i]); p.obj.position.set(x, 0.05, z); p.obj.rotation.y = ry; group.add(p.obj); return Object.assign(p, { x, z, i }); }) : [];
    const hg = matte(hat.build("works_hat")); for (const p of men) { const q = hg.clone(); q.position.y = 1.66; p.obj.add(q); p.hat = q; }
    return {
        group, men, crane, jib,
        update(dt, t, pct, work = true) {
            const dig = pct < 0.3, w = work ? 1 : 0; base.visible = pct < 0.5; pit.visible = pct < 0.42; top.rotation.y += ((dig ? sin(t * 0.4) * 1.1 * w : 0.3) - top.rotation.y) * Math.min(1, dt * 2); arm.rotation.z = dig ? -0.25 + sin(t * 1.1) * 0.35 * w : -0.1; fore.rotation.z = dig ? sin(t * 1.1 + 1) * 0.45 * w : 0;
            cage.visible = pct > 0.26 && pct < 0.94; for (const m of cage.children) m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * Math.min(1, (pct - 0.26) / 0.35) / 3) * 3);
            crane.visible = pct > 0.22; const sw = t * 0.18 * w; jib.rotation.y = 0.2 + sin(sw) * 0.75; const len = 3 + (sin(t * 0.31 * w + 1) + 1) * 3.2, x = 8 + sin(t * 0.13 * w) * 3; rope.position.set(x, -len, 0); rope.scale.y = len; load.position.set(x, -len - 1.1, 0); load.rotation.y = -jib.rotation.y + sin(t * 0.7 * w) * 0.2;
            for (const p of men) { const busy = work && p.i < 2; p.obj.visible = p.obj.visible && work; if (!p.obj.visible) continue; p.update(dt, busy && sin(t * 0.5 + p.i * 2) > -0.2 ? { cheer: false, point: p.i === 1, dance: false, wave: p.i === 0 && sin(t * 5) > 0 } : { talk: p.i === 2 }); }
        },
    };
}
