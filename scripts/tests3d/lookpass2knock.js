// 🚪 LOOKPASS2 KNOCK (ci/lookpass2-knock + ci/polish6-knock, 2026-12-16) — EVERY DOOR KNOCK IS A CLEAN SHOT.
// At a door whose stoop has its own wall + railing (and a kerb tree), none of the talk camera's usual heights fitted, it
// gave up to the play camera behind her and the person at the door could stand behind their stoop (camfix DOOR KNOCK #30
// on a CI run: 58% hidden). lookpass2 tried the same ring higher; the coordinator turned its door-147 shot down: a tree
// crown a third of the picture, Lulu cut by the box. core/talkcam.js now also judges a shot by what the PICTURE shows —
// leaves count (the walking camera's see-through doesn't help a still two-shot), both faces fully on screen, clear of the
// dialogue box + the HUD, no crown filling the foreground.
//   A seeded draw of doors in Midwood AND Lakewood (P6K_DOORS a town, default 10), both phone shapes (390×844, 844×390);
//   each knock is judged in the browser on the picture as drawn:
//   • CLEAN — the two-shot is up (w ≥ 0.9); nothing solid or leafy between the lens and either face (rays to 5 points of
//     each face: centre, cheeks ±9 cm, forehead, chin — from the middle of the head, so a thing ≤ 35 cm in front of
//     the point is the head's own doorway; see-through leaves count); both faces whole inside the screen, under the HUD, above the dialogue box;
//     leaves nearer than the pair cover ≤ 8 % of the picture
//   • FALLBACK — no two-shot (an over-the-shoulder / a single on them, or the play camera) and the person at the door
//     ≤ 15 % hidden (leaves count, except what the see-through doesn't draw at all right at the lens: SEE_NEAR)
//   • BAD — anything else
//   Checks: no BAD shot; no leaves in a two-shot's lens; the sweep knocked at ≥ 20 doors a shape.
//   P6K_SEED=<n> the draw · P6K_PICS=<tag> → 3d/docs/qa/polish6-raw/knock-<tag>-<town>-<view>-door<i>.png (+ rows JSON)
//   P6K_TOWNS=midwood,lakewood · P6K_VIEWS=up,side · P6K_EXTRA=midwood:147,30 (named doors after the draw)
const fs = require("fs"), path = require("path");
const PICS = process.env.P6K_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "polish6-raw");
const N = process.env.P6K_DOORS != null ? +process.env.P6K_DOORS : 10;
const EXTRA = process.env.P6K_EXTRA != null ? process.env.P6K_EXTRA : "midwood:147,30";
const SEED = +process.env.P6K_SEED || 6;
const TOWNS = (process.env.P6K_TOWNS || "midwood,lakewood").split(",");
const VIEWS = (process.env.P6K_VIEWS || "up,side").split(",");
const SIZE = { up: [390, 844], side: [844, 390] };

// the HUD pieces a face must stay clear of (scripts/tests3d/hudfit.js's names)
const HUD = ["#hud .hud-tl .pill", "#tripLabel", "#pauseBtn", "#phoneBtn", "#slot-left > *", "#slot-right > *", "#slot-center > *", "#objLine > *", "#slot-bottom .prompt", "#dialog.open .box"];

