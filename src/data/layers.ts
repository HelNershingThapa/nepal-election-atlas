import type {
  FillLayerSpecification,
  LineLayerSpecification,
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

// Party color map for winner coloring
export const partyColorMap: Record<string | number, string> = {
  1: '#008000', // नेपाली काँग्रेस - Green
  2: '#DC143C', // नेपाल कम्युनिष्ट पार्टी (एमाले) - Crimson
  3: '#FF6B35', // नेपाल कम्युनिष्ट पार्टी (माओवादी केन्द्र) - Orange Red
  1020: '#1B5E20', // नेपाल कम्युनिष्ट पार्टी (एकिकृत समाजबादी) - Dark Green
  2278: '#7B2CBF', // जनता समाजवादी पार्टी, नेपाल - Purple
  2279: '#F7941D', // राष्ट्रिय प्रजातन्त्र पार्टी - Orange
  2445: 'rgb(0, 148, 218)', // राष्ट्रिय स्वतन्त्र पार्टी - Teal
}

export const constituenciesLayer: FillLayerSpecification = {
  id: 'constituencies',
  type: 'fill',
  source: 'constituencies',
  layout: {},
  paint: {
    'fill-color': [
      'case',
      // Winner party color mapping
      ['==', ['get', 'dominantPartySymbolID'], 1],
      partyColorMap[1],
      ['==', ['get', 'dominantPartySymbolID'], 2],
      partyColorMap[2],
      ['==', ['get', 'dominantPartySymbolID'], 3],
      partyColorMap[3],
      ['==', ['get', 'dominantPartySymbolID'], 1020],
      partyColorMap[1020],
      ['==', ['get', 'dominantPartySymbolID'], 2278],
      partyColorMap[2278],
      ['==', ['get', 'dominantPartySymbolID'], 2279],
      partyColorMap[2279],
      ['==', ['get', 'dominantPartySymbolID'], 2445],
      partyColorMap[2445],
      '#94a3b8', // default if no match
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
