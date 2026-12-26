// n copies of features/party/net.js (its two game imports stubbed) in THIS Node process against a relay: the party's netcode alone, no browser.
//   const net = await require("../lib/partynet.js")("ws://127.0.0.1:port", 3);  net.copies → the modules (N, start, tick, sendEvent, …)  ·  net.done()
// Every emit goes to globalThis.__partyNetLog(name, payload), if set.
const fs = require("fs"), os = require("os"), path = require("path"), { pathToFileURL } = require("url");
let k = 0;
module.exports = async function partyNet(relayUrl, n) {
  const ROOT = path.join(__dirname, "..", "..", "3d", "js");
  const src = fs.readFileSync(path.join(ROOT, "features", "party", "net.js"), "utf8")
    .replace(`import { ctx, emit } from "../../core/ctx.js";`, `const ctx = { TEST: true, enabled: () => true }; const emit = (n, p) => { const f = globalThis.__partyNetLog; if (f) f(n, p); };`)
    .replace(`import { shared } from "../../core/save.js";`, `const shared = { get: () => ({ mpName: "Kugel Kid" }), update: () => {} };`)
    .replace(`from "../../core/line.js"`, `from "./line.mjs"`)      // (the real one, beside it)
    .replace(`from "./laps.js"`, `from "./laps.mjs"`)              // (this one too)
    .replace(`const QS = new URLSearchParams(location.search);`, `const QS = new URLSearchParams("?test&mpurl=${relayUrl}");`);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "partynet-")), file = path.join(dir, "net.mjs");
  fs.writeFileSync(file, src);
  fs.copyFileSync(path.join(ROOT, "core", "line.js"), path.join(dir, "line.mjs"));
  fs.copyFileSync(path.join(ROOT, "features", "party", "laps.js"), path.join(dir, "laps.mjs"));
  const url = pathToFileURL(file).href, copies = [];
  for (let i = 0; i < n; i++) copies.push(await import(url + "?c" + (++k)));
  return { copies, done() { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } } };
};
