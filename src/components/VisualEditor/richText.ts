function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function emptyEditor(value: unknown) {
  if (value == null) return true
  if (!record(value) || !record(value.root) || !Array.isArray(value.root.children)) return false
  const nodes = children(value.root)
  const first = nodes[0]
  return (
    nodes.length === 0 ||
    (nodes.length === 1 &&
      record(first) &&
      first.type === 'paragraph' &&
      Array.isArray(first.children) &&
      first.children.length === 0)
  )
}

function children(node: unknown): unknown[] {
  return record(node) && Array.isArray(node.children) ? node.children : []
}

// The converter receives the original serialized node. Mapping by identity avoids matching
// repeated words, and keeps link destinations and marks separate from editable text.
export function textPaths(root: unknown) {
  const paths = new WeakMap<object, string>()
  function visit(node: unknown, path: number[]) {
    if (!record(node)) return
    if (node.type === 'text') paths.set(node, path.join('.'))
    else children(node).forEach((child, index) => visit(child, [...path, index]))
  }
  visit(root, [])
  return paths
}

export type Mark = { flag: number; start: number; end: number }

function formatRun(run: Record<string, unknown>, text: string, mark?: Mark) {
  if (!mark || mark.start >= mark.end || mark.end > text.length || mark.start < 0)
    return [{ ...run, text }]
  const format = typeof run.format === 'number' ? run.format : 0
  return [
    { ...run, text: text.slice(0, mark.start) },
    { ...run, text: text.slice(mark.start, mark.end), format: format ^ mark.flag },
    { ...run, text: text.slice(mark.end) },
  ].filter((part) => part.text.length > 0)
}

export function replaceRun(
  value: unknown,
  path: string,
  before: string,
  after: string,
  mark?: Mark,
) {
  if (!record(value) || !/^\d+(\.\d+)+$/.test(path)) return null
  const indexes = path.split('.').map(Number)
  function update(node: unknown, depth: number): Record<string, unknown> | null {
    const index = indexes[depth]
    if (!record(node) || index == null) return null
    const list = children(node).slice()
    const child = list[index]
    if (depth === indexes.length - 1) {
      if (!record(child) || child.type !== 'text' || child.text !== before) return null
      list.splice(index, 1, ...formatRun(child, after, mark))
    } else {
      const next = update(child, depth + 1)
      if (!next) return null
      list[index] = next
    }
    return { ...node, children: list }
  }
  const root = update(value.root, 0)
  return root ? { ...value, root } : null
}
