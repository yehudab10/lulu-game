// features/ball — who plays at the hoops, how well, and what they say. No imports: numbers + words.
//   spd (m/s with the ball / without) · sig (how far off a shot leaves their hands: the spread of its power at 4 m) · gap (how close they guard, m) ·
//   hop (how often they go up with her shot) · steal (chance a second to poke at a ball she holds still) · spots (where they like to shoot from,
//   hoop frame [x, z]) · think (s with the ball before they shoot anyway)
export const FOLK = {
    perel: { name: "Mrs. Perel", key: "npcWoman", colors: { Shirt: "#1F4E79", Pants: "#26323B", Hair: "#5D4037" }, spd: 2.7, sig: 0.021, gap: 0.95, hop: 0.75, steal: 0.1, think: 4.5, spots: [[0.9, 1.7], [-1.1, 1.9], [0, 2.6]],
        hi: ["Gym teacher. Twenty-two years. Nobody has ever scored on me in a skirt that long.", "You came to play or to look at the ball?"], start: ["First to seven. Tuck in your shoelaces.", "To seven. I don't sweat, I'm warning you."],
        score: ["Two hands! Like I teach!", "That's called a fundamental.", "And that's with my bad knee."], hers: ["Good. Annoying, but good.", "Who taught you that? Not me."], block: ["NOT in my gym. Outside is also my gym.", "I saw that coming since Tuesday."],
        steal2: ["Protect the ball! I'm telling you while I'm taking it!"], win: ["Seven. Go drink something, you're purple.", "Good game. Two laps."], lose: ["Seven. Fine. FINE. You're on the team.", "I'm not upset. I'm grading."], clear: ["Take it out! Past the line! I'm a teacher, I see everything."], left: ["Where are you going? The bell didn't ring!"] },
    gittel: { name: "Bubby Gittel", key: "npcWoman", colors: { Shirt: "#7B4B94", Pants: "#37474F", Hair: "#ECEFF1" }, spd: 1.7, sig: 0.0095, gap: 1.6, hop: 0.05, steal: 0.02, think: 2.2, spots: [[0, 5.0], [3.2, 4.2], [-3.2, 4.2]],
        hi: ["Camp champion, 1961. They still talk about it. I still talk about it.", "I don't run, mamaleh. I don't have to."], start: ["To seven. Hold my bag. No, don't hold my bag.", "To seven. I'll be gentle. That was a joke."],
        score: ["Swish. Like opening a seltzer.", "In 1961 that was worth more.", "Did you eat today? You're slow."], hers: ["Nice! Now do it again, I had my glasses off.", "Beautiful. I'm letting you."], block: ["Oy, was that you?"],
        steal2: ["You weren't using it."], win: ["Seven. Come, I have cake.", "Sixty-five years and nobody. Tell your mother I say hello."], lose: ["You beat a grandmother. Are you proud? You should be, I'm very good.", "Seven! Finally somebody. I can retire."], clear: ["Out past the line, mamaleh. Rules are rules."], left: ["Go, go. I'll practice."] },
    tzipi: { name: "Tzipi from Legal", key: "npcWoman", colors: { Shirt: "#37474F", Pants: "#212121", Hair: "#3E2723" }, spd: 3.5, sig: 0.017, gap: 1.05, hop: 0.45, steal: 0.16, think: 3.2, spots: [[0, 6.3], [4.4, 4.6], [-4.4, 4.6], [1.0, 1.8]],
        hi: ["I have eleven minutes for lunch. I've used two.", "I bill by the hour. This is pro bono."], start: ["First to seven. Verbal agreement. Binding.", "To seven. If my phone rings, that's a time-out."],
        score: ["Let the record show: nothing but net.", "Objection? No? Good.", "Next question."], hers: ["I'll allow it.", "Sustained. Ugh."], block: ["DENIED.", "Motion denied!"],
        steal2: ["That's called discovery."], win: ["Seven. I'm going back to a meeting about a meeting.", "Case closed. Same time tomorrow?"], lose: ["Seven?! I demand an appeal.", "Fine. Settled out of court. On the court."], clear: ["Past the arc first. It's in the terms."], left: ["You're forfeiting? In writing, please."] },
};
/** Who is at which court: Lakewood's two take turns by the day; the harbor's is one. */
export const WHO = { court: ["perel", "gittel"], harbor: ["tzipi"] };
export const HOURS = [9, 21];
export const LINES = {
    in: ["Nothing but net!", "SWISH. Did anybody see that? Anybody?", "I'm keeping that one."], bank: ["Off the board. I meant that.", "Geometry!"], far: ["From THERE?! I scare myself.", "That was from another zip code."],
    miss: ["Brick.", "The wind. It was the wind.", "The rim moved."], air: ["Nobody saw that.", "That was a pass. To nobody."], streak: ["That's {n} in a row!", "{n} straight. Call my mother."],
    go21: ["Twenty-one. Two from the line, one for the put-back. Exactly twenty-one!"], back: ["Get it! Put it back!"], bust: ["Over! Back to thirteen. Oy."], won21: ["TWENTY-ONE!", "Twenty-one! On the nose!"],
    line: ["From behind the line.", "The line's back there."], turn: ["{n}'s turn."], stole: ["Mine!", "Thank you, I'll take that."], block: ["Get that OUT of here!", "Not today!"], clear: ["Take it out past the line first."], wet: ["The ball's a fish today."],
};
