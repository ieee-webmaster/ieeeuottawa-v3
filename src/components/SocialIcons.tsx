import type { SocialLink } from '@/payload-types'

import { cn } from '@/utilities/ui'

export const resolveSocialLinks = (links: (number | SocialLink)[] | null | undefined) =>
  (links ?? []).flatMap((entry) => {
    if (!entry || typeof entry === 'number') return []
    const { id, label, url, lightIcon, darkIcon } = entry
    const lightIconUrl = typeof lightIcon === 'object' && lightIcon?.url
    const darkIconUrl = typeof darkIcon === 'object' && darkIcon?.url
    if (!lightIconUrl || !darkIconUrl) return []

    return [{ id, label, url, lightIconUrl, darkIconUrl }]
  })

interface Props {
  links: ReturnType<typeof resolveSocialLinks>
  className?: string
  iconClassName?: string
  linkClassName?: string
  showLabels?: boolean
  invert?: boolean
  tone?: 'adaptive' | 'dark' | 'light'
}

export const SocialIcons: React.FC<Props> = ({
  links,
  className,
  iconClassName,
  linkClassName,
  showLabels = false,
  invert = false,
  tone = 'adaptive',
}) => {
  if (!links.length) return null

  return (
    <ul className={cn('flex items-center gap-3', className)}>
      {links.map(({ id, label, url, lightIconUrl, darkIconUrl }) => (
        <li key={id}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={cn(
              'inline-flex items-center justify-center text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              showLabels ? 'gap-2 rounded-full px-3 py-2' : 'rounded-full p-2',
              linkClassName,
            )}
          >
            {tone !== 'light' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lightIconUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={cn(
                  'h-5 w-5 object-contain',
                  tone === 'dark' ? 'block' : invert ? 'hidden dark:block' : 'block dark:hidden',
                  iconClassName,
                )}
              />
            )}
            {tone !== 'dark' && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={darkIconUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={cn(
                  'h-5 w-5 object-contain',
                  tone === 'light' ? 'block' : invert ? 'block dark:hidden' : 'hidden dark:block',
                  iconClassName,
                )}
              />
            )}
            {showLabels && <span className="whitespace-nowrap text-sm font-medium">{label}</span>}
          </a>
        </li>
      ))}
    </ul>
  )
}
