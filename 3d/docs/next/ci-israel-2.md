# ci/jerusalem — Israel stage 2: Jerusalem (roadmap 49)

## Plan (≤ 15 lines)
- DATA (`town/towns/jerusalem.js` + `-lines.js`, `region: "il"`, not on the highway ROUTE): a small grid — Yaffo St (x 0) is the
  spine west → east (local +z), Agrippas / HaNevi'im beside it, Kiach · Machane Yehuda (the shuk's lane) · Strauss · Ben Yehuda ·
  Shivtei Israel across. No cars at all (`traffic: {}`, no parking lanes, no stop signs).
- SKIN (engine reads data, no fork): `paving: "stone"`, `lines: false` streets, `noStops`, `faceKinds` (stone apartment blocks +
  stores), `tintsFor`, `stone` → facade.js limestone courses, `blade` Hebrew + English street plaques, solar heaters on the
  skyline, `crowd` mix, `spots` for people. Hebrew draws right-to-left (kit.js drawLines sets `direction`).
- LIGHT RAIL: rail.js `level: "street"` (rails in the paving, island platforms, a code-built two-car tram, paired timetables).
  `useit/station.js` reads `def.rail.ride` + each stop's own board / bench; ✋ RIDE names the next stop.
- CODE-BUILT (`features/jerusalem/`, merged via geo.js): Ben Yehuda's street furniture, the shuk, the Old City + far landmarks.
- A town abroad (`region` ≠ "us") keeps its own signs: no storefront states / leases there (town/build.js skips T.fronts/T.stores).

## What was added for the debug entry (stage 1 replaces it)
- `?abroad=il&town=jerusalem`: on `run:start` + 1.6 s of play, `features/jerusalem/index.js › goDebug()` loads the town, enters
  it at the west end of Yaffo St and starts her on foot; her car is parked far out of sight (stage 1 owns "her cars stay in
  America"). `clock.js › regionNow()` = `ctx.region` once stage 1 sets it, else the query. Nothing else reads the query.
- For stage 1: `ctx.il` = { regionNow, ilDate, ilDay, ilHour, shabbosIL, shukState, IL } — Israel's clock is the game's + 7 h.
- foot gained `ctx.foot.addQuiet(fn(pos))` (no ✋ in a place, `F.hush` = a calmer wider camera) — used for the Kotel plaza.

## Every Hebrew string
- Signs: ברוכים הבאים לירושלים · עיריית ירושלים · stores: פלאפל, קפה, ספרים, מאפייה, שווארמה, פיצה, אופטיקה, סלולר, גלידה,
  נעליים, יודאיקה, מכולת, מזכרות, ממתקים, בגדים
- Street plaques: רחוב יפו · רחוב אגריפס · רחוב הנביאים · רחוב כיאח · רחוב מחנה יהודה · רחוב שטראוס · רחוב בן יהודה ·
  רחוב שבטי ישראל · רחוב דוד
- Tram stops: מחנה יהודה · הדוידקה · כיכר ציון · העירייה · שער יפו
- The shuk: שוק מחנה יהודה · פירות וירקות · תבלינים · חלבה · רוגלך · מיץ רימונים · פיצוחים · גבינות · שבת שלום

## Left
- No What's New note: the town isn't reachable in normal play until stage 1's flight.
- The Old City is a short, flat walk (steps are drawn, not climbed); the Muslim / Christian quarters and other faiths' holy
  places are not built as places (only the Tower of David's silhouette by the gate).
- CC0 model packs + three-mesh-bvh were not used: code-built merged pieces + circle colliders were cheaper here.
