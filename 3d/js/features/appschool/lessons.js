// features/appschool/lessons.js — 🌱 the lessons, as DATA (roadmap 82; pure: node tests play them too).
//
// A lesson is a list of beats. A beat says one thing and waits until the app HAS it (`done(c)` looks at the app, never at which button was
// pressed), so she may do things in any order, in her own words, and a beat she has already done passes by itself.
//
//   id · tab "try" | "steps" · say · done(c)
//   steps: card(c) → the card to touch (its line) · on = what she hears on that card's page · blanks = which blanks it shows ·
//          ideas = { blank: [words to tap] } · put "inside" | "after" = a step is added there · add = { say, want, ids } (the list to pick from)
//   try:   glow(c) → what to touch
//   far = what she hears on the other tab, over the bar's button (btn: it goes to the beat's tab) · enter(c) → new text (Yanky "helps")
//
// Voices: MRS. KERN — 74, dry, short sentences, in no hurry, never impressed. YANKY — the intern; he believes whatever an app tells him.
// She teaches one idea a lesson and never uses a word she hasn't shown.
import { PLACE } from "./data.js";
import { counts, keeps, brings, readChoice, toWords } from "./friendly.js";

export const KERN = "Mrs. Kern", YANKY = "Yanky the intern";

// ── looking at an app ──
const kids = n => (n.t === "if" ? n.arms.flatMap(a => a.body).concat(n.els || []) : n.body || []);
/** Every step under a list of them. */
export const all = list => (list || []).flatMap(n => [n, ...all(kids(n))]);
const call = n => (n.t === "do" && n.e.t === "sdk" ? n.e.name : "");
/** What a lesson knows about the app: screens' steps, the first words, the button, what happens in it. */
export function look(ast) {
    const vars = ast.decls.filter(d => d.t === "var").map(d => d.name), main = ast.decls.find(d => d.t === "screen"), here = main ? all(main.body) : [], top = main ? main.body : [];
    const words = n => (n && n.args && n.args[0] ? (n.args[0].t === "str" ? n.args[0].v : toWords(n.args[0], vars) || "") : "");
    const text = top.find(n => n.t === "ui" && n.k === "text") || null, button = here.find(n => n.t === "ui" && n.k === "button" && n.body) || null, inBtn = button ? all(button.body) : [];
    const iff = here.find(n => n.t === "if" && n.els) || null, said = list => (list || []).find(n => n.t === "ui" && n.k === "text") || null;
    return { ast, vars, name: ast.name, main, here, text, button, words, inBtn,
        textSays: words(text), buttonSays: words(button), pings: inBtn.some(n => call(n) === "map.ping"), sounds: inBtn.some(n => call(n) === "sound.play"),
        count: inBtn.map(counts).find(Boolean) || null, countCard: inBtn.find(n => n.t === "set") || null,
        kept: inBtn.map(keeps).find(Boolean) || null, brought: ast.decls.some(d => d.t === "on" && d.ev === "open" && d.body.some(brings)),
        shows: here.some(n => n.t === "ui" && n.args.some(a => mentions(a, vars))),
        iff, choice: iff ? readChoice(iff.arms[0].cond, vars) : null, yes: iff ? said(iff.arms[0].body) : null, no: iff ? said(iff.els) : null };
}
const mentions = (e, vars) => !!e && (e.t === "id" ? vars.includes(e.name) : e.t === "bin" ? mentions(e.a, vars) || mentions(e.b, vars) : false);
/** Words nobody has written yet (what a new step comes with). */
export const UNSAID = ["Hello", "Press me", "My App", "…"];
const fresh = s => !s || !s.trim() || UNSAID.includes(s);
const clip = (s, n = 46) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; };
const quoted = s => "“" + clip(s) + "”";

