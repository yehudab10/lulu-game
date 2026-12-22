// 🐾👀 PETS, SEEN BY ANOTHER PLAYER (ci/pets, roadmap 65; golden rule 11) — two pages against the LOCAL relay (never
// production), strangers in the EVERYONE room. Her pet rides the update she already sends (`d.pe`, 0 extra messages):
//   CAR     B drives with a dog → on A's screen the dog sits in B's car
//   FOOT    B gets out → A sees the same dog (species, look, picked name, its bandana) on the ground beside B, sitting
//   TRICK   B asks for PAW → ONE small event → A's copy gives the paw
//   PAT     A walks up and ✋ pets B's dog → a heart on A's screen, B's own dog wiggles (one event, nothing paid)
//   HELLO   A has a dog too → the two dogs look at each other
//   COST    the bytes the pet adds to an update; events sent
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
let relay = null;
const PORT = 29000 + (process.pid % 20000);
const URL = `ws://127.0.0.1:${PORT}`;
const Q = url => `&enable=multiplayer,foot,pets&mpurl=${encodeURIComponent(url)}`;
const S = `ctx.mp._debug`;
const PLACE = (s, d) => `(() => { ctx.traffic.clear(); ctx.traffic.config.enabled = false; const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`;
const HOLD = `(ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.G.invT = 999, true)`;
const DOG = { list: [{ id: "p1", sp: "dog", look: "goofy", name: 3, mood: 80, wear: { neck: "bandana" }, tricks: ["sit", "paw"], learn: { reps: 0, day: "" }, day: "", pets: 0, plays: 0 }], active: "p1", seq: 1, bag: {}, own: ["bandana"], ima: "", v: 1 };
const SAVE3D = pets => ({ settings: { quality: "medium" }, f: Object.assign({ meta: { tutorialDone: true } }, pets ? { pets } : {}) });

