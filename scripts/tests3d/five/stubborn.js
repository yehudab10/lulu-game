// Story Mode: PEOPLE WHO DON'T PLAY THE WAY ONE SHOULD (every scene of season 1, and season 2's first two chapters). `(name, who, chapter, { dev, wide, from, to })`: one of them plays one chapter from its first scene (or from … to), one scene after the other.
//   who   "nobody": no hand on anything · "hand": presses the ✋ a moment after it's there and answers what she's asked (the two we measure the others by)
//         "same": the first button there is, over and over, nothing else · "middle": hammers the middle of the screen · "held": one finger down all the time, the stick in one direction, also into a wall
//         "rests": one finger lies on the middle of the screen, and stays there; and in the second chapter's kitchen on the pan (newbutton.js)
//         "left" / "right": as "held", that way (touch only)
//         "wrong": drives and walks the wrong way, and stays there · "away": plays as "hand" does, but in the middle of a line pauses, turns the phone, looks at something else and comes back
//   dev   "touch" · "pad" · "keys"
// Everything is measured in the scene's own seconds. Nobody may be in a scene more than LATE seconds longer than somebody who does it right (page: a script of the test's own, run before the first scene) (BY, below: the quicker of nobody and hand; measured, `ROW … nobody|hand`). Whoever is, is given MORE seconds, a picture is
// saved, and the next scene begins by itself, so that one bad scene doesn't hide the ones behind it.
// One line of the output per scene: ROW | chapter | scene | who | dev | seconds | over | still: the longest nothing moved in the picture (when) | dull: the longest without a line, another picture or another hand (when) | gone: the longest without Lulu (or her car) in the picture (when) | twice: lines | wrong: errors | where it was
// FIVE_WHO="<who> <chapter> <dev> [wide]" somebody else, FIVE_FROM / FIVE_TO=<beat id> another stretch, FIVE_CAP=<seconds> another limit for every scene; FIVE_PROBE=<code> is asked where somebody is stuck, FIVE_DT=0.05 the longest step a slow phone ever takes (app.js).
const J = JSON.stringify, LATE = 60, MORE = 60, NEW = 400;
/** The scenes, in the order in which somebody comes through who never does anything. */
const WAY = {
  1: ["nice", "dish", "night", "window", "street", "garage", "road", "hitch", "ride", "foot", "climb", "bulb", "round", "outside"],
  2: ["townout", "ima", "puddle", "puddleold", "puddledry", "doors", "fraidy", "leibish2", "glasses", "second", "parking"],
  3: ["bench", "answer", "five", "spot", "gold", "sheets", "chase", "getz", "minutes", "ring", "hundred", "chain"],
  4: ["uptown", "steps", "strings", "windows", "closet", "bunim", "resting", "sheresting", "earring", "couch"],
  5: ["trail", "east", "light", "ride", "row", "write", "wrote", "above", "hold", "them"],
  6: ["everybody", "behindthem", "lastrise", "promise", "bigwater", "bagel", "movie", "ramp", "soup", "turnoff", "whohas", "whodrive", "thirtynine", "avenuek", "comein"],
  7: ["hmlamp", "hmpaper", "hmlobby", "hmlift", "hmempty", "hmcouch", "hmcupboard", "hmwall", "hmhook", "hmrooms", "hmsign"],
  8: ["hmbell", "hmseats", "hmglasses", "hmtow", "hmforty", "hmbutton", "hmcar"],
};
/** What's written down by the time she's there. */
const FACTS = { 1: {}, 2: {}, 3: {}, 4: { came: "late", crossed: "honked", cake: "four" }, 5: { came: "late", crossed: "honked", cake: "four", ticket: 1, missed: 3 }, 6: { came: "with", cake: "six", ticket: 1, earring: "bubbe", missed: 3, crossed: "honked", crate: 1, waited: "again" }, 7: {}, 8: {} };
/** Seconds a scene takes somebody who does it right. */
const BY = {
  1: { nice: 378, dish: 84, night: 49, window: 52, street: 35, garage: 137, road: 112, hitch: 18, ride: 235, foot: 18, climb: 72, bulb: 43, round: 54, outside: 95 },
  2: { townout: 166, ima: 70, puddle: 61, puddleold: 55, puddledry: 105, doors: 24, fraidy: 33, leibish2: 35, glasses: 28, second: 62, parking: 72 },
  3: { bench: 40, answer: 16, five: 321, spot: 62, gold: 23, sheets: 10, chase: 5, getz: 61, minutes: 121, ring: 88, hundred: 118, chain: 130 },
  4: { uptown: 42, steps: 67, strings: 36, windows: 115, closet: 234, bunim: 109, resting: 49, sheresting: 69, earring: 274, couch: 72 },
  5: { trail: 123, east: 100, light: 82, ride: 97, row: 74, write: 35, wrote: 31, above: 89, hold: 239, them: 162 },
  6: { everybody: 26, behindthem: 17, lastrise: 14, promise: 53, bigwater: 155, bagel: 58, movie: 20, ramp: 35, soup: 52, turnoff: 229, whohas: 48, whodrive: 22, thirtynine: 87, avenuek: 25, comein: 194 },
  7: { hmlamp: 25, hmpaper: 26, hmlobby: 50, hmlift: 46, hmempty: 65, hmcouch: 39, hmcupboard: 28, hmwall: 40, hmhook: 129, hmrooms: 192, hmsign: 34 },
  8: { hmbell: 29, hmseats: 70, hmglasses: 25, hmtow: 136, hmforty: 50, hmbutton: 115, hmcar: 41 },
};
/** NOT A TARGET. Seconds more than LATE for three scenes that were looked at and left as they are: they end, but late, and are to be looked at again after the opening. In brackets: somebody who does it right. */
const LONG = {
  townout: 60,          // the brake held: 264 to 265 s here, and not yet through after 286 on GitHub, before the brake stopped counting as news (166). After whatsoup the car drives by itself, at 7.6 m/s, for 85 s without a line: why its way is so long hasn't been looked into
  bigwater: 30,         // the stick held 241 s, the wrong way 217 s (155; nobody at all 172): the ring's clocks run for whoever does something, only twice as long (bigwater.js, 2 x WAIT)
  hold: 180,            // whoever goes on doing anything: still there after 359 s (239). On purpose: letting go is doing nothing, and it ends by itself after HOLD.five = 300 s alone in it
};
/** Said as often as it happens, on purpose. */
const MAY = ["tapefive", "holdit", "doingit", "goright", "goleft", "lonely", "newcar", "weheard", "goon", "kickit", "kicklower"];
const PAGE = `(async (who, dev) => { const D = "/3d/js/features/fivemin/", [{ ctx, hook }, { input }, talk, ASK, G, ...M] = await Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/input.js"), import(D + "talk.js"), import(D + "choice.js"), import(D + "guard.js"), ...["above", "avenuek", "bench", "closet", "comein", "drive", "east", "eighth", "everybody", "hold", "lastrise", "late", "minivan", "overcars", "parking", "puddle", "resting", "ride", "ringbench", "ringhall", "ringstreet", "strings", "them", "thirtyeight", "thirtynine", "townout", "trail", "uptown", "whodrive", "windows", "write", "bigwater", "couch", "dish", "doors", "earring", "garage", "kitchen", "night", "rope", "sealine", "second", "tower"].map(m => import(D + m + ".js"))]);
  const S = ctx.five.S, V = ctx.camera.position.clone().constructor, _v = new V(), _f = new V(), W = window.__odd = { rows: [], on: true, bad: [], cur: null, asked: 0, M };
  addEventListener("unhandledrejection", e => W.bad.push(String(e.reason && e.reason.stack || e.reason).slice(0, 300)));
  // ── her hands ──
  const pads = navigator.getGamepads(), P = window.__pad; if (dev !== "pad") navigator.getGamepads = () => [null, null, null, null];
  const vis = e => { if (!e || !e.checkVisibility() || e.disabled) return false; let o = 1; for (let q = e; q && q.nodeType === 1; q = q.parentElement) { const c = getComputedStyle(q); o *= +c.opacity; if (q === e && c.pointerEvents === "none") return false; } return o > 0.4; };
  const down = {}; const ev = (el, n, x, y, id) => el.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerType: "touch", isPrimary: true, pointerId: id, clientX: x, clientY: y, button: 0, buttons: n === "pointerup" ? 0 : 1 }));
  /** A finger on whatever is there. It stays with what it was put on, as it does on glass. */
  const put = (x, y, id) => { let el = document.elementFromPoint(x, y) || document.body; if (el.closest("#pauseBtn")) return false; if (!down[id]) dispatchEvent(new Event("touchstart")); down[id] = { el, x, y }; ev(el, "pointerdown", x, y, id); return true; };
  const move = (x, y, id) => { const d = down[id]; if (d) { d.x = x; d.y = y; ev(d.el, "pointermove", x, y, id); } };
  const lift = id => { const d = down[id]; if (!d) return; delete down[id]; ev(d.el, "pointerup", d.x, d.y, id); const b = d.el.closest && d.el.closest("button"), at = document.elementFromPoint(d.x, d.y); if (b && b.isConnected && at && b.contains(at)) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: d.x, clientY: d.y })); };
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const key = (code, on) => { const k = "k" + code; if (!!down[k] === on) return; down[k] = on; if (!on) delete down[k]; dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code, key: code, bubbles: true })); }, stick = (x, y) => { P.axes[0] = x; P.axes[1] = y; }, btn = (i, v) => __btn(i, v);
  const all = () => { for (const k of Object.keys(down)) if (/^k/.test(k)) key(k.slice(1), false); else lift(k); if (P) { stick(0, 0); for (let i = 0; i < 18; i++) btn(i, 0); } }; W.off = () => { W.on = false; all(); };
  const hands = () => [...document.querySelectorAll('#touch button[id^="tx_"]')].filter(b => b.textContent.includes("✋") && vis(b)), answers = () => (ASK.ready() ? [...document.querySelectorAll("#smAsk button")].filter(vis) : []), driving = () => /^(playing)$/.test(ctx.state) && vis(document.getElementById("tGas")) || dev !== "touch" && ctx.state === "playing" && !input.foot;
  /** The first button there is: an answer, a ✋, the gas. */
  const first = () => answers()[0] || hands()[0] || [document.getElementById("tGas")].filter(vis)[0] || null;
  let n = 0, spot = null, beat = "", since = 0, seen = 0; let WK = null; if (who === "rests") import("/3d/js/features/athome/walkin.js").then(m => { WK = m; });
  const PLAY = {
    nobody() { }, 
    hand() { const b = answers()[0] || hands()[0] || (dev !== "touch" && document.querySelector("#hud .prompt") && vis(document.querySelector("#hud .prompt")) ? 1 : null); seen = b ? seen + 1 : 0; if (dev === "pad") return btn(0, b && seen > 15 && seen % 24 < 3 ? 1 : 0); if (dev === "keys") return key("KeyE", !!(b && seen > 15 && seen % 24 < 3)); if (b && b !== 1 && seen > 15 && seen % 24 === 0) put(...mid(b), 7); else if (down[7] && seen % 24 > 2 || !b) lift(7); },
    same() { if (dev === "pad") return btn(0, n % 14 < 4 ? 1 : 0); if (dev === "keys") return key("KeyE", n % 14 < 4); if (!spot) { const b = first(); if (b) { spot = mid(b); W.spot = b.id || b.textContent.trim(); } } if (!spot) return; if (n % 14 === 0) put(...spot, 7); else if (n % 14 === 4) lift(7); },
    middle() { const x = innerWidth / 2 + (n * 7 % 23) - 11, y = innerHeight / 2 + (n * 5 % 19) - 9; if (n % 8 === 0) put(x, y, 7); else if (n % 8 === 3) lift(7); },
    rests() { const h = WK && WK.now(), k = h && h.u && h.u.K && h.cuts != null ? h : null; if (k && since !== -1) { lift(7); since = -1; const v = k.u.K.obj.position.clone(); v.y += 0.075; v.project(cam()); put((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, 7); } else if (!down[7]) put(innerWidth / 2, innerHeight / 2, 7); else if (n % 30 === 0) move(innerWidth / 2 + (n % 60 ? 1 : 0), innerHeight / 2, 7); },
    held() { if (dev === "pad") return stick(-1, 0); if (dev === "keys") return key("ArrowRight", true); const z = document.getElementById("stickZone"), b = document.getElementById("stickBase"), r = z.getBoundingClientRect(), there = vis(z) || getComputedStyle(z).pointerEvents !== "none" && z.checkVisibility(), c = b.getBoundingClientRect(), x = c.width ? c.left + c.width / 2 : innerWidth * 0.2, y = c.width ? c.top + c.height / 2 : innerHeight * 0.8; void r;
      if (down[5] && there && !down[5].el.closest("#stickZone") && ++since > 45) { lift(5); since = 0; } if (!down[5]) { since = 0; put(x, y, 5); } if (who === "left" || who === "right") move(x + (who === "left" ? -58 : 58), y + 4, 5); else move(x + 6, y - 58, 5); },
    left() { PLAY.held(); }, right() { PLAY.held(); },
    wrong() { const b = document.getElementById("tBrake"); if (dev === "pad") { const t = W.cur ? W.cur.t : 0, on = t < 9; if (driving()) { stick(on ? 0.9 : 0, 0); btn(7, on ? 1 : 0); } else { btn(7, 0); stick(0, on ? 1 : 0); } return; } if (dev === "keys") return key("ArrowDown", true);
      if (vis(b)) { if (down[5]) lift(5); if (!down[6]) put(...mid(b), 6); } else { if (down[6]) lift(6); const z = document.getElementById("stickBase").getBoundingClientRect(), x = z.width ? z.left + z.width / 2 : innerWidth * 0.2, y = z.width ? z.top + z.height / 2 : innerHeight * 0.8, zone = document.getElementById("stickZone"); if (down[5] && !down[5].el.closest("#stickZone") && getComputedStyle(zone).pointerEvents !== "none" && zone.checkVisibility() && ++since > 45) { lift(5); since = 0; } if (!down[5]) put(x, y, 5); move(x, y + 58, 5); } },
    away() { PLAY.hand(); },
  };
  // ── what one sees ──
  const c2 = document.createElement("canvas"), x2 = c2.getContext("2d", { willReadFrequently: true }); c2.width = c2.height = 24; let was = null, due = false, moved = true, eye = null, dir = null; const R = ctx.renderer, draw = R.render;
  R.render = function (...a) { const r = draw.apply(this, a); if (due && !R.getRenderTarget()) { due = false; queueMicrotask(() => { try { x2.drawImage(R.domElement, 0, 0, 24, 24); const d = x2.getImageData(0, 0, 24, 24).data; let most = 0, sum = 0; if (was) for (let i = 0; i < d.length; i += 4) { const q = (Math.abs(d[i] - was[i]) + Math.abs(d[i + 1] - was[i + 1]) + Math.abs(d[i + 2] - was[i + 2])) / 3; sum += q; if (q > most) most = q; } W.most = most; moved = !was || most > 6 || sum / 576 > 0.8; was = d; } catch (e) { W.bad.push("look: " + e.message); } }); } return r; };
  const phase = () => { for (const m of M) { const n = typeof m.now === "function" ? m.now() : (Object.values(m).find(q => q && typeof q === "object" && "st" in q && q.on) || {}).st; if (n && typeof n === "object" && (n.phase || n.shot || n.t != null)) return [n.phase, n.shot, n.sb, n.hands, n.mode].filter(q => typeof q === "string").join("/") + " " + (typeof n.t === "number" ? n.t.toFixed(0) : ""); } const h = ctx.athome && ctx.athome.now; return h ? [h.constructor.name, h.shot, h.phase].filter(q => typeof q === "string").join("/") + " " + Math.round(h.t || 0) : ""; }; W.phase = phase;
  const cam = () => (ctx.view && ctx.view.camera) || ctx.camera, scene = () => (ctx.view && ctx.view.scene) || ctx.scene, inside = v => { v.project(cam()); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; };
  const her = () => { const L = G.drawn(scene()).filter(f => f.def && f.def.name === "Lulu"); if (L.some(f => inside(_v.set(0, 0.12, 0).applyMatrix4(f.B.head.matrixWorld)))) return true; return ctx.car && ctx.car.obj.visible && ctx.state === "playing" && inside(_v.copy(ctx.car.pos).setY((ctx.car.pos.y || 0) + 0.9)); };
  const longest = (q, k, bad, dt) => { q["_" + k] = bad ? (q["_" + k] || 0) + dt : 0; if (q["_" + k] > (q[k] || 0)) { q[k] = q["_" + k]; q[k + "At"] = q.t; } };
  let said = talk.log.length, prompt = "", tick = 0; const veil = () => { const v = document.getElementById("smVeil"); return v ? +v.style.opacity || 0 : 0; };
  hook("tick", dt => { if (ctx.paused) return; const b = S.beat; if (b && b !== beat) { beat = b; spot = null; since = 0; W.cur = { id: b, ch: S.ch, t: 0, said: [], hands: 0 }; W.rows.push(W.cur); } const q = W.cur; if (!q || !b || b !== q.id) return; q.t += dt; if (talk.log.length < said) said = 0; let fresh = false; while (said < talk.log.length) { q.said.push([talk.log[said++], +q.t.toFixed(1)]); fresh = true; }
    const p = document.querySelector("#hud .prompt"), h = p && vis(p) ? p.textContent.trim() + (ASK.asking() ? "?" : "") : ASK.asking() ? "?" : ""; if (h !== prompt) { prompt = h; fresh = true; if (h) q.hands++; }
    if (++tick % 15 === 0) { due = true; const c = cam(); c.getWorldDirection(_f); if (!eye || eye.distanceTo(c.position) > 0.8 || dir.dot(_f) < 0.95) { fresh = true; eye = c.position.clone(); dir = _f.clone(); } longest(q, "still", !moved, 0.5); longest(q, "gone", !her(), 0.5); longest(q, "black", veil() > 0.97, 0.5); }
    longest(q, "dull", !(fresh || talk.speaking()), dt); }, -890);
  hook("tick", () => { if (!W.on || ctx.paused || !S.beat || ctx.state === "title") return; n++; PLAY[who](); }, 950);
  if (dev === "touch") dispatchEvent(new Event("touchstart")); W.ok = true; })`;
