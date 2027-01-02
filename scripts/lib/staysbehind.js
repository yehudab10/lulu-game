// WHAT A SCENE LEAVES BEHIND on the graphics card when it's opened and shut again a few times: only what belongs to the scene, one by one and by name.
// (The renderer's totals, info.memory, aren't enough for that: in the breaks between two plays the game gets the town ready, rehearse.js, a few shapes and pictures at a time, and the total goes up by itself.)
//   await staysBehind(t.page)                       once, after the page is there: window.__keeper() is there from then on
//   in the page: const K = __keeper(renderer)       one for all the rounds
//     K.looks(scene)                                each time right before or after that scene's drawn: its shapes, its pictures (also the lights' shadows), and who they belong to
//     K.round()                                     after the scene's been freed: what's still held, and wasn't already held after the first round (what's kept on purpose, models and fonts, is there from the first one on)
//     K.stays                                       { "shape · Mug < Table : 812": 3 … }: empty is good
//     K.held                                        how many of the scene's own things are held after each round: [[shapes, pictures] …]
const install = () => {
    window.__keeper = R => {
        const known = new Set(), stays = {}, held = []; let seen = new Map();
        const path = o => { const w = []; for (let q = o; q && w.length < 4; q = q.parent) w.push(q.name || q.type); return w.join(" < "); };
        const add = (x, name) => { if (!x || !x.addEventListener || seen.has(x)) return; const S = seen; S.set(x, name); x.addEventListener("dispose", () => S.delete(x)); };
        const pictures = (from, o, k) => { for (const key in from) { const v = from[key], x = v && v.isTexture ? v : v && v.value && v.value.isTexture ? v.value : null; if (x) add(x, `picture · ${k} ${key} of ${path(o)} : ${(x.image && x.image.width) || 0}`); } };
        return {
            stays, held,
            looks(scene) {
                for (const k of ["background", "environment"]) if (scene[k] && scene[k].isTexture) add(scene[k], `picture · ${k}`);
                scene.traverse(o => {
                    const g = o.geometry; if (g) add(g, `shape · ${path(o)} : ${g.attributes && g.attributes.position ? g.attributes.position.count : 0}`);
                    if (o.skeleton && o.skeleton.boneTexture) add(o.skeleton.boneTexture, `picture · bones of ${path(o)}`); if (o.morphTexture) add(o.morphTexture, `picture · morphs of ${path(o)}`); if (o.instanceColor && o.instanceColor.isTexture) add(o.instanceColor, `picture · colors of ${path(o)}`);
                    for (const m of o.material ? [].concat(o.material) : []) { pictures(m, o, m.type); if (m.uniforms) pictures(m.uniforms, o, m.type); }
                    if (o.isLight && o.shadow && o.shadow.map) add(o.shadow.map, `picture · shadow of ${path(o)}`);
                });
            },
            round() {
                const up = [...seen].filter(([x]) => !x.isTexture || R.properties.get(x).__webglTexture !== undefined); held.push([up.filter(([x]) => x.isBufferGeometry).length, up.filter(([x]) => !x.isBufferGeometry).length]);
                for (const [x, name] of up) if (!known.has(x)) { known.add(x); if (held.length > 1) stays[name] = (stays[name] || 0) + 1; } seen = new Map();
            },
        };
    };
};
module.exports = { staysBehind: page => page.evaluate(install) };
