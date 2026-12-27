// features/weave/links-data.js — 🧵 THE THREADS between the dark stories and the rest of the town, the words (roadmap 117, round 2). No imports. links.js knows when; a story that isn't in the game yet simply never comes up.
/** Ads another story puts in the Back Pages. pin: where it leads. */
export const ADS = {
    tunkel: { head: "SUPPER IS GETTING COLD", body: "To my husband, who went out for kugel: finish chewing and come home. To everybody else: is the kugel THAT good? Somebody go and check.", sign: "Mrs. Z., on the folding chair, Kings Highway", pin: "midwood:tunkels", say: "“Go in. Eat. And then come out and tell me it isn't better than MINE.”" },
    swain: { dark: 1, head: "DINNER, NO CHARGE", body: "Twelve chairs. Come hungry. Nobody has ever complained afterwards.", sign: "Mr. Swain, silver dome, by the pizza", pin: "hungry:swain", say: "“You wrote so quickly. You ARE hungry.”" },
    collar: { head: "SOMEBODY SHOULD GO AWAY", body: "Nicely. Far. I heard there's a girl who once moved a couch.", sign: at => `Collar up, ${at}` , say: "“Don't write. WHISPER.”" },
    baila: { dark: 1, head: "COMPUTER, SLIGHTLY OPINIONATED", body: "Two stores wouldn't sell it. Two stores also let me go. It runs. It runs its MOUTH.", sign: "Baila, a folding table, after dark", say: "“Come after dark. Bring a sweater. It gets hot, but only on one side.”", pin: "baila" },
/** Somebody noticed what the Nudnik did (by its target; the coordinator: no gate, no garage door). */
    nudnik: { meter: ["TO WHOEVER SPOKE TO MY METER", "It gave me the time back. An hour and ten minutes. I didn't know what to do with it. I sat in the car."], vend: ["ABOUT SHLOIMY'S MACHINE", "It says thank you now. It didn't use to say thank you. My husband gets his pretzels there twice a day, for the company."], board: ["ABOUT THE BILLBOARD", "It looked at me. I waved. It was nice. Please leave it like that."],
        therm: ["IT IS SO WARM IN KUMQUAT", "I went in to look at a phone. I stayed for supper. Whoever did that: my mother is ninety, does it also work at her place?"], cam: ["THE SPEED CAMERA IS IN LOVE", "With a pigeon. I drove by eleven times to look. It never looked at me once."], alarm: ["THE ALARM AT THE GALLERY IS SNORING", "I leaned on a painting. By accident. Nothing rang. Then a small snore. I didn't have the heart. I put a napkin over it."], payroll: ["WHO IS STEVE?", "He gets paid every week at the paving company. Nobody has met him. He sent a card."], sign: "A neighbor", say: "“It was YOU? I'm not telling. Do my mother's.”" },
    inch: { head: "DID SOMEBODY MOVE MY HOUSE?", body: "Or is it me? The couch says it's me. I measured the couch. Now the couch isn't talking to me either.", sign: "Mr. Grubman, with a tape measure", pin: "midwood:grubman", say: "“You don't know anything? Good. GOOD. Neither does the couch.”" },
    chin: { head: "FOUND: ONE CHIN", body: n => `It used to be ${n}'s. Nobody asked for the new one either.`, sign: "Will trade for eyebrows", say: "“Too late. It answers to its own name now.”", take: "“Take it. It goes with a card that isn't yours. Hold it on with your thumb.”" },
};
/** Who else has been looking at her on EVERYBODY. */
export const LOOK = {
    glass: ["A man with a magnifying glass", "He looked at your claim. Then he looked at your ceiling."], dome: ["Somebody in evening clothes", "Between courses."], collar: ["Somebody with his collar up", "“Is she as good as they say?”"],
    vacuum: ["A gray vacuum cleaner", "It went over your page twice. It hummed."], inch: ["Mr. Grubman", "He measured your photo. It was wider yesterday."], dishes: ["Local 12", "They liked your picture. It's a little wet."], board: ["The Board of Faces", "They zoomed in."], boss: n => [n, "He would like to know what he said."],
};
/** The ones who left (features/gone): EVERYBODY has their auto-reply, and nothing else. NEVER a notice about somebody missing: no "missing", no "last seen", no face, no poster (the coordinator, 2026-12-24). */
export const GONE = {
    sec: "Out of the office", sub: "Auto-reply", by: { weave: "Gone into a quieter business.", vanish: "Gone somewhere with a balcony.", hungry: "At a dinner. Still at the dinner.", drlulu: "New face, new address.", kugel: "Out.", latelulu: "On a boat.", other: "Out for milk." },
    hint: { il: p => `“Thank you for writing! I can't answer now, my hands are full. There is ${p} here, and a LOT of sun. Don't write again. Kisses.”`, us: () => "“Thank you for writing! I can't answer now, I'm closer than you think and I'm very relaxed. Don't write again.”" }, thing: { corn: "corn", juice: "an orange", hats: "somebody trying on a hat", flowers: "a flower", tea: "a glass of tea", socks: "a sock" },
    known: n => `You know where they are. They asked you not to say. They're ${n} now.`, tell: "Answer: “I know where”", sure: "They asked you not to. Send it anyway", told: "Sent. To EVERYBODY. That's the name of the place.",
    home: n => ({ from: n, msg: "You TOLD them? I had a HAT. I had a tan coming. I'm home. My mother-in-law is making soup. I'm not angry. I'm writing it down." }),
};
export const NOTE = { room: "A picture of a room with one shoe in it", pockets: "What was in his pockets", dents: n => `${n} ${+n === 1 ? "dent" : "dents"}, one photograph` };
export const PRESSER = { berel: "Insurance cards I don't do. That's Berel. He sits in the waiting chair at Nebech. He's always waiting." };
/** Somebody walked off with her laptop, and the other book was in it. */
export const BLANKET = { from: "The man with the blanket", msg: "I bought a computer. There's a BOOK in it. My wife read it out loud. She says you should be ashamed, and how do you get the goose to sit? You want it back, I'm on Coney Island Avenue. You don't want it back, I know a lady at a newspaper.", back: "The book was still in it. Somebody underlined things." };
/** The town thinks she fell off a swan (features/latelulu): her own page, the Bureau's folder, the man who sells names. She is Lou, and she reads it. */
export const LATE = {
    name: "The late Lulu B.", sub: "Late for the last time. 214 people miss her.", head: "They wrote on your page",
    wrote: [["Mrs. Glick", "31 times by mistake. Now I come on purpose."], ["Avigail", "She has my sweater. I don't want it back. I want to know where it IS."], ["Spatz", "I forgive the parking spot. The chair doesn't."], ["Mrs. Lerner", "She talked to my brother-in-law for two minutes and he got up. Who talks to HIM now?", "couch"], ["Yenta Kvetchman", "Eleven people told me they were her best friend. I'm printing all of them."]],
    seen: "Signed in: just now, from her own desk. The moderator finds that interesting.", hall: "Somebody at City Hall reads this page every day. With a mustache.",
    bureau: "We have closed your folder. There was cake. Ruthie took the clipboard home, she says it's quiet. If you are reading this, please don't. F. Feinkuchen (Agent)",
    back: { from: "EVERYBODY", msg: "Welcome back! 214 people would like to take back what they wrote. Mrs. Glick is leaving hers up." }, folder: "We have opened your folder again. There's cake in it. F. Feinkuchen (Agent)",
    presser: "Lou Lewis. From Scranton. Nice. I sold that one in 1991, to a man with a trombone. …Who did your mustache? A CHILD?",
};
/** A claim begins on her computer (features/insure › window 2): what happened, in one press; Mrs. Feinprint has read it before she gets there. Two different stories are worse than none. No coin moves by it. */
export const FORM = {
    head: "NEBECH MUTUAL WOULD LIKE TO KNOW WHAT HAPPENED", body: "In your own words. We have three. Then come to window 2 and say it again.", again: "We have your form. You may send another one. We keep both.", sign: "Mrs. Feinprint, who reads",
    opts: ["It was the wind", "It was like that already", "A goose"], sent: "“Received. Read. Read again, with a ruler.”", twice: "“Another one. How interesting. I've put them next to each other.”",
    says: ["You wrote it was the wind. I called the wind. It has a lawyer.", "You wrote it was like that already. Then what are we doing here, sweetheart?", "You wrote “a goose.” We've had four geese this month. I'm starting to know them."],
    two: (a, b) => `First you wrote “${a}.” Then you wrote “${b}.” I like them both. Which one happened?`, note: "Two stories about one claim",
};
