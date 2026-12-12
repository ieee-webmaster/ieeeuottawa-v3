import { SelectInput } from '@payloadcms/ui'
import type { ComponentProps } from 'react'

type Props = Omit<ComponentProps<typeof SelectInput>, 'onChange'> & {
  retry?: () => void
  setValue: (value: string | null) => void
}

export function AdminSelect({ retry, setValue, ...props }: Props) {
  return (
    <>
      {retry && (
        <p role="alert">
          Could not load options.{' '}
          <button type="button" onClick={retry}>
            Retry
          </button>
        </p>
      )}
      <SelectInput
        {...props}
        onChange={(next) =>
          setValue(
            next != null && !Array.isArray(next) && typeof next.value === 'string'
              ? next.value
              : null,
          )
        }
      />
    </>
  )
}
