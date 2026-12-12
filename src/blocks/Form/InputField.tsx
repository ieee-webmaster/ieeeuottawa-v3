import { z } from 'zod'
import { useFormContext } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FieldError } from './FieldError'
import { FieldLabel } from './FieldLabel'
import type { FormField, FormValues } from './types'
import { Width } from './Width'

type Props = Extract<FormField, { blockType: 'text' | 'email' | 'number' | 'textarea' }>

export function InputField({ blockType, name, label, required, width }: Props) {
  const { register } = useFormContext<FormValues>()
  const input = register(name, {
    required: Boolean(required),
    pattern: blockType === 'email' ? z.regexes.html5Email : undefined,
  })

  return (
    <Width width={width}>
      <FieldLabel name={name} label={label} required={required} />
      {blockType === 'textarea' ? (
        <Textarea className="text-base" id={name} rows={3} {...input} />
      ) : (
        <Input
          className="h-11 text-base"
          id={name}
          type={blockType === 'number' ? 'number' : 'text'}
          {...input}
        />
      )}
      <FieldError name={name} />
    </Width>
  )
}
