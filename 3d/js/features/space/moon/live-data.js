// features/space/moon/live-data.js: 📺 the town watches: numbers and words. Pure (tests import it in node).
//
/** Which screens of Times Square-ish (timessq/layout.js › SCREENS) show the moon while somebody walks on it. (w3-big: the star on the plaza puts whoever stands on it over ours, a hand's breadth in front, as over any ad.) The rest keeps its ads. */
export const PIC = ["waist-west", "waist-east", "tower-1", "tower-2", "corner-west", "corner-east", "w2-big", "e2-big", "w3-big"], TITLE = "tower-3";
/** The little picture: a size, how often a second, how many people are drawn in it, by the graphics level. */
export const FILM = { low: { w: 336, h: 240, fps: 7, people: 1 }, medium: { w: 448, h: 320, fps: 12, people: 2 }, high: { w: 672, h: 480, fps: 20, people: 3 } };
/** Seconds: one walker's turn · how long nobody must be up there before the ads are back · how long she stands in the square before her own walk comes on · a shot of the camera. */
export const TIME = { cut: 12, gone: 4, first: 2.2, shot: 12, line: 6, open: 0.9, shut: 0.6 };
/** Her own walk, kept: samples a second, how many in a clip, how many clips, characters at the most. */
export const TAPE = { hz: 4, clip: 34, clips: 4, max: 1150 };

export const W = {
    live: "LIVE", early: "EARLIER", title: { live: ["LIVE FROM", "THE MOON"], early: ["EARLIER,", "ON THE MOON"] },
    lines: {
        live: ["THAT'S NOT A STUDIO", "SHE CALLED HER MOTHER FIRST", "IT'S FARTHER THAN NEW JERSEY", "NO PARKING PROBLEMS SO FAR", "SOMEBODY'S DAUGHTER, UP THERE", "SHE SHOULD HAVE TAKEN A SWEATER"],
        early: ["SHE'S FROM MIDWOOD", "SHE CAME BACK, TOO", "SOMEBODY'S DAUGHTER, UP THERE", "HER MOTHER HAS SEEN THIS NINE TIMES"],
    },
    /** The news band while it's on. */
    band: { live: ["THERE IS SOMEBODY ON THE MOON", "HER MOTHER: “SHE COULD CALL MORE”", "MAN WHO DIDN'T LOOK UP: “WHAT? WHAT IS IT?”", "MOON DESCRIBED AS “DUSTY”, “FAR”"],
        early: ["LOCAL WOMAN WAS ON THE MOON", "SHE IS BACK. SHE IS FINE. SHE ATE", "MOON DESCRIBED AS “DUSTY”, “FAR”"] },
    /** What people on the plaza say. */
    crowd: {
        live: ["Is that LIVE? That's live. That's right NOW!", "That's Hoboken. I know Hoboken when I see it.", "Look how small. Look how SMALL she is.", "Everybody quiet! …Why am I whispering? She can't hear us.", "My cab's running. Let it run.", "Who's holding the camera? Did anybody think of that?", "I stopped walking. I never stop walking.", "She's bouncing! Forty years I'm told don't bounce."],
        jump: ["OOOOH!", "She's not coming DOWN! …Okay. She's coming down.", "Higher than my building!"],
        wave: ["She's waving! WAVE! Everybody wave!", "Hi! HI! …She can't see me. HI!"],
        turn: ["Wait. Wait wait wait. That's HER.", "It's you! That's YOU up there!", "Excuse me. Are you the moon?", "You're taller on the moon.", "Shimmy! Shimmy, turn around, it's HER!", "Did you eat up there? You look like you didn't eat."],
    },
    /** She says, when it's her up there. */
    lulu: ["That's ME! That's my… is that how I WALK?", "Everybody's looking up. At me. And I'm standing right HERE.", "Hi. Yes. That was me. Please keep walking. …Don't keep walking."],
    /** For the call up there (there.js plays it): Ima is at the store window. */
    ima: ["I'm at the store window! Everybody's looking! Stand up straight!", "They have you on EVERY screen. Wave! Not like that. Like a person!", "The man next to me says it's Hoboken. I told him, that's my DAUGHTER, and that's not Hoboken."],
};
