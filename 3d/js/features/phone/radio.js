// features/phone — 📻 THE CAR'S STATION SWITCH (ci/phone, the owner 2026-12-21: "I'd remove the radio app and have it work
// with the car switcher"). The radio is the car's, not the phone's: while she drives, a round 📻 button beside the 📱 corner
// shows the station she's on; a tap goes to the next one (… → 📴 off → LULU FM …) and the radio's own ticker says what's
// playing. Keys: T · a pad: View / Create / − (hustle's input, unchanged). The station is hustle's save, so a save that had
// one chosen keeps it. The 📻 app is off the home screen (door.js › HOME_OFF) — one data line brings it back.
import { ctx, on, hook, css } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as A from "../../audio.js";
import { STATIONS } from "../hustle/data.js";

const BY = Object.fromEntries(STATIONS.map(s => [s.id, s]));
let btn = null, shownFor = null, inCar = null;
const radio = () => (ctx.hustle && ctx.hustle.radio) || null;
const wantIt = () => ctx.state === "playing" && !(ctx.foot && ctx.foot.active) && !ctx.paused && !!radio();
function build() {
    const ph = document.getElementById("phoneBtn") || document.getElementById("pauseBtn");
    if (!ph || btn) return;
    btn = document.createElement("button");
    btn.id = "radioBtn";
    btn.className = "round-btn";
    btn.setAttribute("aria-label", "Next radio station");
    btn.addEventListener("click", e => { e.stopPropagation(); A.unlockAudio(); next(); });
    ph.parentNode.insertBefore(btn, ph);
    paint();
}
/** The next station (what a tap on 📻 does). → the station's id, or null */
export function next() {
    const r = radio();
    if (!r || !wantIt()) return null;
    const st = r.cycle(1);
    paint();
    return st ? st.id : null;
}
function paint() {
    if (!btn) return;
    const r = radio(), id = r ? r.station : null;
    if (id === shownFor) return;
    shownFor = id;
    const s = BY[id] || {};
    btn.innerHTML = `<span class="rb-ic">${s.emoji || "📻"}</span><small class="rb-nm">${s.name ? String(s.name).replace(/\s+[\d.]+(\s*(FM|AM))?$/i, "") : ""}</small>`;
    btn.title = s.name ? `📻 ${s.name} — tap for the next station` : "📻 radio";
}
on("boot", build);
on("hustle:radio", paint);
hook("hud", () => {
    const w = wantIt();
    if (w !== inCar) { inCar = w; document.body.classList.toggle("lp-incar", w); if (w) { if (!btn) build(); paint(); } }
});
css("phone-radio", `
#radioBtn { display: none; position: relative; font-size: 22px; padding: 0; align-items: center; justify-content: center; }
body.lp-incar #radioBtn { display: inline-flex; }
#radioBtn .rb-nm { position: absolute; top: calc(100% + 3px); left: 50%; transform: translateX(-50%); white-space: nowrap; font: 700 10px var(--font, sans-serif);
  color: #fff; background: rgba(20, 8, 26, .55); padding: 1px 6px; border-radius: 999px; pointer-events: none; }
body.hud-clean #radioBtn .rb-nm { display: none; }
@media (max-width: 480px) and (orientation: portrait) { #radioBtn .rb-nm { display: none; } }      /* (the goal line runs through it there; a tap says the station's name anyway) */
`);
// (tests: ctx.phone.radioNext)
if (ctx.phone) ctx.phone.radioNext = next;
