'use client'
import { getClientSideURL } from '@/utilities/getURL'
import { RefreshRouteOnSave as PayloadLivePreview } from '@payloadcms/live-preview-react'
import { useRouter } from '@/i18n/navigation'
import React from 'react'

export const LivePreviewListener: React.FC = () => {
  const router = useRouter()
  const refresh = React.useCallback(() => router.refresh(), [router])
  return <PayloadLivePreview refresh={refresh} serverURL={getClientSideURL()} />
}
