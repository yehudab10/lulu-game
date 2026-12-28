// Story Mode, Egypt in its real look: at the line that matters nobody turns their back to the camera. (Since "face" turns the whole body, a picture made before that could have lost a face.) For each line: who, and how far their head may be turned away.
const LINES = { straw: [["When it was dark", "meryt"]], asking: [["In the middle\\.$", "grandpa"], ["In the middle\\.$", "hadas"]], rope: [["nobody else", "chanan"], ["it.s from him", "chanan"], ["just keep him", "hadas"], ["thirty years", "grandpa"]], asked: [["You did them right", "meryt"], ["still WANT", "meryt"], ["Clothes would do", "her"]], meal: [["good company", "grandpa"], ["All of him\\?", "hadas"]], wall: [["I did not", "grandpa"], ["I did not", "her"], ["Shh", "her"], ["Exactly like that", "grandpa"]], bread: [["get big", "hadas"], ["come the way it is", "her"]] };
module.exports = {
  name: "storyfaces", fast: false, viewport: { width: 480, height: 270 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t);
    for (const [scene, lines] of Object.entries(LINES)) {
      await K.open(`&map=egypt&scene=${scene}&look=low`, null); await K.bot(); await K.L(`(__bot.menu = false, 1)`); await K.until(`__story.at === "egypt/${scene}" && __story.fade < 0.1`, scene, 40); let last = "";
      for (const [re, who] of lines) {
        if (re !== last) { await K.play(`/${re}/.test(__story.talk.text + " " + document.getElementById("line").textContent)`, `${scene}: ${re}`, 200); await K.step(18, -1); await K.L(`(__story.cur.draw(), 1)`); await K.shot(`${scene}-${who}`); } last = re;
        const deg = await K.L(`(() => { const G = __story.G, S = __story, a = ("${who}" === "her" ? G.her : G.folk.get("${who}")).p.actor, h = a.rig.B.head, V = S.THREE.Vector3, f = new V(0, 0, 1).transformDirection(h.matrixWorld), p = new V().setFromMatrixPosition(h.matrixWorld), c = new V().setFromMatrixPosition(S.cur.camera.cam.matrixWorld).sub(p); f.y = c.y = 0; return Math.round(f.angleTo(c) * 57.3); })()`);
        t.check(`${scene}: “${re.replace(/\\/g, "")}”: ${who}'s face can be seen`, deg < 105, deg + "°");
      }
    }
  },
};
