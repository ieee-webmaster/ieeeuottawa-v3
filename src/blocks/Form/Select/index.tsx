import { getFieldValue, getOptions, type SelectField, type FormValues } from '../types'

import { FieldLabel } from '../FieldLabel'
import {
  Select as SelectComponent,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import React from 'react'
import { Controller } from 'react-hook-form'

import { FieldError } from '../FieldError'
import { Width } from '../Width'

export const Select: React.FC<SelectField> = (props) => {
  const { name, label, required, width } = props
  const options = getOptions(props)
  return (
    <Width width={width}>
      <FieldLabel name={name} label={label} required={required} />
      <Controller<FormValues>
        name={name}
        render={({ field: { onChange, value } }) => (
          <SelectComponent onValueChange={onChange} value={getFieldValue(props, value)}>
            <SelectTrigger className="w-full" id={name}>
              <SelectValue placeholder={label} />
            </SelectTrigger>
            <SelectContent>
              {options.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </SelectComponent>
        )}
        rules={{
          validate: (value) =>
            !required || getFieldValue(props, value) !== '' || 'This field is required',
        }}
      />
      <FieldError name={name} />
    </Width>
  )
}
