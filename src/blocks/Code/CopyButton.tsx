'use client'
import { Button } from '@/components/ui/button'
import { CopyIcon } from '@payloadcms/ui/icons/Copy'
import { useRef, useState } from 'react'
import { useTimeout } from '@/hooks/useTimeout'

export function CopyButton({ code }: { code: string }) {
  const [text, setText] = useState('Copy')

  const latest = useRef(0)
  const { schedule, cancel } = useTimeout()

  async function copy(button: HTMLButtonElement) {
    const attempt = ++latest.current
    cancel()
    let feedback
    try {
      await navigator.clipboard.writeText(code)
      feedback = 'Copied!'
    } catch {
      feedback = 'Copy failed'
    }
    if (!button.isConnected || attempt !== latest.current) return
    setText(feedback)
    schedule(() => setText('Copy'), 1000)
  }

  return (
    <div className="flex justify-end align-middle">
      <Button
        className="flex gap-1"
        variant="secondary"
        onClick={(event) => void copy(event.currentTarget)}
      >
        <p>{text}</p>
        <CopyIcon />
      </Button>
    </div>
  )
}
