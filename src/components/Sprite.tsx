/** ドット絵（16×16 などの色の配列）を SVG で描く。どの大きさでもくっきり */
export default function Sprite({ grid, size, className = '' }: { grid: (string | 0)[][]; size: number; className?: string }) {
  const w = grid[0]?.length ?? 0
  const h = grid.length
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={size} height={size} shapeRendering="crispEdges" aria-hidden className={className}>
      {grid.flatMap((row, y) => row.map((c, x) => (c ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={c} /> : null)))}
    </svg>
  )
}
