// features/story/chapters.js — every map there is. A map = a folder with a chapter.js; it is fetched when she goes there, its models from 3d/assets/story/<folder>/.
export const START = "home";
export const MAPS = {
    home: () => import("./home/chapter.js"),            // her house in Midwood: the way in (the script's; gray until then)
    egypt: () => import("./egypt/chapter.js"),          // chapter 1, being built: gray rooms, the script's words
    egypt2: () => import("./egypt2/chapter.js"),        // chapter 1 told a second time, being built beside the first (&map=egypt2)
    jerusalem: () => import("./jerusalem/chapter.js"),  // chapter 2, being built, gray (nothing leads there yet: &map=jerusalem)
    jerusalem2: () => import("./jerusalem2/chapter.js"), // chapter 2 told a second time, being built beside the first (&map=jerusalem2)
    toys: () => import("./toys/chapter.js"),            // the toys of Jerusalem, gray, each by itself: no story (&map=toys&scene=ladder)
    toysegypt: () => import("./toysegypt/chapter.js"),  // the toys of Egypt, gray, each by itself: no story (&map=toysegypt&scene=hand)
    sea: () => import("./sea/chapter.js"),              // the splitting of the sea, a trial of how it looks (&map=sea&scene=walls): no story yet
    graya: () => import("./graya/chapter.js"),          // gray test chapter A: every verb, living documentation
    grayb: () => import("./grayb/chapter.js"),          // gray test chapter B: many maps, a held camera, a crowd
    egyptwalk: () => import("./egyptwalk/chapter.js"),  // the measures of chapter 1, gray, to walk through and to look through its cameras: no story
    mountwalk: () => import("./mountwalk/chapter.js"), // Har HaBayis in gray, to walk up to and to look at, from outside (places/2-jerusalem/mount.md): no story
    jerusalemwalk: () => import("./jerusalemwalk/chapter.js"), // the measures of chapter 2, gray, to walk through and to look through its cameras: no story
    segovia: () => import("./segovia/chapter.js"),      // the measures of chapter 3, gray, to walk through: no story
};