/** What she thinks of the words you picked. */
const REACT = {
    "Lost again?": "“Lost again?” It knows you.", "Where am I?": "“Where am I?” It should be asking you.", "Don't panic.": "“Don't panic.” That's how they'll know to panic.",
    "Take me home": "“Take me home.” Polite. Clear.", "Home, please": "“Home, please.” You were raised well.", "IMAAA!": "“IMAAA!” Honest.",
    "Buy a map.": "“Buy a map.” I'd say the same.", "Again? Really?": "“Again? Really?” That's me in the morning.", "Stay there. I'm sending Ima.": "“Stay there. I'm sending Ima.” Now I'm nervous.",
};
const react = s => REACT[s] || (s.length > 40 ? "That's a lot of words for somebody who's lost. Fine." : quoted(s) + " I'd read that.");

// ── the apps they start from (when she has none of her own to go on with) ──
export const APP1 = `app "My App"
icon "sparkle" "#7A6FD6"
about "Grown in the greenhouse at Kumquat Park."

screen main
  text "Hello", "big"
  button "Press me", "primary" do
  end
end
`;
export const APP2 = `app "Lost Again"
icon "pin" "#E8833A"
about "Grown in the greenhouse at Kumquat Park."

screen main
  text "Lost again?", "big"
  button "Take me home", "primary" do
    map.ping("home:ima")
  end
end
`;
export const APP3 = `app "Lost Again"
icon "pin" "#E8833A"
about "Grown in the greenhouse at Kumquat Park."

var count = 0

on open
  count = store.get("count", 0)
end

screen main
  text "Lost " .. count .. " times.", "big"
  button "Take me home", "primary" do
    map.ping("home:ima")
    count = count + 1
    store.set("count", count)
  end
end
`;

const btnCard = c => c.button && c.button.ln, textCard = c => c.text && c.text.ln;
const steps = o => Object.assign({ tab: "steps" }, o), tryIt = o => Object.assign({ tab: "try" }, o);

