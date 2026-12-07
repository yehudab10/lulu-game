// features/react/talks.js — 🗣️ STANCES WIRED INTO TALKS THAT EXIST (a few lines in each owner's file call these; nothing
// here rewrites them). Every outcome = ctx.react.resolve (the person's nature + what they know of her) — never a dice roll.
//   • Sal's haggle (dealers/haggle.js asks `haggle`)        → the price moves (never under his floor) or his patience
//   • the traffic stop (law/bust.js asks `stop`)            → let off or the ticket, in the officer's words
//   • Big Schlomo at the bar's door (interiors/bar.js asks `bouncer`) → a word, a warning, a story
//   • City Hall's Permits window (its own hook, lobby.js › addWindowHook — no edit there): pull rank → the permit waved
// Lines: [her line, his answer when it lands, his answer when it doesn't].
import { ctx } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { addWindowHook } from "../cityhall/lobby.js";
import { NOT_NOW } from "./data.js";
import { person } from "./cast.js";

export const LINES = {
    sal: {
        kind: ["Sal, you've been so good to me. Help a girl out?", "Help a girl? For a girl with manners — a little off. Don't tell my wife.", "Manners don't pay the lot rent, sweetheart."],
        rank: ["Do you know who I am, Sal?", "I KNOW who you are. That's why it's this price and not the other price.", "Everybody's somebody. The sticker's the sticker."],
        truth: ["Honestly? That suit is a crime, Sal.", "HA! You're right! My wife picked it. For honesty, a little off.", "…I wore this suit to my daughter's wedding. You know what? Leave. Then come back."],
        threaten: ["Nice showroom. Shame if the reviews said otherwise.", "…Okay. Okay. Easy. A little off. Smile for the cameras.", "Threaten ME? I've been threatened by better. By my MOTHER-IN-LAW."],
    },
    trafficCop: {
        rank: ["Officer, do you know who I am? Captain Ostrow's a personal friend.", "Ostrow's friend, huh? …Get outta here. Tell him Dombrowski says hi.", "Then you can tell your friend the Captain all about your ticket."],
        truth: ["Honestly? Your mustache is doing a lot of work, officer.", "…It IS doing a lot of work. Okay, that's fair. Go. Slowly.", "And YOUR breath is doing a lot of work. Step out of the car."],
    },
    schlomo: {
        kind: ["You're doing a great job, Schlomo. Really.", "…Nobody says that. Okay. A tip: the guy in the hat counts cards at darts. Don't play him.", "Flattery. I get flattery all night. Move along, sweetheart."],
        blunt: ["What's the deal with this place, Schlomo?", "The deal: Sol waters the whiskey, I water the plants. Everybody's happy.", "The deal is you're blocking my door."],
        threaten: ["Move, or else.", "…Or else WHAT? …Okay, you have a look. I'll move. A little.", "*he laughs for a full ten seconds* Cute. Go sit down."],
        truth: ["You look like a refrigerator with a mustache, Schlomo.", "HA! My mother says the same! A NICE refrigerator. You're alright.", "My mother picked this mustache. Go home, kid."],
        rank: ["Do you know who I am?", "The lady with the plaque! Sol, she's in. She was always in, but now she's IN.", "The door doesn't care who you are. The door is a door."],
        bribe: ["(slip him an envelope)", "…I didn't see that. You didn't see that. Your table's by the window.", "Put that away before Sol sees. I'm a professional."],
    },
    teitelbaum: {
        kind: ["You must be so busy. I'll be quick, I promise.", "…That's nice. Nobody's nice at this window. I'll do the boring parts with you.", "Everybody's quick. Form 14-C, three copies."],
        blunt: ["Can we skip the triplicate?", "Skip it? No. But I'll stamp it fast. Fast is a gift.", "Skip? SKIP? I'm putting you at the back of the line. The line is you."],
        rank: ["Do you know who I am? The mayor's a friend.", "…The mayor's friend. Of course. Sign here — I'll walk it through myself.", "The mayor's friends fill in forms too. He fills in four."],
        bribe: ["(slide an envelope under the glass)", "…I'll pretend that was a donation to the coffee fund. Sign here.", "Is that an ENVELOPE? I'm writing that down. In triplicate."],
        lie: ["My lawyer says I don't need the form.", "Your lawyer's right, for once. …No he's not. Form.", "Your lawyer is my nephew. He says you do."],
    },
};
const line = (who, id, k) => { const L = LINES[who] && LINES[who][id]; return L ? L[k] : ""; };

/** A stance menu with `who`: opts { ask, only, bribe, io: { say, choose }, o (dialog opts), lines } → { id, ok } | null (not now). */
export async function talk(who, opts = {}) {
    const R = ctx.react;
    if (!R || !R.on) return null;
    const P = person(who), o = Object.assign({ emoji: P.icon, color: P.color }, opts.o || {});
    const io = opts.io || { say: (n, t, x) => say(n, t, x), choose: (n, t, l, x) => choose(n, t, l, x) };
    const S = R.stances(who, { only: opts.only, bribe: opts.bribe });
    // 🤝 landing 5: what they owe her can be called in right here (one per talk: the first that applies)
    const fav = (R.favours ? R.favours(who) : [])[0];
    if (!S.length && !fav) return null;
    const labels = S.map(s => `${s.icon} ${s.label}`);
    if (fav) labels.unshift(`🤝 Call in a favour: ${fav.label}`);
    const i = await io.choose(P.name, opts.ask || "Well?", labels.concat(NOT_NOW), o);
    if (i < 0 || i >= labels.length) return null;
    if (fav && i === 0) {
        const f = R.ask(who, fav.id);
        await io.say(P.name, f ? (f.said || "Okay, okay. We're square.") : "Not now, sweetheart.", o);
        return { id: "favour", ok: !!f, fav: f };
    }
    const id = S[i - (fav ? 1 : 0)].id;
    const r = R.resolve(id, who, { bribe: id === "bribe" ? opts.bribe : 0 });
    const L = (opts.lines || LINES[who] || {})[id];
    if (L) { await io.say("Lulu", L[0], { emoji: "👧", color: "#E91E63" }); await io.say(P.name, r.ok ? L[1] : L[2], o); }
    return { id, ok: r.ok, broke: !!r.broke };
}

