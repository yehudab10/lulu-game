// features/richcrime/evidence.js — 💻 what she GOT AWAY WITH sits in her computer (features/computer › the small door to the raid). One note when it
// happened, never for anything honest; when a court has punished one of ours, we say so. Without that part of the computer nothing here does anything.
import { ctx, on } from "../../core/ctx.js";
import { live } from "./state.js";
import { CHARGES } from "./data.js";

const add = (what, weight, fed = false) => { if (live()) try { ctx.computer?.evidence?.add({ what, weight, by: "richcrime", fed }); } catch (e) { console.warn("[richcrime] evidence", e); } };
on("richcrime:hidden", e => {
    if (e.phase === "in") add("An island that is one mailbox", e.n >= 5000 ? 3 : 2, true);
    if (e.phase === "slipped") add("A tax man who stopped asking", 2, true);
});
on("richcrime:run", e => { if (e.phase === "paid") add("An envelope for a horse", 1); });
on("richcrime:cousin", e => { if (e.phase === "in" && e.how === "crooked") add("How a cousin got into Kollege", 2); });
on("richcrime:lola", e => { if (e.phase === "done" && e.how !== "truth") add("Somebody else in the orange vest", 1); });
on("law:verdict", e => { if (e && e.verdict !== "dismissed" && (e.charges || []).some(c => CHARGES.some(q => String(c).includes(q.key)))) try { ctx.computer?.evidence?.answered?.("richcrime"); } catch (x) { console.warn("[richcrime] evidence", x); } });
