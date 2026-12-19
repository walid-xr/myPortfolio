import js from '@eslint/js'
import react from 'eslint-plugin-react'
import globals from 'globals'
export default [
  { ignores: ['**/dist/**', '**/node_modules/**', '.research/**', '.impeccable/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,mjs}'],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.node, ...globals.browser },
    },
    plugins: { react },
    rules: { 'react/jsx-uses-vars': 'error', 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
]
