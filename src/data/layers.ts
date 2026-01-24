import type {
  FillLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl'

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
    'fill-color': '#ef4444',
    'fill-opacity': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      1,
      0.5,
    ],
  },
}

export const constituencyLabelLayer: SymbolLayerSpecification = {
  id: 'constituency-labels',
  type: 'symbol',
  source: 'constituencies',
  layout: {
    'text-field': ['get', 'election_const'],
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

export const dominantPartyLayer: SymbolLayerSpecification = {
  id: 'dominant-party',
  type: 'symbol',
  source: 'constituencies',
  layout: {
    'icon-image': ['concat', 'symbol-', ['get', 'dominantPartySymbolID']],
    'icon-size': 0.2,
  },
}
