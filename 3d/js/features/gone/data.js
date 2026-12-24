// features/gone/data.js — 🧳 where the vanished really are: the switch, the places, the words. PURE.
// WHAT HOLDS: everybody here is a grown-up who went because they wanted to. Nobody died, nobody was taken. Nothing holy is a place for it.
export const ID = "gone";
export const SWITCH = { on: true };          // `?gone=0` off for a page
/** x, z, h: the town's local metres (h: which way they face; the cart stands in front of them). second: where the other one of two stands (metres right / back of the first).
 *  as: what she sees before she knows who it is. does: what they say they do. sells: { name, price, perk, mins }. act: how their hands move. */
export const PLACES = {
    "tlv-corn": { name: "a corn cart on the Tayelet", town: "telaviv", region: "il", cart: "corn", x: -34, z: 61.8, h: Math.PI, as: ["THE CORN MAN", "THE CORN LADY"], does: "I sell corn. By the sea. In SLIPPERS.", act: "stir", wear: ["straw"], sells: { name: "Corn on the cob", price: 5, perk: "fed", mins: 6 } },
    "tlv-juice": { name: "a juice stand on Rothschild", town: "telaviv", region: "il", cart: "juice", x: 12, z: -294, h: -Math.PI / 2, as: ["THE JUICE MAN", "THE JUICE LADY"], does: "I squeeze oranges. I've never squeezed anything before. It's wonderful.", act: "squeeze", wear: ["apron"], sells: { name: "Orange juice", price: 5, perk: "coffee", mins: 6 } },
    "tlv-hats": { name: "a hat table on Gordon Street", town: "telaviv", region: "il", cart: "hats", x: 8.2, z: -62, h: -Math.PI / 2, as: ["THE HAT MAN", "THE HAT LADY"], does: "I sell hats. Everybody has a head! It can't fail!", act: "show", wear: ["straw", "shades"] },
    "jlm-flowers": { name: "a flower cart on Ben Yehuda", town: "jerusalem", region: "il", cart: "flowers", x: 50, z: -5.4, h: 0, as: ["THE FLOWER MAN", "THE FLOWER LADY"], does: "I sell flowers. Every Friday the whole city needs me by two o'clock.", act: "give", wear: ["apron"] },
    "jlm-tea": { name: "a tea cart on Yaffo", town: "jerusalem", region: "il", cart: "tea", x: 9.4, z: 97, h: -Math.PI / 2, as: ["THE TEA MAN", "THE TEA LADY"], does: "I pour tea for people who are waiting for a tram. The tram is never my fault.", act: "take", wear: ["mustache"], sells: { name: "Tea with mint", price: 3, perk: "coffee", mins: 5 } },
    "jlm-socks": { name: "a sock table on Agrippas", town: "jerusalem", region: "il", cart: "socks", x: -118.6, z: -128, h: Math.PI / 2, as: ["THE SOCK MAN", "THE SOCK LADY"], does: "Three pairs for ten! I don't know what ten is here! Nobody's complained!", act: "point", wear: ["shades"] },
    "mw-table": { name: "a folding table on Avenue J", town: "midwood", region: "us", cart: "umbrellas", x: -40, z: 252.6, h: Math.PI, as: ["THE UMBRELLA MAN", "THE UMBRELLA LADY"], does: "I sell umbrellas. When it's sunny I sell the same umbrellas. For SUN.", act: "show", wear: ["mustache", "shades"] },
    "mw-kugel": { name: "a kugel cart on Kings Highway", town: "midwood", region: "us", cart: "kugel", x: -32.4, z: -145.3, h: 2.92, as: ["THE KUGEL MAN", "THE KUGEL LADY"], does: "Kugel by the square. Hot. Nobody looks at the face of the man with the kugel.", act: "wipe", wear: ["mustache", "apron"], sells: { name: "A square of kugel", price: 6, perk: "fed", mins: 6 } },
};
/** Whoever minds the cart when nobody of hers is there: the world's, the same for everybody (a friend beside her sees them, never an empty pavement). */
export const KEEPERS = { "tlv-corn": ["npcWoman", "#FFB300", "#6D4C41", "#212121"], "tlv-juice": ["npcMan", "#43A047", "#455A64", "#3E2723"], "tlv-hats": ["npcMan", "#29B6F6", "#5D4037", "#8D6E63"], "jlm-flowers": ["npcMan", "#8D6E63", "#37474F", "#BDBDBD"], "jlm-tea": ["npcMan", "#6A1B9A", "#263238", "#424242"], "jlm-socks": ["npcWoman", "#D81B60", "#4E342E", "#4E342E"], "mw-table": ["npcMan", "#546E7A", "#263238", "#9E9E9E"], "mw-kugel": ["npcWoman", "#EF6C00", "#37474F", "#5D4037"] };
export const KEEPER = { say: ["Take, look, no obligation. A LITTLE obligation.", "It's quiet today. Yesterday was also today.", "I only mind the cart. If somebody better comes, I go have a coffee."] };
/** Fallback new names: what somebody comes up with in a taxi. */
export const NAMES = { m: ["Ziggy Tropicana", "Baruch Sunscreen", "Captain Shmuel", "Gidi Papaya", "Mr. Definitely Moshe", "Yoni Flipflop", "Rafi Nobody", "Big Itzik (He's Small)"], f: ["Coco Tzippy", "Rivka Marmalade", "Dalia Sunscreen", "Madame Shoshana", "Miss Definitely Malka", "Gila Papaya", "Bruria Flipflop", "Simcha Nobody"] };
/** {n} the old name · {w} the new one · {d} what they do now · {p} the place */
export const TALK = {
    hawk: ["Fresh, fresh, everything's fr— …Oh no.", "Hello-hello, best in the ci— …You're from Midwood.", "Two for the price of— *hide behind the cart* …We're closed."],
    lulu: ["{n}?! Everybody thinks you're GONE!", "Wait. I know that face. {n}?!", "{n}! There's a whole STORY about you at home!"],
    first: ["Shh! {w}. It's {w} now. {n} was very tired.", "Not so loud! Here I'm {w}. Say it slowly. Isn't it nice?", "{n}? Never heard of them. …Fine. It's me. Don't look so happy, people will think I owe you money."],
    ask: "You won't tell anybody. Will you?",
    opts: ["I never saw you", "How IS it here?", "Everybody's asking about you"],
    never: ["That's exactly what a person says who saw me. Thank you.", "Good. And I never saw YOU. We're even. It's so relaxing."],
    how: ["I sleep. At NIGHT. Like in a commercial.", "Nobody here knows I was ever on a committee. Do you know what that's LIKE?", "I have one pot, one chair and no meetings. I'm a king."],
    asking: ["Are they? …Good. Let them ask. Is my plant all right?", "Tell them I'm very, very gone. And tell my neighbor he can keep the ladder."],
    again: ["You! You didn't tell anybody. I checked. I called and hung up.", "My favorite witness. Sit, sit. There's no chair. Stand!", "{w} is doing GREAT. {n} would've had a meeting now."],
    buy: "{s} · {c} 💰", bye: ["‹ I never saw you"], sold: ["For you, the good one.", "Eat, eat. I made it with my own hands. I have HANDS now."], broke: ["Put it away. Next time. People here say \"next time\". It's a whole system."],
};
