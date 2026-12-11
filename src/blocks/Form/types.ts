import { countryOptions } from './Country/options'
import { stateOptions } from './State/options'
import type { Form } from '@/payload-types'

export type FormField = NonNullable<Form['fields']>[number]
export type FormValues = Record<string, string | number | boolean>

export type SelectField = Extract<FormField, { blockType: 'country' | 'state' | 'select' }>
export function getOptions(field: SelectField) {
  if (field.blockType === 'country') return countryOptions
  if (field.blockType === 'state') return stateOptions
  return field.options ?? []
}

export function getFieldValue(field: FormField, value: FormValues[string] | undefined): string {
  if (
    field.blockType === 'select' ||
    field.blockType === 'country' ||
    field.blockType === 'state'
  ) {
    return getOptions(field).find((option) => option.value === value)?.value ?? ''
  }
  return String(value ?? '')
}

// CMS names are literal labels; RHF interprets dots and brackets as object paths.
export const getFormFieldName = (formID: string, field: FormField, index: number): string =>
  `${formID}_field_${field.id ? 'id_' + encodeURIComponent(field.id).replaceAll('.', '%2E') : index}`

export const getFormDefaultValues = (fields: Form['fields'], formID: string): FormValues => {
  const values: FormValues = {}
  for (const [index, field] of (fields ?? []).entries()) {
    if (field.blockType === 'message') continue
    values[getFormFieldName(formID, field, index)] =
      field.blockType === 'checkbox'
        ? (field.defaultValue ?? false)
        : 'defaultValue' in field
          ? (field.defaultValue ?? '')
          : ''
  }
  return values
}
