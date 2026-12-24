// features/evil/data.js — 😈 the switch, the numbers, the court's lines (roadmap 98, ci/evil). PURE: Node imports it too.
// The owner, 2026-12-23: "more ways to make money really evil-y". A SCHEME is a business for a cartoon villain. The words of each are in its own file (cure.js …).
// LINES THAT HOLD: victims are invented grown-ups who come back and answer; no child, no animal, nobody's real wallet; nothing holy; no real how-to
// (it is pickle juice, a shovel and a couch); no blood, no weapon. The joke is on the villain and on the small print, never on whoever fell for it.

/** THE SWITCH: `on` the whole thing (`?evil=0` off for a page) · one per scheme. */
export const SWITCH = { on: true, cure: true, holes: true, loans: true, aunts: true, geese: true, cells: true, balloons: true, potatoes: true, retreat: true, faces: true };
export const ID = "evil";
export const TOWN = "midwood";

/** The decent honest hour (money-benchmark's bar; moneybench checks it is the measured one ± 10 %). */
export const BAR = { hour: 951 };

export const TUNE = {
    beat: 60,             // s of play between two "a customer came in"
    // the dial, 1…5: what a beat brings (× take), how fast the file at the investigator's grows, how fast the customers' patience goes
    greed: [null,
        { take: 0.55, heat: 0.35, anger: 0.3 },
        { take: 1.0, heat: 0.75, anger: 0.7 },
        { take: 1.55, heat: 1.45, anger: 1.5 },
        { take: 2.2, heat: 2.5, anger: 2.7 },
        { take: 3.0, heat: 4.0, anger: 4.4 }],
    take: 19,             // coins a beat at 2 on the dial, everybody still believing
    batch: 14,            // beats her own hands' work lasts (a crate of bottles, a dug-up street, a carried-out couch)
    crowd: 170,           // …people who haven't tried it yet: the more were served, the fewer walk in (a gentle slope, never zero)
    floor: 0.35,
    turn: { take: 1.7, heat: 1.35, anger: 1.8, from: 24, cost: 180 },      // the second act (she buys the one thing that works…): from `from` customers on
    cool: { heat: 0.12, anger: 0.2 },      // a beat with nothing to sell: people forget a little
    raid: { from: 30, p: 0.075, pow: 1.4 },       // the investigator's file → the chance a beat that he knocks; 100 = he knocks
    mob: { from: 40, p: 0.08, pow: 1.4 },         // the customers' patience → the chance a beat that they come all together
    offer: { from: 45, p: 0.03, share: 0.3, min: 150, max: 700, heat: 70 },       // somebody bigger wants to buy it
    // her name: how well known she is, in general and for THIS kind of business (each kind has its own). What it does to the next one: `heat` the file grows faster, `shy` fewer walk
    // in, `offer` nobody pays much for a shop with her name on it, `other` one more scheme open at the same time. What each end adds [in general, for the kind]; giving it all
    // back clears the kind and `sorry` in general. Having paid people back while it ran takes up to `paid` off that. It fades by itself: −1 per `fade` played days, per `fadeKind`.
    name: { heat: 0.3, fine: 0.2, shy: 0.16, offer: 0.4, other: 0.7, ends: { raid: [0.6, 1.6], mob: [0.5, 1.6], closed: [0.25, 1], sold: [0.25, 1.2] }, sorry: 2, paid: 0.6, fade: 2, fadeKind: 3, max: 6 },
    raidBack: 0.3,       // what the court takes back at once: a share of what she already took out of the till (the customers get it)
    fine: 240,            // …and what the case costs her in the end (law's own fine + a cell), for the long run's arithmetic only
    sorry: 0.75,          // giving it all back: this share of everything it ever took (she can't find everybody)
    visit: { every: 6, refund: 14, calm: 9, blame: 6, quiet: -1.5, tells: 2, tellsAll: 4 },      // somebody comes back in person: every ~6 beats; what an answer does to the patience; and to the file: whoever got the money back says nothing (`quiet`), whoever didn't goes over to the one with the notebook (`tells`; blamed or sold another: `tellsAll`; left standing there till the next one comes: `tells`)
    gift: { cost: 60, grow: 1.7, off: 22, p: 0.2, pGrow: 0.15 },      // a fruit basket for the investigator: may be accepted, may be evidence
    truth: { first: -7, again: 8, deny: 3 },       // the one with the notebook asks: the truth disarms them once; after that it is only a confession
    start: { cure: 220, holes: 260, loans: 300, aunts: 280, geese: 300, cells: 300, balloons: 240, potatoes: 300, retreat: 300, faces: 320 },
};

