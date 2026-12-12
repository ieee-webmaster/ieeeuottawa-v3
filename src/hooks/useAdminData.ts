'use client'

import { useEffect, useState } from 'react'
import type { ZodType } from 'zod'

export function useAdminData<T>(url: string | null, schema: ZodType<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ url: string; data: T | null } | null>(null)

  // Forget the previous selection even if the editor switches back before the next fetch resolves.
  if (result && result.url !== url) setResult(null)

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    const { signal } = controller
    const load = async () => {
      const response = await fetch(url, { signal })
      if (!response.ok) throw new Error(`Request failed (${response.status})`)
      return schema.parse(await response.json())
    }

    load().then(
      (data) => {
        if (!signal.aborted) setResult({ url, data })
      },
      () => {
        if (!signal.aborted) setResult({ url, data: null })
      },
    )
    return () => controller.abort()
  }, [url, schema, attempt])

  return {
    data: result?.url === url ? result.data : null,
    retry:
      result?.url === url && result.data === null
        ? () => {
            setResult(null)
            setAttempt((n) => n + 1)
          }
        : undefined,
    loading: url !== null && result?.url !== url,
  }
}
