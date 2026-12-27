// features/story/segovia/chapter.js — NOT chapter 3: only its measures, gray, to walk through (`&map=segovia`), all seven pieces of the places session's table. No story here; chapter 3 is built when the owner has read its script.
import { tablePiece } from "../table.js";
import script from "./script.js";
const day = { sky: "#c9c4b4", fog: [50, 150], hemi: ["#eee8da", "#8a7c66", 1.35], sun: ["#fff0d2", 2.2, [-7, 13, 5]] };
export default {
    id: "segovia", folder: "spain", title: "Segovia, in gray", script,
    pieces: Object.fromEntries(["quarter", "house", "uphill", "sol", "hill", "road", "border"].map(id => [id, tablePiece("graybox.json", id)])),
    lights: { day, room: { ...day, hemi: ["#d8ccb8", "#6b5a48", 1.2], sun: ["#ffe6c0", 1.2, [2, 12, 8]] } },
    credits: ["Street layout of the Segovia chapter after map data © OpenStreetMap contributors, openstreetmap.org/copyright (ODbL).", "Ground heights after SRTM data (NASA / USGS)."], truth: { title: "Segovia, in gray", text: ["Only the measures of a place, to walk through."] },
};
