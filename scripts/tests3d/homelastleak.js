// 7.9 A, AGAIN AND AGAIN (3d/js/features/athome/lasttold.js): four times in a row, and from the second time on nothing of it stays behind in the graphics' memory. It names what does.
module.exports = {
    name: "homelastleak", save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
    async run(t) {
        const p = t.page, o = new URL(p.url()).origin; await p.goto(`${o}/3d/storymode.html?test&storymode=1&athome=lastpicture&from=card&ending=told`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'athome' && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.part", "it opens", 180000)) return;
        const R = await t.game(`(async () => {
            const M = await import("/3d/js/features/athome/lastpicture.js"), G = ctx.renderer, out = [], known = new Set(), left = {};
            for (let r = 0; r < 4; r++) {
                const N = await M.open({ ending: "told" }), up = N.update.bind(N), seen = new Map(); N.update = () => { };
                const scan = s => s.traverse(o => { const g = o.geometry; if (!g || seen.has(g)) return; const w = []; for (let q = o; q && w.length < 4; q = q.parent) w.push(q.name || q.type); seen.set(g, w.join(" < ") + " : " + (g.attributes.position ? g.attributes.position.count : 0)); g.addEventListener("dispose", () => seen.delete(g)); });
                for (let i = 0; i < 2600 && N.part !== "card"; i++) { up(1 / 30, i % 20 ? {} : { interact: true }); for (let k = 0; k < 6; k++) await null; if (i % 30 === 0) { const V = N.seen, s = V ? V.set.scene : N.set.scene; scan(s); ctx.drawPicture(s, V ? V.camera : N.set.camera); } }
                const part = N.part; N.free(); await new Promise(q => setTimeout(q, 60)); for (const [g, w] of seen) if (!known.has(g)) { known.add(g); if (r) left[w] = (left[w] || 0) + 1; } out.push({ shapes: G.info.memory.geometries, pictures: G.info.memory.textures, programs: G.info.programs.length, part });
            } return { out, left };
        })()`), [, b, , d] = R.out; console.log("    " + JSON.stringify(R));
        t.check("four times to the card", R.out.every(q => q.part === "card"), JSON.stringify(R.out));
        t.check("no pictures stay behind", d.pictures <= b.pictures, `${b.pictures} after the second time, ${d.pictures} after the fourth`);
        t.check("no shapes stay behind", d.shapes <= b.shapes, `${b.shapes} after the second time, ${d.shapes} after the fourth: ${JSON.stringify(R.left)}`);
        t.check("no shaders are added", d.programs <= b.programs, `${b.programs}, ${d.programs}`);
    },
};
