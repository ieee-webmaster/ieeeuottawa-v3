import { expect, it } from 'vitest'
import manifest from '../../package.json'

it('keeps Payload plugins on the same version as core', () => {
  for (const [name, version] of Object.entries(manifest.dependencies)) {
    if (name.startsWith('@payloadcms/')) expect(version, name).toBe(manifest.dependencies.payload)
  }
})
