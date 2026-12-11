import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

export const revalidateFooter: GlobalAfterChangeHook = ({ req: { payload, context } }) => {
  if (context.disableRevalidate !== true) {
    payload.logger.info(`Revalidating footer`)

    revalidateTag('global_footer', { expire: 0 })
  }
}
