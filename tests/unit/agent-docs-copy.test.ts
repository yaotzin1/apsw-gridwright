import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { AGENT_PAGES, copyAgentDocs } from '../../scripts/copy-agent-docs.mjs';

const ROOT = path.resolve(__dirname, '../..');
const sandboxes: string[] = [];

afterEach(() => {
    for (const dir of sandboxes.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('the agent documentation copy step', () => {
    it('names only pages that exist under docs/', () => {
        for (const page of AGENT_PAGES) expect(fs.existsSync(path.join(ROOT, 'docs', page)), page).toBe(true);
    });

    it('copies exactly those pages into dist/docs', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-docs-'));
        sandboxes.push(dir);
        fs.mkdirSync(path.join(dir, 'docs'));
        for (const page of AGENT_PAGES) fs.copyFileSync(path.join(ROOT, 'docs', page), path.join(dir, 'docs', page));
        copyAgentDocs(dir);
        expect(fs.readdirSync(path.join(dir, 'dist', 'docs')).sort()).toEqual([...AGENT_PAGES].sort());
    });
});
