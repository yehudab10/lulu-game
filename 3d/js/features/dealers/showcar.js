// features/dealers/showcar.js — A CAR ON SHOW, DRAWN IN A FEW GOES (ci/polish-road, 2026-12-23).
//
// The eight cars on the two lots were eight full copies of the convertible: ~50 parts each, every one of them drawn by itself and
// again for its shadow, 550 of Tushla's 968 draws. Nothing on them moves by itself (a turntable turns the whole car), so the
// plain-painted parts stand in one mesh with their paint in the vertices (core/onedraw.js › onePaint: the same colours,
// roughness and shine); glass, lamps and pictures stay their own parts. The real parts are kept, not drawn: the configurator
// paints them (dress) and the mesh is made again from them.
import * as THREE from "three";
import { onePaint } from "../../core/onedraw.js";

const seen = (o, root) => { for (; o && o !== root; o = o.parent) if (!o.visible) return false; return true; };

/** Turn a finished car model into a show car: { obj, dress(fn), dispose() }. obj goes into the scene; dress(fn) lets fn(model)
 *  repaint the real parts and shows the result. */
export function showCarOf(model) {
    const obj = new THREE.Group(), still = new THREE.Group();
    obj.name = "ShowCar"; still.name = "Still";
    obj.add(still);
    let own = [];
    const drop = () => { still.clear(); for (const x of own) x.dispose(); own = []; };
    const bake = () => {
        drop();
        model.updateMatrixWorld(true);
        const inv = new THREE.Matrix4().copy(model.matrixWorld).invert(), parts = [];
        model.traverse(o => {
            if (!o.isMesh || o.isSkinnedMesh || !seen(o, model)) return;
            parts.push({ geometry: o.geometry, material: o.material, local: new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), cast: o.castShadow });
        });
        const P = onePaint(parts);
        for (const p of P.ones.concat(P.rest)) {
            const m = new THREE.Mesh(p.geometry, p.material);
            m.castShadow = p.cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.matrix.copy(p.local);
            still.add(m);
        }
        for (const p of P.ones) own.push(p.geometry, p.material);
    };
    bake();
    return { obj, model, dress(fn) { fn(model); bake(); }, dispose() { drop(); obj.removeFromParent(); } };
}
