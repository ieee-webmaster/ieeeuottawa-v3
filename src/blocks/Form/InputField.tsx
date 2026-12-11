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
    pattern:
      blockType === 'email'
        ? { value: z.regexes.html5Email, message: 'Enter a valid email address' }
        : undefined,
  })

  return (
    <Width width={width}>
      <FieldLabel name={name} label={label} required={required} />
      {blockType === 'textarea' ? (
        <Textarea id={name} rows={3} {...input} />
      ) : (
        <Input id={name} type={blockType === 'number' ? 'number' : 'text'} {...input} />
      )}
      <FieldError name={name} />
    </Width>
  )
}
