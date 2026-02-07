import type {
  DataDrivenPropertyValueSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl'
import type { ColorMode } from '@/types/demography'
import { marginColors, parties } from '@/data/constants'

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
    'text-font': ['Arial Unicode MS Regular'],
    'text-size': 12,
    'text-anchor': 'center',
    'text-justify': 'center',
    'text-allow-overlap': true,
    'text-ignore-placement': true,
    'symbol-placement': 'line',
    'symbol-spacing': 10000,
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
  },
  paint: {
    'text-color': '#ffffff',
    'text-halo-color': '#000000',
    'text-halo-width': 1,
  },
}

// Dynamic fill color for constituencies based on colorMode
export const getConstituenciesLayer = (
  colorMode: ColorMode = 'party',
  mode: 'fptp' | 'pr',
): FillLayerSpecification => {
  let fillColorExpr: DataDrivenPropertyValueSpecification<string>
  if (colorMode === 'margin') {
    fillColorExpr = [
      'case',
      ['==', ['feature-state', 'margin'], null],
      'transparent',
      ['>', ['feature-state', 'margin'], 15],
      marginColors.safe,
      ['>=', ['feature-state', 'margin'], 5],
      marginColors.medium,
      ['>=', ['feature-state', 'margin'], 0.001],
      marginColors.tight,
      // Fallback
      'transparent',
    ]
  } else if (colorMode === 'turnout') {
    // Example: color by turnout (can be customized)
    fillColorExpr = [
      'interpolate',
      ['linear'],
      ['get', 'turnout'],
      0,
      '#f1f5f9',
      50,
      '#60a5fa',
      70,
      '#2563eb',
      100,
      '#1e293b',
    ]
  } else {
    // Default: party color
    fillColorExpr = [
      'case',
      ['!', ['has', 'dominantPartySymbolID']],
      '#cbd5e1',
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        1,
      ],
      parties[1].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        2,
      ],
      parties[2].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        3,
      ],
      parties[3].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        1020,
      ],
      parties[1020].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        2278,
      ],
      parties[2278].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        2279,
      ],
      parties[2279].color,
      [
        '==',
        mode === 'fptp'
          ? ['get', 'dominantPartySymbolID']
          : ['feature-state', 'dominantPartySymbolID'],
        2445,
      ],
      parties[2445].color,
      '#a5b4fc', // default if no match
    ]
  }
  return {
    id: 'constituencies',
    type: 'fill',
    source: 'constituencies',
    layout: {},
    paint: {
      'fill-color': fillColorExpr,
      'fill-opacity': 1,
    },
  }
}

export const constituenciesBorderLayer: LineLayerSpecification = {
  id: 'constituencies-border',
  type: 'line',
  source: 'constituencies',
  layout: {},
  paint: {
    'line-color': '#f5f5f5',
    'line-width': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      4,
      2,
    ],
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
    'text-ignore-placement': false,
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
