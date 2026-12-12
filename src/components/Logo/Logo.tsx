import { cn } from '@/utilities/ui'
import Image from 'next/image'

interface Props {
  className?: string
  tone?: 'adaptive' | 'light'
}

export function Logo({ className, tone = 'adaptive' }: Props) {
  const adaptive = tone === 'adaptive'
  const dimensions = { width: 1082, height: 405 }
  return (
    <div className={cn('relative w-[9.375rem] shrink-0', className)}>
      {adaptive && (
        <Image
          src="/ieeelogo_dark.svg"
          alt="IEEE Logo"
          {...dimensions}
          fetchPriority="high"
          className="block h-auto w-full dark:hidden"
        />
      )}
      <Image
        src="/ieeelogo_light.svg"
        alt="IEEE Logo"
        {...dimensions}
        loading="eager"
        className={cn('h-auto w-full', adaptive && 'hidden dark:block')}
      />
    </div>
  )
}
