# API surface contract: ship the agent pages in the package

> Nothing locks this file; it holds because agents hold it. An implementation that finds this wrong
> stops and returns to planning; it does not edit this file.

## Semver classification

**minor.** Files are added to the tarball inside `dist`. No export, type, default or `files` entry changes.

## Exports added, changed or removed

None.

## Files added to `dist`

`dist/docs/agent-playbook.md`, `react-playbook.md`, `api.md`, `data-sources.md`, `getting-started.md`, copied from
`docs/` by `scripts/copy-agent-docs.mjs` after each `tsup` build. `AGENT_PAGES` in that script is the only list.
