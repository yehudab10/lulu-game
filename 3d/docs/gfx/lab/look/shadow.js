// SHADOWS: the far light's and the first lamp's, each one depth picture. Only what is near the point of interest is in it.
import * as THREE from "three";
import { U } from "./light.js";
const D = { vertexShader: `#include <common>
#include <skinning_pars_vertex>
attribute vec4 pos4; void main() { vec3 transformed = pos4.xyz / UNIT; #ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinning_vertex>
#endif
gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.); }`, fragmentShader: `void main() { gl_FragColor = vec4(1.); }` };
const depthMat = unit => new THREE.ShaderMaterial({ ...D, vertexShader: D.vertexShader.replace("UNIT; #ifdef USE_SKINNING", "UNIT;\n#ifdef USE_SKINNING").replace("UNIT", unit), side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
export function makeShadows(renderer, size = 1024) {
    U.uShadow.value = U.uLampShadow.value = blank;
    const rt = () => { const t = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), d = t.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return t; };
    const key = rt(), lampT = rt(), kc = new THREE.OrthographicCamera(-6, 6, 6, -6, .5, 40), lc = new THREE.PerspectiveCamera(110, 1, .12, 14), pm = depthMat("15000."), wm = depthMat("1000."), tm = depthMat("10000."); U.uShadowPx.value = 1 / size; const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    const pass = (scene, cam, t, skip) => { const put = [], cast = []; scene.traverse(o => { if (o.userData.caster) cast.push(o); }); /* a lighter body throws the shadow */ for (const o of cast) { o.visible = true; o.userData.caster.userData.noShadow = true; } scene.traverse(o => { if (!o.isMesh) return; if (o.userData.noShadow || !o.visible || (skip && skip(o))) { put.push([o, null]); return; } put.push([o, o.material]); o.material = o.isSkinnedMesh ? pm : o.userData.place ? wm : o.userData.thing ? tm : o.userData.depth || o.material; }); const hid = put.filter(p => !p[1] && p[0].visible); hid.forEach(p => p[0].visible = false); renderer.setRenderTarget(t); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); put.forEach(([o, m]) => m && (o.material = m)); hid.forEach(p => p[0].visible = true); for (const o of cast) { o.visible = false; o.userData.caster.userData.noShadow = false; } };
    return { key, lampT, render(scene, c, { span = 6, far = true, lamp = null, lampAt = null, lampFov = 110 } = {}) {
        const bg = scene.background; scene.background = null; U.uShadowOn.value = far ? 1 : 0; U.uLampShadowOn.value = lamp ? 1 : 0;
        if (far) { kc.left = kc.bottom = -span; kc.right = kc.top = span; kc.position.copy(c).addScaledVector(U.uKeyDir.value, 18); kc.up.set(0, 1, 0); kc.lookAt(c); kc.updateMatrixWorld(); /* whole texels, or the edge crawls */ const px = span * 2 / size; v.copy(c).applyMatrix4(m4.copy(kc.matrixWorld).invert()); const dx = v.x % px, dy = v.y % px; kc.translateX(dx); kc.translateY(dy); kc.updateMatrixWorld(); kc.updateProjectionMatrix(); U.uShadow.value = key.depthTexture; const s = U.uShadow.value; U.uShadow.value = blank; pass(scene, kc, key); U.uShadow.value = s; U.uShadowM.value.multiplyMatrices(kc.projectionMatrix, kc.matrixWorldInverse); }
        if (lamp) { lc.fov = lampFov; lc.position.copy(lamp); lc.lookAt(lampAt || c); lc.updateProjectionMatrix(); lc.updateMatrixWorld(); U.uLampShadow.value = blank; pass(scene, lc, lampT, o => o.userData.place); U.uLampShadow.value = lampT.depthTexture; U.uLampM.value.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse); }
        scene.background = bg;
    }, dispose() { blank.dispose(); U.uShadow.value = U.uLampShadow.value = blank; U.uShadowOn.value = U.uLampShadowOn.value = 0; for (const t of [key, lampT]) { t.depthTexture.dispose(); t.dispose(); } pm.dispose(); wm.dispose(); tm.dispose(); } };
}
const blank = U.uShadow.value;
