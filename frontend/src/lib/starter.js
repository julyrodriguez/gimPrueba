// Starter plans for getting going quickly in a commercial gym.
// `starterRoutines()` stays exported with the original PPL routines so demoSeed stays unchanged.
import { uid } from './format.js'

const PPL_SPEC = [
  ['Push Day', 'barbell', [['0025', 4, 8, 120], ['0047', 3, 10, 90], ['0426', 3, 10, 90], ['0334', 3, 12, 60], ['0241', 3, 12, 60], ['0251', 3, 10, 90]]],
  ['Pull Day', 'pullup', [['2330', 4, 10, 90], ['0027', 4, 8, 120], ['1323', 3, 10, 90], ['0031', 3, 10, 60], ['0313', 3, 12, 60]]],
  ['Leg Day', 'legs', [['0043', 4, 8, 150], ['0085', 3, 10, 120], ['0739', 3, 12, 120], ['0585', 3, 12, 60], ['0586', 3, 12, 60], ['0605', 4, 15, 60]]]
]

const FULLBODY_SPEC = [
  ['Full Body A', 'barbell', [['0739', 4, 10, 120], ['0025', 4, 8, 120], ['2330', 3, 10, 90], ['0334', 3, 12, 60], ['0586', 3, 12, 60], ['0241', 3, 12, 60]]],
  ['Full Body B', 'dumbbell', [['1760', 4, 10, 120], ['0047', 3, 10, 90], ['0180', 4, 10, 90], ['0426', 3, 10, 90], ['0313', 3, 12, 60], ['0605', 3, 15, 60]]],
  ['Full Body C', 'kettlebell', [['1459', 4, 10, 120], ['0577', 3, 10, 90], ['1323', 3, 12, 90], ['0585', 3, 12, 60], ['0031', 3, 10, 60], ['0464', 3, 45, 60, 'time']]]
]

const MACHINES_SPEC = [
  ['Machines A', 'machine', [['0739', 3, 12, 90], ['0577', 3, 12, 90], ['2330', 3, 12, 90], ['0590', 3, 12, 60], ['0585', 3, 12, 60], ['0241', 3, 12, 60]]],
  ['Machines B', 'machine', [['0586', 3, 12, 60], ['0588', 3, 12, 90], ['0577', 3, 12, 90], ['0334', 3, 15, 60], ['0575', 3, 12, 60], ['0605', 3, 15, 60]]],
  ['Machines C', 'machine', [['0739', 3, 12, 90], ['2330', 3, 12, 90], ['0180', 3, 12, 90], ['0585', 3, 12, 60], ['0586', 3, 12, 60], ['0464', 3, 40, 60, 'time']]]
]

const UPPER_LOWER_SPEC = [
  ['Upper A', 'barbell', [['0025', 4, 8, 120], ['0027', 4, 8, 120], ['0426', 3, 10, 90], ['2330', 3, 10, 90], ['0241', 3, 12, 60], ['0031', 3, 10, 60]]],
  ['Lower A', 'legs', [['0043', 4, 8, 150], ['0085', 3, 10, 120], ['0585', 3, 12, 60], ['0586', 3, 12, 60], ['0605', 4, 15, 60]]],
  ['Upper B', 'dumbbell', [['0047', 4, 10, 90], ['0180', 4, 10, 90], ['0577', 3, 10, 90], ['0334', 3, 15, 60], ['0313', 3, 12, 60], ['0251', 3, 10, 90]]],
  ['Lower B', 'legs', [['0739', 4, 10, 120], ['1459', 3, 10, 120], ['1760', 3, 12, 90], ['0586', 3, 12, 60], ['0605', 4, 15, 60]]]
]

function buildRoutines(spec) {
  return spec.map(([name, emoji, list]) => ({
    id: uid(),
    name,
    emoji,
    ex: list.map(([id, sets, val, restSec, mode]) =>
      mode === 'time'
        ? { id, sets, mode: 'time', sec: val, weight: 0, ...(restSec ? { restSec } : {}) }
        : { id, sets, reps: val, weight: 0, ...(restSec ? { restSec } : {}) }
    )
  }))
}

export const STARTER_PLANS = [
  {
    id: 'fullbody',
    name: 'Full Body (3 days)',
    desc: 'Mon · Wed · Fri — compound basics + machines, great to start strong.',
    icon: 'barbell',
    days: [1, 3, 5],
    spec: FULLBODY_SPEC,
  },
  {
    id: 'machines',
    name: 'Beginner Machines (3 days)',
    desc: 'Mon · Wed · Fri — guided machines & cables for your first weeks.',
    icon: 'machine',
    days: [1, 3, 5],
    spec: MACHINES_SPEC,
  },
  {
    id: 'upperlower',
    name: 'Upper / Lower (4 days)',
    desc: 'Mon · Tue · Thu · Fri — balanced 4-day split.',
    icon: 'dumbbell',
    days: [1, 2, 4, 5],
    spec: UPPER_LOWER_SPEC,
  },
  {
    id: 'ppl',
    name: 'Push / Pull / Legs (3 days)',
    desc: 'Mon · Wed · Fri — classic push, pull & leg split.',
    icon: 'legs',
    days: [1, 3, 5],
    spec: PPL_SPEC,
  },
]

export function buildStarterPlan(planId) {
  const plan = STARTER_PLANS.find(p => p.id === planId) || STARTER_PLANS[0]
  const routines = buildRoutines(plan.spec)
  const week = {}
  plan.days.forEach((d, i) => { if (routines[i]) week[d] = routines[i].id })
  return { plan, routines, week }
}

// Fresh routine objects (new ids) — [push, pull, legs] (kept for demoSeed).
export const starterRoutines = () => buildRoutines(PPL_SPEC)
