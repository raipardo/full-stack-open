import globals from 'globals'
import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'

export default [
  // the built frontend is not written by hand, so we don't check it
  { ignores: ['dist/**'] },
  // the rules that ESLint itself recommends, like no unused variables
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      // names that Node already knows, like process and console
      globals: { ...globals.node },
      ecmaVersion: 'latest'
    },
    plugins: { '@stylistic': stylistic },
    rules: {
      // how the code looks
      '@stylistic/indent': ['error', 2],
      '@stylistic/quotes': ['error', 'single'],
      '@stylistic/semi': ['error', 'never'],
      '@stylistic/no-trailing-spaces': 'error',
      // { a } and not {a}
      '@stylistic/list-style': [
        'error',
        { overrides: { '{}': { singleLine: { spacing: 'always' } } } }
      ],
      '@stylistic/arrow-spacing': ['error', { before: true, after: true }],
      // always === and never ==
      eqeqeq: 'error',
      // the server's log uses console.log, so it is allowed
      'no-console': 'off'
    }
  }
]