const JUDGE = `(() => { const L3 = window.__lulu3d, ctx = L3.ctx, THREE = window.__THREE, cam = ctx.camera, scene = ctx.scene, T = ctx.talkcam;
  cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
  const W = innerWidth, H = innerHeight;
  const L = ctx.foot.obj, Pq = T.partner || (window.__DLG && window.__DLG.opts && window.__DLG.opts.person) || null;
  let P = Pq && (Pq.p ? Pq.p.obj : Pq.obj && Pq.obj.isObject3D ? Pq.obj : Pq.isObject3D ? Pq : null);
  // (no two-shot: the person who answered stands in the doorway — features/homes answerAt adds them to the scene there)
  if (!P && window.__door) { let bd = 1.6; for (const o of scene.children) { if (o === L || !o.visible) continue; const d = Math.hypot(o.position.x - window.__door.x, o.position.z - window.__door.z); if (d >= bd) continue; let sk = false; o.traverse(x => { if (x.isSkinnedMesh) sk = true; }); if (sk) { bd = d; P = o; } } }
  const mineOf = root => x => { for (let n = x; n; n = n.parent) if (n === root) return true; return false; };
  const isL = mineOf(L), isP = P ? mineOf(P) : () => false;
  // (what the see-through doesn't draw right at the lens — core/seethrough.js SEE_NEAR: a leaf inside full × leaf m, a
  //  Midwood porch frame inside full × frame[0] m, a sign inside full m; the flag rides on the vertex colour's red)
  const N = window.__SEE_NEAR || { full: 1.3, leaf: 1.6, frame: [3.54, 1.885] };
  const goneAt = h => { const x = h.object, m = Array.isArray(x.material) ? x.material[0] : x.material; const st = m && m.userData && m.userData.seeThrough; if (!st) return 0;
    if (st === "all") return N.full * N.leaf; const col = x.geometry && x.geometry.attributes.color; if (!col || !h.face) return 0; const r = col.getX(h.face.a);
    return r >= 15.5 ? N.full * N.frame[0] : r >= 7.5 ? N.full : r >= 3.5 ? N.full * N.leaf : 0; };
  const leafy = (h) => { const x = h.object, m = Array.isArray(x.material) ? x.material[0] : x.material; if (!m || !m.userData || !m.userData.seeThrough) return false;
    if (m.userData.seeThrough === "all") return true; const col = x.geometry && x.geometry.attributes.color; return !!(col && h.face && col.getX(h.face.a) > 3 && col.getX(h.face.a) < 6); };
  const rc = new THREE.Raycaster(), dir = new THREE.Vector3();
  /** The first thing in the picture on the ray from the lens toward p (people at the door / her own body skipped). */
  const first = (p, far) => { dir.subVectors(p, cam.position); const D = dir.length(); dir.normalize(); rc.set(cam.position, dir); rc.near = 0.05; rc.far = far != null ? far : D; rc.camera = cam;
    const hits = []; for (const ch of scene.children) { try { rc.intersectObject(ch, true, hits); } catch (e) {} } hits.sort((a, b) => a.distance - b.distance);
    for (const h of hits) { const x = h.object, m = Array.isArray(x.material) ? x.material[0] : x.material;
      if (isL(x) || isP(x) || x.isSprite || x.isPoints || x.isLine || !m || m.colorWrite === false || x.name === "lifePuffs" || x.userData.depthTwin) continue;
      let vis = true; for (let q = x; q; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) continue;
      if (x.isInstancedMesh && x.count === 0) continue;
      const lf = leafy(h);
      if (!lf && m.transparent && m.opacity < 0.6) continue;
      const R = T.roots; const inR = !R || R.includes(x) ? "" : "!";
      return { d: h.distance, D, leaf: lf, gone: h.distance < goneAt(h), n: inR + ((x.name || (x.parent && x.parent.name) || "?") + "|" + (m.name || "")).slice(0, 28) }; }
    return null; };
  const headOf = o => { const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(new THREE.Vector3()); return { c: new THREE.Vector3(c.x, b.max.y - 0.14, c.z), b }; };
  // the HUD's rects (+ the dialogue box)
  const rects = []; for (const sel of ${JSON.stringify(HUD)}) for (const e of document.querySelectorAll(sel)) {
    let hid = false; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) { hid = true; break; } }
    if (hid) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue; rects.push({ s: sel, l: r.left, t: r.top, r: r.right, b: r.bottom }); }
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  /** A face: 5 points (centre, ±side, crown, chin) → on screen whole + clear of the HUD? + what's between the lens and it. */
  const face = (o) => { if (!o) return null; const { c } = headOf(o); const pts = [c.clone(), c.clone().addScaledVector(right, 0.09), c.clone().addScaledVector(right, -0.09), c.clone().setY(c.y + 0.1), c.clone().setY(c.y - 0.11)];
    let off = 0, hud = [], block = [], leaf = 0, nVis = 0; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { const s = p.clone().project(cam); if (s.z > 1) { off++; continue; } const px = (s.x + 1) / 2 * W, py = (1 - s.y) / 2 * H;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      if (px < 2 || px > W - 2 || py < 2 || py > H - 2) off++;
      const f = first(p); if (f && f.D - f.d > 0.35) { block.push(f.n + "@" + (f.D - f.d).toFixed(1)); if (f.leaf) leaf++; if (!f.gone) nVis++; } }
    for (const r of rects) if (x1 > r.l + 2 && x0 < r.r - 2 && y1 > r.t + 2 && y0 < r.b - 2) hud.push(r.s);
    return { off, hud: [...new Set(hud)], block: [...new Set(block)], nb: block.length, nVis, leaf, c, px: [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)] }; };
  const me = face(L), them = face(P);
  // how much of the person at the door is hidden (12 points waist → head, leaves count; their own doorway within 0.6 m isn't)
  const hidden = (o, vis) => { if (!o) return null; const b = new THREE.Box3().setFromObject(o); let hit = 0, n = 0;
    for (let iy = 0; iy < 4; iy++) for (let ix = 0; ix < 3; ix++) { const p = new THREE.Vector3(b.min.x + (b.max.x - b.min.x) * (0.2 + 0.3 * ix), b.min.y + (b.max.y - b.min.y) * (0.5 + 0.14 * iy), b.min.z + (b.max.z - b.min.z) * (0.2 + 0.3 * ix));
      const s = p.clone().project(cam); n++; if (s.z > 1 || Math.abs(s.x) > 1 || Math.abs(s.y) > 1) { hit++; continue; }
      const f = first(p); if (f && f.D - f.d > 0.6 && !(vis && f.gone)) hit++; }
    return n ? +(hit / n).toFixed(2) : 1; };
  // leaves nearer than the pair across the picture (a crown filling the foreground)
  let fg = 0, nfg = 0; const pd = me && them ? (cam.position.distanceTo(me.c) + cam.position.distanceTo(them.c)) / 2 : cam.position.distanceTo(L.position);
  const ndc = new THREE.Vector3();
  for (let iy = 0; iy < 9; iy++) for (let ix = 0; ix < 14; ix++) { ndc.set(-1 + (ix + 0.5) / 7, -1 + (iy + 0.5) / 4.5, 0.5).unproject(cam); nfg++;
    const f = first(ndc.clone().sub(cam.position).normalize().multiplyScalar(pd).add(cam.position), pd - 0.3); if (f && f.leaf) fg++; }
  const w = +T.w.toFixed(2), fgLeaves = +(fg / nfg).toFixed(2), hid = hidden(P), hidVis = hidden(P, true);
  const two = w >= 0.9 && T.kind !== "ots", ots = w >= 0.9 && T.kind === "ots";
  const faceOk = f => f && !f.off && !f.hud.length && !f.nb;
  // (a FALLBACK is judged on what it shows of THEM: leaves the picture doesn't draw — right at the lens — don't hide anyone)
  const faceSeen = f => f && !f.off && !f.hud.length && !f.nVis;
  // (an over-the-shoulder on them, or the play camera: a FALLBACK — fine if the person at the door is in clear view)
  let kind = !P ? "nobody" : two ? (faceOk(me) && faceOk(them) && fgLeaves <= 0.08 ? "clean" : "bad") : (hidVis != null && hidVis <= 0.15 && (!ots || faceSeen(them)) ? "fallback" : "bad");
  const why = []; if (two) { for (const [k, f] of [["lulu", me], ["them", them]]) { if (!f) { why.push(k + " missing"); continue; } if (f.off) why.push(k + " off-screen " + f.off); if (f.hud.length) why.push(k + " under " + f.hud.join("+")); if (f.nb) why.push(k + " blocked " + f.block.join(",")); }
    if (fgLeaves > 0.08) why.push("leaves fill " + Math.round(fgLeaves * 100) + "%"); } else { if (!(hidVis <= 0.15)) why.push("them hidden " + hidVis); if (ots && !faceSeen(them)) why.push("ots: their face " + JSON.stringify(them && { off: them.off, hud: them.hud, block: them.block })); }
  // (badness for "the worst shot": a bad one first, then by how wrong)
  const worst = (kind === "bad" ? 10 : 0) + (me ? me.nb + me.off + me.hud.length : 3) + (them ? them.nb + them.off + them.hud.length : 3) + fgLeaves * 10 + (two ? 0 : (hid || 0) * 10);
  // (a broken camera — NaN, a black picture — is never "clean": every ray from it misses)
  const cp = cam.position.toArray().concat(cam.quaternion.toArray());
  if (!cp.every(Number.isFinite)) { kind = "bad"; why.push("camera not a number " + JSON.stringify(cp)); }
  return { w, cam: ots ? "ots" : two ? "two" : "play", camPos: cp.slice(0, 3).map(v => +(+v).toFixed(2)), kind, why, fgLeaves, hid, hidVis, leafInLens: two && ((me && me.leaf) || (them && them.leaf)) ? 1 : 0, me: me && { px: me.px, block: me.block, hud: me.hud, off: me.off }, them: them && { px: them.px, block: them.block, hud: them.hud, off: them.off }, worst: +worst.toFixed(2), stats: T.stats && T.stats.last };
})()`;

