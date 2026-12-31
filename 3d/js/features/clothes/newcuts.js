// features/clothes/newcuts.js — 👖 THE NEW CUTS (ci/outfits; the owner, 2026-12-27: "more modern outfits for Lulu… less tsnius could be fine in Midwood and more unique in JFK while Lakewood remains more modest").
// WHERE THE LINE IS (read it before you add a piece): ordinary modern everyday clothes. Trousers, short sleeves, a skirt at the knee: yes. A bare midriff, a low neck, anything sheer or skin-tight, anything bare above
// the knee: no. A skirt that ends at the knee or above ALWAYS has leggings under it (lulu/wardrobe.js › CUT.knee), and tights the color of skin turn black there. Lakewood: long sleeves, below the knee.
// Nobody in the game says a word about how much or how little she covers, and no joke is about anybody's level of observance, either way.
//   cut   = her shape (3d/blender/lulu/modern.py), what else goes with it: lulu/wardrobe.js › CUT
//   like  = an older piece of the same slot, which every page knows: a friend on a page from before this one sees her in that (`like2`: and in this skirt, for a dress)
//   n     = its number in what other pages are sent (wear.js › encode): a new piece takes the next free one, a number is never used again
//   whole = one piece from her neck down (a dress, a jumpsuit): what is in her skirt's slot waits in the closet, and comes back with the next top
//   set   = pieces that go together: 👗 the whole outfit (shop.js)
/** (the next free number: 37) */
export const NEWCUTS = [
    // ── MIDWOOD: Avenue J'adore ──
    { id: "mj_jeans", n: 1, slot: "skirt", cut: "jeans", like: "mw_satin", shop: "midwood", price: 240, color: "#5B7FB5", brand: "Levi Yitzchak's", name: "The Straight Jeans", icon: "👖",
      line: "Straight leg, high waist, five pockets. Four of them are real." },
    { id: "mj_wide", n: 2, slot: "skirt", cut: "widejeans", like: "lk_navy", shop: "midwood", price: 320, color: "#9DBBDD", brand: "Levi Yitzchak's", name: "Very Wide Jeans", icon: "👖",
      line: "Two legs in there. Possibly three. Nobody has checked." },
    { id: "mj_trousers", n: 3, slot: "skirt", cut: "trousers", like: "mw_tennis", shop: "midwood", price: 300, color: "#F1E7D3", brand: "Maison Motek", name: "Pleated Wide Trousers", icon: "👖",
      line: "The pants of a person with a calendar. And a second calendar." },
    { id: "mj_overalls", n: 4, slot: "skirt", cut: "overalls", like: "mw_satin", shop: "midwood", price: 380, color: "#6C8FC0", brand: "Farmer's Dotter", name: "Denim Overalls", icon: "👖",
      line: "Pockets on pockets. She has never farmed. Yet." },
    { id: "mj_kilt", n: 5, slot: "skirt", cut: "kilt", like: "mw_tennis", shop: "midwood", price: 260, color: "#C9405A", brand: "Country Club Kallah", name: "The Pleated Mini Kilt", icon: "🏴",
      line: "Leggings included. They're sewn to the idea." },
    { id: "mj_denimskirt", n: 6, slot: "skirt", cut: "denimskirt", like: "mw_satin", shop: "midwood", price: 210, color: "#56759F", brand: "Levi Yitzchak's", name: "Denim Skirt, to the Knee", icon: "👗",
      line: "The skirt every closet on Avenue J has two of. This is the third." },
    { id: "mj_tee", n: 7, slot: "top", cut: "tee", like: "lk_blouse", shop: "midwood", price: 140, color: "#FAF7F0", brand: "Shmatta Vintage", name: "Bagel Club Tee", icon: "👕",
      line: "Members only. Everybody is a member." },
    { id: "mj_ribtee", n: 8, slot: "top", cut: "elbow", like: "mw_turtle", shop: "midwood", price: 130, color: "#F3C3CC", brand: "Shayna Studio", name: "Elbow-Sleeve Rib Top", icon: "👚",
      line: "Goes with everything. Said so itself." },
    { id: "mj_hoodie", n: 9, slot: "top", cut: "hoodie", like: "mw_sweater", shop: "midwood", price: 290, color: "#7E6BB0", brand: "Snooze & Sons", name: "The TIRED Hoodie", icon: "🧥",
      line: "One size: too big. That's the size." },
    { id: "mj_blazer", n: 10, slot: "outer", cut: "blazer", shape: "cardigan", like: "lk_cardigan", shop: "midwood", price: 620, color: "#9DB49B", brand: "Maison Motek", name: "Zeidy's Blazer", icon: "🧥",
      line: "He's asking where it went. She's asking where he got it." },
    { id: "mj_denimjacket", n: 11, slot: "outer", cut: "denimjacket", shape: "cardigan", like: "lk_cardigan", shop: "midwood", price: 420, color: "#7FA3CF", brand: "Levi Yitzchak's", name: "The Short Denim Jacket", icon: "🧥",
      line: "Stops at the waist. The sweater under it doesn't. That's the look." },
    { id: "mj_boots", n: 12, slot: "shoes", cut: "platforms", like: "lk_shoes", shop: "midwood", price: 460, color: "#26222A", brand: "Chunky & Sons", name: "Platform Boots", icon: "🥾",
      line: "Two inches taller. Can finally see over the kiddush table." },
    { id: "mj_track", n: 13, slot: "top", cut: "tracktop", like: "mw_turtle", shop: "midwood", price: 260, color: "#EFA9C2", brand: "Schvitz Sport", name: "The Track Jacket", icon: "🧥",
      line: "For running. Late, mostly." },
    { id: "mj_joggers", n: 14, slot: "skirt", cut: "joggers", like: "lk_navy", shop: "midwood", price: 230, color: "#EFA9C2", brand: "Schvitz Sport", name: "The Matching Joggers", icon: "👖",
      line: "Has never jogged. Has jogged to the bakery." },
    { id: "mj_jumpsuit", n: 15, slot: "top", cut: "jumpsuit", whole: true, like: "lk_blouse", like2: "lk_black", shop: "midwood", price: 540, color: "#B4623F", brand: "Shayna Studio", name: "The Rust Jumpsuit", icon: "🥻",
      line: "One zip and she's dressed. Two zips if there's a bathroom." },
    { id: "mj_teedress", n: 16, slot: "top", cut: "teedress", whole: true, like: "mw_turtle", like2: "mw_satin", shop: "midwood", price: 280, color: "#B9A3E0", brand: "Shmatta Vintage", name: "The T-Shirt Dress", icon: "👗",
      line: "A T-shirt that kept going. Leggings included." },
    { id: "mj_hightops", n: 17, slot: "shoes", cut: "hightops", like: "mw_sneakers", shop: "midwood", price: 240, color: "#D9A21B", brand: "Chunky & Sons", name: "Mustard High-Tops", icon: "👟",
      line: "The color is called Mustard. It is not called Yellow. They'll correct you." },
    { id: "mj_cap", n: 18, slot: "acc", cut: "ballcap", shape: "headband", like: "mw_headband", shop: "midwood", price: 110, color: "#2E5E4E", brand: "The J Line", name: "The J Cap", icon: "🧢",
      line: "J for the avenue. Or for her. She hasn't said." },
    { id: "mj_claw", n: 19, slot: "acc", cut: "claw", shape: "headband", like: "mw_headband", shop: "midwood", price: 60, color: "#A8622D", brand: "Maison Motek", name: "The Very Big Claw Clip", icon: "🦀",
      line: "Holds all of the hair. Has held a curtain." },
    { id: "mj_tote", n: 20, slot: "acc", cut: "tote", shape: "bigbag", like: "lk_pocketbook", shop: "midwood", price: 170, color: "#EFE4CC", brand: "Bean There", name: "The Errands Tote", icon: "🛍️",
      line: "Comes with a challah looking out of it. The challah is not for sale." },
    { id: "mj_floral", n: 34, slot: "skirt", cut: "printmidi", like: "mw_tennis", shop: "midwood", price: 220, color: "#8FB7D9", brand: "Shayna Studio", name: "The Flower Midi", icon: "🌼",
      line: "Forty flowers. Nobody had to water one." },
    { id: "mj_satin", n: 35, slot: "skirt", cut: "satin", like: "mw_satin", shop: "midwood", price: 250, color: "#C5ACE3", brand: "Maison Motek", name: "Lilac Satin Skirt", icon: "💜",
      line: "Made for a wedding. Better with sneakers." },
    { id: "mj_sundress", n: 36, slot: "top", cut: "sundress", whole: true, like: "mw_turtle", like2: "mw_tennis", shop: "midwood", price: 360, color: "#F6D77A", brand: "Shmatta Vintage", name: "The Summer Dress", icon: "🌻",
      line: "Worn in July. And in February, out of spite." },

    // ── JFK: Maison de Gelt (nobody else has these) ──
    { id: "jg_plisse", n: 21, slot: "top", cut: "plisse", whole: true, like: "jfk_silk", like2: "jfk_midi", shop: "jfk", price: 14000, color: "#D9A05B", brand: "Maison de Gelt", name: "The Liquid Pleats", icon: "✨",
      line: "Eleven hundred pleats. Do not ask how it is washed. It is not washed." },
    { id: "jg_suit", n: 22, slot: "top", cut: "suit", whole: true, like: "jfk_silk", like2: "jfk_midi", shop: "jfk", price: 16000, color: "#C2185B", brand: "Maison de Gelt", name: "The Shoulders", icon: "🕴️",
      line: "The shoulders arrive first. The rest of her follows in the next car." },
    { id: "jg_gown", n: 23, slot: "top", cut: "gown", whole: true, like: "jfk_silk", like2: "jfk_midi", shop: "jfk", price: 22000, color: "#1F5C4D", brand: "Maison de Gelt", name: "The Two Clouds Gown", icon: "👗",
      line: "Each sleeve has its own seat at the gala. Each sleeve has RSVP'd." },
    { id: "jg_cape", n: 24, slot: "outer", cut: "cape", shape: "coat", like: "jfk_trench", shop: "jfk", price: 18000, color: "#F2EDE4", brand: "Maison de Gelt", name: "The Sculpture (It's a Coat)", icon: "🧥",
      line: "The museum asked for it back. The museum was told it's a coat." },
    { id: "jg_sequins", n: 25, slot: "outer", cut: "sequins", shape: "cardigan", like: "lk_cardigan", shop: "jfk", price: 11000, color: "#7B5CD6", brand: "Maison de Gelt", name: "The Disco Blazer", icon: "🪩",
      line: "Sewn by hand, one sequin at a time. She will find one in her car in 2041." },
    { id: "jg_specs", n: 26, slot: "acc", cut: "sculpt", shape: "shades", like: "jfk_shades", shop: "jfk", price: 6000, color: "#E3B34C", brand: "Maison de Gelt", name: "The Architect's Glasses", icon: "👓",
      line: "One circle, one square. The architect will not be taking questions." },
    { id: "jg_boots", n: 27, slot: "shoes", cut: "geltboots", like: "jfk_slippers", shop: "jfk", price: 9000, color: "#F4EFE8", brand: "Maison de Gelt", name: "The Gelt Heels", icon: "👢",
      line: "Each heel is a stack of chocolate coins. Keep out of the sun." },

    // ── LAKEWOOD: Simcha's (long sleeves, below the knee) ──
    { id: "ls_shirtdress", n: 28, slot: "top", cut: "shirtdress", whole: true, like: "lk_blue", like2: "lk_navy", shop: "lakewood", price: 190, color: "#6F8FBF", brand: "Simcha's", name: "The Belted Shirt Dress", icon: "👗",
      line: "Buttons all the way down. Every one of them sewn on twice." },
    { id: "ls_vest", n: 29, slot: "top", cut: "vest", like: "lk_blouse", shop: "lakewood", price: 130, color: "#7A2E43", brand: "Simcha's", name: "Sweater Vest and Blouse", icon: "🧶",
      line: "The blouse is attached. One less thing to iron." },
    { id: "ls_peplum", n: 30, slot: "top", cut: "peplum", like: "lk_blouse", shop: "lakewood", price: 150, color: "#D8A7B5", brand: "Simcha's", name: "The Lace-Collar Peplum", icon: "👚",
      line: "Pretty enough for a vort. Strong enough for the buffet at a vort." },
    { id: "ls_tiered", n: 31, slot: "skirt", cut: "tiered", like: "lk_navy", shop: "lakewood", price: 140, color: "#3E4C82", brand: "Simcha's", name: "The Three-Tier Skirt", icon: "👗",
      line: "Three tiers. They enter the room one after the other." },
    { id: "ls_bow", n: 32, slot: "acc", cut: "hairbow", shape: "headband", like: "mw_headband", shop: "lakewood", price: 50, color: "#22306B", brand: "Simcha's", name: "The Satin Bow", icon: "🎀",
      line: "In navy. And in the other navy." },

    // ── nobody's: the wrap on the hook by the door of a holy place (wrap.js). Never sold, never in a closet
    { id: "lent_wrap", n: 33, slot: "outer", cut: "shawl", shape: "coat", like: "lk_coat", shop: "lent", prize: true, price: 0, color: "#A9B7CC", brand: "By the door", name: "The wrap by the door", icon: "🧣",
      line: "For whoever wants it. It goes back on the hook." },
    // ── hers, never sold (features/keepsakes). No jokes about this one
    { id: "st_coat", n: 37, slot: "outer", cut: "mustard", shape: "coat", like: "lk_coat", shop: "prize", prize: true, price: 0, color: "#D79A22", brand: "From home", name: "The mustard coat", icon: "🧥",
      line: "It was on the seat, with the belt on." },
];
/** 👗 WHOLE LOOKS, a shop's: tried on and bought together (shop.js › the whole outfit; what she owns already costs nothing again) */
export const LOOKS = {
    midwood: [
        { id: "bagel", name: "Sunday Bagels", icon: "🥯", pieces: ["mj_tee", "mj_jeans", "mj_hightops", "mj_cap"] },
        { id: "campus", name: "Late for Class", icon: "🎓", pieces: ["mj_hoodie", "mj_kilt", "mj_boots", "mj_tote"] },
        { id: "office", name: "First Real Job", icon: "💼", pieces: ["mj_ribtee", "mj_trousers", "mj_blazer", "mw_flats"] },
        { id: "denim", name: "All the Denim", icon: "👖", pieces: ["mj_tee", "mj_wide", "mj_denimjacket", "mw_sneakers", "mj_claw"] },
        { id: "farm", name: "Farm to Avenue J", icon: "🌽", pieces: ["mj_ribtee", "mj_overalls", "mj_boots", "mj_tote"] },
        { id: "run", name: "Running (Errands)", icon: "🏃‍♀️", pieces: ["mj_track", "mj_joggers", "mw_sneakers", "mw_coffee"] },
        { id: "satin", name: "Wedding, Then Bagels", icon: "💜", pieces: ["mj_ribtee", "mj_satin", "mw_sneakers", "mj_claw"] },
        { id: "garden", name: "Somebody's Garden", icon: "🌼", pieces: ["mw_turtle", "mj_floral", "mw_flats", "mw_shades"] },
    ],
    jfk: [
        { id: "gala", name: "The Gala", icon: "🥂", pieces: ["jg_gown", "jfk_slippers"] },
        { id: "boss", name: "She Owns the Building", icon: "🏙️", pieces: ["jg_suit", "jg_boots", "jg_specs"] },
        { id: "liquid", name: "Molten", icon: "✨", pieces: ["jg_plisse", "jfk_slippers", "jg_specs"] },
    ],
    lakewood: [
        { id: "vort", name: "Two Vorts Tonight", icon: "🥂", pieces: ["ls_peplum", "lk_black", "lk_tights", "lk_shoes", "ls_bow"] },
        { id: "sem", name: "First Day Back", icon: "📚", pieces: ["ls_vest", "ls_tiered", "lk_tights", "lk_shoes"] },
        { id: "sunday", name: "Sunday in Lakewood", icon: "☀️", pieces: ["ls_shirtdress", "lk_tights", "lk_shoes", "lk_pocketbook"] },
    ],
};
