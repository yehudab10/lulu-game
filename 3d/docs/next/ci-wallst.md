# ci/wallst — hand-over (roadmap 74 B + 77 B, Gelt Street)

**State (2026-12-21):** on main — `features/wallst/` (`ctx.wallst`). FEATURES entry `wallst`, ARCHITECTURE › Gelt Street.
- Landing 1: six rooms (exchange, broker, fund + fundFloor, regulator, bank) on the interiors engine; hooks
  (`room`, `spots`, `board`, `bell`, `addDesk`, `addRoomHook`, `gate`, `addStand`); test `wallst`.
- Landing 2: the street on ci/tunnel's lots (`street.js` builds, `outside.js` wires): buildings, the Stubborn Goat, kerb
  carts (sinks), doors (7–21, shut on Shabbos), 48 walkers by the hour (pure on the shared clock); test `wallststreet`
  (runs on main now that ci/tunnel's ground is there; Manhattan itself is OFF until the coordinator says on).
- Landing 3: the exchange's look (pale stone + brass, skylight, posts with glowing numbered screens, the big board on
  brass legs in view from the door; a no-lean check) + 📞 Shtick & Sons (`boiler.js`, key `boiler`) for ci/finance.
- After landing 3: the exchange's steps descend to the sidewalk (they were inverted), the door spot 2.4 m out;
  walkers spread across the sidewalk.

**Owed / next (the coordinator's list, in order):**
1. Send the coordinator the new pictures (`3d/docs/qa/wallst-exchange-*`, `wallst-boiler-*`, `wallst-street-*`).
2. Look pass with ci/tunnel part 2 (session_01U7J5Hgpq3M8DU9aDhU6YTJ): ITS "COMING SOON — probably a bank" hoarding
   still stands on lots wallst has claimed (exchange at least) — it should hide on claimed lots; a single-file queue of
   people with a dog on Broke St's sidewalk (likely its town crowd). My note sentence was sent to it.
3. The culture (roadmap 77 B, owner): the steakhouse (a coin sink; a table "always full" unless she is somebody —
   ctx.power / react), the after-work bar (the bar kit; ctx.buzz drinks), a watch-shop window, town cars idling at the
   kerb, a tabloid stand, the shoe-shine man's rumour (through ctx.stocks.know() if ci/stocks agrees, else colour),
   people who TALK like it (bragging, panic at 4:55, the guy who lost it all on a bench). Parody of the culture only —
   nothing sexual, no real people / film characters / lines. Rule 14: no hard limits (a cart sells out, the shine man
   goes home at six — limits she can see); no ctx.adult gating.
4. Seams for ci/highlife (roadmap 77 C): a marked penthouse door / helipad lot, nothing built.

**Pitfalls:** the interiors camera looks down — put what must read from the door LOW (≤ ~3.5 m); people at the frame's
edge look tilted (perspective), the test measures the real tilt; `def.cam` is mostly ignored (orbit rig). Street signs:
`fsign` UV order matters (mirrored once). Budgets: exchange ≈ 95 k / ≤ 110 k, small rooms ≈ 40 k / ≤ 60 k, boiler
≈ 60 k / ≤ 65 k. ci/finance has a "Hershel Pickleman" — the floor guard is Zalman.
