import type { PayloadRequest } from 'payload'

import { resolveLocale } from '@/i18n/routing'
import { resolveContentPathFromDoc } from '@/routing/resolveContentPath'
import { publicPath } from '@/utilities/routes'

type Props = {
  collection: string
  doc: unknown
  req: Pick<PayloadRequest, 'locale'>
}

export const generatePreviewPath = ({ collection, doc, req }: Props) => {
  const locale = resolveLocale(req.locale)
  const path = resolveContentPathFromDoc(collection, doc)
  if (!path) {
    return null
  }

  const encodedParams = new URLSearchParams({
    collection,
    path: publicPath(path, locale),
    previewSecret: process.env.PREVIEW_SECRET || '',
  })

  const url = `/next/preview?${encodedParams.toString()}`

  return url
}
