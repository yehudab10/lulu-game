// features/connect/standing.js — 🫱 THE PEOPLE WHO DEPEND ON HER, as data (ci/polish-connect). Owning ten houses was ten rows in
// a phone: she never met a tenant. Now somebody she says hi to IS one: a tenant, a customer, an employee, a shareholder, the
// boy who lost a dollar in her machine. (Not news: it stays true as long as she owns it. What just HAPPENED is tales.js.)
//   urgent: true = it's on everybody's mind (her picture on the precinct's board, a payment that didn't come): it goes before the news
//   { id, has(c) → truthy while it's so (an object's fields fill the line's {holes}), say: { any | kind: [lines] } }
// One of these at most every TUNE.standGap in talk.js, a different one each time. Words only: nobody pays, nobody bills.
// `c` = connect's C + been. A getter that throws = not so. ≤ 130 characters a line.
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";

const f = id => (save3d.f && save3d.f[id]) || {};
const homes = () => (ctx.realestate ? ctx.realestate.owned().filter(h => !h.lost) : []);
const tenants = () => { const mine = new Set(homes().map(h => h.id)); return Object.entries(f("realestate").rent || {}).filter(([id, r]) => mine.has(id) && r && r.tenant != null); };
const shops = () => (ctx.playershops && ctx.playershops.mine ? ctx.playershops.mine() : []);

const behind = () => Object.values((f("bank").book || {}).loans || {}).find(l => l && l.missed > 0 && l.due > 0);
const carLoan = () => Object.values((f("bank").book || {}).loans || {}).find(l => l && l.kind === "car" && !(l.missed > 0) && l.paid < l.total);
const lives = (c, town) => { const a = ctx.home && ctx.home.startAt; return !!a && a.town === "lakewood" && c.town === town && { street: String(a.label || "your street").replace(/^\d+\s*/, "") }; };

