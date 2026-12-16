# Self-review: ship the agent pages in the package

## 1. Boundary and layering

No source under `src/` changes. The copy step is a dependency-free script run by `tsup`.

## 2. The local/remote seam

Not applicable.

## 3. Public surface and semver

No export changes; five files added inside `dist`. Minor. `package.json` version is not bumped: that is the release track and the maintainer's.

## 4. Accessibility and i18n

Not applicable.

## 5. Supply chain and packaging

No dependency added. `files` and the security audit's allowlist are unchanged; about 130 kB of Markdown
(before compression) travels inside `dist`. `src`, `tests`, `specs` and `.agents` remain out of it.

## 6. Honest output

The README names only pages the build writes, and `check:exports` fails if one is missing.

## 7. Verification

`npm run verify` exited 0 on 2026-12-16: sync and workflow checks clean, security audit with no findings on source, manifest and dist, 101 unit and React files (3,375 tests), 4 smoke files (43 tests), and the packaging audit listing all five `dist/docs` pages and ending "the published package resolves cleanly".

## Known gaps

- Links inside the pages that point to files outside `dist/docs` do not resolve in `node_modules`.
