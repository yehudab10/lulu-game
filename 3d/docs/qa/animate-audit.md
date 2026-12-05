# Animation audit (ci/animate, 2026-11-29) — what moves today

ANIM = moves over time · POP = changes instantly · NONE = nothing visual. Paths under `3d/js/`. Read-only sweep of the
code + a phone-viewport look at getting in / out of the car. Step 2 of `ci/animate` (props) works down this list.

**Shared with other players today:** on foot only an anim code (walk/roll/slide/vault/flat/dance/wave/busy/sit/talk/air —
`foot/index.js` › anim code, `party/remote.js`); inside rooms position + pose bits + emotes (`together/rooms.js`). NOT
shared: `person.act()` gestures, held props, door / prop motion. Quirk: any `foot.script` phase sends code 8 (sit) — friends
see her SIT at a doorstep / a counter.

## Lulu's own actions
| what | where | today |
|---|---|---|
| walk-in doors / ✋ ENTER / leaving a room | foot/index.js ~1636, 1912; interiors/engine.js 165, 541; core/transition.js | POP — the door never moves; a dissolve |
| knock | homes/index.js 389 (pose 268) | ANIM-lite — her wave stands in for a knock |
| ring the bell (cover a friend) | homes/index.js 313 | NONE (tone + toast) |
| try the door / sneak in a window / climb out | homes/index.js 328–524 | POP (cut) |
| pick up a house item | homes/house.js 539 | POP (appears in hand) |
| use / eat a house item | houseitems/act.js | ANIM (`ci/itemfx` gestures) |
| eat the cholent | homes/house.js 688 | POP (no eat gesture) |
| pay in a room / at a counter / a storefront snack | interiors/engine.js 490; shops/counter.js 202; shops/rooms.js 37 | NONE (card + coins) |
| buy clothes / fitting room | clothes/shop.js, stage.js | ANIM |
| gas (Yanky's, rest areas, drive-up) | world/places.js 229; exits/life.js 348; fuel/index.js 108 | NONE for the pump |
| EV charging | fuel/charge.js 54 | NONE (charger static) |
| car wash | carcare/index.js 303 | POP (dirt gone at once) + foam |
| DIY dents | carcare/dents.js | NONE / POP |
| hotwire | foot/index.js 1968–1980 | NONE (a DOM slider) |
| impound gate / break-in | impound/index.js 172, 190; places/index.js 127 | POP (car teleports, the gate never opens) |
| get IN a car | foot/index.js 419 | ANIM hop — **no car door** (closed cars: through the bodywork) |
| straight in (test drives, dealers, rides, party…) | foot/index.js 2326 | POP |
| get OUT | foot/index.js 249, 966 | ANIM hop, no door |
| carjack | streets/jack.js 114 | ANIM (the only car-door hinge: a fake slab) |
| heist: into the bank / out | heist/job.js 137 | POP |
| bank lollipop · shul candy man · bar / beach / precinct drinks | heist/bank.js 66; shul/room.js 442; interiors/* | POP (prop appears) |
| phone | phone/* | NONE (she holds no phone) |
| mailbox ticket · Doc-in-a-Box vending | cameras/index.js 360; places/roadrooms.js 169 | NONE |
| bowling | lanes/room.js 223 | ANIM ball + pins; Lulu slides, no arm swing |
| player shop boxes / shelving · delivery bags | playershops/index.js 334; homes/jobs.js 42 | NONE / POP |

## Other people
| what | where | today |
|---|---|---|
| makolet keeper | shops/counter.js 110 | POP (static) |
| resident answering the door | homes/index.js 280 | POP in the doorway (door shut), then talks |
| pull-over cop / ticket | law/bust.js 124–151 | walks + talks; the ticket NONE |
| arrest | law/arrest.js 143–211 | POP out of the car, POP cuffs, perp walk, POP into the cruiser |
| repair crews | repairs/index.js 212–252 | ANIM, crew POP at the van door, the fix POP at the end |
| toll arm replaced | roadevents/toll.js 191 | POP |
| bus stop riders | rides/bus.js 129 | walk, then POP at the door |
| candy man | shul/room.js 67 | NONE (sits) |

## Props
| what | where | today |
|---|---|---|
| town building / house / shop doors | homes/house.js 205 etc. | NONE (never open) |
| impound gate · gas pumps · EV chargers · parking meters · tills | places/index.js 127; world_gas; fuel/charge.js 100; parking/lot.js 26 | NONE |
| toll barrier (paying) | roadevents/toll.js 107 | POP / NONE (smash = ANIM) |
| storefront open / closed | storefronts/index.js 139 | POP (sign swap) |
| mailboxes, bins, hydrants | streets/props.js | ANIM only when smashed |
| already animated | bank vault, police cell, bowling, train arms, Shabbos gates, turntables, Paint & Pray doors, airport slides | ANIM |

## Vehicles
| what | where | today |
|---|---|---|
| car doors · trunk | — | NONE |
| wipers | atmos/weather.js 139 | screen overlay only, none on the car |
| indicators | — | NONE |
| brake lights | car.js 309 | POP (instant) |
| suspension dip when someone gets in | — | NONE (accel / bump sway is ANIM) |

## World
| what | where | today |
|---|---|---|
| flags, awnings, laundry, hanging signs | e.g. yeshiva/models.js 108 | NONE (static) |
| trees / bushes · gusts · smoke / steam · puddles · birds · windows at dusk | gfx.js 21; life/* | ANIM |

## Helpers that exist
No central tween module: easing copied in ~9 features (fullest: `streets/common.js` 29). Small prop helpers: `clothes/stage.js`
setCurtain, `decor/props.js` animate, `garage/decor.js` animateDecor, `town/parked.js` easeParked. Sequencing: interiors room
runtime, `ctx.foot.script`, `law/scene.js` runFlow, the repairs timeline. Ticks: hooks `update` (driving), `hud`, `tick`
(every frame), `prerender`; `addActor`. Gotcha: `chunk.onAnimate` is a no-op inside towns (town/index.js 168).

## The animated Lulu roll-out — what's left as today's Lulu (follow-ups)
The skinned Lulu (`features/lulu`) is the default on foot, in rooms and in cutscenes. Cases that still show today's
stiff Lulu, on purpose:
- **In the car** — the driver figure stays today's Lulu (accepted for the roll-out). `banter/rig.js` animates it, and the
  jumpsuit, photo poses, holiday hats and shirt recolour all lean on its parts. Follow-up: a seated skinned driver with the
  same part names (`Driver`, `Hair_*`), then move banter's rig onto bones.
- **A hairstyle with no skinned model** — only the sheitel, BIG & BOUNCY and THE 'AVIGAIL' have one; any later style falls
  back until `3d/blender/assets_lulu.py` builds it.
- **The first spawn while a model downloads** (e.g. a friend shows up with a style not loaded yet) — the next spawn is skinned.
- **Over the graphics level's budget** — her own Lulu is always skinned; then whoever comes first, up to LOW 7 · MEDIUM 7 ·
  HIGH 64 at once. Past that a figure is today's Lulu (never fewer frames). Other players are only drawn for the nearest 6
  (multiplayer's rule), so on every level every player on screen is animated (LOW + MEDIUM 7 = her + 6, measured). Skinned figures far away update less often (every 2nd frame from
  18 m, every 4th from 40 m, not at all off screen) and drop their shadow past 30 m.
- **`?look=0`** — the kill switch: today's Lulu and today's car everywhere.
- **The 74 townspeople** — still today's figures; the next step is the generator change in `lib_people.py` for near people.

## Still static after ci/roomuse + ci/useit (re-checked 2026-11-30) — the prop batches' work list
Indoor usables (fridge, oven, drawers, blinds, lamps…: `usables/index.js` + `homes/usables-house.js`), safe doors, the
player-shop shutter / oven / till, swings, the see-saw, Dina's bike, the stone skip and the hoop now animate. What still
pops or stands still (file:line where it happens → the small fix, ≤ 0.5 s, `ctx.anim`):

| batch | thing | where | fix |
|---|---|---|---|
| 1 doors | building / shop doors on ENTER (and the locked rattle) | foot/index.js 1923–1950, 1662 | `ctx.anim.hinge` ~1.6 rad 0.35 s · `shake` when locked |
| 1 doors | a house's front door (answer, ring, try, sneak in / out) | homes/index.js ~280–331 | hinge open 0.4 s, closed after |
| 1 doors | car door on get in / out | foot/index.js 424–452, ~249 / 966 | a door slab out ~1.1 rad + back, 0.3 s each |
| 1 doors | the bus door (riders blink in / out) | useit/busstop.js 128 / 140, rides/bus.js 131 | slide / fold 0.3 s |
| 2 barriers | the impound gate (the car just appears at the kerb) | impound/index.js 172–186 | gate swings / slides 0.5 s first |
| 2 barriers | toll arms (paid lanes never move; the repair crew's arm pops in) | roadevents/toll.js 107, 197–199 | lift 0 → −1.35 rad 0.4 s; lower on repair |
| 2 barriers | the home garage door (MY CARS) | shops/home.js 18–29, world/home.js | roll up (scale.y) 0.5 s |
| 3 street | mailbox flap · newsbox lid · trash can · payphone | useit/street.js 44–66 | hinge / pulse / shake |
| 3 street | parking meter head grey → green | useit/meters.js 69, 93–95 | pulse + colour ease 0.3 s |
| 3 street | ATM screen pops on · fountain stream toggles | useit/town.js 42–61 · useit/fountain.js 70 | fade · scale.y 0 → 1 0.2 s |
| 3 street | flags, awnings, laundry | (none move) | a sin sway, instanced where many |
| 3 street | the storefront OPEN / CLOSED card (a UV swap) | storefronts/index.js 199–215 | a 0.25 s flip |
| 4 car | fuel pump / EV charger (static) | fuel/index.js 108, fuel/charge.js 100–114 | pulse on start + a lamp pulse while filling |
| 4 car | brake lights pop · no indicators · the car wash's dirt goes at once | car.js 310, party/remote.js 321 · carcare/index.js 303 | emissive ease 0.1 s · dirt fades 0.5 s |
| 4 car | suspension dip on get in · the trunk (none) | — | a 0.2 s dip · later |
| 5 rooms | sitting snaps onto the seat | usables/index.js 165–175 | a 0.25 s lerp (ci/roomuse's file — offer it to them) |

Lower priority / unsure: the binoculars' scope, the hotwire (a DOM slider), carcare's DIY dents (check `carcare/look.js`),
public-room coolers (motion: null).

### Done (ci/animate, 2026-11-30 — `features/props`, `ctx.anim`; test `props` + checks in `impound`)
- toll arms: an open lane's lifts as she drives up + comes down behind her; the repair crew's new arm swings down (toll.js)
- the impound gate rolls open for a PAID release + shuts behind her (breakin.js › rollGate; the break-in already slid it)
- the parking meter's head pops as the coin drops, grey → green eased (`ctx.anim.pulseAt` — one instance of an InstancedMesh)
- the mailbox / newsbox / bin / payphone wobble when used (`ctx.streets.jiggle` — streets' own prop matrix, exactly back)
- the fountain's water arcs out of the spout + falls back (it blinked)
- city hall's two flags are cloth and wave (`props/flags.js`; the hall model no longer bakes the boxes)
- the storefront OPEN / CLOSED card flips round when the hour turns (near ones; far = the plain swap)
- the kerb EV charger's lamp breathes while she charges; brake lights ease (~0.1 s, hers + friends'); the car wash
  fades the grime off under the foam (~1 s)
- building doors: `ctx.anim.door` (a wall overlay) was tried + switched off (facades differ too much) — the real doors are
  the DOORS agent's (ci/realdoors: the town kit keeps door panels as their own instanced meshes)

- the car's springs take her weight as she hops in (`ctx.car.settle`, car.js); the ATM screen switches on like an old CRT

### Still to do (each needs a MODEL part first — no separate object to move today)
car doors on get in / out (her convertible has no door part: she hops over the side — `assets_lulu.py` would need a
`Door_L` in all four builds), the bus door (rides' bus: one baked "doors" box), the home garage door (DONE by ci/realdoors: it rolls up
as she comes onto the driveway — `town/doors.js` › `cutPieces` cuts a baked part out at runtime), gas pumps (no nozzle / hose), house front doors (ci/realdoors). Smaller: the binoculars, indicators, the room
seat lerp (ci/roomuse's file — offered).
