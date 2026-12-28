// features/story/company.js — WHO COMES ALONG, AND WHAT THEY TALK ABOUT ON THE WAY.
// { with: "miriam" } … { with: false }: she walks along beside and a little behind, on the way that was really walked (so through every door), stops when she stops, and looks at her.
// { chat: [[who, line], …], gap: 0.8 }: lines that are said while everybody goes on walking: nothing to tap, each stays long enough to be read (talk.js › aside). The scene goes on at once; { chat: "end" } waits for what is still to be said.
export function makeCompany({ G, talk, name, lineId }) {
    let side = 1, who = null, trail = [], list = [], rest = 0, by = null, gap = 0.8; const said = new Set();
    const hush = () => { if (by) { G.speaks(by, false); by = null; } };
    return {
        get who() { return who; }, get left() { return list.length + (talk.asideText && by ? 1 : 0); },
        along(id) { const f = who && G.folk.get(who); if (f) { f.walks = false; f.pace = 0; f.p.obj.userData.speed = 0; f.pose("stand"); f.p.look(null); } who = id || null; trail = []; },
        chat(L, g = 0.8) { if (!L) { list = []; hush(); return; } list.push(...L); gap = g; rest = Math.min(rest, 0.4); },
        end() { this.along(null); this.chat(null); rest = 0; },
        step(dt) {
            if (list.length || by) { if (talk.open) { hush(); rest = 0.6; } else if (!talk.asideText) { hush(); rest -= dt; if (rest <= 0 && list.length) { const [w, t] = list.shift(); talk.aside(name(w), t, lineId(w, t)); by = w; said.add(t); G.speaks(w, true); if (w !== "her" && G.folk.has(w)) G.turnTo(w); if (G.act) G.act.line(G.sceneIs, w, t); rest = gap; } } }
            const f = who && G.folk.get(who); if (!f) return; const h = G.her, last = trail[trail.length - 1]; if (!last || Math.hypot(h.x - last[0], h.z - last[1]) > 0.12) trail.push([h.x, h.z]); f.walks = !f.to; if (f.to) return;          // (the script has something else for her just now)
            // (she keeps about a step behind, a little to one side; the side is the one she's on)
            const d = Math.hypot(h.x - f.x, h.z - f.z), far = d > 7; while (trail.length > 1 && Math.hypot(trail[0][0] - f.x, trail[0][1] - f.z) < 0.75) trail.shift(); let v = 0; if (d > 1.15 && trail.length) {
                const a = trail[0], b = trail[Math.min(3, trail.length - 1)], ux = b[0] - a[0], uz = b[1] - a[1], q = Math.hypot(ux, uz) || 1, w = d < 3 ? 0.55 : 0; if (d < 3 && trail.length > 2) { const c = (f.x - h.x) * uz / q - (f.z - h.z) * ux / q; if (Math.abs(c) > 0.7) side = c > 0 ? 1 : -1; } /* (beside her, not in the picture's way right behind her) */ let dx = a[0] + uz / q * side * w - f.x, dz = a[1] - ux / q * side * w - f.z; const L = Math.hypot(dx, dz) || 1; v = Math.min(far ? 3.4 : 2.0, Math.max(0.5, (d - 0.85) * 1.7)); const st = Math.min(L, v * dt); f.x += dx / L * st; f.z += dz / L * st; if (L > 0.04) { const t = Math.atan2(dx, dz); f.h += Math.atan2(Math.sin(t - f.h), Math.cos(t - f.h)) * Math.min(1, dt * 7); }
            } else { const q = Math.atan2(h.x - f.x, h.z - f.z), m = Math.atan2(Math.sin(q - f.h), Math.cos(q - f.h)); if (Math.abs(m) > 0.9) f.h += m * Math.min(1, dt * 2); }
            const on = v > 0.05; if (on !== (f.posed === "walk")) f.pose(on ? "walk" : "stand"); f.pace = v; if (!on && !by) f.p.look(h.x, h.y + (h.tall || 1.5) * 0.9, h.z);
        },
    };
}
