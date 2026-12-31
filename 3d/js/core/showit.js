// 🎬 SHOW IT, DON'T WRITE IT (ci/showit). A speech line's *stage direction* — "*flops on the bed* …I'm never leaving.",
// "*click*", "*whispers* psst" — is never put on the screen as words. Every place a line is shown (the dialogue box,
// the bubbles on foot / at the wheel / in a room, a toast) runs it through `stage(text, who)` here, which
//   · takes every *…* out of the text (a line that was ONLY a direction shows a drawn "…" bubble),
//   · plays what it said on the speaker instead — a body action → a one-shot gesture (core/people.js › GESTURES, which
//     the skinned Lulu, the townspeople and LOW's people all play), a sound → the sound (audio.js › sfxFoley) + a small
//     drawn comic burst over the thing ("CLICK!", pops and fades in ~0.6 s, pooled), a manner (whispers, yells, sings)
//     → the bubble's own style (`manner` → the `si-…` class / the canvas bubble's look),
//   · anything the tables don't know → stripped + a small neutral gesture (and logged once with ?debug).
// The tables are DATA (VERBS / SOUNDS / MANNER below): grow them, never put a direction back on the screen.
// The raw line stays on the bubble's object / `data-raw` for tests and screen readers.
import * as THREE from "three";
import { ctx, css, hook } from "./ctx.js";
import { sfxFoley } from "../audio.js";
import { iconizeNode } from "./icons.js";

