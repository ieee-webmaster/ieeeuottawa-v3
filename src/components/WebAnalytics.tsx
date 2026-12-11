'use client'

import { Analytics, type BeforeSend } from '@vercel/analytics/next'

const beforeSend: BeforeSend = (event) =>
  document.cookie.split('; ').includes('ieee-preview=1') ? null : event

export function WebAnalytics() {
  return <Analytics beforeSend={beforeSend} />
}
