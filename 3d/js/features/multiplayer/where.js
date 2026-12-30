// features/multiplayer/where.js — where the relay is (a test names its own: &mpurl=). A file of its own, for whoever only wants to ask it something (Story Mode's page).
import { ctx } from "../../core/ctx.js";
export const MP_URL_LIVE = "wss://lulu-shared-road.lulu-boats-1f4cdd.workers.dev";
export const MP_URL = (ctx.TEST && new URLSearchParams(location.search).get("mpurl")) || MP_URL_LIVE;
