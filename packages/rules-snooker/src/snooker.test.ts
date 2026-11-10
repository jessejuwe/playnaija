import { describe, expect, it } from 'vitest'
import { aimShot, createTable, simulateShot } from './index'

describe('rules-snooker', () => {
  it('creates a table with cue + reds + colors', () => {
    const t = createTable()
    expect(t.balls.some((b) => b.color === 'cue')).toBe(true)
    expect(t.redsRemaining).toBe(6)
    expect(t.ballOn).toBe('red')
  })

  it('aims and simulates a shot', () => {
    let t = createTable()
    t = aimShot(t, 0, 0.8)
    t = simulateShot(t)
    expect(t.log.length).toBeGreaterThan(1)
  })
})
