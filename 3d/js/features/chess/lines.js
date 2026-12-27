// features/chess/lines.js — ♟️ who plays how (data): the family across the room calls the moves, and she moves the pieces for them.
//   d how many half moves they look ahead · slip how often they don't see the best one · by how much worse it may be (a pawn = 100)
export const LEVEL = {
    zeidy: { d: 3, slip: 0.08, by: 60 }, bubbe: { d: 3, slip: 0.12, by: 70 }, dad: { d: 2, slip: 0.25, by: 120 }, mom: { d: 2, slip: 0.18, by: 110 }, girl: { d: 2, slip: 0.4, by: 190 }, boy: { d: 1, slip: 0.45, by: 260 }, any: { d: 2, slip: 0.3, by: 140 },
};
export const NAMES = { zeidy: "Zeidy", bubbe: "Bubbe", dad: "The father", mom: "The mother", girl: "The daughter", boy: "The son", lady: "The guest", plumber: "The plumber" };
/** What they call out for a piece that moves (1 pawn … 6 king). */
export const CALL = [null,
    ["The little one. Forward.", "A pawn. He's got dreams.", "That one. No, THAT one. Yes."],
    ["The horse. You know how a horse goes.", "Horsey! To the place!", "The knight. Over everybody's head."],
    ["The pointy one, sideways. SIDEways.", "The bishop. We call him Uncle Morty.", "The tall one. On the slant."],
    ["The castle. Straight. Like an elevator.", "The rook. All the way.", "Move my tower, please."],
    ["The queen. Careful with her.", "The lady goes where she wants.", "The queen! Watch THIS."],
    ["The king. One step. His back hurts.", "Move the old man.", "My king. Slowly."]];
export const TOOK = ["I'll take that, thank you.", "Oh, was that yours?", "Put him in the box.", "Gone! Next!"];
export const SAY = {
    check: "Check! You heard me.", castle: "The two-for-one. King AND castle.", ouch: ["…I saw that.", "Hm. Hmmm.", "That one was a present.", "Who TAUGHT her?"],
    hi: ["You play? SIT. You're white. I'm across the room. I'll call them out.", "Finally! Nobody here will play me any more. You start.", "You move mine for me, yes? My knees. You're white."],
    back: ["Our game! Nobody touched it. I made them eat on the couch.", "You're back! I've been thinking since you left. Your move."],
    phone: ["You're on speaker. I set up the same board here. You're white.", "Chess? With ME? Ima, she wants to play CHESS with me! …You start."], phoneBack: ["I didn't touch my board since. Ima dusted around it. Your move.", "Finally! I had a whole plan. Go."],
    lost: ["Mate?! …Mate. Ima! She MATED me!", "In MY house. On MY board. …Again?"], won: ["That's mate, sweetheart. Have some cake.", "Mate! It took me forty years to learn that. Sit, again."], draw: ["Nobody wins. Like every argument in this house.", "A draw. We both know who was winning."],
    sneak: ["*moves one piece* …they'll never know. They'll KNOW.", "*one move* …let them wonder.", "*moves it* …best burglary ever."], sneakDone: "One a visit. She has a system.", empty: "Somebody left in the middle of a game.",
    who: ["Somebody's been moving my pieces. GOOD moves.", "I went to bed and I was winning. Who PLAYS like that?", "We have a ghost. A ghost with an opening."],
};