export const STANDING = [
    { id: "wanted", urgent: true, has: () => ctx.law && ctx.law.warrants && ctx.law.warrants.length, say: {
        law: ["You're on that board. Right there, bottom left. And you're standing HERE. The fines window is right there, sweetheart.",
            "I'm looking at your picture, and I'm looking at you. It doesn't do you justice. Justice is at the window. Pay it."],
        ima: ["There's a picture of you at the precinct. Mrs. Glick saw it. It's not even a good one. Go, pay, take it DOWN.", "The police called. HERE. I told them you moved to Peru. Go settle it before I have to buy a hat."],
        food: ["Two officers had lunch here and asked about you. I said, who? Eat fast.", "Your picture's at the precinct. You want that to go? I'm only saying, everything's better to go."],
        money: ["I can't lend a pen to somebody on that board. It's policy. It's a very specific policy. It has your name."],
        hall: ["You're on the board at the precinct. We're not supposed to stamp anything for the board. I didn't see you. Next."],
        bar: ["Your face is up at the precinct. You sit in the back. The back is where we put the faces."],
        any: ["I saw your picture at the precinct! You look taller. On the board you look like you're sorry.", "Aren't you WANTED? My husband hasn't been wanted in thirty years.",
            "You're on the board next to Bigfoot! He's two hundred coins. What are YOU?"] } },
    { id: "behind", urgent: true, has: () => behind() && true, say: {
        ima: ["The bank called. They were very polite. That's how you know. Pay it, Lulu."],
        money: ["You're a payment behind. I don't judge. The computer judges. It made a sound."] } },
    { id: "landlady", has: () => tenants().length, say: { any: [
        "You're my LANDLADY! The faucet drips. I'm not complaining. It drips in rhythm. We've started to dance.",
        "I rent from you! It's a lovely house. The closet door opens by itself at night. We named him.",
        "My landlady, in person! The rent's in the mail. The mail is slow. The mail is me. I'll walk faster."],
        food: ["One of your tenants was in. Tipped very well. He says it's what he saves on complaining."], ima: ["Your tenant called ME about the hot water. I told him to wear a sweater. Call him."] } },
    { id: "manyHouses", has: () => homes().length >= 3 && { n: homes().length }, say: { any: [
        "They say you own {n} houses. I have one, and it owns me."], money: ["{n} houses. You know you can only sleep in one? I tried to explain that to my brother."],
        hall: ["{n} houses. You get your own drawer now. It sticks."] } },
    { id: "storeOwner", has: () => { const L = shops(); return L.length && { name: L[0].name || "your store" }; }, say: { any: [
        "I shop at {name}! I put something back on the wrong shelf last week. I think about it at night.",
        "I was in {name} on Tuesday. Your prices are fair. I told you to your face, so now you can't raise them."],
        food: ["{name} is doing well, I hear. My customers go there after. I count them."], ima: ["I was in {name}. I moved the nice things to the front. Don't move them back."] } },
    { id: "twoStores", has: () => { const L = shops(); return L.length >= 2 && { a: L[0].name || "the first one", b: L[1].name || "the new one" }; }, say: { any: [
        "You have TWO stores? {a} AND {b}? When do you sit? I have no stores and I don't sit.",
        "I went into {b} and asked where the thing was. They said, that's in {a}. I got my steps today."],
        money: ["{a} and {b}. Two registers. Two sets of keys. One of you. I ran the numbers. Buy comfortable shoes."],
        ima: ["Two stores. When I was your age I had one drawer. Which one are you in when I call?"],
        food: ["Two stores, I hear. The first one you open for money. The second one you open because you forgot what the first one was like."] } },
    { id: "newInLakewood", has: c => lives(c, "lakewood"), say: { any: [
        "You're the one from Brooklyn! On {street}! You still park like Brooklyn. Give it time.",
        "Welcome to Lakewood! You'll love it. You'll sit in traffic with people you KNOW."],
        food: ["You live here now? On {street}? Then you're not a customer, you're a neighbor. Same price. Bigger smile."] } },
    { id: "movedAway", has: c => lives(c, "midwood"), say: { any: [
        "You moved to LAKEWOOD? You have a driveway now? Say something in driveway.",
        "They said you moved to {street}. Is it true there's PARKING? Don't lie to me."],
        ima: ["Your bed is made. I'm not saying anything. It's just made. In case the highway is closed. For a month."],
        food: ["All the way from Lakewood for a slice? They have pizza there. …You're right. They don't."] } },
    // ── the big things: who lives next to them ──
    { id: "herYacht", has: () => ctx.yacht && ctx.yacht.owned && !ctx.yacht.towed && { name: String(ctx.yacht.name || "your boat").replace(/^the /i, "") }, say: { any: [
        "I used to see the ocean from my bench. Now I see the {name}. I know all her windows. The third one needs a wipe.",
        "Is it true there's a room on the {name} just for HATS? Don't tell me. I'll be up all night. …Is it?"],
        food: ["The captain of the {name} was in. He ordered fish. I said, you work on the OCEAN. He said, that's where they live. That's private."], ima: ["Does somebody LOCK that boat? People can just float up to it."],
        gems: ["You took something of mine out on the water? In the WIND? *sits down* …Tell me it came back."] } },
    { id: "herHelicopter", has: () => ctx.chopper && ctx.chopper.on && f("chopper").mine && true, say: { any: [
        "That's YOUR helicopter? Every time it goes over, my kugel falls. Fly higher. Or eat flatter kugel.",
        "My husband waves at your helicopter. He thinks it's the news. Wave back once. It would mean so much to him."],
        ima: ["I heard you go over at four o'clock. I know it was you. You came back for your sweater."] } },
    // ── a house that falls down, and what she makes of it ──
    { id: "herWreck", has: () => ctx.wrecks && ctx.wrecks.on && Object.values(ctx.wrecks.mine || {}).map(w => ({ street: w.street }))[0], say: { any: [
        "You bought the one on {street}? My cat went in there in March. She's orange, and she's not sorry.",
        "I live next to your wreck. Something in there coughs at night. I cough back. It's manners."],
        food: ["You're the one with the house with no floor? Eat sitting down. While you can."], ima: ["They tell me you bought a house with a pigeon in it. Is he paying?"],
        money: ["A house without a ceiling. Upstairs we call that a yard."], hall: ["We wrote to your lawn on {street}. It hasn't answered. The lawn gets a second letter."] } },
    { id: "fixedOne", has: () => homes().filter(h => h.via === "wreck").map(h => ({ street: h.street }))[0], say: { any: [
        "I walk past the house you fixed on {street}. I slow down. It has a STRAIGHT DOOR. I tell people.",
        "You kept the one on {street}! For years I said 'I live by the wreck.' Now how do they find me?"],
        ima: ["Mrs. Glick came to see that house you fixed. She looked for something wrong for twenty minutes. She found a magnet."],
        money: ["You bought it for nothing, and now it's worth something. We have a word for that upstairs. The word is 'how?'"] } },
    { id: "herLuft", has: () => ctx.roadster && ctx.roadster.mine && true, say: { any: [
        "Your thing is parked by my window again. It hums in B flat. My canary answers. They're close now.",
        "When you go up in that, do you look in people's windows? …The yellow kitchen is mine. Was it tidy?"],
        ima: ["That thing sleeps in my driveway and in the morning the hedge is flat. I liked the hedge."], law: ["You still have the thing? With the air? …I'm not asking. I'm looking at my shoes. I'm asking my shoes."],
        money: ["The insurance man asked what it's worth, what it is, and whether it can hear us. I put a line through all three."] } },
    { id: "herBunker", has: () => ctx.bunker && ctx.bunker.own && true, say: { any: [
        "I hear you have beds under the ground. I'm quiet, I'm small, and I make a cholent. I'm only SAYING.",
        "Is it true there's one bathroom down there? So it's not the end of the world I'm worried about. It's the line."],
        money: ["I put your bunker under \"property.\" Then I put it under \"under property.\""] } },
    { id: "herPeople", has: () => ctx.bigshot && ctx.bigshot.people && ctx.bigshot.people().length >= 2, say: { any: [
        "What do you pay the one who holds the cup? My son holds a cup. He's very good at it. He's thirty-four.",
        "I said good morning to you, and three men said it back. It was very nice. I felt like a choir."],
        food: ["Your people eat standing up. All of them. In a ROW. I gave them a table. They stood next to it."], ima: ["Your friends came in with you and nobody took off their shoes. Four grown men. Shoes."] } },
    { id: "herArt", has: () => ctx.art && ctx.art.on && ctx.art.owned().filter(o => o.kind !== "post" && o.place).length >= 3, say: { any: [
        "I hear you have PAINTINGS now. My wall has a crack in it that looks like my uncle. Make me an offer."],
        art: ["The ones you took home. Do you say good morning to them? …Good. Don't. They have to be lonely, or they go down in price."], ima: ["I looked at your painting for an hour. Then I straightened it. Then a man called and said it was straight BEFORE."] } },
    { id: "machines", has: () => ctx.route && ctx.route.on && ctx.route.S.machines.length, say: { any: [
        "Your snack machine gave me TWO bags. I've been waiting for you. Here. Take one back. I ate it.",
        "I kicked your machine. I'm sorry. It kicked first."] } },
    { id: "theBoss", has: () => { const j = ctx.corp && ctx.corp.job && ctx.corp.job(); return j && j.rung >= 4; }, say: { any: [
        "I work for you! Third floor! …It's my day off. It IS. You can check. Please don't check.",
        "My daughter works in your office. She says you say good morning. Her last boss said 'mm.'"] } },
    { id: "shares", has: () => { const l = ctx.ipo && ctx.ipo.on && ctx.ipo.listing(); return l && { t: l.t || "your stock" }; }, say: { any: [
        "I own ONE share of your company. So, as an owner: stand up straight. It's good for the price.",
        "I bought {t} with my bar mitzvah money. I'm fifty-one. No pressure."], bar: ["Half this room owns a share of you. When you cough, they check their phones."] } },
    { id: "star", has: () => ctx.broadway && ctx.broadway.on && ctx.broadway.fame() >= 25, say: { any: [
        "Can you sign this? It's a parking ticket. It's all I have. Sign it, maybe they'll cancel it."], shop: ["We have your picture up. By the mirror, so people try harder."] } },
    { id: "pet", has: () => { const p = ctx.pets && ctx.pets.live() && ctx.pets.mine().find(x => x && x.name); return p && { name: p.name }; }, say: { any: [
        "How's {name}? I ask about {name} before I ask about you. Don't be hurt."] } },
    { id: "carLoan", has: () => carLoan() && true, say: { any: [
        "Nice car! Is it yours, or is it the bank's and they let you sit in it?"],
        ima: ["The car is paid by the month? The month comes EVERY month, Lulu. I only want you to know that."],
        law: ["That your car, or the bank's? If I tow it, who do I call?"] } },
    { id: "owes", has: () => Object.keys((f("bank").book || {}).loans || {}).length, say: { money: [
        "Your loan says hello. I talk to them. It gets quiet here."], ima: ["You owe the bank? Everybody owes the bank. Owe them on TIME."] } },
];

/** What a person of `kind` who depends on her says. told: { id: { at, n } } · o { kind, c, now, gap (ms) } → { id, text } | null */
export function pickStanding(o) {
    const L = [];
    STANDING.forEach((s, i) => {
        let v = null;
        try { v = s.has(o.c); } catch (e) { v = null; }
        if (o.urgent && !s.urgent) return;
        const pool = v && (s.say[o.kind] || s.say.any), key = s.urgent ? s.id + ":" + o.kind : s.id, t = o.told[key];      // (urgent: each kind of person may say it once, not one of them for all)
        if (!pool || (t && o.now - t.at < o.gap)) return;
        const n = t ? t.n : 0, h = typeof v === "object" ? v : {};
        L.push({ id: key, n, i, at: t ? t.at : 0, text: pool[n % pool.length].replace(/\{(\w+)\}/g, (m, k) => (h[k] != null ? String(h[k]) : "")) });
    });
    L.sort((a, b) => (STANDING[b.i].urgent ? 1 : 0) - (STANDING[a.i].urgent ? 1 : 0) || a.at - b.at || a.i - b.i);
    return L[0] || null;
}
