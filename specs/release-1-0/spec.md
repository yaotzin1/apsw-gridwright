# Specification: release 1.0.0

> **Status**: Parked 2026-12-03. Not now: 1.0.0 waits on the preconditions in section 3. Nothing is implemented.
> **Stage entry**: 1
> **Track**: chore for this record (nothing a consumer installs changes). Cutting the version will be a `release`,
> preceded by whatever `fix` and `feature` changes the preconditions need.
> **Semver impact**: major (1.0.0 itself). See api-surface.md.

---

## 1. The problem

`@apsw/gridwright` is at 0.25.1 and has been on npm since 2026-09-17. Under 0.x, a consumer's `^0.25.0` pins the
minor, so they receive no feature without upgrading by hand, and a minor is allowed to break them. 1.0.0 is a
promise: from then on, anything that breaks a consumer is a major.

The question is when the surface is settled enough to make that promise without shipping 2.0 a few weeks later.
It was put to an Indaba debate on 2026-12-03 (record in review.md, transcript in
[indaba-debate-2026-12-03.md](indaba-debate-2026-12-03.md)). The answer: **after named preconditions, not now.**

## 2. User stories

- **US-01.** As a developer who installed the grid, I want `^1.x` to give me new features and fixes without ever
  breaking my build or my rendered grid.
- **US-02.** As the maintainer, I want 1.0 to cover only surface I am prepared to keep, so the next major is a
  choice and not a correction.
- **US-03.** As a developer using `@apsw/gridwright-mui` or `@apsw/gridwright-vue`, I want my adapter to install
  against the grid's 1.0.0 the day it is published.

## 3. Acceptance criteria (the preconditions)

- **PC-01. A quiet minor.** At least one minor release after 0.25.x with no breaking change, measured in
  `CHANGELOG.md`. Reason: 25 minors in nine weeks, the last breaking one (the `@apsw` scope rename) in 0.25.0.
- **PC-02. The neutral entries are settled or excluded.** `./view` and `./conformance` (export map since 0.24.0)
  either close the gaps `docs/adapters.md` ("What the model leaves to you") and `docs/addons.md` (the geometry row)
  record, or are documented as experimental and outside the 1.0 promise. That choice is made in api-surface.md
  before the release.
- **PC-03. A throwing view handler is isolated.** `docs/adapters.md` says a handler that throws "propagates out of
  the model rather than being isolated per add-on". That breaks the architectural rule "a stage or plugin that
  throws loses its own effect and nothing else", so it is a defect, to be fixed on the `fix` track whatever PC-02
  decides.
- **PC-04. The adapters follow the grid.** `packages/mui` and `packages/vue` both declare
  `"@apsw/gridwright": "^0.25.0"`, which excludes 1.0.0. The release plan names their peer-range bumps and the
  releases that follow the grid, in the grid-first order of `.agents/skills/release/SKILL.md`. The adapters stay
  on their own 0.x versions.
- **PC-05. The accessibility audit is re-run on the candidate.** `docs/conformance.md` covers 0.16.0 and leaves
  seven criteria not yet evaluated (1.4.1, 2.2.2, 2.4.7, 2.5.2, 3.2.2, 3.3.1, 3.3.3), with no screen reader run.
  The point is not to change defaults (visual WCAG fixes stay in `wcag()`), but to rule out a finding that only a
  markup change can fix, which would force a major after 1.0.

## 4. Out of scope

- Moving `@apsw/gridwright-mui` or `@apsw/gridwright-vue` to 1.0.
- Any change to a default. 1.0.0 should contain nothing new; it is the promise, not a feature.

## 5. Open questions

- **Q-01.** Experimental (documented, still exported) or moved behind an `/unstable` entry for `./view` and
  `./conformance`? Moving is breaking, so it would have to ship in a 0.x minor before 1.0.
- **Q-02.** Is a 0.26 explicitly called "1.0 candidate" wanted, or is PC-01 measured on whatever minors happen?

## Artifacts not written

- `plan.md`: parked; written when the work resumes.
- `tasks.md`: parked; the preconditions in section 3 are the list until then.
- `data-model.md`: no data model changes.
- `research.md`: the evidence is the debate and the files it cites, recorded in review.md.
- `events.md`: no events change.
