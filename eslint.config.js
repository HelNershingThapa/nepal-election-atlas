//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['.output/**', 'eslint.config.js'] },
  ...tanstackConfig,
  reactHooks.configs.flat.recommended,
  {
    rules: {
      '@typescript-eslint/array-type': 'off',
    },
  },
]
