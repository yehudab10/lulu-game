// features/space/site/rooms-data.js: 🚪 the two rooms of the place in numbers and words: mission control, the gift shop. (The hangar has no door: it's walked into as it is.) Pure.
export const ROOM = { control: "spaceControl", shop: "spaceShop" };
export const CTRL = { W: 17, D: 12, H: 4.8, sill: 0.95, top: 3.95, up: 4.2, at: { x: 40, z: 68 } }, STORE = { W: 11, D: 9, H: 3.9 };
export const L = {
    control: { name: "Mission control", tag: "quiet please · she's counting", closed: "Locked. A note: CLOSED. GO HOME. EAT.", button: "🔴 The big button", board: "📺 The screens", tray: "🍽️ The table in the corner", talk: "Mrs. Tzenner" },
    shop: { name: "The gift shop", tag: "exit through space", closed: "Locked. The snow globe is still snowing.", clerk: "Breindy (the register)", buy: "🛍️ The shelves", hi: ["Everything here has been to space. In my opinion.", "You break it, it goes up with the next one.", "The mugs don't float. People ask."], none: "That's a little more than you have. The postcard is mostly air, it's cheap.", bye: "Just looking" },
    button: ["It's the light over the coffee. People feel better when there's a button.", "She pressed it. Somewhere, a toaster is ready.", "A little sign under it: THIS DOES NOTHING. Under that: STOP."],
    tray: ["Potato kugel, a tin of rugelach, and a list of who already had two.", "A pot of cholent marked FLIGHT CREW. The spoon is not marked.", "Somebody labelled the water. It says WATER."],
    screens: { idle: "Four screens. One is the rocket. One is the weather. One is a recipe.", count: "All four screens are the rocket now. The recipe can wait.", fly: "A little dot going up a line. Nobody in the room is breathing.", back: "The dot is coming down. On purpose." },
    desk: { idle: ["Wind says maybe. My knee says no.", "Did you save the file?", "Which one of you unplugged the sky?", "I've got a green light. It's the exit sign."], count: ["Fuel is good.", "Water is good.", "Kugel is good.", "All green. One is a little yellow."], fly: ["Going up… going up… still going up.", "Nice. NICE.", "I forgot to breathe since six."], back: ["Brooms out. Brooms are out!", "Left… left… no, YOUR left."] },
};
/** What's on the shelves: bought and kept (S.have), nothing ever comes back out of them. */
export const GOODS = [
    { id: "postcard", label: "💌 A postcard of up", price: 4, line: "It's a picture of the sky. On the back it says: wish you were here, or anywhere." },
    { id: "cholent", label: "🥡 Freeze-dried cholent", price: 18, line: "Add water. Wait eighteen hours. It's the same as the regular kind." },
    { id: "mug", label: "☕ The mug", price: 35, line: "It says UP on one side and AND BACK on the other. Turn it slowly." },
    { id: "globe", label: "🔮 The snow globe", price: 90, line: "Shake it and it's always liftoff. Don't shake the big one on the roof." },
    { id: "kneidel", label: "🥟 A tiny Kneidel, soft", price: 140, line: "He's soft, he's round, he's been to nobody's space. He comes with a tiny seat belt." },
];
