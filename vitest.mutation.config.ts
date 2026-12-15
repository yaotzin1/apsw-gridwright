import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import base from './vitest.config';

// The suites Stryker re-runs for every mutant. The engine is covered by the unit suite alone; the
// React and Vue suites render whole components, which makes a run orders of magnitude slower and
// adds nothing for code that has no DOM. Written out rather than merged, so the include list
// replaces the base one instead of being added to it.
export default defineConfig({
    resolve: base.resolve,
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: [fileURLToPath(new URL('./tests/setup.ts', import.meta.url))],
        include: ['tests/unit/**/*.test.{ts,tsx}'],
    },
});
