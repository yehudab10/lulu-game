// 🗣️ THE TALK OF THE TOWN's data, pure (features/connect/tales.js + leads.js — ci/polish-connect), run in Node: fast.
//   Every tale hangs on an event / a counter the game really emits; every witness is in the cast; every line is whole (no {hole},
//   no "you was", ≤ 130 characters) for every kind of person; the same person never says the same thing twice, old news goes
//   stale, nobody tells her where it happened; a new player hears about tier 1 first and never about what she's done.
const fs = require("fs"), path = require("path"), url = require("url");
const FEAT = path.join(__dirname, "..", "..", "3d", "js", "features");
const src = () => { let s = ""; (function walk(d) { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, n.name); if (n.isDirectory()) walk(p); else if (n.name.endsWith(".js") && !/connect[\\/](tales|leads|talk)\.js$/.test(p)) s += fs.readFileSync(p, "utf8"); } })(FEAT); return s; };
module.exports = {
  name: "talkrules",
  async run(t) {
    const imp = f => import(url.pathToFileURL(path.join(FEAT, f)).href);
    const T = await imp("connect/tales.js"), L = await imp("connect/leads.js"), S = src() + (fs.readFileSync(path.join(FEAT, "connect", "talk.js"), "utf8").match(/emit\("[^"]+"/g) || []).join("\n");      // (of talk.js only what it EMITS)
    const cast = fs.readFileSync(path.join(FEAT, "react", "cast.js"), "utf8");
    const bad = (label, list) => t.check(label, !list.length, list.slice(0, 5).join(" | "));
    const ids = T.TALES.map(x => x.id);
    t.check(`${ids.length} tales, each once`, ids.length >= 80 && new Set(ids).size === ids.length);
    bad("every event a tale hangs on is emitted somewhere", T.TALES.flatMap(x => [].concat(x.on || [])).filter(ev => !S.includes(`"${ev}"`) && !S.includes(`emit("${ev.split(":")[0]}:" +`)));
    bad("every counter too", T.TALES.filter(x => x.stat && !new RegExp(`["']${x.stat}["']`).test(S)).map(x => x.stat));
    bad("every witness is in the cast", T.TALES.flatMap(x => x.saw || []).filter(w => !new RegExp(`^    ${w}: \\{`, "m").test(cast)));
    const v = { n: 187, name: "Pickle" }, lines = [];
    for (const x of T.TALES) for (const k of T.KINDS) { const got = T.linesOf({ id: x.id, v }, k); if (!got.length) lines.push([x.id, k, ""]); for (const l of got) lines.push([x.id, k, l.text]); }
    bad(`${lines.length} lines, whole and short`, lines.filter(l => !l[2] || /[{}]|undefined|\byou (was|is)\b/i.test(l[2]) || l[2].length > 130).map(l => l.join(" · ")));
    t.check("her → your, she → you", T.fill("lost {her} hat because {she} ran", {}) === "lost your hat because you ran" && T.fill("lost {her} hat", {}, false) === "lost her hat");

    // ── who says what, and when it stops ──
    const now = 1e12, H = 3600e3, rec = (id, o = {}) => Object.assign({ id, at: now - H, v, said: [] }, o);
    const R = [rec("krechtzer"), rec("foil"), rec("coneySun")];
    const a = T.pickTale(R, { kind: "street", now }); a.rec.said.push(a.key);
    const b = T.pickTale(R, { kind: "street", now }); b.rec.said.push(b.key);
    t.check("the biggest news first, then the next", a.rec.id === "foil" && b.rec.id === "krechtzer");
    for (let i = 0; i < 12; i++) { const p = T.pickTale(R, { kind: "street", now }); if (p) p.rec.said.push(p.key); }
    t.check("…and then the street has said it all", T.pickTale(R, { kind: "street", now }) === null);
    t.check("…while the pizza man hasn't", !!T.pickTale(R, { kind: "food", now }));
    t.check("old news goes stale", T.pickTale([rec("krechtzer", { at: now - 30 * 24 * H })], { kind: "street", now }) === null);
    t.check("nobody tells her where it happened", T.pickTale([rec("lanes")], { kind: "shop", now, room: "lanes" }) === null && T.pickTale([rec("adopt", { room: "bar" })], { kind: "bar", now, room: "bar" }) === null);

    // ── word of mouth ──
    const c = (o = {}) => ({ stat: k => (o.stats || {})[k] | 0, visits: k => (o.visits || {})[k] | 0, coins: () => o.coins | 0, been: k => !!(o.been || {})[k], local: () => "midwood", town: "midwood", own: k => !!(o.own || {})[k] });
    const LI = L.LEADS.map(l => l.id);
    t.check(`${LI.length} leads, each once, each with a line + a hint`, LI.length >= 28 && new Set(LI).size === LI.length && L.LEADS.every(l => l.hint && l.say.any.length));
    bad("lead lines are short", L.LEADS.flatMap(l => Object.values(l.say).flat()).filter(x => x.length > 135));
    const stats = new Set(); for (const l of L.LEADS) for (const m of String(l.done).matchAll(/stat\("(\w+)"\)/g)) stats.add(m[1]);
    bad("every lead knows a real sign that she's done it", [...stats].filter(s => !new RegExp(`["']${s}["']`).test(S)));
    const told = {}, heard = [];
    for (let i = 0; i < 40; i++) { const p = L.pickLead({ kind: "street", c: c(), tier: 1, told, now, again: H, town: "midwood" }); if (!p) break; told[p.lead.id] = { at: now, n: 1 }; heard.push(p.lead); }
    t.check(`a new player hears all ${heard.length} of tier 1 and nothing dearer`, heard.length >= 10 && heard.every(l => l.tier === 1));
    const at = hour => { const T0 = {}, o = []; for (let i = 0; i < 40; i++) { const p = L.pickLead({ kind: "street", c: c(), tier: 1, told: T0, now, again: H, town: "midwood", hour }); if (!p) break; T0[p.lead.id] = { at: now, n: 1 }; o.push(p.lead.id); } return o; };
    t.check("at two in the morning nobody sends her to a dark door, and there's still plenty that never closes", !at(2).some(x => /arcade|pets|greenhouse/.test(x)) && at(2).length >= 8 && at(12).includes("arcade") && at(12).includes("pets"), at(2).join(","));
    t.check("never about what she's done", !L.pickLead({ kind: "street", c: c({ stats: { lanesGames: 1 } }), tier: 1, told: Object.fromEntries(heard.filter(l => l.id !== "lanes").map(l => [l.id, { at: now, n: 1 }])), now, again: H, town: "midwood" }));
    const st = fs.readFileSync(path.join(FEAT, "connect", "standing.js"), "utf8"), stLines = [...st.matchAll(/^\s+(?:\S+: \[)?"(.+?)"[,\]]/gm)].map(m => m[1]);
    bad("the people who depend on her: short lines too", stLines.filter(x => x.length > 135));
    // (a player with three million coins was sent to the arcade, the movies and the train, one after the other)
    { const T0 = {}, o = []; for (let i = 0; i < 6; i++) { const p = L.pickLead({ kind: "street", c: c({ coins: 3e6 }), tier: 4, told: T0, now, again: H, town: "midwood", hour: 14 }); T0[p.lead.id] = { at: now, n: 1 }; o.push(p.lead); }
        t.check("somebody rich hears of a rich person's place every second time", o[0].tier === 4 && o.filter(l => l.tier >= 3).length === 3 && o.filter(l => l.tier === 1).length === 3, o.map(l => l.id + l.tier).join(" ")); }
    const gems = L.pickLead({ kind: "gems", c: c(), tier: 4, told: {}, now, again: H, town: "midwood", hour: 14 }), art = L.pickLead({ kind: "art", c: c(), tier: 4, told: {}, now, again: H, town: "midwood", hour: 14 });
    t.check("the jeweler and Mr. Nu send her on in their own words", gems.own && art.own && gems.lead.id !== "karatnik" && art.lead.id !== "nu", [gems.lead.id, art.lead.id]);
    { const src_ = fs.readFileSync(path.join(FEAT, "connect", "tales.js"), "utf8"), keys = [...src_.slice(src_.indexOf("const HEARD"), src_.indexOf("for (const kind in HEARD)")).matchAll(/^ {8}(\w+): "/gm)].map(m => m[1]);
        bad(`the jeweler and Mr. Nu have ${keys.length} lines of their own about the other places, each about a tale there is`, keys.length > 15 ? keys.filter(k => !ids.includes(k)) : ["too few"]); }
    t.check("the baker talks about her own sign first", L.pickLead({ kind: "food", c: c(), tier: 1, told: {}, now, again: H, town: "midwood" }).lead.id === "shift");

    // ── 🫶 favors ──
    const F = await imp("connect/favors.js"), FV = F.FAVORS, talkSrc = fs.readFileSync(path.join(FEAT, "connect", "talk.js"), "utf8");
    t.check(`${FV.length} favors, each once, at most two a room`, FV.length >= 14 && new Set(FV.map(f => f.id)).size === FV.length && FV.every(f => FV.filter(g => g.room === f.room).length <= 2));
    bad("every one hangs on something the game really emits", FV.filter(f => !S.includes(`emit("${f.on}"`)).map(f => f.on));
    bad("…asked by somebody who talks (VOICES)", FV.filter(f => !new RegExp(`\\b${f.room}: \\[\\[`).test(talkSrc)).map(f => f.room));
    bad("…in lines that can be read over a head", FV.flatMap(f => [f.ask, f.said]).filter(l => l.length > 130));
    bad("…thanked with a real thing, never coins", FV.filter(f => !f.give || !(f.give.boost || f.give.offer) || f.give.coins).map(f => f.id));
    const book = {}, ask = (room, o = {}) => F.pickFavor(Object.assign({ room, book, tier: 3, c: c({ been: { israel: 1 } }) }, o));
    t.check("a new player isn't sent to Israel by the bakery", ask("shopsBakery", { c: c() }) === null && !!ask("shopsBakery"));
    t.check("…nor asked for what she's done already", (ask("police", { c: c({ stats: { hotelTails: 1 } }) }) || { f: {} }).f.id !== "planes" && ask("police", { c: c({ stats: { hotelTails: 1 }, been: { "fv:door": 1 } }) }) === null);
    book.eggs = { st: "asked", at: 1 }; book.planes = { st: "asked", at: 2 };
    t.check("two at a time, no more", ask("shopsBakery") === null && ask("shopsPizza") === null);
    book.eggs.st = "did";
    t.check("back with it: the one who asked wants to hear", ask("shopsPizza").back === true && F.carried(book).length === 2);
    book.eggs.st = "over";
    t.check("…once in a life; then their second thing, and never both at once", ask("shopsPizza").f.id === "hotdog" && !!ask("shopsBakery") && F.pickFavor({ room: "shopsPizza", book: { eggs: { st: "asked", at: 1 } }, tier: 3, c: c() }) === null);
    // ── what a ✋ says (3d/docs/words.md rule 5): it says what happens; the name of a thing alone is only for goods with a price ──
    const names = []; (function walk(d) { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, n.name); if (n.isDirectory()) { walk(p); continue; } if (!n.name.endsWith(".js")) continue;
        for (const m of fs.readFileSync(p, "utf8").matchAll(/\bhot\(\{[^\n]*?\blabel: "([^"]*)"/g)) { const w = m[1].replace(/^[^A-Za-z0-9'“]+/, ""); if (/^(The|A|An|Your|My) /.test(w) && !/💰|· \d+$/u.test(m[1]) && !/^💬/u.test(m[1])) names.push(n.name + ": " + m[1]); } } })(FEAT);
    bad("a ✋ on a thing says what happens (Read the notice board), not its name", names);
  },
};
