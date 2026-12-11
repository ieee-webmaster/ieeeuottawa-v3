import { cookies, draftMode } from 'next/headers'

export async function setDraftMode(enabled: boolean) {
  const draft = await draftMode()
  const jar = await cookies()

  // Next's draft cookie is HttpOnly. Open public tabs need a non-secret signal
  // to pause analytics when a different tab enters preview.
  if (enabled) {
    draft.enable()
    jar.set('ieee-preview', '1', { path: '/', secure: process.env.NODE_ENV === 'production' })
  } else {
    draft.disable()
    jar.delete('ieee-preview')
  }
}
