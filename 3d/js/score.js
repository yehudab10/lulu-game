// 🎼 THE SCORE — the 3D game's own music (3d/assets/music/*.mp3), on top of the tracks it shares with Classic 2D
// (the repo root's ../*.mp3). ONE place says which track plays where:
//
//   TRACK        every new track by a short name (the 📻 radio's new songs are listed in features/hustle/data.js › SONGS)
//   ROOM_MUSIC   a walk-in room (its interiors def id) → its music. The interiors engine asks roomMusic(def) when she
//                walks in; a room that isn't listed plays its own def.music, or keeps the street's track.
//   MOMENTS      music for a moment out in the world (features/hustle/score.js plays them): a police chase, tiptoeing
//                round a stranger's house, being a guest in one.
//
// To give a room other music, change its line here — no need to touch the room's own file.
const M = name => `assets/music/${name}.mp3`;

export const TRACK = {
    chase: M("chase"),            // 'Left Lane Getaway' — clarinet + surf guitar, for a police chase
    sneak: M("tiptoe"),           // 'Tiptoe' — cat-burglar jazz, for sneaking round a house
    home: M("home"),              // 'Dinner's at Seven' — Ima's kitchen, her own homes, a friendly visit
    shops: M("shops"),            // 'Just Browsing' — the small shops
    office: M("office"),          // 'Now Serving 37' — hold music: city hall, the bank, the realtor's
    bowling: M("bowling"),        // 'Gutter Ball Twist' — East Midwood Lanes' jukebox
    terminal: M("terminal"),      // 'Terminal Four and a Half' — JFK
};

export const ROOM_MUSIC = {
    lanes: TRACK.bowling, arcade: TRACK.bowling,
    terminal: TRACK.terminal,
    cityhall: TRACK.office, bank: TRACK.office, realty: TRACK.office,
    luluHome: TRACK.home, realestateHouse: TRACK.home,
    storefront: TRACK.shops, playershop: TRACK.shops, clothesShop: TRACK.shops, shopsPizza: TRACK.shops, shopsBakery: TRACK.shops,
};

export const MOMENTS = { chase: TRACK.chase, sneak: TRACK.sneak, guest: TRACK.home };

/** The music a room plays when she walks in (null = leave what's playing). */
export function roomMusic(def) {
    if (!def) return null;
    return ROOM_MUSIC[def.id] || def.music || null;
}
