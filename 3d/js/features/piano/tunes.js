// features/piano/tunes.js — 🎼 THE SHEET MUSIC (data, pure). Every tune is either written for this game or a hundred-odd years out of anybody's
// ownership (said in `by`). Nothing here is a prayer, a zemer or anything sung in shul.
//   notes   "E4:1 F#4:.5 r:1" — the note, its length in beats (r = a rest). The keyboard on the screen is C4 … E5 (17 keys): stay in it
//   chords  one a bar: what the left hand plays under it (rules.js › leftHand makes it, in the tune's `style`)
//   low     (instead) the left hand written out, C3 … E4: what a friend beside her plays
//   feel    what the room does to it: "dance" · "sway" · "listen" · "hush" (people get sleepy)
export const TUNES = [
    { id: "sock", name: "One Sock", by: "", level: 1, bpm: 96, bar: 4, style: "march", feel: "listen",
        notes: "E4:1 G4:1 E4:1 C4:1  D4:1 F4:1 D4:2  C4:1 E4:1 G4:1 E4:1  D4:3 r:1  E4:1 G4:1 E4:1 C4:1  D4:1 F4:1 A4:2  G4:1 F4:1 E4:1 D4:1  C4:3 r:1",
        chords: "C Dm C G C Dm G C" },
    { id: "ode", name: "The Famous One", by: "Beethoven", level: 1, bpm: 108, bar: 4, style: "march", feel: "listen",
        notes: "E4:1 E4:1 F4:1 G4:1  G4:1 F4:1 E4:1 D4:1  C4:1 C4:1 D4:1 E4:1  E4:1.5 D4:.5 D4:2  E4:1 E4:1 F4:1 G4:1  G4:1 F4:1 E4:1 D4:1  C4:1 C4:1 D4:1 E4:1  D4:1.5 C4:.5 C4:2",
        chords: "C G C G C G C C" },
    { id: "hush", name: "Lullaby for the Upstairs Neighbors", by: "", level: 1, bpm: 92, bar: 3, style: "waltz", feel: "hush",
        notes: "F4:2 A4:1  C5:2 A4:1  G4:2 F4:1  D4:3  F4:2 A4:1  C5:2 D5:1  C5:3  A4:3  D5:2 C5:1  A4:2 F4:1  G4:2 A4:1  D4:3  C4:2 F4:1  A4:2 G4:1  F4:3  r:3",
        chords: "F F C Dm F F F F Dm F C Dm F C F F" },
    { id: "waltz", name: "The Minivan Waltz", by: "", level: 2, bpm: 138, bar: 3, style: "waltz", feel: "sway",
        notes: "A4:2 B4:1  C5:2 B4:1  A4:1 E4:1 A4:1  B4:3  G4:2 A4:1  B4:2 A4:1  G4:1 E4:1 G4:1  A4:3  C5:2 D5:1  E5:2 D5:1  C5:1 A4:1 C5:1  D5:3  C5:1 B4:1 A4:1  G4:1 F4:1 E4:1  E4:1 G#4:1 B4:1  A4:3",
        chords: "Am Am Am Em G G Em Am F C Am G F C E Am" },
    { id: "bus", name: "The Last Bus to Lakewood", by: "", level: 2, bpm: 84, bar: 4, style: "ballad", feel: "listen",
        notes: "D4:1 G4:1 A4:1 B4:1  D5:2 B4:2  C5:1.5 B4:.5 A4:1 G4:1  A4:3 r:1  B4:1 D5:1 E5:1 D5:1  B4:2 G4:2  A4:1.5 G4:.5 F#4:1 A4:1  G4:3 r:1",
        chords: "G G C D G Em D G" },
    { id: "freylach", name: "Freylach for a Small Kitchen", by: "", level: 3, bpm: 126, bar: 2, style: "oompah", feel: "dance",
        notes: "E4:.5 F4:.5 G#4:.5 A4:.5  B4:1 B4:1  C5:.5 B4:.5 A4:.5 G#4:.5  A4:1 B4:1  B4:.5 A4:.5 G#4:.5 F4:.5  G#4:1 E4:1  F4:.5 A4:.5 G#4:.5 F4:.5  E4:2 "
            + "E5:1 D5:1  C5:.5 D5:.5 C5:.5 B4:.5  D5:1 C5:1  B4:.5 C5:.5 B4:.5 A4:.5  C5:1 B4:1  A4:.5 B4:.5 A4:.5 G#4:.5  F4:.5 G#4:.5 A4:.5 F4:.5  E4:2",
        chords: "E E Am Am E E Dm E Am Am Dm E Am E Dm E" },
    { id: "elise", name: "The One Everybody Starts", by: "Beethoven", level: 3, bpm: 58, bar: 1.5, style: "own", feel: "listen",
        notes: "r:1 E5:.25 D#5:.25  E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25  A4:.5 r:.25 C4:.25 E4:.25 A4:.25  B4:.5 r:.25 E4:.25 G#4:.25 B4:.25  C5:.5 r:.25 E4:.25 E5:.25 D#5:.25 "
            + "E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25  A4:.5 r:.25 C4:.25 E4:.25 A4:.25  B4:.5 r:.25 E4:.25 C5:.25 B4:.25  A4:1.5",
        low: "r:3  E3:.25 A3:.25 C4:.25 r:.75  E3:.25 G#3:.25 B3:.25 r:.75  E3:.25 A3:.25 C4:.25 r:.75  r:1.5  E3:.25 A3:.25 C4:.25 r:.75  E3:.25 G#3:.25 B3:.25 r:.75  E3:.25 A3:.25 C4:1" },
];
export const tuneById = id => TUNES.find(t => t.id === id) || null;

/** What people say. {t} = the tune's name. */
export const SAY = {
    shabbos: "It's Shabbos. The piano rests too.",
    free: ["*plays something* …it might be a song. It's early.", "*plink*", "*plays three notes, very seriously*"],
    good: ["She's GOOD!", "Shh! Listen!", "Who IS that?", "Ooh, this one.", "My aunt played this.", "Louder!"],
    bad: ["Is it supposed to sound like that?", "…is the piano broken?", "Brave.", "Every family has one.", "Ow."],
    mash: ["That's not a song, that's a DELIVERY.", "Gently! It has feelings!", "One at a time! ONE at a time!"],
    end3: ["BRAVO! Again!", "I'm not crying. YOU'RE crying.", "You should be on Broadway!"],
    end2: ["Very nice! Very, very nice!", "That was a real SONG!", "Lovely. Truly."],
    end1: ["I knew which one it was!", "Not bad! Not good! Not bad!", "You finished it. That counts."],
    end0: ["Well. It ended.", "…we'll call the tuner.", "Lessons are Tuesdays."],
    learned: ["Now she knows it. Next time nobody waits for her."],
    // sneaking: somebody came to see what the noise was
    comes: ["Is that… the PIANO?", "Who's playing at this hour?", "…we have a piano?"],
    charmed: ["…that's beautiful…", "*wipes an eye*", "…nobody ever plays it…", "*hums along*"],
    wakes: ["…wait. Who ARE you?!", "Lovely. LOVELY. …Do we know you?", "Bravo! Bra— hey."],
    sleepy: ["*yaaawn*", "…just… five… minutes…", "zzz"],
    // they remember (a guest again)
    again: ["You came back! Play \"{t}\" again!", "We've been humming \"{t}\" all week.", "Bubbe asks about \"{t}\". Every day."],
    tuner: ["We had it tuned. After last time. No reason.", "The piano's still recovering. How are YOU?"],
};
