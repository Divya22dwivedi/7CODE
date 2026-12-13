const js = require('@eslint/js')
const globals = require('globals')
const { defineConfig } = require('eslint/config')

module.exports = defineConfig([
  {
    files: ['**/*.js'],

    extends: [js.configs.recommended],

    languageOptions: {
      ecmaVersion: 'latest',

      sourceType: 'commonjs',

      globals: globals.node,
    },

    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
    },
  },
])