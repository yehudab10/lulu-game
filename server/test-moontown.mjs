// Tests for 🏘️ the town on the moon (moontown.mjs + the game's town-rules.js): the rules first, then the endpoints of the LOCAL relay over
// HTTP (the same code the worker runs).      node server/test-moontown.mjs        (starts local-relay.js on private ports; never production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { WORLD } from "./world.mjs";
import * as R from "../3d/js/features/space/moon/town-rules.js";

const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (abc, n) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
const pid = () => rnd("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", 16), sec = () => rnd("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_", 32), trip = () => rnd("0123456789abcdefghijklmnopqrstuvwxyz", 9);

console.log("▶ the rules");
{
  const t = { k: 5, yaw: 1.2, n: 197 }, s = R.thingOut(t), g = R.thingIn(s);
  check("a thing there and back", s.length === 5 && g.k === 5 && g.n === 197 && Math.abs(g.yaw - 1.2) < 0.05, s + JSON.stringify(g));
  check("no such thing, no such number: nothing goes out", !R.thingOut({ ...t, k: 99 }) && !R.thingOut({ ...t, k: -1 }) && !R.thingOut({ ...t, n: -1 }) && !R.thingOut({ ...t, n: 1e9 }) && !R.thingOut({ ...t, yaw: NaN }) && !R.thingOut(null));
  check("words, markup, too long, a number: not a thing", !R.thingIn("hello!") && !R.thingIn("<b>aa") && !R.thingIn(s + "0") && !R.thingIn(12345) && !R.thingIn("_0000"));
  let d = 9; R.LOTS.forEach((a, i) => R.LOTS.forEach((b, j) => { if (j > i) d = Math.min(d, Math.hypot(a.x - b.x, a.z - b.z)); })); check(`${R.P} places, the two nearest ${d.toFixed(2)} m apart`, R.P >= 150 && d > 1.6);
  check("every one of them on the town's ground", R.LOTS.every((l) => R.inTown(l.x, l.z)));
  let was = 0; for (let c = 0; c < 400; c++) { const n = R.grown(c).size; if (n < was) was = 1e9; else was = n; } check("the town only ever grows", was === R.GROWS.length);
  const m = R.street([{ n: 3, k: 2 }, { n: 3 + R.P, k: 4 }, { n: 3, k: 6, own: 1 }, { n: 7, k: 1, fr: 1 }, { n: 7 + R.P, k: 9 }]); check("one place, several things: hers, a friend's, the newest", m.get(3).k === 6 && m.get(7).k === 1);
}

