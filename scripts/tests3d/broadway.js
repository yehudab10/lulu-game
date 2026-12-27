// 🎭 THE SCHMALTZ THEATER (ci/broadway): the timetable is one for everybody, both shows play from curtain to curtain with nobody lost or missing, a ticket
// gets her to her seat and into the evening, late comers wait for the gap, being a nuisance gets her thrown out, and nothing is left behind afterwards.
module.exports = {
  name: "broadway", viewport: { width: 844, height: 390 }, query: "&enable=town,foot,interiors,broadway,together,lulu,alive,houseitems",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, broadway: { hint: 1, candy: 9 } } },
  async run(t) {
    const g = t.game, B = "ctx.broadway.debug";
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await g(`fetch("assets/music/shows.json").then(r => r.json()).then(() => 1)`); await g(`(${B}.score("kvetch"), ${B}.Room.R, true)`); await t.frames(20);
    // the timetable
    const T = await g(`(() => { const C = ${B}.C, S = ${B}.SHOWS, len = id => S[id].len, out = { gaps: [], kinds: {}, bad: 0 }; let last = null; for (let s = 1800 * 9000; s < 1800 * 9006; s += 5) { const o = C.onAt(s, len), again = C.onAt(s, len); if (!o || o.P.n !== again.P.n) out.bad++; if (o && o.on && (!last || last !== o.P.n)) { out.kinds[o.P.show] = (out.kinds[o.P.show] || 0) + 1; last = o.P.n; } const q = C.next(s, len); out.gaps.push(q.inS); if (q.inS < 0) out.bad++; } return { bad: out.bad, kinds: out.kinds, wait: Math.max(...out.gaps) }; })()`);
    t.check("a show is on or coming at any second, both take turns, the wait is never long", T.bad === 0 && T.kinds.kvetch === 12 && T.kinds.kugel === 12 && T.wait < 14 * 60, JSON.stringify(T));
    // the scores
    for (const id of ["kvetch", "kugel"]) {
      const R = await g(`(() => { const S = ${B}.score("${id}"), bad = [], M = ["at", "K"]; if (Math.abs(S.len - ${B}.SHOWS["${id}"].len) > 0.6) bad.push("length " + S.len); let end = 0; for (const s of S.says) { if (s.who !== "all" && !S.cast[s.who]) bad.push("nobody called " + s.who); if (!s.sung && s.text.length > 84) bad.push("too long: " + s.text); if (!(s.t >= 0 && s.t < S.len)) bad.push("line out of the evening: " + s.text); }
        const sp = S.says.filter(s => !s.sung); for (let i = 1; i < sp.length; i++) if (sp[i].t < sp[i - 1].t + sp[i - 1].d - 0.4) bad.push("talks over: " + sp[i].text); for (const d of S.dances) { if (!S.cast[d.who]) bad.push("dancer " + d.who); if (!(d.t1 > d.t0)) bad.push("dance " + d.move + " @" + d.t0.toFixed(1)); } for (const a of S.auds) if (!["clap", "laugh", "gasp", "stand"].includes(a.kind)) bad.push(a.kind);
        const c = S.curT, up = S.len - 14; if (c.at(1, {}).k > 0.01 || c.at(up, {}).k < 0.99 || c.at(S.len, {}).k > 0.01) bad.push("curtain"); return { len: S.len, says: S.says.length, dances: S.dances.length, gaps: S.gaps.length, bad: bad.slice(0, 6) }; })()`);
      t.check(`${id}: the score holds together`, R.bad.length === 0 && R.says > 40 && R.gaps > 0, JSON.stringify(R));
    }
    // in: the lobby, a ticket, the seat
    await g(`(${B}.at("kvetch", -40), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    await g(`ctx.broadway.enter()`); if (!await t.until(`__lulu3d.ctx.state === "interior" && __lulu3d.ctx.broadway.debug.B && __lulu3d.ctx.broadway.debug.B.st`, "inside", 60000)) return t.check("inside", false, await g(`${B}.err()`)); await t.frames(30);
    const RT = `${B}.Room.R.rt`; const door0 = await g(`${B}.B.D.doors.every(d => d.on)`); t.check("no ticket, no seats: Mr. Fein's doors are shut to her", door0);
    await g(`(ctx.broadway.ticket("front"), true)`); await t.frames(10); t.check("with a ticket they open", await g(`!${B}.B.D.doors.some(d => d.on)`));
    await g(`(${B}.at("kvetch", 30), true)`); await t.frames(20); t.check("late: they stay shut in the middle of a scene…", await g(`${B}.B.D.doors.every(d => d.on)`));
    await g(`(${B}.at("kvetch", ${B}.score("kvetch").gaps[0] + 1), true)`); await t.frames(20); t.check("…and open between two", await g(`!${B}.B.D.doors.some(d => d.on)`));
    await g(`(${B}.at("kvetch", -20), ${B}.mishap(null), window.__s = ${B}.Room.sit(${RT}), true)`); await t.until(`${"__lulu3d.ctx.broadway.debug.Room.R.rt"}.data.seatS`, "seated", 20000); await t.until(`!__lulu3d.ctx.broadway.debug.B.slide`, "along the row", 20000); await t.frames(10);
    const seat = await g(`(() => { const p = ${RT}.lulu.obj.position, s = ${B}.B.seat; return { d: Math.hypot(p.x - s.x, p.z - s.z), z: p.z, mode: !!${RT}.mode, bar: document.getElementById("bwActs").classList.contains("on") }; })()`); t.check("she sits in her seat, the picture is the stage", seat.d < 0.1 && seat.z > -2 && seat.mode && seat.bar, JSON.stringify(seat));
    // the evening, all of it, a second at a time
    for (const id of ["kvetch"]) {
      const W = await g(`(() => { const st = ${B}.B.st, S = st.S, bad = [], seen = new Set(), V = new st.K.THREE.Vector3(); let lines = 0, mv = 0; st.set(-5, 0); for (let s = -5; s < S.len; s += 0.25) { st.set(s, 0.25); if (st.line) { lines++; const w = st.line.who; if (S.cast[w]) { const a = st.A[w], x = a.p.obj.position.x; if (Math.abs(x) > 5.9 || !a.p.obj.visible) bad.push(w + " speaks from the wings @" + s); else { const off = Math.abs(x - st.camX); if (off > st.camW * 0.62) bad.push(w + " speaks out of the picture @" + s); } } } for (const k in st.A) { const o = st.A[k].p.obj; if (!Number.isFinite(o.position.x + o.position.y + o.rotation.y)) bad.push(k + " NaN @" + s); if (o.visible) seen.add(k); } if (!(st.camW > 2 && st.camW < 20)) bad.push("camera @" + s); }
        for (const k in st.A) if (!seen.has(k)) bad.push(k + " never comes on"); const mid = S.len * 0.5; st.set(mid, 0); const a = Object.values(st.A).map(q => q.p.obj.position.toArray().map(v => +v.toFixed(3)).join()); st.set(3, 0); st.set(mid, 0); const b = Object.values(st.A).map(q => q.p.obj.position.toArray().map(v => +v.toFixed(3)).join()); if (a.join("|") !== b.join("|")) bad.push("not the same second twice: " + a.map((v, i) => [Object.keys(st.A)[i], v, b[i]]).filter(q => q[1] !== q[2]).slice(0, 2).join(" | ")); return { lines, bad: bad.slice(0, 8), n: bad.length }; })()`);
      t.check(`${id}: every line is said on stage and in the picture; any second is the same whenever you look`, W.n === 0, JSON.stringify(W));
    }
    // what she does
    await g(`(${B}.at("kvetch", 60), true)`); await t.frames(20); const c0 = await g(`${B}.Room.S.candy`);
    await g(`(document.querySelector('#bwActs [data-act=candy]').dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), true)`); await t.frames(12); t.check("a candy: it's loud, heads turn", await g(`${B}.Room.S.candy === ${c0} - 1 && !!${B}.B.turn && ${B}.B.strikes > 0`));
    // called up
    await g(`(() => { const c = ${B}.B.st.S.call; ${B}.at("kvetch", c.t + 1); return true; })()`); await t.frames(20); t.check("near the end somebody points at her", await g(`document.querySelector('#bwActs [data-act=stand]').classList.contains("call") && ${RT}.data.seatS.sel === [...document.querySelectorAll("#bwActs button:not(.no)")].findIndex(b => b.dataset.act === "stand")`));
    await g(`(document.querySelector('#bwActs [data-act=stand]').dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), true)`); await t.until(`__lulu3d.ctx.broadway.debug.B.up && __lulu3d.ctx.broadway.debug.B.up.on`, "up", 15000); await g(`(() => { const c = ${B}.B.st.S.call; ${B}.at("kvetch", c.t0 + 3); return true; })()`); await t.frames(20);
    t.check("…and she's in the line", await g(`${RT}.lulu.obj.position.z > 5 && ${RT}.lulu.obj.position.y > -0.6`)); await g(`(() => { const c = ${B}.B.st.S.call; ${B}.at("kvetch", c.t1 + 1); return true; })()`); await t.until(`!__lulu3d.ctx.broadway.debug.B.up.on`, "back", 15000); await t.frames(20); t.check("back in her seat, and it counts once", await g(`${RT}.lulu.obj.position.z < 3 && ${B}.Room.S.stage === 1`));
    // up from her chair while she's in the line: she's off the stage, not held on her mark; and no seats to a play that's over
    await g(`(() => { const b = ${B}.B, c = b.st.S.call; b.up = { on: true, hits: 0, going: true }; ${B}.at("kvetch", c.t0 + 3); return true; })()`); await t.frames(12); const on0 = await g(`${RT}.lulu.obj.position.z`);
    await t.key("Backspace"); await t.until(`!__lulu3d.ctx.broadway.debug.Room.R.rt.data.seatS`, "up", 15000); await t.frames(20); const z1 = await g(`${RT}.lulu.obj.position.z`); t.check("GET UP while she's up there: she stands in the aisle, she can walk", on0 > 5 && z1 < 2 && !await g(`!!(${B}.B.up && ${B}.B.up.on)`), JSON.stringify([on0, z1]));
    const SL = await g(`(() => { const o = { P: ${B}.C.perf(40), t: 9999, on: false, len: 200 }, s = ${B}.Room.selling(o), q = ${B}.Room.selling({ ...o, t: 50, on: true }); return [s.P.n, s.t < 0, q.P.n]; })()`); t.check("a show that's over sells nothing: the window sells the next one", SL[0] === 41 && SL[1] && SL[2] === 40, JSON.stringify(SL));
    await g(`(${B}.at("kvetch", -20), window.__s = ${B}.Room.sit(${RT}), true)`); await t.until(`${"__lulu3d.ctx.broadway.debug.Room.R.rt"}.data.seatS`, "seated again", 20000); await t.until(`!__lulu3d.ctx.broadway.debug.B.slide`, "along the row", 20000);
    // a nuisance is thrown out
    await g(`(${B}.at("kvetch", 60), ${B}.B.strikes = 2.9, true)`); await t.frames(5); await g(`(document.querySelector('#bwActs [data-act=candy]').dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "Mr. Fein", 15000); t.check("thrown out: no ticket, no seat", await g(`!${B}.Room.S.tix && !${RT}.mode`));
    for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { await t.page.keyboard.press("Enter"); await t.frames(20); }
    // the second show, built in the same house
    await g(`(${B}.at("kugel", -20), true)`); await t.until(`__lulu3d.ctx.broadway.debug.B.st.S.id === "kugel"`, "the kugel", 20000);
    const K = await g(`(() => { const st = ${B}.B.st, S = st.S, bad = [], seen = new Set(); st.set(-5, 0); for (let s = -5; s < S.len; s += 0.25) { st.set(s, 0.25); const w = st.line && st.line.who; if (w && S.cast[w]) { const a = st.A[w], x = a.p.obj.position.x; if (Math.abs(x) > 5.9 || !a.p.obj.visible) bad.push(w + " speaks from the wings @" + s); else if (Math.abs(x - st.camX) > st.camW * 0.62) bad.push(w + " speaks out of the picture @" + s); } for (const k in st.A) if (st.A[k].p.obj.visible) seen.add(k); } for (const k in st.A) if (!seen.has(k)) bad.push(k + " never comes on"); return { bad: bad.slice(0, 8), n: bad.length }; })()`); t.check("kugel: every line is said on stage and in the picture", K.n === 0, JSON.stringify(K));
    // the small disasters
    const M = await g(`(async () => { const D = await import("./js/features/broadway/mishaps.js"), n = {}; for (let i = 0; i < 800; i++) { const k = D.tonight(16000 + i) || "none"; n[k] = (n[k] || 0) + 1; } return n; })()`); t.check("three nights in four something goes wrong, every kind of it", Object.keys(M).length === 6 && Object.values(M).every(v => v > 60), JSON.stringify(M));
    for (const k of ["late", "stuck", "mouse", "sneeze", "power"]) { await g(`(${B}.mishap("${k}"), true)`); await t.frames(6); await g(`(() => { const st = ${B}.B.st; st.set(20, 0); for (let s = 20; s < 210; s += 0.2) st.set(s, 0.2); return true; })()`); }
    t.check("none of them stops the show", !(await g(`${B}.err()`)), await g(`${B}.err()`));
    // out again: nothing of ours stays
    const SND = `import("./js/features/broadway/sound.js")`, clap = await t.L(`import("./js/audio.js").then(a => (a.unlockAudio(), ${SND})).then(m => (m.applause(40, 1), m.crowdLive()))`);
    await g(`(${B}.at(null), ${RT}.leave(), true)`); await t.until(`__lulu3d.ctx.state !== "interior"`, "out", 30000); await t.frames(20);
    t.check(`out in the street nobody claps any more (${clap} → 0)`, clap > 0 && await t.L(`${SND}.then(m => m.crowdLive())`) === 0);
    t.check("she's out, and the theater with her", await g(`!${B}.B && !document.body.classList.contains("bw-seat") && !document.getElementById("bwCap").classList.contains("on")`));
  },
};
