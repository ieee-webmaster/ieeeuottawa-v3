import type { FormField, FormValues } from '../types'
import { countryOptions } from '../Country/options'
import { stateOptions } from '../State/options'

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

export const Select: React.FC<Extract<FormField, { blockType: 'select' | 'country' | 'state' }>> = (
  props,
) => {
  const { name, label, required, width } = props
  const options =
    props.blockType === 'country'
      ? countryOptions
      : props.blockType === 'state'
        ? stateOptions
        : (props.options ?? [])
  return (
    <Width width={width}>
      <FieldLabel name={name} label={label} required={required} />
      <Controller<FormValues>
        name={name}
        render={({ field: { onChange, value } }) => {
          const controlledValue = options.find((option) => option.value === value)

          return (
            <SelectComponent onValueChange={onChange} value={controlledValue?.value ?? ''}>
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
          )
        }}
        rules={{ required: Boolean(required) }}
      />
      <FieldError name={name} />
    </Width>
  )
}
