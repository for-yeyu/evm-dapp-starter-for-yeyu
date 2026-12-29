import { defineConfig } from 'vite-plus'

const webBoundaries = [
  {
    regex:
      '^@repo/(config/(api|web)/server$|api(/|$))|(^|/)(apps/api|api/src|packages/config/src)/',
    message: 'Use the public Web configuration and access the API over HTTP.',
  },
]

const restrictLayers = (layers: string) => ({
  regex: `^(@/|([.]{1,2}/)+(src/)?)(${layers})/`,
  message: 'Follow the Web dependency direction: app -> widgets -> domains -> shared.',
})

const domainBoundaries = [...webBoundaries, restrictLayers('app|widgets')]
const componentBoundaries = [
  ...domainBoundaries,
  {
    regex:
      '^(ky|wagmi|@wagmi/core|viem/actions)(/|$)|(^|/)(api/|lib/(http/ky|web3/wagmi)([.]ts)?$)',
    message: 'Access HTTP and wallet actions through focused domain hooks.',
  },
  {
    regex: '^viem$',
    importNamePattern:
      '^(create.*Client|readContract|simulateContract|writeContract|send.*|sign.*)$',
    message: 'Keep viem actions in domain hooks.',
  },
]

export default defineConfig({
  fmt: {
    singleQuote: true,
    semi: false,
    ignorePatterns: ['**/.next/**', '**/coverage/**', '**/public/**'],
  },
  staged: {
    '*': 'vp check --fix',
  },
  lint: {
    ignorePatterns: ['**/.next/**', '**/coverage/**', '**/public/**'],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'vite-plus/vitest-matcher-types': 'error',
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Read process.env only in packages/config/src/env.ts and import typed config modules instead.',
        },
      ],
    },
    overrides: [
      {
        files: ['apps/web/src/app/**'],
        rules: {
          'no-restricted-imports': ['error', { patterns: webBoundaries }],
        },
      },
      {
        files: ['apps/web/src/widgets/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            { patterns: [...webBoundaries, restrictLayers('app')] },
          ],
        },
      },
      {
        files: ['apps/web/src/domains/**'],
        rules: {
          'no-restricted-imports': ['error', { patterns: domainBoundaries }],
        },
      },
      {
        files: ['apps/web/src/domains/*/components/**'],
        rules: {
          'no-restricted-imports': ['error', { patterns: componentBoundaries }],
          'no-restricted-globals': ['error', { globals: ['fetch'], checkGlobalObject: true }],
        },
      },
      {
        files: ['apps/web/src/shared/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            { patterns: [...webBoundaries, restrictLayers('app|widgets|domains')] },
          ],
        },
      },
      {
        files: ['apps/api/src/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: [
                {
                  regex:
                    '^@repo/(config/web/|web(/|$))|(^|/)(apps/web|web/src|packages/config/src/web)/',
                  message: 'Keep the API independent of the Web application and its configuration.',
                },
              ],
            },
          ],
        },
      },
      {
        files: ['packages/config/src/env.ts'],
        rules: {
          'no-restricted-properties': 'off',
        },
      },
    ],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    projects: ['apps/*', 'packages/*'],
  },
})
