'use client'

import { Analytics, type BeforeSend } from '@vercel/analytics/next'

let firstView = true

const beforeSend: BeforeSend = (event) => {
  // Vercel adds document.referrer separately to the first view, outside this hook.
  const skipReferrer = firstView && document.referrer.includes('?')
  firstView = false
  if (skipReferrer || document.cookie.split('; ').includes('ieee-preview=1')) return null

  const { origin, pathname } = new URL(event.url)
  return { ...event, url: origin + pathname }
}

export function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />
}
