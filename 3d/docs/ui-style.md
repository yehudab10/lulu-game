# UI style — how the game's interface looks (ci/icons, 2026-12-05)

One page for every agent who draws interface: HUD, phone, menus, cards, prompts, toasts. The owner: "polished as if it's
a real game going to game people who are gonna judge this harshly". AGENTS golden rule 12 points here.

## 1. Icons: drawn, never emoji

- **The set is `3d/js/core/icons.js`.** `import { icon } from "../../core/icons.js"` → `icon("coin")` is an SVG string
  for any HTML string. `icon(name, { size: 28, label: "Coins", a: "#4aa8ff" })`. `iconEl()` = a node, `iconUrl()` = a
  `data:` URL for CSS. All names: `ICONS`. Picture of the whole set: `3d/docs/qa/icons-sheet-2026-12-05.png`.
- **The look (one family):** chunky rounded cartoon shapes on a 24 × 24 grid, a dark ink outline (`#2b1b2e`, 1.7 of 24),
  2–3 flat colours, ONE white highlight top-left. No gradients, no thin lines, no text inside an icon. They match the
  low-poly world: big simple silhouettes that read at 16 px.
- **Sizes:** 16 (inside a line of text — the default is `1em`, it follows the font), 20–24 (HUD pills, list rows),
  32–40 (buttons, phone app tiles), 56–64 (a card's hero picture). Never between sizes on one row.
- **Colour roles** (each icon's default; theme with `--ic-a` / `--ic-b` / `--ic-c` on any parent, `--ic-line` for the
  outline): pink `#ff4f9a` = Lulu / you / primary · gold `#ffc62b` = coins, rewards, stars · red `#ff4b4b` = hearts,
  danger, wanted · blue `#4aa8ff` = police, info, online · green `#43c463` = go, OK, done, fuel · purple `#9b6bff` = night,
  music, party, special · grey `#c9c1cf` = tools, neutral.
- **Arrows, ✕, ✓, ❚❚, +** are one-colour glyphs (`.flat`): they take the text colour.
- **On a dark surface** (a dark pill, the ✋ prompt, the controls hint, a night card) put `ic-dark` on the container (or
  set `--ic-line: #fff`): the outline becomes a white rim so nothing sinks into the dark. The HUD's prompt, toasts,
  touch buttons and hints already do. Both looks are on the sheet (the dark strip at the bottom).
- **A speaker's portrait** in the dialogue box is the person's own rendered head (`core/portrait.js`, automatic: pass
  `person` to `say()` / `choose()` when you know who's talking, `portrait: false` to opt out); a note / a phone falls back
  to the drawn icon for its emoji.
- **The dialogue / choice box** (`core/dialog.js`, ci/dialogui) draws your words for you — write choices the way you
  always have: a leading emoji becomes the set's drawn icon (only when EVERY choice in the question has one; otherwise
  the leading pictures go and the words carry it), an emoji the set doesn't know is hidden, and ONE coin price —
  `(💰12 fine, no strike)`, `(costs 💰45)`, `Buy it · 120 💰`, `— 1,200 💰`, a bare `· 180` at the end — becomes a drawn
  coin chip at the right end (its leftover words, "fine, no strike", as a small label under the number). Every
  character stays in the DOM in hidden spans, so a choice's `textContent` is exactly what you passed. The box is capped
  (≤ 45 % of a sideways phone, ≤ 40 % upright): choices go 2 columns when the screen is wide, five+ scroll with a fade
  + a chevron; a line over two lines steps its type down a notch. Test `dialogui`.
- **An emoji in a HUD string you can't rewrite:** `iconize(html)` swaps every emoji the set knows (table `EMOJI`) for the
  drawn icon and keeps the emoji as hidden text (screen readers + text checks still see it). `ci/icons` wires it into the
  HUD's `prompt()`, toasts, chips and the phone.
- **Missing an icon?** Add it to `D` in `icons.js` in this style (copy a neighbour's structure; classes `a b c` = colours,
  `k` ink, `w` white, `h` highlight, `n` outline only) and a line in `EMOJI` if an emoji stood for it. Keep each under
  ~600 bytes. Look at it at 16 px and 56 px, on a light AND a dark background, before you push.
- **Emoji stay** only inside characters' lines, signs in the world, jokes and chat messages (golden rule 10's "voice").

