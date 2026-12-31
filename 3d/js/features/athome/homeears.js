// features/athome/homeears.js — WHAT ONE HEARS IN 1.3 AND 1.4 (lobby.js, bare.js). Season 1's recordings and its player (../fivemin/sound.js: load, mouth); no file of its own. A place is fetched when its scene opens; what isn't there yet is silent, the scene never waits.
//   const E = lobbyears() | bareears() · E.M the mouth · E.play(name, o) · E.update(dt, S) every frame · E.stop() with the scene
import { load, free, mouth, NEEDS, TAKES } from "../fivemin/sound.js";
const rnd = (a, b) => a + Math.random() * (b - a);
NEEDS.homelobby = ["street-day", "tires-dry", "engine-idle", "brake-soft", "engine-off", "door-open", "door-shut", "glass-door", "lobby-air", "hall-air", "hall-step", "letter", "coin", "coin-picked", "paper-off", "key-hand", "ding", "shutter-pull", "motor", "bulb-click", "lock-hand", "door-opens", "radio", "rub"];
NEEDS.homeempty = ["door-opens", "door-shuts", "hall-step", "hall-air", "tray-lands", "knuckle", "street-full", "window-up", "sash", "cushion", "hall-town", "lock-hand"];

function ears(place, more) {
    const M = mouth(); void load(place).catch(() => 0); return { M, play: (n, o) => M.play(n, o), stop(s = 0.5) { M.stop(s); free(place); }, ...more(M) };
}
export const lobbyears = () => ears("homelobby", M => {
    let run = 0, muted = 0;
    return {
        /** S: car 0…1 how fast it rolls (null: there's no street) · on: its motor runs · lob: she's in the lobby · ride 0…1: the cab moves · radio 0…1: how near she is to somebody else's door, and pan */
        update(dt, S) {
            M.tick(); const out = S.car != null; run += ((S.ride || 0) - run) * (1 - Math.exp(-3 * dt)); muted = Math.max(0, muted - dt);
            M.to("street-day", out ? 1 : 0, { tc: 0.4, wide: 1 }); M.to("tires-dry", out ? 0.5 * S.car : 0, { tc: 0.12, rate: 0.75 + 0.3 * (S.car || 0) }); M.to("engine-idle", out && S.on ? 0.7 : 0, { tc: 0.06, rate: 1 + 0.45 * (S.car || 0) });
            M.to("lobby-air", !out && S.lob ? 0.9 : 0, { tc: 0.6, wide: 1, hz: 900 }); M.to("hall-air", !out && !S.lob ? 1.6 : 0, { tc: 0.6, wide: 1 });
            M.to("motor", 0.30 * run, { tc: 0.2, rate: 0.72 + 0.28 * run, hz: 700 });
            // behind their doors; and when a key scratches at the lock, somebody turns it down
            M.to("radio", 0.34 * (S.radio || 0) * (muted > 0 ? 0.12 : 1), { tc: muted > 0 ? 0.10 : 0.45, hz: muted > 0 ? 260 : 620, pan: S.pan || 0 });
        },
        down(sec = 4) { muted = sec; },
        step(lob) { M.play("hall-step", { vol: rnd(0.8, 1), rate: rnd(0.95, 1.05), hz: lob ? 9000 : 1500 }); },
        doors(open) { M.play("shutter-pull", { take: open ? 1 : 2, vol: 0.55, rate: 0.7, hz: 2400 }); }, ding() { M.play("ding", { vol: 0.42 }); },
        button() { M.play("bulb-click", { vol: 0.22, rate: 1.3, hz: 5000 }); }, scratch(i = 0) { M.play("lock-hand", { vol: 1.3, rate: 0.95 + 0.07 * i }); }, pen() { M.play("rub", { vol: 0.35, rate: rnd(1.3, 1.7), hz: 5000, secs: rnd(0.08, 0.16) }); },
    };
});
export const bareears = () => ears("homeempty", M => ({
    /** S: hall she's outside her door · crowd 0…1, hz: the sidewalk, and through how much glass · hush 0…1: they look up · wind: the lens is outside */
    update(dt, S) { M.tick(); M.to("hall-air", S.hall ? 1.6 : S.out ? 0 : 0.8, { tc: 0.6, wide: 1 }); M.to("hall-town", S.out ? 0.5 : 0, { tc: 0.5, wide: 1 }); M.to("street-full", 0.85 * (S.crowd || 0) * (1 - 0.86 * (S.hush || 0)), { tc: S.hush ? 0.12 : 0.35, hz: S.hz || 700, wide: 1 }); },
    /** a bare floor and bare walls: every sound three times more, each softer and duller */
    echo(name, o = {}, n = 3) { const v = o.vol ?? 1; if (TAKES[name] && !o.take) o = { ...o, take: 1 + Math.floor(Math.random() * TAKES[name]) }; M.play(name, o); for (let i = 1; i <= n; i++) M.play(name, { ...o, vol: v * [0, 0.42, 0.19, 0.08][i], late: (o.late || 0) + 0.135 * i, hz: 4200 / (i + 0.4), pan: i % 2 ? 0.5 : -0.5 }); },
    step(inside) { const o = { vol: rnd(0.9, 1.15), rate: rnd(0.82, 0.92), hz: inside ? 5200 : 1500 }; if (inside) this.echo("hall-step", o); else M.play("hall-step", o); },
    /** a broom, from below: through the floor, so there's hardly anything but the thump */
    broom() { M.play("knuckle", { vol: 1.5, rate: 0.52, hz: 420 }); M.play("tray-lands", { vol: 0.10, late: 0.02, rate: 1.4 }); },
}));
