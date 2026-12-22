// features/works/tune.js — every number of what she builds (tune freely; worksrules checks what they come to).
const Q = typeof location !== "undefined" ? location.search : "";
export const SWITCH = { on: !/[?&]works=(0|off)\b/.test(Q) };
if (/[?&]test\b/.test(Q) && !/[?&]works=/.test(Q)) SWITCH.on = /[?&]enable=[^&]*\b(works|all)\b/.test(Q);
export const TUNE = {
    size: [0.65, 1, 1.5], speed: [0.92, 1, 1.12], safety: [0, 0.18, 0.45], minutes: [4, 7, 12],
    payback: 240,         // beats till customers have paid it back (bigidea/ideas.js › TUNE.payback: the same)
    more: 0.94,           // the next one earns this × the one before
    news: 0.8, newsHalf: 8, fine: 24, wearOver: 60, worn: 0.55, paint: 0.015,
    stuck: [0.14, 0.035, 0.006], box: 12, beat: 900,          // beat: seconds of play
    overtime: 0.12, scrap: 0.1, fell: 0.25, reported: 0.5, rent: 0.02,          // (what it still fetches: torn down by her · fought down · taken down by reports) · ground rent for two more weeks
    fare: [2, 3, 4],
    brave: { p: 0.4, fine: 0.06, least: 40 },          // the ribbon cut with the red paper on it: how often somebody writes it down, and what it costs
    cousins: { cut: 0.1, light: 0.16, share: [0.2, 0.4], days: 10 }, vote: { days: 10, slip: 120, p: 0.5 }, book: 3000,          // (power.js)
};
