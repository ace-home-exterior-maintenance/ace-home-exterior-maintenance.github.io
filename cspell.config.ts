import { defineConfig } from 'cspell';

export default defineConfig({
  // Ignore only installed dependencies and generated tool output.
  ignorePaths: [
    'node_modules',
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    '.lighthouseci',
    '.scratch',
    '.claude',
  ],
  words: [
    'acehomeexterior',
    'Alpharetta',
    'Barlow',
    'Gelasio',
    'interruptible',
    'zizmorcore',
    'autorun',
    'Catppuccin',
    'contentinfo',
    'daisyui',
    'fontsource',
    'frontmatter',
    'GHSA',
    'describedby',
    'labelledby',
    'lhci',
    'lighthouseci',
    'prefersdark',
    // Named in docs/specs as removed tooling.
    'Sveltia',
    'unreviewed',
    'vite',
    'WCAG',
    'Zizmor',
  ],
});
