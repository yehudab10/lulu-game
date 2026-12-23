// core/line.js — IS THE LINE STILL THERE? (ci/polish-engine) A phone that walks out of its Wi-Fi keeps a connection that says it's open
// and never brings another word: friends stood frozen for a minute (the shared world) or for as long as the phone felt like it (a
// group). The two nets (features/multiplayer/net.js, features/party/net.js) each keep a watch:
//
//     const W = watch({ ask() {…one ping…}, dead() {…drop this socket, open the next…}, open: () => bool });
//     W.heard(pong);             // every message that comes in (pong: only our own ping coming back)
//     W.tick(quietMs);           // every frame; quietMs = this long without a word is odd (others are here, so it should talk); 0 = it may be quiet
//
// It asks once (one small message) when the device says its network changed or came back, when the page returns from the background, and
// when the line goes odd (each time only the ping comes back it waits twice as long to ask again: a friend whose phone is in her pocket
// says nothing either); no word within ANSWER_MS, over ≥ 20 of this page's own frames (a page that stalled heard nothing either) → dead.
const ANSWER_MS = 4000, FRAMES = 20;
const all = new Set();
let away = 0;
const poke = () => { for (const w of all) w.poke(); };
if (typeof window !== "undefined") {
    addEventListener("online", poke);
    addEventListener("pageshow", e => { if (e.persisted) poke(); });
    try { navigator.connection && navigator.connection.addEventListener && navigator.connection.addEventListener("change", poke); } catch (e) { /* not in this browser */ }
    document.addEventListener("visibilitychange", () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 5000) poke(); });
}
export function watch({ ask, dead, open, closed }) {
    let heardAt = 0, askAt = 0, frames = 0, gap = 1;
    const W = {
        asks: 0, deaths: 0,
        heard(pong = false) { heardAt = Date.now(); gap = !pong ? 1 : askAt ? Math.min(gap * 2, 16) : gap; askAt = 0; },
        /** Ask now. (no socket at all: it's waiting to try again — it needn't wait any longer) */
        poke() { if (!open()) { if (closed) closed(); return; } if (askAt) return; askAt = Date.now(); frames = 0; W.asks++; ask(); },
        tick(quietMs = 0) {
            if (!open()) return;
            const t = Date.now();
            if (askAt) { frames++; if (t - askAt > ANSWER_MS && frames >= FRAMES) { askAt = 0; W.deaths++; dead(); } }
            else if (quietMs && heardAt && !(typeof document !== "undefined" && document.hidden) && t - heardAt > quietMs * gap) W.poke();
        },
    };
    all.add(W);
    return W;
}
