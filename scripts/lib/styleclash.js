// 🎨 Every feature writes its own styles into the page, and they all land in ONE page: a plain ".bk-l { … }" in one feature
// also dresses a "bk-l" in another. Two ways that went wrong (ci/bugs-city): the computer's bookkeeping centred the bank's
// labels, and two files asked for a style block by the same name, so the second one was never put in.
const fs = require("fs"), path = require("path");
const JS = path.join(__dirname, "../../3d/js");
const files = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) files(p, o); else if (e.name.endsWith(".js")) o.push(p); } return o; };
const feature = f => path.relative(JS, f).split(path.sep).slice(0, 2).join("/");
/** Names that mean the same thing in both places, on purpose (one builds on the other's look). */
const SHARED = /^(lp-|sk-|pa$|pa-|lc-|ow-|cn-|dp-|sp-|pt-|mb-|bw-|ic$|ie$|btn$|menu$|screen$|card$|on$|focus$|tsub-)/;
/** Looked at one by one: the second feature adjusts the first one's own element, or its own rule wins on every line. A new name here needs a look at both screens. */
const LOOKED = "coach-pic si-whisper si-yell pw-new pg-mark pw-tabs pw-lab pw-hint pw-bang as-bar bn-b bn-in foot-chip foot-goal gx-next gx-nbar hs-radio int-chip int-meter mq-card mv-i-ic mv-i-ds mv-ic pw-card re-bub uw-heat uw-stats".split(" ");
/** → { twice: ["id: file, file"], clash: [".class: feature styles it plainly, feature has its own"] } */
module.exports = () => {
  const ids = {}, plain = {}, any = {};
  for (const f of files(JS)) {
    const s = fs.readFileSync(f, "utf8"), id = feature(f);
    for (const m of s.matchAll(/\bcss\(\s*"([\w-]+)"\s*,/g)) (ids[m[1]] = ids[m[1]] || []).push(path.relative(JS, f));
    for (const m of s.matchAll(/([.#a-zA-Z][^{}`;$\n]{0,400}?)\s*\{\s*-?[a-z-]+\s*:[^{}]*\}/g)) for (const raw of m[1].split(",")) {
      const sel = raw.trim(); if (/[=?"']/.test(sel)) continue;
      const one = sel.match(/^\.([a-z]+-[\w-]+)$/); if (one) (plain[one[1]] = plain[one[1]] || new Set()).add(id);
      for (const c of sel.matchAll(/\.([a-z]+-[\w-]+)/g)) (any[c[1]] = any[c[1]] || new Set()).add(id);
    }
  }
  const twice = Object.keys(ids).filter(k => ids[k].length > 1).map(k => `${k}: ${ids[k].join(", ")}`), clash = [];
  for (const c in plain) { if (SHARED.test(c) || LOOKED.includes(c)) continue; const other = [...any[c]].filter(x => !plain[c].has(x)); if (plain[c].size > 1 || other.length) clash.push(`.${c}: ${[...plain[c]].join(", ")} | ${other.join(", ")}`); }
  return { twice, clash, n: Object.keys(ids).length };
};
