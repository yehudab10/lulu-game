// core/shadowpass.js — 🌑 A HAND ON THE SHADOW PASS THAT STAYS THERE (ci/glowup6). A few features stand round three.js' drawing of the shadow maps (cars that cast one
// baked shadow, Lulu's own caster, the block's). A phone may take the graphics away while the game is in the background and give them back later: three then
// makes a NEW renderer.shadowMap, and every one of those hands was gone. All cast shadows were missing until the page was loaded again.
//   roundShadows(renderer, next => function (lights, scene, camera) { …; return next.apply(this, arguments); })      the last one asked for stands outermost
const HANDS = new WeakMap();
export function roundShadows(renderer, wrap) {
    let H = HANDS.get(renderer);
    if (!H) {
        HANDS.set(renderer, H = { list: [] });
        // (three's own listener was there first: by now the new shadowMap stands)
        renderer.domElement.addEventListener("webglcontextrestored", () => { for (const w of H.list) put(renderer, w); renderer.shadowMap.needsUpdate = true; });
    }
    H.list.push(wrap); put(renderer, wrap);
}
function put(renderer, wrap) { const sm = renderer.shadowMap; sm.render = wrap(sm.render); }
