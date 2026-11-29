import type { CourseId } from '@/data/course-sequences/courses'
import type { ResolvedEdge } from '@/data/course-sequences/types'

export interface NodeBox {
  readonly id: string
  readonly row: number
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
  readonly centerX: number
  readonly centerY: number
}

export interface Point2D {
  readonly x: number
  readonly y: number
}

export interface RoutedEdge {
  readonly edge: ResolvedEdge<CourseId>
  readonly points: readonly Point2D[]
  readonly path: string
}

interface Interval {
  start: number
  end: number
}

function round(n: number): number {
  return Math.round(n * 10) / 10
}

/**
 * Converts a polyline of orthogonal points into a clean SVG path
 * with subtle rounded quadratic corners (`Q`).
 */
export function buildRoundedOrthogonalPath(points: readonly Point2D[], maxRadius = 7): string {
  const first = points[0]
  if (!first) return ''
  if (points.length === 1) return `M ${round(first.x)} ${round(first.y)}`

  const clean: Point2D[] = [first]
  for (let i = 1; i < points.length; i++) {
    const pt = points[i]
    const prev = clean[clean.length - 1]
    if (pt && prev && (Math.abs(pt.x - prev.x) > 0.25 || Math.abs(pt.y - prev.y) > 0.25)) {
      clean.push(pt)
    }
  }

  const start = clean[0]
  const last = clean[clean.length - 1]
  if (!start || !last) return ''
  if (clean.length < 2) return `M ${round(start.x)} ${round(start.y)}`

  const parts: string[] = [`M ${round(start.x)} ${round(start.y)}`]

  for (let i = 1; i < clean.length - 1; i++) {
    const prev = clean[i - 1]
    const curr = clean[i]
    const next = clean[i + 1]
    if (!prev || !curr || !next) continue

    const dx1 = curr.x - prev.x
    const dy1 = curr.y - prev.y
    const len1 = Math.hypot(dx1, dy1)

    const dx2 = next.x - curr.x
    const dy2 = next.y - curr.y
    const len2 = Math.hypot(dx2, dy2)

    const r = Math.min(maxRadius, len1 / 2, len2 / 2)
    if (r < 0.5 || len1 === 0 || len2 === 0) {
      parts.push(`L ${round(curr.x)} ${round(curr.y)}`)
      continue
    }

    const beforeX = curr.x - (dx1 / len1) * r
    const beforeY = curr.y - (dy1 / len1) * r
    const afterX = curr.x + (dx2 / len2) * r
    const afterY = curr.y + (dy2 / len2) * r

    parts.push(`L ${round(beforeX)} ${round(beforeY)}`)
    parts.push(`Q ${round(curr.x)} ${round(curr.y)} ${round(afterX)} ${round(afterY)}`)
  }

  parts.push(`L ${round(last.x)} ${round(last.y)}`)
  return parts.join(' ')
}

/**
 * Computes free horizontal intervals across `[minBoundX, maxBoundX]` after
 * subtracting padded card intervals for all cards in the intermediate rows.
 */
function findFreeVerticalGutters(
  allBoxes: readonly NodeBox[],
  fromRow: number,
  toRow: number,
  minBoundX: number,
  maxBoundX: number,
  padding = 4,
): Interval[] {
  const blocked: Interval[] = []
  for (const box of allBoxes) {
    if (box.row > fromRow && box.row < toRow) {
      blocked.push({ start: box.left - padding, end: box.right + padding })
    }
  }

  if (blocked.length === 0) {
    return [{ start: minBoundX, end: maxBoundX }]
  }

  blocked.sort((a, b) => a.start - b.start)
  const firstBlocked = blocked[0]
  if (!firstBlocked) return [{ start: minBoundX, end: maxBoundX }]

  const merged: Interval[] = [{ ...firstBlocked }]
  for (let i = 1; i < blocked.length; i++) {
    const curr = blocked[i]
    const prev = merged[merged.length - 1]
    if (!curr || !prev) continue
    if (curr.start <= prev.end) {
      prev.end = Math.max(prev.end, curr.end)
    } else {
      merged.push({ ...curr })
    }
  }

  const free: Interval[] = []
  let cursor = minBoundX
  for (const b of merged) {
    if (b.start > cursor + 2) {
      free.push({ start: cursor, end: b.start })
    }
    cursor = Math.max(cursor, b.end)
  }
  if (maxBoundX > cursor + 2) {
    free.push({ start: cursor, end: maxBoundX })
  }

  return free
}

