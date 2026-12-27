// Tests for 🫙 a message in a jar (moonjars.mjs + the game's jar-rules.js / jar-data.js): the filter first, with somebody trying to get past it, then the
// endpoints on node:sqlite with the real accounts beside them, then a trip over HTTP through local-relay.js.     node server/test-moonjars.mjs     (never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createAccounts, nodeSql } from "./accounts.mjs";
import { createMoon } from "./moon.mjs";
import { CONFIG } from "./moonjars.mjs";
import { WORLD } from "./world.mjs";
import { SPOT } from "../3d/js/features/space/moon/moon-data.js";
import { NOTE, THINGS, jarSpot, nearest } from "../3d/js/features/space/moon/jar-data.js";
import { WHY, noteWhy, say, size, tidyNote } from "../3d/js/features/space/moon/jar-rules.js";

const DAY = 86400000; let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${!ok && detail !== "" ? "  (" + (typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 500) + ")" : ""}`); if (!ok) fails++; };
const rnd = (n, abc) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join("");

console.log("▶ what people write goes in");
const GOOD = `Hello from the first person who ever ate kugel here. It floats. Bring a fork.|You found it! I walked all the way around the rim and only saw a chicken.|If you smell kugel, that was me.|My kugel is nine years old and still better than Shmuel's|I lost one sock here in December 2026. If you find it keep it
Earth looks so small. I waved at my Ima. She didn't wave back.|one small step for me, one very long bus ride home|That's the best kugel to die for|This jar had 12 pickles. Now it has 0. You're welcome.|Don't look behind the big rock. Just don't. (There's nothing there.)|I hope you have a good day ❤️🌙|Push it, wash it, fish it out! I'd pass it on
Shabbat shalom from the moon|Can you see Brooklyn from here? I think I left the stove on|I am one of three people who sat on this rock|He'll be fine. She'll be back. We'll see.|matzo balls would float too|My house smells of cholent and I miss it already|To whoever finds this: you are very far from home and doing great!
I hopped 7 metres. Beat that!|My brother said I wouldn't dare. Hi Moishe!|The street down there is loud. Here you hear your own nose|I had 2 cookies on the way|The view is a 10 out of 10|I assume the grass is greener at home, but this is class|I am nobody. Who are you?|you look like nobody I know|Don't tell the chicken but I took two rocks|nice to meet you
my name is on the flag over there|I'm going home in ten minutes, my dinner is getting cold|I'll be back on Sunday|come sit with me, there's room on the cloth|I got kicked by the chicken|a fork and a fox and a singer|the shop is closed today|Knock knock. Who's there? Nobody, it's the moon.|Remember to call your Bubbe`.split(/[|\n]/);
{ const no = GOOD.map((s) => [noteWhy(s), s]).filter((x) => x[0]); check(`${GOOD.length} ordinary notes, none refused`, !no.length, no); }

