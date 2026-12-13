// features/farm/fx.js — little things that fly: hearts over a petted animal, feed from her hand, an egg into the basket.
// Drawn (a canvas heart, small meshes) — never an emoji. A fixed pool, parented to the farm's model (its own metres).
import * as THREE from "three";

let heartTex = null, heartMat = null, bitGeo = null, bitMat = null, eggGeo = null, eggMat = null;
function heart() {
    if (heartMat) return heartMat;
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d");
    g.fillStyle = "#ff5a7a"; g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.lineJoin = "round";
    g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 6, 10, 22, 10); g.bezierCurveTo(28, 10, 32, 16, 32, 20); g.bezierCurveTo(32, 16, 36, 10, 42, 10); g.bezierCurveTo(58, 10, 60, 36, 32, 56); g.closePath();
    g.stroke(); g.fill();
    heartTex = new THREE.CanvasTexture(cv); heartTex.colorSpace = THREE.SRGBColorSpace;
    return (heartMat = new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false }));
}
export function makeFx(parent) {
    const group = new THREE.Group(); group.name = "FarmFx";
    parent.add(group);
    const live = [];
    const add = (o, life, step) => { group.add(o); live.push({ o, t: 0, life, step }); };
    return {
        group,
        /** hearts rising over (x, y, z) */
        hearts(x, y, z, n = 4) {
            for (let i = 0; i < n; i++) {
                const s = new THREE.Sprite(heart().clone()); s.material.opacity = 0;
                const ox = (Math.random() - 0.5) * 0.7, oz = (Math.random() - 0.5) * 0.7, d = i * 0.14, k = 0.26 + Math.random() * 0.14;
                s.position.set(x + ox, y, z + oz); s.scale.setScalar(k);
                add(s, 1.25 + d, (t, o) => { const u = Math.max(0, t - d) / 1.25; o.position.y = y + u * 1.25; o.position.x = x + ox + Math.sin(u * 7 + i) * 0.12; o.material.opacity = u <= 0 ? 0 : Math.min(1, u * 5) * (1 - Math.max(0, u - 0.6) / 0.4); o.scale.setScalar(k * (0.7 + 0.5 * Math.min(1, u * 3))); });
            }
        },
        /** a handful of feed from (x, y, z) scattering onto the ground toward (tx, tz) */
        feed(x, y, z, tx, tz, n = 10) {
            bitGeo = bitGeo || new THREE.BoxGeometry(0.05, 0.035, 0.05);
            bitMat = bitMat || new THREE.MeshStandardMaterial({ color: "#d9b25a", roughness: 0.9 });
            for (let i = 0; i < n; i++) {
                const m = new THREE.Mesh(bitGeo, bitMat), ex = tx + (Math.random() - 0.5) * 1.1, ez = tz + (Math.random() - 0.5) * 1.1;
                m.position.set(x, y, z);
                add(m, 7, (t, o) => { const u = Math.min(1, t / 0.5); o.position.set(x + (ex - x) * u, y * (1 - u) + 0.05 + Math.sin(u * Math.PI) * 0.45, z + (ez - z) * u); if (t > 6) o.scale.setScalar(Math.max(0.01, 7 - t)); });
            }
        },
        /** an egg hopping from a nest (x, y, z) up into her hands (tx, ty, tz) */
        egg(x, y, z, tx, ty, tz, delay = 0) {
            eggGeo = eggGeo || new THREE.SphereGeometry(0.07, 8, 6).scale(1, 1.3, 1);
            eggMat = eggMat || new THREE.MeshStandardMaterial({ color: "#f3e9d2", roughness: 0.6 });
            const m = new THREE.Mesh(eggGeo, eggMat); m.position.set(x, y, z); m.visible = false;
            add(m, 0.7 + delay, (t, o) => { const u = Math.max(0, t - delay) / 0.7; o.visible = u > 0; o.position.set(x + (tx - x) * u, y + (ty - y) * u + Math.sin(u * Math.PI) * 0.6, z + (tz - z) * u); o.rotation.x = u * 9; });
        },
        update(dt) {
            for (let i = live.length - 1; i >= 0; i--) {
                const f = live[i]; f.t += dt;
                if (f.t >= f.life) { f.o.removeFromParent(); if (f.o.isSprite) f.o.material.dispose(); live.splice(i, 1); } else f.step(f.t, f.o);
            }
        },
        dispose() { for (const f of live) { f.o.removeFromParent(); if (f.o.isSprite) f.o.material.dispose(); } live.length = 0; group.removeFromParent(); },
        get count() { return live.length; },
    };
}
