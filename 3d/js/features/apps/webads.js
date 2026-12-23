// features/apps/webads.js — ✍️ an ad for more builds ON THE WEBSITE (roadmap 63 stage 4, ci/appdescribe): Google's ads for browser games, the
// "Ad Placement API". OFF (data.js › DESCRIBE.web) until the owner has an approved AdSense account and Google said yes to H5 Games Ads
// (store/OWNER_TODO.md). While it is off this file does nothing and the page never talks to an ad server.
//
// NOTHING LOADS UNTIL SHE TAPS: the script is fetched the first time she presses "Watch an ad", never at the game's start. An ad blocker, no
// ad, no connection: "none", and that's all; nobody is asked to turn anything off.
import { DESCRIBE } from "./data.js";
import { ctx } from "../../core/ctx.js";

const SRC = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
let ready = null;
export const on = () => !!(DESCRIBE.web.on && /^ca-pub-\d{10,20}$/.test(DESCRIBE.web.client) && !(ctx.native && ctx.native.active));
function load() {
    return ready || (ready = new Promise((yes, no) => {
        const el = document.createElement("script"), late = setTimeout(() => no(new Error("late")), 9000);
        window.adsbygoogle = window.adsbygoogle || []; window.adBreak = window.adConfig = o => { window.adsbygoogle.push(o); };
        el.async = true; el.crossOrigin = "anonymous"; el.src = SRC + "?client=" + DESCRIBE.web.client;
        el.onload = () => { clearTimeout(late); window.adConfig({ preloadAdBreaks: "auto", sound: "on", onReady: () => yes() }); setTimeout(() => yes(), 2500); }; el.onerror = () => { clearTimeout(late); no(new Error("blocked")); };
        document.head.appendChild(el);
    }).catch(e => { ready = null; throw e; }));
}
/** She tapped the row. → "watched" | "early" | "none" */
export async function watch() {
    if (!on()) return "none";
    try { await load(); } catch (e) { return "none"; }
    return new Promise(done => {
        let how = "none", over = false; const end = () => { if (over) return; over = true; clearTimeout(t); ctx.hold = null; done(how); }, t = setTimeout(end, 120000);
        window.adBreak({ type: "reward", name: "more-builds", beforeAd: () => { ctx.hold = "webad"; }, afterAd: () => { ctx.hold = null; },
            beforeReward: show => show(), adViewed: () => { how = "watched"; }, adDismissed: () => { how = "early"; }, adBreakDone: end });
    });
}
