// WHAT THE PICTURES COST, before and after (only on this branch): the same scenes, once from an older commit and once from this one, on the same machine, nobody touches anything. Every STEP seconds: draws, triangles, milliseconds until the picture is really there.
const { execSync } = require("child_process"), http = require("http"), fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), X = "__lulu3d.ctx.five", STEP = 2;
const T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".glb": "model/gltf-binary", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
module.exports = (name, beats, tier) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: tier } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, D = path.join(require("os").tmpdir(), "old3d"); fs.mkdirSync(D, { recursive: true }); const full = execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim(); console.log("    now " + full.slice(0, 9));
    execSync(`git fetch -q --depth=1 origin ${require("./cost.json").old} && git archive FETCH_HEAD 3d | tar -x -C ${D}`, { cwd: ROOT, shell: "/bin/bash", maxBuffer: 1e9 });
    const sv = http.createServer((r, s) => { const f = path.join(D, decodeURIComponent(new URL(r.url, "http://x").pathname)); fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); s.end(e ? "" : b); }); }); await new Promise(r => sv.listen(0, r));
    const here = new URL(p.url()).origin, there = `http://localhost:${sv.address().port}`, rows = {};
    for (const [who, origin, list] of [["before", there, beats[0]], ["after", here, beats[1]], ["before2", there, beats[0]]]) {
      await p.goto(origin + "/3d/storymode.html?test&storymode=1"); await p.evaluate(q => localStorage.setItem("lulu3dSave", JSON.stringify({ settings: { quality: q } })), tier); await p.goto(origin + "/3d/storymode.html?test&storymode=1&again"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, who + ": the story's page", 120000)) return;
      for (const b of list) {
        await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", went: "them", crossed: "honked", waited: "again" }), ${X}.play("${b}"), 0)`); if (!await t.until(`${X}.S.beat === "${b}" && ${X}.S.t > 1`, `${who} ${b}: begins`, 120000)) continue; const L = [];
        for (let k = 1; k < 120; k++) { if (!await t.until(`${X}.S.beat !== "${b}" || ${X}.S.t > ${1 + k * STEP}`, `${who} ${b} ${k * STEP}`, 60000)) break; if (await t.L(`${X}.S.beat !== "${b}"`)) break;
          L.push(await p.evaluate(() => { const L3 = __lulu3d, r = L3.renderer, gl = r.getContext(), px = new Uint8Array(4), now = () => (L3.TC.clock ? L3.TC.clock.real() : performance.now()), ms = []; let c = 0, q = 0; for (let i = 0; i < 3; i++) { const a = now(); L3.drawNow(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(now() - a); c = r.info.render.calls; q = r.info.render.triangles; } ms.sort((x, y) => x - y); return [c, q, ms[1]]; })); }
        const at = (i, f) => { const s = L.map(q => q[i]).sort((x, y) => x - y); return Math.round(s[Math.min(s.length - 1, Math.floor(s.length * f))] || 0); }; rows[who + " " + b] = L;
        console.log(`    COST ${tier} ${who} ${b}: ${L.length * STEP} s · draws ${at(0, 0.5)} / most ${at(0, 1)} · triangles ${at(1, 0.5)} / most ${at(1, 1)} · ms ${at(2, 0.5)} / 90% ${at(2, 0.9)} / most ${at(2, 1)} · ${L.map(q => Math.round(q[2])).join(" ")}`);
      }
    }
    sv.close();
  },
});
