import type { LngLatBounds } from 'maplibre-gl'

export const NEPAL_BOUNDS = [
  79.652936, 25.916045, 88.801924, 31.000486,
] as LngLatBounds

// Colors for competitiveness
export const marginColors = {
  tight: '#1e293b', // Highly competitive (dark)
  medium: '#64748b', // Moderately competitive (medium)
  safe: '#cbd5e1', // Safe seat (light)
}
