// features/jerusalem/data.js — the switches and numbers of Jerusalem's own pieces that need one (ci/kotel).
// Pure data: nothing here touches the page except the guarded `location` read below.

/** THE SWITCH for 🕊️ a note in the Wall (roadmap 83, kotel.js) — `?kotelNote=0` turns it off for a page; a test page
 *  only with `&enable=…kotelNote…`. Off: the Kotel plaza is as it was — quiet, no ✋ at all. */
export const SWITCH = { kotelNote: true };
{
    const Q = typeof location !== "undefined" ? location.search : "";
    const QS = new URLSearchParams(Q).get("kotelNote");
    if (QS === "1" || QS === "on") SWITCH.kotelNote = true;
    if (QS === "0" || QS === "off") SWITCH.kotelNote = false;
    if (/[?&]test\b/.test(Q) && QS == null) SWITCH.kotelNote = /[?&]enable=[^&]*\bkotelNote\b/.test(Q);
}

/** 🕊️ A NOTE IN THE WALL — quiet, plain, no reward of any kind (nothing holy is a prop, a gag or a reward).
 *  Positions are the town's LOCAL metres (oldcity.js › OC: the plaza |x| < 38, the Wall's face at z ≈ 399.9, the
 *  mechitza at x = −8 — the women's side is −x of it). */
export const KOTEL = {
    max: 200,                                   // characters (the relay keeps the same)
    stand: { x: -22.5, z: 386.2 },              // the little table with slips + pencils, just inside the women's section
    side: { x0: -37.2, x1: -9.2 },              // where she stands at the Wall (her side of the mechitza)
    wallZ: 398.75,                              // where she stands to reach the stones
    face: 399.88,                               // the stones' face (her slip sits just proud of it)
    crackY: [1.4, 2.8],                         // the joints she can reach (the tops of the two lowest courses)
    paperGap: 60,                               // s: after a note, the stand has no paper for a moment (the relay's own gap)
    moment: 5,                                  // s standing at the Wall after she places a note (or when she just stands)
    back: { steps: 1.6, secs: 2.4 },            // walking away backwards a few steps, as people do
    keep: 120,                                  // her slips drawn in the cracks (the oldest beyond that rest unseen)
    // the words — plain, no jokes here
    standLabel: "📝 Write a note",
    wallLabel: "Place your note in the Wall",
    momentLabel: "Stand a moment",
    card: { title: "A note for the Wall", sub: "Then fold it, and place it in the Wall.", hint: "Write here…",
        fold: "Fold it", blank: "Take a blank slip", no: "Not now" },
};
