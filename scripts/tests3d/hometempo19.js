// Season 2, chapter 7, the three ways it goes on after 7.7, each of them with all three players (hometempo16 to 18 only see the one their player takes). See five/hometempo.js.
const H = require("./five/hometempo.js"), WAYS = ["hctold", "hckept", "hcnothing"], one = (who, id) => H("hometempo19", 13, who, { from: id, to: id });
module.exports = { ...one("nobody", WAYS[0]), async run(t) { for (const id of WAYS) for (const who of ["nobody", "plays", "blind"]) await one(who, id).run(t); } };
