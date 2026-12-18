// Bilingual (EN + ES) exercise search helper.
// The upstream dataset names exercises in English; this expands common Spanish / Argentine
// gym terms (prensa, jalón, sentadilla, vuelos, sillón, camilla, mancuerna, polea, etc.)
// and also matches the localized body-part / target / equipment labels.

import { t } from './i18n.js'

export const normText = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

// Multi-word Spanish phrases replaced before tokenising so "peso muerto" matches "deadlift"
// instead of looking for "peso" + "muerto" separately.
const PHRASES = [
  ['peso muerto', 'deadlift'],
  ['press banca', 'bench press'],
  ['press de banca', 'bench press'],
  ['banco plano', 'bench press'],
  ['banco inclinado', 'incline'],
  ['banco declinado', 'decline'],
  ['press militar', 'overhead press'],
  ['press frances', 'skullcrusher'],
  ['vuelos laterales', 'lateral raise'],
  ['vuelo lateral', 'lateral raise'],
  ['vuelos posteriores', 'rear delt'],
  ['pajaros', 'rear delt'],
  ['sillon de cuadriceps', 'leg extension'],
  ['camilla de isquios', 'leg curl'],
  ['camilla femoral', 'leg curl'],
  ['peso corporal', 'body weight'],
  ['pesa rusa', 'kettlebell'],
  ['a una mano', 'one arm'],
  ['una mano', 'one arm'],
  ['una pierna', 'single leg'],
  ['barra z', 'ez barbell'],
  ['barra ez', 'ez barbell'],
  ['cruce de poleas', 'cable fly'],
  ['cruces en polea', 'cable fly'],
  ['apertura', 'fly'],
  ['aperturas', 'fly'],
]

