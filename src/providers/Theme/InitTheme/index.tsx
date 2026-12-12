import Script from 'next/script'
import React from 'react'

import { darkModeQuery, themeLocalStorageKey } from '../shared'

export const InitTheme: React.FC = () => {
  return (
    <Script
      dangerouslySetInnerHTML={{
        __html: `
  (function () {
    var preference
    try { preference = window.localStorage.getItem('${themeLocalStorageKey}') } catch {}
    var themeToSet = preference === 'light' || preference === 'dark'
      ? preference
      : window.matchMedia('${darkModeQuery}').matches ? 'dark' : 'light'

    document.documentElement.setAttribute('data-theme', themeToSet)
  })();
  `,
      }}
      id="theme-script"
      strategy="beforeInteractive"
    />
  )
}
