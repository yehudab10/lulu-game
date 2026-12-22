// features/qtrain/view.js — what goes by outside the Q's windows: canvases painted once a ride (ci/qtrain). BROOKLYN'S ROOFS is every
// line's; the shore is Coney's own (coney/ride.js), the river, the bridge and the tunnel Manhattan's (./manhattan.js).
import * as THREE from "three";

/** A small seeded random: the same roofs on every ride. */
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function canvas(w = 1024, h = 256) { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d") }; }
/** The hour's sky, top to bottom. */
export function sky(g, dark, cold, w = 1024) {
    const k = g.createLinearGradient(0, 0, 0, 256);
    const cols = dark ? ["#0B1330", "#1B2A52", "#33406B"] : cold ? ["#9DB7CC", "#C9D8E2", "#EBE6DA"] : ["#5FB4E8", "#A9DBF5", "#F4EBD3"];
    cols.forEach((h, i) => k.addColorStop(i / 2, h)); g.fillStyle = k; g.fillRect(0, 0, w, 256);
}
/** Brooklyn's roofs: the far row, the near row with its windows, a water tower here and there. */
export function roofs(g, R, dark) {
    const lit = () => (dark ? (R() < 0.45 ? "#FFD98A" : "#1A2340") : "#6E8496");
    for (const [y0, h, n, hs] of [[120, 70, 26, dark ? ["#1B2340", "#222B4C"] : ["#A9B4BC", "#B9BFC2"]], [150, 110, 15, dark ? ["#2A2436", "#33283A", "#262A40"] : ["#B0674C", "#C58A62", "#A7583F", "#D0AE84"]]]) {
        for (let i = 0; i < n; i++) {
            const w = 1024 / n, x = i * w, t = y0 - R() * h * 0.55; g.fillStyle = hs[Math.floor(R() * hs.length)]; g.fillRect(x, t, w + 1, 256 - t);
            if (n < 20) {
                for (let wy = t + 14; wy < 240; wy += 24) for (let wx = x + 9; wx < x + w - 12; wx += 18) { g.fillStyle = lit(); g.fillRect(wx, wy, 9, 13); }
                g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, t, w, 4);
                if (R() < 0.45) { const tx = x + w * 0.5; g.fillStyle = dark ? "#1C1720" : "#6B4A36"; g.fillRect(tx - 9, t - 26, 18, 16); g.beginPath(); g.moveTo(tx - 11, t - 26); g.lineTo(tx, t - 36); g.lineTo(tx + 11, t - 26); g.fill(); g.fillRect(tx - 8, t - 10, 2, 10); g.fillRect(tx + 6, t - 10, 2, 10); }
            }
        }
    }
}
/** A painted canvas as a texture that repeats along the track (`of` = metres of picture a wall shows, as a share). */
export function strip(rt, c, of = 0.55) {
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(of, 1);
    return t;
}
