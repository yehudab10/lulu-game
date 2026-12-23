// features/bigidea/ways.js — 🚪 WAYS IN FROM THE WORLD (roadmap 88, step 2), not only the phone:
//   the mayor's desk    a pad: BY ORDER OF THE MAYOR ______. Hers if she's the mayor; if she isn't, nobody's looking (City Hall)
//   an empty front      FOR LEASE: a row on Mr. Gelbfish's menu · CLOSED FOR GOOD: its own ✋ → what should it be?
//   somebody unhappy    a person she knows walks up and asks her for something (react's situations: they have a name, a face and a
//                       wish) → "I'll do it" opens the sentence with their wish in it, still hers to change
//   the Don             his cousins helped her once: Moishe remembers it for him
//   somebody else's idea   whoever's against it asks her to say no with them
// Children only ever ask for a parade. Nobody asks for anything on Shabbos.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { LOBBY_BUILDERS } from "../cityhall/lobby.js";
import { LEASE_ACT } from "../storefronts/index.js";
import { LANDLORD_ROWS } from "../playershops/index.js";
import { LOOKS } from "../react/walkup.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import { STREET } from "./notice.js";
import { PL, streetCoords, toLocal } from "../town/plan.js";

const ok = () => E.live() && !E.holy();
const open = o => { try { return !!(ctx.bigidea && ctx.bigidea.open(o)); } catch (e) { return false; } };
/** The street she's standing on, as a WHERE id ("" = none of ours). */
export function whereNow(p) {
    const T = ctx.town; if (!p || !T || !T.active) return ""; const L = toLocal(p.x, p.z, {}); let b = "", bd = 16;
    for (const st of PL.STREETS) { const c = streetCoords(st, L.x, L.z, {}); if (c.along > st.a0 - 6 && c.along < st.a1 + 6 && Math.abs(c.d) < bd) { bd = Math.abs(c.d); b = st.name; } }
    return Object.keys(STREET).find(k => STREET[k] === b && I.WHERE[k].town === T.id) || "";
}

// ── the pad on the mayor's desk ──
LOBBY_BUILDERS.push((rt, B, info) => {
    if (!ok() || !I.WHERE[info.town]) return;
    const x = info.MO + 0.98, z = -1.22; B.box(0.3, 0.02, 0.4, "#FFF59D", x, 0.815, z); B.box(0.3, 0.012, 0.05, "#C62828", x, 0.832, z - 0.16); const pen = B.box(0.018, 0.018, 0.24, "#7B1FA2", x + 0.21, 0.82, z + 0.02); pen.rotation.y = 0.5;
    rt.hot({ id: "bigidea", x, z: -0.5, r: 0.62, label: () => (E.world(info.town).mayor ? "💡 Write on the order pad" : "💡 Write on the mayor's order pad"), enabled: ok,
        action: async r => {
            const mayor = E.world(info.town).mayor, i = await r.choose("Lulu", mayor ? "\"By order of the mayor…\" and then an empty line. That's my line." : "\"By order of the mayor…\" and then an empty line. And a pen. And nobody's looking.", [mayor ? "💡 Fill it in" : "💡 Fill it in for him", "‹ Leave it"], { emoji: "💁‍♀️", color: "#E91E63" });
            if (i === 0) later(() => open({ where: info.town, how: "order", lead: "rules" }));
        } });
});
// ── a FOR LEASE front ──
LEASE_ACT.push(f => { const w = ok() && f && f.door ? whereNow(f.door) : ""; return w && open({ do: "open", where: w, lead: "money" }); });

LANDLORD_ROWS.push({ label: "💡 Put something here nobody's tried", act: f => later(() => { const w = ok() ? whereNow(f.ap || f.door || f) : ""; open({ do: "open", where: w || undefined, lead: "money" }); }) });