// ── the tables ─────────────────────────────────────────────────────────────
// gesture → the words that mean it (any form: "waves" / "waving" / "wave" all find "wave")
export const VERBS = {
    wave: "wave waves waving beckon beckons salute salutes",
    shrug: "shrug shrugs shrugging shrugged silence nobody gone locked stops left survive survives win",
    nod: "nod nods nodding agree agrees wink winks wait waiting waits",
    no: "shake shakes shaking tut tuts ignore ignores fooled",
    bow: "bow bows bowing curtsy curtsies bowls tip tips",
    hop: "jump jumps jumping hop hops bounce bounces leap leaps parkour skip skips climb climbs run runs appear appears",
    flop: "flop flops flopped sit sits sitting plop plops lie lies lying sink sinks slump slumps collapse collapses face-first tumble tumbles trip trips slip slips dive dives float floats roll rolls swim swims buried bury face",
    dig: "dig digs digging rummage rummages search searches find finds fish fishes pull pulls rifle rifles root roots scrub washes wash waters water",
    sniff: "sniff sniffs sniffing smell smells lick licks",
    look: "look looks looking peer peers peek peeks peeking squint squints scan scans glance glances stare stares watch watches check checks see sees eye inspect inspects read reads recognize recognizes recognise notice notices study studies leaf leafs think thinks ears homework mail album sticker league lanes visor blink blinks",
    point: "point points pointing gesture gestures aim aims fire fires poke pokes count counts",
    laugh: "laugh laughs laughing giggle giggles giggling snicker snickers chuckle chuckles cackle cackles beam beams grin grins smile smiles hehe delighted",
    panic: "panic panics panicking flail flails freak freaks shriek shrieks gasp gasps scream screams yelp startled frozen freeze freezes soaked pale flapping bolt bolts everywhere nearly",
    tiptoe: "tiptoe tiptoes sneak sneaks creep creeps scurry scurries back backs slink slinks strolls stroll wanders wander shuffles shuffle walk walks step steps peels march marches",
    clap: "clap claps clapping applaud applauds cheer cheers cheering applause",
    pat: "pat pats patting tap taps knock knocks rap raps dab dabs rub rubs play plays",
    pocket: "pocket pockets wrap wraps stuff stuffs tuck tucks slip-in stash stashes",
    sigh: "sigh sighs sighing exhale exhales deflate deflates grumble grumbles",
    yawn: "yawn yawns yawning stretch stretches wake wakes",
    hug: "hug hugs hugging cuddle cuddles kiss kisses clutch clutches",
    drink: "drink drinks sip sips sipping chug chugs gulp gulps",
    whisper: "lean-in",
    facepalm: "facepalm facepalms groan groans",
    hide: "hide hides hiding cover covers cower cowers duck ducks casual casually spy",
    dance: "dance dances dancing twirl twirls spin spins shimmy shimmies wiggle wiggles boogie skid skids wriggle wriggles",
    write: "write writes writing scribble scribbles sign signs type types text texts dial dials sketch sketches clipboard underline underlines",
    wipe: "sweat sweats wipe wipes mop mops polish polishes",
    cry: "cry cries crying sob sobs sobbing sniffle sniffles weep weeps wail wails",
    rock: "rock rocks rocking sway sways swaying shuckle shuckles davens daven wag wags",
    // the ones that already were in people.js (houseitems)
    take: "take takes taking grab grabs grabbing grip grips hup pick picks lift lifts hefts heft catch catches snatch snatches steal steals hold-up claim claims hoist hoists",
    give: "give gives hand hands offer offers pass passes present presents slide slides bring brings wheel wheels cart pour pours",
    toss: "throw throws toss tosses fling flings chuck chucks sail sails fly flies lob lobs",
    eat: "eat eats eating bite bites chomp chew chews munch munches nibble nibbles taste tastes spoonful crumb cherry cherries pancakes fork sandwich coke",
    sweep: "sweep sweeps sweeping broom",
    place: "put puts set sets place places drop drops lower lowers leave leaves plant plants gets stack stacks rearrange rearranges straighten straightens",
    open: "open opens opening unwrap unwraps close closes shut shuts flip flips turn turns pull-open jiggle jiggles unfold unfolds fold folds slam slams flick flicks tug tugs yank yanks fridge drawer door",
    show: "hold holds show shows hold-up raise raises unveil unveils selfie prints",
    wear: "wear wears adjust adjusts don dons fix fixes tie ties sunglasses fasten fastens",
    spray: "spray sprays squirt squirts mist mists",
    swing: "swing swings swat swats whack whacks bonk-at attack attacks pounce pounces kick kicks",
    squeeze: "squeeze squeezes squish squishes crumple crumples crumble crumbles plump plumps fluff fluffs",
    reach: "reach reaches press presses mash mashes measure measures push pushes ring rings hang hangs try tries",
    lean: "lean leans leaning",
    flinch: "flinch flinches wince winces",
    dizzy: "wobble wobbles stagger staggers sway-drunk spins-round dizzy",
    thanks: "thank thanks pray prays",
    gab: "drive drives voice party direction directions",
    blow: "blow blows raspberry",
};
// sound family → the words that are it (onomatopoeia and the verbs of a noise: "*the door clicks shut*" → CLICK!)
export const SOUNDS = {
    click: "click clicks clicked clack clacks tick ticks tock tap-tap snap snaps flicker flickers lights flash",
    clink: "clink clinks clinking ting tink twang plink plinks chime chimes clank clanks jingle jingles tonk strum strums",
    thud: "thud thuds thump thumps thwump thwumps thunk thunks clunk clunks bonk bonks bump bumps bang bangs thwack whack crash crashes slam slams stamp stamps staaamp stomp stomps foomp knock knocks plop plops flop-sound bam boom plonk plonks thoop tok",
    crunch: "crunch crunches crunching crack cracks rip rips rrip riiip rrrriiiip rrrip rrrrip tear tears snip scrape scraaape scrapes crackle crackles static crinkle crinkles rattle rattles rustle rustles",
    snore: "snore snores snoring snorrrk zzz zzzz snort snorts",
    squeak: "squeak squeaks squeeeak squeeak skreeek skreee-onk screech screeches squawk squawks quack quacks creak creaks skreek skrek skreeek squeal squeals seagull seagulls noises waah wah waaah woo boing coo coos toot toots",
    splash: "splash splashes sploosh kersplash drip drips blub bloop glug gurgle gurgles flush flushes slosh sloshes squelch squelches splosh",
    slurp: "slurp slurps sluuurp sip-sound gulp-sound",
    beep: "beep beeps beeeeep bzzt buzz buzzes ding dings ding-dong bong bongs bell bells ring-ring whistle whistles boop",
    whoosh: "whoosh whooshes fwoosh fssst psssht pssht psst hiss hisses hissss hisssss whiff whirr vapour fizz fizzes fizzle fizzles puff puffs spritz sizzle sizzles",
    honk: "honk honks hooonk vrrrrm vrrrm vroom kkrrt roar roars sputter sputters",
    burp: "burp burps hic hiccup hiccups kof kaff cough coughs coughing throat sneeze sneezes sneezing wheeze wheezes achoo",
    pop: "pop pops zip zzzip",
    bark: "bark barks woof woofs growl growls howl howls hooowwls mrrrowr meow meows",
};
// manner → the words (they style the bubble; "*whispers* psst" is a smaller, italic, dashed bubble)
export const MANNER = {
    whisper: "whisper whispers whispering whispered quietly softly mumbles mumbling mutters muttering muffled under-breath hushed murmur murmurs grumble grumbles",
    yell: "yell yells yelling shout shouts shouting loudly scream screams bellow bellows hollers booms",
    sing: "sing sings singing hum hums humming la croons",
};
// the neutral gesture for a direction the tables don't know (a small "and so…" beat of the hands)
export const NEUTRAL = "gab";

