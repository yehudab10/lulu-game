// features/athome/lineears.js — WHAT ONE HEARS IN 6.5 (chapter 6): down on the avenue (rollsears), and upstairs with the hydrant, the strip and the broom (lineears). Recordings; where one isn't there, a tone in its place.
import * as X_ from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
Object.assign(X_.LOOPS, { "sea-laps": 9, "board-hum": 8 }); Object.assign(X_.TAKES, { "nail-tk": 3, "card-turn": 3, "car-bump": 4, "plate-soft": 5 });
X_.NEEDS.rolls65 = ["sea-laps", "splash", "horn-puzzled", "street-day"];
X_.NEEDS.line65 = ["nail-tk", "card-turn", "car-bump", "plate-soft", "broom-knock-3", "broom-knock-2", "horn-puzzled", "horn-resigned", "board-hum", "bell-two", "house-bell", "roar-twenty", "snort-lulu", "good-nights", "cup"];
/** the knocks: at 0, 0.43, 0.86; the last one's cut off in the middle, when the broom's taken away */
export const KNOCK = { at: [0, 0.43, 0.86], cut: 0.88, again: 1.95, hum: 0.42 };
export function rollsears() {
    void X_.load("rolls65"); const E = X_.mouth();
    return { step(k = 1) { E.play("splash", { vol: 0.20 * k, rate: 1.15 + Math.random() * 0.3, hz: 5200 }); }, honk() { if (!E.play("horn-puzzled", { vol: 0.95 })) for (const f of [392, 494]) tone(f, 0.6, "sawtooth", 0.06, f * 1.06); }, bell() { tone(1568, 0.5, "sine", 0.05, 1560); tone(2093, 0.4, "sine", 0.03, 0, 0.09); }, bite() { noise(0.05, 0.12, 2600); noise(0.06, 0.08, 1500, 0.07); }, splash() { E.play("splash", { vol: 0.8 }); },
        tick() { E.to("sea-laps", 0.55); E.to("street-day", 0.10); E.tick(); }, stop() { E.stop(0.4); X_.free("rolls65"); } };
}
export function lineears() {
    void X_.load("line65"); const E = X_.mouth(), R = X_.mouth(); let hum = 1, laugh = 0, roar = null, bang = null, t = 0, till = 0;
    return {
        tk(k = 0) { if (!E.play("nail-tk", { vol: 0.95 })) { noise(0.012, 0.26, 3600); tone(1900 + 160 * (k % 3), 0.03, "triangle", 0.10, 1300); } }, card() { if (!E.play("card-turn", { vol: 0.9 })) { noise(0.03, 0.16, 1500); noise(0.02, 0.22, 700, 0.09); } }, bump(i = 0) { if (!E.play("car-bump", { vol: 0.62, pan: (i - 2) * 0.16 })) { tone(150 + 22 * i, 0.12, "sine", 0.15, 70 + 9 * i); noise(0.05, 0.10, 420 + 60 * i); } },
        horn(k, far = 0.5) { if (!E.play(k ? "horn-puzzled" : "horn-resigned", { vol: k ? 0.5 * (1 + far) : 0.55, hz: 7000 })) for (const f of [392, 494]) tone(f, k ? 0.3 : 0.75, "sawtooth", 0.04, f * (k ? 0.98 : 0.8)); }, beep() { if (!E.play("horn-puzzled", { vol: 0.45, secs: 0.16, hz: 6000 })) tone(440, 0.14, "sawtooth", 0.04); },
        /** the twenty, now fourteen: how much they're enjoying it, 0 … 1 */ laughs(k) { laugh = k; if (k > 0.05 && t > till) { roar = R.play("roar-twenty", { vol: 0.8 }); till = t + 4.2; } }, snort() { E.play("snort-lulu", { vol: 0.9 }); }, cup() { E.play("cup", { vol: 0.5, rate: 1.1 }); },
        /** from very far down in the building; k: a little louder every time */ knocks(k = 1) { bang = E.play("broom-knock-3", { vol: Math.min(1, 0.50 + 0.18 * k) }); if (!bang) KNOCK.at.forEach(w => tone(108, 0.10, "sine", 0.22, 62, w)); },
        /** is any of the three still going? */ get loud() { return hum > 0 || laugh > 0 || !!bang || !!roar; },
        /** everything at once: hum, knock, laughing, in the middle of it */ quiet() { hum = 0; laugh = 0; if (bang) bang.end(0.01); if (roar) roar.end(0.02); bang = roar = null; },
        bell() { if (!E.play("bell-two", { vol: 0.85 })) for (const w of [0, 0.55]) if (!E.play("house-bell", { vol: 0.8, late: w })) tone(1480, 0.3, "sine", 0.10, 1476, w); }, plate(i) { if (!E.play("plate-soft", { take: 1 + i % 5, vol: 0.8 })) E.play("cup", { vol: 0.3, rate: 0.85 }); }, nights() { E.play("good-nights", { vol: 0.32, secs: 2.4, hz: 3200 }); }, step() { noise(0.03, 0.02, 700); },
        tick(dt) { t += dt; E.to("board-hum", KNOCK.hum * hum, { tc: hum ? 0.8 : 0.01 }); E.tick(); R.tick(laugh > 0.05 ? 0.35 + 0.65 * laugh : 0); }, stop() { E.stop(0.3); R.stop(0.1); X_.free("line65"); },
    };
}
