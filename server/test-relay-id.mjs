// Tests for 🪪 the relay's own identity (relay-id.mjs) and the sign-in with it (appsai-model.mjs). Nothing here leaves this machine.
//   node server/test-relay-id.mjs        the key pair, its public half, the signed note checked from outside, the private half looked for everywhere,
//                                        a pretend Anthropic that does what the real one does with the note (needs `npm install` in server/)
import { spawn } from "node:child_process";
import { createPublicKey, verify, createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import http from "node:http";
import path from "node:path";
import { createRelayId, card, ISSUER, AUDIENCE, SUBJECT, PATHS, LIFE } from "./relay-id.mjs";
import { createWriter, API } from "./appsai-model.mjs";
import { CONFIG } from "./appsai.mjs";
import { nodeSql } from "./accounts.mjs";
import * as fake from "./appsai-fake.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)); let fails = 0;
const check = (label, ok, detail = "") => { console.log(`  ${ok ? "✓" : "✗"} ${label}${detail && !ok ? "  (" + (typeof detail === "string" ? detail : JSON.stringify(detail)) + ")" : ""}`); if (!ok) fails++; };
const J = (s) => JSON.parse(Buffer.from(s, "base64url").toString());
/** What anybody outside can do: the published set, the note → its claims, or null. */
function outside(note, set) { const [h, p, s] = note.split("."), k = set.keys.find((x) => x.kid === J(h).kid); if (!k || J(h).alg !== "ES256") return null; return verify("sha256", Buffer.from(h + "." + p), { key: createPublicKey({ key: k, format: "jwk" }), dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url")) ? J(p) : null; }

console.log("▶ the relay's identity");
{
  const q = await nodeSql(":memory:"), A = createRelayId(q), [s1, s2] = await Promise.all([A.keys(), A.keys()]), row = q("SELECT * FROM relay_id");
  check("one key pair, made once, however many ask at the same moment", row.length === 1 && s1.keys.length === 1 && s1.keys[0].kid === s2.keys[0].kid);
  check("the public set holds the public half and nothing else", Object.keys(s1.keys[0]).sort().join() === "alg,crv,kid,kty,use,x,y" && row[0].d.length > 40 && !JSON.stringify(s1).includes(row[0].d));
  check("the key's name is its own thumbprint", s1.keys[0].kid === createHash("sha256").update(JSON.stringify({ crv: "P-256", kty: "EC", x: row[0].x, y: row[0].y })).digest("base64url"));
  const n = await A.note(), c = outside(n, s1); check("a note checks against the published key", !!c && c.iss === ISSUER && c.sub === SUBJECT && c.aud === AUDIENCE && c.exp - c.iat === LIFE && !!c.jti, c);
  check("…is short, says nothing else, and holds no private half", n.length < 700 && Object.keys(c).sort().join() === "aud,exp,iat,iss,jti,sub" && !n.includes(row[0].d) && !Buffer.from(n.split(".")[1], "base64url").toString().includes(row[0].d));
  const [h, p, sg] = n.split("."), bent = Buffer.from(JSON.stringify({ ...J(p), sub: "somebody-else" })).toString("base64url"); check("a changed note doesn't check", outside([h, bent, sg].join("."), s1) === null);
  check("each note is new", J((await A.note()).split(".")[1]).jti !== c.jti); const B = createRelayId(q); check("a relay that starts over is the same one", (await B.keys()).keys[0].kid === s1.keys[0].kid && !!outside(await B.note(), s1));
  const D = createRelayId(await nodeSql(":memory:")); check("another relay's note is not ours", (await D.keys()).keys[0].kid !== s1.keys[0].kid && outside(await D.note(), s1) === null);
  check("what the module hands out: the public set, a note", Object.keys(A).sort().join() === "keys,note"); check("the card: the issuer letter for letter, the keys beside it", card().issuer === ISSUER && /^https:\/\/[a-z0-9.-]+\.workers\.dev$/.test(ISSUER) && card().jwks_uri === ISSUER + PATHS.keys);
  const E = createRelayId(() => { throw new Error("SECRETPART in the message"); }), e = await E.keys().catch((x) => x); check("a storage that breaks says nothing about the key", e instanceof Error && !/SECRETPART/.test(e.message + e.stack), e.message);
}
{ // over HTTP, everything off
  const port = 41000 + Math.floor(Math.random() * 20000), BASE = "http://127.0.0.1:" + port, p = spawn(process.execPath, ["--no-warnings", path.join(here, "local-relay.js")], { env: { ...process.env, PORT: String(port), APPSAI: "0" }, stdio: "ignore" });
  try {
    for (let k = 0; k < 60; k++) { try { if ((await fetch(BASE + "/health")).ok) break; } catch (e) { /* not yet */ } await new Promise((r) => setTimeout(r, 150)); }
    const c = await (await fetch(BASE + PATHS.card)).json(), s = await (await fetch(BASE + PATHS.keys)).json(); check("both addresses answer while Describe it is off", c.issuer === ISSUER && s.keys.length === 1 && s.keys[0].kty === "EC" && (await (await fetch(BASE + "/appsai/config")).json()).off === 1);
    const all = []; for (const a of ["/world/config", "/appsai/config", PATHS.card, PATHS.keys, PATHS.keys + "?d=1&private=1", "/.well-known/", "/.well-known/relay_id"]) all.push(await (await fetch(BASE + a)).text()); check("no address hands out a private half", !all.some((t) => /"d"\s*:/.test(t)), all);
  } finally { p.kill(); }
}
let there = true; try { await import("@anthropic-ai/sdk"); } catch (e) { there = false; }
if (!there) console.log("  · the library isn't installed here: `npm install` in server/ first (the sign-in is skipped)");
else { // a pretend Anthropic: it checks the note as the real one does (signature, issuer, subject, audience, times, used once) and hands out passes
  const id = createRelayId(await nodeSql(":memory:")), set = await id.keys(), used = new Set(), log = []; let life = 600, mode = "ok", n = 0, good = "";
  const srv = http.createServer((req, res) => { let raw = ""; req.on("data", (c) => { raw += c; }); req.on("end", () => {
    const b = JSON.parse(raw), out = (st, o) => { res.writeHead(st, { "content-type": "application/json" }); res.end(JSON.stringify(o)); }, no = (st) => out(st, { type: "error", error: { type: "authentication_error", message: "Authentication failed" } });
    if (req.url === "/v1/oauth/token") { const c = outside(b.assertion || "a.b.c".replace("a", "e30"), set), now = Date.now() / 1000; log.push(["trade", b]); if (mode === "deny" || !c || c.iss !== ISSUER || c.aud !== AUDIENCE || c.sub !== SUBJECT || c.exp < now || used.has(c.jti) || b.federation_rule_id !== "fdrl_x") return no(401); used.add(c.jti); good = "pass-" + ++n; return out(200, { access_token: good, token_type: "Bearer", expires_in: life, scope: "workspace:inference" }); }
    log.push(["ask", req.headers.authorization, req.headers["x-api-key"]]); if (req.headers.authorization !== "Bearer " + good && req.headers.authorization !== "Bearer k") return no(401);
    out(200, { id: "m", type: "message", role: "assistant", model: "m", stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify({ can: true, source: fake.good(), why: "" }) }], usage: { input_tokens: 1, output_tokens: 1 } });
  }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const api = "http://127.0.0.1:" + srv.address().port, ids = { ANTHROPIC_FEDERATION_RULE_ID: "fdrl_x", ANTHROPIC_ORGANIZATION_ID: "org-x" };
  const W = (env, note = () => id.note()) => createWriter({ env: () => env, note, api }), ask = (w) => w.write([{ role: "user", content: "x" }], { set: CONFIG }).catch((e) => e), trades = () => log.filter((x) => x[0] === "trade");
  check("the real address is Anthropic's", API === "https://api.anthropic.com"); check("no ids: off · half of them: off · both: on · a key alone: on", !W({}).keyed() && !W({ ANTHROPIC_FEDERATION_RULE_ID: "fdrl_x" }).keyed() && !W({ ANTHROPIC_ORGANIZATION_ID: "o" }).keyed() && W(ids).keyed() && W({ ANTHROPIC_API_KEY: "k" }).keyed());
  const w = W(ids); let r = await Promise.all([ask(w), ask(w), ask(w)]); check("three at once: one trade, three answers", r.every((x) => x.stop === "end_turn") && trades().length === 1, [r.map((x) => x.kind), trades().length]);
  const b = trades()[0][1]; check("the trade says what the docs ask for", b.grant_type === "urn:ietf:params:oauth:grant-type:jwt-bearer" && b.organization_id === "org-x" && !("workspace_id" in b) && !("service_account_id" in b)); await ask(w); check("the pass is kept", trades().length === 1);
  good = "taken back"; r = await ask(w); check("a pass that is refused: a new one, once, and the question goes through", r.stop === "end_turn" && trades().length === 2, [r.kind, trades().length]);
  life = 20; const s = W(ids); await ask(s); const t0 = trades().length; await ask(s); check("a pass about to end is renewed first, each time with a new note", trades().length === t0 + 1 && used.size === trades().length);
  life = 600; mode = "deny"; r = await ask(W(ids)); check("Anthropic says no: \"set\" with the status, and no word of the note", r.kind === "set" && r.status === 401 && r.message === "set", [r.kind, r.status, r.message]); mode = "ok";
  log.length = 0; r = await ask(W({ ...ids, ANTHROPIC_WORKSPACE_ID: "wrkspc_1", ANTHROPIC_SERVICE_ACCOUNT_ID: "svac_1", ANTHROPIC_API_KEY: "k" })); check("the optional ids go along, and the sign-in comes before a key", r.stop === "end_turn" && trades()[0][1].workspace_id === "wrkspc_1" && trades()[0][1].service_account_id === "svac_1" && log.every((x) => x[1] !== "Bearer k" && !x[2]));
  log.length = 0; r = await ask(W({ ANTHROPIC_API_KEY: "k" })); check("a key alone still works, silently", r.stop === "end_turn" && !trades().length); srv.closeAllConnections(); srv.close();
}
console.log(fails ? `\n${fails} FAILED` : "\nall good"); process.exit(fails ? 1 : 0);
