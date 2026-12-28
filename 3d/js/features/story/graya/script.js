// The script of gray chapter A: plain data, no code. `node scripts/story/check.mjs graya` says whether it is whole. (A script may as well be a .json with the same shape.)
export default {
    first: "room", her: { name: "Daughter", color: "#a07a6c" },
    cast: { mother: { name: "Mother", color: "#7d8a94" }, man: { name: "A man", color: "#8a8570", h: 1.75 }, guard: { name: "A guard", color: "#6d6660", h: 1.78 } },
    things: { bread: { name: "the bread", size: [0.3, 0.12, 0.16], color: "#c79a5a" }, book: { name: "the book", size: [0.2, 0.06, 0.26], color: "#7a4a3a" }, candle: { name: "the candlestick", size: [0.09, 0.3, 0.09], color: "#d9c27a" } },
    scenes: {
        room: {
            piece: "room", next: "street", light: "lamp", bed: "fire", her: "bed", people: { mother: "stove" }, things: { bread: "bread", book: "book", candle: "candle" },
            beats: [
                { note: "A room, before it is light." }, { say: ["mother", "You're up. Good. Eat something, then help me."] }, { say: ["her", "Is it today?"] }, { face: "mother", to: "her" }, { say: ["mother", "It's today."] },
                { spin: true }, { say: ["mother", "Then spin while we wait. Hands that are busy don't shake."] }, { knots: 2 }, { think: "Two knots. Somebody tied them for me to find." }, { tremble: "asked", secs: 7 }, { say: ["mother", "You're pale. Is something wrong?"] }, { say: ["her", "It's the light."] }, { spin: false },
                { tell: ["I heard you last night", "you and the man at the door", "and I know we aren't coming back"], to: "mother", id: "heard", then: [[{ say: ["mother", "Well? What is it? … Never mind."] }], [{ say: ["mother", "Then you heard me snore."] }], [{ say: ["mother", "He only came about the cart."] }], [{ say: ["mother", "No. We aren't."] }]] },
                { go: "table", goal: "Go to the table." }, { quiet: true }, { sound: "knock" }, { wait: 1 }, { walk: "mother", to: "corner", wait: false }, { say: ["mother", "Don't open yet. Who is it?"] },
                { choose: [{ t: "“It's only the neighbor.”", id: "neighbor", set: { calm: true }, then: [{ say: ["mother", "He never knocks like that."] }] }, { t: "Say nothing", id: "silent", then: [{ wait: 1.5 }, { think: "Whoever it was, he went away again." }] }, { t: "Ask through the door", id: "ask", then: [{ go: "door", goal: "Go to the door." }, { say: ["man", "We leave when the bell rings. Tell your mother."] }] }], id: "knock", who: "mother", ask: "Quick. What do we say?" },
                { lumps: { asked: [{ think: "There's a lump in the thread. I know when that was." }] }, none: [{ think: "The thread is smooth. Nobody would know." }] }, { say: ["mother", "Two hands, two things. That's all anybody has."] }, { pack: ["bread", "book", "candle"], max: 2, until: "door", goal: "Take what you can carry, then go to the door." }, { quiet: true },
                { if: { has_bread: true }, then: [{ spin: "no", secs: 3 }, { say: ["mother", "Bread. You think like my mother."] }], else: [{ say: ["mother", "Then we'll be hungry by evening. All right."] }] }, { sound: "door" }, { to: "street" }],
        },
        street: {
            piece: "street", light: "dawn", bed: "wind", her: "start", people: { mother: "mother", guard: ["far", "stand"] }, cam: { from: [2.4, 3.2, -26], to: [1.4, 2.2, -26], secs: 7, at: "start", fov: 44 },
            beats: [
                { note: "The street." }, { say: ["mother", "Walk as if you live here."] }, { say: ["her", "I do live here."] }, { cam: "free", secs: 1.5 }, { walk: "mother", to: "cart", wait: false }, { go: "cart", goal: "Follow your mother to the cart." }, { quiet: true },
                { say: ["mother", "He's coming down. Behind something, now."] }, { gone: "mother" },
                { hide: { spots: ["cart", "barrels"], by: { guard: { path: ["mid", "near", "mid", "far"], see: 9, cone: 0.7, speed: 1.6, look: 0.8 } }, secs: 70 }, goal: "Keep out of his sight until he has passed.",
                    unseen: [{ think: "He looked right past me." }, { set: { seen: false } }], found: [{ walk: "guard", to: "her", speed: 1.8 }, { face: "her", to: "guard" }, { say: ["guard", "You. Where's your mother?"] }, { choose: [{ t: "“At home.”", id: "lie" }, { t: "“I don't know.”", id: "unsure" }], id: "guard" }, { say: ["guard", "Go on, then. I didn't see you."] }, { set: { seen: true } }, { walk: "guard", to: "far", speed: 1.8 }] },
                { quiet: true }, { music: null }, { light: "noon", secs: 4 }, { place: "mother", at: "end" }, { go: "gate", goal: "Walk to the gate at the end of the street.", near: 2 }, { if: { seen: true }, then: [{ say: ["mother", "He saw you. I watched it. And he let you go."] }], else: [{ say: ["mother", "I counted to two hundred. Then I stopped counting."] }] }, { fade: "out", secs: 1.5 }, { map: "grayb" }],
        },
    },
};
