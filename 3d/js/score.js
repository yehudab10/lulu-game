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

// ── 👣 WHAT A ROOM'S FLOOR SOUNDS LIKE (ci/soundsync; features/life/steps.js asks for every step inside) ──────────────────
// By the room's id: "wood" · "carpet" · "concrete" · "sand" · "tile" (what isn't listed: most rooms are tiled or laid with something hard) ·
// null = no steps (a set that isn't a floor). A room can say it itself: def.floorSound = "wood" or (room, x, z) => "wood".
const FLOORS = {};
for (const [kind, ids] of [
    ["wood", "luluHome realty realestateHouse roadsideCourt courthouse shul shopsBakery clothesShop bar lanes yeshiva semDorm onpaperFlat ilCouch petShow kollege wreckroom foreverish evenlonger lateRoom lateEvening "
        + "kugel purposeSimcha hungrySeconds hungryTable bjWedding wallstGrill wallstResLoft yachtSaloon richStudio galaHall nuGallery"],
    ["carpet", "casino corpOffice hotelPlane tkaCabin powerJet ilRoom campusKeynote wallstBroker wallstFund wallstPenthouse wallstResCrown wallstResShaft richOffice sherutCabin galaCarParty evilroom"],
    ["concrete", "bunker potatoCellar kugelcellar guysStairs bjStairs bjPrinter subwayPlatform subwayTrack subwayOld ruckusgym fedprison ilHostel rentalLot km101 filmset"],
    ["sand", "beach richIsland"], ["metal", "tkaBridge"],
]) for (const id of ids.split(" ")) FLOORS[id] = kind;
/** A stranger's house: every room its own floor (features/homes/types.js: tiles in the kitchen, carpet where a rug's roughness says so, wood). */
function houseFloor(room, x) {
    const V = room.data && room.data.V, r = V && V.rooms ? V.rooms.find(q => x >= q.x0 && x < q.x1) : null; if (!r) return "wood";
    const f = V.floors && V.floors[r.type];
    return f ? (f.tile ? "tile" : f.r === 1 ? "carpet" : "wood") : r.type === "kitchen" ? "tile" : r.type === "kids" ? "carpet" : "wood";
}
export function floorSound(def, room, x = 0, z = 0) {
    if (!def) return "tile";
    const f = def.floorSound; if (f !== undefined) return typeof f === "function" ? f(room, x, z) : f;
    if (room && room.data && room.data.floor) return room.data.floor;          // (a part of it: the hotel's tubes)
    if (def.id === "home") return houseFloor(room, x);
    return FLOORS[def.id] || "tile";
}

// ── 🔈 …and the air in it (features/life/roomtone.js › TONES): "air" (what isn't listed) · "fridge" · "vents" · "deep" (underground) · "plane" · null = none (outdoors, or
// a room that hums by itself). A room can say it: def.tone = "fridge".
const AIR = {};
for (const [kind, ids] of [
    ["fridge", "home luluHome realestateHouse storefront playershop shopsPizza shopsBakery bar lanes schmaltz marketStore petstore campusCafe onpaperFlat ilCouch ilHostel ilShop roadsideClinic roadsideFirstAid"],
    ["vents", "cityhall bank realty courthouse dmv corpOffice police hospital school terminal benGurion misrad campusLab campusAtrium phonestore wallstExchange wallstBroker wallstFund wallstFundFloor wallstRegulator wallstBank wallstBoiler richOffice spaceControl casino arcade bjPrinter"],
    ["deep", "bunker potatoCellar kugelcellar subwayTrack subwayOld subwayHall"],
    ["plane", "tkaCabin powerJet"],
    [null, "beach richIsland km101 rentalLot subwayPlatform subwayCar yeshiva yachtSaloon sherutCabin ilstation filmset"],
]) for (const id of ids.split(" ")) AIR[id] = kind;
export function roomTone(def) { return !def || def.outdoor ? null : def.tone !== undefined ? def.tone : def.id in AIR ? AIR[def.id] : "air"; }
