// features/fivemin/steady.js — THE NUMBER OF LAMPS IN A SET STAYS THE SAME. three.js writes how many point lamps there are into every shader that has light in it, and counts a lamp at intensity 0 like any other. So where a picture with a lamp in it
// was switched on in the middle of a scene (the street behind a window, the bus before the house) nearly all of the scene's shaders were built anew in one frame, and the picture stood still for a second and more on an older iPad. And the dark ones cost as much as those that shine.
// steady(scene, n): the set's own point lamps only say what they'd like (where, which colour, how bright, how far), wherever they hang, hidden or not; the light comes from n real ones, the same n as long as the set stands, and in every frame they go where a lamp shines on something one sees.
//   n: as many as are ever wanted at once (`now`; test fivelamps*), held upright and sideways, on a phone and on an iPad, and one or two to spare: a spare one costs a pixel one comparison. If there are more after all, the dimmest have to wait.
//   The ones that aren't wanted just now come last and reach −1: there interiors/roomkit.js ends the sum of the lamps, and no pixel is asked about them.
//   Call it when the set is finished, before its first picture; whatever is hung up later is found too. Lamps with a shadow and spotlights it leaves alone: a spotlight stays in the scene itself, at intensity 0 when it's off.
import * as THREE from "three";
const DARK = 0.003;      // (less than this nobody sees)
const F = new THREE.Frustum(), M = new THREE.Matrix4(), B = new THREE.Sphere();
export function steady(scene, n) {
    const real = Array.from({ length: n }, () => { const l = new THREE.PointLight("#000000", 0); l.name = "steady"; l.matrixAutoUpdate = false; scene.add(l); return l; }), on = [], me = { n, now: 0, real };
    const ask = o => { if (!o.isPointLight || o.name === "steady" || o.castShadow) return false; o.layers.disableAll(); return true; };
    /** (a lamp's light ends at its `distance`: where that isn't in the picture, nothing of it is) */
    const wanted = o => { if (o.intensity <= DARK) return false; if (!(o.distance > 0)) return true; B.center.setFromMatrixPosition(o.matrixWorld); B.radius = o.distance; return F.intersectsSphere(B); };
    me.look = cam => {
        F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); on.length = 0; const walk = o => { if (!o.visible) return; if (ask(o) && wanted(o)) on.push(o); const c = o.children; for (let i = 0; i < c.length; i++) walk(c[i]); }; walk(scene);
        me.now = on.length; if (on.length > n) on.sort((a, b) => b.intensity - a.intensity);
        for (let i = 0; i < n; i++) { const l = real[i], o = on[i]; if (!o) { l.intensity = 0; l.color.setRGB(0, 0, 0); l.distance = -1; continue; } l.color.copy(o.color); l.intensity = o.intensity; l.distance = o.distance; l.decay = o.decay; l.matrixWorld.copyPosition(o.matrixWorld); }
    };
    scene.traverse(ask); const was = scene.onBeforeRender; scene.onBeforeRender = function (r, s, cam, ...a) { was.call(this, r, s, cam, ...a); me.look(cam); }; scene.userData.steady = me; return me;
}