const index = (T) => { const m = new Map(); for (const k in T) for (const w of T[k].split(/\s+/)) if (w) m.set(w, k); return m; };
const VERB = index(VERBS), SOUND = index(SOUNDS), MAN = index(MANNER);

/** The forms a word may be listed under: itself, without -s / -es / -ing / -ed, with stretched letters squeezed. */
function forms(w) {
    const out = [w];
    const sq2 = w.replace(/(.)\1{2,}/g, "$1$1"), sq1 = w.replace(/(.)\1+/g, "$1");
    if (sq2 !== w) out.push(sq2);
    if (sq1 !== w && sq1 !== sq2) out.push(sq1);
    if (w.length > 4 && w.endsWith("ing")) out.push(w.slice(0, -3), w.slice(0, -3) + "e");
    if (w.length > 3 && w.endsWith("es")) out.push(w.slice(0, -2));
    if (w.length > 3 && w.endsWith("s")) out.push(w.slice(0, -1));
    if (w.length > 3 && w.endsWith("ed")) out.push(w.slice(0, -2), w.slice(0, -1));
    return out;
}
const lookup = (map, w) => { for (const f of forms(w)) { const k = map.get(f); if (k) return k; } return null; };

// a direction: *…* with a letter (or a "…") right inside — never "5 * 3", a lone "*" or a "**"
export const RX = /\*(?=[\p{L}.…'"’])([^*\n]{1,120}?)\*/gu;
const cache = new Map();
const unknown = new Set();
const DEBUG = typeof location !== "undefined" && /[?&]debug\b/.test(location.search);
// ?showit=0 — the kill switch (lines shown as written, nothing played; the before / after screenshots)
export const OFF = typeof location !== "undefined" && /[?&]showit=0\b/.test(location.search);

/**
 * Read a line → { text (what's shown), raw, dirs: [{ raw, gesture, sound, burst, manner }], manner, only, has }.
 * Pure + cached (a line is parsed once). `has` false = there was nothing to take out (the same string back).
 */
export function parse(raw) {
    const s = raw == null ? "" : String(raw);
    if (OFF || s.indexOf("*") < 0) return { text: s, raw: s, dirs: NONE, manner: "", only: false, has: false };
    let hit = cache.get(s);
    if (hit) return hit;
    const dirs = [];
    let manner = "";
    const t0 = s.replace(RX, (m, body) => {
        const d = classify(body);
        dirs.push(d);
        if (d.manner && !manner) manner = d.manner;
        return " ";
    });
    // ("I'm stamping it. *STAMP*. That's …": the direction's own full stop goes with it, it used to stay behind: "stamping it.. That's")
    const text = (dirs.length ? t0.replace(/\*+/g, "") : t0).replace(/[ \t]{2,}/g, " ").replace(/([.!?…,;:)”♪])[ \t]+[.,](?=\s|$)/g, "$1").replace(/ *\n */g, "\n").replace(/ +([,.!?])/g, "$1").replace(/([–—])\s*[–—]/g, "$1").trim().replace(/^[,:;–—-]+\s*/u, "").replace(/\s*[,:;–—-]+$/u, "").trim();
    const only = dirs.length > 0 && !/[\p{L}\p{N}]/u.test(text.replace(/[…]/g, ""));
    hit = { text: only ? "…" : text, raw: s, dirs, manner, only, has: dirs.length > 0 || text !== s };
    cache.set(s, hit);
    if (cache.size > 400) cache.delete(cache.keys().next().value);
    return hit;
}
const NONE = Object.freeze([]);

/** One direction's body ("flops on the bed") → what to play. */
export function classify(body) {
    const words = body.toLowerCase().replace(/[’]/g, "'").split(/[^a-z'-]+/).filter(Boolean);
    let gesture = null, sound = null, burst = null, manner = null;
    // a one-word (or a repeated: "knock knock knock", "glug glug") noise is a SOUND even when it's also a verb ("*tap*")
    const uniq = [...new Set(words.flatMap(w => w.split("-")))];
    const oneNoise = uniq.length <= 2 && words.length <= 4 && uniq.every(w => lookup(SOUND, w) || uniq.length === 1);
    for (const w of words) {
        if (!manner) manner = lookup(MAN, w) || lookup(MAN, w.replace(/-/g, ""));
        if (!sound) {
            const f = lookup(SOUND, w) || (w.includes("-") ? w.split("-").map(p => lookup(SOUND, p)).find(Boolean) : null);
            if (f) { sound = f; burst = w; }
        }
        if (!gesture && !(oneNoise && sound)) gesture = lookup(VERB, w);
    }
    // a single unknown stretched word ("*mmff*", "*kkrrt*") — a noise too: its own word in the burst
    if (!sound && !gesture && !manner && words.length === 1 && /^[a-z-]{2,14}$/.test(words[0]) && (/(.)\1\1/.test(words[0]) || !/[aeiou]/.test(words[0]) || /^(.)\1/.test(words[0]))) {
        sound = "pop"; burst = words[0];
    }
    const known = !!(gesture || sound || manner);
    // who / where a line comes from ("*Sheldon, from the counter*", "*under the phone*"): a label — the neutral beat
    const label = !gesture && !sound && !manner && (/^\p{Lu}/u.test(body.trim()) || /^(from|to|under|behind|in|on|into|inside|at|by|with)\b/.test(words[0] || ""));
    if (!gesture && !sound && !manner) {
        gesture = NEUTRAL;
        if (label) return { raw: body, gesture, sound, burst: null, manner, label: true };
        if (DEBUG && !unknown.has(body)) { unknown.add(body); console.info("[showit] unknown direction:", body); }
    }
    if (manner === "sing" && !gesture) gesture = "rock";
    if (manner === "whisper" && !gesture) gesture = "whisper";
    if (manner === "yell" && !gesture && !sound) gesture = "point";
    return { raw: body, gesture, sound, burst: burst ? burstWord(burst, body) : null, manner, known };
}
/** The burst's word: the noise as written, shouting ("SQUEEEAK!"); a verb of a noise in its plain form ("clicks" → CLICK!). */
function burstWord(w, body) {
    const plain = SOUND.has(w) && !/s$/.test(w) ? w : (forms(w).find(f => SOUND.has(f) && !/s$/.test(f)) || w);
    const one = body.trim().split(/\s+/).length <= 3 && /^[\p{L}\s-]+$/u.test(body.trim()) && SOUND.has(body.trim().toLowerCase().split(/[\s-]/)[0]);
    const word = (one ? body.trim() : plain).replace(/\s+/g, " ");
    return (word.length > 16 ? plain : word).toUpperCase() + "!";
}
/** Debug: the directions no table knew so far (with ?debug they're also logged once each). */
export function unknownDirections() { return [...unknown]; }
/** Coverage over a list of lines: { dirs, known (by a table), unknown: [bodies] } — the test's ≥ 90 % check. */
export function coverage(lines) {
    let dirs = 0, known = 0; const unk = [];
    for (const l of lines) for (const d of parse(l).dirs) { dirs++; if (d.known || d.label) known++; else unk.push(d.raw); }
    return { dirs, known, unknown: unk };
}

// ── performing it ──────────────────────────────────────────────────────────
/** The person a bubble's anchor belongs to (person.obj, a node inside it, or the Person itself) → Person | null. */
export function personOf(who) {
    if (!who || who.isVector3) return null;
    if (typeof who.act === "function") return who;
    let o = who;
    for (let i = 0; i < 5 && o; i++, o = o.parent) if (o.userData && o.userData.person && typeof o.userData.person.act === "function") return o.userData.person;
    return null;
}

const S = { played: 0, gestures: 0, sounds: 0, bursts: 0, last: null };
/** Tests: what showit has played. */
export function showitStats() { return Object.assign({}, S, { live: live.length }); }

/**
 * THE call: take the directions out of `text` and play them on `who` (an Object3D / a Person / a Vector3 / a DOM
 * element the line is shown in / null). → the parse ({ text, manner, only, … }). Cheap when there's no "*".
 * opts.el: the bubble's element (the burst sits by it when there's no 3D anchor); opts.quiet: strip only (no sound,
 * no gesture — a toast, a floater); opts.mute: the gesture only (a line the pop-up budget kept off the screen — she
 * still does the thing, nothing pops).
 */
export function stage(text, who = null, opts = {}) {
    const p = parse(text);
    if (!p.dirs.length || opts.quiet || ctx.skipping) return p;
    S.played++;
    S.last = { raw: p.raw, dirs: p.dirs.map(d => ({ gesture: d.gesture, sound: d.sound, burst: d.burst, manner: d.manner })) };
    const per = personOf(who);
    // the first body action → a gesture (one at a time: a person acts one thing)
    const g = p.dirs.find(d => d.gesture);
    let acted = false;
    if (g && per) {
        try { if (per.act(g.gesture) || per.act(NEUTRAL)) { S.gestures++; acted = true; } } catch (e) { console.error("[showit] act", e); }
        // her OWN line with the camera behind her: a quarter turn toward the lens for the beat, so a small gesture (a sniff,
        // a dig, a pocket) reads — only standing still, never in a chase, never touching the camera (the player's hand)
        if (acted && (opts.lulu || per === (ctx.foot && ctx.foot.person))) faceCamera(per.obj);
    }
    const hasSound = p.dirs.some(d => d.sound);
    // a line that was only a direction: the burst (a noise) or the gesture (seen on her) IS the line — no bubble at all;
    // a drawn "…" only for a silent action nobody would see
    const out = p.only && (hasSound && !opts.mute || acted) ? Object.assign({}, p, { hide: true }) : p;
    // up to two noises: the sound + a burst over the thing (the second a beat later)
    if (opts.mute) return out;
    let n = 0;
    for (const d of p.dirs) {
        if (!d.sound || n >= 2) continue;
        const delay = n * 0.32;
        n++;
        S.sounds++;
        try { sfxFoley(d.sound, delay); } catch (e) { /* no audio yet */ }
        // (somebody in the room behind an open card: heard, not drawn — a sleeper's SNORE! burst over the sum she was about to sign for)
        if (who && !who.nodeType && cardUp()) continue;
        burst(d.burst, who && !who.nodeType ? who : null, opts.el || (who && who.nodeType ? who : null), delay);
    }
    return out;
}

const cardUp = () => { const e = document.getElementById("screen"); return !!e && !e.classList.contains("hidden"); };

// ── her quarter turn toward the camera (see stage) ──
const turns = [];
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
function faceCamera(obj) {
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (!obj || !cam || !obj.parent || (ctx.law && ctx.law.chasing) || ctx.state === "playing") return;
    // on foot outside only: there her camera keeps its own yaw (a room's camera follows her facing — turning her there
    // WOULD swing the player's camera; a room frames the people in it instead)
    const F = ctx.foot;
    if (!F || !F.active || obj !== F.obj || ctx.state !== "footRun" || ctx.view || (F.vel && Math.hypot(F.vel.x, F.vel.z) > 0.25)) return;
    obj.getWorldPosition(_v);
    const toCam = Math.atan2(cam.position.x - _v.x, cam.position.z - _v.z), y = obj.rotation.y;
    const off = wrap(toCam - y);
    if (Math.abs(off) < 1.75) return;                  // (the camera already sees her front or side)
    const want = y + Math.sign(off) * Math.min(Math.abs(off) - 0.6, 1.05);
    const j = turns.find(t => t.obj === obj) || (turns.push({ obj }), turns[turns.length - 1]);
    Object.assign(j, { want, t: 0, x: obj.position.x, z: obj.position.z });
}
function tickTurns(dt) {
    for (let i = turns.length - 1; i >= 0; i--) {
        const j = turns[i], o = j.obj;
        j.t += dt;
        // (she moved — the player's stick is hers again — or the beat is over)
        if (j.t > 1.6 || !o.parent || Math.hypot(o.position.x - j.x, o.position.z - j.z) > 0.05) { turns.splice(i, 1); continue; }
        o.rotation.y += wrap(j.want - o.rotation.y) * Math.min(1, dt * 7);
    }
}

/** Fill a DOM bubble: the shown text + the manner's look (+ little drawn notes for a song); the raw line in data-raw. */
export function fill(el, p, { html = null } = {}) {
    if (!el) return;
    if (html != null) el.innerHTML = html; else el.textContent = p.text;
    // (ci/artpass: a bubble's emoji → the drawn icon; one the set can't draw, beside words, is hidden — as core/dialog.js does;
    //  the emoji stays as hidden text, so textContent is unchanged)
    if (html == null && p.text && /\p{Extended_Pictographic}/u.test(p.text)) iconizeNode(el, { force: true });
    if (p.has) el.dataset.raw = p.raw; else if (el.dataset.raw) delete el.dataset.raw;
    mannerClass(el, p);
}
/** Just the classes (a bubble whose text another function sets). */
export function mannerClass(el, p) {
    if (!el) return;
    el.classList.toggle("si-whisper", p.manner === "whisper");
    el.classList.toggle("si-yell", p.manner === "yell");
    el.classList.toggle("si-sing", p.manner === "sing");
    el.classList.toggle("si-dots", !!p.only);
    el.classList.toggle("si-gone", !!p.hide);
    if (p.manner === "sing") { const n = document.createElement("i"); n.className = "si-notes"; n.innerHTML = NOTES; el.appendChild(n); }
}
const NOTES = `<svg viewBox="0 0 40 30" width="34" height="26" aria-hidden="true"><g fill="#8E5CC2" stroke="#2b1b2e" stroke-width="1.2"><ellipse cx="7" cy="23" rx="5" ry="3.6" transform="rotate(-18 7 23)"/><path d="M11 22V5l11-3v4l-8 2.3V22z"/><ellipse cx="29" cy="17" rx="4.4" ry="3.2" transform="rotate(-18 29 17)"/><path d="M32.6 16V3.5l3.4-1v13.4z"/></g></svg>`;

css("showit", `
.si-whisper { font-style: italic; }
.fbub.si-whisper, .bn-b.si-whisper .bn-in, .re-bub.si-whisper, .law-bubble.si-whisper, #dialog .box.si-whisper {
  outline: 2px dashed rgba(43,27,46,.42); outline-offset: -5px; }
.fbub.si-whisper, .re-bub.si-whisper, .bn-b.si-whisper .bn-in { font-size: .86em; }
#dialog .text.si-whisper { font-size: 16px; opacity: .85; }
.si-yell { font-weight: 800 !important; letter-spacing: .01em; }
.fbub.si-yell, .re-bub.si-yell, .bn-b.si-yell .bn-in { font-size: 1.18em; animation: siYell .32s ease-in-out 3; }
#dialog .text.si-yell { font-size: 23px; animation: siYell .32s ease-in-out 3; }
@keyframes siYell { 0%,100% { rotate: 0deg; } 30% { rotate: -2.2deg; } 70% { rotate: 2.2deg; } }
.si-sing { position: relative; }
.si-notes { position: absolute; right: -14px; top: -18px; pointer-events: none; animation: siNotes 1.6s ease-in-out infinite; }
#dialog .text .si-notes { position: relative; right: auto; top: -4px; margin-left: 6px; vertical-align: middle; display: inline-block; }
@keyframes siNotes { 0%,100% { transform: translateY(0) rotate(-6deg); } 50% { transform: translateY(-5px) rotate(6deg); } }
.si-gone { display: none !important; }
.si-dots { letter-spacing: .18em; font-weight: 800 !important; }
#siFx { position: fixed; inset: 0; pointer-events: none; z-index: 41; overflow: hidden; }
.si-burst { position: absolute; left: 0; top: 0; width: 0; height: 0; display: none; }
.si-burst.on { display: block; }
.si-burst > b { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); display: grid; place-items: center;
  width: 118px; height: 78px; will-change: transform, opacity; }
.si-burst svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.si-burst span { position: relative; font: 800 19px var(--font); color: #E91E63; letter-spacing: .02em; white-space: nowrap;
  -webkit-text-stroke: 4px #fff; paint-order: stroke fill; text-shadow: 0 2px 0 rgba(43,27,46,.35); transform: rotate(-6deg); }
.si-burst.long span { font-size: 15px; }
@media (max-width: 600px), (max-height: 500px) { .si-burst > b { width: 92px; height: 62px; } .si-burst span { font-size: 15px; -webkit-text-stroke-width: 3.5px; } .si-burst.long span { font-size: 12px; } }
body.tv .si-burst > b { width: 170px; height: 112px; } body.tv .si-burst span { font-size: 28px; }
`);

ctx.showit = { parse, stage, burst, stats: showitStats, unknown: unknownDirections, coverage, live: () => burstsLive(), OFF };

// ── the comic burst ("CLICK!"): a small pool of DOM pieces, placed only while one is live ──
const STAR = (() => {
    const pts = [];
    for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2, r = i % 2 ? 0.7 : 1 + ((i * 7) % 5) * 0.035;
        pts.push(`${(50 + Math.cos(a) * 50 * r).toFixed(1)},${(50 + Math.sin(a) * 50 * r).toFixed(1)}`);
    }
    return `<svg viewBox="-4 -4 108 108" preserveAspectRatio="none" aria-hidden="true"><polygon points="${pts.join(" ")}" fill="#FFE45C" stroke="#2b1b2e" stroke-width="3.2" stroke-linejoin="round"/><polygon points="${pts.join(" ")}" fill="none" stroke="#FF8A3D" stroke-width="1.6" transform="translate(50 50) scale(.8) translate(-50 -50)" stroke-linejoin="round"/></svg>`;
})();
let layer = null;
const pool = [], live = [];
const _v = new THREE.Vector3();
function piece() {
    if (!layer) { layer = document.createElement("div"); layer.id = "siFx"; document.body.appendChild(layer); }
    let p = pool.find(q => !q.on);
    if (!p) {
        if (pool.length >= 4) { p = live.shift(); p.on = false; }
        else {
            const el = document.createElement("div");
            el.className = "si-burst";
            el.innerHTML = `<b>${STAR}<span></span></b>`;
            layer.appendChild(el);
            p = { el, b: el.firstChild, span: el.querySelector("span"), on: false };
            pool.push(p);
        }
    }
    return p;
}
/** Pop a drawn burst with `word` over `at` (Object3D / Vector3), else beside the bubble element `el`, else mid-screen. */
export function burst(word, at = null, el = null, delay = 0) {
    if (!word) return;
    const p = piece();
    p.on = true; p.t = -delay; p.at = at; p.el2 = el; p.word = word; p.x = p.y = -1;
    p.span.textContent = word;
    p.el.classList.toggle("long", word.length > 8);
    p.el.classList.remove("on");
    p.el.dataset.word = word;
    if (!live.includes(p)) live.push(p);
    S.bursts++;
}
export function burstsLive() { return live.filter(p => p.on && p.t >= 0 && !p.off).map(p => ({ word: p.word, x: p.x, y: p.y })); }

const LIFE = 0.72;
function place(p) {
    const W = innerWidth, H = innerHeight;
    let x = -1, y = -1;
    const cam = (ctx.view && ctx.view.camera) || ctx.camera;
    if (p.at && cam) {
        if (p.at.isVector3) _v.copy(p.at); else if (p.at.getWorldPosition && p.at.parent) p.at.getWorldPosition(_v); else _v.set(NaN, 0, 0);
        if (!Number.isNaN(_v.x)) {
            _v.y += p.at.isVector3 ? 1.2 : 1.35;
            _v.project(cam);
            if (_v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1) { x = (_v.x * 0.5 + 0.5) * W + 56; y = (-_v.y * 0.5 + 0.5) * H; }
            // (ci/lookpass3: a noise from someone OFF the screen isn't drawn at all — it fell back to the middle of the
            //  picture, over Lulu's head: the bank guard's SNORE! read as hers. The sound still plays.)
            else return false;
        }
    }
    if (x < 0 && p.el2 && p.el2.isConnected && !p.el2.closest("#dialog")) {
        const r = p.el2.getBoundingClientRect();
        if (r.width) { x = r.right - 6; y = r.top - 6; }
    }
    if (x < 0) { const d = document.querySelector("#dialog.open .box"), r = d && d.getBoundingClientRect(); if (r) { x = r.left + 70; y = r.top - 50; /* (over the name on the box: it covered it and the first words) */ } else { x = W * 0.5; y = H * 0.34; } }
    x = Math.max(56, Math.min(W - 56, x)); y = Math.max(46, Math.min(H - 40, y));
    if (Math.abs(x - p.x) > 0.5 || Math.abs(y - p.y) > 0.5) { p.x = x; p.y = y; p.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
}
hook("tick", (dt) => {
    if (turns.length) tickTurns(Math.min(0.1, dt || 0));
    if (!live.length) return;                     // (idle: nothing at all)
    for (let i = live.length - 1; i >= 0; i--) {
        const p = live[i];
        const was = p.t;
        p.t += Math.min(0.1, dt || 0);
        if (p.t < 0) continue;
        if (was < 0 || !p.el.classList.contains("on")) p.el.classList.add("on");
        p.off = place(p) === false;
        p.el.style.visibility = p.off ? "hidden" : "";
        // the pop, on GAME time (a pause holds it; the fast test clock sees what a player sees): overshoot in, a hold
        // drifting up, a fade out
        const k = p.t / LIFE;
        const sc = k < 0.2 ? 0.25 + 0.95 * (k / 0.2) : k < 0.32 ? 1.2 - 0.2 * ((k - 0.2) / 0.12) : 1 - Math.max(0, k - 0.75) * 0.3;
        const rot = k < 0.2 ? -14 + 18 * (k / 0.2) : k < 0.32 ? 4 - 6 * ((k - 0.2) / 0.12) : -2;
        const up = k > 0.32 ? (k - 0.32) * 34 : 0;
        p.b.style.transform = `translate(-50%, calc(-50% - ${up.toFixed(1)}px)) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        p.b.style.opacity = String(k < 0.12 ? k / 0.12 : k > 0.78 ? Math.max(0, 1 - (k - 0.78) / 0.22) : 1);
        if (p.t > LIFE) { p.on = false; p.el.classList.remove("on"); live.splice(i, 1); }
    }
});
