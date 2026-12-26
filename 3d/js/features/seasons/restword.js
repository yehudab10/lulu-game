// features/seasons/restword.js — 🕯️ THE RIGHT NAME FOR THE DAY EVERYTHING IS SHUT. The lines on shut doors were written
// for Shabbos; the same doors are shut on a weekday Yom Tov, and there they said "Closed for Shabbos". `restWord(text)` says
// Yom Tov (or Yom Kippur) instead on such a day; on Shabbos, and on every other day, the text comes back as it is. (Israel's
// lines have their own: features/jerusalem/clock.js › restSay, by Israel's clock.) No imports: the data files that hold
// those lines are read by plain node too. The day comes from features/seasons/index.js (`setRestDay`).
let day = () => null;
export const setRestDay = f => { day = f; };
export function restWord(t) {
    let d = null; try { d = day(); } catch (e) { /* no calendar */ }
    if (!d || d.shabbos || !d.yomtov) return t;
    if (Array.isArray(t)) return t.map(restWord);
    const w = d.main === "yomKippur" || (d.ids || []).includes("yomKippur") ? "Yom Kippur" : "Yom Tov";
    const s = w === "Yom Kippur" ? String(t).replace(/(Good|Gut) Shabbos/g, "G'mar chasima tova") : String(t);
    return s.replace(/SHABBOS/g, w.toUpperCase()).replace(/Shabbos/g, w);
}
