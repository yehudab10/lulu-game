// 🎼 The score (js/score.js + features/hustle/score.js) and the 📻 radio's own songs (features/hustle/data.js):
//   • every new track is really there (3d/assets/music), and every station song has a name for the ticker
//   • a station plays a song, then the NEXT one from its start (not where it was left); on Chanukah SIMCHA starts on
//     its Chanukah song
//   • a police chase: 'Left Lane Getaway' takes over on LULU FM and on foot — a station she picked keeps playing — and
//     the trip's own music comes back when the chase is over
//   • rooms: the room table (ROOM_MUSIC) names real rooms; walking into one plays its music; a stranger's house plays
//     the tiptoe theme (sneaking) or the home theme (a guest)
module.exports = {
  name: "score",
  query: "&enable=hustle,interiors,cityhall,seasons",
  viewport: { width: 1280, height: 720 },
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { best: 1000, settings: { quality: "low", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const src = () => t.L(`import("./js/audio.js").then(m => m.musicSrc())`);
    const SCORE = `import("./js/score.js")`, DATA = `import("./js/features/hustle/data.js")`;

    // ── the files ────────────────────────────────────────────────────────────
    const files = await t.L(`Promise.all([${SCORE}, ${DATA}]).then(([s, d]) => ({
      tracks: Object.values(s.TRACK), rooms: s.ROOM_MUSIC, moments: s.MOMENTS,
      songs: Object.keys(d.SONGS), stations: d.STATIONS.map(x => ({ id: x.id, tracks: (x.tracks || []).concat(...Object.values(x.seasonal || {})) })) }))`);
    const own = [...new Set(files.tracks.concat(files.songs.filter(u => u.startsWith("assets/music/"))))];
    t.check(`the game's own music: ${own.length} tracks (7 for moments + rooms, 8 radio songs, 3 talk shows)`, own.length === 18, own.join(", "));
    const sizes = await t.L(`Promise.all(${JSON.stringify(own)}.map(u => fetch(u).then(r => r.ok ? r.blob() : null).then(b => [u, b ? b.size : 0])))`);
    t.check("…every one of them is really there (an mp3 of 0.5–2.5 MB)", sizes.every(([, n]) => n > 5e5 && n < 2.5e6), sizes.filter(([, n]) => !(n > 5e5 && n < 2.5e6)).map(x => x.join(" ")).join(" | "));
    const unnamed = files.stations.flatMap(s => s.tracks.filter(u => !files.songs.includes(u)).map(u => s.id + ": " + u));
    t.check("every station song has a name for the ticker (SONGS)", unnamed.length === 0, unnamed.join(" | "));
    const country = files.stations.find(s => s.id === "country");
    t.check("🤠 ROUTE 9 COUNTRY has three songs of its own", !!country && country.tracks.length === 3 && country.tracks.every(u => u.startsWith("assets/music/")), JSON.stringify(country));
    const noRoom = await g(`(${JSON.stringify(Object.keys(files.rooms))}).filter(id => !ctx.interiors[id])`);
    t.check("the room table names real rooms", noRoom.length === 0, noRoom.join(", "));

    // ── the radio: a song, then the next one from its start ─────────────────
    await g(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts")) return;
    await t.key("KeyL");                                           // (a real key press the game doesn't use: the browser lets audio play)
    await t.L(`import("./js/audio.js").then(m => (m.unlockAudio(), m.audio.musicOn || m.toggleMusic(), true))`);
    await g(`(ctx.hustle.hold(1e6), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 0, true)`);
    await t.frames(10);
    t.check("LULU FM: the trip's own track", await src() === "../luludriving.mp3", await src());
    await g(`ctx.hustle.radio.tune("country")`);
    await t.frames(4);
    const first = await src();
    t.check("ROUTE 9 COUNTRY: one of its songs is on", country.tracks.includes(first), first);
    await g(`(ctx.hustle.radio.debugNextSong(), true)`);
    await t.until(`(() => { const s = __lulu3d.ctx.hustle.radio.state(); return s.src !== ${JSON.stringify(first)}; })()`, "the next song comes on", 20000);
    const second = await src();
    t.check("…the NEXT song of the station", country.tracks.includes(second) && country.tracks.indexOf(second) === (country.tracks.indexOf(first) + 1) % 3, `${first} → ${second}`);
    t.check("…the DJ says what's on", await t.L(`/up next/.test(document.querySelector(".hs-radio .tx").textContent)`), await t.L(`document.querySelector(".hs-radio .tx").textContent`));
    const left = await t.L(`import("./js/audio.js").then(m => m.musicLeft())`);
    t.check("…and how much of it is left can be read (a song plays to its end)", left == null || left > 60, String(left));

    // ── 🎙️ KVETCH 1450: the call-in bed, then a recorded show (heard like a song, to its end), then calls again ──
    const vol = () => g(`ctx.hustle.radio.volume()`);
    const tick = () => t.L(`document.querySelector(".hs-radio .tx").textContent`);
    const shows = await t.L(`${DATA}.then(d => d.SHOWS)`);
    await g(`ctx.hustle.radio.tune("talk")`);
    await t.frames(4);
    t.check("KVETCH opens on its hold music, as a quiet bed", await src() === "../lulu.mp3" && await vol() < 0.15, `${await src()} @ ${await vol()}`);
    t.check("…and the ticker says which show is next", /next: .*Barry Buckman/.test(await tick()), await tick());
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`window.__lulu3d.ctx.hustle.radio.state().src !== "../lulu.mp3"`, "the show comes on", 8000);
    await t.frames(4);
    t.check("then 'Lulu Breaking News' comes on", /breaking-news/.test(await src() || "") && !!shows[await src()], await src());
    t.check("…at a song's volume, not the bed's", await vol() >= 0.3, String(await vol()));
    t.check("…Dr. Feh's text call-ins wait while it talks", await g(`(ctx.hustle.radio.debugMsgT(0), true)`) && (await t.frames(30), !/CALLER|^\s*AD\b/.test(await tick())), await tick());
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`window.__lulu3d.ctx.hustle.radio.state().src === "../lulu.mp3"`, "back to the phones", 8000);
    await g(`ctx.hustle.radio.debugNextSong()`);
    await t.until(`/daily-kvetch/.test(window.__lulu3d.ctx.hustle.radio.state().src || "")`, "the other show", 8000);
    t.check("…calls again, then the other show ('The Daily Kvetch')", /daily-kvetch/.test(await src() || ""), await src());
    const talk = await g(`ctx.hustle.radio.playlist("talk")`);
    t.check("…and a third, 'The Lakewood Address': every show has the phones before it", talk.length === 6 && talk.every((u, i) => (i % 2 ? !!shows[u] : u === "../lulu.mp3")) && /lakewood-address/.test(talk[5]), talk.join(", "));

    // ── 🕎 on Chanukah SIMCHA starts on its Chanukah song ────────────────────
    const plain = await g(`ctx.hustle.radio.playlist("simcha")`);
    t.check("SIMCHA on an ordinary day: five songs, no Chanukah song", plain.length === 5 && !plain.some(u => /dreidel/.test(u)), plain.join(", "));
    if (await g(`!!(ctx.seasons && ctx.seasons.debug && ctx.seasons.debug.season)`)) {
      await g(`(ctx.seasons.debug.season("chanukah", 5), ctx.hustle.radio.debugSeason(), true)`);
      const ch = await g(`ctx.hustle.radio.playlist("simcha")`);
      t.check("…on Chanukah: 'The Dreidel Drop' first", ch.length === 6 && /dreidel-drop/.test(ch[0]), ch.join(", "));
      await g(`ctx.hustle.radio.tune("simcha")`);
      await t.frames(4);
      t.check("…and tuning in lands on it", /dreidel-drop/.test(await src() || ""), await src());
      t.check("…the ticker names it", await t.L(`/The Dreidel Drop.*DJ Kugel/.test(document.querySelector(".hs-radio .tx").textContent)`), await t.L(`document.querySelector(".hs-radio .tx").textContent`));
      await t.shot("radio-chanukah");
      await g(`(ctx.seasons.debug.season(null), ctx.hustle.radio.debugSeason(), true)`);
    }

    // ── 🚨 a police chase ────────────────────────────────────────────────────
    const CHASE = files.moments.chase;
    await g(`ctx.hustle.radio.tune("auto")`);
    await t.frames(4);
    t.check("back on LULU FM", await src() === "../luludriving.mp3", await src());
    await g(`(L3.emit("cop:chase", { active: true, reason: "test" }), true)`);
    await t.frames(4);
    t.check("a chase on LULU FM: the chase music takes over", await src() === CHASE, await src());
    await g(`ctx.hustle.radio.tune("simcha")`);
    await t.frames(4);
    t.check("…a station she picks keeps playing through the chase", /wedding|story-electric|luludriving|merge-left|table-nine/.test(await src() || "") && await src() !== CHASE, await src());
    await g(`ctx.hustle.radio.tune("auto")`);
    await t.frames(4);
    t.check("…back to LULU FM mid-chase: the chase music again", await src() === CHASE, await src());
    await g(`(L3.emit("cop:chase", { active: false, result: "escaped" }), true)`);
    await t.frames(4);
    t.check("the chase is over: the trip's own music is back", await src() === "../luludriving.mp3", await src());
    // a scene's own music wins: a chase never replaces it
    await g(`(L3.emit("cop:chase", { active: true, reason: "test" }), true)`);
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../court.mp3"), true))`);
    await t.frames(4);
    t.check("a scene's own music is left alone during a chase", await src() === "../court.mp3", await src());
    await g(`(L3.emit("cop:chase", { active: false, result: "busted" }), true)`);
    await t.frames(4);
    t.check("…and after it", await src() === "../court.mp3", await src());
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../luludriving.mp3"), true))`);

    // ── 🤫 a stranger's house ────────────────────────────────────────────────
    await g(`(L3.emit("homes:enter", { key: "test:0", name: "Goldberg", mode: "sneak", via: "window" }), true)`);
    t.check("sneaking into a house: the tiptoe theme", await src() === files.moments.sneak, await src());
    await g(`(L3.emit("homes:enter", { key: "test:0", name: "Goldberg", mode: "guest", via: "door" }), true)`);
    t.check("waved in as a guest: the home theme", await src() === files.moments.guest, await src());
    await t.L(`import("./js/audio.js").then(m => (m.setMusic("../luludriving.mp3"), true))`);

    // ── a room plays its own music ───────────────────────────────────────────
    await g(`ctx.interiors.cityhall.enter({ exit: () => L3.setState("playing") })`);
    if (await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) {
      t.check("city hall plays its hold music ('Now Serving 37')", await src() === files.rooms.cityhall, await src());
      await t.shot("cityhall");
    }
  },
};
