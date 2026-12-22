// Exercise the real public join/4001/hello exchange without contacting the live relay.
const { spawn } = require("child_process");
const path = require("path");
const port = 20000 + process.pid % 20000;
const url = "ws://127.0.0.1:" + port;
module.exports = {
  name: "overflow", fast: "real", query: "&enable=multiplayer&mpurl=" + encodeURIComponent(url),
  async run(t) {
    const relay = spawn(process.execPath, [path.join(__dirname, "../../server/local-relay.js")],
      { env: { ...process.env, PORT: String(port), WORLD_PLACE: "1" } });
    const clients = [];
    try {
      await new Promise((ok, fail) => {
        relay.stdout.on("data", d => { if (/listening/i.test(String(d))) ok(); });
        relay.on("error", fail); relay.on("exit", () => fail(Error("relay stopped")));
      });
      await t.page.evaluate(async () => {
        window.roomTest = await import("./js/features/multiplayer/net.js");
        await (await import("./js/features/multiplayer/worldclock.js")).config(true);
      });
      for (const [room, cap, split] of [["WTMIDWOOD", 40, "WTMIDWOODX2"], ["lobby", 24, "lobby2"]]) {
        for (let i = 0; i < cap; i++) {
          const ws = new WebSocket(url + "/room/" + room);
          clients.push(ws);
          await new Promise((ok, fail) => {
            ws.onopen = () => ws.send(JSON.stringify({ t: "j", name: "Test" }));
            ws.onmessage = e => { if (JSON.parse(e.data).t === "h") ok(); };
            ws.onerror = ws.onclose = () => fail(Error("could not fill " + room));
          });
        }
        await t.page.evaluate(room => roomTest.connect(room, room === "lobby" ? "everyone" : "place"), room);
        if (!await t.until('roomTest.MP.connected && roomTest.roomPath() === "' + split + '"', room + " overflows")) return;
        await t.L("(window.oldRoomSocket = roomTest.MP.sock, roomTest.MP.clock += 120)");
        await t.frames(30);
        t.check(room + " stays connected when primary is full", await t.L("roomTest.MP.connected && roomTest.MP.sock === oldRoomSocket"));
        await Promise.all(clients.splice(1).map(ws => new Promise(ok => { ws.onclose = ok; ws.close(); })));
        await t.L("roomTest.MP.clock += 120");
        await t.until('roomTest.MP.connected && roomTest.roomPath() === "' + room + '" && roomTest.MP.sock !== oldRoomSocket', room + " reunites the last two players");
        await t.L("roomTest.disconnect(false)");
        clients.pop().close();
        await t.frames(6);
      }
    } finally {
      clients.forEach(ws => ws.close());
      relay.kill();
    }
  },
};
