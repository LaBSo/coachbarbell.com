import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  { files: ['docs/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['test/**/*.js', 'scripts/**/*.js'], languageOptions: { globals: globals.node } },
];
