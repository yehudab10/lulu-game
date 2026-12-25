// features/space/ways: 🎟️ how she gets a seat: the job, the money, the favor, the crooked ways. Whoever has a seat for her calls ctx.space.ride.go({ way, role, … }) and hears how it ended.
/** offers(at: "gate" | "control" | "hangar" | "zev" | "tower"): what the person there has for her [{ id, label, act }] · add(fn): one more offer from another feature (golden rule 13: they ask, she picks) · rank: 0 none … 5 */
export const api = { offers: () => [], add: () => () => {}, rank: 0, ticket: null };
export function init() {}
