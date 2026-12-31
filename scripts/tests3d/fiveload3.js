// Story Mode, from the PACK, as players get it: a chunk that doesn't come from the first moment on, and a model. five/load.js.
const next = { ch: 3, at: "chain", then: 3, file: /play\/story\/ch4\.\w+\.js$/ }, model = { ch: 6, prev: "behindthem", at: "bigwater", file: /assets\/fivemin\/getz\.glb$/ };
module.exports = require("./five/load.js")("fiveload3", [
  { n: "next chapter's chunk, until loaded again", ...next, how: "503", early: true, till: "reload", want: "reload" },
  { n: "next chapter's chunk, never", ...next, how: "cut", early: true, want: "title" },
  { n: "a model, until loaded again", ...model, how: "503", till: "reload", want: "reload" },
], { pack: true });
