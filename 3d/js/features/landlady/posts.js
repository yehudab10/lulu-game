// features/landlady/posts.js — 🧾 NOT ONLY TENANTS: a shop, a route of machines, a company, the mayor's chair and a name in lights each
// bring somebody who needs her (ci/polish-connect). The same engine, the same one thing a day (rules.js); they stand at the door of the
// place itself. { id, has() → she has it · at() → where (the town's own spot, or null: not in this town) · look, story }.
// The stories lean on the OTHER things she owns (needs: "shop" | "machine" | "house" | "tenant" | "mayor"): owning two things is more than
// twice one. Same shape as people.js; nothing here pays a coin.
import { ctx } from "../../core/ctx.js";

const spot = k => (ctx.town && ctx.town.active && ctx.town.spot ? ctx.town.spot(k) : null);
const shopRec = () => { const P = ctx.playershops; if (!P || !P.mine || !ctx.town || !ctx.town.active) return null; const L = P.mine(); return P.fronts().find(f => L.some(s => s.id === f.id)) || null; };
const machine = () => { const R = ctx.route; if (!R || !R.on || !ctx.town) return null; const m = R.S.machines.find(x => x.spot && x.spot.startsWith(ctx.town.id + ":")); return m ? spot(m.spot.split(":")[1]) : null; };
const mayorOf = () => { try { const O = ctx.careers.debug.office; return ["midwood", "lakewood"].find(t => O.isMayor(t)) || ""; } catch (e) { return ""; } };
export const OWNS = {
    shop: () => { try { return ctx.playershops.mine().length > 0; } catch (e) { return false; } },
    machine: () => { try { return ctx.route.on && ctx.route.S.machines.some(m => m.spot); } catch (e) { return false; } },
    house: () => { try { return ctx.realestate.count() > 0; } catch (e) { return false; } },
    mayor: () => !!mayorOf(),
    company: () => { try { const j = ctx.corp.job(); return !!(j && j.rung >= 4) || !!(ctx.ipo && ctx.ipo.on && ctx.ipo.listing()); } catch (e) { return false; } },
    fame: () => { try { return ctx.broadway.on && ctx.broadway.fame() >= 25; } catch (e) { return false; } },
};

/** In front of her company's street door; a company without one (Kumquat Park, a stock of her own): he came to look for her at Ima's. */
const office = () => {
    if (!ctx.town || ctx.town.id !== "midwood") return null;
    let f = null; try { const j = ctx.corp.job(); f = ctx.corp.officeDoor(j ? j.co : "aba"); } catch (e) { /* no office yet */ }
    return f && f.nx != null ? f : ima();
};
const ima = () => spot("luluHome") || spot("home");

