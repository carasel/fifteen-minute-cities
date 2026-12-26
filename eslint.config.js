import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

const forbid = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns: patterns.map(([group, message]) => ({ group, message })) }],
});

export default tseslint.config(
  { ignores: ['dist/', 'data/', '.cache/', '.agents/', '.claude/', 'node_modules/'] },
  ...tseslint.configs.recommended,
  {
    files: ['web/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      ...forbid([['**/builder/**'], 'The website must not depend on the builder. Share code through core/.']),
    },
  },
  {
    files: ['core/**/*.ts'],
    ignores: ['core/**/*.test.ts'],
    rules: forbid(
      [['**/builder/**', '**/web/**'], 'core/ must not depend on the builder or the website.'],
      [['node:*', 'fs', 'path', 'react', 'react-dom', 'maplibre-gl'], 'core/ must run anywhere, including in a browser.'],
    ),
  },
  {
    files: ['builder/**/*.ts'],
    rules: forbid([['**/web/**', 'react', 'react-dom', 'maplibre-gl'], 'The builder must not depend on the website.']),
  },
);
