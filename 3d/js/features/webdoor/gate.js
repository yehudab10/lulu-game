// features/webdoor/gate.js — may there be a door to Story Mode here? (3d/docs/story/ENGINE.md) Asked again at every door, never remembered.
import { onWebsite } from "../voice/gate.js";
/** THE SWITCH for everybody: OFF until the owner has said yes to a chapter. `?story=1` opens it for one page, `?story=0` shuts it. */
export const STORY = false;
export function storyAllowed() { const q = new URLSearchParams(location.search).get("story"); return (STORY ? q !== "0" : q === "1") && onWebsite(); }
