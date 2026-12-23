// features/computer/raidwords.js — 📦 what everybody says about the raid (roadmap 93 d). No imports: the words test reads it in node.
// Agents Feinkuchen and Brack are the Bureau of Beeps' own (phonestore/bureau.js). They read out what she DID, never what she made, typed or keeps in an app.
export const RW = {
    fishel: "Agent Feinkuchen", ruthie: "Agent Brack",
    // ── before ──
    word: ["Two people in gray asked me which floor you live on. I said it's a HOUSE.", "Somebody wanted to know if you have a computer. I said, who doesn't? I don't.", "A man with a clipboard asked about you. Very polite. I didn't like it."],
    wordIma: "Two people in gray were by Mrs. Glick. Asking about your COMPUTER. What did you do? Don't tell me. Tell me.",
    wordGlick: { from: "Mrs. Glick", thread: "Mrs. Glick", emoji: "👵", color: "#8E5CC2", msg: "Mamaleh, two people in gray asked me which floor you're on. I gave them a cookie. They wrote down the cookie." },
    lulu: ["My computer? …Oh. OH.", "Maybe I should clean up a little. On the computer."],
    letter: { from: "Bureau of Beeps", thread: "Bureau of Beeps", emoji: "✉️", color: "#546E7A", msg: "Dear Miss, we will visit in the morning, between five and noon. There is traffic. Please have your electronics ready, and if possible, a table. Warm regards, F. Feinkuchen (Agent)" },
    cold: { from: "Mrs. Glick", thread: "Mrs. Glick", emoji: "👵", color: "#8E5CC2", msg: "The flower van is gone! They said you're not that interesting. I told them, give her time." },
    old: { from: "Bureau of Beeps", thread: "Bureau of Beeps", emoji: "✉️", color: "#546E7A", msg: "We came by. Several times. Nobody was home. The clipboard is full and we need the van for somebody else. Please feel visited. F. Feinkuchen (Agent)" },
    vanWindow: ["We're waiting for a computer. I mean a customer. A customer with a computer.", "Is it the letter? He wrote it himself. Three drafts. Say something nice."],
    // ── the page on her computer ──
    page: "Before they come", tileSmall: { 1: "Somebody is asking about you", 2: "The flower van is outside", 3: "They come in the morning" },
    keeps: "What it remembers", clean: "Nothing worth a van.", wipe: "Wipe it", wipeSub: ["Half of it goes. Something may hide.", "It is starting to look too clean.", "Nobody's computer is this clean.", "This is just a lid with a light."],
    wiped: ["Gone. Mostly.", "Wiped. It smells like lemons.", "That's a lot of nothing. Good."], hid: w => `One file hid. “${w}.” Now it looks guilty.`,
    decoy: { latke: ["Put the old Latke on the desk", "Yours goes in your bag. The old one is cold."], babka: ["Make a computer out of a babka box", "Keys drawn on with a marker. It's not your best work."], on: { latke: "The old Latke is on the desk.", babka: "The babka box is on the desk." }, off: "Put yours back" },
    getzel: "Getzel at Dreidel would hold a box for a night, if you ask him.", lawyer: "When they knock you can ask for your lawyer.",
    // ── the knock ──
    knock: "Knock knock! Bureau of Beeps. Agent Feinkuchen. You remember the clipboard. This is Agent Brack. This is a crate.",
    door: ["Come in. Wipe your feet.", "I want my lawyer", "Close the door"],
    in: ["Thank you. Lovely home. Everybody stay calm. Me too.", "It smells like onions in here. I'm on duty. …Is there more?"],
    file: n => (n.length ? `It says here: ${n.map(x => `“${x}.”`).join(" ")} We'd like a word with your computer.` : "It says here… nothing. It's a very short file. We came anyway, we had the van."),
    label: "It has a cord. It has a setting. It's electronics.", labelSub: "Is it plugged in? Then I label it.", imaToaster: "That is a TOASTER!", imaSoup: "You want to take it? First you'll eat something. SIT.",
    onIt: "Easy. It runs hot. …Ow.", heavy: "What does she keep in here? Bricks?",
    cold1: "Why is it cold?", babka1: "Fishel. This one says RAISIN.", foolWarm: "Hm. Older than I thought. In the crate.", foolBabka: "Light. Very modern. In the crate.", told: "Getzel sends regards. He held out for four minutes.",
    where: "The desk is empty. Where's the computer?", whereLulu: "What computer?", whereAnd: "…Write down: “What computer.”",
    phone: "And the phone, sweetie.", phoneOpts: ["Here. Be nice to it.", "What phone?"], ring: "♪ BRRRING! IMA CALLING ♪", imaCall: "I'm in the KITCHEN. I wanted to see if they took it yet.", imaCallOut: "It's Ima. Are you eating? Why is there a man breathing?",
    bill: (paid, none) => (none ? "Nothing to pay. We found a recipe for kugel. We're keeping the kugel question open." : paid > 0 ? `That's ${paid.toLocaleString("en-US")} coins for the case. Sign here. And here. That one's for the crate.` : "No coins? …I'll put down “sorry.”"),
    stay: "And you'll come with us a little. Very thick walls. Very quiet.", fed: "This goes upstairs. All the way upstairs. Bring a sweater.",
    bye: "You'll get it all back. We lose things only on Tuesdays.", drawer: "Mrs. Kern's old phone. From the drawer. It has a map, it has Ima. It'll do.",
    lawyerAsk: "A lawyer. At this hour? Who's awake?", broke: "None you can afford, sweetie. So. We'll come in quietly.", never: "Never mind. Come in", tag: (fee, cut) => `${fee} coins · a smaller case (−${cut}%)`,
    shut: "She closed it. Ruthie, she closed it. …That's obstruction. Get the nice policeman.", shutCharge: "CLOSING A DOOR ON THE BUREAU", back: "I'll go out the back. We have a back?",
    // ── after ──
    after: { ima: ["They put a sticker on my TOASTER. It's evidence now. I made toast. I feel like a criminal.", "The lady agent took two containers of soup. SHE'S a nice girl. The things you do, I don't discuss."], own: "It's very quiet without the hum." },
    note: "PROPERTY OF THE BUREAU. BACK WHEN WE'RE DONE.", noteLulu: ["It's in a box in Queens. The precinct has an evidence room. A lawyer could ask nicely. Getzel has a floor model.", "It comes back by itself. I could also go and be charming at the precinct."],
    noteGetzel: "My desk without a computer. Getzel has it in the back. Under the good boxes.", held: "Yours is at Getzel's.",
    returned: { from: "Bureau of Beeps", thread: "Bureau of Beeps", emoji: "📦", color: "#546E7A", msg: "Your things are back on your desk. We looked at nothing private, it was all colors. The toaster may take off its label. F. Feinkuchen (Agent)" }, got: "📦 Your computer and your phone are back",
    // ── the ways back ──
    law: { title: "Get my things back", sub: "Your computer is in a box in Queens", ask: "A lawyer can have the box sent home.", fee: "Pay", bad: ["He got the toaster released. The TOASTER.", "Wrong box. You own a fax machine now. He's returning it."], ok: n => `${n}: “It's on your desk. Don't touch it for an hour. Touch it, I'm joking.”`, poor: "Not enough coins for that one." },
    ev: { name: "Evidence", who: "Clerk Zuckerbrot", hot: "📦 Evidence room", hi: ["Evidence. We have it. What did you do?", "One computer, one phone, one label maker. The label maker's ours."], sign: "✍️ Sign for my things", look: n => `🍪 “I brought cookies.” · ${n} 💰`, no: "Not today", yes: "Sign here. It's a very good signature. Take the box.",
        up: "The form is upstairs. It takes the stairs. Come back when it's down.", looked: ["Is that… behind me? A bird? I'm going to look at it for one minute.", "I don't see a box. I don't see anybody carrying a box. Good evening."], caught: ["COOKIES? Put that down as attempted cookies. Now the form starts again.", "The sergeant is right there. Hello, Sergeant! …It'll be a little longer, miss."], poor: "Those are very small cookies." },
    getz: { hold: "📦 Hold a box for me tonight", holdSay: "A box? What box? I don't ask. Is it hot? Everything here is hot.", ok: "Under the good boxes. Nobody looks under the good boxes.", back: "📦 My box, please", backSay: "Here. I didn't open it. I shook it.", floor: n => `The floor model · ${n} 💰`, floorSay: "It's been on the floor. That's why it's a floor model. When yours comes home, it comes home too.", none: "You don't have a computer to hide, sweetheart. You have a desk.", after: "They came to you TOO? They labeled my kettle. It was plugged in. I had no defense." },
};
/** The odd jobs (gigs.js). Nothing here is a method: a picture is swapped, a machine sneezes, a man moves up a line. */
export const GW = {
    fixer: { from: "THE FIXER", thread: "fixer", emoji: "🕶️", color: "#455A64", msg: "You have a computer, kid? Good. There's a tile on it now, Odd jobs. It isn't from me. Nothing's from me." },
    title: "Odd jobs", small: "It isn't from anybody", head: "Pay the Fixer first. Then it's you, and luck.", play: "Do it", stake: n => `Costs ${n}`, pay: n => `pays ${n}`, poor: "The Fixer doesn't do later.", again: "Back to the jobs",
    how: { mayor: "City Hall has one computer. Swap the mayor's picture while the guard is away from it.", parking: "The parking computer has a nose. Tickle it when the feather is there.", queue: "Moishe wants to be first for the new Kumquat. Push while the next one isn't looking." },
    act: { mayor: "Swap a piece", parking: "Tickle", queue: "Push Moishe" },
    slip: { mayor: "The guard: “Who's there? …Is it Tuesday?”", parking: "It sniffed. It's suspicious.", queue: "“HEY. I was standing here.”" },
    won: { mayor: "The mayor's screen is now a goose in a sash. He thinks it's a good likeness.", parking: "It sneezed. Four hundred tickets went out the window. A made-up street is free tonight.", queue: "Moishe is first! He doesn't want a phone. He just wanted to be first." },
    lost: { mayor: "It's the mayor again, but upside down. They called somebody.", parking: "It didn't sneeze. It coughed. Everybody got two tickets.", queue: "Moishe went for a sandwich. He's last." },
    fee: n => `+${n}`, gone: n => `The Fixer keeps the ${n}.`, left: "Your computer will remember this for a while.",
};
