// features/town/towns — CONEY ISLAND's words (ci/coney, roadmap 50): signs, street plaques, Lulu, the gossip. Parody only: no
// real park, ride, brand or person.
export const SIGNS = {
    welcome: ["CONEY ISLAND", "LAST STOP · EVERYBODY OFF", "the ocean is that way. follow the seagulls."],
    tee: ["CONEY ISLAND"],
    oneWay: "ONE WAY",
    lowClearance: null,
    bqMaybe: null,
    surf: [
        ["SAND IN EVERYTHING", "beach towels + regrets"], ["TAFFY LAFFY", "loosens fillings since 1931"], ["HATS THAT FLY AWAY", "no returns"],
        ["SHELL OF A SHOP", "shells · we found them"], ["THE SOGGY SNEAKER", "socks sold separately"], ["CLAM UP!", "a quiet gift shop"],
        ["KOSHER KNISH BY THE SEA", "square · as intended"], ["POSTCARDS & SO ON", "wish you were warmer"],
    ],
    surf2: [
        ["LAST STOP LAUNDROMAT", "we shake it out first"], ["BORSCHT & BREEZE", "hot in winter, cold in summer"], ["SURF AVE HARDWARE", "umbrellas, bigger umbrellas"],
        ["THE WINDY COMB", "hair by Luba · good luck outside"], ["MATRYOSHKA GIFTS", "a shop inside a shop"], ["PIEROGI PIER", "dairy · by the dozen"],
    ],
};
export const BLADES = { "Surf Ave": ["SURF AVE"], Boardwalk: ["BOARDWALK"], "Stillwell Ave": ["STILLWELL AVE"], "W 15th St": ["W 15TH ST"], "W 8th St": ["W 8TH ST"] };
export const LULU = {
    enter: ["LAST STOP! I can smell the ocean. And onions. Mostly onions.", "Coney Island! End of the line, start of the fun."],
    leave: ["Bye, ocean. Same time next week."],
    stopSign: [], sidewalk: [], lost: [], oneway: [], jam: [], parking: [], hazards: [], asp: [], sweeper: [], underpass: [], pizza: [], bakery: [], pkwy: [], college: [], carsvc: [],
};
export const GROUP = { from: "BOARDWALK REGULARS (62)", emoji: "🎡", color: "#0277BD" };
export const GOSSIP = {
    enter: ["girl with pink hair got off the Q. at the LAST stop. on purpose", "new pink hair on the boardwalk. the seagulls have noticed"],
    leave: ["pink hair went back on the Q. took half the beach home in her shoes"],
    honk: [], cops: [], stopSign: [], crash: [], jack: [], sidewalk: [], geese: [], oneway: [], asp: [], train: [],
};
export const BUBBE = { from: "BUBBE", emoji: "👵", color: "#E91E63", lines: [
    "CONEY ISLAND?! Wear a hat. The wind there took your Zaidy's hat in 1958 and we never saw it again.",
    "If you find a hat, brown, size 7 and a half, it's his.",
] };
export { PEOPLE } from "../../coney/data.js";
export const LULU_REPLY = ["…Okay!", "Love that for you.", "I'm here for the ocean!", "Noted.", "Very last-stop of you."];
export const JAM_YELLS = ["Watch the stroller!", "Coming through, hot knish!"];
export const GOOSE = ["caw.", "CAW. (that means fries)"];
export const BIKE_YELLS = ["On your left!"];
export const DRIVER_YELLS = ["Watch it!"];
export const KVETCH_TITLE = "The Boardwalk Kvetch";
export const KVETCH = [
    { h: "Seagull steals bun, returns it", b: "'Too much mustard,' say witnesses. The gull declined to comment." },
    { h: "Man on bench says he saw a whale", b: "It was a bigger man, swimming." },
    { h: "Weather", b: "Windy. It's the ocean. It's always windy. Hold your hat." },
    { h: "Local woman finds quiet spot on the beach", b: "Will not say where. Asked twice." },
];
export const KVETCH_LIVE = {};
