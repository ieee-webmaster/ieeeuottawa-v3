import { keyedRows } from '@/utilities/keyedRows'
import { isPopulated } from '@/utilities/isPopulated'
import React, { type CSSProperties } from 'react'
import { ArrowRight } from 'lucide-react'

import type { Page } from '@/payload-types'
import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { SectionShell } from '@/blocks/_shared'
import { cn } from '@/utilities/ui'
import { CircuitAccent } from './CircuitAccent'
import styles from './index.module.css'

type ImageFramingStyle = CSSProperties &
  Record<`--hero-${'desktop' | 'mobile'}-${'x' | 'y' | 'zoom'}`, string | number>

type HighImpactHeroProps = Page['hero'] & {
  imageLayout?: 'offset' | 'background'
}

function imageFraming(position: HighImpactHeroProps['imagePosition']): ImageFramingStyle {
  const desktop = position?.desktop
  const mobile = position?.mobile
  return {
    '--hero-desktop-x': `${desktop?.x ?? 50}%`,
    '--hero-desktop-y': `${desktop?.y ?? 50}%`,
    '--hero-desktop-zoom': (desktop?.zoom ?? 100) / 100,
    '--hero-mobile-x': `${mobile?.x ?? 50}%`,
    '--hero-mobile-y': `${mobile?.y ?? 50}%`,
    '--hero-mobile-zoom': (mobile?.zoom ?? 100) / 100,
  }
}

export const HighImpactHero: React.FC<HighImpactHeroProps> = ({
  links,
  media,
  richText,
  imagePosition,
  showCircuits,
  imageLayout = 'offset',
}) => {
  const image = isPopulated(media) ? media : null
  return (
    <SectionShell
      theme="dark"
      padding=""
      bare
      className={cn(
        styles.hero,
        image && 'hero-header-overlay',
        image && styles.withMedia,
        imageLayout === 'background' && styles.backgroundImage,
      )}
    >
      {image && (
        <div className={styles.media} style={imageFraming(imagePosition)}>
          <Media
            className={styles.image}
            imgClassName={styles.imageElement}
            pictureClassName={styles.picture}
            videoClassName={styles.imageElement}
            priority
            editPath="media"
            resource={image}
            sizes={
              imageLayout === 'background'
                ? '100vw'
                : '(min-width: 1024px) and (min-aspect-ratio: 4/3) 75vw, (min-width: 540px) and (orientation: landscape) and (max-height: 600px) 75vw, 100vw'
            }
          />
        </div>
      )}
      {showCircuits !== false && (
        <>
          <CircuitAccent className={cn(styles.circuit, styles.circuitTop)} />
          <CircuitAccent className={cn(styles.circuit, styles.circuitBottom)} />
        </>
      )}
      <div className={cn('container', styles.content)}>
        {richText && (
          <RichText
            className={styles.copy}
            editPath="richText"
            data={richText}
            enableGutter={false}
          />
        )}
        {links && links.length > 0 && (
          <ul className={styles.actions}>
            {keyedRows(links).map(({ row: { link, id }, key }, index) => (
              <li key={key}>
                <CMSLink
                  editLabel={{ path: `links.${index}.link.label`, rowID: id }}
                  {...link}
                  size="lg"
                  className={cn(
                    styles.action,
                    link.appearance === 'default' && styles.primary,
                    link.appearance === 'outline' && styles.outline,
                  )}
                >
                  {index === 0 && link.appearance === 'default' && (
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  )}
                </CMSLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionShell>
  )
}
