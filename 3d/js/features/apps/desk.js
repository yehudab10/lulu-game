// features/apps/desk.js — 💻 the Workshop on a WIDE SCREEN (roadmap 93; features/computer owns the screen, this lays an app's page out in it).
//
// The phone and a computer draw the same pages (index.js › SEAT says which box is open). On a computer an app's page has two parts: the code
// (steps · the text · the Book) and a PHONE DRAWN BESIDE IT that runs the app. How they stand depends only on how wide the box is:
//   both   side by side, both working                    (a phone held sideways, a desktop, a TV)
//   mini   the app live and small above the code         (an upright phone, on Steps / Pip / Book) — a touch makes it big
//   big    the app in a phone as large as the page       (an upright phone, on the tab App)
// One running app, one stage (#pwStage), whichever it is. Nothing here knows about the 3D room or who opened the computer.
import { css } from "../../core/ctx.js";

css("appsdesk", `
.pa.lc-make { display: grid; height: 100%; min-height: 0; gap: 8px; padding: 8px 10px 10px; box-sizing: border-box; }
.lc-make > .lc-code { grid-area: code; min-height: 0; min-width: 0; overflow: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 8px; padding: 3px 6px 8px; }
.lc-make > .pw-tabs { grid-area: tabs; position: static; margin: 0; padding: 0; background: none; box-shadow: none; }
.lc-make > .lc-side { grid-area: side; min-height: 0; min-width: 0; display: flex; }
.lc-make > .as-bar { grid-area: bar; position: static; margin: 0; }
.lc-ph { position: relative; flex: none; box-sizing: border-box; background: linear-gradient(150deg, #4a3550, #1a1020 60%); border-radius: 34px; padding: 9px; box-shadow: inset 0 0 0 2px #6d5872, 0 10px 26px rgba(20, 8, 26, .28); display: flex; }
.lc-phs { flex: 1; min-width: 0; min-height: 0; border-radius: 26px; background: #FFF6F9; overflow: hidden; display: flex; flex-direction: column; }
.lc-phs::before { content: ""; flex: none; width: 62px; height: 15px; border-radius: 0 0 11px 11px; background: #1a1020; margin: 0 auto 3px; }
.lc-phs > .lc-view { flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: 5px 10px 10px; display: flex; flex-direction: column; gap: 8px; }
.lc-ctl { display: flex; flex-direction: column; gap: 6px; flex: none; } .lc-ctl .pw-foot { flex-wrap: wrap; } .lphone .lc-ctl p.lp-note { margin: 0 4px; font-size: 13.5px; }
.lc-hd { display: none; }
/* side by side */
.lc-make.both { grid-template: "tabs side" auto "code side" minmax(0, 1fr) "bar side" auto / minmax(0, 1fr) clamp(256px, 34%, 348px); column-gap: 14px; }
.lc-make.both > .lc-side { flex-direction: column; gap: 8px; } .lc-make.both .lc-ph { flex: 1 1 auto; min-height: 0; max-height: 640px; }
.lc-make.both > .lc-code > * { width: 100%; max-width: 700px; box-sizing: border-box; align-self: center; }
.lc-make.both.look .lc-ph { box-shadow: inset 0 0 0 2px #6d5872, 0 0 0 4px color-mix(in srgb, var(--pc) 55%, transparent), 0 10px 26px rgba(20, 8, 26, .28); }
/* one above the other: small and live */
.lc-make.mini { grid-template: "tabs" auto "side" auto "code" minmax(0, 1fr) "bar" auto / minmax(0, 1fr); }
.lc-make.mini > .lc-side { gap: 12px; align-items: center; padding: 0 4px; }
.lc-make.mini .lc-crop { position: relative; flex: none; width: 124px; height: 142px; overflow: hidden; border-radius: 15px 15px 6px 6px; }
.lc-make.mini .lc-ph { width: 310px; height: 520px; transform: scale(.4); transform-origin: 0 0; box-shadow: inset 0 0 0 2px #6d5872; }
.lphone .btn.lc-grow { position: absolute; inset: 0; width: 100%; height: 100%; min-height: 0; padding: 0; background: none; box-shadow: none; border-radius: 15px 15px 6px 6px; }
.lphone .btn.lc-grow.focus { transform: none; box-shadow: inset 0 0 0 4px var(--pc); }
.lc-grow > i { position: absolute; right: 5px; bottom: 6px; width: 30px; height: 30px; border-radius: 50%; background: var(--pc); display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 5px rgba(0, 0, 0, .3); } .lc-grow > i svg { width: 17px; height: 17px; }
.lc-make.mini .lc-hd { display: flex; flex-direction: column; gap: 7px; flex: 1; min-width: 0; }
.lc-hd b { font-size: 18px; line-height: 1.15; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; } .lc-hd small { font-size: 13px; font-weight: 700; } .lc-hd small.ok { color: #1E8E4E; } .lc-hd small.no { color: #C62828; }
.lc-make.mini .lc-ctl { display: none; }
.lc-tall .lc-make.mini .lc-crop { height: 176px; }
.lc-short .lc-make.mini .lc-crop { width: 84px; height: 84px; } .lc-short .lc-make.mini .lc-ph { transform: scale(.272); } .lc-short .lc-make.mini .lc-hd .btn { display: none; } .lc-short .lc-grow > i { width: 25px; height: 25px; right: 3px; bottom: 3px; } .lc-short .lc-grow > i svg { width: 14px; height: 14px; }
/* the app alone, in a phone as big as the page */
.lc-make.big { grid-template: "tabs" auto "side" minmax(0, 1fr) "bar" auto / minmax(0, 1fr); } .lc-make.big > .lc-code { display: none; }
.lc-make.big > .lc-side { flex-direction: column; align-items: center; gap: 8px; } .lc-make.big .lc-crop { flex: 1; min-height: 0; width: min(100%, 372px); display: flex; } .lc-make.big .lc-ph { flex: 1; min-width: 0; } .lc-make.big .lc-ctl { width: min(100%, 372px); }
.lc-make.both .lc-crop { flex: 1 1 auto; min-height: 0; display: flex; } .lc-make.both .lc-ph { width: 100%; } .lc-make.both .lc-grow, .lc-make.big .lc-grow { display: none; }
.lc-make.one > .pw-tabs { display: none; } .pa.lc-make.as-on.as-fill .lc-code [data-do="save"] { bottom: 0; }
@media (max-height: 520px) { .pa.lc-make { padding: 5px 8px 6px; gap: 5px; } .lc-ph { border-radius: 24px; padding: 6px; } .lc-phs { border-radius: 19px; } .lc-phs::before { height: 9px; } .lc-make.both .lc-ctl .lp-note { display: none; } .lc-ctl { gap: 4px; } .lphone .lc-ctl .btn.pa-btn.b-small { min-height: 34px; padding: 3px 6px; font-size: 13px; } }
body.tv .lc-make.both { grid-template-columns: minmax(0, 1fr) 460px; } body.tv .lc-make.both > .lc-code > * { max-width: 1000px; } body.tv .lc-make.both .lc-ph { max-height: 900px; } body.tv .lphone .lc-ctl p.lp-note { font-size: 17px; }
`);

const GROW = `<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></i>`;
/** How the two parts stand: desk = { both } (the box), tab = where she is ("try" = the app). */
export const shape = (desk, tab) => (desk.both ? "both" + (tab === "try" ? " look" : "") : tab === "try" ? "big" : "mini");
/** o: { code, stage (html inside the phone's screen, or null = the running app's #pwStage), ctl, tail (the tabs, the lesson's bar), name, ok, say } */
export function split(o) {
    const st = o.stage == null ? `<div class="pw-stage" id="pwStage"></div>` : o.stage;
    return `<div class="lc-code">${o.code}</div><div class="lc-side"><div class="lc-crop"><div class="lc-ph"${o.mini ? " inert" : ""}><div class="lc-phs"><div class="lc-view">${st}</div></div></div>` +
        `<button class="btn lc-grow" data-tab="try" aria-label="See the app big">${GROW}</button></div><div class="lc-hd"><b>${o.name}</b><small class="${o.ok ? "ok" : "no"}">${o.say}</small>${o.hd || ""}</div><div class="lc-ctl">${o.ctl}</div></div>` + o.tail;
}
