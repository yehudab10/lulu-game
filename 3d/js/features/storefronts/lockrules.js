// features/storefronts/lockrules.js — how much a rattle at the back door is worth (pure: robbery's sim reads it too).
/** × the alarm's chance: three clean clicks a little under it, every rattle over it. */
export const MULT = rattles => 0.9 + 0.16 * Math.min(4, Math.max(0, rattles | 0));
