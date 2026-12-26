// core/twoway.js — a sign on a post has two sides. A plane drawn from both (THREE.DoubleSide) shows its picture in a mirror from behind:
// "LETOH AKT" from the hotel's own door. readBoth(material) turns the picture round on the back: the same words, the right way.
// Only for a plane that shows its WHOLE picture (uv 0…1): a sheet with many pictures on it would show another one.
import * as THREE from "three";
const turned = v => `(gl_FrontFacing ? ${v} : vec2(1.0 - ${v}.x, ${v}.y))`;
const chunk = (name, v) => THREE.ShaderChunk[name].split(v).join(turned(v));
export function readBoth(m) {
    if (!m || m.readsBoth) return m;
    m.readsBoth = true;
    const prev = Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") ? m.onBeforeCompile : null, prevKey = Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey") ? m.customProgramCacheKey : null, key = prev ? prev.toString() : "";
    m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", chunk("map_fragment", "vMapUv")).replace("#include <emissivemap_fragment>", chunk("emissivemap_fragment", "vEmissiveMapUv"));
    };
    m.customProgramCacheKey = () => "readBoth|" + (prevKey ? prevKey.call(m) : key);      // (what was patched on before keeps its own key: seeThrough's kinds have the same text)
    m.side = THREE.DoubleSide;
    m.needsUpdate = true;
    return m;
}
