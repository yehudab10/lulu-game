// features/clothes/newcuts.js — 👖 THE NEW CUTS (ci/outfits; the owner, 2026-12-27: "more modern outfits for Lulu… less tsnius could be fine in Midwood and more unique in JFK while Lakewood remains more modest").
// WHERE THE LINE IS (read it before you add a piece): ordinary modern everyday clothes. Trousers, short sleeves, a skirt at the knee: yes. A bare midriff, a low neck, anything sheer or skin-tight, anything bare above
// the knee: no. A skirt that ends at the knee or above ALWAYS has leggings under it (lulu/wardrobe.js › CUT.knee), and tights the color of skin turn black there. Lakewood: long sleeves, below the knee.
// Nobody in the game says a word about how much or how little she covers, and no joke is about anybody's level of observance, either way.
//   cut   = her shape (3d/blender/lulu/modern.py), what else goes with it: lulu/wardrobe.js › CUT
//   like  = an older piece a page from before this version knows: friends on such a page see her in that (wear.js › encode); the old Lulu wears its colors by `color`
//   whole = one piece from her neck down (a dress, a jumpsuit): what is in her skirt's slot waits in the closet, and comes back with the next top
//   set   = pieces that go together: 👗 the whole outfit (shop.js)
export const NEWCUTS = [
    // ── MIDWOOD: Avenue J'adore ──
    { id: "mj_jeans", slot: "skirt", cut: "jeans", like: "mw_satin", shop: "midwood", price: 240, color: "#5B7FB5", brand: "Levi Yitzchak's", name: "The Straight Jeans", icon: "👖",
      line: "Straight leg, high waist, five pockets. Four of them are real." },
    { id: "mj_wide", slot: "skirt", cut: "widejeans", like: "lk_navy", shop: "midwood", price: 320, color: "#9DBBDD", brand: "Levi Yitzchak's", name: "Very Wide Jeans", icon: "👖",
      line: "Two legs in there. Possibly three. Nobody has checked." },
    { id: "mj_trousers", slot: "skirt", cut: "trousers", like: "mw_tennis", shop: "midwood", price: 300, color: "#CDBBA0", brand: "Maison Motek", name: "Pleated Wide Trousers", icon: "👖",
      line: "The pants of a person with a calendar. And a second calendar." },
    { id: "mj_overalls", slot: "skirt", cut: "overalls", like: "mw_satin", shop: "midwood", price: 380, color: "#46648F", brand: "Farmer's Dotter", name: "Denim Overalls", icon: "👖",
      line: "Pockets on pockets. She has never farmed. Yet." },
    { id: "mj_kilt", slot: "skirt", cut: "kilt", like: "mw_tennis", shop: "midwood", price: 260, color: "#C9405A", brand: "Country Club Kallah", name: "The Pleated Mini Kilt", icon: "🏴",
      line: "Leggings included. They're sewn to the idea." },
    { id: "mj_denimskirt", slot: "skirt", cut: "denimskirt", like: "mw_satin", shop: "midwood", price: 210, color: "#56759F", brand: "Levi Yitzchak's", name: "Denim Skirt, to the Knee", icon: "👗",
      line: "The skirt every closet on Avenue J has two of. This is the third." },
    { id: "mj_tee", slot: "top", cut: "tee", like: "lk_blouse", shop: "midwood", price: 140, color: "#FAF7F0", brand: "Shmatta Vintage", name: "Bagel Club Tee", icon: "👕",
      line: "Members only. Everybody is a member." },
    { id: "mj_ribtee", slot: "top", cut: "elbow", like: "mw_turtle", shop: "midwood", price: 130, color: "#8FA98A", brand: "Shayna Studio", name: "Elbow-Sleeve Rib Top", icon: "👚",
      line: "Goes with everything. Said so itself." },
    { id: "mj_hoodie", slot: "top", cut: "hoodie", like: "mw_sweater", shop: "midwood", price: 290, color: "#7E6BB0", brand: "Snooze & Sons", name: "The TIRED Hoodie", icon: "🧥",
      line: "One size: too big. That's the size." },
    { id: "mj_blazer", slot: "outer", cut: "blazer", shape: "cardigan", like: "lk_cardigan", shop: "midwood", price: 620, color: "#6E6259", brand: "Maison Motek", name: "Somebody's Father's Blazer", icon: "🧥",
      line: "He's asking where it went. She's asking where he got it." },
    { id: "mj_denimjacket", slot: "outer", cut: "denimjacket", shape: "cardigan", like: "lk_cardigan", shop: "midwood", price: 420, color: "#7FA3CF", brand: "Levi Yitzchak's", name: "The Short Denim Jacket", icon: "🧥",
      line: "Stops at the waist. The sweater under it doesn't. That's the look." },
    { id: "mj_boots", slot: "shoes", cut: "platforms", like: "lk_shoes", shop: "midwood", price: 460, color: "#26222A", brand: "Chunky & Sons", name: "Platform Boots", icon: "🥾",
      line: "Two inches taller. Can finally see over the kiddush table." },
];
