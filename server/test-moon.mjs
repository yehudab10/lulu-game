// Tests for 🌙 one moon (moon.mjs + the game's shared-rules.js): the strings first, then the endpoints of the LOCAL relay over HTTP (the
// same code the worker runs).      node server/test-moon.mjs        (starts local-relay.js on private ports; never touches production)
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { CONFIG } from "./moon.mjs";
import { WORLD } from "./world.mjs";
import * as R from "../3d/js/features/space/moon/shared-rules.js";
import { RING, SPOT } from "../3d/js/features/space/moon/moon-data.js";

const here = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + detail + ")" : ""}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const pid = () => Array.from({ length: 16 }, () => B32[Math.floor(Math.random() * 32)]).join("");
const sec = () => Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[Math.floor(Math.random() * 64)]).join("");

console.log("▶ the strings");
{
  const f = { cloth: 5, edge: 2, x: 15.5, z: -24.13, yaw: 4.2 }, s = R.flagOut(f), g = R.flagIn(s);
  check("a flag there and back (5 cm, 6 degrees)", s.length === R.MAX.flag && g.cloth === 5 && g.edge === 2 && Math.abs(g.x - f.x) < 0.03 && Math.abs(g.z - f.z) < 0.03 && Math.abs(g.yaw - f.yaw) < 0.06, s + JSON.stringify(g));
  check("no such cloth, no such hem, no place: nothing goes out", !R.flagOut({ ...f, cloth: 8 }) && !R.flagOut({ ...f, edge: 4 }) && !R.flagOut({ ...f, x: NaN }) && !R.flagOut(null));
  check("words, markup, too short, too long, a number, off the moon: not a flag", !R.flagIn("hello") && !R.flagIn("00<b>aa") && !R.flagIn(s + "0") && !R.flagIn(1234567) && !R.flagIn("9" + s.slice(1)) && !R.flagIn("000____"));
  const walk = []; let x = 3, z = 9, y = 0; for (let i = 0; i < 200; i++) { y += Math.sin(i * 0.7) * 0.3; x += Math.sin(y) * 0.62; z += Math.cos(y) * 0.62 * (i % 60 < 30 ? 1 : -1); walk.push([x, z, y]); }
  const p = R.printsOut(walk), q = R.printsIn(p);
  check(`footprints: ${q.length} in ${p.length} signs, none more than 5 cm off, no drift`, p.length <= 300 && q.length >= 97 && q.every((v, i) => Math.hypot(v[0] - walk[i][0], v[1] - walk[i][1]) < 0.05));
  check("a leap starts a new row", R.printsIn(R.printsOut([[0, 0, 0], [0.6, 0, 0], [40, 40, 1], [40.5, 40, 1]])).length === 4);
  const at = { x: walk[120][0], z: walk[120][1] }, near = R.printsIn(R.printsRound(walk, at));
  check(`the ones round her flag (${near.length})`, near.length >= 60 && near.some((v) => Math.hypot(v[0] - at.x, v[1] - at.z) < 0.1) && R.printsRound(walk, at).length <= 300);
  check("nonsense isn't footprints", ["_", "_00", "000", "_00000_", "__00000", "_VVVVV0", "ü", "_WWWWW0__" ].every((v) => !R.printsIn(v)) && !R.printsIn(5) && !R.printsIn("0".repeat(400)));
  check("nobody can walk off the edge in three-sign steps", !R.printsIn("_" + "ZZ" + "WW" + "0" + "-W0".repeat(90)));
  check("where a flag may stand: by the picnic yes, in the ship, on its ring, in the picnic, over the rim no", R.ground(SPOT.flag.x, SPOT.flag.z) && !R.ground(0, 0) && !R.ground(SPOT.picnic.x, SPOT.picnic.z) && !R.ground(79, 40) && !R.ground(NaN, 0) && Array.from({ length: RING.n }, (_, i) => R.berth(i)).every((b) => !R.ground(b.x, b.z)));
  const B = Array.from({ length: RING.n }, (_, i) => R.berth(i)); let d = 1e9; for (const a of B) for (const b of B) if (a !== b) d = Math.min(d, Math.hypot(a.x - b.x, a.z - b.z));
  check(`twelve ships, ${d.toFixed(1)} m from middle to middle, none on what there is to do`, d > SPOT.pod.r * 2 && B.every((b) => ["picnic", "flag", "chicken", "view"].every((k) => Math.hypot(b.x - SPOT[k].x, b.z - SPOT[k].z) > SPOT.pod.r + 2)));
  const w = R.wireOut({ x: 1.234567, z: -7, yaw: 7, air: 2.1, act: "sit", slot: 7, cloth: 1 }), r = R.wireIn(w.f);
  check(`on the wire ${JSON.stringify(w)}`, JSON.stringify(w).length < 60 && r.act === "sit" && Math.abs(r.air - 2.1) < 0.03 && r.slot === 7 && r.cloth && w.f.every(Number.isInteger) && w.f[0] <= 16 && w.f[2] <= 120 && w.f[3] <= 4095);
  { const f = R.wireOut({ x: 1, z: 2, yaw: 0, act: "sit", slot: 7, cloth: true, paint: 13 }).f, q = R.wireIn(f); check("her ship's paint goes in the same number, and out again", f.length === 4 && f[3] <= 4095 && q.paint === 13 && q.slot === 7 && q.cloth && q.act === "sit" && R.wireIn(R.wireOut({ x: 0, z: 0, slot: 3, paint: 9999 }).f).paint === R.PAINTS); }
  check("nonsense on the wire: somebody standing there, without a ship", JSON.stringify(R.wireIn([99, 5, 9999, 4095])) === JSON.stringify({ act: "walk", air: 9.6, slot: 15, cloth: false, paint: 0 }) && R.wireIn(null).slot === 15 && R.wireIn(["x", 0, 0, 0]).act === "walk");
  const names = Array.from({ length: 12 }, (_, i) => "p" + i), got = []; for (const n of names) got.push([R.mySlot(n, got), n]); check("twelve people, twelve landing places; the thirteenth has none drawn", new Set(got.map((g) => g[0])).size === 12 && R.mySlot("late", got) === 15);
  check("two on the same: the one with the lower name keeps it, the other one moves", R.mySlot("a", [[4, "b"]], 4) === 4 && R.mySlot("b", [[4, "a"]], 4) !== 4);
}