// ── people who want something ──
/** Who asks (react's cast, by their own look), what they say, and the wish in it. */
export const ASKS = [
    { id: "rent", who: "feldman", hook: "Lulu! You're young. You have a phone. Do something.", ask: "My rent went up again. The landlord says it's because of \"the market.\" I go to the market. They have onions. What do ONIONS have to do with my bathroom?", idea: ["freeze", "rents", "midwood", "own"], yes: "Freeze it? Like FISH? …I'll take it. I'll tell the whole third floor." },
    { id: "hut", who: "moti", hook: "Lulu. Quick. Before they see us talking.", ask: "Kugel Hut. You've seen it? It comes out of a TUBE. A man asked me today if MY pizza comes out of a tube. I had to sit down.", idea: ["close", "kugelhut", "mw_j", "own"], yes: "You'd do that? For pizza? I'm going to cry, and then I'm going to give you a knot." },
    { id: "bench", who: "pincus", hook: "You. With the car. Come here. Not so close.", ask: "Everybody sits on my bench. Yesterday there was a STROLLER on it. Not a person. A stroller. Somebody should stand next to it. A guard. With a hat.", idea: ["guard", "bench", "mw_j", "own"], yes: "Hm. Good. Tell him no talking." },
    { id: "horns", who: "grossman", hook: "Excuse me! EXCUSE ME! …See? You can't hear me. That's the problem.", ask: "The horns. From six in the morning. I answer them now. I open the window and I say \"WHAT.\" And they never tell me WHAT.", idea: ["ban", "horns", "midwood", "crowd"], yes: "No horns! I'll be able to hear my wife. Give me a day to think about it." },
    { id: "slice", who: "chaim", hook: "Lulu! I had a thought. I was hungry when I had it.", ask: "What if pizza was free? Just on Tuesdays. I'm not asking for ME. I'm asking for a man who looks like me.", idea: ["free", "slice", "midwood", "own", { tue: 1 }], yes: "I'm going to go stand in line now. It's only Sunday. I want a good spot." },
    { id: "watch", who: "ostrow", hook: "Miss. A word. Off the record. The record's full.", ask: "I have four men, and one of them is on the roof looking for his other glove. Somebody should walk around at night with a flashlight. Not me. I need my eight hours.", idea: ["fund", "nightwatch", "midwood", "own"], yes: "Thank you. If anybody asks, I thought of it. If it goes badly, you did." },
    { id: "truck", who: "gold", hook: "Shhh. SHHH. She just went down.", ask: "The garbage truck. At FIVE. It goes backwards down my whole street, and it BEEPS. I've been awake since March.", idea: ["ban", "earlytrash", "midwood", "crowd"], yes: "If it works I'm naming a nap after you." },
    { id: "parade", who: "yanky", hook: "Lulu! Lulu! Lulu! LULU!", ask: "Can there be a parade? For what? For NOTHING! A parade for nothing! With a drum! Can there be a drum?", idea: ["throw", "parade", "mw_j", "own"], yes: "I'M GOING TO TELL EVERYBODY. I'm going to tell them in ORDER." },
    { id: "up", who: "lefkowitz", hook: "Lulu, sweetheart. You look like a person who understands ceilings.", ask: "The rents here are a tragedy. A TRAGEDY. A man pays the same as last year and he's not even embarrassed. A small raise. Tiny. You'd be doing it for the stairs.", idea: ["raise", "rents", "midwood", "own"], yes: "I didn't ask you anything. You thought of it. I was never on this corner." },
];
const toIdea = a => I.clean({ do: a.idea[0], what: a.idea[1], where: a.idea[2], how: a.idea[3], seed: 1 + Math.floor(I.roll(a.id, E.S.next) * 1e9), opts: a.idea[4] || {} });
const has = a => E.S.runs.some(r => E.ON(r) && r.idea.do === a.idea[0] && r.idea.what === a.idea[1]);
/** The person who asks her to say no to somebody else's idea: the one it hurts most, if she knows them by sight. */
const CAST = { tenants: "feldman", shops: "moti", grump: "pincus", captain: "ostrow", landlords: "lefkowitz", parents: "gold" };
export function plea() { const r = E.theirs(E.hereTown()).find(x => x.st === "on" && !x.asked); if (!r) return null; const v = I.voices(r.idea, E.worldOf(r)).find(x => x.score < -1 && CAST[x.who] && x.who !== r.by); return v ? { r, v, who: CAST[v.who] } : null; }
function rows() {
    const R = ctx.react; if (!R || !R.add) return;
    for (const a of ASKS) R.add({ id: "big_" + a.id, chain: "bigidea", thread: "bigidea", who: a.who, where: "street", town: "midwood", once: false, cooldown: 300, weight: 2,
        when: () => ok() && E.going().length < 2 && !has(a), hook: a.hook, ask: a.ask,
        choices: [{ key: "yes", label: "💡 \"I'll do something about it\"", say: a.yes, marks: { trusted: 1 } }, { key: "no", label: "🤷 \"What can I do?\"", say: "That's what everybody says. Then somebody does it, and it's never the person you want." }] });
    let P = null;
    R.add({ id: "big_plea", chain: "bigidea", thread: "bigidea", who: () => (P || (P = plea()) || { who: "pincus" }).who, where: "street", once: false, cooldown: 90, weight: 3, when: () => ok() && !!(P = plea()),
        hook: () => (P ? `Did you hear what ${P.r.name} wants?` : "Never mind."), ask: () => (P ? `${I.cap(I.gist(P.r.idea))}. ${I.cap(I.WHERE[P.r.idea.where].say)}. ${P.v.say} Say no with me.` : "It's nothing."),
        choices: [{ key: "no", label: "✍️ \"No to that. Where do I sign?\"", say: "Here. And here. And here. The last one's for my cousin." }, { key: "yes", label: "🤔 \"I kind of like it\"", say: "You LIKE it. …I'm going to walk away now. Slowly. So you can change your mind." }] });
    if (R.addPerson) R.addPerson("moishe", { name: "Moishe, a cousin of the Don's", icon: "🕴️", color: "#263238", group: "street", nature: ["tough"], at: "wherever you are" });
    LOOKS.moishe = LOOKS.moishe || ["npcMan", { Top: "#212121", Bottom: "#212121", Hair: "#212121" }];
    R.add({ id: "big_don", chain: "bigidea", thread: "bigidea", who: "moishe", where: "street", once: false, cooldown: 45, weight: 5, when: () => ok() && (E.S.don | 0) > 0,
        hook: "The Don says hello. That was the hello.", ask: "He helped you with a thing. Now HE has a thing. His mother's birthday. He'd like a cake. A tall one. He'd like you to like the cake.",
        choices: [{ key: "pay", label: "🎂 Pay for the cake", cost: 150, say: "He'll be touched. He doesn't like being touched. But he'll be touched." },
            { key: "no", label: "😬 \"I already sent a card\"", say: "A card. …I'll tell him. I'll tell him from the hallway." }] });
    on("react:choice", e => {
        if (!e || !/^big_/.test(e.id)) return; const a = ASKS.find(x => "big_" + x.id === e.id);
        if (a && e.key === "yes") later(() => open({ idea: toIdea(a) }));
        if (e.id === "big_plea" && P) { P.r.asked = 1; E.answerTheirs(P.r, e.key === "no" ? "sign" : "yes"); P = null; saveSoon(); }
        if (e.id === "big_don") { E.S.don = Math.max(0, (E.S.don | 0) - 1); if (e.key === "no") snub(); saveSoon(); emit("bigidea:don", { paid: e.key === "pay" }); }
    });
}
/** She said no to the Don: one of her own ideas gets a new enemy (it can be talked to, like any other). */
function snub() { const r = E.S.runs.find(x => x.st === "on" && !x.by && !x.fights.some(f => f.who === "family" && f.left)); if (r) r.fights.push({ who: "family", name: I.faceOf("family", r.town), k: "herring", at: r.b + 1, left: I.FIGHTS.herring.beats, push: 5, on: 0 }); }
/** …once nobody's talking any more. */
function later(fn, n = 0) { setTimeout(() => { if (n > 60) return; if (ctx.dialogOpen || ctx.paused || !["playing", "footRun", "interior"].includes(ctx.state)) return later(fn, n + 1); fn(); }, 350); }
on("boot", () => setTimeout(rows, 0));
