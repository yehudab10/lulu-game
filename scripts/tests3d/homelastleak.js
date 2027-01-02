// 7.9, AGAIN AND AGAIN (3d/js/features/athome/lasttold.js, lastkept.js, lastnothing.js): each of the three endings four times in a row, and from the second time on nothing of it stays behind in the graphics' memory. It names what does.
// (Shapes are counted one by one, in the scene's own pictures. The renderer's total goes up by itself: in the breaks between two plays the game gets the regular town ready, rehearse.js, a few shapes at a time; its shaders, too, six of them at once, sometimes after the first play and sometimes after the second. So a shader only counts if one of the scene's own things was just drawn with it. That a material has it isn't enough: Lulu's is hers in the town, too.)
const { staysBehind } = require("../lib/staysbehind.js");
module.exports = {
    name: "homelastleak", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, o = new URL(p.url()).origin; await p.goto(`${o}/3d/storymode.html?test&storymode=1&athome=lastpicture&ending=told`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'athome' && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.part", "it opens", 180000)) return;
        await staysBehind(p); for (const ending of ["told", "kept", "nothing"]) {
            const R = await t.game(`(async () => {
                const M = await import("/3d/js/features/athome/lastpicture.js"), G = ctx.renderer, K = __keeper(G), out = [], shaders = new Set(), more = [];
                for (let r = 0; r < 4; r++) {
                    const N = await M.open({ ending: "${ending}" }), up = N.update.bind(N), mine = new Set(), hears = new WeakSet(); N.update = () => { };
                    for (let i = 0; i < 3000 && N.part !== "card"; i++) { up(1 / 30, i % 20 ? {} : { interact: true }); for (let k = 0; k < 6; k++) await null; if (i % 30 === 0) { const V = N.seen, s = V ? V.set.scene : N.set.scene; s.traverse(o => { if (!o.material || hears.has(o)) return; hears.add(o); const w = o.onAfterRender; o.onAfterRender = function (...a) { w.apply(this, a); const q = G.properties.get(a[4]).currentProgram; if (q) mine.add(q); }; }); ctx.drawPicture(s, V ? V.camera : N.set.camera); K.looks(s); } }
                    const part = N.part; N.free(); await new Promise(q => setTimeout(q, 60)); K.round(); for (const x of G.info.programs) if (mine.has(x) && !shaders.has(x)) { shaders.add(x); if (r > 1) more.push(x.name || x.type); }
                    out.push({ shapes: G.info.memory.geometries, pictures: G.info.memory.textures, programs: G.info.programs.length, mine: mine.size, part });
                } return { out, held: K.held, left: K.stays, more };
            })()`); console.log(`    ${ending}: ${JSON.stringify(R)}`);
            t.check(`${ending}: four times to the card`, R.out.every(q => q.part === "card"), JSON.stringify(R.out));
            t.check(`${ending}: none of its own shapes and pictures stay behind`, R.held.length === 4 && !Object.keys(R.left).length, JSON.stringify([R.left, R.held]));
            t.check(`${ending}: no shaders of its own are added after the second time`, R.out.every(q => q.mine > 5) && !R.more.length, JSON.stringify([R.more, R.out.map(q => [q.mine, q.programs])]));
        }
    },
};
