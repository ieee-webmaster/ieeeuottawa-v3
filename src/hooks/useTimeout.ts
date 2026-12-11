'use client'

import { useEffect, useRef } from 'react'

export function useTimeout() {
  const timer = useRef<number | undefined>(undefined)
  function cancel() {
    window.clearTimeout(timer.current)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function schedule(callback: () => void, delay: number) {
    cancel()
    timer.current = window.setTimeout(callback, delay)
  }
  return { schedule, cancel }
}
