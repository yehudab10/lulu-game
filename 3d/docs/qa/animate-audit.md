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
