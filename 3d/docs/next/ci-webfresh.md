# ci/webfresh — a fresh tab on ▶ PLAY

Left:
1. Wait for local set (core,platform,ux,native,webfresh,playgate,onegame,install,play) + CI run 47453365855 (full affected list).
2. Land on main (guard, build --check, copy-web, sw-version first).
3. Live check on lulu.boats: stale tab → ▶ PLAY → reload + into the game.
4. Message the coordinator.

Built: `3d/js/features/fresh/index.js` (wraps ctx.playGate), test `scripts/tests3d/webfresh.js` (green locally, 23 checks).
No start file touched. Marker = Last-Modified of 3d/index.html (Pages deploy stamp; ≥ 45 s newer counts — servers skew ~20 s).
