// 🎬 The words of the "how it started" edit (origin.py): text messages, a prompt being typed, the counter, the little prompts over the shots. Drawn in the browser, one picture a frame.
//   node origin-ui.js <out> <job,…>      jobs: text · p1 · more · moon · count · start · pills
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), T = require("./origin.json"), [out, jobs] = process.argv.slice(2);
const F = 30, CSS = `*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;font-family:Inter,sans-serif;overflow:hidden;color:#f4f1ea;letter-spacing:-.012em}
.dark{background:#0d0d0f}.msg{position:absolute;max-width:760px;padding:30px 40px 33px;border-radius:54px;font-size:52px;line-height:1.22;font-weight:450;transform-origin:0 100%}.in{left:70px;background:#26262a;border-bottom-left-radius:16px}.me{right:70px;background:#e91e63;color:#fff;border-bottom-right-radius:16px;transform-origin:100% 100%}
.box{position:absolute;left:70px;right:70px;top:760px;min-height:250px;border-radius:52px;background:#1b1b1f;border:2px solid #35353b;padding:44px 48px 120px;font-size:56px;line-height:1.28;font-weight:450;box-shadow:0 30px 120px rgba(233,30,99,.10)}.cur{display:inline-block;width:5px;height:60px;background:#ff5c94;vertical-align:-11px;margin-left:5px;border-radius:3px}
.go{position:absolute;right:30px;bottom:28px;width:84px;height:84px;border-radius:50%;background:#f4f1ea}.go:after{content:"";position:absolute;left:39px;top:26px;width:6px;height:34px;border-radius:3px;background:#0d0d0f}.go:before{content:"";position:absolute;left:29px;top:28px;width:20px;height:20px;border:solid #0d0d0f;border-width:6px 0 0 6px;border-radius:3px;transform:rotate(45deg)}
.pill{position:absolute;left:50%;top:1450px;transform:translateX(-50%);white-space:nowrap;background:rgba(18,18,21,.93);border:2px solid rgba(255,255,255,.16);border-radius:44px;padding:26px 42px 29px;font-size:56px;font-weight:500;box-shadow:0 18px 60px rgba(0,0,0,.4)}
.pill .cur{height:54px}.cnt{position:absolute;left:0;right:0;top:0;height:560px;padding-top:150px;background:linear-gradient(#0b0b0df5 0,#0b0b0df0 66%,#0b0b0d00 100%);text-align:center;text-shadow:0 6px 40px rgba(0,0,0,.65),0 2px 8px rgba(0,0,0,.6)}.cnt b{display:block;font-size:190px;font-weight:800;letter-spacing:-.045em;line-height:1;font-variant-numeric:tabular-nums}.cnt i{display:block;font-style:normal;font-size:46px;font-weight:600;margin-top:14px;color:#fff}
.mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:76px;font-weight:600;text-align:center;line-height:1.2}`;
const pop = (t, a) => { const u = Math.max(0, Math.min(1, (t - a) / 0.26)); return { o: Math.min(1, u * 3), s: 0.7 + 0.3 * (1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2) }; };
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), typed = (s, t, keys) => esc(s.slice(0, keys.filter(k => k <= t).length)), cur = t => `<span class="cur" style="opacity:${(t * 1.8) % 1 < 0.6 ? 1 : 0}"></span>`;
const P = {
  text(t, J) { return `<div class="dark" style="position:absolute;inset:0">${J.lines.map(l => { const q = pop(t, l.t); return q.o <= 0 ? "" : `<div class="msg ${l.me ? "me" : "in"}" style="top:${l.y}px;opacity:${q.o};transform:scale(${q.s})">${esc(l.s)}</div>`; }).join("")}</div>`; },
  box(t, J) { const sent = t > J.enter, k = sent ? Math.min(1, (t - J.enter) / 0.12) : 0, d = Math.min(1, t / 0.25); return `<div class="dark" style="position:absolute;inset:0"><div class="box" style="opacity:${d};transform:translateY(${(1 - d) * 40}px) scale(${1 - 0.02 * Math.sin(k * Math.PI)})">${typed(J.s, t, J.keys)}${sent ? "" : cur(t)}<div class="go" style="background:${sent ? "#ff3d8b" : "#f4f1ea"};transform:scale(${1 - 0.2 * Math.sin(k * Math.PI)})"></div></div></div>`; },
  pill(t, J) { return `<div class="pill" style="top:${J.y || 1450}px;opacity:${Math.min(1, t / 0.08 + 0.3)}">${typed(J.s, t, J.keys)}${cur(0)}</div>`; },
  count(t, J) {      // (the repository's own numbers: how many updates there were on that day)
    const mix = (L, x) => { let k = 0; while (k < L.length - 2 && x > L[k + 1][0]) k++; const [a, b] = [L[k], L[k + 1]], u = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; };
    const day = mix(J.when, t), n = Math.max(1, Math.round(mix(J.data, day))), d = new Date(Date.UTC(2026, 4, 14) + Math.round(day) * 864e5); return `<div class="cnt"><b>${n.toLocaleString("en-US")}</b><i>${n === 1 ? "update" : "updates"} · ${d.toLocaleString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}</i></div>`; },
  mid(t, J) { return `<div class="dark mid" style="background:#000"><div style="opacity:${Math.min(1, t / 0.4)}">${J.s}</div></div>`; },
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<style>${CSS}</style><div id="r"></div>`);
  for (const id of jobs.split(",")) {
    const J = T.ui[id], dir = path.join(out, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let last = null, lastF = null;
    for (let i = 0; i < Math.round(J.dur * F); i++) {
      const h = P[J.kind](i / F, J), f = path.join(dir, String(i).padStart(4, "0") + (J.over ? ".png" : ".jpg")); if (h === last) { fs.copyFileSync(lastF, f); continue; }
      await p.evaluate(h => { document.getElementById("r").innerHTML = h; }, h); await p.screenshot(J.over ? { path: f, omitBackground: true } : { path: f, type: "jpeg", quality: 97 }); last = h; lastF = f;
    }
    console.log(id, J.dur);
  }
  await b.close();
})();
