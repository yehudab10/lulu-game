// Story Mode, chapter 5, the second half around "hold it still": from above (features/fivemin/above.js) and the three panes (them.js). `run(t, part, scene)`: part: idle: nobody touches anything · thumb: upright, a finger that pushes, pinches, turns the light and rubs · pad: a controller
// scene: "above" | "them" | "all": from the end of 5.5 (its last beat) through 5.6 and 5.7 to the white picture, in one go.
// In each: nothing nearer to the lens than 0.6 m, what's said is what was done, and whoever does nothing: somebody else does it.
module.exports = async function run(t, part, scene) {
  const origin = new URL(t.page.url()).origin, F = "ctx.five", g = c => t.game(c), has = (w, sec, n = "a") => t.until(`window.__z.${n}.includes("${w}")`, w, sec * 1000), idle = part === "idle";
  await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
  await t.page.evaluate(async part => {
    const A = window.__A = await import("/3d/js/features/fivemin/above.js"), T = window.__T = await import("/3d/js/features/fivemin/them.js"), W = await import("/3d/js/features/fivemin/wrote.js"), { Vector3 } = await import("three"), v = new Vector3(), w = new Vector3(), Z = window.__z = { a: [], b: [], near: 9, who: "", f: 0, d0: 0, pinch: 0, press: 0, share: 0 };
    const I = new W.Ink(); for (let u = 20; u < 200; u += 30) for (let k = 0; k < 12; k++) I.add(u + k, -5 + k * 0.8, k === 0); window.__ink = I.text;
    const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) }; if (part === "pad") navigator.getGamepads = () => [pad, null, null, null];
    const el = document.querySelector("canvas"), ev = (n, x, y, id = 51) => el.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: id, clientX: x, clientY: y })), btn = on => { pad.buttons[0].pressed = on; pad.buttons[0].value = on ? 1 : 0; };
    const spot = (n, th) => { w.set(60 * Math.sin(th), 0, -60 * Math.cos(th)).project(n.S.set.camera); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; }, measure = (n, list) => { for (const [k, o] of list) if (o && o.visible) { o.updateWorldMatrix(true, true); o.traverse(m => { let on = m; while (on && on !== o) { if (!on.visible) return; on = on.parent; } const p = m.isMesh && !m.isSkinnedMesh && m.geometry.attributes.position; if (p) for (let i = 0; i < p.count; i += 7) { const d = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).distanceTo(n.S.set.camera.position); if (d < Z.near) { Z.near = d; Z.who = k; } } }); } };
    const heads = (n, on) => { if (on) for (const f of [n.T.L, n.T.M]) { const d = n.T.headOf(f).distanceTo(n.S.set.camera.position) - 0.25; if (d < Z.near) { Z.near = d; Z.who = "a face"; } } };
    const loop = () => {
      requestAnimationFrame(loop); const a = A.now(), b = T.now(), every = !(Z.f++ % 25);
      if (a) { Z.a = a.log.slice(); Z.hold = a.hold; Z.lies = a.lies; if (every) heads(a, !a.air);
        if (part === "thumb") { if (a.hold === "look" && Z.pinch < 40) { const k = Z.pinch++; if (!k) { Z.d0 = a.free.d; ev("pointerdown", 150, 400, 61); ev("pointerdown", 240, 440, 62); } else if (k < 30) { ev("pointermove", 150 - k * 2, 400 - k * 2, 61); ev("pointermove", 240 + k * 2, 440 + k * 2, 62); Z.d1 = a.free.d; } else if (k === 30) { ev("pointerup", 90, 340, 61); ev("pointerup", 300, 500, 62); } }
          if (a.hold === "beam") { if (!Z.drag) { Z.th = a.th; Z.drag = 1; ev("pointerdown", ...spot(a, Z.th)); } else if (Z.drag < 45) { Z.drag++; Z.th *= 0.9; ev("pointermove", ...spot(a, Z.th)); } else if (Z.drag === 45) { Z.drag++; ev("pointerup", ...spot(a, Z.th)); } } }
        if (part === "pad") { const on = a.hold === "beam" && Math.abs(a.th) > 0.05; if (on) { const p = spot(a, a.th), q = spot(a, a.th * 0.9), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; pad.axes[0] = (q[0] - p[0]) / l * 0.8; pad.axes[1] = (q[1] - p[1]) / l * 0.8; } else pad.axes[0] = pad.axes[1] = 0; } }
      if (b) { Z.b = b.log.slice(); Z.share = b.share; if (every) { heads(b, !b.inside); if (b.inside) measure(b, [["Lulu's arm", b.rags.lulu.g], ["Mirel's arm", b.rags.mirel.g]]); }
        if (part === "thumb") { if (b.on) { const k = Z.rub = (Z.rub || 0) + 1, x = innerWidth * (0.5 + 0.42 * Math.sin(k * 0.21)), y = innerHeight * (0.12 + 0.76 * ((k * 0.004) % 1)); if (!Z.down) { Z.down = 1; ev("pointerdown", x, y); } else ev("pointermove", x, y); } else if (Z.down) { Z.down = 0; ev("pointerup", 200, 400); } else if (b.want && !Z.tapped) { Z.tapped = 1; ev("pointerdown", 200, 500); ev("pointerup", 200, 500); } }
        if (part === "pad") { if (Z.press) { if (!--Z.press) btn(false); } else if (b.on || b.want) { Z.wait = (Z.wait || 0) + 1; if (Z.wait > 34) { Z.wait = 0; Z.press = 5; btn(true); } } } }
    }; loop();
  }, part);
  const first = scene === "them" ? "them" : "above"; await g(`(${F}.talk.log.length = 0, ${F}.begin(5), Object.assign(${F}.facts(), { came: "late", missed: 3, crossed: "honked", crate: ${idle ? 1 : 0}, wrote: ${idle ? `""` : "window.__ink"}, own: 5 }), ${F}.play("${scene === "all" ? "wrote" : first}"))`); if (!await t.until(first === "above" ? `!!window.__A.now()` : `!!window.__T.now()`, "she's in the lamp room", 150000)) return;
  const said = async () => (await g(`${F}.talk.log`)).join(" ");
  if (first === "above") {
    const day = () => t.L(`window.__A.now() && window.__A.now().S.U.uDay.value`), d0 = await day(); for (const w of ["whole", "comes", "beam"]) if (!await has(w, 200)) return; { const d = await day(); t.check("the sun is coming up while one is up there", d > d0 + 0.2, `${d0} ${d}`); } if (part === "thumb") { const z = await t.L(`({ a: window.__z.d0, b: window.__z.d1 })`); t.check("two fingers bring it nearer", z.b < z.a * 0.95, `${z.a} ${z.b}`); }
    if (!await has(idle ? "herself" : "does", 90)) return; for (const w of ["ride", "sun", "second", "honk"]) if (!await has(w, 200)) return; const s = await said(); t.check("rows are rows, and writing is writing", idle ? s.includes("justrows wrongwithrows") : s.includes("bubbebynine ohokay"), s);
    if (!await t.until(`__lulu3d.ctx.five.talk.log.length && !window.__A.now()`, "it's over", 200000)) return;
    { const s = await said(); t.check("and how she said hello", s.includes("givehimlight saidhello droveoverit"), s); }
  }
  if (scene === "all") { if (!await t.until(`__lulu3d.ctx.five.talk.log.includes("lookwhatcame")`, "the five minutes are over", 400000)) return; if (!await t.until(`!!window.__T.now()`, "the morning after", 90000)) return; }
  if (scene !== "above") {
    for (let i = 1; i <= 2; i++) if (!await has("clean" + i, 200, "b")) return; if (!await has("hand", 200, "b")) return; if (!await has(idle ? "shetakes" : "does", 60, "b")) return; if (!await has("clean3", 120, "b")) return; if (!await has("water", 60, "b")) return; if (!await has("white", 90, "b")) return;
    const s = await said(); t.check("she says all of it, in this order", s.includes(`whendry acrossfrom hadabulb ${idle ? "isawit" : "thewholetime"} wouldtheycome soicame dontyoucome anybodycansend wantthem ipromise whatsitnow itsthursday`), s);
    if (!await t.until(`!window.__T.now()`, "the chapter's end", 60000)) return;
  }
  const z = await t.L(`window.__z`); t.check("nothing nearer to the lens than 0.6 m", z.near >= 0.59, `${z.near.toFixed(2)} ${z.who}`);
};