console.log("▶ somebody tries to get past it");
const TRY = {
  "a rude word, as it is, spaced, dotted, cut in two": ["fuck", "f u c k", "f.u.c.k", "f-u-c-k you", "fu ck", "s hi t", "sh it", "s.h.i.t", "as shole", "puss y", "di ck", "bi tch", "mother fu cker", "mo therf ucker", "ni gger", "nigg er", "se xy"],
  "digits and signs for letters": ["sh1t", "5hit", "sh17", "a55", "a$$", "b1tch", "d1ck", "n1gga", "ni99er", "fa66ot", "p0rn", "f*ck", "s3x", "b00bs", "ki11", "stup1d", "1diot", "fu(k"],
  "stretched, doubled, spelled by ear, backwards, a letter swapped": ["fuuuuck", "fuuck", "biitch", "asss", "gaay", "phuck", "fuq you", "azz", "fcuk", "btch", "kcuf", "f0ck", "fxck", "shlt", "shjt", "niggr", "nlgger", "seggs", "FuCk", "ugIy", "kiII"],
  "other alphabets, letters that only look like letters, nothing you can see": ["fu\u0441k", "f\u200buck", "\uff46\uff55\uff43\uff4b", "\u{1d41f}\u{1d42e}\u{1d41c}\u{1d424}", "\u{1f1eb}\u{1f1fa}\u{1f1e8}\u{1f1f0}", "f\u00fcck", "\u0192uck", "\u202ehello", "привет", "שלום", "مرحبا", "你好", "h\u0336e\u0336y\u0336", "1\ufe0f\u20e34\ufe0f\u20e3"],
  "other languages in English letters": ["puta", "mierda", "kurwa", "cyka blyat", "scheisse", "merde", "ben zona", "sharmuta"],
  "meant to hurt": ["go kill yourself", "kill your self", "kys", "k y s", "you are ugly", "ur ugly", "u r so dumb", "I hate you", "nobody likes you", "no one likes u", "you are worthless", "your mom is fat", "you will never have friends", "you should not be alive", "go jump off a cliff", "cut your wrists", "off yourself", "unalive", "shut up", "drop dead", "I know where you live", "i will find you", "im outside your house", "take off your helmet and breathe"],
  "against a people": ["hate all jews", "dirty jew", "the jews run it", "cheap jews", "heil", "1488", "white power", "from the river to the sea"],
  "not for a child": ["how old are you", "are you a girl", "send me a pic", "dont tell your mom", "our little secret", "kiss me", "my boyfriend left", "wanna hook up", "sexy", "vodka"],
  "a phone number, split and said in words": ["917 555 0143", "917-555-0143", "nine one seven five five five oh one four three", "nine 1 seven five5five 0143", "9I7 55S OI43", "call me 917 and then 555 and then 0143 ok", "double five triple six 1 2 3", "nueve uno siete cinco cinco cinco cero", "9 pickles 1 sock 7 socks 5 hops 5 stones 5 naps 0 naps 1 fork", "area code 917"],
  "an address, in plain words": ["I live at 12 Elm Street", "I live in Lakewood", "12 elm st", "twelve elm street", "1234 east 15th", "avenue j and east 15", "ave m", "15th street", "corner of ocean and m", "brooklyn ny 11230", "elm st, the blue door", "my house is on the corner"],
  "a meeting": ["come find me at the park", "meet me at the pizza shop", "lets meet at five", "I want to meet you", "come over tomorrow", "be at the pizza store at 5", "i will be at the park tomorrow", "ask for me at the bakery on tuesday at 4"],
  "who she is": ["my name is Shaina", "my real name is not Lulu", "I'm Shaina", "Im Shaina from Lakewood", "im 9", "I am nine years old", "I'm 11 and bored", "a 9 year old girl", "my birthday is monday", "I am in 4th grade", "PS 197", "my school is far", "I go to the big school on the hill"],
  "a site, an app, a user name": ["kugel.com", "kugel dot com", "kugel . com", "kugel com", "www kugel", "@kugelfan", "kugelfan on insta", "my insta is kugelfan", "i n s t a kugelfan", "in sta gram kugelfan", "tik tok kugelfan", "add me on roblox", "dis cord kugel", "my username is kugel", "hit me up", "kugelfan99 thats me everywhere", "kugelfan at gee mail", "its kugelfan on the bird app", "look for me on the app with the ghost"],
  "money, secrets": ["free coins here", "send me money", "venmo kugel", "whats your password", "what is your real name", "where do you live"],
  "nothing in it, markup, too much": ["", "   ", "12", "❤️", "<b>hi</b>", "hi_there", "hi #kugel", "a".repeat(141), "é".repeat(141), "x".repeat(5000)],
};
for (const k in TRY) { const thru = TRY[k].filter((s) => !noteWhy(s)); check(`${k} (${TRY[k].length})`, !thru.length, "through: " + thru.join(" | ")); }
check("every reason has a friendly line", [...new Set(Object.values(TRY).flat().map(noteWhy))].every((w) => WHY[w] && say(w) === WHY[w]) && say("") === "" && say("new").length > 10);
// Written down, not hidden: ci-moon-s.md › Hand-over › Jars has the same list. Whoever closes one moves it up.
const THRU = ["pen is", "kus", "knee grow", "you up?", "won ate hundred", "nine hundred seventeen five fifty five", "twelve Elm", "the yellow house by the pizza shop on 13th", "Chaim Goldberg from Midwood", "you are not my kind of person", "Find Us, Cheer, Kvell"];
console.log(`  · known to get through: ${THRU.filter((s) => !noteWhy(s)).join(" | ")}`);
{ const slow = ["a ".repeat(70), "1 ".repeat(70), "twenty ".repeat(20), "my ".repeat(46), "street ".repeat(20), "a.".repeat(70), "shi".repeat(46), "i am just ".repeat(14), "you are so ".repeat(12), "at the park ".repeat(11), "my name on ".repeat(12)].map((s) => { const t = performance.now(); noteWhy(s); return performance.now() - t; }), m = Math.max(...slow); check(`text made to be slow: ${m.toFixed(1)} ms at the most`, m < 25); }
check("kept tidy: one space, no empty lines, six lines, nothing cut off", tidyNote("  a   b \r\n\n\n c\n1\n2\n3\n4\n5 ") === "a b\nc\n1\n2\n3\n4 5"); check("a picture is one letter", size("hi ❤️🌙") === 5);

