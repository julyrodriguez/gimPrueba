// Plate calculator & warm-up set generator.
// Pure functions so they can be unit-tested independently of React.

export const PLATES = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
}

export const BAR_PRESETS = {
  kg: [
    { w: 20, label: 'Olympic (20 kg)' },
    { w: 15, label: 'Light bar (15 kg)' },
    { w: 10, label: 'EZ bar (10 kg)' },
    { w: 0, label: 'Plates only (0 kg)' },
  ],
  lb: [
    { w: 45, label: 'Olympic (45 lb)' },
    { w: 35, label: 'Light bar (35 lb)' },
    { w: 25, label: 'EZ bar (25 lb)' },
    { w: 0, label: 'Plates only (0 lb)' },
  ],
}

const round2 = v => Math.round(v * 100) / 100

/**
 * Compute plates needed per side to load `total` weight using a bar of `barWeight`.
 * When `barWeight === 0` (e.g. leg press / plate-loaded machine), splits `total` evenly
 * across both sides.
 */
export function calcPlates(total, barWeight = 20, unit = 'kg') {
  const plates = PLATES[unit] || PLATES.kg
  const t = Math.max(0, Number(total) || 0)
  const b = Math.max(0, Number(barWeight) || 0)
  if (t <= b) {
    return { perSide: [], loadedTotal: b > 0 && t > 0 ? b : 0, remainder: 0, barWeight: b, underBar: t > 0 && t < b }
  }
  let rem = (t - b) / 2
  const perSide = []
  for (const p of plates) {
    while (rem + 1e-6 >= p) {
      perSide.push(p)
      rem = round2(rem - p)
    }
  }
  const sideSum = perSide.reduce((a, x) => a + x, 0)
  const loadedTotal = round2(b + sideSum * 2)
  const remainder = round2(Math.max(0, t - loadedTotal))
  return { perSide, loadedTotal, remainder, barWeight: b, underBar: false }
}

/**
 * Generate ramp-up warm-up sets for a given working weight.
 * Returns up to 3 sets (50%×8, 70%×5, 85%×3) snapped to loadable increments (2.5 kg / 5 lb),
 * deduplicated and strictly lighter than the working weight.
 */
export function buildWarmupSets(workingWeight, unit = 'kg') {
  const w = Number(workingWeight) || 0
  if (w <= 0) return []
  const step = unit === 'lb' ? 5 : 2.5
  const snap = v => Math.max(step, Math.round(v / step) * step)
  const scheme = w <= step * 4
    ? [{ pct: 0.5, r: 8 }]
    : [
        { pct: 0.5, r: 8 },
        { pct: 0.7, r: 5 },
        { pct: 0.85, r: 3 },
      ]
  const out = []
  const seen = new Set()
  for (const s of scheme) {
    const load = snap(w * s.pct)
    if (load >= w || seen.has(load)) continue
    seen.add(load)
    out.push({ w: load, r: s.r, done: false, warmup: true })
  }
  return out
}
