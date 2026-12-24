// features/arrivals/data.js — 🧳 every place away from home as an ARRIVAL: what the camera shows her the first time, and
// what she says when she's back (picked by what's true today, not by dice alone). Numbers + lines only.
//
// A place: { id, here(ctx) → is she there?, at(ctx) → { x, z } the frame's origin in the world, shot | null, say, wait? }
//   shot  { secs, from: [[x, y, z], [x, y, z]], look: [[x, y, z], [x, y, z]], fov?, face } — the lens goes from the first
//         point to the second, in the place's own metres; `her: true` = the points stand off HER instead (y stays the ground's).
//         `face`: the heading she (and the free camera) are left looking (she turns to it while the lens moves).
//   say   the lines by what's true: chased · pet · famous · shabbos · rain · night · again (the 3rd visit on) · first
export const SWITCH = { on: true };
export const TUNE = { settle: 0.35, blend: 1.3, skipAfter: 0.5, gap: 90, famous: 25, again: 3 };

const inTown = id => c => !!(c.town && c.town.active && c.town.id === id);
const org = o => () => o;
const originOf = c => (c.manhattan && c.manhattan.origin) || null;

export const PLACES = [
    { id: "timessq", here: c => { const o = originOf(c); return !!(o && inTown("manhattan")(c) && c.timessq && c.timessq.on && c.foot.pos.z - o.z > 205); }, at: originOf,
        shot: { secs: 5.2, from: [[-76, 1.7, 228], [-80, 9.5, 236]], look: [[-78, 9, 262], [-79, 27, 345]], fov: 62, face: -0.15 },
        say: {
            first: ["Oh. OH. It's… everything. All at once. On purpose."],
            again: ["Still loud. Still bright. Still somehow my favorite corner.", "The lights didn't dim while I was away. Rude."],
            night: ["It's the middle of the night and I need sunglasses."],
            rain: ["Look DOWN. The whole square is in the puddles too."],
            famous: ["Okay. Walk normal. Nobody look at me. …Why is nobody looking at me?"],
            pet: ["{pet}, that is a screen, not a very big window. Come."],
            chased: ["Nobody finds anybody in Times Square. That's the whole plan."],
        } },
    { id: "manhattan", here: c => { const o = originOf(c); return !!(o && inTown("manhattan")(c) && c.foot.pos.z - o.z < 100 && Math.abs(c.foot.pos.x - o.x) < 130); }, at: originOf,
        shot: { secs: 4.6, from: [[-77.5, 1.4, -62], [-78, 5.5, -70]], look: [[-78, 4, -40], [-78.5, 24, 60]], fov: 64 },
        say: {
            first: ["Up, up, up… oh wow. It's even taller from down here."],
            again: ["Same towers. Same steam. Same man yelling into the same phone.", "Manhattan! It's starting to know me. It won't admit it."],
            night: ["All those lit windows. Somebody's still at work in every one of them. Go HOME."],
            rain: ["Rain between tall buildings goes sideways. Who approved this?"],
            famous: ["Three people stared and nobody said hello. That's how New York says hello."],
            pet: ["Stay close, {pet}. In this city everybody walks like they're late."],
            chased: ["Eight million people. Be the most boring one."],
        } },
    { id: "coney", here: inTown("coney"), at: c => (c.coney && c.coney.origin) || null,
        shot: { secs: 5, from: [[4, 1.6, 2], [2, 8.5, 6]], look: [[16, 6, 40], [20, 12, 95]], fov: 60 },
        say: {
            first: ["Last stop! Everybody off! …That's me. I'm everybody."],
            again: ["The coaster's still groaning. So we're both still here.", "I can HEAR the ocean. And somebody selling onions."],
            night: ["The bulbs are on. It's the only place that looks MORE awake at night."],
            rain: ["Beach in the rain. No line for anything. I'm a genius."],
            famous: ["Somebody whispered my name by the hot dogs. Fame smells like mustard."],
            pet: ["Sand, {pet}. You're going to love it and I'm going to find it for a month."],
            chased: ["End of the line. Literally. Next time I plan the escape BEFORE the train."],
        } },
    { id: "jerusalem", here: inTown("jerusalem"), at: c => c.town.debug.PL.ORIGIN,
        shot: { secs: 4.8, her: true, from: [[-1.5, 1.8, -5.5], [-3, 6.5, -9]], look: [[0, 2.2, 14], [0, 7, 60]], fov: 60 },
        say: {
            first: ["The whole city's one color, and then the sun moves and it's ten."],
            again: ["I'm back. The stones didn't even look surprised.", "My feet remember these hills. My feet are complaining already."],
            night: ["Quiet now. You can hear somebody's radio three streets over."],
            rain: ["Wet stone, everywhere, shining. Careful, Lulu. CAREFUL."],
            pet: ["Everybody's going to have advice about you, {pet}. Just nod."],
            shabbos: ["Listen. No tram. No horns. Just people walking."],
        } },
    { id: "telaviv", here: inTown("telaviv"), at: c => c.town.debug.PL.ORIGIN,
        shot: { secs: 4.8, from: [[-2.4, 1.6, -323], [-1.5, 3.3, -313]], look: [[-1, 2.4, -300], [0, 2.6, -200]], fov: 60, face: 0 },
        say: {
            first: ["Trees down the middle, sea at the end. Somebody thought about this."],
            again: ["Tel Aviv! Nobody here asked where I've been. I respect it.", "Back. The ice coffee and I have unfinished business."],
            night: ["It's this late and there's a LINE for the kiosk. What do these people run on?"],
            rain: ["Rain in Tel Aviv. Everyone's acting like it's never happened before."],
            pet: ["{pet}, this city has more dogs than chairs. You'll fit right in."],
        } },
    // 🧂 (ci/il-sea)
    { id: "deadsea", here: inTown("deadsea"), at: c => c.town.debug.PL.ORIGIN,
        shot: { secs: 5, from: [[-14, 2.2, -14], [-6, 5.5, -20]], look: [[4, 1.6, -60], [10, 9, -200]], fov: 58, face: Math.PI },
        say: {
            first: ["That's not a sea. That's a mirror somebody forgot to pick up."],
            again: ["Still flat. Still salty. Still here. Same.", "Hello, sea. I brought the same body as last time. Do your thing."],
            night: ["The stars are in the water. ALL of them."],
            rain: ["It's raining on the Dead Sea. Four people ran out to see it."],
            pet: ["No, {pet}. You drink that, we're both sorry."],
            famous: ["Nobody asked for a picture. They're all lying down."],
        } },
    { id: "farm", here: c => !!(c.farm && c.farm.on && c.farm.inFarm && c.farm.inFarm()), at: () => null, shot: null, wait: 1.2,
        say: {
            again: ["Same mud. Same goats. Same smell. I missed all of it.", "They heard the car. Listen to that. That's a welcome."],
            night: ["Shhh. Everybody's asleep in there. You can hear them breathing."],
            rain: ["They all went in. Thirty-one animals and not one offered me an umbrella."],
            famous: ["The goat doesn't care who I am. Best place in the world."],
            pet: ["{pet}, be polite. They live here. We're guests."],
        } },
    { id: "campus", here: c => !!(c.campus && c.campus.on && c.campus.inPark && c.campus.inPark()), at: () => null, shot: null, wait: 1.2,
        say: {
            again: ["Everything here is round. Even the people talk in circles.", "The big kumquat's still there. So's the parking."],
            night: ["All that glass and nobody in it. The lawn looks ironed."],
            rain: ["Rain on a perfect lawn. Somebody inside is filing a report about it."],
            famous: ["The badge lady knew my name BEFORE I said it. Hm."],
            pet: ["No digging, {pet}. That grass has a manager."],
        } },
    { id: "airport", here: c => !!(c.airport && c.airport.inside), at: () => null, shot: null, wait: 1.2,
        say: {
            again: ["Terminal 4½. Still nobody can tell me about the other half.", "Airports smell like adventure and pretzels."],
            night: ["Planes at night are just lights that know where they're going."],
            rain: ["Every umbrella in Queens is in this one parking lot."],
            famous: ["A man with a sign looked hopeful. Not me, sir. Not today."],
            pet: ["{pet}, no barking at the luggage. Some of it barks back."],
            chased: ["An airport. Cameras everywhere. Smart, Lulu. Very smart."],
        } },
];
