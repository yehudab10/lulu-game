// features/insure/data.js — ☂️ NEBECH MUTUAL: who, and every word (the sums: rules.js). The jokes are on the forms. Nobody in it is stupid, and nobody is a type.
export const SWITCH = { on: true };          // `?insure=0` off for a page
export const FEIN = { id: "feinprint", name: "Mrs. Feinprint, window 2", short: "Mrs. Feinprint", model: "npcWoman", colors: { Top: "#00695C", Bottom: "#263238", Hair: "#5D4037" }, emoji: "☂️", color: "#00695C" };
export const BEREL = { id: "berel", name: "Berel, in the waiting chair", short: "Berel", model: "npcMan", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#424242" }, emoji: "🪑", color: "#6D4C41" };
const c = n => `${Math.round(n).toLocaleString("en-US")} 💰`;
export const KIND = {
    car: { name: "My car", icon: "🚗", page: "HER CAR", has: "Dents, the tow, the hospital, and the other driver's feelings.", small: ["We pay for dents. Some dents.", "The other car always started it. Say so.", "A goose on the road is an act of goose."] },
    home: { name: "My home", icon: "🏠", page: "HER HOME", has: "Pipes, mostly. A home is a box with pipes in it.", small: ["Water that comes inside is furniture.", "Noise from upstairs is not weather.", "The oven is on. It's always on. We know."] },
    ship: { name: "My ship", icon: "🛥️", page: "HER SHIP", has: "Paint, piers, the anchor. Not the captain.", small: ["If it floats, it's a boat.", "The captain is a person. He isn't covered.", "The duck in the pool is covered."] },
    jewels: { name: "My jewelry box", icon: "💎", page: "HER JEWELRY", has: "Everything in it, for a week. If somebody takes a piece, we pay 60 percent and we sigh.", small: ["\"Lost\" is not \"stolen\". \"Stolen\" is not \"at my sister's\".", "We sigh for free.", "One week. Then we talk again."] },
    art: { name: "The pictures on my walls", icon: "🖼️", page: "HER PICTURES", has: "Theft. Not opinions.", small: ["We insure the picture, not the taste.", "The nail is yours.", "Upside down is not damage."] },
};
export const L = {
    hot: () => "ASK AT WINDOW 2: INSURANCE", hotClaim: n => (n === 1 ? "WINDOW 2: ARGUE MY CLAIM" : "WINDOW 2: ARGUE MY CLAIMS"), shut: "WINDOW 2 IS SHUT",
    shutSay: "A card in the window: BACK AT 8. UNDER IT, SMALLER: PROBABLY.",
    sign: ["WINDOW 2", "POLICIES · CLAIMS · REGRETS"],
    hello: ["Window two. Breindel Feinprint. I read you the big letters. The small ones you read yourself.", "You came in PERSON? Sit. Don't sit. There's no chair. What do you need?", "Nebech Mutual. We're sorry already. What happened?"],
    helloClaim: ["You have a claim. I have a page that says no. Let's see who reads better.", "Ah. You. Your file just made a noise."],
    rowNew: "I want a policy", rowClaim: x => `My claim: ${x}`, rowMine: "What do I have here?", rowNo: "Not now",
    which: ["What are we worried about today?", "On what? Pick one. Everything you love is a separate form."],
    week: n => `${c(n)} a week`, once: n => `${c(n)} for the week`, back: "‹ Something else",
    none: "You have nothing else I can be worried about. I'm a little jealous.",
    ask: (k, n, has) => `${KIND[k].name.replace("My", "Your").replace("The pictures on my", "The pictures on your")}. ${has} ${c(n)} ${k === "jewels" || k === "art" ? "for the week" : "a week, only weeks you're around"}. You sign here.`,
    askRows: ["Give me the pen", "‹ Not that one"], poor: ["That's a week of being covered, and you have a day and a half.", "Come back with a little more. Until then: drive like an egg."],
    signed: ["Signed. You're covered. Almost everywhere. Read page 40.", "Mazel tov. Something can go wrong now, and it'll be somebody else's paperwork. Mine."],
    signedCar: "Here's your card. Keep it in the car. An officer asks, you hand it over, he sighs, everybody goes home.",
    unsigned: ["You put the pen down. Smart people put the pen down. Uninsured, but smart."],
    mine: (rows, sum) => `${rows}. Together ${c(sum)} a week. I add them up at night. It relaxes me.`, mineNone: "Nothing. Not a thing. You're walking around like weather can't happen to you.",
    endRow: k => `Stop ${({ car: "the car", home: "the home", ship: "the ship" })[k]}`, endSay: { car: "You want to drive with no insurance. I can't stop you. I'm behind glass. The police aren't.", home: "I'll take the pipes off my list. The pipes don't know yet.", ship: "Fine. It's you and the pier now." }, keep: "‹ Leave it all",
    // ── the paper ──
    paper: { sign: "Hold to sign", signPad: "Hold ✋ to sign", no: "‹ Put the pen down", pick: "That line!", take: n => `‹ Take what she offers: ${c(n)}`, slide: "Slide the glass over the small print", head: "NEBECH MUTUAL", policy: "POLICY", page: "PAGE 40", foot: "If you can read this without the glass, we'd like to talk to you about a job." },
    says: "She says:",
    right: ["…Where does it say that? …It says that. Who WROTE that? *stamp*", "Eleven years, nobody read that line out loud. *stamp*", "Hm. HM. You can read. Nobody told me you could read. *stamp*"],
    wrong: ["That's a lovely line. It's about geese.", "You read it beautifully. It isn't about this.", "No. But I like that you're trying."],
    given: n => `${c(n)}. Count it. I did. It hurt both times.`, offered: n => `${c(n)}, and we never speak of it. Smart. Page 40 has made grown men cry.`, lost: n => `Three lines, three times no. I'm giving you ${c(n)}, because of your face.`,
    // ── on the phone, by letter ──
    nebech: "Nebech Mutual", thread: "Nebech Mutual",
    ima1: "The car is on MY insurance, Lulu. You're under \"other\". So drive nicely, because they call ME.",
    imaSoon: d => `Nebech called. You're too old for my car insurance. ${d} ${+d === 1 ? "day" : "days"} and you need your own. Kugelman Building, second floor, window 2. It isn't much. Eat first.`,
    imaPoor: "I told Nebech you're still on mine. One more week. I said you're between things. Everybody is between things.",
    imaEnd: "So now it isn't my insurance. You need a card of your own, it's the LAW. Window 2, second floor, the Kugelman Building. Nobody will stop you from driving without one. Only the police.",
    late: (k, n) => `We tried to take this week's ${c(n)} for ${({ car: "the car", home: "the home", ship: "the ship" })[k]}, but you didn't have enough on you. We'll try again. You're still insured for two more days. We're soft. Don't tell people.`,
    lapse: k => `You didn't pay, so ${({ car: "the car", home: "the home", ship: "the ship" })[k]} isn't insured any more. No hard feelings, no soft ones either. Window 2, whenever you like.`,
    up: (n, was) => `Your insurance costs more now: ${c(n)} a week. It was ${c(was)}. When we pay you, the price goes up. Every quiet week, it comes down. Ask Mrs. Feinprint. Don't ask nicely.`,
    claim: (what, n) => `We heard about ${what}. Come to window 2 and argue: up to ${c(n)}. Or take half on your phone and don't argue. We respect both.`,
    auto: (what, n) => `You didn't come about ${what}. Here's ${c(n)}. We felt it looking at us.`,
    tow: n => `Nebech paid the tow: +${n} 💰`, dent: n => `Nebech pays ${n} 💰 of it`,
    other: ["No insurance?! Then YOU pay for my bumper!", "Uninsured. Wonderful. My cousin's a lawyer. Give me what you have on you."], otherToast: n => `The other driver's bumper: −${n} 💰`,
    spot: a => `The super from ${a}: "There's a spot on your ceiling. It's a small spot. I'm looking at it. It's looking at me."`,
    leak: (a, n) => `The super from ${a}: "Remember the spot? It was a pipe. It's fixed. ${c(n)}, I put it on your bill. The spot says hello."`,
    leakWhat: a => `the pipe at ${a}`, shipWhat: "the paint and the pier", anchorWhat: "the anchor", erWhat: "the hospital",
    dealer: d => `Mazel tov on the car! It's insured on MY paper for ${d} ${+d === 1 ? "day" : "days"}. After that you need a card of your own. It's the law, not me. Nebech, the Kugelman Building, window 2.`,
    row: { title: "Nebech Mutual", none: "Car insurance is the law. Window 2, Kugelman Building.", ima: d => `The car is on Ima's policy: ${d} more day${d === 1 ? "" : "s"}`, claims: n => `${n} claim${n === 1 ? "" : "s"} waiting`, half: n => `Take half now: ${c(n)}`, argue: "Or argue it at window 2 for more.", drop: "Stop this one", sure: "Tap again to stop it", where: "Window 2, second floor, the Kugelman Building in Midwood." },
    // ── at the window of her car ──
    stop: {
        ask: ["And your insurance card, please.", "Insurance?", "One more thing. Proof of insurance."],
        hers: [["cop", "Nebech Mutual. *He takes off his hat for a second.* …It's valid. I'm as surprised as you are."], ["cop", "Insured. In THIS town. I might frame a copy."], ["cop", "Window 2? You met Mrs. Feinprint? And you SIGNED? Respect."]],
        ima: d => ["cop", d > 0 ? `This says "Lulu's mother". …You're under "other". It's good for ${d} more day${d === 1 ? "" : "s"}. Call your mother.` : "This says \"Lulu's mother\". …Fine. Call your mother."],
        dealer: ["cop", "A dealer's paper. In crayon. …It's good till the week is out. Then get a real one."],
        how: "He's waiting for the card.", none: "I don't have one", library: "Hand him something else", berel: "Hand him Berel's card",
        noneSay: [["lulu", "I don't have one."], ["lulu", "It's… at home. In a drawer. The drawer is also at home."]],
        libYes: ["cop", "This is a library card. …You read? Nobody reads. Get a real one. Go."], libNo: ["cop", "Ma'am, this is a library card. It's also overdue."],
        poor: ["cop", "It's the law, ma'am. …I see the shoes. I see the gas gauge. No ticket. Go see window 2, the Kugelman Building."],
        first: ["cop", "It's the law. Nobody's stopping you from driving. I'm just the one who sends the bill."],
        ticket: n => ["cop", `No card. That's ${c(n)}. Window 2, the Kugelman Building, is less than that.`], toast: n => `No insurance card: −${n} 💰`,
        tow: ["cop", "Second time? Then the car waits with us till you find that card. Tuvia! Hook it up."], towTitle: "THEY'RE TOWING YOUR CAR", towSub: "No insurance card. Get one at window 2",
        fakeYes: [["cop", "Nebech… Mutal? One U? …They never could spell. Fine."], ["cop", "Laminated. Very laminated. Somebody cares. Okay."]],
        fakeNo: [["cop", "Ma'am, on the back it says SOUP OF THE DAY."], ["lulu", "…It's a very good policy. It comes with bread."]],
    },
    // ── Berel ──
    berelHot: "TALK TO THE MAN WHO'S WAITING",
    berel: ["I've been in this chair since April. My number is 9. They're on 4.", "Psst. You want a policy, or you want a CARD? A policy is a week's money, every week. A card is a laminator."],
    berelRows: n => [`Buy a card · ${c(n)}`, "How long have you been here?", "‹ I'll wait for window 2"], berelHas: "You have one already. Don't bend it. On the back it's soup.",
    berelSold: "Hand it over while he's WRITING. Never while he's looking. And if he turns it over, compliment the soup.", berelLong: "They called my number once. I was in the bathroom. I don't talk about it.", berelPoor: "For free I only give advice. Here's some: get a job with a chair.",
};
/** Her claim, her reason to say no, and the line on page 40 that says yes. */
export const ARGUE = {
    home: [
        { no: "A pipe is water. We don't cover water.", yes: "Water that comes inside is furniture." },
        { no: "It happened at night. At night we're closed.", yes: "Night counts as day if somebody was awake." },
        { no: "You LIVE there. That's a known risk.", yes: "Living at home is not reckless." },
        { no: "There was a spot. A spot is a warning.", yes: "A spot is not a letter. It doesn't count." },
    ],
    ship: [
        { no: "You hit the pier. The pier was there first.", yes: "A pier that won't move shares the blame." },
        { no: "The sea is a road with no signs. No signs, no claim.", yes: "The sea is not a road. We checked twice." },
        { no: "You told us 'boat'. That's a BUILDING.", yes: "If it floats, it's a boat." },
    ],
    er: [
        { no: "You got hurt in the car. The hospital is a building.", yes: "Buildings she is carried into count as the car." },
        { no: "The doctor's note says 'soup'.", yes: "Bad handwriting is not a reason. It never was." },
        { no: "You felt better afterward. So what did you lose?", yes: "Feeling better does not cancel a claim." },
    ],
};
export const FILL = ["A goose is not a witness.", "Mazel tov is not a signature.", "Kugel is not a safety device.", "Carts count as weather.", "The company may be sorry, but not in writing.", "A mother is a natural disaster.", "Everything on page 40 is on page 41.", "Seltzer damage is between you and the seltzer.", "The pen belongs to the chain.", "\"Tuesday\" means a Tuesday.", "Hats are never the driver's fault.", "Crying is allowed at window 3."];
export const CHARGE = { key: "INSURANCE CARD (IT WAS A MENU)", name: "INSURANCE CARD (IT WAS A MENU)", weight: 1,
    cop: ["You handed an officer of the law a lunch menu. Laminated.", "The policy number is the price of the soup, ma'am."], lulu: ["It's a FULL-coverage soup!", "Berel said nobody turns it over!"],
    defense: "Your Honor, my client was insured. Against hunger.", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: an insurance card. Exhibit A, the other side: barley, split pea, ask about the fish." }, { who: "JUDGE", p: "judge", text: "Is the split pea still on? …The court is only asking." }] };

/** 💧 The spot, while it's still a spot (spot.js). */
export const SPOT = {
    hot: "💧 Look at the spot", rowDo: "Do it myself. How hard can water be", rowSuper: n => `Send the super · ${n} 💰`, rowNo: "‹ Leave it. It's a small spot", stop: "Leave it",
    ask: ["It's a small spot. It has a drip. The drip has a rhythm. I'm starting to like the song.", "The super says leave it to him. The spot says leave it to nobody.", "It got bigger since I came in. Or I got closer."],
    poor: "I can't afford the super. The spot can wait. The spot has nothing else going on.", sent: "He's coming between nine and five. He didn't say of which year.", left: "Good. We looked at each other. That was the important part.",
    bucket: "The bucket goes under the drip. Not next to it.", nut: "There's a nut. It turns one way or the other. On a ceiling everything is backwards.",
    slower: ["It slowed down. It heard you.", "Slower. Don't say anything, don't breathe.", "One more. The wrench is nodding."], faster: ["It's faster. That's the other direction of good.", "Now it's a rhythm section."],
    dry: ["Quiet. Real quiet.", "It stopped. You both can't believe it."], burst: ["It came off. In your hand. Put it back.", "That was a shower. You paid for the house, showers are included."], wet: ["MY HAIRBAND!", "It's fine! It's clean! It's not clean!", "Why is it WARM?"],
    fixed: ["I fixed a pipe. Me. I'm putting it on a card.", "Done. If anybody asks, I always knew which way it turns."], fixedWet: ["Fixed. I'm wet, the wall is wet, and I've never been so proud.", "It's fixed. The bucket is mostly me."],
    superCame: n => `"I was standing in the door the whole time. It was beautiful. ${n}."`, superFree: "\"I was standing in the door the whole time. Keep your money. I got it on video.\"",
    superDone: "The super: \"It was a nut. Two seconds. I stayed an hour so you'd feel it was worth it.\"", phone: a => `There's a spot on the ceiling at ${a}`, phoneSub: n => `Send the super now: ${n} 💰. Or go home and look at it yourself, that's free`,
};
