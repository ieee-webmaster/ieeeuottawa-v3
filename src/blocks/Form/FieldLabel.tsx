import { useTranslations } from 'next-intl'
import { Label } from '@/components/ui/label'
import type { FormField } from './types'

type Props = Pick<Exclude<FormField, { blockType: 'message' }>, 'name' | 'label' | 'required'>

export function FieldLabel({ name, label, required }: Props) {
  const t = useTranslations('form')
  return (
    <Label className="block leading-snug" htmlFor={name}>
      {label}
      {required && (
        <span className="required">
          * <span className="sr-only">({t('required')})</span>
        </span>
      )}
    </Label>
  )
}
