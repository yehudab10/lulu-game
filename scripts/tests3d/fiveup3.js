// Story Mode (3d/js/features/fivemin/uptown.js), chapter 4: late, and the player honks, twice: the wipers; and because she had honked at the Parkway, a small hand from the back seat. Held sideways, as far as the key.
const F = require("./five/fourth.js");
module.exports = F("fiveup3", { wide: true, from: "uptown", hands: F.HANDS, facts: { came: "late", crossed: "honked", cake: "four" }, lines: ["isitopen", "alwaysopen", "arentyou", "fromhere", "yougo", "askwhat", "theyknowwhat", "illbe"],
  play: async (t, K) => {
    await t.L("(__h4.toot = true, 0)"); if (!await t.until("__h4.honk > 1", "honked twice", 90000)) return false; if (!await t.until("__h4.wave > 0.9", "a small hand", 20000)) return false; await t.shot("1-hand"); if (!await t.until(`${K.up}.phase === "kerb"`, "City Hall", 60000)) return false;
    if (!await t.until(`${K.up}.asks`, "the key", 60000)) return false; await t.page.waitForTimeout(500); await t.shot("2-key"); if (!await t.until(`!!${K.up}.w`, "given", 40000)) return false; t.check("it's in Mirel's hand", await K.g(`${K.up}.key.parent === ${K.up}.M.B.handL`)); await t.shot("3-foot");
  } });
