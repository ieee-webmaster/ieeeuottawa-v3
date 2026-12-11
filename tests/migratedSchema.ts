import { getPayload } from 'payload'
import config from '../src/payload.config'

// Query the migrated database with the real app config, without dev schema push.
const payload = await getPayload({ config })
try {
  for (const { slug } of payload.config.collections) {
    await payload.find({ collection: slug, depth: 0, limit: 1, overrideAccess: true })
  }
  for (const { slug } of payload.config.globals) {
    await payload.findGlobal({ slug, depth: 0, overrideAccess: true })
  }
} finally {
  await payload.destroy()
}
