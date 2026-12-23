// ─────────────────────────────────────────────────────────────────────────
//  features/wrecks — 🏚️ A HOUSE THAT'S FALLING DOWN (roadmap 105 A, ci/earnown; the owner 2026-12-23: "increase more potential for more money else where").
//  Now and then a real house on a real street comes apart. Its people stand on the lawn by a crooked sign. She buys it for little, fixes it room by room with her own
//  hands (one thing at a time, and there is always a shorter way that comes back), paints it, puts things in it, and three people put their heads in and say what THEY would
//  like. How well she did it, and for whom, is what it's worth: an open house, three offers, bargaining in their language. Or she keeps it.
//
//    data.js numbers, jobs, things · people.js everybody's words · rules.js the arithmetic, pure (the sim) · state.js the save + helpers
//    engine.js when a house falls, buying, selling, keeping, who comes back, the realtor's sigh, THE BILLS, the court, ctx.wrecks
//    street.js the house from outside, its people on the lawn, the door, the pins · plan.js the floor plan · room.js the three rooms · things.js furniture + junk, built from boxes
//    work.js the short jobs (junk, wall, leak, wires, pigeon) · play.js the long ones (the carpet, the polisher, the bucket, the tub, the roller) · show.js visitors + the open house
//    friends.js what her group sees · links.js the phone's row
//
//  A wreck isn't in real estate's registry (nothing that counts her homes sees it): it is a SOURCE there, so nobody else can buy that door. Kept = ctx.realestate.adopt.
//  Nothing in Dina's mode; on Shabbos / Yom Tov nobody sells, visits or works. `?wrecks=0` off; tests: &enable=…wrecks.
//  events wrecks:fall · heard · bought { id, n } · work { id, job, how } · sold { id, to, n, net, lie } · kept { id, worth } · back { id, how } · stats wrecksBought, wrecksSold, wrecksKept
// ─────────────────────────────────────────────────────────────────────────
import "./engine.js";
import "./street.js";
import "./room.js";
import "./links.js";
import "./friends.js";
