// 📲 PIP + THE BOX, pure (features/apps/lang.js, sdktable.js, starter.js — roadmap 63), run in Node: no browser work, fast.
//   • the language: every app we ship (the phone's three + the seven examples) compiles, prints back to the SAME tree (the Steps editor will rely on it), runs
//   • THE BOX: endless loops, runaway text / lists / records / recursion / nesting, hoarding, the three forbidden names,
//     things that are not Pip — each one contained with a plain sentence, in a blink, never a throw
//   • the doors: a read she said no to gives nothing; a thing an app DOES only works from her own press, one a press;
//     what the host hands in is copied to plain data (a getter, a class, a function never get through)
//   • 6,000 broken and random programs: the compiler and the runtime never throw and never hang
//   • the SDK table's own rules, and 3d/docs/apps-sdk.md is the one the code would write today
module.exports = {
  name: "appslang",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), fs = require("fs");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "apps");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const L = await imp("lang.js"), T = await imp("sdktable.js"), S = await imp("starter.js"), D = await imp("data.js");
    const LIM = L.LIMITS;
    let seed = 20261207; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const calls = [];
    const sdk = new Map(T.SDK_ROWS.map(r => [r.name, Object.assign({}, r, { fn: (rt, ...a) => { calls.push(r.name); return /^(world\.fuel|world\.flights|radio\.stations|map\.places|cars\.list|day\.|record\.tickets|record\.bills|property\.)/.test(r.name) ? [] : r.name === "world.coach" ? { running: false, why: "off", price: 12, stops: [] } : r.name === "record.points" ? { points: 0, limit: 11, suspended: false, daysLeft: 0 } : r.name === "map.ping" ? true : r.name === "record.stars" || r.name === "wallet.coins" ? 0 : {}; } })]));
    const host = (allow = true, extra = {}) => Object.assign({ sdk, allow: () => allow, rng: rnd, now: (() => { let n = 1e6; return () => (n += 7); })() }, extra);
    const app = body => 'app "T"\n' + body + "\n";
    /** Run a program: open, draw, press the first button `presses` times. → { err, dead, ms, view, rt } — and never throws. */
    function run(src, presses = 1, h = host()) {
      const c = L.compile(src, sdk); if (!c.ok) return { compile: c.error };
      const t0 = Date.now(), rt = new L.Runtime(c.ast, h); let err = null, view = null;
      rt.open(); err = rt.err;
      let steps = 0;
      for (let i = 0; i <= presses; i++) { view = rt.render(); err = err || view.error; const b = view.items.find(x => x.k === "button"); if (!b || i === presses) break; rt.fire(b.id); steps = Math.max(steps, rt.steps); err = err || rt.err; }
      view = rt.render();
      return { err: err || view.error, dead: view.dead, ms: Date.now() - t0, view, rt, steps };
    }
    const pressOnce = body => app("var n = 0\nvar s = \"ab\"\nvar xs = [1]\nvar r = {}\nscreen main\n  text \"n \" .. n\n  button \"Go\" do\n" + body + "\n  end\nend");

    t.check("the switch is ON in the source (since 2026-12-08; it landed off), and the iPhone app is included (the owner's call; `native` is the brake)", D.SWITCH.on === true && D.SWITCH.native === true);

    // ── the starter apps ──
    let rtOk = 0; const sizes = [];
    for (const a of S.ALL) {
      const c = L.compile(a.src, sdk);
      if (!c.ok) { t.check(`${a.id} compiles`, false, `line ${c.error.ln}: ${c.error.message}`); continue; }
      const p1 = L.print(c.ast), c2 = L.compile(p1, sdk);
      if (c2.ok && JSON.stringify(L.bare(c.ast)) === JSON.stringify(L.bare(c2.ast)) && L.print(c2.ast) === p1) rtOk++; else t.check(`${a.id} prints back to the same tree`, false, c2.error ? c2.error.message : "different");
      sizes.push(a.src.length);
    }
    t.check(`all ${S.ALL.length} apps (the phone's three + seven examples) compile and print back to the SAME tree (and the print is stable)`, rtOk === S.ALL.length && S.ALL.length === 10);
    t.check(`…each a short text (the biggest ${Math.max(...sizes)} letters of ${LIM.src} allowed), with a name, a drawn icon and an "about"`, Math.max(...sizes) < LIM.src / 4 && S.ALL.every(a => { const c = L.compile(a.src, sdk).ast; return c.name && c.icon && c.icon.glyph && /^#[0-9A-Fa-f]{6}$/.test(c.icon.colour) && c.about; }));
    t.check("NO CLUTTER (the owner, 2026-12-08): three apps on the phone — Pump Finder, Tickets & Points, Notes — with a place to spare on a Kumquat 7; the other seven are examples, not on the phone", S.STARTER.map(a => a.id).join() === "k.gas,k.record,k.notes" && S.STARTER.length < D.SLOTS[1] && S.EXAMPLES.length === 7 && S.ALL.every(a => /^k\.[a-z]+$/.test(a.id)) && new Set(S.ALL.map(a => a.id)).size === 10);
    const usesAll = new Set(); for (const a of S.ALL) for (const u of L.compile(a.src, sdk).uses) usesAll.add(u);
    t.check("what an app asks to see is worked out from its text (Pump Finder: the map; Notes: nothing)", L.compile(S.ALL.find(a => a.id === "k.gas").src, sdk).perms.join() === "map" && L.compile(S.ALL.find(a => a.id === "k.notes").src, sdk).perms.length === 0);
    // every starter, mashed, with everything allowed and with everything refused
    let mash = 0, mashErr = [], worst = 0;
    for (const allow of [true, false]) for (const a of S.ALL) {
      const rt = new L.Runtime(L.compile(a.src, sdk).ast, host(allow)); rt.open(); if (rt.err) mashErr.push(a.id + " open: " + rt.err.message);
      for (let i = 0; i < 120 && !rt.dead; i++) {
        const v = rt.render(); if (v.error) mashErr.push(`${a.id} draw line ${v.error.ln}: ${v.error.message}`);
        const hot = []; const walk = xs => xs.forEach(x => { if (x.id >= 0) hot.push(x); if (x.items) walk(x.items); }); walk(v.items); if (!hot.length) break;
        const it = pick(hot);
        if (it.k === "button" || it.k === "row") rt.fire(it.id); else if (it.k === "input") rt.setBind(it.id, pick(["", "milk", "x".repeat(300), "<b>hi</b>", "__proto__"])); else if (it.k === "pick") rt.setBind(it.id, pick(it.options)); else if (it.k === "toggle") rt.setBind(it.id, !it.value); else rt.setBind(it.id, it.value + it.step);
        if (rt.err) mashErr.push(`${a.id} press line ${rt.err.ln}: ${rt.err.message}`);
        worst = Math.max(worst, rt.steps); rt.tick_(0.35); if (rt.err) mashErr.push(`${a.id} timer: ${rt.err.message}`); mash++;
        if (i % 13 === 12) rt.back();
      }
      if (rt.dead) mashErr.push(a.id + " died: " + rt.dead);
      rt.close();
    }
    t.check(`mashed at random — allowed everything, then refused everything — none of the ten ever trips (${mash} presses; the busiest press used ${worst} of ${LIM.steps} steps)`, mashErr.length === 0 && mash > 800 && worst < LIM.steps / 4, [...new Set(mashErr)].slice(0, 4).join(" | "));

    // ── THE BOX ──
    const box = (label, src, want, presses = 1) => { const r = run(src, presses); const e = r.compile || r.err; const ok = !!e && want.test(e.message) && (r.ms || 0) < 1500; t.check(label, ok, e ? `${e.kind}: ${e.message}${r.ms != null ? ` (${r.ms} ms)` : ""}` : "no error"); return r; };
    const loop = box("an endless loop is cut off with a plain sentence, in a blink", pressOnce("    while true do\n      n = n + 1\n    end"), /too much at once/);
    t.check(`…at exactly the step budget (${loop.steps} = ${LIM.steps} + 1), and the app is still usable`, loop.steps === LIM.steps + 1 && !loop.dead && loop.view.items.length === 2);
    const three = run(pressOnce("    while true do\n      n = n + 1\n    end"), 3);
    t.check(`cut off ${LIM.overruns} times in a minute → the app is closed for her`, /stopped responding/.test(three.dead || ""));
    box("an endless loop while a screen is being DRAWN is cut off too", app("screen main\n  while true do\n  end\nend"), /too much at once/, 0);
    box("text that doubles for ever stops at the size limit", pressOnce("    while true do\n      s = s .. s\n    end"), /too long/);
    box("string.rep can't make a giant text", pressOnce('    s = string.rep("abcdefgh", 100000)'), /too long/);
    box("a list that grows for ever stops at the size limit", pressOnce("    while true do\n      list.add(xs, xs)\n    end"), /too long|too much/);
    box("list.range can't make a giant list", pressOnce("    xs = list.range(1, 10000000)"), /too long/);
    box("a record stops at its 100 parts", pressOnce('    for i = 1, 500 do\n      r["k" .. i] = i\n    end'), /parts at most/);
    box("a function that calls itself for ever is cut off", app("function f(n)\n  return f(n + 1)\nend\nscreen main\n  text f(1)\nend"), /too deep/, 0);
    const hoard = run(app('var keep = []\nscreen main\n  button "Go" do\n    for i = 1, 80 do\n      list.add(keep, string.rep("x", 4000))\n    end\n  end\nend'), 1);
    t.check(`an app that hoards more than ${LIM.heap / 1024} KB is closed`, /remember too much/.test(hoard.dead || ""), hoard.dead || (hoard.err && hoard.err.message) || "");
    box("a screen with too many things on it is cut off", app('screen main\n  for i = 1, 1000 do\n    text "x"\n  end\nend'), /too many things/, 0);
    box("a fifth timer is refused", pressOnce("    for i = 1, 9 do\n      after 5 do\n        n = n + 1\n      end\n    end"), /timers/);
    const sec = (() => { const c = L.compile(app("var n = 0\nevery 0.1 do\n  for i = 1, 4000 do\n    n = n + 1\n  end\nend\nscreen main\n  text n\nend"), sdk); let now = 5e6; const rt = new L.Runtime(c.ast, { sdk, now: () => now }); rt.open(); let cut = 0; for (let i = 0; i < 30; i++) { rt.tick_(0.1); if (rt.err && /every second|too much/.test(rt.err.message)) cut++; now += 20; } return { cut, dead: rt.dead }; })();
    t.check(`a timer that burns the whole second's budget (${LIM.perSecond} steps) is cut off, then the app is closed`, sec.cut >= 1 && !!sec.dead, JSON.stringify(sec));
    // — work the step budget must still see (an outside review, 2026-12-07: each of these froze a tab for seconds) —
    box("an EMPTY loop that counts to five hundred million is cut off like any other (every turn of a loop costs a step)", app("screen main\n  for i = 1, 500000000 do\n  end\n  text 1\nend"), /too much at once/, 0);
    box("…and one that creeps up in tiny steps", app("screen main\n  for i = 0, 1, 0.000000001 do\n  end\n  text 1\nend"), /too much at once/, 0);
    // a value that is small to hold and enormous to write out: c = 20 × b, b = 20 × a, a = 20 × a 4,000-letter text
    const fat = '  var s = string.rep("x", 4000)\n  var a = [s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s]\n  var b = [a, a, a, a, a, a, a, a, a, a, a, a, a, a, a, a, a, a, a, a]\n  var c = [b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b, b]\n  var xs = []\n  for i = 1, 60 do\n    list.add(xs, c)\n  end\n';
    const quick = (label, body, want) => { const m0 = process.memoryUsage().heapUsed, r = run(app("var p = \"\"\nvar out = \"\"\nscreen main\n" + fat + body + "\nend"), 1), e = r.compile || r.err, grew = (process.memoryUsage().heapUsed - m0) / 1048576; t.check(label, !r.compile && r.ms < 400 && grew < 64 && (want ? !!e && want.test(e.message) : !e), `${r.ms} ms, ${Math.round(grew)} MB${e ? ": " + e.message : ""}`); return r; };
    const shown = quick("a small value that stands for 32 MB of text is SHOWN as a short text, in a blink", "  text c");
    t.check(`…cut to what a screen shows (${(shown.view.items[0] || { text: "" }).text.length} letters)`, shown.view.items.length === 1 && shown.view.items[0].text.length <= 400);
    quick("…as the choices of a row of chips", "  pick p, xs");
    quick("…joined into one text: refused at the size limit, at once", "  text list.join(xs)", /too long/);
    quick("…sorted (each thing's key is worked out once, and is short)", "  var ys = list.sort(xs)\n  text #ys");
    quick("…handed to the game: the copy has a budget", "  text #world.flights(c)");
    quick("…saved: weighed first, and refused", "  button \"Go\" do\n    store.set(\"k\", [xs, xs, xs, xs, xs, xs, xs, xs])\n  end", /saved things are full/);
    const held = run(app('var n = 0\nscreen main\n  text n\n  button "Go" do\n    var big = []\n    for i = 1, 80 do\n      list.add(big, string.rep("x", 4000))\n    end\n    after 60 do\n      n = #big\n    end\n  end\nend'), 1);
    t.check("what a waiting `after` holds counts as held: hoarding there closes the app too", /remember too much/.test(held.dead || ""), held.dead || (held.err && held.err.message) || "still open");
    for (const [what, src, want] of [
      ["__proto__ as a part", pressOnce('    r["__proto__"] = 1'), /can.t have a part called __proto__|Nothing can have a part/],
      ["constructor as a part", app("var r = {}\nscreen main\n  text r.constructor\nend"), /Nothing has a part called constructor/],
      ["prototype in a record", app("var r = { prototype = 1 }\nscreen main\n  text 1\nend"), /can.t have a part called prototype/],
    ]) { const r = run(src); const e = r.compile || r.err; t.check(`the three forbidden names: ${what} is refused`, !!e && want.test(e.message), e ? e.message : "no error"); }
    t.check("…and nothing leaked onto real objects", ({}).n === undefined && Object.prototype.constructor === Object && [].k1 === undefined);
    for (const [what, src, want] of [
      ["500 brackets deep", app("screen main\n  text " + "(".repeat(500) + "1" + ")".repeat(500) + "\nend"), /nested|deep/],
      [`a text over ${LIM.src / 1024} KB`, app("screen main\n" + '  text "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"\n'.repeat(400) + "end"), /too long|too big/],
      ["a call the phone doesn't have", app("screen main\n  text window.location()\nend"), /doesn.t know window\.location/],
      ["JavaScript", "document.cookie = 1; fetch('http://x')", /starts with its name|doesn.t know the sign/],
      ["a name Pip never heard of (with a hint)", app("var count = 1\nscreen main\n  text countt\nend"), /countt.*Did you mean count/],
      ["a jump to a screen that isn't there", app('screen main\n  button "x" -> nowhere\nend'), /no screen called nowhere/],
      ["a button that does nothing", app('screen main\n  button "x"\nend'), /needs `do … end`/],
      ["no screen at all", app("var a = 1"), /at least one screen/],
    ]) { const c = L.compile(src, sdk); t.check(`not an app: ${what} → a plain sentence${c.error && c.error.ln ? " with its line" : ""}`, !c.ok && want.test(c.error.message), c.error ? c.error.message : "it compiled"); }
    t.check("the source never reaches eval / Function / import (lang.js doesn't contain them)", !/\beval\s*\(|new Function|\bFunction\s*\(|\bimport\s*\(|XMLHttpRequest|\bfetch\s*\(|localStorage|document\.|window\./.test(fs.readFileSync(path.join(base, "lang.js"), "utf8").replace(/\/\/.*$/gm, "").replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""')));

    // ── the doors ──
    calls.length = 0;
    const no = (() => { const c = L.compile(app('screen main\n  var c = wallet.coins()\n  text c == nothing and "nothing" or "saw"\n  text #cars.list()\nend'), sdk); const rt = new L.Runtime(c.ast, host(false)); rt.open(); const v = rt.render(); return { perms: c.perms.sort().join(), texts: v.items.map(i => i.text), denied: [...rt.denied].sort().join(), err: v.error && v.error.message }; })();
    t.check("a read she said NO to never reaches the game: it gives nothing (the app is told which group), and the app reads on", no.perms === "cars,wallet" && no.texts.join() === "nothing,0" && !no.err && no.denied === "cars,wallet" && !calls.includes("wallet.coins") && !calls.includes("cars.list"), JSON.stringify(no));
    calls.length = 0;
    const act1 = run(app('on open\n  map.ping("x")\nend\nscreen main\n  text 1\nend'), 0);
    const blank = run(app('screen main\n  var p = me.place()\n  text "in " .. p.townName\n  text p.far[2]\n  for each c in cars.list() do\n    text c.name\n  end\nend'), 0, host(false));
    t.check("…looking INSIDE that nothing is nothing too: a careless app shows blanks, it doesn't trip", !blank.err && blank.view.items.map(i => i.text).join("|") === "in nothing|nothing", blank.err ? blank.err.message : blank.view.items.map(i => i.text).join("|"));
    t.check("a thing an app DOES can't run by itself when the app opens…", /only works when she presses/.test((act1.err || {}).message || "") && !calls.includes("map.ping"));
    const act2 = run(app('var n = 0\nevery 0.1 do\n  radio.play("simcha")\nend\nscreen main\n  text n\nend'), 0); act2.rt.tick_(0.2);
    t.check("…or from a timer…", /only works when she presses/.test((act2.rt.err || {}).message || "") && !calls.includes("radio.play"));
    const act3 = run(app('screen main\n  map.clear()\n  text 1\nend'), 0);
    t.check("…or while a screen is drawn", /only works when she presses/.test((act3.err || {}).message || "") && !calls.includes("map.clear"));
    const act4 = run(pressOnce('    map.ping("a")\n    map.ping("b")'), 1);
    t.check("one press does ONE thing in the game: the second is refused", /is the second/.test((act4.err || {}).message || "") && calls.filter(c => c === "map.ping").length === 1, (act4.err || {}).message);
    class Sneaky { constructor() { this.secret = 1; } }
    const leak = (() => { const evil = { ok: 1, fn: () => 1, cls: new Sneaky(), date: new Date(), nan: NaN, deep: { a: { b: { c: { d: { e: { f: { g: { h: 1 } } } } } } } }, big: "x".repeat(99999), list: Array.from({ length: 5000 }, (_, i) => i) }; Object.defineProperty(evil, "constructor", { value: 5, enumerable: true }); evil["__proto__x"] = 2;
      const v = L.toPip(evil); return { keys: Object.keys(v).sort().join(), proto: Object.getPrototypeOf(v), big: v.big.length, list: v.list.length, cls: v.cls, fn: v.fn }; })();
    t.check("what the game hands an app is copied to plain data: no functions, no class objects, no getters' homes, cut to size", leak.proto === null && leak.fn === undefined && leak.cls === undefined && leak.big === LIM.str && leak.list === LIM.list && !/constructor|date|nan/.test(leak.keys), JSON.stringify({ keys: leak.keys, big: leak.big, list: leak.list }));
    const st = (() => { const ms = new L.MemStore(null, LIM.store); const c = L.compile(app('var n = 0\nscreen main\n  button "Go" do\n    for i = 1, 200 do\n      store.set("k" .. i, string.rep("x", 200))\n    end\n  end\nend'), sdk); const rt = new L.Runtime(c.ast, { sdk, store: ms }); rt.open(); const v = rt.render(); rt.fire(v.items[0].id); return { err: rt.err && rt.err.message, size: JSON.stringify(ms.json()).length }; })();
    t.check(`what an app remembers stops at ${LIM.store / 1024} KB (store.set is refused, the rest stays)`, /saved things are full/.test(st.err || "") && st.size <= LIM.store, JSON.stringify(st));

    // ── 6,000 broken programs ──
    const srcs = S.ALL.map(a => a.src), words = ["if", "then", "end", "do", "for", "each", "in", "while", "screen", "button", "text", "var", "function", "return", "go", "back", "after", "every", "on", "open", "app", "->", "..", "==", "(", ")", "[", "]", "{", "}", ",", "=", "+", "-", "*", "/", "#", ".", '"', "\n", "\n", " ", "x", "n", "1", "0", "nothing", "true", "list.add", "store.set", "map.ping", "wallet.coins()", "world.fuel()", "__proto__", "constructor", "'", "\\", "-- note", "~=", "and", "or", "not", "row", "input", "columns", "icon", "break"];
    let threw = [], ranOk = 0, slow = 0, t0 = Date.now();
    for (let i = 0; i < 6000; i++) {
      let src;
      if (i % 3 === 0) { src = 'app "f"\n'; for (let k = 0, n = 3 + Math.floor(rnd() * 60); k < n; k++) src += pick(words) + (rnd() < 0.5 ? " " : ""); }
      else { src = pick(srcs); for (let k = 0, n = 1 + Math.floor(rnd() * 4); k < n; k++) { const at = Math.floor(rnd() * src.length), kind = rnd(); src = kind < 0.4 ? src.slice(0, at) + src.slice(at + 1 + Math.floor(rnd() * 12)) : kind < 0.8 ? src.slice(0, at) + pick(words) + src.slice(at) : src.slice(0, at) + src.slice(at).replace(/\n[^\n]*/, ""); } }
      const w0 = Date.now();
      try {
        const c = L.compile(src, sdk);
        if (!c.ok) { if (!c.error || !c.error.message || !c.error.kind) threw.push("an error with no words: " + src.slice(0, 60)); }
        else {
          const rt = new L.Runtime(c.ast, host(rnd() < 0.5)); rt.open();
          for (let k = 0; k < 6 && !rt.dead; k++) { const v = rt.render(); const hot = []; const walk = xs => xs.forEach(x => { if (x.id >= 0) hot.push(x); if (x.items) walk(x.items); }); walk(v.items); if (hot.length) { const it = pick(hot); if (it.k === "button" || it.k === "row") rt.fire(it.id); else rt.setBind(it.id, it.k === "input" ? "q" : it.k === "pick" ? it.options[0] : it.k === "toggle" ? true : 1); } rt.tick_(0.4); }
          rt.close(); ranOk++;
          JSON.stringify(L.bare(L.compile(L.print(c.ast), sdk).ast));          // (a tree that compiled must print to something that parses)
        }
      } catch (e) { threw.push(String(e && e.message).slice(0, 80) + " ← " + JSON.stringify(src.slice(0, 80))); }
      if (Date.now() - w0 > 1500) slow++;
    }
    t.check(`6,000 broken and random programs: the compiler and the runtime never threw and never hung (${ranOk} of them even ran; ${((Date.now() - t0) / 1000).toFixed(1)} s in all)`, threw.length === 0 && slow === 0 && ranOk > 100, threw.slice(0, 3).join(" | ") + (slow ? ` ${slow} slow` : ""));

    // ── the SDK table's rules ──
    const rows = T.SDK_ROWS;
    t.check(`the SDK table: ${rows.length} rows, each named ns.fn, documented (what it gives, one line, an example), in a known group`, rows.length >= 28 && rows.every(r => /^[a-z]+\.[a-zA-Z]+$/.test(r.name) && r.gives && r.doc && r.eg && r.since >= 1 && r.since <= T.SDK_VERSION && (!r.perm || T.PERMS[r.perm]) && r.max >= r.min) && new Set(rows.map(r => r.name)).size === rows.length);
    t.check("every group she is asked about has a name, a drawn icon and a plain line in 'you' words", Object.values(T.PERMS).every(p => p.name && p.icon && p.line && !/\b(she|her)\b/i.test(p.name + " " + p.line)));
    t.check("NO row moves coins, items or the save (by name and by what it says it does) — golden rule 5", rows.every(r => !/add|spend|pay|buy|sell|give|earn|deposit|withdraw|save|load|delete|reward|grant/i.test(r.name.split(".")[1])) && rows.filter(r => r.act).map(r => r.name).sort().join() === "map.clear,map.ping,radio.play");
    t.check("the wallet rows are looking only, and say so", rows.filter(r => r.perm === "wallet").every(r => !r.act && /Looking only/.test(r.doc)) && /never spend, move or add/.test(T.PERMS.wallet.line));
    t.check("the starter apps only use rows that exist", [...usesAll].every(u => sdk.has(u) || L.CORE.has(u)), [...usesAll].filter(u => !sdk.has(u) && !L.CORE.has(u)).join());
    t.check("the library every app has is documented name by name", [...L.CORE.keys()].every(k => { const [ns, fn] = k.split("."); const d = T.CORE_DOCS.find(x => x[0] === ns); return d && new RegExp("\\b" + fn + "\\(").test(d[1]); }), [...L.CORE.keys()].filter(k => { const [ns, fn] = k.split("."); const d = T.CORE_DOCS.find(x => x[0] === ns); return !(d && new RegExp("\\b" + fn + "\\(").test(d[1])); }).join());
    const doc = require("../apps-sdk-doc.js");
    // (the list of picture names follows core/icons.js, which every agent adds to: it is not held to the letter here, so a
    //  new icon elsewhere never fails this test — the next run of the script picks it up)
    const noIcons = s => s.replace(/(## Picture names \(for `icon`\)\n\n)[^\n]*/, "$1");
    const want = noIcons(await doc.build()), have = noIcons(fs.existsSync(doc.OUT) ? fs.readFileSync(doc.OUT, "utf8").replace(/\r\n/g, "\n") : "");
    t.check("3d/docs/apps-sdk.md is the one the code would write today (node scripts/apps-sdk-doc.js)", want === have, want === have ? "" : have ? "out of date" : "missing");
    t.check("…and it names every SDK row and every screen part", rows.every(r => want.includes("`" + r.name + "(")) && Object.keys(L.UI).every(k => want.includes("| `" + k + "` |")));
  },
};
