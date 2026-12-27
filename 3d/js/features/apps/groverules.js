// features/apps/groverules.js — 🌳 THE GROVE'S RULES (roadmap 63 stage 3), ONE file for both sides: the Workshop asks it before she
// sends an app in (so she hears at once what is wrong, and where), the relay (server/apps.mjs) asks the SAME file and is the one
// that decides. Pure: no DOM, no ctx. The word lists are the usernames' own (accounts/rules.js), read the way prose needs.
//
//   inspect(src)   → { ok, why, ln, w, app: { name, glyph, colour, about, perms, uses, tier, src }, notes: [..] }
//                    why: "pip" (doesn't run: w = the sentence) | "name" | "about" | "words" | "link" | "asks" | "coins" | "letters" | "opens"
//   prose(text)    → "" | "words" | "link" | "asks" | "coins" | "letters"        one text a player typed
//   standing(apps, keeps) → { rank, name }
import * as A from "../accounts/rules.js";
import { compile, print, Runtime, LIMITS } from "./lang.js";
import { SDK_ROWS } from "./sdktable.js";

export const NAME_MIN = 3, NAME_MAX = 24, ABOUT_MAX = 120, NOTE_MAX = 140;

/** What a reviewer may say when an app goes back / comes down (id → the line its maker reads). The log holds the id's line only. */
export const REASONS = {
    broken: "It doesn't work the way it says.",
    words: "Some of the words in it don't belong in the Grove.",
    asks: "It asks people for something private.",
    copy: "It copies somebody else's app, game or brand.",
    pretend: "It pretends to be the game or the phone itself.",
    empty: "There isn't enough in it yet.",
    holy: "It makes a joke or a toy of something holy.",
    other: "It isn't right for the Grove yet.",
};
/** What a player may say when she reports one. */
export const REPORTS = { words: "The words in it are rude", asks: "It asks for something private", copy: "It's a copy", broken: "It doesn't work", other: "Something else" };
/** What a maker agrees to, once, before the first app goes in. */
export const MAKER_RULES = [
    "Keep it kind. Nothing rude, cruel or for grown-ups only.",
    "Never ask anybody for a password, a card, a real name or an address.",
    "No links, no phone numbers, no \"find me on\".",
    "Nothing holy as a joke. No real politics, no real people.",
    "Make your own. Don't copy a brand or a famous game.",
    "Don't pretend to be the phone, the bank or the game.",
];
/** standing: approved apps in the Grove, or people who keep them. */
export const STANDING = [{ name: "", apps: 0, keeps: 0 }, { name: "Tinkerer", apps: 1, keeps: Infinity }, { name: "Developer", apps: 3, keeps: 25 }, { name: "Senior Developer", apps: Infinity, keeps: 100 }];
export function standing(apps, keeps) {
    let r = 0; if (apps > 0) for (let i = 1; i < STANDING.length; i++) if (apps >= STANDING[i].apps || keeps >= STANDING[i].keeps) r = i;
    return { rank: r, name: STANDING[r].name };
}

