import { describe, it, expect } from 'vitest'
import { matchesExercise } from './search.js'

const BENCH = { id: '0025', n: 'barbell bench press', bp: 'chest', eq: 'barbell', tg: 'pectorals' }
const LEG_PRESS = { id: '0739', n: 'sled 45° leg press', bp: 'upper legs', eq: 'sled machine', tg: 'quads' }
const PULLDOWN = { id: '2330', n: 'cable lat pulldown full range of motion', bp: 'back', eq: 'cable', tg: 'lats' }
const RDL = { id: '0085', n: 'barbell romanian deadlift', bp: 'upper legs', eq: 'barbell', tg: 'hamstrings' }
const LAT_RAISE = { id: '0334', n: 'dumbbell lateral raise', bp: 'shoulders', eq: 'dumbbell', tg: 'delts' }

describe('matchesExercise (ES + EN bilingual search)', () => {
  it('matches English queries as before', () => {
    expect(matchesExercise(BENCH, 'bench')).toBe(true)
    expect(matchesExercise(PULLDOWN, 'pulldown')).toBe(true)
    expect(matchesExercise(LEG_PRESS, 'bench')).toBe(false)
  })

  it('matches common Spanish/Argentine gym terms with or without accents', () => {
    expect(matchesExercise(LEG_PRESS, 'prensa')).toBe(true)
    expect(matchesExercise(BENCH, 'pecho barra')).toBe(true)
    expect(matchesExercise(BENCH, 'banco plano')).toBe(true)
    expect(matchesExercise(PULLDOWN, 'jalón polea')).toBe(true)
    expect(matchesExercise(PULLDOWN, 'jalon')).toBe(true)
    expect(matchesExercise(RDL, 'peso muerto rumano')).toBe(true)
    expect(matchesExercise(LAT_RAISE, 'vuelos laterales mancuernas')).toBe(true)
    expect(matchesExercise(LAT_RAISE, 'hombro')).toBe(true)
  })

  it('ignores Spanish connector stopwords in multi-word queries', () => {
    expect(matchesExercise(BENCH, 'press de pecho con barra')).toBe(true)
    expect(matchesExercise(PULLDOWN, 'jalon en polea')).toBe(true)
  })
})
