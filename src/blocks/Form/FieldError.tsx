import { useTranslations } from 'next-intl'
import { useFormState } from 'react-hook-form'
import type { FormValues } from './types'

export function FieldError({ name }: { name: string }) {
  const t = useTranslations('form')
  const { errors } = useFormState<FormValues>({ name, exact: true })
  const error = errors[name]
  if (!error) return null

  return (
    <div role="alert" className="text-sm text-red-700 dark:text-red-300">
      {error.type === 'pattern' ? t('invalidEmail') : t('missing')}
    </div>
  )
}
