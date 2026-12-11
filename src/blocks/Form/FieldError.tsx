import { useFormState } from 'react-hook-form'
import type { FormValues } from './types'

export function FieldError({ name }: { name: string }) {
  const { errors } = useFormState<FormValues>({ name, exact: true })
  const error = errors[name]
  if (!error) return null

  return (
    <div role="alert" className="mt-2 text-red-500 text-sm">
      {error.message || 'This field is required'}
    </div>
  )
}
