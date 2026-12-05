# ci/uisound — the interface's sound language

Owner's bar (golden rule 12 c): "Sound on every action." Before this branch the redrawn UI was mostly silent, and what
did sound was two bare square-wave blips (`sfxMove` 440 Hz / `sfxSelect` 660 Hz) shared by ~100 call sites.
The set lives in `3d/js/core/uisfx.js` (ARCHITECTURE › Audio › The interface's sounds).

## 1. Audit (before → after)

| interaction | before | right? | now |
|---|---|---|---|
| menu focus move | square blip 440 Hz | harsh, same note every time, unlimited | `move` — mallet, walks up the pentatonic on quick moves, 38 ms gap |
| menu select | square blip 660 Hz | harsh | `pick` — two-note mallet E5→A5 |
| menu back (○ / Esc) | the move blip | no difference from moving | `back` — A5→E5, softer |
| title ▶ PLAY | the select blip | no sense of starting | `start` — a whoosh + C–G–C–E bells |
| pause open / close | silent | ✗ | `open` / `close` (screens.js pause / resume) |
| phone open / close | select blip / silent | ✗ | `open` / `close` (phone/ui.js), app back = `back` |
| phone app open | select blip | ok-ish | `pick` (through sfxSelect) |
| a message arriving | silent | ✗ | `msg` — two bells (event `phone:text`, not the quiet ones) |
| checklist tick (Ima's list) | `sfxCoin(5)` | ok — kept | (unchanged) |
| choice box appears / move / pick | silent / move blip / select blip | appear ✗ | `toast` on appear, `move`, `pick` |
| dialogue line advance | select blip | too loud for every line | `next` — one soft G5 tick; no per-speaker voice blip (it gets tiring in long scenes) |
| toast / reward card | silent | ✗ | `toast` for priority ≥ 2 (not money: the wallet speaks); flavour toasts silent |
| coin gain | silent in the HUD (gameplay pickups have `sfxCoin`) | count-up silent | `tick`s while it counts (≥ 10), `coin` at the end, `chaching` from 100; skipped after a fresh `sfxCoin` |
| coin spend / can't afford | silent | ✗ | `spend` (any drop) / `nope` (garage/buy.js `pay` refused) |
| heart lost / gained | silent (the crash sound covers the hit) | the break wasn't heard | `hurt` (a crack + falling notes) / `heal` (rising bells) |
| road sign slides in / door plaque | silent | ✗ | `sign` (a swish + low G) / `plaque` (two wood knocks + a bell) |
| car door open / shut / hop over | `sfxCarDoor` latch + thunk; hop = `sfxJump` | ✓ good — kept | (unchanged) |
| room door in / out | silent | ✗ | `doorIn` / `doorOut` (latch + thump + air), interiors state enter / exit |
| pick up / use an item | silent / per-feature | pickup ✗ | `pickup` (event `houseitems:add`) |
| ✋ prompt appearing | silent | ✗ | `prompt` — the quietest sound (−30 dBFS), ≤ 1 per 1.5 s |
| map ping / photo shutter | silent / play's own `sfx.shutter` | ping ✗ / shutter ✓ | `ping` (event `pins:ping`) / kept (`shutter` exists in the set for others) |

## 2. The set, measured

Rendered offline (OfflineAudioContext 48 kHz, through UI bus 1.8 → sfx bus 0.8 → master 0.9, no wander) by
`node scripts/uisfx-table.js` (needs playwright: `NODE_PATH=/opt/node-tools/node_modules`). Pitch = autocorrelation of the
loudest 40 ms (quantised to the sample lag, so 659 Hz reads 667). Edges = |first sample| / |last sample|.
Spec: peak ≤ −6 dBFS, |DC| < 1e-3, edges < 1e-4, length 25–260 ms (jingles — reward, start, chaching, doors, plaque, msg,
ping — ≤ 420 ms).

| sound | pitch (Hz · note) | audible length | peak dBFS | DC | edges | ok |
|---|---|---|---|---|---|---|
| move | 667 · E5 | 86 ms | -22.1 | 2.5e-6 | 0e+0 / 0e+0 | ✓ |
| pick | 906 · A5 | 174 ms | -19.2 | 8.0e-6 | 0e+0 / 0e+0 | ✓ |
| back | 667 · E5 | 151 ms | -22.2 | 4.7e-6 | 0e+0 / 0e+0 | ✓ |
| next | 800 · G5 | 73 ms | -25.3 | 9.9e-7 | 0e+0 / 0e+0 | ✓ |
| open | 800 · G5 | 220 ms | -21.5 | 2.9e-7 | 0e+0 / 0e+0 | ✓ |
| close | 533 · C5 | 182 ms | -23.5 | 2.5e-6 | 0e+0 / 0e+0 | ✓ |
| tick | 1333 · E6 | 53 ms | -26.3 | 1.6e-6 | 0e+0 / 0e+0 | ✓ |
| coin | 1778 · A6 | 249 ms | -20.6 | 6.2e-6 | 0e+0 / 0e+0 | ✓ |
| chaching | 527 · C5 | 398 ms | -20.2 | 1.1e-5 | 0e+0 / 0e+0 | ✓ |
| spend | 593 · D5 | 192 ms | -23.5 | 1.7e-6 | 0e+0 / 0e+0 | ✓ |
| nope | 279 · C#4 | 241 ms | -22.2 | -5.8e-6 | 0e+0 / 0e+0 | ✓ |
| reward | 1021 · C6 | 389 ms | -21.0 | 8.1e-6 | 0e+0 / 0e+0 | ✓ |
| msg | 1333 · E6 | 320 ms | -21.7 | 3.2e-6 | 0e+0 / 0e+0 | ✓ |
| toast | 889 · A5 | 74 ms | -27.6 | 1.4e-6 | 0e+0 / 0e+0 | ✓ |
| prompt | 1333 · E6 | 60 ms | -30.2 | 1.0e-6 | 0e+0 / 0e+0 | ✓ |
| sign | 403 · G4 | 245 ms | -22.8 | -2.2e-7 | 0e+0 / 0e+0 | ✓ |
| plaque | 1043 · C6 | 372 ms | -24.4 | 8.9e-7 | 0e+0 / 0e+0 | ✓ |
| hurt | 403 · G4 | 240 ms | -21.5 | 2.0e-6 | 0e+0 / 0e+0 | ✓ |
| heal | 1067 · C6 | 251 ms | -22.5 | 6.6e-6 | 0e+0 / 0e+0 | ✓ |
| doorIn | noise / chord | 259 ms | -17.9 | -4.1e-5 | 0e+0 / 0e+0 | ✓ |
| doorOut | noise / chord | 251 ms | -20.9 | -6.0e-5 | 0e+0 / 0e+0 | ✓ |
| shutter | 787 · G5 | 103 ms | -30.5 | 1.4e-6 | 0e+0 / 0e+0 | ✓ |
| ping | 1333 · E6 | 311 ms | -22.7 | 4.4e-6 | 0e+0 / 0e+0 | ✓ |
| start | 1333 · E6 | 410 ms | -21.2 | 8.7e-6 | 0e+0 / 0e+0 | ✓ |
| pickup | 1067 · C6 | 161 ms | -22.2 | 4.7e-6 | 0e+0 / 0e+0 | ✓ |

Reference: the car horn peaks at -11.1 dBFS; the loudest UI sound at -17.9 dBFS.

## 3. Mix

- Reference: the horn peaks at about −11 dBFS; the loudest UI sound (`doorIn`) at about −18. UI is always under the horn.
- The master now goes through a gentle limiter (DynamicsCompressor: threshold −6 dB, knee 6, 4:1, 3 ms / 250 ms) — normal
  play never reaches it; a crash + horn + siren pile-up no longer clips.
- Music dips 0.32 → 0.22 under a dialogue line (`A.duckDialog`), back up 0.45 s after the last line closes (no pumping between
  lines); a pause / the phone's deeper 0.12 duck and track changes are left alone.
- Voices: ≤ 6 UI voices at once (each 2–8 short nodes, collected when they stop); a held D-pad = one move per 38 ms; 100 calls
  in a frame = one sound (test `uisound`).

## 4. Not done / for a human

- I can't listen: the table is the evidence. Worth a real-ears pass on a phone speaker: is `prompt` audible at all over the
  engine, is `chaching` too sparkly next to the casino's own sounds.
- The casino / lottery keep their own sounds; a bet also plays `spend` through the wallet (soft, 160 ms gap).
- Hearts going back to full at a new run play `heal` once.
- No per-speaker voice blips (deliberately skipped).
- The 5-minute in-game listening session in item 4 of the brief could only be done as numbers (above), not by ear.