module.exports = {
  name: "lookpass2knock",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  hasTouch: true,
  ...(PICS ? { fast: false } : {}),
  query: "&enable=world,foot,day,town,decor,homes,cardoors,lulu,banter,life,highwaylook,storefronts,interiors,exits,atmos",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(10);
    await t.L(`import("three").then(m => (window.__THREE = m, import("./js/core/dialog.js"))).then(d => (window.__DLG = d.DLG, import("./js/core/seethrough.js"))).then(m => (window.__SEE_NEAR = m.SEE_NEAR, 1))`);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
    const hush = `(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`;
    await g(hush);
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    const rows = [];
    for (const town of TOWNS) {
      if (town !== "midwood") {
        await g(`(ctx.foot.active && ctx.foot.end("test"), L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.load("${town}"), true)`);
        await t.until(`__lulu3d.ctx.town.loaded("${town}")`, `${town}'s models`, 120000);
        await g(`(ctx.town.enter({ town: "${town}", speed: 0 }), true)`);
        if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}"`, `in ${town}`, 60000)) continue;
        await t.frames(20);
        await g(`ctx.foot.start("droveOff", { noIntro: true })`);
        if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) continue;
        await g(hush);
      }
      const all = await g(`ctx.homes.homes().map((h, i) => (h.status === null && h.ap ? i : -1)).filter(i => i >= 0)`);
      let sd = SEED * 7919 + town.length; const rnd = () => ((sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648);
      const doors = []; while (doors.length < Math.min(N, all.length)) { const x = all[Math.floor(rnd() * all.length)]; if (!doors.includes(x)) doors.push(x); }
      // (+ named doors: the coordinator's door 147 (the rejected high shot) and camfix's door 30 — P6K_EXTRA=midwood:147,30)
      for (const part of EXTRA.split(";")) { const [tw, list] = part.split(":"); if (tw === town && list) for (const x of list.split(",").map(Number)) if (all.includes(x) && !doors.includes(x)) doors.push(x); }
      console.log(`   ${town} doors (${all.length}): ${JSON.stringify(doors)}`);
      for (const view of VIEWS) {
        await t.page.setViewportSize({ width: SIZE[view][0], height: SIZE[view][1] });
        for (const i of doors) {
          await g(`(() => { const h = ctx.homes.homes()[${i}], F = ctx.foot.debug.F; F.pos.set(h.ap.x, 0.05, h.ap.z); F.vel && F.vel.set(0, 0, 0); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
          await t.frames(30);
          const ok = await g(`(ctx.homes.debug.force.knock = "meal", ctx.homes.debug.force.scene = "ordinary", ctx.homes.knock(${i}))`);
          if (!ok || !await t.until(`__lulu3d.ctx.dialogOpen`, "someone answers", 20000)) { console.log(`   ${town} ${view} #${i}: no answer`); continue; }
          await t.frames(34);
          await g(`(window.__wS = { w: -1, n: 0 }, true)`);
          await t.until(`(() => { const s = window.__wS, w = __lulu3d.ctx.talkcam.w; s.n = Math.abs(w - s.w) < 0.004 ? s.n + 1 : 0; s.w = w; return s.n >= 12; })()`, "the shot settled", 8000);
          await t.frames(2);
          await g(`(window.__door = ctx.homes.homes()[${i}].door, true)`);
          const r = await g(JUDGE);
          if (!r) continue;
          Object.assign(r, { town, view, door: i });
          rows.push(r);
          if (PICS) { fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `knock-${PICS}-${town}-${view}-door${i}.png`) }); }
          // (the picture as drawn: a black frame is a broken camera, whatever the rays say)
          const lum = await t.L(`new Promise(res => requestAnimationFrame(() => { if (__lulu3d.realFrame) __lulu3d.realFrame(); const c = document.querySelector("canvas"), g2 = document.createElement("canvas"); g2.width = 32; g2.height = 32;
            const x = g2.getContext("2d"); x.drawImage(c, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += d[k] + d[k + 1] + d[k + 2]; res(Math.round(s / (d.length / 4) / 3)); }))`);
          r.lum = lum;
          if (lum < 12) { r.kind = "bad"; r.why.push("black picture"); }
          console.log(`   ${town} ${view} #${i}: ${r.kind.toUpperCase()} w=${r.w} fg=${r.fgLeaves} hid=${r.hid}/${r.hidVis} lum=${r.lum} cam=${r.cam} ${r.why.join("; ")}`);
          for (let q = 0; q < 20 && await g(`ctx.dialogOpen`); q++) {
            const opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent)`);
            if (opts.length) { const j = opts.findIndex(o => /can't stay/.test(o)); await t.L(`document.querySelectorAll("#dialog .opt")[${Math.max(0, j)}].click()`); await t.frames(6); }
            else { await t.tap(0); await t.frames(8); }
          }
          if (await g(`__lulu3d.state !== "footRun"`)) {      // (went in after all: back out)
            await g(`(window.__interiors && window.__interiors.room && window.__interiors.room.leave(), true)`);
            await t.until(`__lulu3d.state === "footRun"`, "back outside", 20000);
          }
          await t.frames(20);
        }
      }
    }
    if (PICS) fs.writeFileSync(path.join(DIR, `knock-${PICS}-rows.json`), JSON.stringify(rows, null, 1));
    const count = k => rows.filter(r => r.kind === k).length;
    console.log(`   TALLY clean ${count("clean")} · fallback ${count("fallback")} · bad ${count("bad")} (of ${rows.length})`);
    for (const view of VIEWS) t.check(`the sweep knocked at ≥ 20 doors ${view} (Midwood + Lakewood)`, rows.filter(r => r.view === view).length >= Math.min(20, N * TOWNS.length), String(rows.filter(r => r.view === view).length));
    const bad = rows.filter(r => r.kind === "bad");
    t.check("no BAD knock shot: a clean two-shot, or the play camera with the person at the door ≤ 15 % hidden", !bad.length, JSON.stringify(bad.slice(0, 6).map(r => `${r.town} ${r.view} #${r.door}: ${r.why.join("; ")}`)));
    const leaves = rows.filter(r => r.leafInLens || (r.w >= 0.9 && r.fgLeaves > 0.08));
    t.check("no leaves in a two-shot's lens (between the lens and a face, or filling the foreground)", !leaves.length, JSON.stringify(leaves.slice(0, 6).map(r => `${r.town} ${r.view} #${r.door}: fg ${r.fgLeaves}`)));
  },
};
