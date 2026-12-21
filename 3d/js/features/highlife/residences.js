// features/highlife/residences.js — 🏙️ THE RESIDENCES TABLE: one engine (penthouse.js), a residence = a ROW.
// Each row: the building + its street door (a wallst room key: `room`, the door is `<room>Door`), who stands at the door
// (`doorman`) and who decides (`president` — a super, a landlord, a co-op board, a sales office: each with his or her own
// lines and own idea of who is suitable: `board` = the weights of her money story), the floor + unit (`unit()` — a LINE of
// apartments, never "the only one": every player gets her own unit, derived from her player id), the look (the room in
// wallst/penthouse.js › LOOKS[room]), the lease a night, the price, the upkeep a night, the envelope road (`gift`), and
// what the board minds after (`evict`: a played day's chance it meets about a money crime on file; 0 = never).
// Rows inherit every number / line they don't set from PENT (the classic tower penthouse, data.js) — the tower's row IS PENT.
// The ladder (lease a night · buy): one-bedroom 120 · 85,000 → loft 650 · 340,000 → tower 2,000 · 900,000 → Crown 4,500 · 2,200,000.
// Nothing here pays: a sale returns less than she paid (sell < 1), proven for every row in highlifeplaces' 200-round sim.
import { PENT } from "./data.js";

const n = x => x.toLocaleString("en-US");
const ROW = o => Object.assign({}, PENT, o, { board: Object.assign({}, PENT.board, o.board || {}), gift: Object.assign({}, PENT.gift, o.gift || {}),
    rows: Object.assign({}, PENT.rows, o.rows || {}), no: Object.assign({}, PENT.no, o.no || {}), yes: Object.assign({}, PENT.yes, o.yes || {}), letGo: Object.assign({}, PENT.letGo, o.letGo || {}) });

