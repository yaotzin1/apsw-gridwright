// Types for the tests that import the docs copy step. It stays plain, dependency-free JavaScript so tsup can run it.

/** The pages under `docs/` that the build copies into `dist/docs`. */
export const AGENT_PAGES: readonly string[];

/** Copies the pages into `<root>/dist/docs` and returns their names. */
export function copyAgentDocs(root?: string): readonly string[];
