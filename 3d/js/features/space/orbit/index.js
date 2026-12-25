// features/space/orbit: 🌍 the ride: up the tower, the straps, the climb, the black sky, Earth, floating, the station, the walk, and home under three tablecloths.
/** go({ way, role: "crew" | "guest" | "stow" | "owner" | "friend", with: [friends], suit, job: id | null, quick }) → Promise<result | null> (null = it didn't leave);
 *  result = { how: "home" | "abort", secs, saw: [ids], job: { id, grade 0..1 } | null, walk, vayter, souvenir, landed: { off (m from the middle), who } } · busy: she is on it · phase · warm(): make ready what the ride needs, in slices */
export const api = { go: async () => null, busy: false, phase: "", warm: () => {}, abort: () => {} };
export function init() {}
