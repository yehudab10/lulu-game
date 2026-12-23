// A made-up player name the game itself would take: random letters do spell "ig" or worse now and then, and the name filter
// (features/accounts/rules.js) then rightly says no — which read as a failure of whatever the test was about.
const path = require("path"), { pathToFileURL } = require("url");
const RULES = import(pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "accounts", "rules.js")).href);
const letters = n => Array.from({ length: n }, () => "abcdefghjkmnpqrstvwxyz"[Math.floor(Math.random() * 22)]).join("");
/** okName("zz_ui_D", 5) → "zz_ui_Dkqwer", ≤ 15 long */
module.exports = async (base, n = 5) => { const { check } = await RULES; for (let i = 0; i < 200; i++) { const name = (base + letters(n)).slice(0, 15); if (!check(name)) return name; } throw new Error(`no name from "${base}" passes the filter: ${check(base + "kwrtp")}`); };
