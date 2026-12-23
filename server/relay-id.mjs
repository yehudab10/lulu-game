// Shared Road — 🪪 WHO THE RELAY IS (ci/appdescribe; the owner, 2026-12-23: connect the model without handling a key). The relay is its own
// OpenID Connect issuer: it signs a short note "this is Lulu's relay" with a private key only it has, and publishes the public half, so that
// Anthropic can check the note ("Workload Identity Federation": platform.claude.com/docs/en/manage-claude/workload-identity-federation).
//
//   GET /.well-known/openid-configuration      the issuer's card (no key needed: the Worker answers it by itself)
//   GET /.well-known/jwks.json                 the PUBLIC half of the key
// Both work whatever WORLD.appsAi says: the owner registers the issuer before anything is switched on.
//
// THE PRIVATE HALF is made once, on the first question, by the Board object, and kept in its own storage (table relay_id). It is in no answer, no
// log and no error, it is not in this repository, and nobody has ever seen it, the owner included. In memory it is a key that can sign and
// can't be read out. To make a new one: `DELETE FROM relay_id` in the Board's storage; the Console needs no change (it fetches the public
// half from the address above), exchanges may fail for a minute.
export const ISSUER = "https://lulu-shared-road.lulu-boats-1f4cdd.workers.dev";          // what the owner types as the issuer URL: letter for letter `iss`
export const AUDIENCE = "https://api.anthropic.com", SUBJECT = "lulu-relay:appsai", LIFE = 300;          // (a note is good for five minutes and, having a jti, for one use)
export const PATHS = { card: "/.well-known/openid-configuration", keys: "/.well-known/jwks.json" };
const ALG = { name: "ECDSA", namedCurve: "P-256" };
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), text = (s) => new TextEncoder().encode(s);

/** The issuer's card. It never looks at the address it was asked at. */
export const card = (issuer = ISSUER) => ({ issuer, jwks_uri: issuer + PATHS.keys, response_types_supported: ["id_token"], subject_types_supported: ["public"], id_token_signing_alg_values_supported: ["ES256"], claims_supported: ["iss", "sub", "aud", "iat", "exp", "jti"] });

/** q(sql, ...args) → rows. opts: { issuer, clock } → { keys() the public set, note() a fresh signed note } */
export function createRelayId(q, opts = {}) {
  const issuer = opts.issuer || ISSUER, clock = opts.clock || (() => Date.now()); let once = null;
  async function make() {
    q("CREATE TABLE IF NOT EXISTS relay_id (one INTEGER PRIMARY KEY CHECK (one = 1), kid TEXT, x TEXT, y TEXT, d TEXT, at INTEGER)");
    const read = () => q("SELECT * FROM relay_id WHERE one = 1")[0]; let r = read();
    if (!r) {
      const p = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]), j = await crypto.subtle.exportKey("jwk", p.privateKey);
      const kid = b64u(await crypto.subtle.digest("SHA-256", text(JSON.stringify({ crv: j.crv, kty: j.kty, x: j.x, y: j.y }))));          // (RFC 7638: the key's own thumbprint)
      q("INSERT OR IGNORE INTO relay_id (one, kid, x, y, d, at) VALUES (1, ?, ?, ?, ?, ?)", kid, j.x, j.y, j.d, clock()); r = read();          // (the first one in stays)
    }
    const key = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: r.x, y: r.y, d: r.d }, ALG, false, ["sign"]);
    return { key, pub: { kty: "EC", crv: "P-256", x: r.x, y: r.y, kid: r.kid, alg: "ES256", use: "sig" } };
  }
  const get = () => once || (once = make().catch((e) => { once = null; throw new Error("the relay has no identity: " + (e && e.name)); }));
  return {
    async keys() { return { keys: [{ ...(await get()).pub }] }; },
    /** A fresh note, signed: used once, for one exchange. */
    async note() {
      const { key, pub } = await get(), now = Math.floor(clock() / 1000), enc = (o) => b64u(text(JSON.stringify(o)));
      const body = enc({ alg: "ES256", typ: "JWT", kid: pub.kid }) + "." + enc({ iss: issuer, sub: SUBJECT, aud: AUDIENCE, iat: now, exp: now + LIFE, jti: crypto.randomUUID() });
      return body + "." + b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, text(body)));
    },
  };
}
