import next from 'eslint-config-next/core-web-vitals';

/**
 * ESLint 9 flat config. `next/core-web-vitals` is the rule set the app is held to;
 * the ignores keep the Laravel scaffold, build output and browser artifacts out of the run.
 */
export default [
  ...next,
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'backend/**',
      'public/**',
      'test-results/**',
      'playwright-report/**',
      'next-env.d.ts',
    ],
  },
];
