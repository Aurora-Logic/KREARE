import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'react-refresh/only-export-components': 'off',
      // The browser's own pickers ignore the theme and differ on every
      // platform, and a thick left edge was a look the owner asked to drop.
      // Both crept back in silently before, so the build refuses them.
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='type'][value.value=/^(time|date|datetime-local|month|week|color)$/]",
          message: 'Use DatePicker (src/ui/components/shared/date-picker), not a native picker.',
        },
        {
          selector: "JSXOpeningElement[name.name='select']",
          message: 'Use SearchableSelect or a ToggleGroup, not a native <select>.',
        },
        {
          selector: 'Literal[value=/(^|\\s)(border-l|border-s)-(\\[\\d|[2-8](\\s|$))/]',
          message: 'No accent bar on the left edge: use one even border or a tint.',
        },
        {
          selector: "CallExpression[callee.name=/^(confirm|alert|prompt)$/], CallExpression[callee.object.name='window'][callee.property.name=/^(confirm|alert|prompt)$/]",
          message: 'Ask with ConfirmDialog, tell with a toast: the browser\'s own boxes ignore the design.',
        },
      ],
    },
  },
])
