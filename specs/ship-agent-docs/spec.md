# Specification: ship the agent pages in the package

> **Status**: Implemented
> **Stage entry**: 1
> **Semver impact**: minor (confirmed in api-surface.md)

---

## 1. The consumer problem

An agent working in an application that installed `@apsw/gridwright` cannot read the agent playbook or the
API reference: the tarball carries only `dist`, the README, the licence and the changelog, so the pages
exist only on GitHub. The agent either guesses from types or needs network access.

## 2. User stories

- **US-01.** As a developer whose coding agent writes grid code in my app, the agent can read the playbook,
  the React playbook, the API reference, the data-source guide and getting-started from `node_modules`.
- **US-02.** As the maintainer, a page that the README points at but the build forgot fails `check:exports`.

## 3. Acceptance criteria

- [x] AC-01 The build writes `dist/docs/{agent-playbook,react-playbook,api,data-sources,getting-started}.md`, copied from `docs/`.
- [x] AC-02 `files` and the security audit's allowlist of it are unchanged.
- [x] AC-03 `npm run check:exports` fails when any of the five is missing from `dist/docs`.
- [x] AC-04 `README.md` says where an agent finds them.
- [x] AC-05 `tests/unit/agent-docs-copy.test.ts` covers the list and the copy.

## 4. Non-goals

- A UTCP or MCP manual. A first draft shipped one (`dist/utcp.json`, plus a repository manual of CLI gates)
  and ran it in the reference UTCP client; the maintainer judged it not useful, since no mainstream coding
  agent loads it unprompted, and it was removed. The pages are the part with a reader.
- Widening `files` or the security audit's allowlist.
- Shipping every page. Only the five an application's agent needs.

## 5. Behaviour across the capability seam

Not applicable: nothing here touches the query, a data source or the pipeline.

## 6. Accessibility and interface copy

Not applicable: no rendered markup or visible string changes.

## 7. Delivery as a plugin

Neither an engine plugin nor an add-on: a build step and documentation.

## 8. Clarifications

- The pages sit under `dist/docs` because the security audit allows only `dist` and four root files in `files`, and there is no way around it.
- Relative links inside the pages (to sibling pages, `../README.md`, `../src`) may not resolve inside `node_modules`; the pages are meant to be read as text.

## Artifacts not written

- `plan.md`: one small change, no design beyond api-surface.md.
- `tasks.md`: no sequencing worth a file.
- `research.md`: nothing to research once the manuals were dropped.
- `data-model.md`: no state or type shapes.
- `events.md`: no events or pipeline stages.
