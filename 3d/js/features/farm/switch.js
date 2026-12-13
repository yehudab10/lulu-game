// features/farm/switch.js — is the farm part of the game on THIS page? `SWITCH.on` (data.js) is the web's switch;
// `SWITCH.app` is THE iPHONE-APP BRAKE: while it is false the farm does not exist inside the app at all — no pull-off, no
// sign, no Map pin, no pen, no What's New note — whatever `on` or a query says. It is TRUE since 2026-12-13 (the owner's word).
import { isNative } from "../native/cap.js";
import { SWITCH } from "./data.js";
export const farmSwitch = () => SWITCH.on && (SWITCH.app || !isNative());
