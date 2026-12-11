'use client'
import { Button } from '@/components/ui/button'
import { CopyIcon } from '@payloadcms/ui/icons/Copy'
import { useEffect, useState } from 'react'

export function CopyButton({ code }: { code: string }) {
  const [text, setText] = useState('Copy')

  useEffect(() => {
    if (text === 'Copy') return
    const timer = setTimeout(() => setText('Copy'), 1000)
    return () => clearTimeout(timer)
  }, [text])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setText('Copied!')
    } catch {
      setText('Copy failed')
    }
  }

  return (
    <div className="flex justify-end align-middle">
      <Button className="flex gap-1" variant="secondary" onClick={() => void copy()}>
        <p>{text}</p>
        <CopyIcon />
      </Button>
    </div>
  )
}
