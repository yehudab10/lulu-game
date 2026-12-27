// features/story/spin.js — 🧶 SPIN: the stone on its stick, under everything people say to her. Hold: she winds up and twists; let go: it drops, turning, and thread runs out; hold again before it stands still.
// Uneven, because the hole isn't in the middle. While somebody asks what she's afraid of (`tremble`) the button shakes and wants to rush: too early or too late puts a LUMP in the one thread of the chapter, and it stays there,
// with the name of the moment it was made in. Knots are felt while winding. `refuse`: her fingers close and nothing turns. No score is shown anywhere: a lump is a dot on the thread.
// The sums (makeSpin) know nothing of the page: test storyhands. The small drawing is what the thumb needs to see; a chapter may show the real thing close up as well.
export const BEAT = [2.2, 2.75], WIND = 0.28, OWN = 6;      // (s from let go to standing still, by turns · how long a twist takes · without a press for so long her own hand does it)
export function makeSpin({ thread = [], gentle = () => false, own = () => false, feel = () => { } } = {}) {
    const S = { on: false, no: false, w: 0, len: 0, angle: 0, turn: 0, wound: 0, idle: 0, shake: 0, shakeId: "", missed: false, steadied: false, knots: 0, felt: 0, broke: 0, held: false, twist: 0, thread, beats: 0, tight: 0 };
    const lump = why => { if (S.missed) return; S.missed = true; thread.push(S.shakeId); S.len = Math.max(0, S.len - 0.2); feel("lump", why); };
    const wind = mine => { S.twist = WIND; S.w = 1; S.turn++; S.beats++; if (mine) S.idle = 0; if (S.knots > S.felt) { S.felt++; feel("knot"); } feel("wind"); };
    return Object.assign(S, {
        start() { Object.assign(S, { on: true, no: false, w: 0.6, len: 0.5, idle: 0, twist: 0, shake: 0, held: false }); }, stop() { S.on = S.no = false; S.shake = 0; }, refuse(on) { S.no = on; S.on = on; S.w = 0; },
        /** Somebody asks: `secs` long the beat has to be kept. id = what this moment is called later. */
        tremble(id, secs) { Object.assign(S, { shake: secs, shakeId: id, missed: false, steadied: false }); }, knot(n) { S.knots = n; S.felt = 0; },
        step(dt, down, edge) {
            if (!S.on) return; if (S.no) { S.tight = down ? 1 : Math.max(0, S.tight - dt * 3); if (edge) feel("tight"); return; }
            const T = BEAT[S.turn % 2] * (gentle() ? 1.35 : 1), hard = S.shake > 0; S.angle += dt * (3 + S.w * 22) * (S.w > 0.02 ? 1 : 0) * (1 + 0.25 * Math.sin(S.angle)); S.idle += dt;
            if (hard) { S.shake -= dt; feel("shake"); }
            if (S.twist > 0) { S.twist -= dt; S.len = Math.max(0.05, S.len - dt * 2.6); } else { S.w = Math.max(0, S.w - dt / T); if (S.w > 0) S.len = Math.min(1, S.len + dt / T * 0.9); }
            const self = own() || S.guide || S.idle > OWN;        // (guide: a thumb print shows her how, hint.js: the stone turns with it)
            if (edge) { if (self && hard) S.steadied = true; S.idle = 0; if (hard && !own() && S.twist <= 0 && S.w > (gentle() ? 0.82 : 0.66)) lump("early"); if (S.w < 0.86 || S.w === 0) wind(true); }
            else if (self && S.w < 0.3 && S.twist <= 0) wind(false);
            if (S.w === 0 && S.twist <= 0 && !S.stood) { S.stood = true; if (hard) lump("late"); else { S.broke++; feel("stood"); } } else if (S.w > 0) S.stood = false;
            if (hard && S.shake <= 0) { if (self && !S.steadied) lump("nobody held it"); S.shake = 0; }
            S.held = down;
        },
    });
}
/** The small drawing: a stick, the stone, the thread with its lumps. */
export function drawSpin(cv, S, t) {
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, k = W / 120, sh = S.shake > 0 || S.no && S.tight ? 2.2 * Math.sin(t * 61) : 0, x = 60 + sh + Math.sin(S.angle) * S.w * 2.2, top = 8, y = 54 + S.len * 62; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 120, H / k); g.lineCap = "round";
    g.fillStyle = "rgba(12,10,8,.5)"; g.beginPath(); g.roundRect(0, 0, 120, 170, 14); g.fill(); g.strokeStyle = "#e9dfca"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(60, top); g.lineTo(x, y - 36); g.stroke();
    const L = S.thread.slice(-6); g.fillStyle = "#e9dfca"; L.forEach((_, i) => { const q = 0.18 + i * 0.13; g.beginPath(); g.ellipse(60 + (x - 60) * q, top + (y - 36 - top) * q, 3, 4.6, 0, 0, 7); g.fill(); }); if (S.felt && S.twist > 0) { g.fillStyle = "#f0c98a"; g.beginPath(); g.arc(60, top + 12, 4.5, 0, 7); g.fill(); }
    g.strokeStyle = "#8a6a48"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 38); g.lineTo(x, y + 14); g.stroke(); g.fillStyle = "#d8cbb0"; g.beginPath(); g.ellipse(x, y - 14, 5 + S.beats % 24 * 0.25, 13, 0, 0, 7); g.fill();
    g.fillStyle = "#77716a"; g.beginPath(); g.ellipse(x + Math.cos(S.angle) * 2.5, y + 2, 17, 6, Math.sin(S.angle) * 0.1, 0, 7); g.fill(); g.fillStyle = "#4d4842"; g.beginPath(); g.ellipse(x + Math.cos(S.angle) * 11, y + 1.4 + Math.sin(S.angle) * 3, 3, 1.4, 0, 0, 7); g.fill(); if (S.held || S.tight > 0.5) { g.strokeStyle = "#d9a98a"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 9, y - 40); g.lineTo(x + 9, y - 40); g.stroke(); }
}