export const LESSONS = [
    // ── 1 ── words, and a button that does something ────────────────────────────────────────────────────────────────────
    {
        id: "home", name: "A button that takes you home", short: "Words and a button", app: APP1, icon: "pin",
        hello: ["An app starts as a seed. A pip. You put it in, you water it, and one day it does something.", "We'll make one. Three minutes. You'll need a thumb."],
        need: c => !!c.text && !!c.button,
        beats: [
            tryIt({ id: "press", say: "This is an app. It has one button. Press it.", glow: () => "#pwStage .pa-btn", done: c => c.pressed > 0 }),
            steps({ id: "inside", say: "", far: "Nothing happened. It doesn't know how to do anything yet.", btn: "Look inside", done: c => c.nav.tab === "steps" }),
            steps({ id: "words", say: "Every card is one step. It reads them from the top, like a recipe. Tap the one that says Hello.", far: "It's all in the cards.", btn: "Look inside",
                card: textCard, on: "What does it say to somebody who's lost? Pick one, or write your own. Then Save.", blanks: ["a0"], ideas: { a0: ["Lost again?", "Where am I?", "Don't panic."] },
                done: c => !fresh(c.textSays) }),
            steps({ id: "label", say: c => react(c.textSays) + " Now the button. Tap its card.", card: btnCard, on: "What's on the button? Somebody lost has no time to read.", blanks: ["a0"],
                ideas: { a0: ["Take me home", "Home, please", "IMAAA!"] }, done: c => !fresh(c.buttonSays) }),
            steps({ id: "does", say: c => (c.sounds ? "A nice noise. You're still lost, but it's a nice noise. Tap the button's card and give it one more step." : react(c.buttonSays) + " It still does nothing. Tap its card again."),
                card: btnCard, on: "What it says is fine. Now a step inside it: that's what happens when somebody presses.", put: "inside", blanks: ["a0"],
                add: { say: "What should happen? “Show me the way” sounds right.", want: "ping", ids: ["ping", "radio", "sound"] }, done: c => c.pings }),
            tryIt({ id: "works", say: "Now press it.", out: "See the new card inside the button? “Show the way to Ima's house.” Go and try it.", glow: () => "#pwStage .pa-btn", done: c => c.did("map.ping") }),
            steps({ id: "name", say: "The card on top is the app itself. Tap it.", far: "Your Map shows the way home now. Your button did that. One thing is missing: a name.", btn: "Give it a name", card: c => c.ast.ln,
                on: "A name, a picture, a color. Then Save. Take your time. Mine took a year.", blanks: ["name", "glyph", "colour"], ideas: { name: ["Lost Again", "Take Me Home", "Find Lulu"] }, done: c => !fresh(c.name) }),
        ],
        bye: c => `“${c.name}.” It's an app, it works, and it's ${PLACE.have}. You made that.`,
        yanky: c => [["yanky", `It says ${quoted(c.textSays)} …How does it KNOW?`], ["yanky", "It's showing me the way to your mother's house. I'll go. Should I bring something?"], ["kern", "Sit down, Yanky."]],
    },
    // ── 2 ── it remembers ───────────────────────────────────────────────────────────────────────────────────────────────
    {
        id: "remember", name: "It remembers", short: "A number it keeps", app: APP2, from: "home", icon: "clock",
        hello: ["Yanky pressed your button all morning. I asked the app how many times. It had no idea.", "It has no memory. We'll give it one. It only has to hold one number."],
        need: c => !!c.text && !!c.button,
        beats: [
            steps({ id: "count", say: "Tap the button's card. When it's pressed, one more thing should happen.", far: "How many times was it pressed? It has to count.", btn: "Look inside", card: btnCard, on: "One more step inside it.", put: "inside", blanks: ["a0"],
                add: { say: "“Count one more.” That's the one.", want: "count", ids: ["count", "sound", "radio"] }, done: c => !!c.count }),
            steps({ id: "show", say: "Two new cards. “Count” adds one. “Remember”, near the top, is the number itself. Now show it: tap the card with your words.", far: "It counts, but nobody can see it.", btn: "Look inside", card: textCard,
                on: "Pick one. Where it says {count}, the number goes. In your own words, “+ count” puts it there.", blanks: ["a0"], ideas: { a0: ["Lost {count} times.", "That's {count} times now.", "{count}. And counting."] }, done: c => c.shows }),
            tryIt({ id: "three", out: "Good. Go and try it.", say: c => ["Press it three times.", "One. “1 times.” It's an app, not an English teacher.", "Two. Somebody should hold your hand."][Math.min(2, c.pressed)], glow: () => "#pwStage .pa-btn", done: c => c.pressed >= 3 }),
            tryIt({ id: "forget", say: "It counts. Now close the app and open it again: that's “Start again”. Let's see what it remembers.", glow: () => `[data-do="restart"]`, done: c => c.opened > 0 || !!c.kept }),
            steps({ id: "keep", say: "Every time it counts, it should write the number down. Tap the Count card.", far: "Zero. It only remembers while it's open, like a man you sent to the store. So it has to write the number down.",
                btn: "Look inside", card: c => c.countCard && c.countCard.ln, on: "Here it goes up by one. What comes right after that? Add a step after it.", put: "after", blanks: [],
                add: { say: "“Keep it for next time.” That's the one.", want: "keep", ids: ["keep", "sound", "radio"] }, done: c => !!c.kept && c.brought }),
            tryIt({ id: "still", out: "“Keep” writes the number down. “When it opens”, near the top, brings it back. Try it.", say: c => (c.pressed ? "Now start it again." : "Press it a few times."),
                glow: c => (c.pressed ? `[data-do="restart"]` : "#pwStage .pa-btn"), done: c => c.pressed > 0 && c.opened > 0 }),
        ],
        bye: () => "It still knows. It'll know tomorrow, too. That's the difference between your app and Yanky.",
        yanky: c => [["yanky", `${quoted(c.shown || c.textSays)} That wasn't me. That was her. I want my own number.`], ["kern", "You press it from now on. Every press is yours."], ["yanky", "…I don't like it anymore."]],
    },
    // ── 3 ── a choice ───────────────────────────────────────────────────────────────────────────────────────────────────
    {
        id: "choose", name: "It makes up its mind", short: "If this, then that", app: APP3, from: "remember", icon: "swap",
        hello: ["Your app says the same thing to everybody. The first time and the fiftieth.", "I raised six children. You don't say the same thing the fiftieth time."],
        need: c => !!c.text && !!c.button && !!c.countCard,
        beats: [
            steps({ id: "if", say: "Tap the card with your words. The question goes under it.", far: "It needs a question to ask itself.", btn: "Look inside", card: textCard, on: "The words are fine. Add a step after it.", put: "after", blanks: ["a0"],
                add: { say: "“If, otherwise.” It says one thing or the other, never both.", want: "ask", ids: ["ask", "text", "icon"] }, done: c => !!c.iff }),
            steps({ id: "ask", say: "Tap the If card. It's waiting for a question.", card: c => c.iff && c.iff.ln, on: "This is the question. Is count more than 3? Pick another one, or leave it. Then Save.", blanks: ["what", "op", "val"],
                done: c => !!c.choice && !c.choice.fresh }),
            steps({ id: "yes", say: "Under the If is what it says when the answer is yes. Tap that Text.", card: c => (c.yes ? c.yes.ln : c.iff && c.iff.ln), on: c => (c.yes ? "Lost again, and again, and again. What does it tell you?" : "Put some words inside the If."),
                put: c => (c.yes ? null : "inside"), blanks: ["a0"], add: { say: "Text. Words are cheap.", want: "text", ids: ["text", "icon", "sound"] }, ideas: { a0: ["Buy a map.", "Again? Really?", "Stay there. I'm sending Ima."] },
                done: c => !!c.yes && !fresh(c.words(c.yes)) }),
            steps({ id: "no", say: c => react(c.words(c.yes)) + " And when the answer is no? The Text under Otherwise.", card: c => (c.no ? c.no.ln : c.elseLn), on: c => (c.no ? "The first few times you can be nice." : "Words again. Inside the Otherwise."),
                put: c => (c.no ? null : "inside"), blanks: ["a0"], add: { say: "Text again.", want: "text", ids: ["text", "icon", "sound"] }, ideas: { a0: ["It happens.", "You're doing fine.", "Everybody gets lost once."] },
                done: c => !!c.no && !fresh(c.words(c.no)) }),
            steps({ id: "oops", enter: c => c.src.replace(/^(\s*)([A-Za-z_]\w*) = \2 \+ /m, (x, sp, v) => { const w = typo(v); return `${sp}${w} = ${w} + `; }),
                broken: "Wait. Yanky wanted to help. He helped. Now it won't run at all. Red isn't angry: it knows where. Ask it.", say: "The red card. That's where Yanky was. Tap it.",
                card: c => c.countCard && c.countCard.ln, on: c => `There is no “${(c.countCard && c.countCard.target.name) || "that"}”. He can't spell. Tap the right one and Save.`, blanks: ["which"], done: c => c.ok }),
            tryIt({ id: "flip", out: "Mended. One wrong word and the whole app stopped. That happens to everybody, every day. Try it.",
                say: c => (c.choice && c.choice.what.startsWith("fact:") ? "Press it. It looks outside before it answers you." : c.sees(c.words(c.yes)) && !c.pressed ? "It's had enough of you already. Press it once more." : "Press it until it changes its mind."),
                glow: () => "#pwStage .pa-btn", done: c => c.pressed > 0 && (c.sees(c.words(c.yes)) || (!!c.choice && c.choice.what.startsWith("fact:")) || c.pressed >= 12) }),
        ],
        bye: () => "It looked, and it decided. That's all thinking is. Don't tell the engineers.",
        yanky: c => [["yanky", `${quoted(c.words(c.yes))} …It's upset with me. What did I do?`], ["kern", "It's an If, Yanky. It isn't upset."], ["yanky", "Tell it I'm sorry anyway."]],
        after: "Now change something I didn't tell you to. Make the 3 a 1. Give the button a sound. Add another button. If it goes red, you know what to do.",
    },
];
export const lesson = id => LESSONS.find(l => l.id === id) || null;
/** count → cuont (two letters the wrong way round; never a name the app already has). */
export const typo = v => (v.length > 3 && v[1] !== v[2] ? v[0] + v[2] + v[1] + v.slice(3) : v + "t");
