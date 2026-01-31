import type { LngLatBounds } from 'maplibre-gl'

export const NEPAL_BOUNDS = [
  79.652936, 25.916045, 88.801924, 31.000486,
] as LngLatBounds

export const parties: Record<number, { name: string; color: string }> = {
  1: { name: 'नेपाली काँग्रेस', color: '#17880f' },
  2: { name: 'नेपाल कम्युनिष्ट पार्टी (एमाले)', color: '#fa1b0e' },
  3: { name: 'नेपाल कम्युनिष्ट पार्टी (माओवादी केन्द्र)', color: '#a50e15' },
  1020: {
    name: 'नेपाल कम्युनिष्ट पार्टी (एकिकृत समाजबादी)',
    color: '#ea580c',
  },
  2278: { name: 'जनता समाजवादी पार्टी, नेपाल', color: '#F77FBE' },
  2279: { name: 'राष्ट्रिय प्रजातन्त्र पार्टी', color: '#facd28' },
  2445: { name: 'राष्ट्रिय स्वतन्त्र पार्टी', color: 'rgb(0, 148, 218)' },
}

export const getPartyColor = (partyId: number): string => {
  // TODO: Handle undefined partyId type infer
  return parties[partyId]?.color || '#000000'
}
// Precalculated set of winning parties' symbol IDs
export const winningPartiesSymbolIds = [
  2, 1, 2279, 3, 2347, 2278, 2289, 92, 54, 1020, 2445, 12, 10, 2306,
]

// Colors for competitiveness
export const marginColors = {
  tight: '#1e293b', // Highly competitive (dark)
  medium: '#64748b', // Moderately competitive (medium)
  safe: '#cbd5e1', // Safe seat (light)
}
