// 🍽️👯 FOUR at one table (features/hungry/friends.js + table.js), on one page: the other three are made up here, their rows answer every round the way a phone would (what they pour, whom they point at, the cake).
// Four seats next to each other, eight of the house's, the pot stops at each, an apron still votes; then she isn't the one who closes the rounds; then one of them goes quiet in the middle.
const H = require("../lib/hungry.js");
module.exports = Object.assign(H.setup("hungryfour"), {
  viewport: { width: 390, height: 844 },
  async run(t) {
    const { g, D, HG, RT, B, W, until, inside, out } = await H.start(t), FT = `${D}.Friends`, log = k => g(`${D}.LOG.filter(l => l.k === "${k}").pop() || null`);
    await g(`(() => { const F = ${FT}, real = ctx.party, R = window.__rob = { me: "", quiet: {}, dec: null, pour: {}, cake: {}, pick: 8 };
      const val = (u, id) => { const c = F.FR.t.cur; if (id === "a") return 1; if (id[0] === "p") return R.pour[u] || 100; if (id === "s") return []; if (id === "k") return [0, 99, 0, 1, [], []]; if (id === "v") return R.pick; if (id === "f") return R.cake[u] || 1; return 1; };
      const mine = { active: true, setX() { }, members: () => F.FR.t ? F.FR.t.all : [], fresh: p => !!p, displayName: u => ({ aa: "Aliza", bb: "Bina", cc: "Chava", dd: "Dassy" })[u] || "Lulu",
        peer(u) { const T = F.FR.t; if (!T || !T.cur || !T.all.includes(u) || R.quiet[u]) return null; const c = T.cur, first = T.left.filter(x => x !== R.me && !R.quiet[x])[0], lead = u === first && T.left.indexOf(u) < T.left.indexOf(R.me); let dec = {}; if (lead && (c.ready || c.id === "k") && (c.waitT = (c.waitT || 0) + 1) > (c.id === "k" ? 60 : 6)) { const left = T.left.filter(x => !R.quiet[x]); dec = { [c.id]: [left.reduce((m, x) => m | (1 << T.all.indexOf(x)), 0), T.all.map(x => (!c.who.includes(x) || R.quiet[x] ? 0 : x === R.me ? c.mine : val(x, c.id)))] }; } return { uid: u, x: { hg: [T.key, c.id, val(u, c.id), 1, dec] } }; } };
      ctx.party = new Proxy(real, { get: (o, k) => (k in mine ? mine[k] : o[k]) }); return 1; })()`);
    const play = async (name, me, o, test) => {
      await g(`(Object.assign(window.__rob, { me: "${me}", quiet: {}, pour: {}, cake: {}, pick: 8 }, ${JSON.stringify(o)}), ${D}.LOG.length = 0, ${HG}.fast = true, ${HG}.test = ${JSON.stringify(Object.assign({ door: true, take: 1, hers: "perel", fork: "share" }, test))}, ${FT}.close(), ${FT}.open({ members: ["aa", "bb", "cc", "dd"], me: "${me}", by: "aa", seed: 777 }), ${D}.sit(), true)`); if (!await inside()) return null;
      t.check(`${name}: eight of the house's, four friends`, await g(`${B}.Q.size === 8 && ${B}.seat.length === 4`)); if (!await until(`${W}${B}.phase === "table"`, "at the table", 60000)) return null;
      const seats = await g(`import("./js/features/hungry/room.js").then(m => ["aa", "bb", "cc", "dd"].concat([...${B.replace("ctx.", "__lulu3d.ctx.")}.Q.keys()]).map(u => { const s = m.seatOf(u); return [s.i, +s.x.toFixed(2), +s.z.toFixed(2)]; }))`), key = seats.map(s => s[1] + ":" + s[2]); t.check("…twelve chairs, no two the same, the friends at the foot", new Set(key).size === 12 && new Set(seats.map(s => s[0])).size === 12 && seats.slice(0, 4).every(s => s[2] < 3.3), JSON.stringify(seats));
      await t.frames(8); const me_ = seats[["aa", "bb", "cc", "dd"].indexOf(me)], at = await g(`${RT}.lulu.obj.position.toArray()`); t.check("…she sits on her own chair", Math.hypot(at[0] - me_[1], at[2] - me_[2]) < 0.05, JSON.stringify([at, me_]));
      if (process.env.HUNGRY_SHOTS) { await t.frames(20); await t.page.screenshot({ type: "jpeg", quality: 82, path: `${process.env.HUNGRY_SHOTS}/four-${me}.jpg` }); }
      const rang = setInterval(() => g(`(window.__lulu3d && ${HG}.rt && ${B} && ${B}.ring && ${B}.ring(), 1)`).catch(() => 0), 700), ok = await until(`${W}${D}.LOG.some(l => l.k === "tableDone")`, name, 110000); clearInterval(rang); if (!ok) return null; const r = { done: await log("tableDone"), soup: await log("tableSoup"), vote: await log("tableVote"), cake: await log("tableCake"), gone: await g(`${D}.LOG.filter(l => l.k === "friendGone").length`) }; await out(); return r;
    };
    const part = process.env.HUNGRY_FOUR || "";
    if (!part || part === "1") { const r = await play("she's first at the table", "aa", { pour: { bb: 60, cc: 100, dd: 180 }, cake: { bb: 2 } }); if (!r) return; t.check("all four bowls are in it, and the end is hers", Object.keys(r.soup.b).filter(k => +k >= 12).length === 4 && ["stayed", "took", "excused"].includes(r.done.how), JSON.stringify(r)); }
    if (!part || part === "2") { const r = await play("she's third, somebody else closes the rounds", "cc", { pour: { aa: 100, bb: 100, dd: 0 } }); if (!r) return; t.check("she goes by what the first one closed", r.done.how !== "late" && Object.keys(r.soup.b).filter(k => +k >= 12).length === 4, JSON.stringify(r)); }
    if (!part || part === "3") { const p = play("the first one goes quiet", "bb", {}, { take: 1 }); const q = setInterval(() => g(`(${HG}.rt && ${B} && ${B}.phase === "spoon" && (window.__rob.quiet.aa = 1), 1)`).catch(() => 0), 400); const r = await p; clearInterval(q); if (!r) return; t.check("the next one takes over, nobody's stuck", r.gone >= 1 && r.done.how !== "late", JSON.stringify(r)); }
    t.check("no errors", !(await g(`${D}.err()`)), await g(`${D}.err()`));
  },
});
