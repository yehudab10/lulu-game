// features/voice/gate.js — WHERE VOICE CHAT EXISTS AT ALL: the one place that says so (the owner, 2026-12-27: "keep it off from the app version for now
// until approved our initial version"). The iPhone app gets this same web game over the air, so the answer here is NO unless this is surely a website:
// no button, no setting, no microphone, no connection, nothing said to friends about it, whatever the relay says. Test: scripts/tests3d/voiceapp.js.
import { isNative } from "../native/cap.js";

/** THE SWITCH for everybody. `?voice=0` turns it off for one page. */
export const VOICE = true;
const Q = new URLSearchParams(location.search).get("voice");

/** A page from the web in a browser: anything that smells of an app's shell is a no. Asked again at every door, never remembered. */
export function onWebsite() {
    try {
        if (isNative()) return false;
        if (!/^https?:$/.test(location.protocol)) return false;                    // (capacitor:, file:, an app's own scheme)
        const c = window.Capacitor;
        if (c && (typeof c.getPlatform !== "function" || c.getPlatform() !== "web")) return false;
        return !document.documentElement.classList.contains("native-app");
    } catch (e) { return false; }
}
export const allowed = () => VOICE && Q !== "0" && onWebsite();

/** What this browser can do: { call, mic }. (Only looks whether the parts are there: asks for nothing, opens nothing.) */
export function can() {
    if (!allowed()) return { call: false, mic: false };
    const safe = typeof isSecureContext === "undefined" || isSecureContext;
    return { call: safe && typeof RTCPeerConnection === "function" && !!(globalThis.crypto && crypto.subtle),
        mic: safe && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) };
}