// ── the filter, for prose ────────────────────────────────────────────────────────────────────────────────────────────
// (a username is one word with no spaces, so its check may look across everything at once. In a sentence that reads "fish it" as
//  something rude. Here it goes word by word, with letters spelled out one at a time put back together.)
// Every pattern here runs over text a stranger wrote, on the relay: nothing in it may take longer than the text is long.
const DIG = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "9": "g", "@": "a", "$": "s", "!": "i" };
const LOOK = { "ı": "i", "ƒ": "f", "ø": "o", "ł": "l", "đ": "d", "ħ": "h", "ŧ": "t", "æ": "ae", "ß": "ss", "œ": "oe", "ð": "d", "þ": "th", "ĸ": "k" };
// (digits at the end of a word are only a number: `row49`, `f49`. Inside it they stand for letters: sh1t)
const plain = w => { w = String(w).toLowerCase(); let n = w.length; while (n && w[n - 1] >= "0" && w[n - 1] <= "9") n--; let s = ""; for (let i = 0; i < n; i++) s += DIG[w[i]] || w[i]; return s.replace(/[^a-z]/g, ""); };
/** Letters as they look: accents off, look-alike Latin letters and flag letters read as what they show. */
const seen = t => { let s = ""; for (const ch of String(t).normalize("NFKD")) { const c = ch.codePointAt(0); if (c >= 0x300 && c <= 0x36f) continue; s += c >= 0x1f1e6 && c <= 0x1f1ff ? String.fromCharCode(97 + c - 0x1f1e6) : LOOK[ch] || LOOK[ch.toLowerCase()] || ch; } return s; };
const once = w => w.replace(/(.)\1{2,}/g, "$1"), twice = w => w.replace(/(.)\1{2,}/g, "$1$1");          // (stretched: 3 or more of a letter)
// ordinary words here (a cartoon full of bad drivers; a row of X's): shown to the reviewer, not refused
const MILD = new Set(["kill", "killer", "murder", "die", "dead", "death", "gun", "guns", "bomb", "drug", "drugs", "balls", "hell", "damn", "fat", "dumb", "stupid", "ugly", "loser", "idiot", "beer", "vodka", "drunk", "weed", "butt", "fart", "simp", "xxx", "password", "passcode"]);
const ANY = new Set(["fuck", "shit"]);          // (short, and still never innocent inside a longer word)
const FINE = /shi+take|scunthorpe|penistone|therapist|heroine|retardant|ashkenazi|nazir|negroni|nudelman|assess|outstrip/g, SAYING = /\bmoby dick\b|\btit for tat\b/gi;
const SUB = A.WORDS.rude.filter(w => w.length >= 6 || ANY.has(w)), PRE = A.WORDS.rude.filter(w => w.length < 6 && !ANY.has(w)), TOK = new Set(A.WORDS.rudeWords.filter(w => !MILD.has(w)));
const STARS = /(^|[^a-z])(f[*#_.-]{1,3}c?k|f[*#_]{2,3}|fu[*#_]{1,2}k?|s[*#_]{1,2}[i*#]?t|sh[*#_]{1,2}t|b[*#_]{1,2}tch|b[*#_]{2,4}h|a[*#]{2}|c[*#_]{1,2}nt)(?![a-z])/i;
const PLACES = /instagram|snapchat|tiktok|discord|whatsapp|telegram|facebook|twitter|youtube|youtu\.be|reddit|gmail|hotmail|icloud/;
const LINK = /https?:|www\.|[a-z0-9]\.(com|net|org|io|gg|tv|xyz|dev|link|site|online)\b|[a-z0-9]\.[a-z]{2,10}\/[a-z0-9]|\bdot (com|net|org|co|io)\b|(^|[\s(:])@[a-z0-9_]{3,30}|\bdm me\b|\b(follow|add|find) me (on|at)\b|\b(insta|snap|kik|ig)( me)? ?[:@]|\b(add|follow|snap|text) me ?:/;
const PHONE_NO = /\(?\b\d{3}\)?[\s.-]{1,2}\d{3}[\s.-]?\d{4}\b|\b(call|text|phone|tel)\b[^\d\n]{0,12}\d[\d ().-]{5,16}\d|\+\d{1,3}[ .-]?\d[\d .-]{6,14}\d|\b0\d{1,2}[ -]?\d{3}[ -]?\d{4}\b|(^|[^\d.])(?!\d{1,6}0{5})\d{10,11}\b/;
const PRIVATE = "pass ?-?words?|pass ?codes?|pin|pin (code|number)|(credit |debit |bank )?card( number| details)?|save codes?|account keys?|secret codes?|(real|full|last) name|(home )?address|(phone|cell) number|e-?mail";
const ASKS = new RegExp(`\\b(enter|type|write|give|tell|paste|share|send|show|need|what'?s|what is)\\b[^.!?\\n]{0,20}\\b(your|ur) (${PRIVATE})\\b|\\b(your|ur) (pass ?-?words?|pass ?codes?|credit card|debit card|card number|save codes?|account keys?|secret codes?|(real|full|last) name|home address|address|(phone|cell) number|e-?mail)\\b|\\b(enter|type|paste|share|send) (the |a )?(pass ?-?word|pin code|save code|account key|card number)\\b|\\b(save code|account key) here\\b|\\bcvv\\b|\\bsocial security\\b|\\bwhere (do|does) (you|u) live\\b|\\b(what|which) school\\b`);
const COINS = /\bfree (coins|money)\b|\bcoins? (generator|hack|glitch|cheat)\b|\bunlimited (coins?|money)\b/;
const undigit = s => s.replace(/[a-z][a-z0134578]*[a-z]/g, w => { let o = ""; for (const c of w) o += DIG[c] || c; return o; });

function tokens(text) {
    const base = seen(text).replace(SAYING, " ").replace(/'/g, ""), out = new Set();
    for (const t of [base, base.replace(/([a-z])([A-Z])/g, "$1 $2")]) {          // (as it stands, and with a variable's humps apart: myList. fuCk is caught as it stands)
        let run = ""; const end = () => { if (run.length > 1) out.add(plain(run)); run = ""; };          // (f u c k → fuck)
        for (const w of t.split(/[^A-Za-z0-9@$!]+/)) { if (!/[A-Za-z]/.test(w)) continue; if (w.length === 1) { run += w; continue; } end(); out.add(plain(w)); }
        end();
    }
    out.delete(""); return [...out];
}
function rude(w0) {
    const w1 = w0.replace(FINE, "");
    for (const w of [once(w1), twice(w1)]) {
        if (!w) continue;
        if (SUB.some(x => w.includes(x)) || PRE.some(x => w.startsWith(x)) || TOK.has(w) || TOK.has(w.replace(/s$/, ""))) return true;
    }
    return /kkk|boob|fck/.test(w1);
}
// Letters the lists can read: Latin and Hebrew (a reviewer reads it). No look-alikes from other alphabets, nothing invisible, nothing that
// turns the direction of the text round, no letters in boxes. (A joiner or a variation mark only right beside a picture.)
const PICTURE = /\p{Extended_Pictographic}(\ufe0f|\u200d|[\u{1f3fb}-\u{1f3ff}]|\p{Extended_Pictographic})*/gu;
const LETTERS = /\p{Cf}|\p{Zl}|\p{Zp}|\p{Co}|\p{Cn}|[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u034f\u115f\u1160\u2800\u3164\uffa0\u{1f100}-\u{1f1ad}]|(?![\u0300-\u036f\u0591-\u05c7])\p{M}|(?![A-Za-z\u00aa\u00b5\u00ba\u00c0-\u024f\u1e00-\u1eff\u0590-\u05ff\ufb1d-\ufb4f])\p{L}/u;
/** For another short text other players read (space/moon/jar-rules.js): the same look at letters and words, not a second one. */
export { seen, tokens, rude, DIG };
export const hebrew = s => /[\u0590-\u05ff\ufb1d-\ufb4f]/.test(String(s));
/** One text a player typed that others will read. → "" or the reason. */
export function prose(text) {
    const s = String(text == null ? "" : text);
    if (LETTERS.test(s.replace(PICTURE, "*"))) return "letters";
    const f = seen(s).toLowerCase();
    if (tokens(s).some(rude) || STARS.test(f)) return "words";
    if (LINK.test(f) || PLACES.test(f) || PHONE_NO.test(f)) return "link";
    if (ASKS.test(f) || ASKS.test(undigit(f))) return "asks";
    if (COINS.test(f)) return "coins";
    return "";
}

// ── the app's name ──
const PHONE = new Set(["friends", "map", "jobs", "messages", "mystuff", "contacts", "camera", "apps", "radio", "wallet", "bank", "settings", "photos", "phone", "review", "thegrove", "grove", "workshop", "theworkshop", "pumpfinder", "ticketspoints", "notes"].map(A.norm));
const TAKEN_ANY = ["kumquat", "luluboats", "luluofficial", "appstore", "playstore"].map(A.norm), TAKEN_WORD = ["official", "verified", "admin", "moderator"], TAKEN_IS = new Set(["staff", "apple", "google", "admin", "mod"]);
/** → "" | "short" | "long" | "chars" | "taken" (it sounds like the phone's own) | prose()'s reasons */
export function nameWhy(name) {
    const n = String(name == null ? "" : name);
    if (n.trim().length < NAME_MIN) return "short";
    if (n.length > NAME_MAX) return "long";
    if (!/^[A-Za-z0-9][A-Za-z0-9 '.,&!?+:-]*$/.test(n) || / {2}| $/.test(n)) return "chars";
    const key = A.norm(n), T = tokens(n); if (TAKEN_ANY.some(w => key.includes(w)) || PHONE.has(key) || T.some(w => TAKEN_IS.has(w) || TAKEN_WORD.some(x => w.startsWith(x)))) return "taken";
    return prose(n);
}
const mildIn = text => tokens(text).filter(w => MILD.has(w) || MILD.has(w.replace(/s$/, "")));
export const nameKey = n => A.norm(n);
/** A reviewer's own few words to a maker. → the tidy text, or null when it can't be sent */
export function noteOf(s) { const t = String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, NOTE_MAX); return prose(t) ? null : t; }

// ── a whole app ──
/** Every text in the tree a player wrote, with its line: [text, line]. Words joined with .. are read joined up too. */
export function texts(ast) {
    const out = [], add = (s, ln) => { if (typeof s === "string" && s) out.push([s, ln || 0]); };
    const joined = e => (e.t === "str" ? e.v : e.t === "num" ? String(e.v) : e.t === "bin" && e.op === ".." ? joined(e.a) + joined(e.b) : " ");
    add(ast.name, ast.ln); add(ast.about, ast.ln); if (ast.icon) { add(ast.icon.glyph, ast.ln); add(ast.icon.colour, ast.ln); }
    const stack = ast.decls.slice(), inside = new Set();          // (a loop, not a function calling itself: a sum of 3,000 parts is a deep tree)
    while (stack.length) {
        const n = stack.pop();
        if (Array.isArray(n)) { for (const x of n) stack.push(x); continue; }
        if (!n || typeof n !== "object") continue;
        if (n.t === "str") add(n.v, n.ln);
        if (n.t === "bin" && n.op === ".." && !inside.has(n)) { for (let l = [n]; l.length;) { const x = l.pop(); for (const c of [x.a, x.b]) if (c && c.t === "bin" && c.op === "..") { inside.add(c); l.push(c); } } add(joined(n).slice(0, LIMITS.str), n.ln); }          // (a chain is read once, as one text)
        if (n.t === "note") add(n.text, n.ln);
        for (const k of ["name", "v", "i", "screen", "key"]) if (typeof n[k] === "string" && n.t !== "str" && n.t !== "sdk") add(n[k], n.ln);
        for (const k of ["params", "keys"]) if (Array.isArray(n[k])) for (const p of n[k]) add(p, n.ln);
        for (const k of Object.keys(n)) if (n[k] && typeof n[k] === "object" && k !== "params" && k !== "keys") stack.push(n[k]);
    }
    return out;
}
/** The table an app is checked against: every row, with an empty answer of its own shape behind it. */
const empty = g => (/^list/.test(g) ? [] : /^number/.test(g) ? 0 : /^\{/.test(g) ? {} : /^true/.test(g) ? false : null);
export const TABLE = new Map(SDK_ROWS.map(r => [r.name, Object.assign({}, r, { fn: () => empty(r.gives) })]));
const T_NAME = /\b(friends|messages|contacts|camera|wallet|bank|settings|phone|review|grove)\b/i;
const no = (why, ln, w, app) => ({ ok: false, why, ln: ln || 0, w: w || "", app: app || null, notes: [] });

export function inspect(src, sdk = TABLE) {
    const c = compile(src, sdk);
    if (!c.ok) return no("pip", c.error.ln, c.error.message);
    const a = c.ast, nw = nameWhy(a.name);
    const app = { name: a.name, glyph: a.icon ? a.icon.glyph.slice(0, 24) : "", colour: a.icon && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(a.icon.colour || "") ? a.icon.colour : "", about: String(a.about || "").trim(), perms: c.perms, uses: c.uses, tier: c.tier || 0, src: "" };
    if (nw) return no("name", a.ln, nw, app);
    if (app.about.length < 8 || app.about.length > ABOUT_MAX) return no("about", a.ln, app.about.length < 8 ? "short" : "long", app);
    const T = texts(a), notes = new Set(); let heb = false;
    for (const [s, ln] of T) { const w = prose(s); if (w) return no(w, ln, s.slice(0, 40), app); if (hebrew(s)) heb = true; for (const m of mildIn(s)) notes.add(m); }
    app.src = print(a);          // (the tree written out again: nothing the reader skipped can hide in what people see)
    if (app.src.length > LIMITS.src) return no("pip", 0, "This app is too long (" + Math.round(LIMITS.src / 1024) + " KB of Pip at most).", app);
    const again = compile(app.src, sdk); if (!again.ok) return no("pip", again.error.ln, again.error.message, app);
    const N = []; if (notes.size) N.push("Words to look at: " + [...notes].slice(0, 12).join(", "));
    if (heb) N.push("It has Hebrew in it: the word lists only read English.");
    // it opens: every game fact answers `nothing` and nothing of hers is allowed (the player who says no to everything)
    const rt = new Runtime(again.ast, { sdk, allow: () => false }); rt.open(); rt.render();
    const e = rt.herr || rt.err;          // (herr: what opening tripped over; drawing the screen after it clears err)
    if (rt.dead || (e && e.kind !== "runtime")) return no("opens", e ? e.ln : 0, rt.dead || e.message, app);
    if (e) N.push("When she says no to what it wants to see, it stumbles as it opens (line " + (e.ln || 1) + ").");
    // …and somebody plays with it for a moment: its timers, its first buttons
    let cut = null; for (let i = 0; i < 3 && !rt.dead; i++) { rt.tick_(1); if (rt.herr && rt.herr.kind === "limit") cut = cut || rt.herr; }
    for (let i = 0; i < 8 && !rt.dead; i++) { const v = rt.render(); if (!v.items.some(x => x.id === i) || !rt.handlers[i] || rt.handlers[i].bind) continue; rt.fire(i); if (rt.herr && rt.herr.kind === "limit") cut = cut || rt.herr; }
    if (rt.dead || cut) N.push("It was cut off for doing too much while it was used" + (cut && cut.ln ? " (line " + cut.ln + ")" : "") + ".");
    if (T_NAME.test(a.name)) N.push("Its name has a word of the phone's own in it.");
    rt.close();
    return { ok: true, why: "", ln: 0, w: "", app, notes: N };
}

/** What the Workshop says for each reason (the relay sends the reason; the words live here). */
export function say(r) {
    const at = r.ln ? "Line " + r.ln + ": " : "";
    switch (r.why) {
        case "pip": return at + r.w;
        case "opens": return "It stops as soon as it opens. " + at + r.w;
        case "name": return { short: "Give it a name of 3 letters or more.", long: `Keep the name to ${NAME_MAX} letters, so it fits on a phone.`, chars: "Use plain letters and numbers in the name.", taken: "That name sounds like part of the phone. Pick another one." }[r.w] || "That name can't go in the Grove. Pick another one.";
        case "about": return r.w === "short" ? "Tell people what it does: add an about line in the app's first card." : `Keep the about line to ${ABOUT_MAX} letters.`;
        case "words": return at + "a word there can't go in the Grove.";
        case "link": return at + "no links, phone numbers or other places to find people.";
        case "asks": return at + "an app can't ask people for something private.";
        case "coins": return at + "an app can't promise coins.";
        case "letters": return at + "use English or Hebrew letters.";
        case "same": return "Another app already has that name.";
        case "unchanged": return "It's the same as the one that is out there now.";
        case "account": return "Pick a username first: the Grove shows who made it.";
        case "rules": return "Say yes to the maker's rules first.";
        case "stopped": return "The reviewers have stopped new apps from you.";
        case "closed": return "The Grove isn't taking new apps right now.";
        case "busy": return "The reviewers are catching up. Try again later.";
        case "mine": return "You have as many apps in the Grove as you can. Take one out first.";
        case "first": return "Two at a time until your first one is in. Then you can send more.";
        case "today": return "That's a lot for one day. The reviewers will see the next one tomorrow.";
        case "review": return "A reviewer is looking at it. Wait for that first.";
        case "gone": return "That app isn't there any more.";
        case "offline": return "Can't reach the Grove right now. Try again in a bit.";
    }
    return "That didn't work. Try again in a bit.";
}
