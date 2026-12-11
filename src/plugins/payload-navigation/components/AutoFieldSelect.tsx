'use client'

import { useAdminData } from '@/hooks/useAdminData'
import { CheckboxInput, SelectInput, useConfig, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientComponent, UIFieldClientComponent } from 'payload'
import { collectionFieldsResponseSchema } from '../schemas'

const siblingPath = (path: string, name: string): string => {
  const parts = path.split('.')
  parts[parts.length - 1] = name
  return parts.join('.')
}

export const AutoFieldSelect: TextFieldClientComponent = (props) => {
  const { path, field } = props
  const { disabled, value, setValue } = useField<string | null>({ path })
  const readOnly = Boolean(props.readOnly || field.admin?.readOnly || disabled)
  const { config } = useConfig()
  const apiRoute = config.routes.api.replace(/\/$/, '')

  const collectionPath = siblingPath(path, 'collection')
  const collection = useFormFields(([fields]) => {
    const value = fields[collectionPath]?.value
    return typeof value === 'string' ? value : undefined
  })

  const { data, loading } = useAdminData(
    collection
      ? `${apiRoute}/payload-navigation/collection-fields?slug=${encodeURIComponent(collection)}`
      : null,
    collectionFieldsResponseSchema,
  )
  const options =
    data?.fields.map(({ name, label }) => ({
      label: label === name ? name : `${label} (${name})`,
      value: name,
    })) ?? []
  const invalid = data != null && !!value && !options.some((option) => option.value === value)

  return (
    <>
      {invalid && (
        <p role="alert">
          The saved field “{value}” is unavailable.
          {!readOnly && ' Choose another field or clear it.'}
        </p>
      )}
      <SelectInput
        name={field.name}
        path={path}
        label={field.label ?? 'Field'}
        required={field.required}
        localized={field.localized}
        description={field.admin?.description}
        options={options}
        value={value ?? ''}
        onChange={(next) =>
          setValue(
            next != null && !Array.isArray(next) && typeof next.value === 'string'
              ? next.value
              : null,
          )
        }
        readOnly={readOnly || !collection || loading}
      />
    </>
  )
}

export const AutoNewTabCheckbox: UIFieldClientComponent = ({ path, field, readOnly }) => {
  const newTabPath = siblingPath(path, 'link.newTab')
  const { disabled, value, setValue } = useField<boolean | null>({ path: newTabPath })

  return (
    <CheckboxInput
      checked={value === true}
      label="Open generated links in new tab"
      name={newTabPath}
      onToggle={(event) => setValue(event.target.checked)}
      readOnly={readOnly || field.admin?.readOnly || disabled}
    />
  )
}
