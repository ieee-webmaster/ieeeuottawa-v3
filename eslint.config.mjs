import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true }],
      '@typescript-eslint/no-empty-object-type': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          caughtErrors: 'all',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.mts'],
    ignores: ['src/payload-types.ts', 'src/migrations/**'],
    linterOptions: { noInlineConfig: true },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unsafe-type-assertion': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: false }],
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-spread': 'error',
      '@typescript-eslint/no-base-to-string': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/no-array-delete': 'error',
      '@typescript-eslint/no-for-in-array': 'error',
      'array-callback-return': 'error',
      'no-promise-executor-return': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/migrations/**', 'src/payload-types.ts'],
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/set-state-in-effect': 'error',
      '@typescript-eslint/strict-boolean-expressions': [
        'error',
        { allowNumber: false, allowNullableString: true, allowNullableBoolean: true },
      ],
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true, allowNever: true, allowAny: false, allowNullish: false },
      ],
      'react/no-unstable-nested-components': 'error',
      'react/jsx-key': ['error', { checkFragmentShorthand: true, checkKeyMustBeforeSpread: true }],
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'next/link',
              message:
                'Use Link from @/i18n/navigation for localized routes or <a> for external URLs.',
            },
            {
              name: 'next/navigation',
              importNames: ['useRouter', 'usePathname'],
              message: 'Import from @/i18n/navigation to preserve the active locale.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    // Reviewed external integrations: document events, theme, requests and timers.
    ignores: [
      'src/Header/Component.client.tsx',
      'src/Header/Nav/DropdownItem.tsx',
      'src/providers/Theme/index.tsx',
      'src/blocks/Form/Component.tsx',
      'src/hooks/useAdminData.ts',
      'src/hooks/useTimeout.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Identifier[name=/^use(Effect|LayoutEffect|InsertionEffect)$/]',
          message:
            'Derive values during render or handle the interaction directly. Review new external subscriptions and their cleanup before adding an exception.',
        },
      ],
    },
  },
  {
    files: ['src/components/SocialIcons.tsx'],
    rules: { '@next/next/no-img-element': 'off' },
  },
  {
    files: ['src/providers/Theme/InitTheme/index.tsx'],
    rules: { '@next/next/no-before-interactive-script-outside-document': 'off' },
  },
  {
    files: ['src/{blocks,heros,Header,Footer,components/CollectionArchive}/**/*.tsx'],
    ignores: ['src/blocks/Code/Component.tsx'],
    rules: { 'react/no-array-index-key': 'error' },
  },
  {
    files: ['src/migrations/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    ignores: ['.next/', 'vendor/'],
  },
]

export default eslintConfig
