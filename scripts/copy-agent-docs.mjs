/**
 * Copies the documentation pages an agent in a consumer's application needs into `dist/docs`.
 *
 * `files` publishes only `dist` and four root files (the security audit holds it there), so the pages
 * travel inside `dist`. This list is the only place that says which ones; `npm run check:exports`
 * confirms the build wrote each.
 *
 *   node scripts/copy-agent-docs.mjs     run by tsup after every build
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const AGENT_PAGES = ['agent-playbook.md', 'react-playbook.md', 'api.md', 'data-sources.md', 'getting-started.md'];

export function copyAgentDocs(root = ROOT_DIR) {
    fs.mkdirSync(path.join(root, 'dist', 'docs'), { recursive: true });
    for (const page of AGENT_PAGES) fs.copyFileSync(path.join(root, 'docs', page), path.join(root, 'dist', 'docs', page));
    return AGENT_PAGES;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    copyAgentDocs();
}
