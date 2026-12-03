# Review: release 1.0.0

Nothing is implemented; this records the decision to park the release and the evidence behind it.

## Indaba debate, 2026-12-03

**What ran.** Indaba `0.4.0-alpha.0` from its checkout, workflow `gridwright-1-0-debate` (one debate step,
`one_oh_debate`, `decision_type: consensus`), roles `claude` (runner `claude-code`) and `antigravity`,
`--permissions read`, task `one-oh-debate`, trace `08b91b708db299a49040d4db5a2aedd1`, against `ad74a6a`. The goal
asked whether 1.0.0 should be next, named the files to read (the changelog, the export map, `docs/addons.md`,
`docs/adapters.md`, `docs/conformance.md`, the release and api_surface skills, the two adapter packages), and
gave no recommendation of its own. Outcome: **reached after 2 rounds**, no arbiter set. Cost: two `claude-code`
calls, about $0.40; the antigravity calls were not priced. Transcript:
[indaba-debate-2026-12-03.md](indaba-debate-2026-12-03.md). No record was added to `.indaba-decisions`, because
no arbiter ruled.

**What agreement means.** `AGREEMENT` here is "I accept the other participant's recommendation and reasons", not
proof that they are right. Each reason below was checked against the file it cites before it was written into
spec.md.

| # | Agreed reason | Checked | Spec |
| :--- | :--- | :--- | :--- |
| 1 | 25 minors in nine weeks, the scope rename breaking in 0.25.0: wait for a quiet minor | `CHANGELOG.md`: 0.1.0 on 2026-09-10 to 0.25.1 on 2026-11-14; 0.25.0 "breaking package-name change" | PC-01 |
| 2 | `./view` and `./conformance` are exported but have recorded gaps | `package.json` exports both; `docs/adapters.md` "What the model leaves to you"; `docs/addons.md` geometry row "Not yet" | PC-02 |
| 2a | A throwing view handler is not isolated, against the architectural rule | `docs/adapters.md`: "A handler that throws propagates out of the model rather than being isolated per add-on" | PC-03 |
| 3 | The adapters' peer range excludes 1.0.0 | `packages/mui/package.json` and `packages/vue/package.json`: `"@apsw/gridwright": "^0.25.0"` | PC-04 |
| 4 | The conformance report is stale and incomplete | `docs/conformance.md`: version covered 0.16.0; seven criteria not yet evaluated; no screen reader heard | PC-05 |

**Withdrawn in the debate.** Claude's first-round point that deprecated exports must be cleared before 1.0: there
are none under `src/`.

**The minor notes both accepted.** PC-05 is an audit, not a change of defaults: visual fixes stay behind
`wcag()`, and only a finding that needs a markup change threatens 1.0. PC-04 must name the adapter releases, or
both adapters fail to install against 1.0.0.

## Decision

Parked by the maintainer on 2026-12-03. Resume with PC-03 (a `fix`, independent of 1.0) and the Q-01 choice.
