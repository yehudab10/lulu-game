// features/phone — the built-in apps: 🗺️ Map · (💬 Messages: inbox.js) · 📻 Radio ·
// 💼 Jobs · 🎨 Paint & Pray · 📸 Camera. Every one talks to its feature through ctx
// (null-checked) and hides itself when that feature is missing; the random-feature
// apps (Map, Jobs, Paint) also hide in a 🎉 party, where those features are off.
import { ctx } from "../../core/ctx.js";
import { STATIONS, SONGS, JOBS } from "../hustle/data.js";
import { jobPic } from "./jobart.js";
import { addApp, esc, partyOn, roomHere } from "./ui.js";
import { lapWorld } from "../../world.js";
import { drawLap, myLapM, LAYOUT } from "../world/lapmap.js";
import * as MI from "../world/mapicons.js";
import { ONEGAME } from "../onegame/switches.js";
import * as A from "../../audio.js";
import { save3d } from "../../core/save.js";
import * as PINS from "../pins/map.js";
import { holyNow } from "../storefronts/hours.js";

const inCarNow = () => ctx.state === "playing" && !(ctx.foot && ctx.foot.active);
const miles = m => `${(Math.max(0, m) / 1609).toFixed(1)} mi`;

// 🗺️ the story map (journey) — over the live run, ○ comes straight back (hidden with the Story Trip: onegame/switches.js;
// while it's hidden the 🗺️ is the one world's lap map below)
addApp({
    id: "map", icon: "🗺️", name: "Map", order: 10, color: "#26A69A", color2: "#00695C",
    visible: () => ONEGAME.story && !!(ctx.journey && ctx.journey.openMap) && !partyOn(),
    open: () => ctx.journey.openMap({ from: "phone" }),
});
/** Other features' cards on the 🗺️ Map, under the ring (add a card, not an app): { id, html() → string, bind(el, api) }
 *  — features/realestate's 🔑 her homes (tap one → 🏠 Go there). */
export const MAP_EXTRAS = [];
// 🗺️ 🌍 ONE WORLD (ci/onemap stage 3): the one map of the whole world — the 16 km loop with every place once, you are
// here, and how far on each place is (the road only goes one way)
addApp({
    id: "lapmap", icon: "🗺️", name: "Map", order: 10, color: "#26A69A", color2: "#00695C",
    visible: () => lapWorld() && !partyOn() && !ONEGAME.story,
    render(el, api) {
        // (ci/hud, the owner 2026-11-27: every place on the map + 📍 ping — features/pins; in a town the picture is its
        //  streets with the places on them, on the highway the lap ring with each town's places beside its exit)
        const me = myLapM();
        const inTown = ctx.town && ctx.town.active ? ctx.town.def && ctx.town.def.name : "";
        // (ci/lookpass: two groups — the map + where she is, and the list beside it. Upright they're invisible wrappers
        //  (display: contents): one column as before; a phone held sideways sets them side by side, the list scrolling alone)
        // (each card in a box of its own, .lp-xtra: eight cars in ONE list with the places folded every place away)
        el.innerHTML = `<div class="lp-mapl"><div class="lp-card" style="padding:0;overflow:hidden;border-radius:16px;position:relative"><canvas class="lp-lapmap pin-map" width="600" height="420" style="display:block;width:100%;height:auto"></canvas></div>
            ${roomHere() ? `<p class="lp-note">📍 You're inside ${esc(roomHere().name.replace(/^An? /, a => a.toLowerCase()))}${inTown ? `, ${esc(inTown)}` : ""}.</p>` : inTown ? `<p class="lp-note">📍 You're in ${esc(inTown)}.</p>` : ""}</div>
            <div class="lp-mapr">${MAP_EXTRAS.map(x => { try { const h = x.html(); return h ? `<div class="lp-xtra">${h}</div>` : ""; } catch (e) { console.error("[phone] map extra", x.id, e); return ""; } }).join("")}
            ${PINS.html()}
            <p class="lp-fine">One loop — keep driving and you're back where you started.</p></div>`;
        const cv = el.querySelector("canvas"), w = Math.max(200, cv.clientWidth || 300), dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
        // (ci/lookpass: a phone held SIDEWAYS — the map is the left column, as tall as the panel shows; both drawings fit any
        //  shape. Upright keeps its 0.82 shape.)
        const side = window.matchMedia && matchMedia("(max-height: 520px) and (orientation: landscape)").matches;
        // (ci/phone: upright, the map takes at most ~40 % of the page so the places she came for start on screen — it was 0.82 of
        //  the width, and the list began below the fold)
        const tall = side ? Math.max(140, (el.clientHeight || 0) - 18) : Math.min(w * 0.82, Math.max(150, (el.clientHeight || 520) * 0.4));
        cv.width = Math.round(w * dpr); cv.height = Math.round(tall * dpr); cv.__u = dpr; cv.__side = side;
        const paint = () => {
            // (ci/phoneui: a soft pulse over "you are here" — CSS, nothing per frame in JS; ci/lookpass: on a town's map too)
            const old = cv.parentNode && cv.parentNode.querySelector(".lp-here"); if (old) old.remove();
            let at = null;
            if (PINS.drawTown(cv)) at = PINS.TOWN_ME;
            else { drawLap(cv, { me: { m: me } }); PINS.overlayLap(cv); at = LAYOUT.me; }
            if (at) cv.insertAdjacentHTML("afterend", `<i class="lp-here" style="left:${(at.x / cv.width * 100).toFixed(2)}%;top:${(at.y / cv.height * 100).toFixed(2)}%"></i>`);
        };
        paint();
        // (the first open can draw before the chips' Fredoka weight / the drawn icons have decoded: once they have, draw again)
        if (!MI.isReady()) MI.ready().then(() => { if (cv.isConnected) paint(); });
        PINS.bind(el, api);
        for (const x of MAP_EXTRAS) { try { if (x.bind) x.bind(el, api); } catch (e) { console.error("[phone] map extra", x.id, e); } }
    },
});

