// features/town/towns — MANHATTAN's words (ci/tunnel, roadmap 74 A): signs, street plaques, Lulu, the gossip, the people.
// Parody only — no real company, exchange, index, logo, sign or person. (Gelt Street is Wall Street's parody.)
export const SIGNS = {
    welcome: ["WELCOME TO MANHATTAN", "LOWER MANHATTAN · GELT STREET", "everything costs more here (including this sign)"],
    tee: ["MANHATTAN"],
    oneWay: "ONE WAY",
    lowClearance: null,
    bqMaybe: null,
    // the code-built places' boards (features/manhattan)
    tunnelA: ["DEAD BATTERY TUNNEL", "→ BROOKLYN · THE HIGHWAY", "NO LANE CHANGES · NO HONKING (we know)"],
    tunnelB: ["HOLLANDAISE TUNNEL", "→ THE HIGHWAY · LAKEWOOD", "it's yellow inside. don't ask."],
    tubeLimit: ["TUNNEL · SPEED LIMIT 40 · NO LANE CHANGES"],
    noPeds: ["NO PEDESTRIANS", "NO BICYCLES", "NO EXCUSES"],
    timesSq: ["FUTURE HOME OF", "TIMES SQUARE-ISH", "opening: soon™ · lights: many"],
    midtown: ["BROADWAY", "MIDTOWN — UNDER CONSTRUCTION", "(the theater district is rehearsing)"],
    hoarding: ["COMING SOON", "probably a bank"],
    park: ["DEAD BATTERY PARK", "est. a long time ago · still no charge"],
    green: ["KUGEL GREEN"],
};
export const BLADES = {
    "West St": ["WEST ST"], "Broadway": ["BROADWAY"], "Broke St": ["BROKE ST"], "Water St": ["WATER ST"],
    "Dead Battery Pl": ["DEAD BATTERY PL"], "Gelt St": ["GELT ST"], "Pine St": ["PINE ST"], "Canal St": ["CANAL ST"], "Seventh-ish Ave": ["SEVENTH-ISH AV"], "Forty-Nu St": ["W FORTY-NU ST"],
    "Dead Battery Tunnel": ["DEAD BATTERY TUNNEL"], "Hollandaise Tunnel": ["HOLLANDAISE TUNNEL"],
};
export const LULU = {
    enter: ["MANHATTAN. Everything is so tall I can see up everybody's nose. The buildings', I mean.", "The buildings here are SO tall. My neck is filing a complaint."],
    gelt: ["Gelt Street! It smells like money and hot dogs. Mostly hot dogs.", "Everyone's on the phone. Everyone's walking fast. Everyone's on the phone walking fast."],
    stopSign: ["Nobody honks at a stop sign in Manhattan. They honk BEFORE it. And after. And during."],
    sidewalk: ["Walking on a Manhattan sidewalk: keep up or get out of the way. I'm doing both."],
    leave: ["Bye, Manhattan. You were expensive and loud and I'd do it again."],
    lost: ["Lost them in the crowd. In Manhattan the crowd IS the getaway car."],
    oneway: ["One-way. Of course it's one-way. Everything here only goes one way: up."], jam: ["Gridlock. In a city made of grids. Makes sense."],
    parking: [], hazards: [], asp: [], sweeper: [], underpass: [], pizza: [], bakery: [], pkwy: [], college: [], carsvc: [],
};
export const GROUP = { from: "GELT ST LUNCH CARTS (88)", emoji: "🌭", color: "#2E7D32" };
export const GOSSIP = {
    enter: ["pink-haired girl drove in through the Dead Battery. paid the toll. a TOURIST", "someone on Gelt St in a pink car?? in THIS economy"],
    honk: ["who's honking on Broadway?? oh. everyone. never mind"],
    leave: ["pink car left Manhattan. the toll booth guy waved. he never waves"],
    cops: ["cops on Gelt St. not for the bankers. never for the bankers"],
    stopSign: [], crash: [], jack: [], sidewalk: [], geese: [], oneway: [], asp: [], train: [],
};
export const BUBBE = { from: "BUBBE", emoji: "👵", color: "#E91E63", lines: [
    "MANHATTAN?! Hold your purse. In front. Like a baby. And don't buy anything from a man with a suitcase.",
    "Your Zaidy worked on Gelt Street for one week in 1962. He still talks about the sandwiches.",
] };
export const PEOPLE = {};
export const LULU_REPLY = ["…Okay!", "Love that for you.", "I'm just visiting!", "Noted.", "Very New York of you."];
export const JAM_YELLS = ["MOVE IT!", "I'M WALKIN' HERE! …I'm driving, but still!", "📣 BEEEEEP", "It's GREEN! It's been green! For a SECOND!"];
export const GOOSE = ["coo.", "coo (in a New York accent)"];
export const BIKE_YELLS = ["Delivery!", "On your left!", "Outta the bike lane!"];
export const DRIVER_YELLS = ["Watch it!", "Tourist!", "Learn to drive!", "It's a ONE-WAY!", "Hey, PINKY!"];
export const KVETCH_TITLE = "The Gelt Street Kvetch";
export const KVETCH = [
    { h: "Man on Gelt St eats lunch standing up", b: "Says it 'saves time'. Time saved: 4 minutes. Spent on the phone." },
    { h: "Hot dog cart raises prices", b: "'It's the market,' says the cart. The cart is right." },
    { h: "Pigeon spotted on the exchange's steps", b: "Analysts call it 'bullish'. The pigeon could not be reached." },
    { h: "Weather", b: "Windy between the towers. Windier on Gelt St. Your hat lives in Brooklyn now." },
];
export const KVETCH_LIVE = {};
