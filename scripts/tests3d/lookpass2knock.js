// 🚪 LOOKPASS2 KNOCK (ci/lookpass2-knock, 2026-12-16) — A KNOCK AT A BOXED-IN DOORSTEP GETS ITS TWO-SHOT.
// At a door whose stoop has its own wall + railing (and a kerb tree), none of the talk camera's usual heights fitted, it
// gave up to the play camera behind her and the person at the door could stand behind their stoop (camfix DOOR KNOCK #30
// on a CI run: 58% hidden). core/talkcam.js: outdoors, the same ring of shots higher up (liftsHigh) before giving up.
//   Runs camfix's door-knock sweep on a fixed draw of 12 doors (CAMFIX_DOORS=11: before, door 147 sideways fell back to
//   the play camera), both shapes:
//   • every knock gets its two-shot (the talk camera's weight ≥ 0.9)  • the person at the door ≤ 35% behind things
const base = (() => { process.env.CAMFIX_ONLY = process.env.CAMFIX_ONLY || "knock"; process.env.CAMFIX_DOORS = process.env.CAMFIX_DOORS || "11"; return require("./camfix.js"); })();
module.exports = {
  ...base,
  name: "lookpass2knock",
  async run(t) {
    const seen = [];
    const log0 = console.log;
    console.log = (...a) => { const s = a.join(" "); const m = s.match(/knock (side|up) #(\d+): (\{.*\})/); if (m) { try { const r = JSON.parse(m[3]); seen.push({ v: m[1], i: +m[2], w: r.w, them: r.them ? r.them.cover : null }); } catch (e) { /* */ } } log0(...a); };
    try { await base.run(t); } finally { console.log = log0; }
    const fell = seen.filter(o => !(o.w >= 0.9)), hid = seen.filter(o => o.them != null && o.them > 0.35);
    t.check(`the sweep knocked at the doors (${seen.length} knocks)`, seen.length >= 20, JSON.stringify(seen.length));
    t.check("every knock gets its two-shot (the talk camera engaged, w ≥ 0.9)", !fell.length, JSON.stringify(fell));
    t.check("…and the person at the door is never > 35% behind things", !hid.length, JSON.stringify(hid));
  },
};
