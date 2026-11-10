export type BallColor =
  | 'cue'
  | 'red'
  | 'yellow'
  | 'green'
  | 'brown'
  | 'blue'
  | 'pink'
  | 'black'

export type Ball = {
  id: string
  color: BallColor
  x: number
  y: number
  vx: number
  vy: number
  pocketed: boolean
  points: number
}

export type SnookerState = {
  balls: Ball[]
  score: [number, number]
  current: 0 | 1
  ballOn: 'red' | BallColor
  redsRemaining: number
  log: string[]
}

const POINTS: Record<BallColor, number> = {
  cue: 0,
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
}

const TABLE_W = 356
const TABLE_H = 177
const POCKETS: [number, number][] = [
  [0, 0],
  [TABLE_W / 2, 0],
  [TABLE_W, 0],
  [0, TABLE_H],
  [TABLE_W / 2, TABLE_H],
  [TABLE_W, TABLE_H],
]

export function createTable(): SnookerState {
  const balls: Ball[] = [
    { id: 'cue', color: 'cue', x: 80, y: TABLE_H / 2, vx: 0, vy: 0, pocketed: false, points: 0 },
  ]
  // 6 reds simplified pack
  for (let i = 0; i < 6; i++) {
    balls.push({
      id: `red-${i}`,
      color: 'red',
      x: 240 + (i % 3) * 10,
      y: 70 + Math.floor(i / 3) * 12,
      vx: 0,
      vy: 0,
      pocketed: false,
      points: 1,
    })
  }
  const colors: BallColor[] = ['yellow', 'green', 'brown', 'blue', 'pink', 'black']
  colors.forEach((c, i) => {
    balls.push({
      id: c,
      color: c,
      x: 120 + i * 30,
      y: 40 + (i % 2) * 90,
      vx: 0,
      vy: 0,
      pocketed: false,
      points: POINTS[c],
    })
  })
  return {
    balls,
    score: [0, 0],
    current: 0,
    ballOn: 'red',
    redsRemaining: 6,
    log: ['Frame on — reds first'],
  }
}

export function aimShot(state: SnookerState, angleRad: number, power: number): SnookerState {
  const next = structuredClone(state) as SnookerState
  const cue = next.balls.find((b) => b.color === 'cue' && !b.pocketed)
  if (!cue) throw new Error('Cue ball pocketed — respawn first')
  const p = Math.min(Math.max(power, 0.1), 1)
  cue.vx = Math.cos(angleRad) * p * 18
  cue.vy = Math.sin(angleRad) * p * 18
  return next
}

function dist(a: Ball, b: Ball) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function simulateShot(state: SnookerState, steps = 180): SnookerState {
  const next = structuredClone(state) as SnookerState
  const R = 5.2
  for (let step = 0; step < steps; step++) {
    for (const b of next.balls) {
      if (b.pocketed) continue
      b.x += b.vx
      b.y += b.vy
      b.vx *= 0.985
      b.vy *= 0.985
      if (b.x < R || b.x > TABLE_W - R) b.vx *= -1
      if (b.y < R || b.y > TABLE_H - R) b.vy *= -1
      b.x = Math.min(TABLE_W - R, Math.max(R, b.x))
      b.y = Math.min(TABLE_H - R, Math.max(R, b.y))
      for (const [px, py] of POCKETS) {
        if (Math.hypot(b.x - px, b.y - py) < 12) {
          b.pocketed = true
          b.vx = 0
          b.vy = 0
        }
      }
    }
    // crude ball collisions
    for (let i = 0; i < next.balls.length; i++) {
      for (let j = i + 1; j < next.balls.length; j++) {
        const a = next.balls[i]
        const b = next.balls[j]
        if (a.pocketed || b.pocketed) continue
        if (dist(a, b) < R * 2) {
          const dx = b.x - a.x
          const dy = b.y - a.y
          const nx = dx / (dist(a, b) || 1)
          const ny = dy / (dist(a, b) || 1)
          const dv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
          if (dv > 0) {
            a.vx -= dv * nx
            a.vy -= dv * ny
            b.vx += dv * nx
            b.vy += dv * ny
          }
        }
      }
    }
    const moving = next.balls.some((b) => !b.pocketed && Math.hypot(b.vx, b.vy) > 0.05)
    if (!moving) break
  }
  return applyPots(next)
}

export function applyPots(state: SnookerState): SnookerState {
  const next = structuredClone(state) as SnookerState
  const justPotted = next.balls.filter((b) => b.pocketed && b.color !== 'cue')
  const cue = next.balls.find((b) => b.color === 'cue')
  if (cue?.pocketed) {
    next.score[next.current] = Math.max(0, next.score[next.current] - 4)
    cue.pocketed = false
    cue.x = 80
    cue.y = TABLE_H / 2
    next.log.push('Foul — cue in pocket')
    next.current = next.current === 0 ? 1 : 0
    return next
  }

  if (!justPotted.length) {
    next.current = next.current === 0 ? 1 : 0
    next.log.push('No pot — swap turn')
    return next
  }

  let legal = true
  for (const b of justPotted) {
    if (next.ballOn === 'red') {
      if (b.color !== 'red') legal = false
    } else if (b.color === 'red') legal = false
  }

  if (!legal) {
    next.score[next.current] = Math.max(0, next.score[next.current] - 4)
    next.log.push('Foul — wrong ball')
    // respawn colors
    for (const b of justPotted) {
      if (b.color !== 'red') b.pocketed = false
    }
    next.current = next.current === 0 ? 1 : 0
    return next
  }

  for (const b of justPotted) {
    next.score[next.current] += b.points
    if (b.color === 'red') next.redsRemaining -= 1
    if (b.color !== 'red' && next.redsRemaining > 0) b.pocketed = false // color returns while reds remain
  }

  if (next.redsRemaining > 0) {
    next.ballOn = next.ballOn === 'red' ? 'black' : 'red'
  } else {
    next.ballOn = nextBallOn(next)
  }
  next.log.push(`Pot — score ${next.score[0]}-${next.score[1]}`)
  return next
}

export function nextBallOn(state: SnookerState): BallColor {
  const order: BallColor[] = ['yellow', 'green', 'brown', 'blue', 'pink', 'black']
  for (const c of order) {
    if (state.balls.some((b) => b.color === c && !b.pocketed)) return c
  }
  return 'black'
}

export { TABLE_W, TABLE_H, POINTS }
