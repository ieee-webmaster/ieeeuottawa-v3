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

// This is a compile-time check, not a runtime test.
const items: string[] = []
expectTypeOf(items[0]).toEqualTypeOf<string | undefined>()
