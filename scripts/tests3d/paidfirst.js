// 💰 Paid, written down, THEN said (scripts/paidfirst.js: what it looks for, and why). Only what's new is red, by file:line: read it, write it down before
// the next `await`, or, when nothing can be lost or paid twice, `node scripts/paidfirst.js --ok`. (Text only: no page is played.)
module.exports = {
  name: "paidfirst", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const P = require("../paidfirst.js"), all = P.look(), fresh = P.fresh();
    t.check(`it reads the features (${all.length} places seen, ${P.read().size} read)`, all.length > 20 && P.read().size > 20);
    t.check("coins never move before what they were for is written down, with a talk in between", fresh.length === 0, fresh.map(h => `3d/js/features/${h.file}:${h.line} ${h.text}`).join("\n    "));
  },
};