const relay = async (port, env) => {
  const p = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", ...env }, stdio: ["ignore", "ignore", "inherit"] });
  const BASE = `http://127.0.0.1:${port}`;
  for (let k = 0; k < 40; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  return { kill: () => p.kill(),
    async post(u, body) { if (u.startsWith("/acct/")) await sleep(40); const r = await fetch(BASE + u, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) }); return { st: r.status, j: await r.json().catch(() => null) }; },
    async get(u) { const r = await fetch(BASE + u); return { st: r.status, j: await r.json().catch(() => null) }; } };
};
const port = 41000 + (process.pid % 20000), FREE = { putBurst: 9999 }, N = await relay(port, { MOON: "1", MOONTOWN: "1", MOONTOWN_CFG: JSON.stringify(FREE) }), OFF = await relay(port + 1, { MOON: "1", MOONTOWN: "0" }), LIM = await relay(port + 2, { MOON: "1", MOONTOWN: "1", MOONTOWN_CFG: JSON.stringify({ mine: 4, show: 2, readGapMs: 60000 }) });
try {
  let made = 0;
  const account = async (T, named = true) => { const X = { pid: pid(), sec: sec() }; await sleep(40); await T.post("/acct/hello", X); if (named) { X.name = ["Honker", "Kugel", "Pickle", "Bagel", "Knish", "Turbo", "Cozy", "Jolly", "Sunny", "Maple"][made % 10] + (10 + made++); const r = await T.post("/acct/name", { ...X, name: X.name }); if (!r.j || !r.j.ok) throw new Error("name " + JSON.stringify(r.j)); } return X; };
  const me = (X) => ({ pid: X.pid, sec: X.sec }), clock = (T, ms) => T.post("/acct/_clock", { offset: ms }), hold = (T, X, i, k) => T.post("/moon/town/hold", { ...me(X), i, k }), put = (T, X, i, k, y = 0) => T.post("/moon/town/put", { ...me(X), i, k, y }), list = (T, X) => (X ? T.post("/moon/town/list", me(X)) : T.get("/moon/town/list"));
  const seen = (j) => j.l.map((s, x) => ({ ...R.thingIn(s), who: j.n[j.w[x]] }));

  console.log("▶ switched off");
  check("the switch is 0 or 1", WORLD.moontown === 0 || WORLD.moontown === 1);
  let r = await OFF.get("/moon/town/config"); check("config says off", r.st === 200 && r.j.off === 1);
  r = await list(OFF); check("the list says off, and has none", r.j.off === 1 && !r.j.l);
  const O = await account(OFF); r = await put(OFF, O, trip(), 2); check("nothing is taken", r.j.ok === false && r.j.why === "off"); r = await hold(OFF, O, trip(), 2); check("no place is given", r.j.why === "off");
  r = await OFF.get("/moon/config"); check("the flags next door are on all the same", r.j.cfg && r.j.cfg.n > 0); r = await OFF.get("/world/config"); check("the games hear it: moontown 0", r.j.world.moontown === 0 && r.j.world.moon === 1);

  console.log("▶ a chair on the moon");
  r = await list(N); check("an empty town", r.st === 200 && r.j.c === 0 && r.j.l.length === 0 && r.j.me.length === 0, JSON.stringify(r.j));
  const H = await account(N), V = await account(N), X = await account(N, false), t1 = trip(), t2 = trip();
  r = await put(N, X, t1, 2); check("no username: no", r.st === 403); r = await N.post("/moon/town/put", { pid: H.pid, sec: sec(), i: t1, k: 2, y: 0 }); check("a wrong secret is nobody", r.st === 403);
  for (const [w, b] of [["a thing there isn't", { i: t1, k: 99, y: 0 }], ["half a thing", { i: t1, k: 1.5, y: 0 }], ["a way there isn't", { i: t1, k: 2, y: 64 }], ["words for a trip", { i: "Hi there", k: 2, y: 0 }], ["no trip", { k: 2, y: 0 }], ["markup", { i: t1, k: "<b>", y: 0 }], ["an object", { i: t1, k: { a: 1 }, y: 0 }]]) { r = await N.post("/moon/town/put", { ...me(H), ...b }); check(`${w}: bad`, r.j.ok === false && r.j.why === "bad", JSON.stringify(r.j)); }
  r = await N.post("/moon/town/put", "not json"); check("not JSON: refused, still alive", r.st === 403 && (await N.get("/moon/town/config")).st === 200);
  r = await hold(N, H, t1, 2); const h1 = r.j.n; const h2 = (await hold(N, V, t2, 5)).j.n; check("two at once: two places", r.j.ok && h1 !== h2, `${h1} ${h2}`);
  r = await hold(N, H, t1, 2); check("asked again: the same place", r.j.n === h1); r = await list(N); check("kept isn't standing", r.j.c === 0 && r.j.l.length === 0);
  r = await put(N, H, t1, 2, 16); check("it stands where it was kept", r.j.ok && r.j.n === h1 && r.j.c === 1, JSON.stringify(r.j)); r = await put(N, H, t1, 3, 40); check("said twice: one thing, as it was", r.j.ok && r.j.n === h1 && r.j.c === 1);
  r = await list(N, V); let L = seen(r.j); check("the other one sees it under HER username", L.length === 1 && L[0].who === H.name && L[0].k === 2 && L[0].n === h1 && Math.abs(L[0].yaw - Math.PI / 2) < 0.06, JSON.stringify(r.j)); check("… no player id in it", !JSON.stringify(r.j).includes(H.pid));
  r = await list(N, H); check("her own as `me`, with its trip", r.j.l.length === 0 && r.j.me.length === 1 && r.j.mi[0] === t1 && R.thingIn(r.j.me[0]).n === h1); r = await list(N); check("without an account: the same town", r.j.l.length === 1 && r.j.me.length === 0);
  const t3 = trip(); r = await hold(N, V, t3, 7); check("another trip before the first was put down: the kept place is that one's", r.j.n === h2); await put(N, V, t3, 7);
  const same = await Promise.all(Array.from({ length: 10 }, async () => { const c = await account(N); return [c, (await put(N, c, trip(), 4)).j]; })); check("ten without asking first, all at once: ten places", new Set([...same.map((s) => s[1].n), h1, h2]).size === 12 && (await list(N)).j.c === 12, JSON.stringify(same.map((s) => s[1])));

  console.log("▶ friends, blocks, names, goodbye");
  await N.post("/acct/ask", { ...me(V), to: H.name }); const fr = ((await N.post("/acct/hello", me(H))).j.inReq || [])[0]; await N.post("/acct/answer", { ...me(H), f: fr && fr.f, yes: true });
  r = await list(N, V); check("a friend's is marked", r.j.fr.length === 1 && r.j.n[r.j.fr[0]] === H.name, JSON.stringify(r.j.fr));
  const B = same[3][0]; await N.post("/acct/ask", { ...me(B), to: V.name }); const bad = ((await N.post("/acct/hello", me(V))).j.inReq || [])[0]; await N.post("/acct/block", { ...me(V), f: bad.f });
  r = await list(N, V); check("somebody she blocked: not shown", !r.j.n.includes(B.name) && r.j.l.length === 10, JSON.stringify(r.j.n)); r = await list(N, B); check("… and the other way round", !r.j.n.includes(V.name)); check("… the count is everybody's", r.j.c === 12);
  await N.post("/acct/delete", me(H)); r = await list(N, V); check("an account deleted: her chair is gone, the count isn't", !r.j.n.includes(H.name) && !seen(r.j).some((q) => q.n === h1) && r.j.c === 12);
  const Z = await account(N); r = await put(N, Z, trip(), 9); check("… and the next one gets her place", r.j.n === h1 && r.j.c === 13, JSON.stringify(r.j));
  const D = await account(N), dn = (await hold(N, D, trip(), 3)).j.n; await clock(N, 3 * 3600000); r = await put(N, await account(N), trip(), 3); check("a place kept three hours for somebody who never came is given out", r.j.n === dn, `${r.j.n} ${dn}`); r = await put(N, D, trip(), 3); check("… she still gets one", r.j.ok && r.j.n !== dn);

  console.log("▶ a full town");
  const many = []; for (let i = 0; i < 24; i++) many.push(await account(N)); const c0 = (await list(N)).j.c; let ns = []; for (let i = 0; i < 260; i++) { r = await put(N, many[i % 24], trip(), 2 + (i % 23), i % 64); ns.push(r.j.n); }
  r = await list(N); check("260 more, every one its own number", new Set(ns).size === 260 && r.j.c === c0 + 260, `${new Set(ns).size} ${r.j.c}`); L = seen(r.j); check(`as many as there are places at most, no place twice (${L.length} of ${R.P})`, L.length > 150 && L.length <= R.P && new Set(L.map((q) => q.n % R.P)).size === L.length);
  check("nobody has more than twelve in it", L.every((q) => L.filter((p) => p.who === q.who).length <= 12)); check(`the answer: ${JSON.stringify(r.j).length} bytes`, JSON.stringify(r.j).length < 6000);
  r = await list(N, V); check("hers and her friends' are always in it", r.j.me.length === 1);

  console.log("▶ limits");
  const A = await account(LIM), T = []; for (let i = 0; i < 8; i++) { T.push(trip()); r = await put(LIM, A, T[i], 2 + i); if (i === 5) check("six that had waited for a connection: all at once", r.j.ok); } check("the seventh: wait", r.j.why === "wait", JSON.stringify(r.j));
  await clock(LIM, 5 * 60000); r = await put(LIM, A, T[6], 8); check("five minutes later: yes", r.j.ok && r.j.c === 7, JSON.stringify(r.j));
  r = await list(LIM, A); check("her four newest are kept there, the count is seven", r.j.me.length === 4 && r.j.c === 7 && r.j.mi.includes(T[6]) && !r.j.mi.includes(T[0]), JSON.stringify(r.j)); const r3 = await list(LIM, A); check("asking again at once: 429", r3.st === 429);
  r = await list(LIM, await account(LIM)); check("two of a stranger's at most", r.j.l.length === 2, JSON.stringify(r.j));
  r = await N.get("/moon/town/nothing"); check("anything else: 404", r.st === 404); r = await N.get("/moon/list"); check("the flags are as they were", r.st === 200 && Array.isArray(r.j.list));
} catch (e) { check("threw", false, String(e && e.stack || e)); } finally { N.kill(); OFF.kill(); LIM.kill(); }
console.log(fails ? `✗ ${fails} failed` : "✓ all good"); process.exit(fails ? 1 : 0);
