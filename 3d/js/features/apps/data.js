// features/apps/data.js — 📲 the switches and numbers of the Apps folder (roadmap 63, ci/appstore-ugc). No imports.
//
// THE SWITCH: ON for players since 2026-12-08 (stages 1 + 2 landed off, were tested, then this). `?apps=0` turns it off for a
// page, `?apps=1` on. A NEW stage lands behind its own line here, off, until it is looked at.
//   on      the whole feature (the Apps icon, the apps, later the Workshop and the Grove)
//   native  the iPhone app too — the owner's call, from the start (plan §13, 2026-12-07). It is the BRAKE: if Apple ever
//           objects, this one line (over the air) takes Apps off the iPhone app without touching the website.
//   grove   other players' apps + sending hers in (stage 3). ON here; what decides is the relay (server/world.mjs › WORLD.apps, appsIos,
//           appsPub, all 0 until the coordinator turns them on): without its yes nothing of the Grove shows anywhere.
export const SWITCH = { on: true, native: true, grove: true };
/** ✍️ "Describe it" (stage 4, describe.js): she says what app she wants, the relay has it written. on: the game's own switch (the relay has
 *  its own, world.mjs › WORLD.appsAi: with that off nothing of this shows). web: Google's ads for browser games (webads.js) — off until the
 *  owner has an approved AdSense account; client: its public id ("ca-pub-…"). Nothing is ever loaded from an ad server while it is off. */
export const DESCRIBE = { on: true, web: { on: false, client: "" } };
export const ID = "apps";

/** How many apps a Kumquat keeps, by its tier (features/phonestore › PHONES): Mini 0 (no Apps at all) · 7 · 7 Pro · Ultra. */
export const SLOTS = [0, 4, 10, 20];
/** How many apps OF HER OWN (the Workshop's drafts) a Kumquat keeps, by its tier. They use none of the places above. */
export const DRAFTS = [0, 3, 6, 12];
/** …and how many a computer keeps, whichever phone she has (roadmap 93: every player has a laptop, and nobody ends up with less room than before). */
export const DESK_DRAFTS = 12;
/** Who made the apps that ship with the phone (the Grove's players come later). */
export const KUMQUAT = "Kumquat";

export const TUNE = {
    tickMs: 100,          // how often an open app's timers run
    maxDt: 0.5,           // a timer never gets more than this at once (a tab that slept)
    inputWait: 350,       // ms after she leaves a text box before the screen redraws (her tap on a button comes first)
    dataKey: "lulu3dApps",// localStorage: what apps remember (NOT in the game save: an app can never bloat or break it)
    dataApps: 40,         // apps that may keep something
    draftKey: "lulu3dAppDrafts",   // localStorage: the apps she is making (text; beside the save, like the above)
    gotKey: "lulu3dAppsGot",       // localStorage: the text of the Grove's apps on this phone (a new phone fetches them again by itself)
    groveCheckMs: 3600000, groveListMs: 600000,          // ask the relay about her apps this often at most · how long a list of the Grove is good for
    draftsKept: 48,       // drafts read back at most (twice what the biggest computer keeps)
};

/** The words a `text` / `button` may be styled with (anything else is ignored). */
export const TEXT_STYLES = ["dim", "big", "huge", "good", "bad", "warn", "center", "right", "bold"];
export const BUTTON_STYLES = ["primary", "danger", "quiet", "small"];
/** The colours an app's icon tile may have when it gives none (by the app id, so it never changes). */
export const TILE_COLOURS = ["#F26B5B", "#F2994A", "#E8B93C", "#58B368", "#2FA6A0", "#4A90D9", "#7A6FD6", "#C264B8", "#8D6E63", "#5C6B7A"];
