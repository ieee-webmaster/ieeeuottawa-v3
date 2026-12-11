'use client'

import { Analytics, type BeforeSend } from '@vercel/analytics/next'

const beforeSend: BeforeSend = (event) => {
  const { origin, pathname } = new URL(event.url)
  return { ...event, url: origin + pathname }
}

export function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />
}
