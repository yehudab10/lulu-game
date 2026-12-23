// features/landlady/rival.js — 💎 MRS. LUXENBAUM: she owned half of Midwood before Lulu did, and she would like it back (ci/polish-connect).
// Somebody who plays the same game: she measures Lulu's houses, sends fruit baskets to her tenants, plants her sign on the lawn,
// starts a rumor, offers a check, and bids against her when a house goes under the hammer. Each visit is one short scene at one of
// Lulu's homes; every answer is fine and none is the right one. It ENDS: beaten at the auctions, or worn down by kindness, she
// asks for a lease. (Her limit in an auction is real money logic: rules.js; her pearls give it away.)
// The words and what each answer does; who stands where and when is index.js.

export const HER = { name: "Mrs. Luxenbaum", emoji: "💎", color: "#4A148C", key: "npcWoman", colors: { Top: "#4A148C", Bottom: "#212121", Hair: "#CFD8DC" }, sign: ["LUXENBAUM", "LUXURY LIVING", "coming soon"] };

/** text = who tells Lulu about it · hi: over her head as Lulu walks up · open: her line · q + a: as in people.js (warm: how she takes it) */
export const MOVES = {
    tape: { from: "The neighbors", sms: "There's a lady with pearls and a tape measure in front of your house. She's writing things down.",
        hi: "Don't mind me, sweetie. I'm measuring.", open: "Blima Luxenbaum. Luxenbaum Luxury Living. I'm just seeing if my curtains fit. For when it's mine.",
        q: "You bought all this by yourself? At your age I had only four.", a: [
            ["It's not for sale", { warm: 0, say: "Everything's for sale, sweetie. Some things don't know it yet." }],
            ["Would you like some seltzer?", { warm: 1, say: "…Seltzer. Nobody ever offered. Usually they turn on the sprinklers." }],
            ["Hold the other end of the tape", { warm: 1, wild: 1, say: "Thirty-one feet. Ha! You're out by one inch. …You're FUNNY. I don't like that." }]] },
    poach: { from: null, sms: "A lady with a fruit basket says her building has marble. MARBLE. Come quickly, I already ate the pineapple.",
        hi: "I was passing by. With a basket. And a lease.", open: "Your tenant and I were discussing marble. Do you HAVE marble, sweetie?",
        q: "Marble counters. A doorman. A doorman for the doorman. What do YOU offer?", a: [
            ["New counters, today · 180", { cost: 180, mood: 2, say: "Hmf. Not marble. But I see how they look at you. Keep the basket." }],
            ["I come when the pipe drips", { mood: 0, test: 2, warm: 1, say: "…When the pipe drips. In person? With a WRENCH? That's not business. That's cheating.", fail: "They looked at me, they looked at you, they looked at the marble. I'm sorry, sweetie. Bring boxes." }],
            ["Your marble is wallpaper", { mood: 0, warm: -1, wild: 1, chance: 0.6, say: "WHO TOLD YOU? …I mean. How dare you.", fail: "Come and knock on it. They came. They knocked. They're packing." }]] },
    sign: { from: "The neighbors", sms: "Mazel tov on selling! …You didn't sell? Then there's a very big sign on your lawn.",
        hi: "It's a small sign. For a big sign.", open: "It's only a sign, sweetie. It says COMING SOON. It doesn't say WHAT is coming.",
        q: "You'd take down a lady's sign? In front of the whole block?", a: [
            ["Pull it out", { warm: 0, wild: 1, say: "You're strong. Put it in my trunk. Gently. It's real gold paint." }],
            ["Write FOR RENT under it", { warm: 1, wild: 1, say: "FOR RENT, CALL LULU. On MY sign. …The phone rang already. It's for you. I'm speechless, sweetie. Write that down too." }],
            ["Leave it. Nice font", { warm: 2, say: "You like the font? I PICKED that font. Nobody ever says anything about the font." }]] },
    rumor: { from: "The neighbors", sms: "I'm not saying who said it, but people are saying your houses have mice. With pearls. I mean, SHE has pearls.",
        hi: "Mice, sweetie? In a nice house like this? Who would say such a thing.", open: "I only said what I heard. From myself. This morning.",
        q: "The whole block is watching. What do you say about the mice?", a: [
            ["Open house, rugelach for all · 70", { cost: 70, warm: 1, kind: 2, say: "They came for the mice. They stayed for the rugelach. …Is that cinnamon? Don't tell me. It's cinnamon." }],
            ["One mouse. He pays rent", { warm: 0, wild: 1, say: "They LAUGHED. I had a whole second rumor ready and they LAUGHED." }],
            ["Yours have MOOSE", { warm: -1, wild: 1, chance: 0.5, say: "Moose! They're calling my office! About MOOSE!", fail: "Nobody believed moose, sweetie. Start small. Then grow. It's a craft." }]] },
    offer: { from: "Mrs. Luxenbaum", sms: "Sweetie. I'm in front of one of your houses. I have a pen and a check. Come before I like it less.",
        hi: "This one has good bones. I'd fix the bones.", open: "No realtor. No commission. No crying. I write a number, you give me a key.",
        q: "{n} coins for {address}. Today. My pen is dry by tomorrow.", a: [
            ["Sold · +{n}", { does: "sellHer", warm: 0, say: "A pleasure. I'll put up the sign. You'll drive past and you'll feel something." }],
            ["Not this one", { warm: 0, say: "Not THIS one. She says. So there IS one." }],
            ["What would you do with it?", { warm: 2, say: "…I'd sit in the kitchen. I grew up in a kitchen like that. Don't tell anyone. I'd say it was the bones." }]] },
    peace: { from: "Mrs. Luxenbaum", sms: "Sweetie. Come. No tape, no basket, no sign. I'm tired and my feet hurt.",
        hi: "I sold the building with the marble. It WAS wallpaper.", open: "Forty years I bought houses. You know what I never did? I never lived in a nice one.",
        q: "So. I hear there's a landlady who comes when it drips. Has she got room for one old lady?", a: [
            ["Welcome home, Mrs. Luxenbaum", { needs: "empty", does: "lease", say: "Don't be nice about it. I'll cry on the lease. …Does it have a kitchen?" }],
            ["Find you something lovely", { does: "friend", say: "She'll find me something. …Take the pearls, I can't lie with them anyway. No? Fine. Take a cookie." }]] },
};

