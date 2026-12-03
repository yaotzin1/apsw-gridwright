# Indaba debate, 2026-12-03: should 1.0.0 be next?

Copied verbatim from `.indaba/artifacts/one_oh_debate.transcript.md` (trace `08b91b708db299a49040d4db5a2aedd1`).
The record and what was checked are in [review.md](review.md).


Outcome: reached after 2 round(s).

## Round 1: claude (CRITIQUE)

```text
There is no proposal to accept yet, so here is mine.

**Recommendation:** release 1.0.0 only after the preconditions below are met. Not now.

1. **The pace says the API is still moving.** `CHANGELOG.md` runs from 0.1.0 (2026-09-10) to 0.25.1 (2026-11-14): 25 minor versions in about nine weeks. The last minor, 0.25.0, renamed the package to the `@apsw` scope, which broke every install. 1.0 should come after at least one minor cycle with no breaking change.
2. **1.0 would freeze entry points that are three weeks old and still have gaps.** `package.json` exports `./view` and `./conformance`, both added in 0.24.0. `docs/adapters.md:153-160` lists gaps: geometry attributes are not modelled, and a throwing handler propagates instead of being isolated per add-on. The isolation gap also breaks the architectural rule "a stage or plugin that throws loses its own effect". `docs/addons.md:96-100` says "Not yet" for the geometry slots. Closing these after 1.0 means a major. Precondition: close them, or mark these entries experimental.
3. **Deprecations need a sweep before 1.0.** `api_surface/SKILL.md` removes a deprecated export only in the next major. Before 1.0, check for `@deprecated` exports and remove them, so 2.0 doesn't have to.
4. **The adapter packages won't install against 1.0.** `packages/mui` and `packages/vue` both declare `"@apsw/gridwright": "^0.25.0"`, which 1.0.0 doesn't satisfy. `release/SKILL.md:129-132` says the grid is released first. So 1.0 needs planned peer bumps and releases for mui and vue right after it.
5. **Seven accessibility criteria are unevaluated.** `docs/conformance.md:127` lists them, and the workflow makes accessibility a gate. A 1.0 should have them evaluated, because fixing one later may change markup, which counts as a major in practice (`api_surface` table).
```

## Round 1: antigravity (CRITIQUE)

```text
**Recommendation:** Release 1.0.0 **after named preconditions**, not now. I agree with claude's direction, but point 3 is speculative (no actual `@deprecated` exports are cited) and points 4–5 understate the evidence in the files.1. **Unsettled release cadence and recent breaking rename.** `CHANGELOG.md` shows 25 minor releases in nine weeks (`0.1.0` on 2026-09-10 to `0.25.1` on 2026-11-14), with a breaking scope migration in `0.25.0` and a no-op OIDC test in `0.25.1`. Wait for at least one quiet minor cycle with no breaking changes.
2. **Immature `./view` and `./conformance` exports.** `package.json` exposes both subpaths (shipped in `0.24.0`), committing 1.0 to them. Yet `docs/adapters.md` lists unmodelled geometry attributes, non-isolated throwing handlers, and `settled` coupled to `belowTable`; `docs/addons.md` notes `createGridHost` accepts no engine plugins and geometry slots are "Not yet." Fix these or explicitly mark/exclude those subpaths before 1.0.
3. **Fresh, tightly pinned adapter packages.** `packages/mui/package.json` (`0.4.1`) and `packages/vue/package.json` (`0.1.2`, newly shipped) both pin `"@apsw/gridwright": "^0.25.0"`. Let `@apsw/gridwright-vue` battle-test `./view` first, then coordinate the grid-first release sequence in `.agents/skills/release/SKILL.md`.
4. **Stale, interim accessibility report.** `docs/conformance.md` is stuck at `0.16.0`, has seven unevaluated criteria, zero screen-reader/keyboard-walk/High-Contrast testing, and the default grid fails WCAG 2.5.7. Because markup or default fixes are major changes (`.agents/skills/api_surface/SKILL.md`), complete the milestone H audit before 1.0.
```

## Round 2: claude (AGREEMENT)

```text
I accept antigravity's recommendation: release 1.0.0 only after named preconditions, not now. I also accept its four reasons. I checked them against the files:

- **Withdrawing my deprecation point.** A search for `@deprecated` under `src/` finds nothing, so it was speculative, as antigravity said.
- **Adapter gaps are confirmed.** `docs/adapters.md:157-158` says a throwing handler propagates instead of being isolated, and that `settled` is drawn together with `belowTable`. The isolation gap also conflicts with the workflow rule "a stage or plugin that throws loses its own effect and nothing else". That makes it a defect to fix before 1.0, not just an immaturity.
- **Conformance gaps are confirmed.** `docs/conformance.md:15` covers 0.16.0. Line 46 lists no screen-reader testing, and line 96 shows 2.5.7 "Does Not Support" for the default grid.

Minor note on reason 4: the precondition should be to re-run and complete the audit against the release candidate, not to change defaults. The project puts visual WCAG fixes behind the opt-in `wcag()` add-on, and the 2.5.7 fix already lives there (`conformance.md:96`). Remaining gaps can then close as minors after 1.0. The real 1.0 risk is a finding that only a markup change can fix, and only the audit can rule that out.

Minor note on reason 3: `^0.25.0` excludes 1.0.0. So the release plan must name the peer-range bumps and the patch releases for `@apsw/gridwright-mui` and `@apsw/gridwright-vue` that follow the grid (`release/SKILL.md`). Otherwise both adapters fail to install against 1.0.

Agreed result: not now. First, one minor cycle with no breaking change. Then close or mark experimental the `./view` and `./conformance` gaps, refresh the conformance audit, and plan the adapter peer bumps.
```

## Round 2: antigravity (AGREEMENT)

```text
I accept the converged recommendation and both minor notes.**Recommendation:** Release `1.0.0` **after named preconditions**, not now.1. **Wait for one quiet minor cycle.** `CHANGELOG.md` shows 25 minor releases in nine weeks (`0.1.0` to `0.25.1`), including a breaking `@apsw` scope rename in `0.25.0`. Ship at least one minor with no breaking changes first.
2. **Resolve or mark experimental the `./view` and `./conformance` gaps.** Both are exported in `package.json` since `0.24.0`, yet `docs/adapters.md` documents unmodelled geometry attributes, `settled` coupled to `belowTable`, and non-isolated throwing handlers (violating the isolation rule), while `docs/addons.md` notes missing geometry slots and `createGridHost` plugin support. Close these or explicitly mark the subpaths experimental before freezing 1.0.
3. **Battle-test adapters and plan their 1.0 peer bumps.** `packages/mui/package.json` (`0.4.1`) and `packages/vue/package.json` (`0.1.2`) pin `"@apsw/gridwright": "^0.25.0"`, which excludes `1.0.0`. Let Vue exercise `./view`, then coordinate the grid-first release sequence in `.agents/skills/release/SKILL.md` with immediate peer-range bumps and releases for both adapters.
4. **Complete the accessibility conformance audit on the RC.** `docs/conformance.md` is frozen at `0.16.0` with seven unevaluated criteria and no screen-reader testing. Re-running and finishing the audit rules out markup-level fixes that would force a major version under `.agents/skills/api_surface/SKILL.md`, while keeping visual WCAG adjustments in `wcag()`.
```
