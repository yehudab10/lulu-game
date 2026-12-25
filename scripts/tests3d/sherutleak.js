// 🧹🚐 THE SHARED TAXI, THERE AND BACK, OVER AND OVER: she gets on, sits with nine people, gets off in the other city, and rides home. Nothing of the van or of who sat in it stays behind.
const probe = require("../lib/leakprobe.js"), { base } = require("../lib/iltrouble.js"), B = base("telaviv"), TRIPS = +(process.env.SHERUT_TRIPS || 5);
module.exports = Object.assign(B, { name: "sherutleak", minutes: 6, query: "&enable=town,foot,abroad,jerusalem,telaviv,interiors,perks,pins,atmos,sherut&abroad=il&town=telaviv&randomCalls=0",
  async run(t) {
    const g = t.game, D = "ctx.sherut.debug", R = "window.__interiors.room", inTown = id => t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in " + id, 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); if (!await inTown("telaviv")) return; const P = await probe(t); let first = null, last = null, seen = 0;
    const ride = async (from, to) => { await g(`(${D}.R.force.rest = false, ctx.sherut.ride({ from: "${from}", to: "${to}" }), true)`); if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "sherutCabin"`, "in the van", 60000)) return false; await t.frames(40); seen += await g(`${R}.people.length >= 6`) ? 1 : 0; await g(`(${R}.leave(), true)`); return inTown(to); };
    for (let i = 1; i <= TRIPS; i++) { if (!await ride("telaviv", "jerusalem") || !await ride("jerusalem", "telaviv")) return; await t.frames(40); last = await P.snap(); if (i === 2) first = last; console.log(`   trip ${i}: ` + P.line(last)); }
    t.check("a full van every time", seen === TRIPS * 2, String(seen)); probe.judge(t, last, `after ${TRIPS} trips`); probe.flat(t, first, last, `trips 2 → ${TRIPS}`);
  } });