## 2. Surfaces

| piece | look |
|---|---|
| **pill** (HUD chips, counters) | white glass `rgba(255,255,255,.86)`, radius 999, padding 6 × 14, Fredoka 700 18 px, icon 22 px left, the `--shadow` (a 4-px ink drop + a soft blur). On a dark surface: `rgba(29,21,48,.82)` + white text. |
| **card** (dialogs, the phone's sheets, shop / room cards) | cream `#FFF8EE`, radius `--r-card` 26 px, padding 16–24, the `--shadow`, ONE title (Fredoka 700 20–26 px), one short line, then the thing. No grey boxes. |
| **button** | three tiers already in `style3d.css` (`--btn1` pink primary with a darker 4-px bottom edge, `--btn2` white, `--btn3` faint). Radius `--r-btn` 16, min height `--tap` 46 px, an icon 24 px left of a verb. |
| **app tile** (the phone) | a rounded square (radius 28 % of its size) in the app's colour, the icon 60 % of it in white-outlined style, the name under it 12–13 px. |
| **prompt** (✋) | a pill at the bottom centre: the controller / key glyph, the action icon, ONE or two words. Never a sentence. |

- **Fonts:** Fredoka (600 / 700) for everything (`var(--font)`), its rounded system fallbacks behind it. Numbers that
  change use `font-variant-numeric: tabular-nums` so they don't jiggle. ALL CAPS only for shouts (WRECKED!, BUSTED).
- **Spacing:** the 4-px scale `--sp1…--sp5` (4 8 12 16 24). Type: `--fs-xs…--fs-xl` (12 14 17 20 26).
- **Contrast:** HUD text sits on a pill, never straight on the sky or the night. Ink `#2b1b2e` on white glass; white on
  the dark glass.
- **Safe areas:** anything at an edge adds `env(safe-area-inset-*)`.

- **Phone screens + menus (ci/phoneui):** the phone's look layer is `features/phone/look.js` — reuse its classes in an app
  instead of writing sentences: `.lp-chips` / `.lp-chip` (numbers), `.lp-sec` (a section label), `.lp-lock` (a "not now"
  banner), `.lp-where` (where she is), `.lp-hero` (a big picture card), `.lp-tiles` + `.lp-tile` (a grid of tiles),
  `.lp-sw` (an on / off switch), `.lp-goic` (an icon button). People who text / call her get a drawn face:
  `features/phone/faces.js` › `face(name)`. The title drawers' cards + Settings' switches: `core/menulook.js`.

## 3. Motion

- **In:** 120–180 ms, ease-out (`cubic-bezier(.2,.8,.2,1)`), from 8 px below / 92 % scale + fade. **Out:** 100–140 ms,
  ease-in, fade + 4 px. Nothing appears or vanishes in one frame.
- **Press:** a squash — `scale(.94)` for 80 ms, back with a tiny overshoot. Every button, every tile.
- **Numbers count** (coins, score, a price) over ~400 ms and the pill **bumps** (scale 1.12 → 1) on a gain; a loss
  flashes red. Hearts: a lost heart **shakes and breaks** (the `heart-break` icon for 300 ms), a gained one pops in.
- **Attention:** a soft pulse (scale 1 → 1.06, 1.2 s) only for the ONE thing she should do now. Never two at once.
- `prefers-reduced-motion`: keep fades, drop the squash / shake / pulse.

## 4. Before you push interface

Screenshot it on a phone upright (390 × 844) AND sideways (844 × 390), by day and at night. Would it pass in a store
trailer? Cut-off text, an emoji standing in for a picture, a flat grey box, two pulses, stacked labels = not done.
