import type {
  FillLayerSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl'
import { parties } from '@/data/constants'

export const provincesLayer: FillLayerSpecification = {
  id: 'provinces',
  type: 'fill',
  source: 'provinces',
  layout: {},
  paint: {
    'fill-color': '#3b82f6',
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      1,
      0.5,
    ],
  },
}

export const provincesBorderLayer: LineLayerSpecification = {
  id: 'provinces-border',
  type: 'line',
  source: 'provinces',
  layout: {},
  paint: {
    'line-color': '#1e40af',
    'line-width': 2,
    'line-opacity': 0.8,
  },
}

export const provinceLabelLayer: SymbolLayerSpecification = {
  id: 'province-labels',
  type: 'symbol',
  source: 'provinces',
  layout: {
    'text-field': ['get', 'STATE_N'],
    'text-size': 12,
    'text-anchor': 'center',
    'text-justify': 'center',
  },
  paint: {
    'text-color': '#ffffff',
    'text-halo-color': '#000000',
    'text-halo-width': 1,
  },
}

export const districtsLayer: FillLayerSpecification = {
  id: 'districts',
  type: 'fill',
  source: 'districts',
  layout: {},
  paint: {
    'fill-color': '#15803d',
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      1,
      0.5,
    ],
  },
}

export const districtsBorderLayer: LineLayerSpecification = {
  id: 'districts-border',
  type: 'line',
  source: 'districts',
  layout: {},
  paint: {
    'line-color': '#14532d',
    'line-width': 1.5,
    'line-opacity': 0.8,
  },
}

export const districtLabelLayer: SymbolLayerSpecification = {
  id: 'district-labels',
  type: 'symbol',
  source: 'districts',
  layout: {
    'text-field': ['get', 'DISTRICT'],
    'text-font': ['Arial Unicode MS Regular'],
    'text-size': 12,
    'text-anchor': 'center',
    'text-justify': 'center',
    'text-allow-overlap': true,
    'text-ignore-placement': true,
  },
  paint: {
    'text-color': '#ffffff',
    'text-halo-color': '#000000',
    'text-halo-width': 1,
  },
}

export const constituenciesLayer: FillLayerSpecification = {
  id: 'constituencies',
  type: 'fill',
  source: 'constituencies',
  layout: {},
  paint: {
    'fill-color': [
      'case',
      // Only show color if dominantPartySymbolID exists (not null/undefined)
      ['!', ['has', 'dominantPartySymbolID']],
      '#cbd5e1',
      ['==', ['get', 'dominantPartySymbolID'], 1],
      parties[1].color,
      ['==', ['get', 'dominantPartySymbolID'], 2],
      parties[2].color,
      ['==', ['get', 'dominantPartySymbolID'], 3],
      parties[3].color,
      ['==', ['get', 'dominantPartySymbolID'], 1020],
      parties[1020].color,
      ['==', ['get', 'dominantPartySymbolID'], 2278],
      parties[2278].color,
      ['==', ['get', 'dominantPartySymbolID'], 2279],
      parties[2279].color,
      ['==', ['get', 'dominantPartySymbolID'], 2445],
      parties[2445].color,
      '#a5b4fc', // default if no match
    ],
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      1,
      0.8,
    ],
  },
}

export const constituenciesBorderLayer: LineLayerSpecification = {
  id: 'constituencies-border',
  type: 'line',
  source: 'constituencies',
  layout: {},
  paint: {
    'line-color': '#475569',
    'line-width': 1,
    'line-opacity': 0.8,
  },
}

export const constituencyLabelLayer: SymbolLayerSpecification = {
  id: 'constituency-labels',
  type: 'symbol',
  source: 'constituencies',
  layout: {
    // Concatenate district name and Constituency code
    'text-field': [
      'concat',
      ['get', 'DISTRICT'],
      '-',
      ['to-string', ['get', 'Constituency']],
    ],
    'text-font': ['Arial Unicode MS Regular'],
    'text-size': 12,
    'text-anchor': 'center',
    'text-allow-overlap': false,
    'text-justify': 'center',
  },
  paint: {
    'text-color': '#ffffff',
    'text-halo-color': '#000000',
    'text-halo-width': 1,
  },
}

export const dominantPartyLayer: SymbolLayerSpecification = {
  id: 'dominant-party',
  type: 'symbol',
  source: 'constituencies',
  layout: {
    'icon-image': ['concat', 'symbol-', ['get', 'dominantPartySymbolID']],
    'icon-size': 0.2,
  },
}
