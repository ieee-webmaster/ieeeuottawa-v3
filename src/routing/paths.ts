// Language-neutral paths for both Payload references and frontend links.
export const pagePath = (slug: string) => (slug === 'home' ? '/' : `/${encodeURIComponent(slug)}`)
export const eventPath = (slug: string) => `/events/${encodeURIComponent(slug)}`
export const postPath = (slug: string) => `/posts/${encodeURIComponent(slug)}`
export const documentsPath = (year: string) => `/documents/${encodeURIComponent(year)}`
export const committeePath = (year: string) => `/committee/${encodeURIComponent(year)}`
