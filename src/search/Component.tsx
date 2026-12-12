'use client'
import { navigationId } from '@/instrumentation-client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SearchIcon, XIcon } from 'lucide-react'
import React, { useState } from 'react'
import { useTimeout } from '@/hooks/useTimeout'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'

type Props = {
  initialValue?: string
}

export const Search: React.FC<Props> = ({ initialValue = '' }) => {
  const [draft, setDraft] = useState({
    route: initialValue,
    text: initialValue,
    pending: new Array<string>(),
  })
  if (draft.route !== initialValue) {
    // A response to our own navigation can arrive after the next keystroke.
    const match = draft.pending.lastIndexOf(initialValue)
    setDraft({
      route: initialValue,
      text: match < 0 ? initialValue : draft.text,
      pending: match < 0 ? [] : draft.pending.slice(match + 1),
    })
  }
  const value = draft.text
  const router = useRouter()
  const t = useTranslations('search')

  const { schedule, cancel } = useTimeout()

  function updateRoute(nextValue: string) {
    cancel()
    const query = nextValue.trim()
    const current = new URLSearchParams(window.location.search).get('q')?.trim() ?? ''
    if (query === current && (draft.pending.at(-1) ?? draft.route) === query) return
    setDraft((previous) => ({ ...previous, pending: [...previous.pending, query] }))
    router.replace(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`)
  }

  return (
    <form
      className="group flex min-h-14 items-center gap-4 border border-[hsl(var(--interactive)/0.3)] bg-[hsl(var(--interactive)/0.055)] px-4 transition-[border-color,box-shadow,background-color] focus-within:border-[hsl(var(--interactive))] focus-within:bg-[hsl(var(--interactive)/0.09)] focus-within:ring-1 focus-within:ring-[hsl(var(--interactive))] md:px-5"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        updateRoute(value)
      }}
    >
      <SearchIcon
        aria-hidden="true"
        className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-foreground md:h-6 md:w-6"
      />

      <div className="min-w-0 flex-1">
        <Label htmlFor="search" className="sr-only">
          {t('title')}
        </Label>
        <Input
          autoComplete="off"
          id="search"
          type="search"
          value={value}
          onChange={(event) => {
            const input = event.currentTarget
            const text = input.value
            const startedAt = navigationId
            setDraft({ ...draft, text })
            schedule(() => {
              if (navigationId === startedAt && input.isConnected && input.value === text)
                updateRoute(text)
            }, 200)
          }}
          placeholder={t('placeholder')}
          className="h-14 rounded-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 [&::-webkit-search-cancel-button]:appearance-none"
        />
      </div>

      {value ? (
        <button
          type="button"
          aria-label={t('clear')}
          onClick={() => {
            setDraft({ ...draft, text: '' })
            updateRoute('')
          }}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--interactive))]"
        >
          <XIcon aria-hidden="true" className="h-4 w-4" />
        </button>
      ) : null}

      <button type="submit" className="sr-only">
        {t('submit')}
      </button>
    </form>
  )
}
