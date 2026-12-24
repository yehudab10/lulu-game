// features/weave/links-data.js — 🧵 THE THREADS between the dark stories and the rest of the town, the words (roadmap 117, round 2). No imports. links.js knows when; a story that isn't in the game yet simply never comes up.
/** Ads another story puts in the Back Pages. pin: where it leads. */
export const ADS = {
    tunkel: { head: "MISSING: ONE HUSBAND", body: "Went for kugel in 2019. He was wearing a hat. If you only see the hat, that's also something.", sign: "Mrs. Z., on the folding chair, Kings Highway", pin: "midwood:tunkels", say: "“Go in. Eat. COUNT.”" },
    swain: { head: "DINNER, NO CHARGE", body: "Twelve chairs. Come hungry. Nobody has ever complained afterwards.", sign: "Mr. Swain, silver dome, by the pizza", pin: "hungry:swain", say: "“You wrote so quickly. You ARE hungry.”" },
    collar: { head: "SOMEBODY SHOULD GO AWAY", body: "Nicely. Far. I heard there's a girl who once moved a couch.", sign: at => `Collar up, ${at}` , say: "“Don't write. WHISPER.”" },
    gate: { head: "TO WHOEVER OPENED IT", body: "It opens by itself now. It opens for the cat. It has never been so happy. Please come and do the garage.", sign: "A neighbor, with a door", say: "“It was YOU? No, no. I'm not angry. I'm COLD.”" },
    chin: { head: "FOUND: ONE CHIN", body: n => `It used to be ${n}'s. Nobody asked for the new one either.`, sign: "Will trade for eyebrows", say: "“Too late. It answers to its own name now.”" },
};
/** Who else has been looking at her on EVERYBODY. */
export const LOOK = {
    glass: ["A man with a magnifying glass", "He looked at your claim. Then he looked at your ceiling."], dome: ["Somebody in evening clothes", "Between courses."], collar: ["Somebody with his collar up", "“Is she as good as they say?”"],
    vacuum: ["A gray vacuum cleaner", "It went over your page twice. It hummed."], dishes: ["Local 12", "They liked your picture. It's a little wet."], board: ["The Board of Faces", "They zoomed in."], boss: n => [n, "He would like to know what he said."],
};
/** The ones nobody has seen lately (features/gone): what their page says. */
export const GONE = {
    sec: "Nobody has seen them lately", sub: n => (n === 1 ? "One person looked. It was you." : `${n} people looked`), last: "Last seen", lastBy: { weave: "talking to a daisy", vanish: "one shoe, an open window", hungry: "at a dinner, before dessert", drlulu: "with the other face", kugel: "going in for kugel", latelulu: "waving, from a ship", other: "going out for milk" },
    hint: { il: p => `Somebody posted a picture from their page last night. There is ${p} in it, and a lot of sun.`, us: () => "Somebody posted a picture from their page last night. It's very dark, and it smells of onions. You can see that." }, thing: { corn: "corn", juice: "an orange", hats: "a hat, forty of the same hat", flowers: "a flower", tea: "a glass of tea", socks: "a sock" },
    known: n => `You know where they are. They asked you not to say. They're ${n} now.`, tell: "Write under it: “I know where”", sure: "They asked you not to. Write it anyway", told: "You wrote it. Eleven people like it already.", keep: "You didn't write anything. That's worth more than a post.",
    home: n => ({ from: n, msg: "You TOLD them? I had a HAT. I had a tan coming. I'm home. My mother-in-law is making soup. I'm not angry. I'm writing it down." }),
};
export const NOTE = { room: "A picture of a room with one shoe in it", pockets: "What was in his pockets", dents: n => `${n} dents, one photograph` };
export const PRESSER = { berel: "Insurance cards I don't do. That's Berel. He sits in the waiting chair at Nebech. He's always waiting." };
/** Somebody walked off with her laptop, and the other book was in it. */
export const BLANKET = { from: "The man with the blanket", msg: "I bought a computer. There's a BOOK in it. My wife read it out loud. She says you should be ashamed, and how do you get the goose to sit? You want it back, I'm on Coney Island Avenue. You don't want it back, I know a lady at a newspaper.", back: "The book was still in it. Somebody underlined things." };
