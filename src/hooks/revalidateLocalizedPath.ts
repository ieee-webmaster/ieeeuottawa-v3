import { revalidatePath } from 'next/cache'
import { getPathname } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'

export function revalidateLocalizedPath(href: string) {
  for (const locale of routing.locales) {
    revalidatePath(getPathname({ href, locale }))
  }
}