/** Where somebody is stuck: the car, the hand as lap.js sees it, and what stands around her. */
const NEAR = `import("/3d/js/features/fivemin/lap.js").then(m => { const c = __lulu3d.ctx, N = m.state(), p = c.car.pos, r = v => +(+v).toFixed(1); return JSON.stringify({ car: [r(p.x), r(p.z), r(c.car.speed)], lap: { off: N.off, t: r(N.t), up: r(N.up), hand: N.hand && N.hand.map(r) }, near: (c.traffic ? c.traffic.cars : []).map(o => [o.kind, r(Math.hypot(o.x - p.x, o.z - p.z)), r(o.speed), o.hit ? "hit" : "", o.data && o.data.town && o.data.town.mode || ""]).filter(o => o[1] < 25) }); })`;
module.exports = (name, who, ch, { dev = "touch", wide = false, from = "", to = "", facts = {}, page = "" } = {}) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    if (process.env.FIVE_DT) await t.page.route(/\/3d\/js\/app\.js/, async r => { const a = await r.fetch(), was = await a.text(), now = was.replace("if (ctx.TEST) dt = 1 / 30;", `if (ctx.TEST) dt = ${+process.env.FIVE_DT};`); if (now === was) throw new Error("FIVE_DT: app.js has changed"); await r.fulfill({ response: a, body: now }); });
    const p = t.page, origin = new URL(p.url()).origin, X = "__lulu3d.ctx.five", g = c => t.game(c), way = WAY[ch], one = process.env.FIVE_FROM || from || way[0], end = process.env.FIVE_TO || to, cap = +process.env.FIVE_CAP || 0, late = `${who}, ${dev}`, t0 = Date.now(), first = who === "nobody" || who === "hand";
    await p.goto(origin + "/3d/storymode.html?test&storymode=1&open=7"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return; await p.evaluate(PAGE + `(${J(who)}, ${J(dev)})`); if (!await t.until("window.__odd && __odd.ok", "somebody sits down to play", 60000)) return;
    await p.evaluate(async () => { const A = await import("/3d/js/audio.js"); A.unlockAudio(); });
    if (page) await p.evaluate(page); const play = b => g(`(ctx.five.open = ${ch}, Object.assign(ctx.five.facts(), ${J({ ...FACTS[ch], ...facts })}), ctx.five.play(${J(b)}), 0)`); await g(`(ctx.five.open = ${ch}, ctx.five.talk.log.length = 0, ctx.five.S.done.length = 0, ctx.five.S.after = null, (f => Object.keys(f).forEach(k => delete f[k]))(ctx.five.facts()), ctx.five.begin(${ch}), 0)`); await play(one);
    const by = id => (BY[ch] || {})[id], all = [], done = `${X}.S.done.includes(${ch})`; let k = 0, errs = t.errors.length, bad = 0;
    for (;;) {
      if (!await t.until(`__odd.rows.length > ${k} || ${done}`, "a scene begins", 180000)) return; if (await t.L(`__odd.rows.length <= ${k}`)) break;
      const id = await t.L(`__odd.rows[${k}].id`), limit = cap || (by(id) ? by(id) + LATE + (LONG[id] || 0) : NEW), over = `__odd.rows.length > ${k + 1} || ${done}`, me = `__odd.rows[${k}]`, stop = id === end; let stuck = 0, where = "", hung = false;
      const until = async s => { for (;;) { if (!await t.until(`${over} || ${me}.t > ${s} || __lulu3d.ctx.paused`, `${id}: the story's clock goes on`, (s + 60) * 1000)) { hung = true; return; } if (!await t.L("!!__lulu3d.ctx.paused")) return; if (await t.L(over)) return; t.check(`${id}: nobody asked for the pause menu`, false, late); await g("(document.querySelector('#screenCard button') || { click() { } }).click()"); await t.frames(3); } };
      if (who === "away") await breaks(t, id, me, over); await until(limit); where = await t.L("__odd.phase()");
      if (hung || !await t.L(`!!(${over})`)) { stuck = 1; console.log("    PROBE " + await t.L(NEAR)); if (process.env.FIVE_PROBE) console.log("    PROBE " + await t.L(process.env.FIVE_PROBE)); await t.shot(`${ch}-${id}-${who}-${dev}`); where = await t.L(`[__odd.phase(), __lulu3d.state, ${X}.talk.log.slice(-3).join(" ")].join("; ")`); if (!hung) await until(limit + MORE); if (!hung && await t.L(`!!(${over})`)) stuck = 0.5; }
      const q = JSON.parse(await t.L(`JSON.stringify(${me})`)), err = [...t.errors.slice(errs), ...(await t.L("__odd.bad")).slice(bad)]; errs = t.errors.length; bad = await t.L("__odd.bad.length"); all.push(q); const lines = all.flatMap(b => b.said.map(l => l[0])), twice = q.said.map(l => l[0]).filter(l => !MAY.includes(l) && lines.indexOf(l) !== lines.lastIndexOf(l)), at = m => `${(q[m] || 0).toFixed(0)} (${((q[m + "At"] || 0) - (q[m] || 0)).toFixed(0)})`, again = all.filter(b => b.id === id).length;
      console.log(`    ROW | ${ch} | ${id} | ${who} | ${dev}${wide ? " wide" : ""} | ${q.t.toFixed(0)} | ${stuck === 1 ? "STUCK" : stuck ? "LATE" : ""} | still ${at("still")} | dull ${at("dull")} | gone ${at("gone")} | black ${at("black")} | twice ${[...new Set(twice)].join(" ")} | wrong ${err.map(e => e.slice(0, 160).replace(/\s+/g, " ")).join(" ¦ ")} | ${where}`); console.log(`    SAID ${id}: ${q.said.map(l => l.join(" ")).join(" · ")}`);
      if (!first) t.check(`${id}: it goes on (${late})`, !stuck, `${q.t.toFixed(0)} s, somebody who does it right: ${by(id) || "?"}; ${where}`); t.check(`${id}: no line twice (${late})`, !twice.length, twice.join(" ")); t.check(`${id}: nothing went wrong (${late})`, !err.length, err.slice(0, 2).join(" | ").slice(0, 400));
      if (stop) break; if (again > 2) { t.check(`${id}: not for the third time (${late})`, false); break; }
      if (stuck === 1) { const i = way.indexOf(id), next = i < 0 ? null : way[i + 1]; if (!next) break; await play(next); if (!await t.until(`__odd.rows.length > ${k + 1}`, `${next}: it begins`, 120000)) return; } k++;
    }
    await t.L("(__odd.off(), 0)"); t.check(`the scenes were played (${late})`, all.length > 0, all.map(b => b.id).join(" ")); console.log(`    played ${all.reduce((a, b) => a + b.t, 0).toFixed(0)} s of the story in ${Math.round((Date.now() - t0) / 1000)} s`);
  },
});
/** Three times in every scene somebody comes away from it in the middle of a line, or five seconds in if nobody says anything: the pause menu and on · the phone turned round, and back · something else on the screen, and back. The same line is up afterwards, the clock stood still, and the picture is as big as the screen. */
async function breaks(t, id, me, over) {
  const p = t.page, v = p.viewportSize(), T = "__odd.T", back = async (what) => { if (!await t.L("!!__lulu3d.ctx.paused")) return; const b = await t.L("(() => { const b = [...document.querySelectorAll('#screenCard button')].find(b => /resume/i.test(b.textContent)); if (!b) return 0; b.click(); return 1; })()"); await t.frames(3); t.check(`${id}: ${what}: and on it goes`, b && !await t.L("!!__lulu3d.ctx.paused")); };
  await t.page.evaluate(async () => { __odd.T = await import("/3d/js/features/fivemin/talk.js"); }); let last = -9;
  for (const what of ["pause", "turned", "away"]) {
    if (!await t.until(`${over} || ${me}.t > ${last} + 3 && (${T}.speaking() || ${me}.t > ${last} + 12)`, `${id}: ${what}`, 60000)) return; if (await t.L(`!!(${over})`)) return; const now = async () => JSON.parse(await t.L(`JSON.stringify([${T}.speaking(), ${T}.log.length, ${me}.t, (document.getElementById("smTalk") || {}).textContent || ""])`)), a = await now(); last = a[2];
    if (what === "pause") { await p.keyboard.press("Escape"); await t.frames(20); if (!await t.L("!!__lulu3d.ctx.paused")) continue; const b = await now(); t.check(`${id}: paused, nothing goes on behind it`, b[1] === a[1] && b[2] - a[2] < 0.4, J([a, b])); await back("paused"); const c = await now(); if (a[0]) t.check(`${id}: and the same line is still up`, c[3] === a[3], J([a, c])); }
    if (what === "turned") for (const s of [{ width: v.height, height: v.width }, v]) { await p.setViewportSize(s); await t.frames(12); const r = JSON.parse(await t.L("JSON.stringify((c => [Math.round(c.clientWidth), Math.round(c.clientHeight), innerWidth, innerHeight, (__lulu3d.ctx.view && __lulu3d.ctx.view.camera || __lulu3d.ctx.camera).aspect])(__lulu3d.ctx.renderer.domElement))")); t.check(`${id}: turned round, the picture fills the screen`, r[0] === r[2] && r[1] === r[3] && Math.abs(r[4] - r[2] / r[3]) < 0.02, J(r)); await back("turned round"); }
    if (what === "away") { const hide = h => p.evaluate(h => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") }); document.dispatchEvent(new Event("visibilitychange")); if (h) dispatchEvent(new Event("blur")); else dispatchEvent(new Event("focus")); }, h); await hide(true); await t.frames(10); await hide(false); await t.frames(5); const b = await now(); if (await t.L("!!__lulu3d.ctx.paused")) t.check(`${id}: away, nothing goes on meanwhile`, b[1] === a[1] && b[2] - a[2] < 0.5, J([a, b])); await back("back again"); }
  }
}
/** Several of them, one after the other: [[who, chapter, { … }], …] */
module.exports.list = (name, plays) => ({ ...module.exports(name, ...plays[0]), async run(t) { const v = t.page.viewportSize(), w = (process.env.FIVE_WHO || "").split(" "); for (const [who, ch, o = {}] of w[1] ? [[w[0], +w[1], { dev: w[2] || "touch", wide: w[3] === "wide" }]] : plays) { await t.page.setViewportSize(o.wide ? { width: 844, height: 390 } : v); console.log(`  — ${who}, chapter ${ch}, ${o.dev || "touch"}`); await module.exports(name, who, ch, o).run(t); } } });
Object.assign(module.exports, { WAY, FACTS, BY });