/**
 * Pure obstacle-free orthogonal bus router for top-to-bottom term graphs.
 */
export function computeRoutedEdges(
  edges: readonly ResolvedEdge<CourseId>[],
  courseBoxes: ReadonlyMap<string, NodeBox>,
  allObstacleBoxes: readonly NodeBox[],
): RoutedEdge[] {
  if (edges.length === 0 || allObstacleBoxes.length === 0) return []

  const rowBottom = new Map<number, number>()
  const rowTop = new Map<number, number>()
  let minCardLeft = Infinity
  let maxCardRight = -Infinity

  for (const box of allObstacleBoxes) {
    rowBottom.set(box.row, Math.max(rowBottom.get(box.row) ?? -Infinity, box.bottom))
    rowTop.set(box.row, Math.min(rowTop.get(box.row) ?? Infinity, box.top))
    if (box.left < minCardLeft) minCardLeft = box.left
    if (box.right > maxCardRight) maxCardRight = box.right
  }

  const outgoingByNode = new Map<string, ResolvedEdge<CourseId>[]>()
  const incomingByNode = new Map<string, ResolvedEdge<CourseId>[]>()

  for (const edge of edges) {
    const a = courseBoxes.get(edge.from)
    const b = courseBoxes.get(edge.to)
    if (!a || !b || b.row <= a.row) continue

    const outList = outgoingByNode.get(edge.from) ?? []
    outList.push(edge)
    outgoingByNode.set(edge.from, outList)

    const inList = incomingByNode.get(edge.to) ?? []
    inList.push(edge)
    incomingByNode.set(edge.to, inList)
  }

  const startPortX = new Map<string, number>()
  const endPortX = new Map<string, number>()

  for (const [nodeId, list] of outgoingByNode.entries()) {
    const box = courseBoxes.get(nodeId)
    if (!box) continue
    list.sort((e1, e2) => {
      const x1 = courseBoxes.get(e1.to)?.centerX ?? 0
      const x2 = courseBoxes.get(e2.to)?.centerX ?? 0
      return x1 - x2
    })
    const inset = Math.min(20, (box.right - box.left) * 0.2)
    const span = Math.max(0, box.right - box.left - inset * 2)
    list.forEach((edge, i) => {
      const t = list.length === 1 ? 0.5 : i / (list.length - 1)
      startPortX.set(edge.id, box.left + inset + span * t)
    })
  }

  for (const [nodeId, list] of incomingByNode.entries()) {
    const box = courseBoxes.get(nodeId)
    if (!box) continue
    list.sort((e1, e2) => {
      const x1 = courseBoxes.get(e1.from)?.centerX ?? 0
      const x2 = courseBoxes.get(e2.from)?.centerX ?? 0
      return x1 - x2
    })
    const inset = Math.min(20, (box.right - box.left) * 0.2)
    const span = Math.max(0, box.right - box.left - inset * 2)
    list.forEach((edge, i) => {
      const t = list.length === 1 ? 0.5 : i / (list.length - 1)
      endPortX.set(edge.id, box.left + inset + span * t)
    })
  }

  const rowBusCount = new Map<number, number>()
  const nextBusY = (upperRow: number): number => {
    const topEdge = (rowBottom.get(upperRow) ?? 0) + 9
    const bottomEdge = (rowTop.get(upperRow + 1) ?? topEdge + 26) - 9
    const usable = Math.max(6, bottomEdge - topEdge)
    const count = rowBusCount.get(upperRow) ?? 0
    rowBusCount.set(upperRow, count + 1)
    const lane = count % 5
    return topEdge + usable * ((lane + 1) / 6)
  }

  const gutterUsage = new Map<string, number>()
  const results: RoutedEdge[] = []

  for (const edge of edges) {
    const a = courseBoxes.get(edge.from)
    const b = courseBoxes.get(edge.to)
    if (!a || !b) continue

    const rowSpan = b.row - a.row

    if (rowSpan === 0) {
      const leftBox = a.left < b.left ? a : b
      const rightBox = a.left < b.left ? b : a
      const hasObstacleBetween = allObstacleBoxes.some(
        (box) =>
          box.row === a.row &&
          box.id !== a.id &&
          box.id !== b.id &&
          box.right > leftBox.right &&
          box.left < rightBox.left,
      )

      let points: Point2D[]
      if (!hasObstacleBetween) {
        const x1 = a.left < b.left ? a.right + 1 : a.left - 1
        const x2 = a.left < b.left ? b.left - 3 : b.right + 3
        points = [
          { x: x1, y: a.centerY },
          { x: x2, y: b.centerY },
        ]
      } else {
        // Non-adjacent same-row coreq: route above the row and offset ports away from centerX
        // so it never collides with vertical prerequisite arrowheads landing at centerX.
        const clearY = Math.min(a.top, b.top) - 11
        const startX = a.left < b.left ? a.right - 14 : a.left + 14
        const endX = a.left < b.left ? b.left + 14 : b.right - 14
        points = [
          { x: startX, y: a.top - 1 },
          { x: startX, y: clearY },
          { x: endX, y: clearY },
          { x: endX, y: b.top - 3 },
        ]
      }

      results.push({ edge, points, path: buildRoundedOrthogonalPath(points, 6) })
      continue
    }

    if (rowSpan > 0) {
      const x1 = startPortX.get(edge.id) ?? a.centerX
      const y1 = a.bottom + 1
      const x2 = endPortX.get(edge.id) ?? b.centerX
      const y2 = b.top - 3

      if (rowSpan === 1) {
        if (Math.abs(x1 - x2) <= 2) {
          const midX = (x1 + x2) / 2
          const points: Point2D[] = [
            { x: midX, y: y1 },
            { x: midX, y: y2 },
          ]
          results.push({ edge, points, path: buildRoundedOrthogonalPath(points, 0) })
        } else {
          const busY = nextBusY(a.row)
          const points: Point2D[] = [
            { x: x1, y: y1 },
            { x: x1, y: busY },
            { x: x2, y: busY },
            { x: x2, y: y2 },
          ]
          results.push({ edge, points, path: buildRoundedOrthogonalPath(points, 7) })
        }
        continue
      }

      const marginMin = minCardLeft - 18
      const marginMax = maxCardRight + 18
      const freeGutters = findFreeVerticalGutters(
        allObstacleBoxes,
        a.row,
        b.row,
        marginMin,
        marginMax,
        4,
      )

      const targetX = (x1 + x2) / 2
      let chosen: Interval = { start: marginMax - 6, end: marginMax }
      let bestDist = Infinity

      for (const interval of freeGutters) {
        const mid = (interval.start + interval.end) / 2
        const dist = Math.abs(mid - targetX)
        if (dist < bestDist) {
          bestDist = dist
          chosen = interval
        }
      }

      const key = `${Math.round(chosen.start)}:${Math.round(chosen.end)}`
      const usage = gutterUsage.get(key) ?? 0
      gutterUsage.set(key, usage + 1)

      const width = Math.max(0, chosen.end - chosen.start)
      const laneOffset = width > 6 ? ((usage % 3) - 1) * Math.min(3, width * 0.25) : 0
      const gutterX = (chosen.start + chosen.end) / 2 + laneOffset

      const busY1 = nextBusY(a.row)
      const busY2 = nextBusY(b.row - 1)

      const points: Point2D[] = [
        { x: x1, y: y1 },
        { x: x1, y: busY1 },
        { x: gutterX, y: busY1 },
        { x: gutterX, y: busY2 },
        { x: x2, y: busY2 },
        { x: x2, y: y2 },
      ]

      results.push({ edge, points, path: buildRoundedOrthogonalPath(points, 7) })
      continue
    }

    const fallbackPoints: Point2D[] = [
      { x: a.centerX, y: a.top - 1 },
      { x: b.centerX, y: b.bottom + 3 },
    ]
    results.push({
      edge,
      points: fallbackPoints,
      path: buildRoundedOrthogonalPath(fallbackPoints, 0),
    })
  }

  return results
}
