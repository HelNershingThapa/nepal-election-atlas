import { marginColors } from '@/data/constants'
import { getElection } from '@/domain/elections'
import { getConstituencyParty, getMarginPercent } from '@/domain/insights'
import type {
  DataDrivenPropertyValueSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl'
import type { ColorMode } from '@/types/demography'
import type { ElectoralSystem } from '@/domain/insights'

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

const NO_RESULT_COLOR = '#cbd5e1'

const marginColor = (margin: number) =>
  margin > 15
    ? marginColors.safe
    : margin >= 5
      ? marginColors.medium
      : marginColors.tight

/**
 * A `match` on the constituency id (`<district>-<number>`), so the map shows
 * the chosen Election rather than the results baked into the tiles.
 */
function matchConstituency(
  year: number,
  valueOf: (constituencyId: string) => string | undefined,
  fallback: string,
): DataDrivenPropertyValueSpecification<string> {
  const pairs = [...getElection(year).byConstituency.keys()].flatMap((id) => {
    const value = valueOf(id)
    return value ? [id, value] : []
  })
  if (pairs.length === 0) return fallback
  return ['match', ['id'], ...pairs, fallback] as never
}

// Dynamic fill color for constituencies based on colorMode
export const getConstituenciesLayer = (
  colorMode: ColorMode = 'party',
  year: number,
  system: ElectoralSystem,
): FillLayerSpecification => {
  const fillColorExpr =
    colorMode === 'margin'
      ? matchConstituency(
          year,
          (id) => {
            const margin = getMarginPercent(year, id)
            return margin === undefined ? undefined : marginColor(margin)
          },
          'transparent',
        )
      : matchConstituency(
          year,
          (id) => getConstituencyParty(year, system, id)?.color,
          NO_RESULT_COLOR,
        )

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

/** Party symbol codes of the FPTP Winners in an Election. */
export const getWinningSymbolCodes = (year: number) => [
  ...new Set(
    getElection(year)
      .candidates.filter((c) => c.isElected)
      .map((c) => c.partyId),
  ),
]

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

export const getPartySymbolLayer = (
  year: number,
): SymbolLayerSpecification => ({
  id: 'dominant-party',
  type: 'symbol',
  source: 'constituencies',
  layout: {
    'icon-image': matchConstituency(
      year,
      (id) => {
        const winner = getElection(year)
          .byConstituency.get(id)
          ?.find((c) => c.isElected)
        return winner && `symbol-${winner.partyId}`
      },
      '',
    ) as never,
    'icon-size': 0.2,
  },
})
