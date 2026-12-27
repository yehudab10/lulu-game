// For computermake: the relay's pretend writer (server/appsai-fake.mjs), but the "very slow" app isn't begun before the file APPSAI_GATE is there.
// Seven seconds by the clock were over on GitHub's slow machine before the test had her up from the computer.
import { existsSync } from "node:fs";
import * as fake from "../../server/appsai-fake.mjs";
export async function write(messages, o) {
  if (/very slow/.test(JSON.stringify(messages))) for (let i = 0; i < 600 && !existsSync(process.env.APPSAI_GATE || "") && !(o.signal && o.signal.aborted); i++) await new Promise(r => setTimeout(r, 200));
  return fake.write(messages, o);
}