export const RES = {
    // ── 🪟 the starter: a one-bedroom at the back of Nickel & Dime's building, a view of an air shaft. Mr. Feivish the super
    //    minds ONE thing: is the rent paid (owing + the money). Warrants? "Everybody's got a cousin."
    resShaft: ROW({ id: "resShaft", room: "resShaft", lot: "brokerage", order: 0,
        name: "the one-bedroom over Nickel & Dime", short: "the one-bedroom", building: "Nickel & Dime's building", emoji: "🪟", color: "#5d4037",
        night: 120, price: 85000, maint: 40, sell: 0.85, forced: 0.65, fee: 50,
        board: { p0: 0.82, rich: 0.08, richLease: 2400, heat: 0, warrant: 0, owing: 0.45, tries: 0.06, triesFade: 2 },
        gift: { n: 400, up: 0.25, p0: 0.04, dp: 0.06, fine: 1500, charge: "BRIBING A BUILDING SUPER" },
        evict: 0, crimes: /^$/,
        floors: [2, 4], letters: "R", unitWord: (f, l) => `${f}${l} (the back)`,
        doorman: "Mr. Feivish (the super)", president: "Mr. Feivish (the super)", housekeeper: null,
        hello: ["You lost? This is the side door. The side door's for the apartments. The apartments are… a word.", "Feivish. The super. Also the plumber. Also the guy who says no to dogs."],
        home: ["Evening. The hot water's back. Don't ask how long.", "Your mail's on the radiator. It's warm mail now."],
        ask: "\"An apartment? There's one at the back. It's got a window. The window's got a wall. Want to see?\"",
        interview: "\"First month up front. I don't do credit checks. I do LOOK checks. You look… fine.\"",
        yes: { lease: "\"Done. Rent goes to your accountant, every night. The key sticks. Lift and turn. No — lift.\"", buy: "\"You're BUYING it? Nobody buys it. Mazel tov. You own a wall view now.\"" },
        no: { owing: "\"Your accountant's statement says you're behind. I don't rent to behind. Behind is where the trouble lives.\"", heat: "\"No. Something about you smells like a subpoena.\"", warrant: "\"No.\"", any: "\"Not today. The pipes are moody. So am I.\"",
              tries: "\"Again? Come back when the radiator stops knocking. So, never. Come back Tuesday.\"" },
        rows: { gift: x => `A tip for Mr. Feivish · ${n(x)}` },
        giftTaken: "He pockets it without looking. \"For the boiler. The boiler thanks you. The boiler doesn't talk. I talk.\"",
        scandal: "THE MIDWOOD SHMOOZE (page 31, small): SUPER TAKES TIPS. Mr. Feivish: \"It was for the BOILER.\" The boiler declined to comment.",
        letGo: { lease: "Feivish takes the key back. \"Lift and turn. You never learned.\"", sold: x => `Sold back: ${n(x)}. Feivish sold it to a man with a parrot. The parrot loves the wall.` },
        dropped: "Mr. Feivish changed the lock: two weeks unpaid. Your things are in the basement. Next to the boiler. They're warm.",
        arrears: "Mr. Feivish (on a napkin): \"Two weeks behind on the common charges. Pay your accountant or I sell it. I know a guy with a parrot.\"",
        foreclosed: x => `Mr. Feivish sold the one-bedroom to cover what you owed. What was left, ${n(x)}, went to Mr. Zeitlin.`,
        evicted: "Mr. Feivish: you're out. Your things are by the boiler.", door: ["Feivish, by the side door. \"Your stuff's in the basement. I labelled it. 'STUFF'.\""],
        view: ["A brick wall. Up close. You could high-five the building next door.", "A pigeon sits on the opposite sill and looks at you like YOU'RE the one in the wrong building.", "If you lean all the way out and look up, there's a square of sky. It's yours. Well — rented."],
        sofa: ["The loveseat is green and a little bit sad. You love it anyway.", "You sit. The radiator knocks twice. Somebody upstairs knocks back."],
        piano: ["The keyboard has one setting: 'church organ'. Feivish bangs on the pipe. Encore."],
        keeper: [], sub: { lease: "every night, slept in or not", buy: "the common charges, every night" } }),
    // ── 🧱 the loft over the Exchange: Mr. Gornisht the landlord minds ONLY the rent (owing, the money). Not where it's from.
    resLoft: ROW({ id: "resLoft", room: "resLoft", lot: "exchange", order: 1,
        name: "the Ticker Lofts over the Exchange", short: "the loft", building: "the Exchange (the Ticker Lofts)", emoji: "🧱", color: "#8e4530",
        night: 650, price: 340000, maint: 160, sell: 0.86, forced: 0.68, fee: 250,
        board: { p0: 0.72, rich: 0.15, richLease: 18000, heat: 0, warrant: 0.05, owing: 0.4, tries: 0.08, triesFade: 3 },
        gift: { n: 6000, up: 0.3, p0: 0.08, dp: 0.1, fine: 4000, charge: "BRIBING A LANDLORD" },
        evict: 0.05,
        floors: [4, 9], letters: "ABCDEF", unitWord: (f, l) => `Loft ${f}${l}`,
        doorman: "Benny (the porter)", president: "Mr. Gornisht (the landlord)", housekeeper: null,
        hello: ["The Ticker Lofts. Freight elevator's round the side. It's the only elevator. It's very honest.", "You here for a loft? Mr. Gornisht's upstairs. He comes down for money. Only money."],
        home: ["Evening. The freight's waiting. Pull the gate, then the other gate.", "Up you go. The bell rang at four. You can still hear it in the walls."],
        ask: "\"Mr. Gornisht? He's in. He's always in when someone says 'loft'. I'll get him.\"",
        interview: "\"I don't care what you do. I don't care where it's from. I care that it's here on the first. Is it here on the first?\"",
        yes: { lease: "\"Done. The rent goes to your accountant. Every night. The bell goes off at 9:30 every morning. It's included.\"", buy: "\"Sold. It's yours. The building's charges every night. The bell, still, every morning.\"" },
        no: { owing: "\"Your accountant says you're behind. I don't do behind. I do ON TIME.\"", warrant: "\"No. Not because of the police. Because police come at night and they ring EVERY bell.\"", heat: "\"No. Something.\"",
              any: "\"No. Today the answer's no. Tomorrow? Also probably no. Friday, ask again.\"", tries: "\"You again. Bring the money, not the face.\"" },
        rows: { gift: x => `A year's "key money" in cash · ${n(x)}` },
        giftTaken: "\"Key money.\" He counts it twice. \"No receipt. Receipts are for people who like taxes.\"",
        scandal: "THE MIDWOOD SHMOOZE: CASH \"KEY MONEY\" AT THE TICKER LOFTS. Mr. Gornisht: \"Key money is a TRADITION.\" The tax office: \"So is this.\"",
        letGo: { lease: "Gornisht takes the key. \"First of the month, you were always on time. Nearly.\"", sold: x => `Sold back through Gornisht: ${n(x)}. He's already showing it to a sculptor.` },
        dropped: "Mr. Gornisht ended your lease: two weeks unpaid. Your things are in the freight elevator. Going up and down.",
        arrears: "Mr. Gornisht: the building's charges are two weeks behind. Pay your accountant, or I sell it. I sell fast.",
        foreclosed: x => `Mr. Gornisht sold the loft to cover what you owed. What was left, ${n(x)}, went to Mr. Zeitlin.`,
        evicted: "Mr. Gornisht: the police rang every bell in the building at 3 a.m. Out.", door: ["Benny, by the freight door. \"Gornisht says you're out. Your boxes are in the freight. Second floor. Or fourth. It moves.\""],
        view: ["Factory windows, floor to ceiling. The towers lean in close like they want to read your mail.", "Below: the Exchange's roof, three pigeons and a man smoking where he shouldn't. Above: everything else.", "Every morning at 9:30 the bell rings downstairs and your coffee jumps."],
        sofa: ["Leather, cracked in all the right places. It's seen things. It's not saying.", "You sink into the leather. It squeaks. Very rudely."],
        piano: ["The upright is out of tune in a way that sounds expensive in a loft."],
        keeper: [], sub: { lease: "every night, slept in or not", buy: "the building's charges, every night" } }),
    // ── 🏙️ the classic: Chutzpah Tower · 70 (PENT itself — old money minds dirty money: warrants + heat).
    penthouse: ROW({ id: "penthouse", room: "penthouse", lot: "fund", order: 2, building: "Chutzpah Tower", floors: [66, 70], letters: "ABCD", unitWord: (f, l) => `Penthouse ${f}${l}`, keeper: PENT.shapiro }),
    // ── 👑 the Crown: a glass duplex under the bank tower's gold crown. Ms. Glanz of the developer's sales office minds the
    //    PAPERS (heat = the Shmooze, a money crime = bad press for the building) more than the past, and wants to see money.
    resCrown: ROW({ id: "resCrown", room: "resCrown", lot: "bank", order: 3,
        name: "the Crown, the glass duplex", short: "the Crown", building: "the bank tower (the Crown)", emoji: "👑", color: "#00695c",
        night: 4500, price: 2200000, maint: 1100, sell: 0.86, forced: 0.68, fee: 2000,
        board: { p0: 0.5, rich: 0.3, richLease: 140000, heat: 0.18, warrant: 0.2, owing: 0.3, tries: 0.1, triesFade: 5 },
        gift: { n: 60000, up: 0.35, p0: 0.15, dp: 0.12, fine: 40000, charge: "COMMERCIAL BRIBERY" },
        evict: 0.15,
        floors: [53, 55], letters: "NESW", unitWord: (f, l) => `Crown ${l} (${f}–${f + 1})`,
        doorman: "Anton (the concierge)", president: "Ms. Glanz (the sales office)", housekeeper: "Mr. Oyvind (the house manager)",
        hello: ["Welcome to the Crown. Do you have an appointment, or do you have a helicopter?", "The Crown. Residents, guests, and people who look like they could be either. Which are you?"],
        home: ["Welcome home. Your elevator. Only yours. It knows your shoes.", "Good evening. Two floors of glass, all lit for you. The electricity bill is lit too."],
        ask: "\"The Crown? Ms. Glanz from the sales office is here. She's always here. She lives on commission.\"",
        interview: "\"Darling. Sit. I don't care about your past. I care about your PRESS. Who's writing about you this week?\"",
        yes: { lease: "\"Approved! The lease on your accountant's statement, every night. Smile for the building's newsletter.\"", buy: "\"SOLD! Two floors, a crown, and a view of everyone else's roof. The charges are every night. The glamour is free.\"" },
        no: { heat: "\"No, darling. You were in the Shmooze. Not the nice page.\"", warrant: "\"No. Police at the door is bad for the brochure.\"", owing: "\"No. Your accountant sounded… unpaid. The Crown doesn't do unpaid.\"",
              any: "\"Not this season, darling. Try next season. Wear something taller.\"", tries: "\"Again? Darling, persistence is lovely in a brochure. Not in my office.\"",
              broke: x => `"Darling. The Crown would like to see ${n(x)}. Not a feeling. Coins."` },
        rows: { gift: x => `A "consulting fee" for the sales office · ${n(x)}` },
        giftTaken: "She slides it into a folder marked BROCHURE. \"Consulting. Lovely. Now — your press.\"",
        scandal: "THE MIDWOOD SHMOOZE: THE CROWN'S \"CONSULTING FEES\" — 60,000 in a brochure folder. Ms. Glanz is now selling timeshares in New Jersey.",
        letGo: { lease: "The lease ends tonight. Anton bows. The elevator sulks.", sold: x => `Sold back through the sales office: ${n(x)} after their commission. Ms. Glanz has a hedge-fund dentist lined up.` },
        dropped: "The Crown ended your lease: two weeks unpaid. Your things are with Anton. In garment bags. Labelled.",
        arrears: "The Crown's sales office: your charges are two weeks behind. Pay your accountant, or we sell it. We sell beautifully.",
        foreclosed: x => `The Crown sold the duplex to cover what you owed. What was left, ${n(x)}, went to Mr. Zeitlin.`,
        evicted: "The Crown's board met: bad press. The duplex is no longer yours. Anton has your things.", door: ["Anton, by the glass doors. \"The sales office has… reconsidered. Your things are in garment bags. I steamed them.\""],
        view: ["You're ABOVE the other towers. Their roofs have little gardens and one sad pool. Clouds go by below your feet.", "Gelt Street from up here is a model railway made of money.", "You can see Chutzpah Tower's penthouse. Somebody there is looking up at you. You wave. Down."],
        sofa: ["The sofa is the colour of a swimming pool you'd never swim in.", "You sit. The glass, the clouds, the sofa. You feel like a coin in a very nice wallet."],
        piano: ["A white grand under a gold crown. You play 'Chopsticks'. It sounds like a merger."],
        keeper: ["The upstairs is aired, the terrace is swept, and a cloud got in. I shooed it.", "The building's newsletter wants a photo. I said you're 'unavailable'. It made you sound important.", "Your accountant called. He asked how many floors. I said two. He sat down."],
        sub: { lease: "every night, slept in or not", buy: "the charges, every night" } }),
};
export const ORDER = Object.values(RES).sort((a, b) => a.order - b.order).map(r => r.id);
export const byRoom = room => Object.values(RES).find(r => r.room === room) || null;
/** A small stable hash → [0, 1). */
export function h01(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
/** Her unit in a residence (a line of apartments): floor + letter from her player id — stable, and two players' differ. */
export function unit(id, pid) {
    const r = RES[id] || RES.penthouse, u = h01(String(pid || "lulu") + ":" + id), span = r.floors[1] - r.floors[0] + 1;
    const f = r.floors[0] + Math.floor(u * span) % span, l = r.letters[Math.floor(h01(String(pid) + "#" + id) * r.letters.length) % r.letters.length];
    return r.unitWord(f, l);
}