export const AUCTION = {
    sms: "An old house goes under the hammer today: {address}. On the lawn. Bring your voice. She's already here.",
    who: "The auctioneer", hi: "Going! Going! …Sit, we haven't started.",
    open: "{address}! Three owners, one ghost, no complaints! Worth about {value}. Who opens at {from}?",
    her: ["{n}. For the garden alone.", "{n}. I've spent more on lunch.", "{n}, and I don't even LIKE it.", "{n}. Breathe, sweetie."],
    pearls: ["{n}. *she's holding her pearls*", "{n}… *the pearls. She's holding on to them*", "{n}. *she's counting something on the pearls*"],
    bid: "Bid {n}", jump: "Shout {n}!", stop: "‹ Let her have it",
    won: "She's out. …Congratulations, sweetie. Check the basement. I would have.", sold: "SOLD! To the young lady with the voice!",
    lost: "SOLD! To the lady with the pearls!", over: "…How much did I say? …Out loud? Sweetie. You did that on purpose.",
    broke: "The lady's pocket says no. It happens to the best pockets.", taken: "Hold everything! The city says somebody signed for it this morning. Go home, everybody.",
};
export const LAPSED = { tape: "", poach: "I told her no. I kept the basket.", poachLeft: "She had marble. I'm sorry. I left the key, and half a melon.", sign: "", rumor: "", offer: "", peace: "", auction: "" };
/** What the street says while it's out. */
export const RUMOR = ["Is it true about the mice? I heard they have their own room.", "You're the one with the mice! …My cousin is looking for a quiet place. Are they quiet?", "A lady with pearls told me everything. I didn't ask. That's how I know it's gossip."];
