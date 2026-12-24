// features/sherut/clear.js — 💬 a room's speech bubbles keep off the HUD's corners (roadmap 110): the engine slides one DOWN from under a pill; in a
// low, sideways picture there is no down, so here it steps to the side. `more` = selectors of the room's own things on the glass (Kilometer 101's belt).
import * as THREE from "three";
import * as H from "../../hud.js";

export function keepClear(rt, more = []) {
    const B = rt.bubbles, up = B.update.bind(B), X = new THREE.Vector3(); let k = 0, rects = [];
    const box = r => (r && r.width > 4 ? { x0: r.left / innerWidth * 2 - 1, x1: r.right / innerWidth * 2 - 1, y0: 1 - r.bottom / innerHeight * 2, y1: 1 - r.top / innerHeight * 2 } : null);
    const read = () => { const l = H.hudRects().slice(); for (const s of more) { const e = document.querySelector(s); if (e) l.push(e.getBoundingClientRect()); } return l.map(box).filter(Boolean); };
    const over = (q, h) => q && q.x1 > h.x0 && q.x0 < h.x1 && q.y1 > h.y0 && q.y0 < h.y1;
    B.update = dt => {
        up(dt); const cam = rt.set.camera; if (k++ % 10 === 0) rects = read();
        for (const b of B.list) for (const h of rects) {
            let q = B.box(b, cam); if (!over(q, h)) continue;
            const left = h.x0 + h.x1 < 0, room = left ? 0.98 - h.x1 - 0.03 : h.x0 - 0.03 + 0.98, w = q.x1 - q.x0;
            if (w > room) { b.sp.scale.multiplyScalar(Math.max(0.55, room / w)); q = B.box(b, cam); if (!over(q, h)) continue; }          // (too wide to stand beside it: a little smaller)
            X.setFromMatrixColumn(cam.matrixWorld, 0); b.sp.position.addScaledVector(X, (left ? h.x1 + 0.03 - q.x0 : h.x0 - 0.03 - q.x1) * q.hh * cam.aspect);
        }
    };
    /** Tests: how many bubbles stand on something. */
    rt.data.bubblesOn = () => { const l = read(), cam = rt.set.camera; return B.list.filter(b => b.sp.visible !== false && l.some(h => over(B.box(b, cam), h))).length; };
}
