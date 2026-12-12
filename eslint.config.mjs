import { resolve } from 'node:path'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

const navigationRestrictions = (importNames = ['useRouter', 'usePathname']) => [
  'error',
  {
    paths: [
      {
        name: 'next/link',
        message: 'Use Link from @/i18n/navigation for localized routes or <a> for external URLs.',
      },
      {
        name: 'next/navigation',
        importNames,
        message: 'Import from @/i18n/navigation to preserve the active locale.',
      },
    ],
  },
]

// One direct useEffect per reviewed external integration. Aliases would hide calls.
const integrations = [
  'src/Header/Component.client.tsx',
  'src/Header/Nav/DropdownItem.tsx',
  'src/providers/Theme/index.tsx',
  'src/blocks/Form/Component.tsx',
  'src/hooks/useAdminData.ts',
  'src/hooks/useTimeout.ts',
]
/** @type {import('eslint').Rule.RuleModule} */
const effects = {
  create(context) {
    let available = integrations.some(
      (file) => context.filename === resolve(import.meta.dirname, file),
    )
    return {
      /** @param {import('eslint').Rule.Node} node */
      'Identifier[name=/^use(Effect|LayoutEffect|InsertionEffect)$/], MemberExpression[computed=true] > Literal.property[value=/^use(Effect|LayoutEffect|InsertionEffect)$/]'(
        node,
      ) {
        if (node.type === 'Identifier' && node.name === 'useEffect') {
          if (node.parent.type === 'ImportSpecifier' && node.parent.local.name === 'useEffect')
            return
          if (available && node.parent.type === 'CallExpression' && node.parent.callee === node) {
            available = false
            return
          }
        }
        context.report({
          node,
          message:
            'Derive values during render or handle the interaction directly. Review new external subscriptions and their cleanup.',
        })
      },
    }
  },
}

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
    files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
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
    files: ['src/**/*.{ts,tsx,mts,cts}'],
    ignores: ['src/migrations/**', 'src/payload-types.ts'],
    plugins: { project: { rules: { effects } } },
    rules: {
      'project/effects': 'error',
      complexity: ['error', { max: 20, variant: 'modified' }],
      'max-depth': ['error', 3],
      'max-nested-callbacks': ['error', 3],
      'no-await-in-loop': 'error',
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
      'no-self-compare': 'error',
      'no-template-curly-in-string': 'error',
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-unnecessary-type-conversion': 'error',
      '@typescript-eslint/no-redundant-type-constituents': 'error',
      '@typescript-eslint/no-duplicate-type-constituents': 'error',
      '@typescript-eslint/no-unsafe-unary-minus': 'error',
      '@typescript-eslint/no-unsafe-enum-comparison': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/unbound-method': 'error',
      '@typescript-eslint/prefer-promise-reject-errors': 'error',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
      '@typescript-eslint/restrict-plus-operands': [
        'error',
        {
          allowAny: false,
          allowBoolean: false,
          allowNullish: false,
          allowNumberAndString: false,
          allowRegExp: false,
        },
      ],

      'no-restricted-syntax': [
        'error',
        {
          selector: 'LogicalExpression[right.name=/^(index|idx|i)$/][operator=/^(\\?\\?|\\|\\|)$/]',
          message: 'Use a stable row identity instead of falling back to its position.',
        },
      ],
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
      'no-restricted-imports': navigationRestrictions(),
    },
  },
  {
    files: ['src/**/*.{js,jsx,mjs,cjs}'],
    ignores: ['src/app/(payload)/admin/importMap.js'],
    linterOptions: { noInlineConfig: true },
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'Program', message: 'Use TypeScript so application checks apply.' },
      ],
    },
  },
  {
    // Only the language switcher navigates to a different locale with an already localized URL.
    files: ['src/components/LocaleSwitcher/index.tsx'],
    rules: { 'no-restricted-imports': navigationRestrictions(['usePathname']) },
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
    files: ['src/**/*.tsx'],
    // Prism emits static tokens without IDs or component state.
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