/** Law's charge strings. WIRE FRAUD is federal (fedprison's own list: the marshals' bus); a hole in the road is the town's business. */
export const CHARGE = { cure: "WIRE FRAUD (MIRACLE PICKLE JUICE)", holes: "ROAD FRAUD (HER OWN POTHOLES)", loans: "WIRE FRAUD (900 PERCENT)", aunts: "WIRE FRAUD (A TRIANGLE OF AUNTS)", geese: "CHARITY FRAUD (ONE GOOSE)", cells: "UNLAWFUL LOCKING (WITH A PILLOW)", balloons: "SELLING TO BOTH SIDES (WATER)", potatoes: "HOARDING (EVERY POTATO)", retreat: "WIRE FRAUD (31 MINIVANS)", faces: "FACES WITHOUT A LICENSE (CLAY)" };
import { COURT as CLAY } from "../drlulu/words.js";
/** Schemes whose money comes from her own hands, piece by piece (their own beat + sim: drlulu/rules.js), not from the minutes. */
export const OWN = ["faces"];
export const COURT = [
    CLAY,
    { key: CHARGE.cure, weight: 3,
        cop: ["The bottle said it cures EVERYTHING, your honor. The small print said: except what you have.", "We tested it. It's a pickle's bathwater."],
        lulu: ["Nobody who drank it ever got WORSE! Except the ones who got worse!", "The label says \"may\"! It's a very small \"may\"!"],
        arg: "the product was sold as pickle juice in every language nobody asked about.",
        prosecutor: ["Four hundred bottles. One pickle. ONE, your honor. It's in a jar. It's tired.", "Exhibit C is a man who hummed for eleven days."],
        judge: ["The court's sister-in-law bought six. Proceed. Carefully."] },
    { key: CHARGE.holes, weight: 2,
        cop: ["She was in the hole, your honor. With a shovel. She said she was \"looking for it\".", "The tire shop opened at eight. The pothole opened at seven fifty."],
        lulu: ["I was planting a TREE! …A flat one!", "I FOUND it like that! With the shovel in my hand!"],
        arg: "my client merely removed some road that nobody was using at the time.",
        prosecutor: ["The defendant dug it. The defendant fixed the tires. The defendant sent a card."],
        judge: ["The court drove here this morning. The court has a flat. PROCEED."] },
    { key: CHARGE.loans, weight: 3,
        cop: ["They carried out a couch, your honor. The man was still on it. He was reading.", "Nine hundred percent. I had to sit down. There was nothing to sit on."],
        lulu: ["He SIGNED it! Page nine! It's behind page eight, which is glued!", "I let him keep the cushion!"],
        arg: "the interest was disclosed, your honor, in a color called 'white'.",
        prosecutor: ["He borrowed forty coins for a birthday cake. He now owes a house. He doesn't HAVE a house."],
        judge: ["The court read the contract. The court owes the defendant six coins for reading it. Proceed."] },
    { key: CHARGE.aunts, weight: 3,
        cop: ["We followed the leggings, your honor. From aunt to aunt to aunt. We ended up back at the first aunt.", "My own wife is on level nine, your honor. I found out in the file."],
        lulu: ["It's not a triangle! It's a family tree! With FEES!", "Everybody got a certificate!"],
        arg: "there is no law against aunts, your honor, and the court is welcome to try and pass one.",
        prosecutor: ["The defendant sold four hundred pairs of leggings. Nobody, your honor, has seen a LEG.", "Exhibit A is a chart. If the court would please not say what shape it is until I've finished."],
        judge: ["The court's aunt is in the gallery. The court's aunt is SELLING in the gallery. Sit down, Bashi. Proceed."] },
    { key: CHARGE.geese, weight: 2,
        cop: ["We found one goose and four chandeliers, your honor.", "I asked the goose where the money went. She pointed. With her whole neck."],
        lulu: ["She HAS shoes! She doesn't LIKE shoes!", "The fountain is a water source! For GEESE!"],
        arg: "my client raised awareness, your honor. Look around. Everybody here is now aware.",
        prosecutor: ["Four percent went to shoes. The shoes went to the pond. The rest went to a chair. It massages.", "The prosecution calls the goose. …The prosecution asks for a towel."],
        judge: ["Is that goose in my chair? Somebody get… no, leave her. She was here first. Proceed."] },
    { key: CHARGE.cells, weight: 3,
        cop: ["We found eleven people, your honor. The charge sheet said \"humming\". One of them was asleep. It said \"humming, quietly\".", "She tried to give me a ticket for knocking."],
        lulu: ["They had PILLOWS!", "It was a hotel with a very strong door!"],
        arg: "my client offered a warm bed, your honor, and simply forgot which side the handle goes on.",
        prosecutor: ["The defendant locked a man up for sitting. He's in the back row. He's afraid to sit.", "Exhibit B: a mint. Four coins. It's been in evidence a week. It's now worth thirty."],
        judge: ["Everybody in this room will please hum. …Good. Now arrest ME. Proceed."] },
    { key: CHARGE.balloons, weight: 2,
        cop: ["Both families bought from the same shop, your honor. On the same day. With the same bucket.", "I went to calm them down. I have a towel now. I bring it everywhere."],
        lulu: ["I was NEUTRAL! It's in the NAME!", "I never threw anything! I only sold, carried and suggested!"],
        arg: "my client was the only person on that block who got along with everybody.",
        prosecutor: ["Nine years over a hedge, your honor. The defendant watered it.", "I'd like to read from both order books. I'll need two voices."],
        judge: ["The Kvatches will sit on the left, the Plotzkers on the right, and nobody will touch the water jug. Proceed."] },
    { key: CHARGE.potatoes, weight: 2,
        cop: ["Four thousand, two hundred and nine, your honor. We counted. Then we got hungry. Four thousand, one hundred and sixty.", "She had a guard on the turnips too. We asked why. She said, \"In case.\""],
        lulu: ["I LIKE potatoes!", "I was saving them! From OIL!"],
        arg: "my client is a collector, your honor. Some people have stamps.",
        prosecutor: ["The whole town stood there with a hot pan, your honor. A hot, empty pan.", "The prosecution would like to show the court a picture of one. The prosecution was charged for the picture."],
        judge: ["My wife made them out of zucchini. ZUCCHINI. The court will now hear the defendant, and the defendant had better be good."] },
    { key: CHARGE.retreat, weight: 3,
        cop: ["Thirty-one minivans behind the shop, your honor. All locked. All very relaxed.", "The victims won't get angry. I tried. They breathed at me."],
        lulu: ["They LET GO! It's the name of the CLASS!", "Nobody made them sign! I only slid it, very slowly, while they weren't looking!"],
        arg: "my client's customers say they've never felt lighter, your honor, and they are correct by about two tons each.",
        prosecutor: ["The defendant said \"close your eyes\". The defendant did not say \"for the next four pages\".", "Exhibit C is a pen, your honor. Please don't pick it up. You'll own a driveway."],
        judge: ["The court will breathe in. The court will breathe out. The court has checked, and it still has its keys. Proceed."] },
];