export const POSTS = {
    pinny: { short: "Pinny", has: OWNS.shop, at: shopRec, look: { emoji: "🧑", key: "npcMan", colors: { Top: "#FFB300", Bottom: "#37474F" } }, last: "I put up a sign: EMPLOYEE OF THE MONTH. It's me. There's only me.", story: [
        { id: "broom", sms: "Hello, this is Pinny. I'm nineteen and I'm in front of your store with my own broom.", porch: "I swept. Nobody asked me. I also swept the store next door. Then I swept it back.",
            q: "My uncle says a person should start at the bottom. Do you have a bottom?", a: [
                ["Start today, Pinny", { mood: 2, say: "TODAY! I have to call my uncle! …He says ask about lunch.", react: { kind: 2 } }],
                ["Lunch and a shirt · 35", { cost: 35, mood: 2, say: "It says PINNY on it! In THREAD! I'm never taking it off! That's a promise and a problem!", react: { kind: 2 } }],
                ["Come back with a plan", { mood: 1, say: "A plan. I have a broom. …I'll make a plan about the broom." }]] },
        { id: "shelves", sms: "Hello, this is Pinny. I organized the store. By feeling.", porch: "The kugel is next to the pillows. Because they're both soft. People are ARGUING. They love it.",
            q: "A lady cried in the soft section. Good crying. Do I put it back?", a: [
                ["Leave the soft section", { mood: 2, say: "There's also a LOUD section. It's one balloon.", react: { wild: 1 }, tale: "softsection" }],
                ["Back the way it was", { mood: 0, say: "Okay. Kugel with kugel. It's very… correct." }],
                ["Paint a sign for it · 40", { cost: 40, mood: 2, say: "SOFT. In big soft letters. A man came from Lakewood to stand in it.", react: { kind: 1 }, tale: "softsection" }]] },
        { id: "machine", sms: "Hello, this is Pinny. I had an idea and I need somebody to stop me.", porch: "Hot kugel. In a vending machine. You press a button, and your grandmother comes out. The smell of her.",
            q: "I did it with a shoebox at home. My mother paid me two dollars. What do you say?", a: [
                ["Put it in my machine", { needs: "machine", mood: 2, say: "You HAVE a machine?! The man at the front desk ate four. He's pressing it again. He's not even hungry.", react: { wild: 1, kind: 1 }, tale: "kugelmachine" }],
                ["Try it here first", { mood: 1, say: "The shoebox is by the door. It's hot. It's also me. I'm behind the shoebox." }],
                ["I'm stopping you", { mood: 1, say: "Thank you. I could feel it going wrong around the gravy." }]] },
        { id: "room", sms: "Hello, this is Pinny. My uncle moved to Florida. I found out from the couch. It was gone.", porch: "I can sleep in the soft section. I tested it. For work.",
            q: "It's only until I'm a millionaire. My uncle says two years.", a: [
                ["There's a room in my house", { needs: "house", mood: 2, say: "With a DOOR? That CLOSES? …I'll bring my broom. Your tenants will love me. I start at six.", react: { kind: 2 }, tale: "pinnyroom" }],
                ["A bed, and the key · 80", { cost: 80, mood: 2, say: "You're giving me the KEY? …I locked it. I unlocked it. I locked it. I'm the manager.", react: { kind: 2 }, tale: "pinnyroom" }],
                ["You can stay with Ima", { mood: 2, say: "Your Ima already called me. She has questions about my socks.", react: { kind: 1 } }]] },
    ] },
    zilber: { short: "Mrs. Zilber", has: OWNS.machine, at: machine, look: { emoji: "👵", key: "npcWoman", colors: { Top: "#546E7A", Hair: "#ECEFF1" }, name: "Mrs. Zilber" }, last: "I told the building: this machine has an owner. You can call her by her first name. You should call her Mrs. Zilber's Lulu.", story: [
        { id: "dollar", sms: "You own the snack machine? It has my dollar. I've been standing here since breakfast.", porch: "E4. I pressed E4. It thought about it. It said no.",
            q: "I don't want the snack. I want an apology.", a: [
                ["I'm sorry, Mrs. Zilber", { mood: 2, say: "Not from you. From IT. …It hummed. I'll accept that.", react: { kind: 1 } }],
                ["Give it a kick", { mood: 1, say: "OY! Three dollars came out! And a sandwich! Whose sandwich? …It's warm.", react: { wild: 1 } }]] },
        { id: "prices", sms: "I'm by the machine. The chips went up a nickel in my heart.", porch: "I watch who buys. I have a chair now. The nurse buys pretzels when she's sad.",
            q: "She's had pretzels since Monday. A person should say something.", a: [
                ["Leave a note in E4", { mood: 2, say: "'You're doing a good job.' She read it. She bought E4 for the whole floor.", react: { kind: 2 }, tale: "e4" }],
                ["Pretzels on the house · 30", { cost: 30, mood: 2, say: "It gave and it gave! She laughed! A man in a cast danced!", react: { kind: 2 }, tale: "e4" }],
                ["It's only a machine", { mood: -1, say: "Only a machine. The chair is only a chair. I'm only a Zilber." }]] },
        { id: "chair", sms: "They want to take away my chair. They say it's a lobby. Come say something in a suit.", porch: "I don't work here. I don't live here. I just know everything here.",
            q: "What are you going to tell them that I am?", a: [
                ["The manager", { mood: 2, say: "Manager! He shook my HAND! I fired him. He doesn't work for you. It still felt nice.", react: { trusted: 1 }, tale: "zilber" }],
                ["My landlady advisor", { needs: "house", mood: 2, say: "Advisor! Then I advise: call your tenants more. And eat something.", react: { trusted: 1 }, tale: "zilber" }],
                ["A better chair · 60", { cost: 60, mood: 2, say: "It ROLLS! I can know everything on TWO floors!", react: { kind: 1 }, tale: "zilber" }]] },
    ] },
    shaya: { short: "Shaya", has: OWNS.company, at: office, look: { emoji: "🧑‍💼", key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#455A64" } }, last: "They gave me a window. It looks at a wall. It's a good wall.", story: [
        { id: "four", sms: "It's Shaya from accounting. We're four coins over. I haven't slept.", porch: "Four coins. We didn't make them. We didn't take them. They're just… ours. I'm frightened.",
            q: "I checked nine years. I called my mother. What do we do with four coins?", a: [
                ["Buy yourself a coffee", { mood: 1, say: "But then we're ZERO over. …Zero. It's beautiful. Extra sugar?" }],
                ["Put them in the charity box", { mood: 2, say: "I put them in. The box is now four coins over. That's THEIR accountant's problem.", react: { kind: 1 } }],
                ["Frame them", { mood: 2, say: "They're on the wall. Under them it says: WE DON'T KNOW.", react: { wild: 1 }, tale: "fourcoins" }]] },
        { id: "meeting", sms: "It's Shaya. The Tuesday meeting is still going. It's Thursday.", porch: "It's about whether to have fewer meetings. They're very close.",
            q: "Somebody has to go in. They listen to you. Or to the smoke alarm.", a: [
                ["Turn off the lights", { mood: 1, say: "They lit candles. It's a BANQUET now. They're electing a chairman.", react: { wild: 1 } }],
                ["Send in food, take the chairs · 45", { cost: 45, mood: 2, say: "They ate standing up. They agreed in four minutes. That's a management style!", react: { trusted: 1 }, tale: "meeting" }],
                ["Everybody go home", { mood: 2, say: "They CHEERED. One man asked where he lives. We're looking it up.", react: { kind: 2 }, tale: "meeting" }]] },
        { id: "rent", sms: "It's Shaya. I ran the numbers on your whole life. Can we talk outside?", porch: "You have money in six drawers and one of the drawers is open.",
            q: "The accounts say you never spend anything on yourself. Is that a mistake?", a: [
                ["It's a mistake. Fix it", { mood: 2, say: "I put in a new line. It says LULU: ONE NICE THING. It's empty. Please go and fill it." }],
                ["I like it that way", { mood: 1, say: "I wrote 'happy' in the notes. There's no column for it. I made a column." }],
                ["A plant for your desk · 25", { cost: 25, mood: 2, say: "A PLANT? For ME? I'm naming it Assets.", react: { kind: 2 } }]] },
    ] },
    adler: { short: "Mr. Adler", has: OWNS.mayor, at: () => (ctx.town && ctx.town.id === mayorOf() ? spot("cityhall") : null), look: { emoji: "👴", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#3E2723" } }, last: "I voted for you. Twice. Not on the same day. I'm joking. Don't check.", story: [
        { id: "gerald", sms: "Madam Mayor? I'm in front of City Hall. It's about my pothole. His name is Gerald.", porch: "Eleven years he's in front of my house. Four mayors. He outlived three of my cars.",
            q: "They want to fill him. TODAY. He's a landmark. Ducks come.", a: [
                ["Gerald stays", { mood: 2, say: "She said GERALD STAYS! You hear, Gerald? …He can't hear. He's a pothole. But he KNOWS.", react: { wild: 1 }, tale: "gerald" }],
                ["Put a little fence · 70", { cost: 70, mood: 2, say: "A fence and a plaque! The ducks came in PAIRS. One brought bread.", react: { kind: 1 }, tale: "gerald" }],
                ["Fill him, Mr. Adler", { mood: 1, say: "…It's time. I'll say a few words. 'You were deep, Gerald.' That's all I have.", react: { trusted: 1 } }]] },
        { id: "bus", sms: "Madam Mayor. I'm by City Hall again. There's a line behind me. I'm not with them. I'm IN FRONT of them.", porch: "The lady wants a tree. The man wants the lady's tree gone. The boy wants to know if you're famous.",
            q: "They'll each take one minute. That's two hours. What do I tell them?", a: [
                ["I'll hear them all", { mood: 2, say: "Three hours. You heard EVERYBODY. The last man had no complaint. He just came to watch.", react: { trusted: 2 }, tale: "line" }],
                ["Seltzer for the line · 40", { cost: 40, mood: 2, say: "They forgot what they wanted! It's a PARTY now! They made friends! One got a tree!", react: { kind: 2 }, tale: "line" }],
                ["Tell them to write it down", { mood: 0, say: "They're writing. One's writing a novel. You're in it. You're not the good guy." }]] },
        { id: "statue", sms: "Madam Mayor. Don't get upset. There's a statue.", porch: "I made it. It's you. It's potatoes. It was going to be marble, but I had potatoes.",
            q: "It's got your nose. It's a very good potato. Where do we put it?", a: [
                ["In the lobby. I'm honored", { mood: 2, say: "By Tuesday it'll have little roots. You're GROWING, Madam Mayor.", react: { kind: 2 }, tale: "potatolulu" }],
                ["Make it into kugel", { mood: 2, say: "A mayor who feeds the people WITH HERSELF. …That came out wrong. The kugel came out perfect.", react: { wild: 1, kind: 1 }, tale: "potatolulu" }]] },
    ] },
    perel: { short: "Perel", out: 6.4, has: OWNS.fame, at: () => (ctx.town && ctx.town.id === "midwood" ? ima() : null), look: { emoji: "👩", key: "npcWoman", colors: { Top: "#EC407A", Hair: "#6D4C41" } }, last: "The club has a new rule. Rule one: let her eat.", story: [
        { id: "club", sms: "Hi! You don't know me! I'm the president of your fan club! I'm in front of your Ima's house!", porch: "We have one member! It's me! But I come to every meeting!",
            q: "We'd like you to say something. To all of us. I'll stand further away so it feels bigger.", a: [
                ["Thank you for coming!", { mood: 2, say: "She said THANK YOU! I'm writing it in the minutes! I wrote it already! I wrote it before you came!", react: { kind: 1 } }],
                ["Join the club yourself", { mood: 2, say: "TWO MEMBERS! We've DOUBLED! We need a bigger porch!", react: { wild: 1 }, tale: "fanclub" }]] },
        { id: "hall", sms: "Hi! It's Perel! The club has nine people now! Your Ima gave everybody soup and now they won't leave!", porch: "She told them stories. About when you were four. There was a colander.",
            q: "We need a place to meet. Somewhere without your Ima. Don't tell her I said that.", a: [
                ["One of my houses", { needs: "house", mood: 2, say: "In a house of HERS! We'll touch NOTHING! We'll touch one doorknob! We'll take turns!", react: { kind: 2 }, tale: "fanclub" }],
                ["Rent the back of the Lanes · 60", { cost: 60, mood: 2, say: "BOWLING! Your fans BOWL! We're called the Gutter Lulus!", react: { kind: 1, wild: 1 }, tale: "gutter" }],
                ["Let Ima keep them", { mood: 1, say: "Mrs. Fruchter joined. She's never seen you act. She's there for the colander story." }]] },
        { id: "other", sms: "Hi. It's Perel. There's another club. For somebody else. They have JACKETS.", porch: "They have forty people. And jackets. I made us a sash. It fell off.",
            q: "Tell me the truth. Are we small?", a: [
                ["You were first", { mood: 2, say: "We were FIRST. …I'm putting that on the sash. FIRST. And a safety pin.", react: { kind: 2 } }],
                ["Jackets for everybody · 110", { cost: 110, mood: 2, say: "They're PINK! They have your FACE on the back! From behind, there's nine of you!", react: { kind: 1, wild: 1 }, tale: "jackets" }]] },
    ] },
};
