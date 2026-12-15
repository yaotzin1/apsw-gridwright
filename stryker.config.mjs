// Mutation testing for the headless engine. It changes the code a little at a time and asks whether
// any test notices; a mutant that survives is behaviour no test pins down.
//
// Scope is the pipeline and the data sources: the logic every grid runs, and the part an agent is
// most likely to rewrite plausibly and wrongly. The React and Vue adapters are not mutated here;
// their suites render whole components, which makes a run orders of magnitude slower.
//
//   npm run test:mutation                       the engine, incrementally
//   npm run test:mutation -- --mutate src/core/query.ts   one file, for a quick look
//
// `.stryker-tmp/` and `reports/` are git-ignored. `reports/stryker-incremental.json` is what makes
// a second run fast: only mutants in changed code are run again.

/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
    testRunner: 'vitest',
    vitest: { configFile: 'vitest.mutation.config.ts' },
    plugins: ['@stryker-mutator/vitest-runner'],
    mutate: [
        'src/core/{columns,emitter,errors,pipeline,query,values,virtual,virtual-columns}.ts',
        'src/data/{capabilities,local,remote,rest,windowed}.ts',
    ],
    // The unit suite only (vitest.config.ts); the React suites render components and are slow.
    // Vitest's own coverage analysis then picks, per mutant, the tests that reach it.
    coverageAnalysis: 'perTest',
    ignoreStatic: true,
    incremental: true,
    incrementalFile: 'reports/stryker-incremental.json',
    // The sandbox is a copy of the project: leave out build output, reports and agent worktrees.
    ignorePatterns: ['.claude', '.indaba', '.indaba-decisions', 'coverage', 'demo-dist', 'dist', 'packages/*/dist', 'reports', 'site'],
    tempDirName: '.stryker-tmp',
    reporters: ['clear-text', 'progress', 'html', 'json'],
    htmlReporter: { fileName: 'reports/mutation/index.html' },
    jsonReporter: { fileName: 'reports/mutation/mutation.json' },
    thresholds: { high: 80, low: 60, break: null },
    timeoutMS: 10000,
    timeoutFactor: 2,
    concurrency: 4,
};
