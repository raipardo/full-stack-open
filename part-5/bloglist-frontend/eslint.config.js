import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  // the built page is not written by hand, so we don't check it
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module'
      }
    },
    settings: { react: { version: 'detect' } },
    plugins: {
      '@stylistic': stylistic,
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh
    },
    rules: {
      // the rules that ESLint and React recommend, like a key for every list item
      ...js.configs.recommended.rules,
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true }
      ],
      // React 19 ignores propTypes, so we don't have to write them
      'react/prop-types': 'off',

      // how the code looks, the same as in the phonebook backend of part 3
      '@stylistic/indent': ['error', 2],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/no-trailing-spaces': 'error',
      // { a } and not {a}
      '@stylistic/list-style': [
        'error',
        {
          overrides: {
            '{}': { singleLine: { spacing: 'always' } },
            // blogs.map(blog => and a new line after it is normal in React
            CallExpression: 'off'
          }
        }
      ],
      // (a) and not ( a )
      '@stylistic/space-in-parens': ['error', 'never'],
      '@stylistic/arrow-spacing': ['error', { before: true, after: true }],
      // always === and never ==
      eqeqeq: 'error'
    }
  },
  {
    // the tests use test and expect without an import
    files: ['**/*.test.{js,jsx}'],
    languageOptions: { globals: globals.vitest }
  }
]
