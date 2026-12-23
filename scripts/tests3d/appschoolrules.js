// 🌱 features/appschool, pure (Node: no browser work): the friendlier cards (friendly.js) and the lessons as data (lessons.js), roadmap 82.
//   • every card of every app we ship, opened and saved untouched, writes back the same text (the blanks lose nothing)
//   • words with a number in them, a choice as three taps, the ready-made steps — there and back
//   • the lessons: every line short enough to read at a glance; each one's own first app compiles; nothing in them can touch a coin
module.exports = {
  name: "appschoolrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), base = path.join(__dirname, "..", "..", "3d", "js", "features");
    const imp = f => import(url.pathToFileURL(path.join(base, f)).href);
    const ST = await imp("apps/steps.js"), L = await imp("apps/lang.js"), T = await imp("apps/sdktable.js"), S = await imp("apps/starter.js"), F = await imp("appschool/friendly.js"), LS = await imp("appschool/lessons.js");
    F.plug();
    const sdk = new Map(T.SDK_ROWS.map(r => [r.name, Object.assign({}, r, { fn() { return null; } })]));
    const out = src => ST.outline(src, sdk);
    // — untouched is untouched —
    let n = 0; const changed = [];
    for (const src of S.ALL.map(a => a.src).concat(LS.APP1, LS.APP2, LS.APP3, ST.BLANK)) { const m = out(src); for (const c of m.cards) { const f = ST.form(m, c.ln); if (!f.fields.length) continue; n++; const r = ST.save(m, c.ln, f.fields); if (!r.ok || r.src !== m.src) changed.push(`${m.ast.name}:${c.ln} ${c.chip}`); } }
    t.check("every card of every app we ship, opened and saved as it was, leaves the app's text as it was", n > 300 && !changed.length, `${n} cards; ${changed.join(", ")}`);
    // — words —
    const V = ["count", "name"], W = ["Lost {count} times.", "{count}", "{name}: {count}", "plain", "a {thing} it doesn't know", 'say "hi" {count}'];
    const back = W.map(w => { const c = L.compile(`app "T"\nvar count = 0\nvar name = ""\nscreen main\n  text ${F.toPip(w, V)}\nend\n`, sdk); return c.ok ? F.toWords(c.ast.decls[2].body[0].args[0], V) : String(c.error.message); });
    t.check("words with a number in them go to Pip and back", back.join("|") === W.join("|") && F.toPip(W[0], V) === '"Lost " .. count .. " times."', back.join("|"));
    // — a choice —
    let m = out(LS.APP3); const ln = re => (m.cards.find(c => re.test(c.chip + ": " + c.text)) || {}).ln, put = r => { if (r.ok) m = out(r.src); return r; };
    put(ST.add(m, ln(/^Text/), "after", "ifelse"));
    t.check("a new If waits for its question (…), and reads as three taps", !!ln(/^If: …/) && ST.form(m, ln(/^If/)).fields.map(f => f.v).join() === "count,>,3");
    let f = ST.form(m, ln(/^If/)); f.fields[1].v = "<"; f.fields[2].v = "10"; put(ST.save(m, ln(/^If/), f.fields));
    t.check("…it saves as Pip and says itself in plain words", /if count < 10 then/.test(m.src) && !!ln(/^If: count is less than 10$/));
    f = ST.form(m, ln(/^If/)); f.fields[0].v = "fact:night"; put(ST.save(m, ln(/^If/), f.fields));
    t.check("…or asks the world: is it night?", /if world\.time\(\)\.night then/.test(m.src) && !!ln(/^If: it is night$/) && ST.form(m, ln(/^If/)).fields.filter(x => !x.when || x.when({ fields: ST.form(m, ln(/^If/)).fields })).length === 1);
    f = ST.form(m, ln(/^If/)); f.fields[0].v = "count"; f.fields[2].v = " "; const e = ST.save(m, ln(/^If/), f.fields);
    t.check("an empty box is a plain sentence, and nothing is lost", !e.ok && /Write a number/.test(e.error.message) && e.src === m.src);
    // — ready-made steps, in the order they are added —
    m = out(LS.APP2); put(ST.add(m, ln(/^Button/), "inside", "count")); put(ST.add(m, ln(/^Button/), "inside", "keep"));
    t.check("“Count one more”, then “Keep it”: they go in after what is there, and the app reads the number back when it opens", /map\.ping\("home:ima"\)\n    count = count \+ 1\n    store\.set\("count", count\)/.test(m.src) && /on open\n  count = store\.get\("count", 0\)\nend/.test(m.src) && m.good, m.src);
    const again = ST.add(m, ln(/^Button/), "inside", "keep");
    t.check("…a second “Keep it” doesn't read it back twice", again.ok && (again.src.match(/store\.get/g) || []).length === 1);
    m = out(LS.APP1); const none = ST.add(m, ln(/^Button/), "inside", "keep");
    t.check("…and with nothing to keep it says so", !none.ok && /nothing to keep/.test(none.error.message));
    // — the lessons —
    const c = src => LS.look(L.compile(src, sdk).ast), lines = [];
    for (const l of LS.LESSONS) { const x = Object.assign(c(l.app), { nav: { tab: "steps" }, pressed: 0, opened: 0, shown: "Lost 3 times.", sees: () => false, did: () => false, elseLn: 0, src: l.app, ok: true });
      for (const b of l.beats) for (const k of ["say", "on", "out"]) if (b[k]) lines.push([l.id + "." + b.id + "." + k, typeof b[k] === "function" ? b[k](x) : b[k]]); for (const b of l.beats) if (b.add) lines.push([b.id, b.add.say]); lines.push([l.id + ".bye", l.bye(x)]); }
    const long = lines.filter(([, s]) => s.length > 150);
    t.check("every line in the bar can be read at a glance (150 letters at most)", !long.length, long.map(x => x[0] + " " + x[1].length).join(", "));
    t.check("three lessons, each with its own first app that runs and has what the lesson needs", LS.LESSONS.length === 3 && LS.LESSONS.every(l => L.compile(l.app, sdk).ok && l.need(c(l.app))));
    t.check("a lesson's own app hasn't done any of its beats yet (nothing passes by itself)", LS.LESSONS.every(l => { const x = Object.assign(c(l.app), { nav: { tab: "try" }, pressed: 0, opened: 0, sees: () => false, did: () => false, ok: true, src: l.app }); return l.beats.filter(b => b.id !== "oops").every(b => !b.done(x)); }));
    const fs = require("fs"), code = f => fs.readFileSync(path.join(base, "appschool", f), "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
    t.check("where apps are made is said in one spot (data.js › PLACE): no lesson names the phone itself", !/your phone/i.test(code("lessons.js") + code("coach.js") + code("room.js").replace(/needsPhone/g, "")) && /has|on your phone/.test(LS.LESSONS[0].bye({ name: "X" })));
    const oops = LS.LESSONS[2].beats.find(b => b.enter), broke = oops.enter({ src: LS.APP3 }), bc = L.compile(broke, sdk);
    t.check("what Yanky types is one word wrong, and Pip says which one she meant", !bc.ok && /cuont/.test(bc.error.message) && /Did you mean count\?/.test(bc.error.message) && !/write {2}var/.test(bc.error.message), bc.error && bc.error.message);
    const uses = new Set(LS.LESSONS.flatMap(l => L.compile(l.app, sdk).uses));
    t.check("no lesson's app reads or moves a coin", ![...uses].some(u => /wallet|coin/.test(u)), [...uses].join());
  },
};
