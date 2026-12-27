// features/pingpong/people.js — 🏓 WHO STANDS AT THE OTHER END (data). Everybody can be beaten: `hates` is how, and each says so by accident.
export const PEOPLE = {
    // Kumquat's atrium: he has had a meeting at this table since March
    synergy: { name: "Avrumi from Synergy", key: "npcMan", colors: { Top: "#37474F", Bottom: "#263238", Hair: "#5D4037" }, err: 0.082, run: 1.7, nerve: 0.45, eye: 0.35, drop: 0.05, hates: "wide",
        hi: ["Is this the four o'clock? Great. You serve.", "I'm not playing. I'm ALIGNING.", "Quick game? I have a hard stop at some point."],
        won: ["Let's take that offline.", "I'm going to circle back to that one.", "That's a learning."], lost: ["And THAT'S a deliverable.", "Quick win!", "Per my last serve."],
        hint: "I don't do corners. Corners aren't in my department.", beat: "Okay. Good sync. Let's never do a post-mortem.", beats: "Great meeting, everyone. Same time tomorrow?", again: "You're back! I put you in my calendar. Every day. All day." },
    // the federal camp's yard: a man with time
    wall: { name: "Lefkowitz the Wall", key: "npcMan", colors: { Top: "#D9D3BF", Bottom: "#D9D3BF", Hair: "#90A4AE" }, err: 0.043, run: 2.4, nerve: 0.3, eye: 0.6, drop: 0.02, hates: "short",
        hi: ["I've got nine years. You've got seven points.", "They call me the Wall. My wife calls me collect.", "Serve. I'm not going anywhere."],
        won: ["Hm.", "One. You got one.", "I'll remember that. I've got time to."], lost: ["Back it comes.", "Everything comes back, kid.", "That's what the judge said."],
        hint: "My knees? Don't ask about my knees. I stay back here where it's nice.", beat: "Eleven years nobody did that. Don't tell the guys in laundry.", beats: "Tomorrow. Same time. Obviously.", again: "You came back. Voluntarily. To see me?" },
    // the sem's dorm: Shana Bet's champion, who isn't competitive at all
    perel: { name: "Perel (Shana Bet)", key: "npcWoman", colors: { Top: "#5E35B1", Bottom: "#263238", Hair: "#4E342E" }, err: 0.066, run: 2.1, nerve: 0.72, eye: 0.4, drop: 0.06, hates: "fast",
        hi: ["I'm not competitive. I'm just better. Joking! Kind of.", "Loser does the winner's dishes. JOKING. Mostly.", "Shhh, the Eim Bayit's right there. Play QUIETLY. Serve!"],
        won: ["That was the wind.", "Okay WOW. Okay.", "I wasn't ready. I'm never not ready. I wasn't ready!"], lost: ["Sorry! Not sorry! Sorry!", "Baruch Hashem for wrists!", "You okay? You want water?"],
        hint: "Just don't hit it so FAST, some of us have a test tomorrow!", beat: "You're moving into my room. You're my partner now. It's decided.", beats: "You're so good! For Shana Alef!", again: "THERE she is. I told everybody I nearly beat you. Everybody." },
};
