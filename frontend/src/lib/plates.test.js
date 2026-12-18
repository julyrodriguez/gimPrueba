import { describe, it, expect } from 'vitest'
import { calcPlates, buildWarmupSets } from './plates.js'
import { bestWeightFor, workoutVolume, setsDone, lastEntryFor } from './history.js'
import { bestSetOf } from './onerm.js'
import { readSession } from './progression.js'

describe('calcPlates', () => {
  it('calculates standard kg plates per side on an Olympic 20kg bar', () => {
    const r = calcPlates(70, 20, 'kg')
    expect(r.perSide).toEqual([25])
    expect(r.loadedTotal).toBe(70)
    expect(r.remainder).toBe(0)

    const r2 = calcPlates(82.5, 20, 'kg')
    expect(r2.perSide).toEqual([25, 5, 1.25])
    expect(r2.loadedTotal).toBe(82.5)
    expect(r2.remainder).toBe(0)
  })

  it('supports plates-only mode (0 kg bar) for leg press / machines', () => {
    const r = calcPlates(100, 0, 'kg')
    expect(r.perSide).toEqual([25, 25])
    expect(r.loadedTotal).toBe(100)
  })

  it('reports underBar when target is lighter than the bar', () => {
    const r = calcPlates(15, 20, 'kg')
    expect(r.perSide).toEqual([])
    expect(r.underBar).toBe(true)
  })
})

describe('buildWarmupSets', () => {
  it('builds 3 ramp-up sets rounded to 2.5 kg', () => {
    const wus = buildWarmupSets(80, 'kg')
    expect(wus).toEqual([
      { w: 40, r: 8, done: false, warmup: true },
      { w: 55, r: 5, done: false, warmup: true },
      { w: 67.5, r: 3, done: false, warmup: true },
    ])
  })

  it('returns empty array for zero weight', () => {
    expect(buildWarmupSets(0, 'kg')).toEqual([])
  })
})

describe('warm-up sets are excluded from metrics and progression', () => {
  const workout = {
    d: '2026-12-18',
    entries: [{
      id: '0025',
      target: { sets: 2, reps: 8, weight: 60 },
      sets: [
        { w: 30, r: 8, done: true, warmup: true },
        { w: 60, r: 8, done: true },
        { w: 60, r: 8, done: true },
      ]
    }]
  }
  const S = { workouts: [workout], exWeights: {} }

  it('excludes warm-up sets from volume, setsDone, lastEntryFor, bestWeightFor', () => {
    expect(workoutVolume(workout)).toBe(60 * 8 * 2)
    expect(setsDone(workout)).toBe(2)
    expect(lastEntryFor(S, '0025').sets).toHaveLength(2)
    expect(bestWeightFor(S, '0025')).toBe(60)
  })

  it('excludes warm-up sets from 1RM and progression readSession', () => {
    const entry = workout.entries[0]
    expect(bestSetOf(entry).w).toBe(60)
    const ses = readSession(entry, entry.target)
    expect(ses.ok).toBe(true)
    expect(ses.reps).toEqual([8, 8])
  })
})
