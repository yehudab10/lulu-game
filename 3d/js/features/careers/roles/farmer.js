// features/careers/roles/farmer.js — 🚜 THE FARMER (plan §6.10) at Kugel Acres (features/farm: the place, Yankel, the 12
// beds). PURE data: the row the engine reads, the six crops, every number and line. The way in is BUYING IN (a lease
// from Yankel: a sink); there is no desk, no exam and no shift — the work is the beds: plant, water once a real day,
// harvest, carry the crates to the stand. Rules: ../farming.js (pure, tested in Node); the live part: ../farmwork.js.
export default {
    id: "farmer", name: "Farmer", icon: "🚜", color: "#7CB342",
    home: { spot: "farm", pin: "hw:farm", place: "farm", name: "Kugel Acres", who: "Farmer Yankel" },
    region: ["us"], adult: false, public: false,
    ways: ["buy"],
    ranks: [
        { name: "Hobby Gardener", title: "" },
        { name: "Farmer", title: "Farmer" },
        { name: "Big Farmer", title: "Farmer" },
        { name: "Co-op Chair", title: "Chair" },
        { name: "Agri-Macher", title: "Macher" },
    ],
    /** Beds she may work, by rank (the farm has 12). */
    plots: [2, 4, 6, 9, 12],
    /** The lease from Yankel: coins (a sink, never refunded) for this many real days. Lapsed = the beds wait (nothing
     *  dies); she pays again to work them. */
    lease: { coins: 150, days: 7 },
    shift: null, pay: null, calls: [],
    // work clothes (earned with the lease, never sold): the straw hat is DRAWN (uniforms.js › career_farmer)
    uniform: [
        { id: "farm_shirt", slot: "top", color: "#C0392B", name: "Plaid work shirt", icon: "👚", line: "Red plaid, sleeves rolled. Smells like hay. In a good way." },
        { id: "farm_skirt", slot: "skirt", color: "#3F5F8A", name: "Denim work skirt", icon: "👗", line: "Long, denim, two pockets full of seed packets." },
        { id: "farm_boots", slot: "shoes", color: "#6B4F33", name: "Muck boots", icon: "🥾", line: "Brown. They were green once. Don't ask what the brown is." },
        { id: "farm_hat", slot: "acc", shape: "career_farmer", color: "#E3C462", name: "Straw hat and gloves", icon: "👒", line: "Yankel's spare. It fits. He's a little hurt about that." },
    ],
    strikes: {},
    players: { look: true, light: [], heavy: [] },

    /** The crops (nothing ritual). seed: coins a bed (a sink) · days: real days to grow (Shabbos / Yom Tov don't count) ·
     *  units: a bed's harvest when watered every day · price: coins a unit before the day's market · months: when the
     *  seed is sold (1–12; none = all year) · col: its colours for the bed [leaf, fruit]. Order = the wire's letters. */
    crops: {
        cucumber:   { name: "Cucumbers",    emoji: "🥒", seed: 6,  days: 1, units: 8,  price: 3,  col: ["#5E9C3F", "#3F7D2E"], to: "the pickle shop" },
        potato:     { name: "Potatoes",     emoji: "🥔", seed: 10, days: 2, units: 10, price: 6,  col: ["#4F8A3A", "#C9A66B"], to: "a kugel" },
        sunflower:  { name: "Sunflowers",   emoji: "🌻", seed: 8,  days: 2, units: 6,  price: 9,  col: ["#6FA046", "#F7C52B"], to: "the seed stand" },
        apple:      { name: "Apples",       emoji: "🍎", seed: 16, days: 3, units: 12, price: 10, col: ["#4C8B3B", "#D0312D"], to: "the stand" },
        pumpkin:    { name: "Pumpkins",     emoji: "🎃", seed: 18, days: 3, units: 4,  price: 34, col: ["#5B8F3A", "#E67E22"], months: [9, 10, 11], to: "a soup" },
        strawberry: { name: "Strawberries", emoji: "🍓", seed: 12, days: 2, units: 14, price: 6,  col: ["#5FA245", "#E53950"], months: [6, 7, 8], to: "a shortcake" },
    },
    /** Her crates hold this many units, all crops together (a full shed: sell before she picks more). */
    crateMax: 96,
    /** The day's market (the same for everyone on a world date): each crop's price moves inside ± this share… */
    swing: 0.25,
    /** …and her own dip: every `dipEvery` units of one crop she has sold today takes `dip` off its price (floor `dipFloor`). */
    dipEvery: 24, dip: 0.2, dipFloor: 0.5,
    /** Service points: the first harvest of a real day, by how the best bed was watered (data.js › SP). */

    L: {
        row: "🌱 Rent two beds · 150 a week",
        renew: "🌱 Pay the week's rent · 150",
        sell: "🧺 Sell my crates",
        pitch: "Two beds, out back, by the scarecrow. A hundred fifty a week. You plant, you water, you bring it to my stand. I buy. I complain. That's the deal.",
        hired: "Deal. The first two beds are yours. Seeds are in the box on the fence. Water them EVERY day. Not Shabbos. Shabbos they rest. Like me.",
        renewed: "Another week. The beds missed you. I didn't. A little.",
        lapsed: "Rent's due, farmer. Your beds are waiting. Nothing died. I talked to them.",
        poor: n => `It's ${n}. You don't have it. Come back with it. The dirt isn't going anywhere.`,
        rest: "Not today. Today the beds rest and so do we.",
        sold: (n, c) => `${n} in the crates. ${c} for you. Don't spend it all on seeds. Spend it all on seeds.`,
        soldSome: (n, c) => `I took ${n} for ${c}. The rest tomorrow. My till has a bottom.`,
        capped: "I've bought all I can today. Keep the crates in the shed. Tomorrow.",
        empty: "Empty crates. You want I should buy the crates?",
        full: "The shed's full. Bring me the crates first.",
        promoted: r => ({
            2: "Four beds now. You're a farmer. A real one. Don't tell the cows, they'll want a raise.",
            3: "Six beds. \"Big Farmer.\" I had a card printed. It says \"Big Farmer\". It's a big card.",
            4: "Nine beds, and the co-op wants you in the chair. The chair is a bucket. It's a good bucket.",
            5: "All twelve. An Agri-Macher. I'm putting your name on the gate. Under mine. Smaller.",
        })[r] || "",
        fired: "", welcome: t => `${t}! The beds were asking about you.`,
        thirsty: "They're thirsty.", ripe: "Ready to pick!", growing: d => (d <= 1 ? "Tomorrow." : `${d} more days.`),
    },
};
