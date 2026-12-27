// (in the place of look/shadow.js for dawn.html) the far light's picture may cover a street
export * from "/3d/js/features/story/look/shadow.js?plain"; import { makeShadows as plain } from "/3d/js/features/story/look/shadow.js?plain";
export const REACH = { span: 0 };
export const makeShadows = (r, size) => { const s = plain(r, size), go = s.render; s.render = (S, c, o = {}) => go(S, c, { ...o, span: REACH.span || o.span }); return s; };
