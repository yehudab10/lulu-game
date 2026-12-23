// features/artblock — contact with the ground.
import * as THREE from "three";
const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _s = new THREE.Vector3();
/** Soft dark patches where things meet the ground (people, cars, things): one draw. */
export function makeShade(max, dark = 0.50) {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = new THREE.MeshBasicMaterial({ color: "#1a1220", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); m.name = "ArtblockShade";
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvQ = position.xz;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vQ;").replace("#include <color_fragment>", "vec2 q = max(abs(vQ) - 0.35, 0.0) / 0.65; float e = 1.0 - min(1.0, length(q)); diffuseColor.a = " + dark.toFixed(2) + " * e * e;"); };
    const im = new THREE.InstancedMesh(g, m, max); im.name = "artblock:shade"; im.frustumCulled = false; im.count = 0; im.renderOrder = 1; im.put = (i, x, y, z, h, w, l) => im.setMatrixAt(i, _m.makeRotationFromEuler(_e.set(0, h, 0)).scale(_s.set(w, 1, l)).setPosition(x, y, z)); return im;
}
