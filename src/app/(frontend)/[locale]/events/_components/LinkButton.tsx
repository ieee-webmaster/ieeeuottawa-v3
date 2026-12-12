import { buttonVariants } from '@/components/ui/button'
import { ArrowUpRight } from 'lucide-react'

type Args = {
  href: string
  innerText: string
}

export const LinkButton = ({ href, innerText }: Args) => {
  return (
    <a href={href} rel="noopener noreferrer" target="_blank" className={buttonVariants()}>
      {innerText}
      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </a>
  )
}
