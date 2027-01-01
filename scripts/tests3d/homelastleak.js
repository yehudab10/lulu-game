// 7.9, AGAIN AND AGAIN (3d/js/features/athome/lasttold.js, lastkept.js, lastnothing.js): each of the three endings four times in a row, and from the second time on nothing of it stays behind in the graphics' memory. It names what does.
// (Shapes are counted one by one, in the scene's own pictures. The renderer's total goes up by itself: in the breaks between two plays the game gets the regular town ready, rehearse.js, a few shapes at a time; its shaders, too, six of them at once, sometimes after the first play and sometimes after the second. So a shader only counts if one of the scene's own things was drawn with it.)
module.exports = {
    name: "homelastleak", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, o = new URL(p.url()).origin; await p.goto(`${o}/3d/storymode.html?test&storymode=1&athome=lastpicture&ending=told`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'athome' && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.part", "it opens", 180000)) return;
        for (const ending of ["told", "kept", "nothing"]) {
            const R = await t.game(`(async () => {
                const M = await import("/3d/js/features/athome/lastpicture.js"), G = ctx.renderer, out = [], known = new Set(), left = {}, shaders = new Set(), more = [], name = o => { const w = []; for (let q = o; q && w.length < 4; q = q.parent) w.push(q.name || q.type); return w.join(" < ") + " : " + (o.geometry.attributes.position ? o.geometry.attributes.position.count : 0); };
                for (let r = 0; r < 4; r++) {
                    const N = await M.open({ ending: "${ending}" }), up = N.update.bind(N), seen = new Map(), mine = new Set(); N.update = () => { };
                    const scan = s => s.traverse(o => { const g = o.geometry; if (!g || seen.has(g)) return; seen.set(g, name(o)); g.addEventListener("dispose", () => seen.delete(g)); });
                    for (let i = 0; i < 3000 && N.part !== "card"; i++) { up(1 / 30, i % 20 ? {} : { interact: true }); for (let k = 0; k < 6; k++) await null; if (i % 30 === 0) { const V = N.seen, s = V ? V.set.scene : N.set.scene; scan(s); ctx.drawPicture(s, V ? V.camera : N.set.camera); s.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { const q = G.properties.get(m).programs; if (q) for (const x of q.values()) mine.add(x); } }); } }
                    const part = N.part; N.free(); await new Promise(q => setTimeout(q, 60)); for (const [g, w] of seen) if (!known.has(g)) { known.add(g); if (r) left[w] = (left[w] || 0) + 1; } for (const x of G.info.programs) if (mine.has(x) && !shaders.has(x)) { shaders.add(x); if (r > 1) more.push(x.name || x.type); }
                    out.push({ shapes: G.info.memory.geometries, pictures: G.info.memory.textures, programs: G.info.programs.length, mine: mine.size, part });
                } return { out, left, more };
            })()`), [, b, , d] = R.out; console.log(`    ${ending}: ${JSON.stringify(R)}`);
            t.check(`${ending}: four times to the card`, R.out.every(q => q.part === "card"), JSON.stringify(R.out));
            t.check(`${ending}: no pictures stay behind`, d.pictures <= b.pictures, `${b.pictures} after the second time, ${d.pictures} after the fourth`);
            t.check(`${ending}: no shapes stay behind`, !Object.keys(R.left).length, JSON.stringify(R.left));
            t.check(`${ending}: no shaders of its own are added after the second time`, R.out.every(q => q.mine > 5) && !R.more.length, JSON.stringify([R.more, R.out.map(q => [q.mine, q.programs])]));
        }
    },
};
