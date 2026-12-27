#!/usr/bin/env node
// 🎬 node scripts/trailer/film.js <shot,shot…|all> [wide|tall] [--block] [--from s] [--to s]
//   --block   a sparse, small pass (one 960-px picture every 10 frames) + a contact sheet: is the shot right?
//   full      every frame at 1920×1080 / 1080×1920 (HIGH graphics) → <work>/<shape>-<shot>/, encoded to <work>/<shape>-<shot>.mp4 + .wav, frames deleted
// The shots are data: shots.js. TRAILER_WORK = where the pictures go (default: .trailer-work beside the repo's files, never committed).
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { open, film, ROOT } = require("./rig.js"), SHOTS = require("./shots-huge.js");
const A = process.argv.slice(2), block = A.includes("--block"), tall = A.includes("tall"), arg = n => { const i = A.indexOf(n); return i < 0 ? null : A[i + 1]; };
const WORK = process.env.TRAILER_WORK || path.join(ROOT, ".trailer-work"), EVERY = +arg("--every") || 10;
const ids = A[0] === "all" ? Object.keys(SHOTS) : A[0].split(",");
(async () => {
  let bad = 0; fs.mkdirSync(WORK, { recursive: true });
  for (const id of ids) {
    const S = SHOTS[id]; if (!S) { console.log("no shot", id); bad++; continue; }
    const t0 = Date.now(), shape = tall ? "tall" : "wide", name = `${shape}-${process.env.XRAY ? "x-" : ""}${id}${block ? "-block" : ""}`, dir = path.join(WORK, name); fs.rmSync(dir, { recursive: true, force: true });
    const k = block ? 0.5 : 1, [w, h] = tall ? [1080 * k, 1920 * k] : [1920 * k, 1080 * k], dur = (tall && S.durTall) || S.dur, Z = (tall ? S.zoomTall : S.zoom) || (tall ? 0.4 : 0.5);      // (Z: the page's size against the film's: smaller = bigger bubbles)
    let s = null;
    try {
      // (a page of half the size: the game's own bubbles come out as big as on a real screen; drawn at 3×, so every picture is 1.5 × finer than the film: clean edges)
      s = await open(Object.assign({ w: w / (block ? k / Z : 1 / Z), h: h / (block ? k / Z : 1 / Z), scale: block ? 1 : 1.5 / Z, len: dur + 1, quality: block ? "medium" : "high", bloom: !block }, S.open || {}));
      s.block = block; if (!block) await s.g(`(L3.gfx.prCap = L3.gfx.pixelRatio = ${1.5 / Z}, L3.renderer.setPixelRatio(${1.5 / Z}), window.dispatchEvent(new Event("resize")), true)`); await S.setup(s); if (process.env.XRAY) await s.g(`(() => {      // (XRAY=1: the same shot as lines: what the picture is made of)
        const seen = new WeakSet(), hot = ["#ff4f8f", "#46e0d0", "#ffd166", "#8f9bff", "#ffffff"]; let n = 0; const go = root => { root.background = null; root.fog = null; root.traverse(o => { if (o.isSprite || o.isPoints || /sky|cloud|glow|halo|beam|shadow/i.test(o.name || "")) { o.visible = false; return; } if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (q.isSkinnedMesh || (q.userData && (q.userData.personKey || q.userData.person)) || /lulu|person|people|crowd|ped|npc|folk|guest|watcher|diner|body|head|walker/i.test(q.name || "")) return;      /* (people stay people, dressed) */ for (const m of [].concat(o.material)) { if (!m || seen.has(m)) continue; seen.add(m); m.wireframe = true; m.transparent = false; m.depthWrite = true; if (m.map) m.map = null; for (const k of ["normalMap", "roughnessMap", "aoMap", "alphaMap", "emissiveMap", "lightMap"]) if (m[k]) m[k] = null; if (m.color) m.color.set(hot[n % 5]); if (m.emissive) { m.emissive.set(hot[n % 5]); m.emissiveIntensity = 0.55; } m.needsUpdate = true; n++; } }); };
        const each = () => { const r = window.__interiors && window.__interiors.room; if (ctx.state === "interior" && r) go(r.set.scene); else go(ctx.scene); ctx.renderer.setClearColor("#07070c", 1); }; each(); T.upd.push(each); return n; })()`).then(n => console.log("    xray", n)); const ready = ((Date.now() - t0) / 1000).toFixed(0);
      await film(s, { dur, dir, every: block ? EVERY : 1, sound: true });
      console.log(`  ${name}: ready in ${ready} s, filmed in ${((Date.now() - t0) / 1000 - ready).toFixed(0)} s`);
      if (block) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(dir, "%05d.jpg"), "-vf", `scale=${tall ? 216 : 480}:-1,tile=${tall ? "8x2" : "4x4"}`, "-frames:v", "1", path.join(WORK, name + ".jpg")]);
      else { execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(dir, "%05d.jpg"), "-c:v", "libx264", "-preset", "medium", "-crf", "10", "-pix_fmt", "yuv420p", "-color_range", "tv", "-vf", `scale=${w}:${h}:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709`, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", path.join(WORK, name + ".mp4")]); }
      if (fs.existsSync(path.join(dir, "sound.wav"))) fs.copyFileSync(path.join(dir, "sound.wav"), path.join(WORK, name + ".wav"));
      if (!block && !A.includes("--keep")) fs.rmSync(dir, { recursive: true, force: true });
    } catch (e) { bad++; console.log(`  ${name} FAILED:`, String(e.message).slice(0, 600)); if (s) await s.page.screenshot({ path: path.join(WORK, name + "-failed.jpg"), type: "jpeg", quality: 70 }).catch(() => 0); }
    if (s) { if (s.errors.length) console.log("  errors:", [...new Set(s.errors)].slice(0, 3).join(" | ").slice(0, 700)); await s.close(); }
  }
  process.exit(bad ? 1 : 0);
})();
