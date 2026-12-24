#!/usr/bin/env node
// 🎬 The words on screen, drawn with the game's own type (Fredoka, 3d/vendor/fonts) and its own logo (style3d.css › the loading screen), as
// transparent PNG strips the edit lays over the picture: node scripts/trailer/titles.js [wide|tall] → <work>/titles-<shape>/<id>/00000.png …
// A strip = the way in (popping up in ~0.3 s, one picture a frame); the edit holds its last picture and fades it out.
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..", ".."), WORK = process.env.TRAILER_WORK || path.join(ROOT, ".trailer-work");
const E = require("./edit.js"), tall = process.argv.includes("tall"), shape = tall ? "tall" : "wide", [W, HH] = tall ? [1080, 1920] : [1920, 1080];
const font = fs.readFileSync(path.join(ROOT, "3d/vendor/fonts/fredoka-latin-var.woff2")).toString("base64"), k = tall ? 1.0 : 1;
const ring = (r, c) => Array.from({ length: 24 }, (_, i) => `${(Math.cos(i / 12 * Math.PI) * r).toFixed(1)}px ${(Math.sin(i / 12 * Math.PI) * r).toFixed(1)}px 0 ${c}`).join(",");
const css = `@font-face{font-family:Fredoka;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:300 700}
*{box-sizing:border-box;margin:0}html,body{background:transparent;width:${W}px;height:${HH}px;overflow:hidden;font-family:Fredoka;font-weight:700}
#s{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.big{font-size:${tall ? 124 : 128}px;line-height:1.0;color:#fff;letter-spacing:.005em;text-shadow:${ring(9, "#2b1b2e")},${ring(5, "#2b1b2e")},0 16px 0 #2b1b2e,0 22px 34px rgba(20,8,30,.45)}
.big b{color:#FFC62B}.tag{font-size:${tall ? 62 : 56}px;line-height:1;color:#2b1b2e;background:#FFF8EE;border-radius:999px;padding:18px 40px 20px;box-shadow:0 8px 0 rgba(43,27,46,.9),0 18px 40px rgba(20,8,30,.35)}
.film,.film2{font-family:'Liberation Serif','Times New Roman',serif;line-height:1.12;color:#EDE7DB}.film{font-weight:700;letter-spacing:.09em;font-size:${tall ? 116 : 112}px}.film2{font-weight:400;letter-spacing:.03em;font-size:${tall ? 74 : 62}px;color:#BDB6A8}
.polite,.strip{font-family:'Liberation Serif','Times New Roman',serif;font-weight:400;font-size:${tall ? 74 : 60}px;line-height:1;color:#4a4640}.strip{background:rgba(237,232,220,.96);padding:20px 38px 22px;box-shadow:0 6px 24px rgba(20,8,30,.28)}
.card{font-size:${tall ? 118 : 132}px;line-height:1.02;color:#FFF8EE}
.logo{display:inline-flex;flex-direction:column;align-items:flex-start}
.l1{font-size:${tall ? 280 : 270}px;line-height:.86;letter-spacing:.01em;color:#FF3D8B;transform:rotate(-4deg);text-shadow:${ring(11, "#fff")},${ring(6, "#fff")},0 20px 0 #fff,0 27px 0 #AD1457,0 31px 0 #AD1457,0 46px 60px rgba(20,8,30,.4)}
.l2{margin:26px 0 0 26px;font-size:${tall ? 110 : 106}px;line-height:1;letter-spacing:.08em;color:#fff;background:#2b1b2e;padding:16px 44px 22px;border-radius:32px;transform:rotate(-4deg) skewX(-6deg);box-shadow:0 11px 0 #120a18,0 28px 50px rgba(20,8,30,.35)}
.l3{position:relative;margin:-58px ${tall ? 70 : 62}px 0 0;align-self:flex-end;font-size:${tall ? 58 : 52}px;padding:6px 32px;background:#FFC62B;color:#2b1b2e;transform:rotate(8deg);box-shadow:0 8px 0 #C99A12;letter-spacing:.1em;border-radius:999px}
.jtext{display:flex;align-items:center;gap:26px;background:rgba(255,255,255,.97);color:#2b1b2e;border-radius:46px 46px 46px 12px;padding:22px 44px 24px 24px;text-align:left;box-shadow:0 12px 34px rgba(0,0,0,.32);font-weight:600;font-size:${tall ? 60 : 56}px;line-height:1.08}
.jtext b{display:block;font-size:${tall ? 38 : 34}px;color:#E91E63;letter-spacing:.05em;margin-bottom:4px}.jtext i{flex:none;width:${tall ? 124 : 112}px;height:${tall ? 124 : 112}px;border-radius:50%;background:#FFD9E8;overflow:hidden;display:block}.jtext i svg{width:100%;height:100%;display:block}
.play{font-size:${tall ? 84 : 74}px;line-height:1;color:#fff;background:#E91E63;border-radius:44px;padding:28px 56px 34px;box-shadow:0 12px 0 #AD1457,0 30px 60px rgba(20,8,30,.4)}.play b{color:#FFE7A8}`;
// a text from Ima: the game's own card (journey/phone.js › .jtext) with her drawn face (phone/faces.js), big enough for a phone in a hand
const FACES = fs.readFileSync(path.join(ROOT, "3d/js/features/phone/faces.js"), "utf8"), IMA = new Function(FACES.replace(/^import .*$/gm, "").replace(/^export /gm, "") + "\nreturn face;")()("ima");
const text = t => `<div class="jtext"><i>${IMA}</i><p><b>IMA</b>${(tall && t.tall) || t.text}</p></div>`;
const html = t => t.kind === "text" ? text(t) : t.kind === "logo" ? `<div class="logo"><span class="l1">LULU'S</span><span class="l2">ROAD TRIP</span><span class="l3">2.0</span></div>` : `<div class="${t.kind || "big"}">${(tall && t.tall) || t.text}</div>`;
(async () => {
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: HH } });
  for (const [id, t] of Object.entries(E.TITLES)) {
    const dir = path.join(WORK, `titles-${shape}`, id); fs.mkdirSync(dir, { recursive: true }); const y = (tall && t.yTall != null ? t.yTall : t.y) * HH;
    await p.setContent(`<style>${css}</style><div id="s"><div id="x" style="position:absolute;top:${y}px;left:50%;width:max-content;max-width:${W * 0.94}px;transform:translate(-50%,-50%)">${html(t)}</div></div>`); await p.evaluate(() => document.fonts.ready);
    const slide = t.kind === "text", dull = /polite|strip|film/.test(t.kind || ""), n = slide ? 9 : /film/.test(t.kind || "") ? 12 : dull ? 5 : t.still ? 1 : 10;
    for (let i = 0; i < n; i++) {      // (in with a small overshoot, as the game's own cards pop)
      const u = n === 1 ? 1 : (i + 1) / n, s = u === 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, o = Math.min(1, u * 3);
      if (dull) await p.evaluate(u => { document.getElementById("x").style.opacity = u; }, u); else if (slide) await p.evaluate(u => { const x = document.getElementById("x"); x.style.opacity = Math.min(1, u * 2.5); x.style.transform = `translate(calc(-50% - ${(1 - u) ** 3 * 1100}px),-50%)`; }, u); else await p.evaluate(([s, o]) => { const x = document.getElementById("x"); x.style.opacity = o; x.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * s})`; }, [s, o]); await p.screenshot({ path: path.join(dir, String(i).padStart(5, "0") + ".png"), omitBackground: true });
    }
  }
  await b.close(); console.log("titles", shape, Object.keys(E.TITLES).join(" "));
})();
