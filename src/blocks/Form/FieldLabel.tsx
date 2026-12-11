import { Label } from '@/components/ui/label'
import type { FormField } from './types'

type Props = Pick<Exclude<FormField, { blockType: 'message' }>, 'name' | 'label' | 'required'>

export function FieldLabel({ name, label, required }: Props) {
  return (
    <Label htmlFor={name}>
      {label}
      {required && (
        <span className="required">
          * <span className="sr-only">(required)</span>
        </span>
      )}
    </Label>
  )
}
