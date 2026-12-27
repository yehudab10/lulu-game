// features/space/moon/jar-names.js: 🫙 what goes into a jar and how long a note is. Pure and light (the page has it from the start, the relay reads it too).
/** The one small thing. The number goes over the wire: add at the end, never move one. */
export const THINGS = [
    { id: "button", name: "a button", home: "A button that has been to the moon." },
    { id: "marble", name: "a marble", home: "A marble. On the moon it rolls for a very long time." },
    { id: "candy", name: "a wrapped candy", home: "A candy somebody didn't eat. That takes character." },
    { id: "ticket", name: "a bus ticket", home: "A bus ticket. The bus doesn't go there." },
    { id: "stone", name: "a moon stone", home: "A moon stone, picked by somebody else." },
    { id: "kugel", name: "a slice of kugel", home: "A slice of kugel that has seen better days. All of them." },
    { id: "sock", name: "one sock", home: "One sock. So that's where they go." },
    { id: "duck", name: "a rubber duck", home: "A rubber duck. It has never seen water." },
];
/** Characters a note has; how many jars of one person wait at once; how many a book keeps. */
export const NOTE = { min: 2, max: 140, waiting: 3, book: 60 };
export const thingOf = n => (Number.isInteger(n) && n >= 0 && n < THINGS.length ? THINGS[n] : null);
