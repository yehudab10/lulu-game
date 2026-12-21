# ci/crimepay — crooked pay against the MEASURED bar

The money benchmark (`scripts/money-benchmark.mjs`) measured earn's DECENT honest hour at **~950** (hour 1 ≈ 1,440 with the
first job + Ima's list). Several crooked features were sized against a guessed "~150–250", so crime carried real risk for an
upside smaller than an honest shift. This branch recalibrates the **pay side** only, each feature in its own data file, and
proves the shape with the features' own sims.

## The shape (asserted by `moneybench` › CROOKED BANDS, printed by the benchmark's "the crooked lines")

- **small** job (a till, a wallet, a porch): best clean < bar / 6 — pocket money;
- **middle** (the ATM): best clean ≤ the bar;
- **big** (the envelope, the truck, the cage, the bank job, the trail's big find, Moti's leak): best clean 2–4 bars, ONCE,
  rare by the world's own schedule (no new counters);
- one careful job's EV > 0 (big / middle) and under the honest coins of the time it costs her (an hour at least; the
  benchmark's `mins`);
- farming it < 0 (or "once" when the world allows only once, e.g. a trail's big find);
- every feature's `BAR.hour` is the measured bar ± 10 %.

## Landed

| feature | what changed | test |
|---|---|---|
| robbery | `BAR`; envelope 5,000–7,000 hot (teller 0.4), truck's sack 5,500–7,500, cage's count night 7,000–9,500, ATM 1,600–2,300 (key 240); `RISK.heavy` 0.004 / 100; `HOT.restitution` 1 now REAL in the game (`index.js › clawback` on `law:booked`: × the seized purse + the court's fine for a big job `COURT[].fine` 2,500 truck / cage, from the wallet as far as it goes); sim: her time at the bar (`BAR.arrest` 0.05, `BAR.camp` 0.7 for fedprison's charges), a big job's warrant on the ride to the wash (`HOT.ride` 0.15) | `robberyrules`, `robbery`, `robbery5a`, `moneybench` |
| secrets | `bigCut` 250 → 2,000 once per trail | `secretsrules`, `secrets2` |
| campus | Moti's leak: base 2,400, floor 400, fine 3,000 (trace 2× + fine); Kumquat's books move by half the sale (was 5× — the same size as before) | `campuslab` |
| heist | `HEIST.base` 2,400 / 2,700 (clean); `CHASE` (bust by ★, a lost bag, booked later); `rules.js › simulate`; every clean take ON FILE (`S.onFile`) → booked for BANK HEIST: back × `restitution` + `fine` 1,000 (`job.js › clawback`) | `heistrules`, `heist`, `moneybench` |

## Chose not to change (and why)

- **safes** (`homes/safes-data.js`): 120–320 a safe, about one house in three — hour 1 already earns 480 / 1,197 / 2,125
  (lazy / decent / excellent); a safe is a frequent small-to-middle job already at the bar. Raising it would be a faucet.
- **crime** (`features/crime`): the small kinds (jaywalk, porch, tags…) are pocket money by design (20–103 / h).
- **underworld's Fixer** (`PAY` 110–230 a gig, offered every ~4–5 min of Cruise): already near the bar per played hour.
- **careers' graft** (`careers/graft.js` 40–90) and **finance's crooked plays** (`finance/data.js` 30–70): both pay THROUGH
  careers' payroll (`payCareer` → `capPay`, the thin overtime), so raising them only moves where careers' cap bites; graft's
  sim has no fine (net ≥ 0 by ci/limits' "never a sure wipe-out"). A real recalibration needs careers' `PAYROLL` / role
  files — out of this lane; the coordinator decides.
- **highlife's jet deals** (the case 2,500 / fine 5,000; the word 4,500 for 2,000): already a 2–4-hour score.

## Next (if anyone picks this up)

- graft / finance through careers' payroll (needs the role files' owner).
- a proper chase measurement for heist's `CHASE.bust` (today: estimates by ★ from law's escalation) — e.g. log real
  getaways (`heist:job` escaped / busted) and fit.
