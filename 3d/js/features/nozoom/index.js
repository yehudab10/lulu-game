// 📱 No system gestures (owner, 2026-11-29: "make sure on the iOS app that when holding down somewhere it doesn't
// bring up any zoom feature"). The game is held with thumbs pressed down for long stretches, so nothing in it may
// start iOS's (or Android's) own gestures. The CSS half is in style3d.css (no selection / callout / drag anywhere but
// a real text field; every text field ≥ 16 px so iOS never zooms into it); this is the event half:
//   • the long-press context menu (and Chrome's "save image" / link sheets) — never, except in a text field;
//   • a selection starting (the magnifier loupe follows a selection) — never, except in a text field;
//   • Safari's pinch "gesture" events + a two-finger scale on touchmove — the page never zooms;
//   • a double tap — never zooms (touch-action: none on the page does it too; this covers older iOS).
// Works the same on the web and in the iOS app; nothing to switch on. Test: scripts/tests3d/nozoom.js.
const TEXT = el => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
const stop = e => { if (!TEXT(e.target)) e.preventDefault(); };

if (typeof document !== "undefined") {
    document.addEventListener("contextmenu", stop, { capture: true });
    document.addEventListener("selectstart", stop, { capture: true });
    document.addEventListener("dragstart", stop, { capture: true });
    document.addEventListener("dblclick", stop, { capture: true });
    for (const g of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(g, e => e.preventDefault(), { capture: true, passive: false });
    // (old iOS: a two-finger pinch shows as a touchmove with a scale ≠ 1 — only that one is stopped, never a thumb's drag)
    document.addEventListener("touchmove", e => { if (e.scale != null && e.scale !== 1) e.preventDefault(); }, { capture: true, passive: false });
}
