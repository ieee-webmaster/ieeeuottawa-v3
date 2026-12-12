// Unsaved CMS rows can lack IDs. Disambiguate repeated content within its own group.
export function keyedRows<T extends { id?: string | null }>(rows: readonly T[] | null | undefined) {
  const counts = new Map<string, number>()
  return (rows ?? []).map((row) => {
    if (row.id) return { row, key: 'id:' + row.id }
    const value = JSON.stringify(row)
    const count = counts.get(value) ?? 0
    counts.set(value, count + 1)
    return { row, key: `row:${count}:${value}` }
  })
}
