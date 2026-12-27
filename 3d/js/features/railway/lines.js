// features/railway/lines.js — 🚂 what the railway's family says while she's at the lever (data). A room with nobody awake in it says nothing.
export const NAMES = { zeidy: "Zeidy", bubbe: "Bubbe", dad: "The father", mom: "The mother", girl: "The daughter", boy: "The son", lady: "The guest", plumber: "The plumber" };
export const RANK = ["boy", "dad", "zeidy", "girl", "mom", "bubbe", "lady", "plumber"];          // (whose railway it is: the first of these who's awake)
export const SAY = {
    hi: ["You want to drive? Hands clean? Then drive.", "This took me eleven years. Eleven. Hold the lever GENTLY.", "They're waiting for their train. They're always waiting."],
    first: ["Look at that. Like a real one!", "Somebody got where they were going. In THIS city!"],
    perfect: ["To the inch!", "Did you SEE that stop?", "Smooth like chocolate pudding."],
    off: ["Slow in the CORNERS! It's a corner!", "Everybody's fine. They're wood.", "I'll pick it up. Don't touch. Don't breathe."],
    bump: ["Two trains. ONE track. Think!", "I felt that in my back.", "That's coming out of the pickles' budget."],
    left: ["He took the bus. We don't HAVE a bus.", "She walked. On a table. In the heat."],
    car: ["Another coach! We're a railroad now.", "Longer train. Longer stop. You'll see."], noon: ["Noon! The blue one comes out. He doesn't look, so YOU look."],
    full: ["No seat! The next one!"],
    end: [[20, "Best day this railroad ever had. I'm not crying."], [14, "Now THAT'S a timetable."], [8, "Most of them got home. That's better than the real one."], [1, "A few got home. The rest have cousins there."], [0, "Nobody got home. They live here now."]],
};
