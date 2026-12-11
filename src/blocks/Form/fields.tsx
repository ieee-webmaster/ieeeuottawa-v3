import type { FormField } from './types'
import { Checkbox } from './Checkbox'
import { InputField } from './InputField'
import { Message } from './Message'
import { Select } from './Select'

export const RenderFormField = ({ field }: { field: FormField }) => {
  switch (field.blockType) {
    case 'checkbox':
      return <Checkbox {...field} />
    case 'message':
      return <Message {...field} />
    case 'country':
    case 'state':
    case 'select':
      return <Select {...field} />
    case 'text':
    case 'email':
    case 'number':
    case 'textarea':
      return <InputField {...field} />
    default: {
      const unsupported: never = field
      throw new Error(`Unsupported form field: ${unsupported}`)
    }
  }
}
