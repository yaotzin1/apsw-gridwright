# API surface contract: release 1.0.0

> Nothing locks this file; it holds because agents hold it. Parked 2026-12-03: this records what 1.0 would
> commit to and what is still undecided. It is completed before the release, not now.

## Semver classification

**major (1.0.0).** No export, type or default changes in the release itself. What changes is the promise: from
1.0.0, a change that breaks a consumer's build or rendered grid needs 2.0.0, where under 0.x a minor could carry it.

## What 1.0 would commit to

The export map of `package.json` at 0.25.1:

| Entry | Committed by 1.0 | Note |
| :--- | :--- | :--- |
| `.` | Yes | The engine, data sources, plugins, errors |
| `./react` | Yes | `Gridwright`, `useGridwright`, the add-on contract, every add-on and its options |
| `./locales` | Yes | |
| `./styles.css` | Yes | Class names and custom properties are surface |
| `./package.json` | Yes | |
| `./view` | **Undecided** (spec PC-02, Q-01) | Since 0.24.0; gaps recorded in `docs/adapters.md` |
| `./conformance` | **Undecided** (spec PC-02, Q-01) | Since 0.24.0 |

Peer dependencies are unchanged: `react` and `react-dom` `^18.0.0 || ^19.0.0`.

## Exports added, changed or removed

None in 1.0.0. There are no `@deprecated` exports under `src/` to remove first (searched 2026-12-03).

## Dependent packages

`@apsw/gridwright-mui` and `@apsw/gridwright-vue` raise their peer range on the grid to `^1.0.0` and are
released after it, staying on 0.x (spec PC-04).
