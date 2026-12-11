import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'

export default function NotFound() {
  const t = useTranslations('notFound')
  const events = useTranslations('events')

  return (
    <main className="flex min-h-[75svh] flex-1 flex-col items-center justify-center overflow-hidden px-5 py-16 text-center">
      <svg
        aria-hidden="true"
        className="mb-10 w-full max-w-md overflow-visible text-primary"
        fill="none"
        viewBox="0 0 448 160"
      >
        <g stroke="currentColor" strokeWidth="2" className="opacity-25">
          <path d="M-800 26H-96l46 46h64M-800 72h550l38 38H14M-800 150h696l18-18h48" />
          <path d="M1248 134H544l-46-46h-64M1248 88H698l-38-38H420M1248 10H552l-18 18h-48" />
          <circle cx="-32" cy="132" r="6" />
          <circle cx="480" cy="28" r="6" />
        </g>
        <g fill="currentColor">
          <path id="not-found-four" d="M0 0h34v88h42V0h34v88h18v32h-18v40H76v-40H22L0 98Z" />
          <path
            fillRule="evenodd"
            d="M188 0h72l28 28v104l-28 28h-72l-28-28V28Zm16 32-10 10v76l10 10h40l10-10V42l-10-10Z"
          />
          <use href="#not-found-four" x="320" />
        </g>
        <g
          stroke="currentColor"
          strokeWidth="5"
          className="text-[hsl(var(--brand-garnet))] dark:text-rose-400"
        >
          <path d="M194 80h10 M213 77l20-15 M244 80h10" />
          <circle cx="209" cy="80" r="5" />
          <circle cx="239" cy="80" r="5" />
        </g>
      </svg>
      <h1 className="page-title">
        <span className="sr-only">404 </span>
        {t('title')}
      </h1>
      <p className="page-intro mt-4">{t('description')}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonVariants()}>
          <ArrowLeft aria-hidden="true" size={16} />
          {t('action')}
        </Link>
        <Link href="/events" className={buttonVariants({ variant: 'outline' })}>
          {events('title')}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </main>
  )
}
