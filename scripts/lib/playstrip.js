// 🎞️ A VISIT AS A STRIP (SMOKE3D_STRIP=<dir>): while a test file plays, a small picture about every half second of game time, with what is being said under it, and a
// list of what an eye may miss: somebody in view who jumps or spins in one frame, a line that comes back within a minute, two lines on top of each other. It only
// looks: nothing in the game is changed, no check goes red. Sheets: scripts/lib/playstrip.py <dir>
const fs = require("fs"), path = require("path");
function inPage(EVERY) {
  const raf = window.requestAnimationFrame.bind(window), S = window.__strip = { last: -99, prev: new Map(), folk: [], folkF: -99, live: new Set(), said: new Map(), cam: null, f: -1 };
  const send = (k, d) => { try { window.__stripOut(k, d); } catch (e) { /* the page is going */ } };
  const lines = (L3, ctx) => { const out = [], d = document.querySelector("#dialog:not(.hidden)"); if (d && ctx.dialogOpen) { const t = d.querySelector(".text"), n = d.querySelector(".name"); if (t) out.push([(n ? n.textContent.trim() + ": " : "") + t.textContent.trim(), "dialog"]); }
    const rt = window.__interiors && window.__interiors.room; if (rt && !rt.disposed && rt.bubbles) for (const b of rt.bubbles.list) if (!b.gone && b.t > 0) out.push([b.shown || b.text, "room", b]);
    for (const e of document.querySelectorAll(".foot-bubble, .bubble3d, [class*=bubble]")) { if (!e.offsetParent || +getComputedStyle(e).opacity < 0.3) continue; const t = e.textContent.trim(); if (t && t.length < 160) out.push([t, "street", e]); } return out; };
  const watch = (L3, ctx) => {
    const f = L3.frames; if (f === S.f || !(f > 0)) return; const df = Math.max(1, f - S.f); S.f = f;
    const rt = window.__interiors && window.__interiors.room, inRoom = L3.state === "interior" && rt && rt.set, scene = inRoom ? rt.set.scene : ctx.scene, cam = inRoom ? rt.set.camera : ctx.camera; if (!scene || !cam || !cam.position) return;
    if (f - S.folkF > 20 || S.scene !== scene) { S.folkF = f; S.scene = scene; S.folk = []; scene.traverse(o => { if (o.userData && o.userData.personKey) S.folk.push(o); }); }
    const V = cam.position.constructor, cp = cam.position.clone(), cq = cam.quaternion.clone(), cut = !S.cam || S.cam.p.distanceTo(cp) > 0.8 * df || S.cam.q.angleTo(cq) > 0.5; S.cam = { p: cp, q: cq }; const next = new Map(), v = new V();
    for (const o of S.folk) { let vis = !!o.parent; for (let p = o; p && vis; p = p.parent) if (!p.visible) vis = false; if (!vis) continue; o.getWorldPosition(v); const p = v.clone(), was = S.prev.get(o); next.set(o, { p, h: o.rotation.y }); if (!was || cut || df > 3) continue;
      const m = Math.hypot(p.x - was.p.x, p.z - was.p.z), up = Math.abs(p.y - was.p.y), turn = Math.abs(Math.atan2(Math.sin(o.rotation.y - was.h), Math.cos(o.rotation.y - was.h))), dist = p.distanceTo(cp); if (dist > 16) continue; v.y += 1; const s = v.clone().project(cam); if (s.z > 1 || Math.abs(s.x) > 1.05 || Math.abs(s.y) > 1.2) continue;
      if (m > 0.45 * df || up > 0.5 * df || turn > 1.4 * df) send("flag", { f, k: m > 0.45 * df ? "slides " + m.toFixed(1) + " m" : up > 0.5 * df ? "up/down " + up.toFixed(1) + " m" : "spins " + Math.round(turn * 57) + "°", who: o.userData.personKey + (o.name && o.name !== "Scene" ? " " + o.name : ""), st: L3.state, at: dist.toFixed(1) }); }
    S.prev = next;
    if (f % 5 < df) { const L = lines(L3, ctx), now = new Set(L.map(l => l[0])); for (const [t, k] of L) if (!S.live.has(t) && k !== "dialog") { const was = S.said.get(t); if (was != null && f - was > 45 && f - was < 1800) send("flag", { f, k: "said again after " + Math.round((f - was) / 30) + " s", who: t.slice(0, 80), st: L3.state }); S.said.set(t, f); }
      for (const t of now) if (S.said.has(t)) S.said.set(t, f); S.live = now; const R = L.filter(l => l[1] === "room" && l[2].rect && l[2].mat && l[2].mat.opacity > 0.5).map(l => [l[0], l[2].rect]); for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i][1], b = R[j][1], x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (x > 0.05 && y > 0.05) send("flag", { f, k: "two lines on each other", who: R[i][0].slice(0, 40) + " | " + R[j][0].slice(0, 40), st: L3.state }); } }
  };
  window.requestAnimationFrame = fn => raf(ts => { fn(ts); const L3 = window.__lulu3d, ctx = L3 && L3.ctx, r = ctx && ctx.renderer; if (!r) return;
    if (!r.__strip) { const o = r.render; r.render = function (...a) { S.drew = L3.frames; return o.apply(this, a); }; r.__strip = 1; } try { watch(L3, ctx); } catch (e) { /* mid-change */ }
    if (S.drew !== L3.frames || L3.frames - S.last < EVERY && L3.frames >= S.last || L3.state === "title") return; S.last = L3.frames;
    try { const c = r.domElement, w = c.height > c.width ? 150 : 250, h = Math.round(w * c.height / c.width), cv = S.cv || (S.cv = document.createElement("canvas")); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.drawImage(c, 0, 0, w, h); send("cell", { f: L3.frames, st: L3.state, say: lines(L3, ctx).map(l => l[0]).join(" / ").slice(0, 130), prompt: (document.querySelector("#slot-bottom .prompt") || {}).textContent || "", img: cv.toDataURL("image/jpeg", 0.72) }); } catch (e) { /* */ } });
}
module.exports = async function strip(page, dir, name) {
  const D = path.join(dir, name); fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); let n = 0; const out = fs.createWriteStream(path.join(D, "cells.jsonl")), flags = fs.createWriteStream(path.join(D, "flags.txt"));
  await page.exposeFunction("__stripOut", (k, d) => { if (k === "flag") return void flags.write(`#${n} f${d.f} ${d.st}: ${d.k}: ${d.who}${d.at ? " (" + d.at + " m off)" : ""}\n`); if (n >= 900) return; const f = String(n++).padStart(4, "0") + ".jpg"; fs.writeFileSync(path.join(D, f), Buffer.from(d.img.split(",")[1], "base64")); out.write(JSON.stringify({ i: f, f: d.f, st: d.st, say: d.say, prompt: d.prompt.trim().slice(0, 40) }) + "\n"); });
  await page.addInitScript(inPage, +process.env.SMOKE3D_STRIP_EVERY || 15);
};