/** Sal's haggle: a stance round. → { offer, patience } (the new number on the table; patience change). */
export async function haggle(who, id, { sticker, floor, offer, say: sal }) {
    const R = ctx.react;
    const r = R.resolve(id, who);
    const L = LINES[who] && LINES[who][id];
    if (L) { await say("Lulu", L[0], { emoji: "👧", color: "#E91E63" }); await sal(r.ok ? L[1] : L[2]); }
    const OFF = { kind: 0.02, rank: 0.04, truth: 0.03, threaten: 0.05 };
    if (r.ok) return { offer: Math.max(floor, Math.round(offer - sticker * (OFF[id] || 0.02))), patience: 0, ok: true };
    if (id === "truth") { try { R.did("saidItSal", { wild: 1 }, [who]); } catch (e) { /* */ } }
    return { offer, patience: id === "threaten" ? -9 : -1, ok: false };
}

/** The traffic stop: she played a stance. → { ok, title, lines: [[who, text]] } (bust.js plays the lines). */
export function stop(id) {
    const R = ctx.react;
    const r = R.resolve(id, "trafficCop");
    const L = LINES.trafficCop[id] || ["…", "Go.", "License and registration."];
    return { ok: r.ok, title: r.ok ? (id === "rank" ? "FRIENDS IN HIGH PLACES" : "HONEST TO A FAULT") : (id === "rank" ? "NAME-DROPPED. BADLY." : "SAID IT OUT LOUD"), lines: [["lulu", L[0]], ["cop", r.ok ? L[1] : L[2]]] };
}

/** Big Schlomo at the door: a stance menu instead of one line (when this is on). → true when handled. */
export async function bouncer(rt) {
    const R = ctx.react;
    if (!R || !R.on) return false;
    const who = rt.byId && rt.byId.bouncer;
    if (R.useFlag && R.useFlag("door")) { await rt.say("Big Schlomo", "For you? The door's open. No questions. We're square.", { person: who }); return true; }
    if (R.cold && R.cold("schlomo")) { await rt.say("Big Schlomo", "You. The one who forgot what she owed. The door remembers.", { person: who }); return true; }
    const res = await talk("schlomo", { ask: "Big Schlomo looks down at you. Way down. \"Yeah?\"", bribe: 10, only: ["kind", "blunt", "threaten", "truth", "rank", "bribe"],
        io: { say: (n, t, o) => rt.say(n, t, Object.assign({}, o, n === "Lulu" ? {} : { person: who })), choose: (n, t, l, o) => rt.choose(n, t, l, Object.assign({}, o, { person: who })) } });
    if (!res) { await rt.say("Big Schlomo", "Then I'm watching the door. It's a good door.", { person: who }); }
    return true;
}

// ── 🏛️ City Hall's Permits window: "talk my way past the forms" (golden rule 13: an offer on the window's own menu) ──
const step0 = () => { try { return (ctx.cityhall && ctx.cityhall.permits && ctx.cityhall.permits.open() || []).some(p => p.step === 0); } catch (e) { return false; } };
addWindowHook("permits", async (rt, who, name) => {
    const R = ctx.react;
    if (!R || !R.on || !step0()) return false;
    const o = { emoji: "📝", color: "#6D4C41", person: who };
    // (a stamp she asked for by phone, earlier: it's waiting at the window)
    if (R.useFlag && R.useFlag("stamp")) {
        try { if (ctx.cityhall.permits.wave()) { await rt.say(name, "Ah — the one Mrs. Teitelbaum owes. *stamp*. We're square.", o); return true; } } catch (e) { /* */ }
    }
    const res = await talk("teitelbaum", { ask: "Permits. You want to TALK? People don't talk here. They fill in.", bribe: 20, only: ["kind", "blunt", "lie", "bribe", "rank"],
        io: { say: (n, t, x) => rt.say(n === "Lulu" ? n : name, t, n === "Lulu" ? x : o), choose: (n, t, l) => rt.choose(name, t, l, o) } });
    if (res && res.ok && (res.id === "rank" || res.id === "bribe" || (res.id === "favour" && res.fav && res.fav.flag === "stamp"))) {
        try { if (ctx.cityhall.permits.wave()) { await rt.say(name, "*stamp* *stamp* *stamp* Done. Don't tell the other windows.", o); return true; } } catch (e) { /* */ }
    }
    return res ? false : true;          // (a kind word / straight talk: then the form, as always — she still gets her permit)
}, 11, () => (ctx.react && ctx.react.on && step0() ? "🗣️ Talk my way past the forms" : null));