// Single-word Spanish → English gym vocabulary. Each key maps to an array of English substrings.
const SYNONYMS = {
  // Chest
  pecho: ['chest', 'pectoral', 'bench', 'pec'],
  pectoral: ['chest', 'pectoral', 'pec'],
  pectorales: ['chest', 'pectoral', 'pec'],
  banco: ['bench'],
  plano: ['bench', 'flat'],
  inclinado: ['incline'],
  inclinada: ['incline'],
  declinado: ['decline'],
  declinada: ['decline'],
  mariposa: ['fly', 'pec deck'],
  apertura: ['fly'],
  aperturas: ['fly'],
  flexion: ['push-up', 'push up'],
  flexiones: ['push-up', 'push up'],
  lagartija: ['push-up', 'push up'],
  lagartijas: ['push-up', 'push up'],
  fondos: ['dip'],
  fondo: ['dip'],

  // Back
  espalda: ['back', 'lat', 'row', 'pulldown'],
  dorsal: ['lat', 'pulldown', 'pull-up'],
  dorsales: ['lat', 'pulldown', 'pull-up'],
  jalon: ['pulldown', 'pull down'],
  jalones: ['pulldown', 'pull down'],
  tiron: ['pulldown', 'pull'],
  remo: ['row'],
  remos: ['row'],
  dominada: ['pull-up', 'pull up', 'chin-up', 'chin up'],
  dominadas: ['pull-up', 'pull up', 'chin-up', 'chin up'],
  trapecio: ['trap', 'shrug'],
  trapecios: ['trap', 'shrug'],
  encogimiento: ['shrug'],
  encogimientos: ['shrug'],
  lumbar: ['lower back', 'back extension', 'hyperextension', 'spine'],
  lumbares: ['lower back', 'back extension', 'hyperextension', 'spine'],
  espinal: ['back extension', 'hyperextension', 'superman'],
  espinales: ['back extension', 'hyperextension', 'superman'],

  // Shoulders
  hombro: ['shoulder', 'delt', 'press', 'raise'],
  hombros: ['shoulder', 'delt', 'press', 'raise'],
  deltoides: ['delt', 'shoulder'],
  vuelo: ['raise', 'fly'],
  vuelos: ['raise', 'fly'],
  lateral: ['lateral', 'side'],
  laterales: ['lateral', 'side'],
  frontal: ['front'],
  frontales: ['front'],
  posterior: ['rear', 'reverse'],
  posteriores: ['rear', 'reverse'],
  elevacion: ['raise'],
  elevaciones: ['raise'],
  militar: ['military', 'overhead', 'shoulder press'],

  // Arms
  brazo: ['arm', 'bicep', 'tricep'],
  brazos: ['arm', 'bicep', 'tricep'],
  bicep: ['bicep', 'curl'],
  biceps: ['bicep', 'curl'],
  tricep: ['tricep', 'pushdown', 'extension', 'dip'],
  triceps: ['tricep', 'pushdown', 'extension', 'dip'],
  martillo: ['hammer'],
  predicador: ['preacher'],
  scott: ['preacher'],
  concentrado: ['concentration'],
  frances: ['skullcrusher', 'lying triceps', 'overhead triceps'],
  patada: ['kickback'],
  extencion: ['extension'],
  extension: ['extension', 'pushdown'],
  extensiones: ['extension', 'pushdown'],
  antebrazo: ['forearm', 'wrist'],
  antebrazos: ['forearm', 'wrist'],
  muneca: ['wrist'],
  munecas: ['wrist'],

  // Legs
  pierna: ['leg', 'squat', 'quad', 'hamstring', 'glute'],
  piernas: ['leg', 'squat', 'quad', 'hamstring', 'glute'],
  sentadilla: ['squat'],
  sentadillas: ['squat'],
  prensa: ['leg press', 'sled'],
  estocada: ['lunge', 'split squat'],
  estocadas: ['lunge', 'split squat'],
  zancada: ['lunge'],
  zancadas: ['lunge'],
  bulgara: ['split squat', 'bulgarian'],
  bulgaras: ['split squat', 'bulgarian'],
  cuadriceps: ['quad', 'leg extension', 'squat'],
  sillon: ['leg extension', 'seated'],
  isquio: ['hamstring', 'leg curl'],
  isquios: ['hamstring', 'leg curl'],
  isquiotibial: ['hamstring', 'leg curl'],
  isquiotibiales: ['hamstring', 'leg curl'],
  femoral: ['hamstring', 'leg curl'],
  camilla: ['leg curl', 'lying'],
  gluteo: ['glute', 'hip thrust', 'bridge'],
  gluteos: ['glute', 'hip thrust', 'bridge'],
  puente: ['bridge', 'hip thrust'],
  cadera: ['hip'],
  abductor: ['abductor', 'abduction'],
  abductores: ['abductor', 'abduction'],
  aductor: ['adductor', 'adduction'],
  aductores: ['adductor', 'adduction'],
  gemelo: ['calf', 'calves'],
  gemelos: ['calf', 'calves'],
  pantorrilla: ['calf', 'calves'],
  pantorrillas: ['calf', 'calves'],
  rumano: ['romanian'],

  // Core / Abs
  abdomen: ['abs', 'waist', 'crunch', 'plank'],
  abdominal: ['abs', 'crunch', 'sit-up'],
  abdominales: ['abs', 'crunch', 'sit-up'],
  plancha: ['plank'],
  oblicuo: ['oblique'],
  oblicuos: ['oblique'],
  cintura: ['waist', 'oblique'],
  rueda: ['wheel', 'roller'],

  // Equipment & positions
  mancuerna: ['dumbbell'],
  mancuernas: ['dumbbell'],
  barra: ['barbell'],
  polea: ['cable'],
  poleas: ['cable'],
  cable: ['cable'],
  soga: ['rope'],
  cuerda: ['rope'],
  maquina: ['machine', 'leverage', 'sled', 'smith'],
  maquinas: ['machine', 'leverage', 'sled', 'smith'],
  disco: ['weighted', 'plate'],
  banda: ['band'],
  bandas: ['band'],
  elastica: ['band'],
  sentado: ['seated'],
  sentada: ['seated'],
  parado: ['standing'],
  parada: ['standing'],
  de_pie: ['standing'],
  acostado: ['lying'],
  acostada: ['lying'],
  arrodillado: ['kneeling'],
  colgado: ['hanging'],
  unilateral: ['one arm', 'single leg', 'alternate'],
  alternado: ['alternate', 'alternating'],
  alternados: ['alternate', 'alternating'],
  cerrado: ['close-grip', 'close grip', 'narrow'],
  abierto: ['wide-grip', 'wide grip', 'wide'],
  neutro: ['neutral'],
  supino: ['underhand', 'supinated'],
  prono: ['overhand', 'pronated'],
  cinta: ['treadmill', 'run', 'walk'],
  bici: ['bike', 'cycling', 'cycle'],
  bicicleta: ['bike', 'cycling', 'cycle'],
  eliptico: ['elliptical'],
  estiramiento: ['stretch'],
  estirar: ['stretch'],
}

/**
 * Returns true if exercise `e` matches the user's search query `q` (English or Spanish).
 */
export function matchesExercise(e, q) {
  let qn = normText(q)
  if (!qn) return true

  // Build normalized searchable haystack combining English fields + localized labels.
  const hay = normText([
    e.n,
    e.tg,
    e.eq,
    e.bp,
    e.desc,
    t(e.bp),
    t(e.tg),
    t(e.eq),
  ].filter(Boolean).join(' '))

  // Fast path: direct substring match.
  if (hay.includes(qn)) return true

  // Expand multi-word Spanish phrases.
  for (const [es, en] of PHRASES) {
    if (qn.includes(es)) qn = qn.replaceAll(es, en)
  }

  // Filter out common Spanish connector stopwords when multi-word ("press de pecho en polea").
  const STOP = new Set(['de', 'del', 'en', 'con', 'al', 'la', 'el', 'los', 'las', 'para', 'a'])
  const rawTokens = qn.split(/\s+/).filter(Boolean)
  const tokens = rawTokens.length > 1 ? rawTokens.filter(w => !STOP.has(w)) : rawTokens
  if (!tokens.length) return true

  return tokens.every(tok => {
    if (hay.includes(tok)) return true
    const alts = SYNONYMS[tok]
    if (alts && alts.some(a => hay.includes(a))) return true
    return false
  })
}