// 📻 the car radio (hustle's radio API)
const quietNow = () => { try { return !!(ctx.seasons && ctx.seasons.radioQuiet && ctx.seasons.radioQuiet()); } catch (e) { return false; } };
addApp({
    id: "radio", icon: "📻", name: "Radio", order: 30, color: "#7E57C2", color2: "#4527A0",
    visible: () => !!(ctx.hustle && ctx.hustle.radio),
    render(el, api) {
        const r = ctx.hustle.radio, cur = r.station, st = r.state ? r.state() : {};
        const song = st.src && SONGS[st.src];
        const ids = new Set(r.stations || STATIONS.map(s => s.id));
        const list = STATIONS.filter(s => ids.has(s.id));
        const now = list.find(s => s.id === cur) || list[0];
        // (QA 2026-11-27: with ⚙️ Music off the card said a song was playing — say it's off; picking a station turns it on)
        const mute = !A.audio.musicOn && cur !== "off";
        // (ci/phoneui: now playing is a little player — a record that spins while it plays, the station's picture on its label,
        //  a big equaliser — then the stations)
        const playing = !(cur === "off" || mute);
        el.innerHTML = `<div class="lp-card lp-now${playing ? " on" : ""}"><span class="lp-vinyl"><span class="lp-lbl">${now.emoji || "📻"}</span></span>
                <span class="lp-eq${playing ? "" : " off"}"><i></i><i></i><i></i><i></i><i></i></span>
                <span class="lp-tx"><b>${esc(now.name)}</b><small>${cur === "off" ? "silence is golden" : mute ? "🔇 Music is off — pick a station to turn it on" : song ? "♪ " + esc(song) : esc(now.tag)}</small></span></div>
            ${list.map(s => `<button class="btn lp-row lp-st${s.id === cur ? " on" : ""}" data-st="${s.id}"><span class="lp-av">${s.emoji}</span>
                <span class="lp-tx"><b>${esc(s.name)}</b><small>${esc(s.tag)}</small></span>${s.id === cur ? '<span class="lp-meta">▶</span>' : ""}</button>`).join("")}
            ${quietNow() ? `<p class="lp-note">🕯️ It's the Three Weeks — the radio's music stations are quiet. LULU FM (the game's own driving soundtrack) keeps playing.</p>` : ""}
            ${inCarNow() ? "" : `<p class="lp-note">📻 plays when Lulu's back behind the wheel</p>`}`;
        el.querySelectorAll(".lp-st").forEach(b => b.addEventListener("click", () => {
            // (music off + a tap on a station = she wants music: the radio turns it on for the others, LULU FM here)
            if (!A.audio.musicOn && b.dataset.st === "auto") save3d.music = A.toggleMusic();
            if (b.dataset.st !== r.station || (!A.audio.musicOn && b.dataset.st !== "off")) r.tune(b.dataset.st);
            api.refresh();
        }));
    },
});

/** Other features' cards at the bottom of 💼 Jobs (the phone stays one 3 × 3 screen — add a card, not an app):
 *  { id, html() → string, bind(el, api) } — features/onegame's 🅿️ Parking Challenge. */
export const JOB_EXTRAS = [];
// 💼 side jobs (hustle) — the same rules as its own offers: Cruise, in a car, no heat
function jobsBlock() {
    const G = ctx.G, h = ctx.hustle;
    if (h.job) return null;
    if (ctx.region && ctx.region.abroad) return "Dvorah at dispatch: “You're WHERE? I've got nothing over there, Lulu. Bring me something back.”";
    if (partyOn() ? !(ctx.party.inWorld && ctx.party.activity && /^(trip|roam)$/.test(ctx.party.activity.k)) : G.mode !== "cruise") return "Side jobs only work when you're out driving around.";
    if (ctx.town && ctx.town.active && inCarNow()) return "Get back on the highway first 🛣️";
    if (holyNow()) return `Dvorah's machine: “Good ${(ctx.seasons.day() || {}).shabbos ? "Shabbos" : "Yom Tov"}! Dispatch is closed. So is my phone. So are you.”`;
    if (!inCarNow()) return "Dvorah at dispatch: “No car, no fares, Lulu.” 🚗";
    if (ctx.law && (ctx.law.chasing || ctx.law.wanted >= 2)) return "Lose the cops first 🚓";
    if (ctx.meta && ctx.meta.calm && ctx.meta.calm()) return "Dvorah at dispatch: “Take her for one drive first, hon. THEN I'll have fares for you.”";
    if (ctx.multiplayer && ctx.multiplayer.inRace) return "Not in the middle of a race!";
    if (ctx.phone && ctx.phone.busy && ctx.phone.busy()) return "You're on a call 📞";
    if (h.marker && !h.marker.done) return "A job's already waiting up the road — follow the beacon ☎️";
    if (h._dbg && h._dbg.pending) return "Finish up the last job first.";
    return null;
}
addApp({
    id: "jobs", icon: "💼", name: "Jobs", order: 15, color: "#FFA000", color2: "#E65100",
    visible: () => !!(ctx.hustle && ctx.hustle.start) && (!partyOn() || (ctx.enabledBase || ctx.enabled)("hustle")),      // (enabledBase: a town switches the highway's side jobs off, not the app with her shifts in it: with a friend in the group it was gone from her phone in every town)
    badge: () => (ctx.streets && ctx.streets.chop && ctx.streets.chop.job ? "!" : null),
    render(el, api) {
        const h = ctx.hustle, job = h.job, why = jobsBlock();
        let html = "";
        const chop = ctx.streets && ctx.streets.chop && ctx.streets.chop.job;
        if (chop) html += `<div class="lp-card lp-chop"><span class="lp-av">🔧</span><span class="lp-tx"><b>Shmuel's order</b><small>Steal a ${esc(chop.text)} and bring it in. Pays ${chop.pay} coins.</small></span></div>`;
        if (job) {
            const d = job.def || {};
            html += `<div class="lp-card lp-on"><span class="lp-av" style="--c:${d.color || "#FFA000"}">${jobPic(job.id, d.emoji)}</span><span class="lp-tx"><b>On the clock: ${esc(d.name || job.id)}</b><small>${esc(job.intro || d.blurb || "")}</small></span></div>
                <button class="btn lp-row lp-mini" id="lpQuitJob">✋ Quit this job</button>`;
        } else {
            // (QA 2026-11-27: why she can't take one goes FIRST — under six greyed-out rows it was off the bottom of a phone)
            // (the lock pill: the drawn lock + the words — a trailing emoji drew as a white blob on the dark pill: lookpass6)
            // (ci/phone, the owner 2026-12-21: "so much buttons… a cluttered ui of scrolling" — when she can't take a driving job
            //  right now, the jobs she CAN take (the shifts on foot) come first and the reason is ONE small line under them;
            //  it was a dark card + a strip of six pictures + a tip that pushed the shifts 450 px down)
            const ids = ["cab", "delivery"].concat(ctx.law && !(partyOn() && !ctx.enabled("law")) ? ["getaway"] : [], h.listed ? h.listed() : []);
            if (why) {
                for (const x of JOB_EXTRAS) { try { html += x.html() || ""; } catch (e) { console.error("[phone] jobs extra", x.id, e); } }
                html += `<p class="lp-note lp-why lp-lock">🔒 ${esc(why.replace(/\s*\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*\s*$/u, ""))}</p>`
                    + `<div class="lp-card lp-jobswait"><span class="lp-strip">${ids.filter(id => JOBS[id]).map(id => `<i style="--a:${JOBS[id].color || "#FFA000"}">${jobPic(id, JOBS[id].emoji)}</i>`).join("")}</span><small class="lp-chip">${ids.filter(id => JOBS[id]).length} side jobs waiting for you</small></div>`;
            } else {
                html += ids.filter(id => JOBS[id]).map(id => { const d = JOBS[id]; return `<button class="btn lp-row lp-job" data-job="${id}"><span class="lp-av" style="--c:${d.color}">${jobPic(id, d.emoji)}</span>
                <span class="lp-tx"><b>${esc(d.name)}</b><small>${esc(d.blurb)}</small></span><span class="lp-meta lp-go">Take it</span></button>`; }).join("");
                html += `<p class="lp-fine lp-tip">…or drive into a ringing ☎️ payphone.</p>`;
            }
        }
        if (job || !why) for (const x of JOB_EXTRAS) { try { html += x.html() || ""; } catch (e) { console.error("[phone] jobs extra", x.id, e); } }
        // (🎨 Paint & Pray: one row here while she's wanted — it isn't an app of its own any more; at the TOP, it's what a
        //  wanted player opened Jobs for — at the bottom it was under the jobs she can't take while wanted)
        const paint = ctx.law && ctx.law.wanted > 0 && ctx.streets && ctx.streets.paint && ctx.streets.paint.nearest && !partyOn();
        if (paint) html = `<button class="btn lp-row" id="lpPaint"><span class="lp-av" style="--c:#EC407A">🎨</span><span class="lp-tx"><b>Paint & Pray</b><small>Wanted? A new color and the cops lose you.</small></span></button>` + html;
        el.innerHTML = html;
        const pb = el.querySelector("#lpPaint");
        if (pb) pb.addEventListener("click", () => api.open("paint"));
        for (const x of JOB_EXTRAS) { try { if (x.bind) x.bind(el, api); } catch (e) { console.error("[phone] jobs extra", x.id, e); } }
        el.querySelectorAll(".lp-job").forEach(b => b.addEventListener("click", () => {
            if (jobsBlock()) { api.toast(jobsBlock()); return; }
            const id = b.dataset.job;
            api.close();                              // back on the road, then the job's on
            if (!h.start(id, { via: "phone" }) && ctx.hustle.offer) ctx.hustle.offer(id, "marker");
        }));
        const q = el.querySelector("#lpQuitJob");
        if (q) q.addEventListener("click", () => { api.close(); h.end("quit", "quit"); });
    },
});

// 🎨 Paint & Pray (streets): where's the nearest booth?
addApp({
    id: "paint", icon: "🎨", name: "Paint & Pray", order: 50, home: false,      // (ci/hud: a row in 💼 Jobs while she's wanted, not an app)
    color: "#EC407A", color2: "#6A1B9A",
    visible: () => !!(ctx.streets && ctx.streets.paint && ctx.streets.paint.nearest) && !partyOn(),
    render(el) {
        const p = ctx.streets.paint;
        let n = null, cost = 30;
        try { n = inCarNow() || (ctx.foot && ctx.foot.active) ? p.nearest() : null; cost = p.cost(); } catch (e) { n = null; }
        const w = (ctx.law && ctx.law.wanted) || 0;
        el.innerHTML = `<div class="lp-card lp-paint"><span class="lp-av">🙏</span><span class="lp-tx"><b>Moishe's Paint &amp; Pray</b><small>A drive-through respray: new color, fixed tires, and the cops forget you</small></span></div>
            <div class="lp-dist">${n ? `<small>the nearest booth</small><b>${miles(n.dist)}</b><small>up the road</small>` : `<small>no booth on this stretch</small><b>🛣️</b><small>keep driving</small>`}</div>
            <p class="lp-note">A respray costs <b>${cost} coins</b>.${w ? ` It clears your ${"★".repeat(w)} too!` : ""}</p>`;
    },
});

// 📸 photo mode (play)
addApp({
    id: "camera", icon: "📸", name: "Camera", order: 60, color: "#546E7A", color2: "#263238",
    visible: () => !!(ctx.play && ctx.play.openPhoto),
    open: () => ctx.play.openPhoto("phone"),
    // (the owner 2026-12-21: the 📱 Camera is the ONE way into photo mode in a run — the pause menu's row is gone; from the
    //  pause menu's 📱 Phone it opens over the paused run and ○ comes back there, as the row did)
    fromPause: () => ctx.play.openPhoto("pause"),
});