module.exports = {
  name: "petsmp",
  viewport: { width: 960, height: 540 },
  query: Q(URL),
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Pet Watcher" },
  save3d: SAVE3D(null),
  async run(t) {
    process.env.ACCT_FAST = "1"; process.env.PETNAMES_CFG = '{"changeGapMs":0}';      // (the local relay: short gaps, a second name the same day)
    relay = await startRelay(PORT);
    setWallCap(8 * 60000);
    const pages = [];
    try { await body(t, pages); }
    catch (e) { t.check("petsmp threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally {
      for (const p of pages) {
        t.check(`${p.label}: no page errors`, p.errors.length === 0, p.errors.slice(0, 3).map(s => s.slice(0, 300)).join(" | "));
        try { await p.page.close(); } catch (e) { }
      }
      relay.kill();
    }
  },
};

async function body(t, pages) {
  const A = hostPage(t), g = t.game;
  const drive = async P => {
    await P.game(`L3.startRun({ mode: "cruise", quick: true })`);
    await P.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    if (await P.game(`ctx.foot.active`)) { await P.game(`(ctx.foot.end("test"), true)`); await P.frames(3); }
    if (await P.game(`L3.state`) !== "playing") { await P.game(`(L3.setState("playing"), true)`); await P.frames(3); }
    await P.game(HOLD);
  };
  await drive(A); await g(PLACE(400, 1.75));
  if (!await A.until(`${S}.connected`, "A: online")) return;
  t.check("A has no pet: nothing of hers on the wire", (await g(`ctx.pets.wireNow()`)) === null);

  const B = await guestPage(t, "B", { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Dog Owner" }, Q(URL), undefined, SAVE3D(DOG));
  pages.push(B);
  await B.until(`__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
  await drive(B); await B.game(PLACE(412, 5.5));
  await B.until(`${S}.connected`, "B: online");
  t.check("B's save has her dog, wearing its bandana", await B.game(`ctx.pets.active() && ctx.pets.active().species === "dog" && ctx.pets.active().wear.neck === "bandana"`));
  if (!await A.until(`Object.values(${S}.peers).some(p => p.onScreen)`, "A sees B", 60000)) return;
  const pups = () => g(`ctx.pets.netDebug().pups`);

  // ── CAR ──
  await A.until(`ctx.pets.netDebug().pups.some(p => p.letter === "c" && p.visible)`, "A sees B's dog in B's car", 40000);
  let P = (await pups())[0] || {};
  t.check("in B's car on A's screen: the SAME dog (goofy, its picked name, the bandana), riding", P.sp === "dog" && P.look === "goofy" && P.wear && P.wear.neck === "bandana" && P.clip === "ride" && !!P.attached, JSON.stringify(P));
  t.check("its name is the picked one B chose", P.name === await B.game(`ctx.pets.active().name`), P.name);
  const pe = await B.game(`ctx.pets.wireNow()`), bytes = JSON.stringify(pe).length + 6;
  t.check(`the cost: ${bytes} bytes on the update she already sends (≤ 40), 0 extra messages`, bytes <= 40, JSON.stringify(pe));

  // ── FOOT ──
  await B.game(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  await B.until(`ctx.foot.phase === "walk"`, "B walking");
  await A.until(`ctx.mp.ghostStats().kinds.includes("foot")`, "A sees B walking", 30000);
  await A.until(`ctx.pets.netDebug().pups.some(p => p.letter === "s" && p.visible && !p.attached && p.clip === "sit")`, "A sees B's dog sit beside her", 40000);
  P = (await pups())[0] || {};
  const bw = await B.game(`(() => { const c = ctx.pets.world.W.comp; return { x: c.x, z: c.z }; })()`);
  t.check("on the ground on A's screen where it is on B's (within 1.5 m), sitting", P.clip === "sit" && Math.hypot(P.x - bw.x, P.z - bw.z) < 1.5, JSON.stringify({ P, bw }));
  // (🦮 ci/glowup4: on a leash there too, from B's walker's hand to that dog; nothing new on the wire)
  await A.until(`(o => o && o.visible)(__lulu3d.ctx.scene.getObjectByName("PetLeash"))`, "the leash on A's screen", 15000);
  const lh = await g(`(() => { const o = ctx.scene.getObjectByName("PetLeash"); if (!o || !o.visible) return null; const a = o.geometry.attributes.position.array, n = a.length, q = ctx.pets.netDebug().pups[0]; return { hand: [a[0], a[1], a[2]].map(x => +x.toFixed(2)), dog: +Math.hypot(a[n - 3] - q.x, a[n - 1] - q.z).toFixed(2), len: +Math.hypot(a[0] - a[n - 3], a[2] - a[n - 1]).toFixed(2) }; })()`);
  t.check("…on its leash: one end at its collar, the other in her hand (0.5 to 1.3 m up)", !!lh && lh.dog < 0.9 && lh.hand[1] > 0.5 && lh.hand[1] < 1.3 && lh.len < 3.9, JSON.stringify(lh));
  if (process.env.PETSMP_SHOT) {
    await g(`(() => { const T = ctx.THREE, R = ctx.renderer, q = ctx.pets.netDebug().pups[0], c = new T.PerspectiveCamera(34, 1.6, 0.1, 400); c.position.set(q.x + 3.4, 1.7, q.z + 3.4); c.lookAt(q.x, 0.7, q.z); R.setRenderTarget(null); R.setScissorTest(false); R.render(ctx.scene, c); const v = document.createElement("canvas"); v.width = 640; v.height = 400; v.getContext("2d").drawImage(R.domElement, 0, 0, 640, 400); window.__ls = v.toDataURL("image/jpeg", 0.88); return true; })()`);
    require("fs").writeFileSync(process.env.PETSMP_SHOT, Buffer.from((await g(`window.__ls`)).split(",")[1], "base64"));
  }
  await t.shot("A-sees-dog");

  // ── TRICK ── (A gets out too: a one-time event goes to the players in the same place as B, as it does for real)
  await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
  await A.until(`ctx.foot.phase === "walk"`, "A walking");
  await A.until(`ctx.pets.netDebug().pups.some(p => p.letter === "s" && p.visible)`, "A (on foot now) still sees B's dog", 40000);
  const sent0 = await B.game(`ctx.pets.netDebug().sent`);
  await B.game(`(ctx.pets.world.doTrick(ctx.pets.world.activeRaw(), { id: "paw", name: "Paw", anim: "paw" }), true)`);
  await A.until(`ctx.pets.netDebug().pups.some(p => p.clip === "paw")`, "A sees the dog give its paw", 20000);
  console.log("    A's log: " + JSON.stringify(await g(`ctx.pets.netDebug().log`)) + " · B sent " + (await B.game(`ctx.pets.netDebug().sent`)));
  t.check("a trick is ONE small event", (await B.game(`ctx.pets.netDebug().sent`)) - sent0 === 1 && (await g(`ctx.pets.netDebug().got`)) === 1);
  await t.shot("A-sees-paw");
  await A.frames(70);
  // (a trick done the second she changes rooms comes in her new room's hello, marked "late": one from just now still shows,
  //  an old one doesn't — getting out of the car moves her from the lobby to her place's room, and the paw was lost)
  {
    const late = ago => g(`(() => { const P = ctx.pets.netDebug().pups[0], n0 = ctx.pets.netDebug().got; L3.emit("mp:event", { from: P.key, peer: null, k: "pet", d: { a: ["trick", "sit"] }, st: ctx.worldClock.now() - ${ago}, late: true }); return ctx.pets.netDebug().got - n0; })()`);
    t.check("a trick from just now, heard in a room's hello as she joins it, still shows; one from 10 s ago doesn't", (await late(10000)) === 0 && (await late(300)) === 1);
    await A.frames(70);
  }

  // ── PAT ──
  await g(`(() => { const F = ctx.foot.debug.F, p = ctx.pets.netDebug().pups[0]; F.pos.set(p.x + 0.9, 0.05, p.z + 0.4); F.vel.set(0, 0, 0); return true; })()`);
  await A.frames(12);
  const lab = await g(`(ctx.foot.spots().map(s => { try { return s.pos && s.pos() ? (typeof s.label === "function" ? s.label() : s.label) : ""; } catch (e) { return ""; } }).find(l => /PET /.test(l || "")) || "")`);
  t.check("A stands by B's dog: ✋ offers to pet it, by name", /🐾 PET /.test(lab), lab);
  const coinsA = await g(`ctx.pets.debug.coins()`), coinsB = await B.game(`ctx.pets.debug.coins()`);
  await g(`(ctx.foot.spots().find(s => { try { return s.pos && s.pos() && /PET /.test(s.label()); } catch (e) { return false; } }).act(), true)`);
  await A.frames(6);
  // (the picture: A two steps from B and her dog, looking at them)
  await g(`(() => { const F = ctx.foot.debug.F, p = ctx.pets.netDebug().pups[0], h = Math.atan2(p.x - F.pos.x, p.z - F.pos.z); const bx = p.x - Math.sin(h) * 2.6, bz = p.z - Math.cos(h) * 2.6; F.lulu.obj.rotation.y = h; F.h = h; if (ctx.cam && ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(h); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
  await A.frames(8); await t.shot("pat");
  t.check("on A's screen the dog wiggles", (await pups())[0].clip === "happy");
  await B.until(`ctx.pets.netDebug().log.some(l => l.kind === "patted")`, "B's own dog feels it (one event)", 20000);
  t.check("… B's dog wiggles on B's screen", await B.game(`ctx.pets.netDebug().log.some(l => l.kind === "patted" && l.clip === "happy")`));
  await A.frames(20);
  t.check("nobody was paid, nothing was taken", (await g(`ctx.pets.debug.coins()`)) === coinsA && (await B.game(`ctx.pets.debug.coins()`)) === coinsB && await B.game(`ctx.pets.mine().length === 1`));

  // ── A TYPED NAME: B sees it at once; A sees the LIST name until the relay says yes, the typed one after ──
  {
    const tag = 100 + Math.floor(Math.random() * 899);
    const nb = await B.game(`ctx.accounts.setName("Zippy_Babka${tag}")`), na = await g(`ctx.accounts.setName("Sunny_Kugel${tag}")`);
    t.check("both take a username on the local relay", nb.ok === true && na.ok === true, JSON.stringify([nb, na]));
    await A.until(`Object.values(${S}.peers).some(p => p.un)`, "A has B's name ticket", 30000);
    const listName = (await pups())[0].name;
    const seen = () => g(`(() => { const p = ctx.pets.netDebug().pups.find(q => q.sp === "dog" && q.look === "goofy"); return p ? { shown: p.shown, typed: p.typed, name: p.name } : null; })()`);
    await B.page.route("**/pets/name", r => r.abort());                    // (the relay can't be asked yet)
    const rn = await B.game(`ctx.pets.rename("p1", "  Sir   Wags ")`);
    await B.frames(40); await A.frames(40);
    const b1 = await B.game(`({ name: ctx.pets.active().name, seen: ctx.pets.active().nameSeen, wire: ctx.pets.wireNow()[0] })`), a1 = await seen();
    t.check("B typed a name: on HER screen it is Sir Wags at once", rn.ok && rn.typed && b1.name === "Sir Wags", JSON.stringify([rn, b1]));
    t.check("before the server's yes A still sees the LIST name (nothing typed rides the wire)", !b1.seen && !/~/.test(b1.wire) && a1 && a1.shown === listName && !a1.typed, JSON.stringify([b1, a1]));
    await B.page.unroute("**/pets/name");
    await B.game(`(ctx.pets.offerNames(), true)`);
    await B.until(`ctx.pets.active().nameSeen`, "the relay says yes to B", 20000);
    const b2 = await B.game(`ctx.pets.wireNow()[0]`);
    t.check("after the yes the wire only says WHICH pet to ask about", /~1$/.test(b2) && !/wags/i.test(b2), b2);
    await A.until(`ctx.pets.netDebug().pups.some(p => p.shown === "Sir Wags")`, "A sees the typed name (asked from the relay with B's ticket)", 30000);
    const a2 = await seen();
    t.check("after the yes A sees Sir Wags", a2 && a2.shown === "Sir Wags" && a2.name === listName, JSON.stringify(a2));
    await g(`(() => { const F = ctx.foot.debug.F, p = ctx.pets.netDebug().pups[0]; F.pos.set(p.x + 0.9, 0.05, p.z + 0.4); F.vel.set(0, 0, 0); return true; })()`);
    await A.frames(14);
    const lab2 = await g(`(ctx.foot.spots().map(s => { try { return s.pos && s.pos() ? (typeof s.label === "function" ? s.label() : s.label) : ""; } catch (e) { return ""; } }).find(l => /PET /.test(l || "")) || "")`);
    t.check("the ✋ by B's dog on A's screen says its typed name", /PET SIR WAGS/.test(lab2), lab2);
    for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await A.frames(10); await t.shot(`typed-name-${w}x${h}`); }
    await t.page.setViewportSize({ width: 960, height: 540 }); await A.frames(6);
    // a patched client can't show a name the relay never passed: a wire that CLAIMS a typed name for a pet with none
    const fake = await g(`(async () => { const N = await import("./js/features/pets/names.js"); const p = Object.values(${S}.peers).find(q => q.un); N.namesDebug().clear(); const who = { room: p.room || ctx.mp.roomPath(), rid: p.id, t: p.un }; N.lookup(who, 7); await new Promise(r => setTimeout(r, 2500)); return N.lookup(who, 7); })()`);
    t.check("a pet number with no name on the relay: no typed name (the list name stays)", fake === null, String(fake));
    // 🚩 A reports B's name: the pet's typed name is gone from A's screen at once
    await g(`(() => { const p = Object.values(${S}.peers).find(q => q.un); ctx.accounts.report({ t: p.un, room: p.room || ctx.mp.roomPath(), rid: p.id }); return true; })()`);
    await A.frames(10);
    const a3 = await seen();
    t.check("🚩 A reported B: B's pet is its list name on A's screen at once", a3 && a3.shown === listName, JSON.stringify(a3));
    // a name the SERVER refuses (her game was patched past its own filter): back to the list name, one calm line
    // (the line is watched for from before the refusal: B is the second page — on a busy machine the toast had been and gone
    //  before a poll afterwards looked, so "… with one calm line" failed now and then though the line was shown)
    await B.L(`(() => { window.__calm = 0; const mo = new MutationObserver(() => { if (/can't be used/.test(document.body.innerText)) { window.__calm++; mo.disconnect(); } }); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); return true; })()`);
    await B.game(`(() => { const p = ctx.pets.debug.S.list[0]; p.cn = "Stupid Dog"; p.cnOk = 0; ctx.pets.offerNames(); return true; })()`);
    await B.until(`!ctx.pets.active().typed`, "the relay refuses it", 20000);
    const b3 = await B.game(`({ name: ctx.pets.active().name, wire: ctx.pets.wireNow()[0], toast: [...document.querySelectorAll(".toast, .hud-toast, [class*=toast]")].map(e => e.textContent).join(" | "), log: ctx.pets.namesDebug().log.slice(-1)[0] })`);
    t.check("a name the server refuses: her pet is its list name again, others never saw it", b3.name === listName && !/~/.test(b3.wire) && b3.log && b3.log.st === 200 && !b3.log.ok, JSON.stringify(b3));
    t.check("… with one calm line", await B.until(`window.__calm > 0 || /can't be used/.test(document.body.innerText)`, "the calm line shows", 8000));
  }

  // ── HELLO: two dogs ──
  await g(`(ctx.pets.adopt("dog", { look: "sausage", free: true }), true)`);
  await A.until(`ctx.pets.world.W.comp && ctx.pets.world.W.where === "foot"`, "A's own dog is out with her");
  await B.until(`ctx.pets.netDebug().pups.some(p => p.sp === "dog" && p.look === "sausage" && p.visible)`, "B sees A's new dog", 40000);
  await g(`(() => { const c = ctx.pets.world.W.comp, p = ctx.pets.netDebug().pups[0]; c.place(p.x + 1.2, p.z + 0.2, 0); return true; })()`);
  await A.until(`ctx.pets.world.W.greet > 0`, "the two dogs say hello on A's screen", 20000);
  await t.shot("two-dogs");
  t.check("strangers' pets are capped (≤ 4 drawn) and built on LOW", await g(`ctx.pets.netDebug().pups.length <= 4`));
}