const relay = async (port, env) => {
  const p = spawn(process.execPath, [path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), ACCT_FAST: "1", ...env }, stdio: ["ignore", "ignore", "inherit"] });
  const BASE = `http://127.0.0.1:${port}`;
  for (let k = 0; k < 40; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await sleep(150); }
  return { kill: () => p.kill(),
    async post(u, body) { await sleep(40); const r = await fetch(BASE + u, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) }); return { st: r.status, j: await r.json().catch(() => null) }; },
    async get(u) { const r = await fetch(BASE + u); return { st: r.status, j: await r.json().catch(() => null) }; } };
};
const port = 41000 + (process.pid % 20000), N = await relay(port, { MOON: "1" }), OFF = await relay(port + 1, { MOON: "0" }), LIM = await relay(port + 2, { MOON: "1", MOON_CFG: JSON.stringify({ putGapMs: 60000, readGapMs: 60000, maxRows: 3 }) });
try {
  let made = 0;
  const account = async (T, named = true) => { const X = { pid: pid(), sec: sec() }; await T.post("/acct/hello", X); if (named) { X.name = ["Honker", "Kugel", "Pickle", "Bagel", "Knish", "Turbo", "Cozy", "Jolly", "Sunny", "Maple", "Tulip", "Pepper", "Waffle", "Noodle", "Banjo", "Comet", "Lemon", "Rocket"][made % 18] + (10 + made++); const r = await T.post("/acct/name", { ...X, name: X.name }); if (!r.j || !r.j.ok) throw new Error("name " + JSON.stringify(r.j)); } return X; };
  const me = (X) => ({ pid: X.pid, sec: X.sec }), clock = (T, ms) => T.post("/acct/_clock", { offset: ms });
  const flag = (x, z, cloth = 1) => R.flagOut({ cloth, edge: 1, x, z, yaw: 1 }), P1 = R.printsOut([[10, 30, 0], [10.4, 30.4, 0.5]]);

  console.log("▶ switched off");
  check("the switch is there", WORLD.moon === 0 || WORLD.moon === 1);
  let r = await OFF.get("/moon/config"); check("config says off", r.st === 200 && r.j.off === 1);
  r = await OFF.post("/moon/list", {}); check("the list says off, and has none", r.st === 200 && r.j.off === 1 && !r.j.list);
  r = await OFF.post("/moon/put", { f: "", p: "" }); check("nothing is taken", r.j.ok === false && r.j.why === "off");
  r = await OFF.get("/world/config"); check("the games hear it from /world/config: moon 0", r.j.world.moon === 0 && r.j.world.place === 1);

  console.log("▶ flags");
  r = await N.get("/world/config"); check("on: /world/config says moon 1", r.j.world.moon === 1);
  r = await N.get("/moon/config"); check("config: the knobs", r.j.cfg.n === CONFIG.n && r.j.cfg.maxPrints === 300, JSON.stringify(r.j));
  r = await N.get("/moon/list"); check("an empty moon", r.st === 200 && r.j.list.length === 0 && r.j.first === null && r.j.me === null && r.j.o === "", JSON.stringify(r.j));
  const H = await account(N), V = await account(N), X = await account(N, false);
  const F1 = flag(15.5, 24);
  r = await N.post("/moon/put", { ...me(X), f: F1, p: "" }); check("no username: no flag", r.st === 403);
  r = await N.post("/moon/put", { pid: H.pid, sec: sec(), f: F1, p: "" }); check("a wrong secret is nobody", r.st === 403);
  for (const [w, f, p] of [["words", "Hi there", ""], ["a cloth there isn't", "9" + F1.slice(1), ""], ["prints that aren't", F1, "<script>"], ["no flag field", undefined, ""], ["an object", { a: 1 }, ""]]) { r = await N.post("/moon/put", { ...me(H), f, p }); check(`${w}: bad`, r.j.ok === false && r.j.why === "bad", JSON.stringify(r.j)); }
  r = await N.post("/moon/put", { ...me(H), f: flag(0, 2), p: "" }); check("in the middle of the ship: place", r.j.why === "place", JSON.stringify(r.j));
  r = await N.get("/moon/list"); check("none of that left anything, nobody was first yet", r.j.list.length === 0 && r.j.first === null);
  r = await N.post("/moon/put", "not json"); check("not JSON: refused, still alive", r.st === 403 && (await N.get("/moon/config")).st === 200);

  r = await N.post("/moon/put", { ...me(V), f: "", p: "" }); check("she landed without a flag: she's the first ever", r.j.ok && r.j.first === true, JSON.stringify(r.j));
  r = await N.post("/moon/put", { ...me(H), f: F1, p: P1 }); check("her flag: yes, and she isn't the first", r.j.ok === true && r.j.first === false, JSON.stringify(r.j));
  r = await N.post("/moon/list", { ...me(V), n: 16 });
  check("others see it under HER username, with the prints", r.j.list.length === 1 && r.j.list[0].n === H.name && r.j.list[0].f === F1 && r.j.list[0].p === P1 && !("pid" in r.j.list[0]), JSON.stringify(r.j));
  check("… the sign has the first one's name, and there's no flag of nobody", r.j.first.n === V.name && r.j.me.f === "");
  check("… and where it stands, without a name", r.j.o === F1.slice(3));
  r = await N.get("/moon/list?n=5"); check("without an account too", r.j.list.length === 1 && r.j.me === null);
  r = await N.post("/moon/list", me(H)); check("she gets her own as `me`, not among the others", r.j.list.length === 0 && r.j.me.f === F1 && r.j.me.p === P1);
  check("the answer has names and signs in it, no player id", !JSON.stringify((await N.get("/moon/list")).j).includes(H.pid));
  const t0 = r.j.me.t; await clock(N, 3 * 86400000);
  await N.post("/moon/put", { ...me(H), f: F1, p: "" }); r = await N.post("/moon/list", me(H)); check("the same flag again: planted when it was planted", r.j.me.t === t0 && r.j.me.p === "");
  await N.post("/moon/put", { ...me(H), f: "", p: "" }); r = await N.post("/moon/list", me(H)); check("back without planting: the old one stays", r.j.me.f === F1);
  const F2 = flag(-20, 45, 3); await N.post("/moon/put", { ...me(H), f: F2, p: P1 }); r = await N.get("/moon/list"); check("another one: one flag a player, always", r.j.list.length === 1 && r.j.list[0].f === F2 && r.j.list[0].t > t0);

  console.log("▶ friends, blocks, names, goodbye");
  const crowd = []; for (let i = 0; i < 12; i++) { const c = await account(N); crowd.push(c); await clock(N, 3 * 86400000 + (i + 1) * 60000); r = await N.post("/moon/put", { ...me(c), f: flag(-30 + i * 2, 50 + i, i % 8), p: P1 }); if (!r.j.ok) check("crowd", false, JSON.stringify(r.j)); }
  await N.post("/acct/ask", { ...me(V), to: H.name }); const hv = (await N.post("/acct/hello", me(H))).j; const fr = (hv.inReq || [])[0]; await N.post("/acct/answer", { ...me(H), f: fr && fr.f, yes: true });
  r = await N.post("/moon/list", { ...me(V), n: 6 }); check("a friend's comes first, and only so many", r.j.list.length === 6 && r.j.list[0].n === H.name && r.j.list[0].fr === 1 && !r.j.list[1].fr, JSON.stringify(r.j.list.map((q) => q.n)));
  check("the newest and the nearest are both there", r.j.list.some((q) => q.n === crowd[11].name) && r.j.list.some((q) => q.n === crowd[2].name), JSON.stringify(r.j.list.map((q) => q.n)));
  r = await N.post("/moon/list", { ...me(V), n: 9999 }); check("nobody twice, all of them", r.j.list.length === 13 && new Set(r.j.list.map((q) => q.n)).size === 13 && r.j.o.length === 13 * 4);
  await N.post("/acct/ask", { ...me(crowd[3]), to: V.name }); const vv = (await N.post("/acct/hello", me(V))).j, bad = (vv.inReq || [])[0]; r = await N.post("/acct/block", { ...me(V), f: bad.f });
  r = await N.post("/moon/list", { ...me(V), n: 90 }); check("somebody she blocked: not shown", r.j.list.length === 12 && !r.j.list.some((q) => q.n === crowd[3].name));
  r = await N.post("/moon/list", { ...me(crowd[3]), n: 90 }); check("… and the other way round, on the sign too", !r.j.list.some((q) => q.n === V.name) && r.j.first && r.j.first.n === "", JSON.stringify(r.j.first));
  r = await N.post("/acct/delete", me(H)); r = await N.get("/moon/list?n=90"); check("an account deleted: her flag and prints are gone", r.j.list.length === 12 && !r.j.list.some((q) => q.f === F2) && r.j.o.length === 12 * 4);
  await N.post("/acct/delete", me(V)); r = await N.get("/moon/list"); check("the first one deleted: the sign stays, nobody's name on it", r.j.first && r.j.first.n === "" && r.j.first.at > 0, JSON.stringify(r.j.first));
  r = await N.post("/moon/put", { ...me(crowd[1]), f: flag(-28, 51, 2), p: "" }); check("… and nobody else becomes the first", r.j.ok && r.j.first === false && (await N.get("/moon/list")).j.first.n === "");
  const full = JSON.stringify((await N.get("/moon/list?n=90")).j).length; check(`12 flags with short prints: ${full} bytes`, full < 4000);

  console.log("▶ limits");
  const A = await account(LIM), Q = []; r = await LIM.post("/moon/put", { ...me(A), f: F1, p: "" }); const r2 = await LIM.post("/moon/put", { ...me(A), f: F2, p: "" }); check("two flags in a minute: wait", r.j.ok && r2.j.why === "wait", JSON.stringify([r.j, r2.j]));
  r = await LIM.post("/moon/list", me(A)); const r3 = await LIM.post("/moon/list", me(A)); check("asking again at once: 429", r.st === 200 && r3.st === 429);
  for (let i = 0; i < 3; i++) { const c = await account(LIM); Q.push(c); await clock(LIM, (i + 1) * 100000); await LIM.post("/moon/put", { ...me(c), f: flag(-30 + i * 3, 50), p: "" }); }
  r = await LIM.post("/moon/list", { ...me(Q[2]), n: 90 }); check("no room at all: the one nobody has been back to for the longest goes, never the newest", r.j.me && r.j.list.length === 2 && !r.j.list.some((q) => q.n === A.name) && r.j.first.n === A.name, JSON.stringify(r.j));
  r = await N.get("/moon/nothing"); check("anything else: 404", r.st === 404);
  r = await N.get("/farm/config"); check("the neighbours are as they were", r.st === 200 && r.j.cfg.k > 0);
} catch (e) { check("threw", false, String(e && e.stack || e)); } finally { N.kill(); OFF.kill(); LIM.kill(); }
console.log(fails ? `✗ ${fails} failed` : "✓ all good"); process.exit(fails ? 1 : 0);