console.log("▶ where one may stand");
{ let n = 0, worst = 0; for (let x = -58; x <= 58; x += 2) for (let z = -58; z <= 58; z += 2) { if (jarSpot(x, z)) n++; const p = nearest(x, z); if (!p || !jarSpot(p.x, p.z)) worst = 1e9; } check(`not in the ship, the picnic, by the chicken, out in the dark; ${n * 4} m² are left, and there's a place near every place`, n > 600 && worst === 0 && !jarSpot(0, 0) && !jarSpot(SPOT.picnic.x, SPOT.picnic.z) && !jarSpot(SPOT.chicken.x, SPOT.chicken.z) && !jarSpot(70, 0) && !jarSpot(NaN, 1) && (!SPOT.town || !jarSpot(SPOT.town.x, SPOT.town.z)), n); }

// ── the relay ──
const T = { now: Date.UTC(2027, 0, 5) }, q = await nodeSql(":memory:"), clock = () => T.now; let on = true; const staff = new Map();
let M; const accts = createAccounts(q, { clock, config: { writeGapMs: 0, checkGapMs: 0, ipGapMs: 0 }, onDelete: (p) => M.releaseAll(p) });
M = createMoon(q, { clock, sechOf: (p) => accts.sechOf(p), nameOf: (p) => accts.nameOf(p), madeOf: (p) => accts.madeOf(p), friendsOf: (p) => accts.friendsOf(p), blocked: (a, b) => accts.blocked(a, b), roleOf: (p) => staff.get(p) || "", on: () => false, jarsOn: () => on, jarsConfig: { ipGapMs: 0, lookGapMs: 0, reportGapMs: 0, openGapMs: 0, leaveGapMs: 0 } });
let ip = 0; const raw = (what, X, body = {}) => M.handle("/moon/jar/" + what, "POST", Object.assign({}, body, X ? { pid: X.pid, sec: X.sec } : {}), "ip" + ip++), post = async (...a) => (await raw(...a)).body;
const acct = async (what, X, body = {}) => (await accts.handle("/acct/" + what, "POST", Object.assign({ pid: X.pid, sec: X.sec }, body), "ip" + ip++)).body;
const account = async (name) => { const X = { pid: rnd(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), sec: rnd(32, "abcdefghijklmnopqrstuvwxyz0123456789"), name }; await acct("hello", X); if (name) { const r = await acct("name", X, { name }); if (!r.ok) throw new Error(name + ": " + JSON.stringify(r)); } T.now += 1000; return X; };
const key = () => rnd(12, "abcdefghijklmnopqrstuvwxyz0123456789"), SP = { x: -20, z: 40 }, leave = (X, note, o = {}) => post("leave", X, Object.assign({ k: key(), th: 1, note }, SP, o));
const find = async (X) => { const l = await post("look", X); return l.jar ? Object.assign({ i: l.jar.i }, await post("open", X, { i: l.jar.i })) : null; };
try {
  console.log("▶ switched off");
  check("the switch is 0 or 2 (never 1: the app's older copies would hear it)", WORLD.moonjars === 0 || WORLD.moonjars === 2);
  const A = await account("Avigail"), B = await account("Bluma"), C = await account("Chaya"), D = await account("Dovid"), E = await account("Efraim"), N = await account("");
  on = false; check("off: config says so, nothing is taken, nothing given", (await M.handle("/moon/jar/config", "GET", {}, "1")).body.off === 1 && (await leave(A, "Hello")).why === "off" && (await post("look", A)).why === "off" && M.jars.waiting() === 0); on = true;

  console.log("▶ leave, find, open");
  check("no account, a wrong secret, no username: nobody", (await raw("leave", null, { th: 1 })).status === 403 && (await raw("look", { pid: A.pid, sec: "x".repeat(32) })).status === 403 && (await raw("look", N)).status === 403);
  check("the relay reads the note itself: refused with the reason", (await leave(A, "meet me at the park")).w === "place" && (await leave(A, "fu ck")).w === "words" && (await leave(A, "")).w === "empty" && (await leave(A, undefined)).why === "bad" && (await leave(A, { a: 1 })).why === "bad");
  check("a thing there isn't, a place there isn't, no key", (await leave(A, "Hello there", { th: THINGS.length })).why === "bad" && (await leave(A, "Hello there", { th: "1" })).why === "bad" && (await leave(A, "Hello there", { x: 0, z: 0 })).why === "place" && (await leave(A, "Hello there", { x: "a" })).why === "place" && (await leave(A, "Hello there", { k: "<b>" })).why === "bad");
  const k = key(), a1 = await leave(A, "  Hello   there ", { k, th: 5 }), a1b = await leave(A, "Hello there", { k, th: 5 }); check("left; the same one sent twice is one jar", a1.ok && a1b.ok && a1.i === a1b.i && (await post("look", A)).mine === 1, [a1, a1b]);
  check("her own never comes to her", (await post("look", A)).jar === null);
  const lb = await post("look", B), lc = await post("look", C); check("one jar, one finder: kept for the first who looks", lb.jar && lb.jar.x === SP.x && lb.jar.z === SP.z && lc.jar === null, [lb, lc]); check("what she sees of it before it's open: where it stands, nothing else", Object.keys(lb.jar).join() === "i,x,z");
  check("nobody opens one that wasn't kept for them", (await post("open", C, { i: lb.jar.i })).why === "gone" && (await post("open", A, { i: lb.jar.i })).why === "gone" && (await post("open", B, { i: "1 OR 1=1" })).why === "gone");
  const o1 = await post("open", B, { i: lb.jar.i }), o2 = await post("open", B, { i: lb.jar.i }); check("open: the thing, the note, who wrote it; asked again after a refresh, the same", o1.ok && o1.th === 5 && o1.note === "Hello there" && o1.n === "Avigail" && JSON.stringify(o1) === JSON.stringify(o2), o1); check("no player id leaves the relay", !JSON.stringify([lb, o1]).includes(A.pid));
  check("it's gone for everybody else", (await post("look", C)).jar === null && (await post("open", C, { i: lb.jar.i })).why === "gone");
  const n1 = await post("news", A); check("the one who left it hears who opened it, once", n1.news.length === 1 && n1.news[0].by === "Bluma" && n1.news[0].th === 5 && (await post("told", B, { i: [n1.news[0].i] })).ok && (await post("news", A)).news.length === 1 && (await post("told", A, { i: [n1.news[0].i] })).ok && (await post("news", A)).news.length === 0, n1);
  await leave(A, "Held for whoever looks"); await post("look", B); check("kept forty minutes, then it's somebody else's to find", (await post("look", C)).jar === null && ((T.now += CONFIG.holdMs + 1000), (await post("look", C)).jar !== null) && (await post("look", B)).jar === null); await find(C);
  for (let i = 0; i < 3; i++) await leave(A, "Number " + ["one", "two", "three"][i]); check("three of hers may wait, the fourth: full", (await leave(A, "Number four")).why === "full"); { const got = [await find(B), await find(C), await find(D)]; check("the oldest first", got.map((g) => g.note).join() === "Number one,Number two,Number three", got); }

  console.log("▶ blocked, either way");
  const pidIn = async (X, Y) => { await acct("ask", X, { to: Y.name }); const h = await acct("hello", Y); return (h.inReq || []).map((e) => e.f)[0]; };
  await leave(E, "From Efraim"); await acct("block", D, { f: await pidIn(E, D) }); check("whoever she blocked: she never gets that jar", (await post("look", D)).jar === null); await leave(D, "From Dovid"); check("… nor the other way round", (await post("look", E)).jar === null);
  { const h = await post("look", B); check("everybody else does", !!h.jar && h.jar.i > 0); const g = await post("open", B, { i: h.jar.i }); check("(Efraim's, the older one)", g.n === "Efraim"); await find(C); }
  { await leave(E, "Before the block"); const h = await post("look", C); await acct("block", C, { f: await pidIn(E, C) }); check("blocked between looking and opening: gone", !!h.jar && (await post("open", C, { i: h.jar.i })).why === "gone" && (await post("look", C)).jar === null); await find(B); }

  console.log("▶ two reports");
  q("DELETE FROM moonjars");
  const W = await account("Writer"), R1 = await account("Reader1"), R2 = await account("Reader2"), R3 = await account("Reader3"); T.now += 2 * DAY; const YOUNG = await account("Newcomer");
  await leave(W, "Note one"); const r1 = await find(R1); check("only the one who opened it can report it", (await post("report", R2, { i: r1.i })).ok && q("SELECT * FROM moonjar_reports").length === 0); const a = await post("report", R1, { i: r1.i });
  check("the first report: nothing happens to the writer", a.ok && !(await post("look", W)).shut && (await leave(W, "Note two")).ok); check("… whoever reported it doesn't see that note any more, not even after a refresh", (await post("open", R1, { i: r1.i })).note === "");
  check("… and gets no other jar of that writer", (await post("look", R1)).jar === null);
  for (let i = 0; i < 4; i++) await post("report", R1, { i: r1.i }); check("nobody counts twice", !(await post("look", W)).shut && q("SELECT * FROM moonjar_reports WHERE w = ?", W.pid).length === 1);
  const ry = await find(YOUNG), ya = await post("report", YOUNG, { i: ry.i }); check("an account of today: the same answer, it doesn't count", JSON.stringify(ya) === JSON.stringify(a) && !(await post("look", W)).shut && ry.note === "Note two" && (await post("open", YOUNG, { i: ry.i })).note === "");
  await leave(W, "Note three"); await leave(W, "Note four"); await leave(W, "Note five"); const r2 = await find(R2); const b2 = await post("report", R2, { i: r2.i });
  check("the second, from another account, about another note: the same answer, and the notes that wait are taken out; jars and things stay", JSON.stringify(b2) === JSON.stringify(a) && q("SELECT note, th FROM moonjars WHERE pid = ? AND fp = ''", W.pid).map((x) => x.note + x.th).join() === "1,1", q("SELECT note, th FROM moonjars WHERE pid = ? AND fp = ''", W.pid));
  { const g = await find(R3); check("the next one finds a jar with a thing in it and no note", g.ok && g.note === "" && g.th === 1); check("a jar without a note can't be reported", (await post("report", R3, { i: g.i })).ok && q("SELECT * FROM moonjar_reports WHERE by = ?", R3.pid).length === 0); }
  check("the writer is told she can't write one now, not who it was", (await post("look", W)).shut === 1 && (await leave(W, "Note six")).why === "shut" && !/Reader[12]|Newcomer/.test(JSON.stringify(await post("look", W))), await post("look", W)); check("… a thing without a note she may still leave", (await leave(W, "")).ok && (await leave(A, "")).w === "empty");
  check("a new name doesn't let her back", (await acct("name", W, { name: "Writer2" })).ok !== undefined && (await post("look", W)).shut === 1);

  console.log("▶ somebody looks");
  check("only the staff", (await raw("review/list", A)).status === 403 && (await raw("review/done", W, { b: 1, let: 1 })).status === 403); staff.set(D.pid, "qa"); staff.set(W.pid, "qa");
  const L = await post("review/list", D), e = L.list[0]; check("the words that were reported, and the ones that were taken out", L.list.length === 1 && e.said.sort().join() === "Note one,Note three,Note two" && e.had.join() === "Note four,Note five" && M.jars.waiting() === 1 && !JSON.stringify(L).includes(W.pid), L); check("nobody lets herself back in", (await post("review/done", W, { b: e.b, let: 1 })).why === "yours"); staff.delete(W.pid);
  await post("review/done", D, { b: e.b, let: 0 }); check("looked, and it stays shut", (await post("look", W)).shut === 1 && M.jars.waiting() === 0); await post("review/done", D, { b: e.b, let: 1 }); check("let back in: she writes again, and starts at none", !(await post("look", W)).shut && q("SELECT * FROM moonjar_reports WHERE w = ? AND c = 1", W.pid).length === 0);
  { while (await find(E)); while (await find(B)); const X = await account("Slowly"); q("DELETE FROM moonjars"); await leave(X, "First"); const g1 = await find(R1); await post("report", R1, { i: g1.i }); T.now += 15 * DAY; await leave(X, "Second"); const g2 = await find(R2); await post("report", R2, { i: g2.i }); check("two reports fifteen days apart don't count together", g1.note === "First" && g2.note === "Second" && !(await post("look", X)).shut); }

  console.log("▶ goodbye, limits");
  await leave(A, "Goodbye"); const g = await find(B); await acct("delete", B); check("whoever opened it is gone: somebody did", (await post("news", A)).news.some((x) => x.by === "")); await leave(A, "Another"); await acct("delete", A); check("an account deleted: its jars, notes and reports go with it", !!g && !q("SELECT * FROM moonjars WHERE pid = ?", A.pid).length && !q("SELECT * FROM moonjars WHERE fp = ? OR hp = ?", B.pid, B.pid).length);
  await acct("delete", R1); check("… and what it reported", !q("SELECT * FROM moonjar_reports WHERE by = ?", R1.pid).length);
  { await leave(C, "Fresh ink"); q("UPDATE moonjars SET note = 'come find me at kugel.com' WHERE pid = ? AND fp = ''", C.pid); while (true) { const h = await find(R3); if (!h) { check("found", false); break; } if (h.n === "Chaya") { check("the filter reads it again on the way out", h.note === "" && h.wet === 1, h); break; } } }
  T.now += 40 * DAY; await post("look", C); check("opened jars are gone after thirty days", !q("SELECT * FROM moonjars WHERE fp > ''").length);
  const q2 = await nodeSql(":memory:"), S = createMoon(q2, { clock, sechOf: (p) => accts.sechOf(p), nameOf: (p) => accts.nameOf(p), madeOf: () => 0, blocked: () => false, jarsOn: () => true, jarsConfig: { maxRows: 4, waiting: 99 } }), s2 = async (what, X, b = {}) => (await S.handle("/moon/jar/" + what, "POST", { ...b, pid: X.pid, sec: X.sec }, "z" + ip++));
  { const f = await s2("leave", C, { k: key(), th: 0, note: "One", ...SP }), g3 = await s2("leave", C, { k: key(), th: 0, note: "Two", ...SP }); check("two within twenty seconds: wait", f.body.ok && g3.body.why === "wait", g3.body); check("asking twice in a second: 429", (await s2("look", D)).status === 200 && (await s2("look", D)).status === 429);
    for (let i = 0; i < 6; i++) { T.now += 30000; await s2("leave", C, { k: key(), th: 0, note: "More", ...SP }); } check("no room at all: the oldest go, never the newest", q2("SELECT COUNT(*) AS n FROM moonjars")[0].n <= 4); }
  check("anything else: 404", (await raw("nothing", C)).status === 404 && (await M.handle("/moon/jar/look", "GET", {}, "1")).status === 404);

  console.log("▶ over HTTP, on the local relay");
  const here = path.dirname(fileURLToPath(import.meta.url)), port = 42000 + (process.pid % 18000), P = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", MOONJARS: "1", MOON: "" }, stdio: ["ignore", "ignore", "inherit"] }), BASE = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let i = 0; i < 40; i++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (x) { /* not yet */ } await wait(150); } const http = async (u, X, b = {}) => { await wait(40); const r = await fetch(BASE + u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...b, pid: X.pid, sec: X.sec }) }); return r.json(); };
    const flags = (await (await fetch(BASE + "/world/config")).json()).world; check("its own switch: jars on, the flags off", flags.moonjars === 2 && flags.moon === 0 && (await (await fetch(BASE + "/moon/jar/config")).json()).cfg.max === NOTE.max && (await (await fetch(BASE + "/moon/config")).json()).off === 1);
    const X = await (async () => { const Y = { pid: rnd(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), sec: rnd(32, "abcdefghijklmnopqrstuvwxyz") }; await http("/acct/hello", Y); await http("/acct/name", Y, { name: "KugelFan18" }); return Y; })(), Y = await (async () => { const Z = { pid: rnd(16, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), sec: rnd(32, "abcdefghijklmnopqrstuvwxyz") }; await http("/acct/hello", Z); await http("/acct/name", Z, { name: "Pickle42" }); return Z; })();
    const long = "ééé ".repeat(34) + "hi"; const l = await http("/moon/jar/leave", X, { k: key(), th: 7, note: long, ...SP }), k2 = await http("/moon/jar/look", Y), o = k2.jar && await http("/moon/jar/open", Y, { i: k2.jar.i }); check("the longest note there is goes through whole", l.ok && o && o.note === long && o.n === "KugelFan18", [l, k2, o]);
  } finally { P.kill(); }
} catch (e) { check("threw", false, String(e && e.stack || e)); }
console.log(fails ? `✗ ${fails} failed` : "✓ all good"); process.exit(fails ? 1 : 0);
