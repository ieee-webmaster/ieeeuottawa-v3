import { keyedRows } from '@/utilities/keyedRows'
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
export function prepareFields(fields: Form['fields'], formID: string) {
  const defaultValues: FormValues = {}
  const inputs = keyedRows(fields).map(({ row: field, key }) => {
    const name =
      formID + '_field_' + encodeURIComponent(key).replaceAll('.', '%2E').replaceAll("'", '%27')
    if (field.blockType !== 'message') {
      defaultValues[name] =
        field.blockType === 'checkbox'
          ? (field.defaultValue ?? false)
          : 'defaultValue' in field
            ? (field.defaultValue ?? '')
            : ''
    }
    return { field, name }
  })
  return { inputs, defaultValues }
}
