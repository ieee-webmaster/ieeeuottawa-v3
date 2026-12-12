import type { FormField, FormValues } from '../types'
import { Controller } from 'react-hook-form'
import { Checkbox as CheckboxUi } from '@/components/ui/checkbox'
import { FieldLabel } from '../FieldLabel'
import { FieldError } from '../FieldError'
import { Width } from '../Width'

export const Checkbox: React.FC<Extract<FormField, { blockType: 'checkbox' }>> = ({
  name,
  label,
  required,
  width,
}) => {
  return (
    <Width width={width}>
      <div className="flex items-center gap-2">
        <Controller<FormValues>
          name={name}
          rules={{ required: Boolean(required) }}
          render={({ field: { value, onChange, ...field } }) => (
            <CheckboxUi
              {...field}
              id={name}
              checked={value === true}
              onCheckedChange={(checked) => onChange(checked === true)}
            />
          )}
        />
        <FieldLabel name={name} label={label} required={required} />
      </div>
      <FieldError name={name} />
    </Width>
  )
}
