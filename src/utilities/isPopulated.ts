// Payload relationships can be an ID, a populated document, or absent.
export function isPopulated<T extends object>(value: T | number | null | undefined): value is T {
  return value !== null && typeof value === 'object'
}
