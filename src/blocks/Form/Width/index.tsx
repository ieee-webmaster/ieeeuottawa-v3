import * as React from 'react'

export const Width: React.FC<{
  children: React.ReactNode
  width?: number | string | null
}> = ({ children, width }) => {
  return (
    <div
      className="flex flex-col gap-2 break-words max-sm:!max-w-full"
      style={{ maxWidth: width != null ? `${width}%` : undefined }}
    >
      {children}
    </div>
  )
}
