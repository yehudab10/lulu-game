// the people of the page mount.html
import * as THREE from "three"; import { loadCrowd } from "../../../../js/features/story/look/crowd.js"; import { makeThrong } from "../../../../js/features/story/look/throng.js"; import { dayPeople, nightPeople } from "../../../../js/features/story/look/mountlife.js"; import { standing } from "../../../../js/features/story/mountwalk/ground.js";
export async function peopleOf(m, S, T, cam, q) {
    const night = m.head.night, low = !!q.get("low"), C = await loadCrowd("../../../../assets/story/people/crowd_mount.crowd", { max: 1400, defines: { FOLDS: 1 } }), t = makeThrong(C, T, { night, low, ground: standing(T.zones), more: night ? [] : dayPeople(T) }); if (night) nightPeople(t, T, m);
    m.moment(); m.crowd(C); S.add(C.obj);
    const u = m.update, r = m.render, d = new THREE.Vector3(); let last = 0; m.update = s => { u(s); m._t = s; }; m.render = (R, sc, c) => { c.updateMatrixWorld(); c.getWorldDirection(d); d.y = 0; d.normalize(); if (t.follow(c.position, d)) m.sun && m.sun.again(); t.update(m._t, Math.min(.1, Math.max(.02, m._t - last))); last = m._t; r(R, sc, c); }; window.__throng = t;
}
