// features/weave/dark-data.js — 🌑 THE EIGHT DARK STORIES HEAR ABOUT EACH OTHER, the words (roadmap 117). No imports. dark.js knows when. DARK.md's lines hold: nobody dies, nobody is hurt, nobody is "missing" on a screen,
// never what is in the kugel beside who went in, nothing that adds up.
/** What the town makes of everybody who isn't home, one theory for each thing she did (features/missing says them; all of them are wrong): [event, theory, which of them (optional)] */
export const THEORY = [
    ["kugel:ate", "They went out for kugel and they're waiting for the bill. You know how that is."],
    ["kugel:freed", "One came back. With the softest hands you ever shook. I'm not asking. I'm only shaking."],
    ["hungry:done", "Somebody invited them to dinner, and nobody knows how to say it's getting late."],
    ["bossnap:done", "A boss slept through a meeting, and it was his best one. Maybe they're ALL just in a meeting."],
    ["drlulu:face", "They didn't go anywhere. They went to the doctor. Now nobody recognizes them. They're waving at you RIGHT NOW."],
    ["oneinch:move", "Nobody left. The HOUSES are moving. An inch a night. They can't find the door."],
    ["vanish:done", "A girl with a pink car asked my neighbor if he likes corn. That's all I know. He LIKES corn."],
    ["late:gone", "First they rent a swan. I'm telling you. Watch who rents a swan."],
];
/** LOCAL 12 WRITES: the union in Tunkel's basement, once she has been down there and seen the sink. They hear everything: it comes down with the plates. Each letter once: [event, letter, which] */
export const LOCAL = {
    from: "Local 12, the basement",
    rows: [
        ["bossnap:done", "Dear Miss. We hear you moved a boss around with your own two arms, and he said yes to everything. We've been asking for a window for nine years. When are you free?"],
        ["late:gone", "Dear Miss. We heard you're gone. We're sorry. We're also a little hurt: people who are gone usually come HERE. We saved you a towel."],
        ["hungry:done", "Dear Miss. Is it true there's a dinner with twelve chairs and a new plate for every course? Who WASHES that? We have questions. We have a pamphlet."],
        ["oneinch:move", "Dear Miss. Our ceiling was always this low. But now we measure it every morning, and Pinkas says that's YOUR fault. Kindly stop, or do the ceiling. UP."],
        ["drlulu:face", "Dear Miss. Mr. Vogel would like other ears. He has had enough humming. He can pay in plates. Clean ones. Say something nice, he can hear us writing."],
        ["weave:flower", "Dear Miss. The flower you wear: does it need water? We have so much water."],
    ],
};
/** ONE LINE ASIDE, each once in a save: somebody of one story has heard of another (dark.js › aside): [who says it, what she must have done, the line]. Their own file asks for it. */
export const ASIDE = [
    ["swain", "down", "The kugel tonight is Mr. Tunkel's. He doesn't send a bill. He only hums, and waits."],
    ["swain", "auction", "I bid on a ship lately, at an evening for a late lady. For the silver. A mustache in the third row bid like it was coming home."],
    ["grubman", "gone", "Somebody says you find people a new place. With corn, they said. I'm not asking. How warm is it there?"],
    ["aide", "face", "And, Doctor? We heard about the faces. Can you do AWAKE?"],
];
/** A SECOND-HAND FACE: Dr. Lulu made somebody a terrible one; somebody who had to go away needed a face nobody would look at twice, and it was cheap. */
export const FACE = { line: n => `Don't stare at the chin. It was cheap. It used to be ${n}'s.`, wears: "wears a face she knows" };
