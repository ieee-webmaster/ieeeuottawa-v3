import RichText from '@/components/RichText'
import React from 'react'

import type { FormField } from '../types'

export const Message: React.FC<Extract<FormField, { blockType: 'message' }>> = ({ message }) => {
  return message ? <RichText data={message} enableGutter={false} /> : null
}
