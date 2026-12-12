// @vitest-environment node
import { ESLint } from 'eslint'
import { expect, expectTypeOf, it } from 'vitest'

// Run the real config against in-memory edits, including its file filters and overrides.
const eslint = new ESLint()
async function errors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath })
  if (!result) throw new Error(`Skipped ${filePath}`)
  return result.messages.filter((m) => m.severity === 2).map((m) => m.ruleId)
}

it('rejects unsafe edits even under an inline disable', async () => {
  const rules = await errors(
    'src/components/Logo/Logo.tsx',
    `
    /* eslint-disable */
    // @ts-ignore
    import {useEffect} from 'react'
    export function List({items}: {items: any[]}) {
      useEffect(() => {}, [])
      fetch('/')
      return items.map((item, index) => {
        const renderKey = item.id ?? index
        return <span key={index}><b key={renderKey}>{item.name as string}</b></span>
      })
    }
  `,
  )
  expect(rules).toEqual(
    expect.arrayContaining([
      'project/effects',
      'no-restricted-syntax',
      '@typescript-eslint/ban-ts-comment',
      'react/no-array-index-key',
      '@typescript-eslint/no-explicit-any',
      '@typescript-eslint/consistent-type-assertions',
      '@typescript-eslint/no-floating-promises',
    ]),
  )
}, 30000)

it('allows one direct effect in an integration and rejects aliases and extra calls', async () => {
  const path = 'src/hooks/useTimeout.ts'
  const effect = 'useEffect(() => {}, [])'
  const hook = (body: string) =>
    `import {useEffect} from 'react'; export function useTimer(){${body}}`
  expect(await errors(path, hook(effect))).toEqual([])
  expect(await errors(path, hook(`${effect}; ${effect}`))).toContain('project/effects')
  expect(await errors(path, hook('const run = useEffect; run(() => {}, [])'))).toContain(
    'project/effects',
  )
}, 30000)

it('keeps indexed access nullable under typecheck', () => {
  const items: string[] = []
  expectTypeOf(items[0]).toEqualTypeOf<string | undefined>()
})

it('rejects untyped application files but permits the generated Payload import map', async () => {
  expect(await errors('src/components/Widget.jsx', 'export const Widget = () => null')).toContain(
    'no-restricted-syntax',
  )
  expect(
    await errors('src/app/(payload)/admin/importMap.js', 'export const importMap = {}'),
  ).toEqual([])
})
