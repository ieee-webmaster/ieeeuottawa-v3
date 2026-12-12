import { ScheduleBlock } from '@/blocks/Schedule/Component'
import { MosaicBlock } from '@/blocks/Mosaic/Component'
import { EventsFeedBlock } from '@/blocks/EventsFeed/Component'
import { TestimonialsBlock } from '@/blocks/Testimonials/Component'
import { TimelineBlock } from '@/blocks/Timeline/Component'
import { StatisticsBlock } from '@/blocks/Statistics/Component'
import { keyedRows } from '@/utilities/keyedRows'

import type { Page } from '@/payload-types'

import { AccordionBlockComponent } from '@/blocks/Accordion/Component'
import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CardGridBlock } from '@/blocks/CardGrid/Component'
import { CommitteeTeamMembersBlock } from '@/blocks/CommitteeTeamMembers/Component'
import { CTABandBlock } from '@/blocks/CTABand/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { GalleryBlockComponent } from '@/blocks/Gallery/Component'
import { LogoGridBlock } from '@/blocks/LogoGrid/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { QuickLinksBlock } from '@/blocks/QuickLinks/Component'
import { SplitSectionBlock } from '@/blocks/SplitSection/Component'

const renderBlock = (block: Page['layout'][number]) => {
  switch (block.blockType) {
    case 'accordion':
      return <AccordionBlockComponent {...block} />
    case 'archive':
      return <ArchiveBlock {...block} />
    case 'banner':
      return <BannerBlock className="container" {...block} />
    case 'cardGrid':
      return <CardGridBlock {...block} />
    case 'committeeTeamMembers':
      return <CommitteeTeamMembersBlock {...block} />
    case 'ctaBand':
      return <CTABandBlock {...block} />
    case 'content':
      return <ContentBlock {...block} />
    case 'cta':
      return (
        <div className="container">
          <CallToActionBlock {...block} />
        </div>
      )
    case 'formBlock':
      return <FormBlock {...block} />
    case 'gallery':
      return <GalleryBlockComponent {...block} />
    case 'logoGrid':
      return <LogoGridBlock {...block} />
    case 'mediaBlock':
      return <MediaBlock {...block} />
    case 'quickLinks':
      return <QuickLinksBlock {...block} />
    case 'splitSection':
      return <SplitSectionBlock {...block} />
    case 'mosaic':
      return <MosaicBlock {...block} />
    case 'statistics':
      return <StatisticsBlock {...block} />
    case 'schedule':
      return <ScheduleBlock {...block} />
    case 'timeline':
      return <TimelineBlock {...block} />
    case 'testimonials':
      return <TestimonialsBlock {...block} />
    case 'eventsFeed':
      return <EventsFeedBlock {...block} />
    default: {
      const unsupported: never = block
      throw new Error(`Unsupported block: ${unsupported}`)
    }
  }
}

const blocksNeedingOuterSpacing = new Set(['cta', 'formBlock', 'mediaBlock'])

export const RenderBlocks = ({ blocks }: { blocks: Page['layout'] }) => (
  <>
    {keyedRows(blocks).map(({ row: block, key }) => {
      const content = renderBlock(block)
      return (
        <div
          key={key}
          data-section-id={block.id}
          data-section-type={block.blockType}
          data-width={'sectionWidth' in block ? block.sectionWidth : undefined}
          data-spacing={'spacing' in block ? block.spacing : undefined}
          data-texture={'texture' in block ? block.texture : undefined}
          className={blocksNeedingOuterSpacing.has(block.blockType) ? 'my-12 md:my-16' : undefined}
        >
          {content}
        </div>
      )
    })}
  </>
)
